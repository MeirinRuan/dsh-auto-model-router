window.__ModuleLoader__.load({
  id: '@local/dsh-auto-model-router',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;
    const NS = 'autoModelRouter';
    const dictionaries = {
      zh: {
        auto: '自动',
        accessible: '自动选择模型与推理档位',
        loading: '正在读取本会话的自动路由状态。',
        off: '自动路由已关闭，使用原生模型选择。',
        on: '自动路由已开启，发送时按内容选择模型与推理档位。',
        unavailable: '自动路由尚未就绪。',
        unavailableLabel: '未就绪',
        errorLabel: '失败',
        invalidResponse: '自动路由返回了无效状态。',
        rejected: '自动路由命令未执行。',
        commandFailed: '自动路由命令失败。',
        failed: '自动路由操作失败：{message}',
        selected: '{model}{effort}：{reason}',
        settingsSummary: '勾选允许自动切换的模型。',
        settingsTitle: '允许自动选择的模型',
        settingsHelp: '从 DSH 已配置的模型中勾选，保存后生效。用途可手动指定，未知型号不推测能力。',
        settingsLoading: '正在读取本插件设置…',
        settingsUnavailable: '尚未找到本插件的原生设置，请刷新重试。',
        settingsReadOnly: '当前设置只读。',
        settingsEmpty: '尚未选择模型。勾选并保存后才能自动路由，不会默认启用全部模型。',
        settingsSelected: '已选 {count} 个模型',
        refresh: '刷新列表',
        refreshing: '正在刷新…',
        retry: '重试',
        catalogLoading: '正在读取 DSH 模型目录…',
        catalogEmpty: 'DSH 当前没有可列出的模型，请先在模型设置中配置。',
        catalogInvalid: '模型目录返回了无效数据。',
        catalogFailed: '无法读取模型目录：{message}',
        catalogPartial: '{provider}：{message}',
        efforts: '推理档位：{efforts}',
        channelDefault: '通道默认：{effort}',
        noEfforts: '未声明推理档位，使用通道默认',
        missingTitle: '不在当前目录',
        missingModel: '已保存，目录暂不可用；可取消勾选。',
        purpose: '{model} 的用途',
        purposeAuto: '自动',
        purposeLight: '轻量',
        purposeGeneral: '通用',
        purposeVision: '视觉',
        purposeExpert: '疑难',
        save: '保存',
        saving: '正在保存…',
        cancel: '取消改动',
        saved: '已保存。',
        saveFailed: '保存未被接受，已保留你的选择。取消后可核对最新设置。',
        staleDraft: '配置已在其他位置更新。请取消改动后核对最新设置。',
      },
      en: {
        auto: 'Auto',
        accessible: 'Automatically select model and reasoning effort',
        loading: 'Reading auto-routing state for this session.',
        off: 'Auto routing is off. Use the native model selector.',
        on: 'Auto routing is on. Content selects the model and reasoning effort when sending.',
        unavailable: 'Auto routing is not ready.',
        unavailableLabel: 'Not ready',
        errorLabel: 'Failed',
        invalidResponse: 'Auto routing returned an invalid state.',
        rejected: 'The auto-routing command was not executed.',
        commandFailed: 'The auto-routing command failed.',
        failed: 'Auto-routing operation failed: {message}',
        selected: '{model}{effort}: {reason}',
        settingsSummary: 'Choose the models that automatic routing may use.',
        settingsTitle: 'Models allowed for automatic routing',
        settingsHelp: 'Choose from models already configured in DSH, then save. Assign a purpose if needed; unknown model capabilities are not inferred.',
        settingsLoading: 'Reading this plugin’s settings…',
        settingsUnavailable: 'This plugin’s native configuration was not found. Refresh to retry.',
        settingsReadOnly: 'These settings are read-only.',
        settingsEmpty: 'No models selected. Choose and save models before using automatic routing. The full catalog is never enabled by default.',
        settingsSelected: '{count} models selected',
        refresh: 'Refresh list',
        refreshing: 'Refreshing…',
        retry: 'Retry',
        catalogLoading: 'Reading the DSH model catalog…',
        catalogEmpty: 'DSH currently lists no models. Configure a model in Settings first.',
        catalogInvalid: 'The model catalog returned invalid data.',
        catalogFailed: 'Could not read the model catalog: {message}',
        catalogPartial: '{provider}: {message}',
        efforts: 'Reasoning efforts: {efforts}',
        channelDefault: 'Channel default: {effort}',
        noEfforts: 'No reasoning efforts declared; use the channel default',
        missingTitle: 'Not in the current catalog',
        missingModel: 'Saved but currently unavailable. Uncheck to remove.',
        purpose: 'Purpose for {model}',
        purposeAuto: 'Automatic',
        purposeLight: 'Light',
        purposeGeneral: 'General',
        purposeVision: 'Vision',
        purposeExpert: 'Expert',
        save: 'Save',
        saving: 'Saving…',
        cancel: 'Cancel changes',
        saved: 'Saved.',
        saveFailed: 'The save was not accepted. Your choices are retained. Cancel to review the latest settings.',
        staleDraft: 'The configuration changed elsewhere. Cancel your changes to review the latest settings.',
      },
    };
    const css = `
.dsh-auto-model-router{display:inline-flex;align-items:center;gap:4px;flex:none;min-width:0}
.dsh-auto-model-router__switch{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 6px;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:400;line-height:20px;white-space:nowrap;cursor:pointer}
.dsh-auto-model-router__switch[aria-checked="true"]{color:var(--dsw-alias-state-business-primary)}
.dsh-auto-model-router__switch:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dsh-auto-model-router__switch:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.dsh-auto-model-router__track{display:inline-flex;align-items:center;flex:none;width:24px;height:14px;padding:2px;border-radius:999px;corner-shape:round;background:var(--dsw-alias-state-idle-primary)}
.dsh-auto-model-router__switch[aria-checked="true"] .dsh-auto-model-router__track{background:var(--dsw-alias-state-business-primary)}
.dsh-auto-model-router__thumb{display:block;width:10px;height:10px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-switch-thumb);transform:translateX(0)}
.dsh-auto-model-router__switch[aria-checked="true"] .dsh-auto-model-router__thumb{transform:translateX(10px)}
.dsh-auto-model-router__error{max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:16px}
@media(hover:hover){.dsh-auto-model-router__switch:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
@media(prefers-reduced-motion:no-preference){.dsh-auto-model-router__thumb{transition:transform 100ms ease}}
.dsh-auto-router-settings{min-width:0;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.6}
.dsh-auto-router-settings p{margin:0 0 10px}.dsh-auto-router-settings__head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap}
.dsh-auto-router-settings__head h4{margin:0;font-size:14px;font-weight:600}.dsh-auto-router-settings__hint{color:var(--dsw-alias-label-secondary);font-size:12px}
.dsh-auto-router-settings__button{height:30px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.dsh-auto-router-settings__button:disabled{opacity:.5;cursor:default}.dsh-auto-router-settings__button--primary{background:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-on-color)}
.dsh-auto-router-settings__button:focus-visible,.dsh-auto-router-settings input:focus-visible,.dsh-auto-router-settings select:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dsh-auto-router-settings__group{padding:0;margin:18px 0 0;border:0;min-width:0}.dsh-auto-router-settings__group legend{padding:0;margin-bottom:5px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.dsh-auto-router-settings__row{display:grid;grid-template-columns:minmax(0,1fr) 104px;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dsh-auto-router-settings__label{display:flex;align-items:flex-start;gap:9px;min-width:0;cursor:pointer}.dsh-auto-router-settings__label input{margin:4px 0 0;flex:none;accent-color:var(--dsw-alias-state-business-primary)}
.dsh-auto-router-settings__name{min-width:0;overflow-wrap:anywhere}.dsh-auto-router-settings__efforts{display:block;margin-top:2px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-auto-router-settings__purpose{width:104px;min-width:0;height:29px;padding:2px 5px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px}
.dsh-auto-router-settings__actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:18px}.dsh-auto-router-settings__actions .dsh-auto-router-settings__hint{margin-left:auto}
.dsh-auto-router-settings__error{color:var(--dsw-alias-state-error-primary);font-size:12px;overflow-wrap:anywhere}.dsh-auto-router-settings__message{margin-top:10px!important;font-size:12px}
@media(hover:hover){.dsh-auto-router-settings__button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.dsh-auto-router-settings__button--primary:hover:not(:disabled){background:var(--dsw-alias-button-info-hover)}}
@media(max-width:500px){.dsh-auto-router-settings__row{grid-template-columns:minmax(0,1fr);gap:6px}.dsh-auto-router-settings__purpose{margin-left:22px}.dsh-auto-router-settings__actions .dsh-auto-router-settings__hint{width:100%;margin-left:0}}
`;

    // The existing ui-commands implementation calls execute(sessionId, line, []).
    // Its wire response is RpcResult<CommandExecution | undefined>, with the
    // actual CommandResult at value.result, not value.text.
    function decodeResponse(response, t) {
      if (!response || response.ok !== true) {
        throw new Error(response?.error?.message || t('commandFailed'));
      }
      const result = response.value?.result;
      if (!result || typeof result.text !== 'string') throw new Error(t('rejected'));
      let state;
      try {
        state = JSON.parse(result.text);
      } catch {
        throw new Error(result.kind === 'error' ? result.text : t('invalidResponse'));
      }
      if (!state || typeof state.enabled !== 'boolean' || typeof state.ready !== 'boolean'
          || (state.reason != null && typeof state.reason !== 'string')
          || (state.error != null && typeof state.error !== 'string')) {
        throw new Error(t('invalidResponse'));
      }
      if (result.kind === 'error' && !state.error) state.error = t('commandFailed');
      return state;
    }

    const PACKAGE = '@local/dsh-auto-model-router';
    const PURPOSES = ['auto', 'light', 'general', 'vision', 'expert'];
    const PURPOSE_LABELS = {
      auto: 'purposeAuto', light: 'purposeLight', general: 'purposeGeneral',
      vision: 'purposeVision', expert: 'purposeExpert',
    };
    const EMPTY_FORM = { status: 'loading', value: undefined, revision: undefined, writable: false };
    const modelKey = model => JSON.stringify([model.provider, model.model]);
    const readModels = value => Array.isArray(value?.models)
      ? value.models.map(item => ({ provider: item.provider, model: item.model, purpose: item.purpose || 'auto' }))
      : [];
    const modelsSignature = models => JSON.stringify(models.map(item => [item.provider, item.model, item.purpose]).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))));

    function decodeCatalog(response, t) {
      if (!response?.ok) throw new Error(response?.error?.message || t('catalogInvalid'));
      const catalog = response.value;
      if (!catalog || !Array.isArray(catalog.groups)
          || catalog.groups.some(group => typeof group.id !== 'string' || !Array.isArray(group.models)
            || group.models.some(model => typeof model.id !== 'string' || typeof model.name !== 'string'))) {
        throw new Error(t('catalogInvalid'));
      }
      return catalog;
    }

    function effortDescription(model, t) {
      const reasoning = model.reasoning;
      if (Array.isArray(reasoning?.efforts) && reasoning.efforts.length > 0) {
        return t('efforts', { efforts: reasoning.efforts.map(effort => effort.name || effort.id).join(' · ') });
      }
      if (reasoning?.defaultEffort) return t('channelDefault', { effort: reasoning.defaultEffort });
      return t('noEfforts');
    }

    // The bundle page does not currently pass ConfigPageForm, unlike row/item
    // pages. Native settings use the declared rowId (Entry.options.id), while
    // entryId includes the Loader ancestry. Use the owning row's declared key.
    function configurationEntry(bundles, t) {
      const bundle = bundles.find(item => item.name === PACKAGE);
      const row = bundle?.rows?.find(item => item.rowId === 'auto-model-router');
      if (!row?.rowId) throw new Error(t('settingsUnavailable'));
      return row.rowId;
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.commands', 'remote.session', 'remote.pluginManager', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'auto-model-router: locale');

        function ModelSettingsEditor({ form, t }) {
          const [catalog, setCatalog] = React.useState(null);
          const [catalogLoading, setCatalogLoading] = React.useState(true);
          const [catalogError, setCatalogError] = React.useState('');
          const [draft, setDraft] = React.useState(null);
          const [draftRevision, setDraftRevision] = React.useState(undefined);
          const [saving, setSaving] = React.useState(false);
          const [error, setError] = React.useState('');
          const [message, setMessage] = React.useState('');
          const alive = React.useRef(true);
          const catalogGeneration = React.useRef(0);
          const savingRef = React.useRef(false);
          React.useEffect(() => {
            alive.current = true;
            return () => { alive.current = false; catalogGeneration.current += 1; };
          }, []);

          const loadCatalog = React.useCallback(async () => {
            const generation = ++catalogGeneration.current;
            setCatalogLoading(true);
            setCatalogError('');
            try {
              const next = decodeCatalog(await ctx.remote.session.modelCatalog(), t);
              if (alive.current && generation === catalogGeneration.current) setCatalog(next);
            } catch (failure) {
              if (alive.current && generation === catalogGeneration.current) {
                setCatalogError(t('catalogFailed', { message: failure instanceof Error ? failure.message : String(failure) }));
              }
            } finally {
              if (alive.current && generation === catalogGeneration.current) setCatalogLoading(false);
            }
          }, [t]);
          React.useEffect(() => { void loadCatalog(); }, [loadCatalog]);

          const saved = readModels(form.state.value);
          const selected = draft === null ? saved : draft;
          const chosen = new Map(selected.map(item => [modelKey(item), item]));
          const dirty = draft !== null && modelsSignature(draft) !== modelsSignature(saved);
          const stale = draft !== null && !saving && form.state.revision !== draftRevision;
          const editable = form.state.status === 'ready' && form.state.writable && form.state.revision !== undefined && !saving;
          const groups = (catalog?.groups || []).filter(group => group.models.length > 0);
          const listed = new Set(groups.flatMap(group => group.models.map(model => modelKey({ provider: group.id, model: model.id }))));
          const missing = catalog !== null || catalogError ? selected.filter(item => !listed.has(modelKey(item))) : [];

          const edit = update => {
            if (!editable) return;
            if (draft === null) setDraftRevision(form.state.revision);
            setDraft(update(selected));
            setError('');
            setMessage('');
          };
          const toggle = (identity, checked) => edit(current => checked
            ? [...current.filter(item => modelKey(item) !== modelKey(identity)), { ...identity, purpose: 'auto' }]
            : current.filter(item => modelKey(item) !== modelKey(identity)));
          const changePurpose = (identity, purpose) => edit(current => current.map(item => modelKey(item) === modelKey(identity) ? { ...item, purpose } : item));
          const save = async event => {
            event.preventDefault();
            if (!editable || !dirty || stale || savingRef.current) return;
            savingRef.current = true;
            setSaving(true);
            setError('');
            setMessage('');
            try {
              const accepted = await form.mutate([{ op: 'set', path: ['models'], value: selected.map(item => ({ ...item })) }], draftRevision);
              if (!alive.current) return;
              if (accepted) {
                setDraft(null);
                setDraftRevision(undefined);
                setMessage(t('saved'));
              } else setError(t('saveFailed'));
            } catch (failure) {
              if (alive.current) setError(failure instanceof Error ? failure.message : String(failure));
            } finally {
              savingRef.current = false;
              if (alive.current) setSaving(false);
            }
          };
          const cancel = () => { setDraft(null); setDraftRevision(undefined); setError(''); setMessage(''); };
          const renderModel = (provider, model, isMissing = false) => {
            const identity = { provider, model: model.id };
            const checked = chosen.get(modelKey(identity));
            return h('div', { className: 'dsh-auto-router-settings__row', key: modelKey(identity) },
              h('label', { className: 'dsh-auto-router-settings__label' },
                h('input', { type: 'checkbox', checked: !!checked, disabled: !editable,
                  onChange: event => { toggle(identity, event.target.checked); } }),
                h('span', { className: 'dsh-auto-router-settings__name', title: provider + '/' + model.id },
                  model.name,
                  h('span', { className: 'dsh-auto-router-settings__efforts' }, isMissing ? t('missingModel') : effortDescription(model, t)))),
              checked ? h('select', {
                className: 'dsh-auto-router-settings__purpose',
                'aria-label': t('purpose', { model: model.name }),
                value: checked.purpose,
                disabled: !editable,
                onChange: event => { changePurpose(identity, event.target.value); },
              }, PURPOSES.map(purpose => h('option', { key: purpose, value: purpose }, t(PURPOSE_LABELS[purpose])))) : null);
          };

          return h('form', { className: 'dsh-auto-router-settings', onSubmit: save, 'aria-label': t('settingsTitle') },
            h('style', null, css),
            h('div', { className: 'dsh-auto-router-settings__head' },
              h('h4', null, t('settingsTitle')),
              h('button', { type: 'button', className: 'dsh-auto-router-settings__button', disabled: catalogLoading, onClick: () => { void loadCatalog(); } }, t(catalogLoading ? 'refreshing' : 'refresh'))),
            h('p', { className: 'dsh-auto-router-settings__hint' }, t('settingsHelp')),
            form.state.status === 'loading' ? h('p', { role: 'status' }, t('settingsLoading')) : null,
            form.state.status === 'unavailable' ? h('p', { className: 'dsh-auto-router-settings__error', role: 'status' }, t('settingsUnavailable')) : null,
            form.state.status === 'ready' && !form.state.writable ? h('p', { className: 'dsh-auto-router-settings__hint' }, t('settingsReadOnly')) : null,
            form.state.status === 'ready' && selected.length === 0 ? h('p', { className: 'dsh-auto-router-settings__hint' }, t('settingsEmpty')) : null,
            catalogLoading ? h('p', { className: 'dsh-auto-router-settings__hint', role: 'status' }, t('catalogLoading')) : null,
            catalogError ? h('p', { className: 'dsh-auto-router-settings__error', role: 'alert' }, catalogError) : null,
            (catalog?.failures || []).map((failure, index) => h('p', { key: failure.id || index, className: 'dsh-auto-router-settings__error', role: 'status' }, t('catalogPartial', { provider: failure.name || failure.id, message: failure.message }))),
            !catalogLoading && !catalogError && groups.length === 0 ? h('p', { className: 'dsh-auto-router-settings__hint' }, t('catalogEmpty')) : null,
            groups.map(group => h('fieldset', { className: 'dsh-auto-router-settings__group', key: group.id },
              h('legend', { title: group.id }, group.name || group.id),
              group.models.map(model => renderModel(group.id, model)))),
            missing.length > 0 ? h('fieldset', { className: 'dsh-auto-router-settings__group' },
              h('legend', null, t('missingTitle')),
              missing.map(item => renderModel(item.provider, { id: item.model, name: item.provider + '/' + item.model }, true))) : null,
            h('div', { className: 'dsh-auto-router-settings__actions' },
              h('button', { type: 'submit', className: 'dsh-auto-router-settings__button dsh-auto-router-settings__button--primary', disabled: !editable || !dirty || stale }, t(saving ? 'saving' : 'save')),
              h('button', { type: 'button', className: 'dsh-auto-router-settings__button', disabled: draft === null || saving, onClick: cancel }, t('cancel')),
              h('span', { className: 'dsh-auto-router-settings__hint' }, t('settingsSelected', { count: selected.length }))),
            error || stale ? h('p', { className: 'dsh-auto-router-settings__error dsh-auto-router-settings__message', role: 'alert' }, error || t('staleDraft')) : null,
            message ? h('p', { className: 'dsh-auto-router-settings__message', role: 'status' }, message) : null);
        }

        function NativeSettingsResolver({ t }) {
          const [resolved, setResolved] = React.useState(null);
          const [error, setError] = React.useState('');
          const [retry, setRetry] = React.useState(0);
          React.useEffect(() => {
            let active = true;
            setError('');
            void (async () => {
              try {
                const response = await ctx.remote.pluginManager.listBundles();
                if (!response.ok) throw new Error(response.error?.message || t('settingsUnavailable'));
                const entryId = configurationEntry(response.value, t);
                const controller = ctx.configForms.get(entryId);
                if (active) setResolved({ entryId, controller });
              } catch (failure) {
                if (active) setError(failure instanceof Error ? failure.message : String(failure));
              }
            })();
            return () => { active = false; };
          }, [retry, t]);
          const controller = resolved?.controller;
          const subscribe = React.useCallback(listener => controller ? controller.subscribe(listener) : () => {}, [controller]);
          const getSnapshot = React.useCallback(() => controller ? controller.getSnapshot() : EMPTY_FORM, [controller]);
          const state = React.useSyncExternalStore(subscribe, getSnapshot);
          if (error) return h('div', { className: 'dsh-auto-router-settings' }, h('style', null, css),
            h('p', { className: 'dsh-auto-router-settings__error', role: 'alert' }, error),
            h('button', { type: 'button', className: 'dsh-auto-router-settings__button', onClick: () => { setRetry(value => value + 1); } }, t('retry')));
          if (!controller) return h('p', { role: 'status' }, t('settingsLoading'));
          return h(ModelSettingsEditor, { key: resolved.entryId, t,
            form: { state, mutate: (ops, revision) => controller.mutate(ops, revision) } });
        }

        function RouterSettings(props) {
          if (props.view === 'summary') return h('span', null, props.t('settingsSummary'));
          return props.form ? h(ModelSettingsEditor, { form: props.form, t: props.t }) : h(NativeSettingsResolver, { t: props.t });
        }

        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config', key: PACKAGE, locale: NS,
        }, RouterSettings));

        function AutoModelSwitch(props) {
          const { sessionId, t } = props;
          const open = props.useSession(state => state.openState === 'open');
          const running = props.useSession(state => state.running);
          const unavailable = props.useSession(state => state.removed || state.subagent !== null);
          const projected = props.useProjection('modelSelection');
          const [state, setState] = React.useState({
            enabled: false, ready: false, selection: null, reason: '', error: null,
          });
          const [loaded, setLoaded] = React.useState(false);
          const [pending, setPending] = React.useState(false);
          const [failure, setFailure] = React.useState('');
          const alive = React.useRef(true);
          const generation = React.useRef(0);
          const mutating = React.useRef(false);

          React.useEffect(() => {
            alive.current = true;
            return () => {
              alive.current = false;
              generation.current += 1;
            };
          }, []);

          const request = React.useCallback(async action => {
            if (!alive.current || !open || unavailable || mutating.current) return;
            const ticket = ++generation.current;
            if (action !== 'status') {
              mutating.current = true;
              setPending(true);
            }
            try {
              const response = await ctx.remote.commands.execute(sessionId, '/auto-model ' + action, []);
              const next = decodeResponse(response, t);
              if (!alive.current || ticket !== generation.current) return;
              // Never set enabled optimistically: only the addressed Host reply
              // can establish the switch's checked state.
              setState(next);
              setLoaded(true);
              setFailure(next.error || '');
            } catch (error) {
              if (!alive.current || ticket !== generation.current) return;
              setFailure(error instanceof Error ? error.message : String(error));
            } finally {
              if (action !== 'status') mutating.current = false;
              if (alive.current && ticket === generation.current) setPending(false);
            }
          }, [sessionId, open, unavailable, t]);

          const previousRunning = React.useRef(running);
          React.useEffect(() => {
            const finished = previousRunning.current && !running;
            previousRunning.current = running;
            if (open && !unavailable && (!loaded || finished)) void request('status');
          }, [request, open, unavailable, running, loaded]);

          if (unavailable) return null;
          const problem = failure || (loaded && state.enabled && !state.ready ? t('unavailable') : '');
          let title = !loaded ? t('loading') : state.enabled ? (state.reason || t('on')) : t('off');
          const selected = projected?.next || projected?.lastUsed || state.selection;
          if (state.enabled && selected && typeof selected.model === 'string') {
            const provider = typeof selected.provider === 'string' ? selected.provider + '/' : '';
            const effort = typeof selected.reasoningEffort === 'string' ? ' · ' + selected.reasoningEffort : '';
            title = t('selected', { model: provider + selected.model, effort, reason: state.reason || t('on') });
          }
          if (problem) title = t('failed', { message: problem });
          const disabled = !open || pending || (!loaded && !failure);
          return h('span', { className: 'dsh-auto-model-router' },
            h('style', null, css),
            h('button', {
              type: 'button',
              role: 'switch',
              'aria-label': t('accessible'),
              'aria-checked': state.enabled,
              'aria-busy': pending || (!loaded && !failure),
              className: 'dsh-auto-model-router__switch',
              disabled,
              title,
              onClick: () => {
                void request(!loaded ? 'status' : state.enabled ? 'off' : 'on');
              },

            },
            h('span', { className: 'dsh-auto-model-router__track', 'aria-hidden': true },
              h('span', { className: 'dsh-auto-model-router__thumb' })),
            t('auto')),
            problem ? h('span', {
              className: 'dsh-auto-model-router__error',
              role: 'status',
              title: problem,
              'aria-label': problem,
            }, failure ? t('errorLabel') : t('unavailableLabel')) : null,
          );
        }

        // Keying the child by the Slot's scoped identity makes switching
        // Sessions unmount its state and invalidate every outstanding reply.
        function ScopedAutoModelSwitch(props) {
          return h(AutoModelSwitch, { ...props, key: props.sessionId });
        }

        ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
          name: 'conversation.chat.commandview', key: 'auto-model',
        }, ({node}) => node.outcome?.kind === 'error'
          ? h('div', {role: 'alert', style: {color: 'var(--dsw-alias-state-error-primary)'}}, node.outcome.text)
          : null));

        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'auto-model-router',
          order: 5,
          locale: NS,
        }, ScopedAutoModelSwitch));
      },
    };
  },
});
