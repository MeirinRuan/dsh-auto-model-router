import {decideRoute, isHumanInput, modelKey, selectionFor} from './routing.mjs';

export async function apply(ctx, config) {
  ctx.effect(() => ctx.settings.configure({auto: false}));
  const sessions = new Map(), pending = new Set(), abort = new AbortController();
  let catalogue = [], groups = [], failures = [], loaded = false, revision = 0;
  const selected = () => config.models.get();
  const pool = () => selected().flatMap(item => {
    const model = catalogue.find(model => modelKey(model) === modelKey(item));
    return model ? [{...model, purpose: item.purpose}] : [];
  });
  const refresh = () => {
    const generation = ++revision;
    loaded = false;
    const task = (async () => {
      const errors = [], models = [];
      const listed = await Promise.all(ctx.llm.listProviders().map(async provider => {
        try {
          const entries = await ctx.llm.listModels(provider.id);
          const resolved = await Promise.all(entries.map(async entry => {
            try {
              const metadata = await ctx.llm.resolveModelInfo(provider.id, entry.id, abort.signal);
              const model = {provider: provider.id, model: entry.id, name: metadata.name || entry.name || entry.id, modalities: metadata.inputModalities || ['text'], contextWindow: metadata.context?.contextWindow, reasoning: metadata.reasoning};
              models.push(model);
              return {id: model.model, name: model.name, ...(model.reasoning ? {reasoning: model.reasoning} : {})};
            } catch (error) {errors.push({provider: provider.id, model: entry.id, error: error.message}); return null;}
          }));
          return {id: provider.id, name: provider.name, models: resolved.filter(Boolean)};
        } catch (error) {errors.push({provider: provider.id, error: error.message}); return {id: provider.id, name: provider.name, models: []};}
      }));
      if (generation === revision) {catalogue = models; groups = listed; failures = errors; loaded = true;}
    })().catch(error => {if (generation === revision) {catalogue = []; groups = []; failures = [{error: error.message}]; loaded = true;}});
    pending.add(task); void task.finally(() => pending.delete(task));
    return task;
  };
  let preparing = refresh();
  const refreshLater = () => {preparing = refresh();};
  ctx.on('llm/models-updated', refreshLater);
  ctx.on('llm/adapters-updated', refreshLater);
  ctx.effect(() => async () => {revision++; abort.abort(new Error('Automatic model plugin unloaded')); await Promise.allSettled([...pending]); sessions.clear();});
  const stateOf = agent => {
    let state = sessions.get(agent.id);
    if (!state) {state = {enabled: false, reason: '', error: null, incoming: []}; sessions.set(agent.id, state);}
    return state;
  };
  const view = agent => ({
    enabled: stateOf(agent).enabled, ready: loaded && pool().some(model => selectionFor(model, 'medium')), reason: stateOf(agent).reason,
    selection: agent.model.current() || null, error: stateOf(agent).error,
    policy: 'selected-models', settingsNamespace: ctx.fiber.entry?.options.id,
    models: selected().map(item => {
      const model = catalogue.find(model => modelKey(model) === modelKey(item));
      return {...item, name: model?.name || item.model, available: Boolean(model), ...(model?.reasoning ? {reasoning: model.reasoning} : {}), error: model ? null : '模型未在DSH当前目录中找到'};
    }),
    failures,
  });
  const operate = async (agent, action, args = {}) => {
    if (!agent) throw new Error('当前会话不可用。');
    const state = stateOf(agent);
    if (action === 'catalog') {preparing = refresh(); await preparing; return {...view(agent), groups};}
    if (action === 'configure') {
      await preparing;
      if (!Array.isArray(args.models)) throw new Error('配置需要models数组。');
      for (const item of args.models) if (!catalogue.some(model => modelKey(model) === modelKey(item))) throw new Error(`模型不在DSH目录中：${item.provider}/${item.model}`);
      await ctx.settings.update(ctx.fiber.entry.options.id, {models: args.models});
    } else if (action === 'on') {
      await preparing;
      if (!pool().some(model => selectionFor(model, 'medium'))) throw new Error('请先在插件设置中勾选可用于自动切换的模型。');
      state.enabled = true; state.blocked = false; state.error = null; state.reason = '将在已勾选模型中自动选择。';
    } else if (action === 'off') {
      state.enabled = false; state.blocked = false; state.error = null; state.reason = '已关闭自动选择，保留当前模型和强度。';
    } else if (action === 'preview') {
      await preparing;
      if (!args.text?.trim()) throw new Error('试选需要任务内容。');
      const message = {role: 'user', source: {kind: 'user'}, content: [{type: 'text', text: args.text}]};
      const pressureTokens = ctx.tokenMeter.measure(agent.session).totalTokens + ctx.tokenMeter.estimateMessage(message);
      return {...view(agent), preview: decideRoute({message, history: agent.session.deriveMessages(), current: agent.model.current(), models: pool(), pressureTokens})};
    } else if (action !== 'status') throw new Error('不支持的自动路由操作。');
    return view(agent);
  };
  ctx.commands.register({name: 'auto-model', description: '自动选择当前会话的模型与推理强度', input: {hint: 'on | off | status | preview <任务>'}, handler: async ({agent, rawInput}) => {
    const [action = 'status', ...words] = rawInput.trim().split(/\s+/).filter(Boolean);
    try {return {kind: 'success', text: JSON.stringify(await operate(agent, action, {text: words.join(' ')}))};}
    catch (error) {return {kind: 'error', text: error.message};}
  }});
  ctx.tools.register({
    name: 'auto_model_router', description: '配置自动选模：catalog读取DSH模型目录，configure保存勾选模型，preview只试选，on/off控制当前会话。',
    parameters: {type: 'object', properties: {
      action: {type: 'string', enum: ['status', 'on', 'off', 'preview', 'catalog', 'configure']}, text: {type: 'string'},
      models: {type: 'array', items: {type: 'object', properties: {provider: {type: 'string'}, model: {type: 'string'}, purpose: {type: 'string', enum: ['auto', 'light', 'general', 'vision', 'expert']}}, required: ['provider', 'model'], additionalProperties: false}},
    }, required: ['action'], additionalProperties: false},
    output: {schema: {type: 'object', additionalProperties: true}, render: (_args, value) => [{type: 'text', text: JSON.stringify(value)}]},
    execute: (args, execution) => operate(execution.agent, args.action, args),
  });
  ctx.on('agent/inbox/claimed', ({agent, message}) => {
    const state = sessions.get(agent.id);
    if (!state?.enabled || state.blocked || !isHumanInput(message)) return;
    try {
      if (!loaded) throw new Error('模型目录正在更新。');
      state.incoming.push(message);
      const history = [...agent.session.deriveMessages(), ...state.incoming.slice(0, -1)];
      const pressureTokens = ctx.tokenMeter.measure(agent.session).totalTokens + state.incoming.reduce((sum, input) => sum + ctx.tokenMeter.estimateMessage(input), 0);
      const decision = decideRoute({message, history, current: agent.model.current(), models: pool(), pressureTokens});
      if (!decision) return;
      agent.model.select(decision.selection); state.reason = decision.reason; state.error = null;
    } catch (error) {
      state.blocked = true;
      state.error = `自动请求已暂停，输入保留在待处理队列：${error.message} 请调整模型选择后发送“继续”。`;
      ctx.logger.warn('Automatic model selection: %s', error.message);
    }
  });
  ctx.on('agent/pre-step', (payload, next) => {
    const state = sessions.get(payload.agent.id);
    if (state) state.incoming = [];
    if (state?.blocked) {
      state.blocked = false;
      for (const message of payload.messages) payload.agent.inbox.append('next-step', message);
      return {kind: 'reject'};
    }
    return next();
  });
  ctx.on('agent/disposed', ({agent}) => sessions.delete(agent.id));
}
