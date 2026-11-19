import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {decideRoute, isHumanInput, modelKey, selectionFor} from '../src/routing.mjs';
import {apply} from '../src/host.mjs';
import {Config} from '../src/config.mjs';
const user = text => ({role: 'user', source: {kind: 'user'}, content: [{type: 'text', text}]});
const make = (provider, model, purpose = 'auto', efforts = ['low','medium','high','xhigh']) => ({provider, model, name: model, purpose, modalities: ['text','image'], contextWindow: 1000000, ...(efforts ? {reasoning: {efforts: efforts.map(id => ({id}))}} : {})});
const models = [make('vendor-a','luna'), make('vendor-b','terra'), make('vendor-c','sol'), make('vendor-d','astra'),make('vendor-e','no-reasoning','general',null)];
const choose = (text, extras = {}) => decideRoute({message: user(text), history: [], models, ...extras});
const expected = (model, reasoningEffort) => ({provider: models.find(item => item.model === model).provider, model, ...(reasoningEffort ? {reasoningEffort} : {})});
for (const [text, model, effort] of [
  ['批量提取表格中的ID','luna','low'], ['只识别截图中的按钮','terra','low'], ['分析截图并核对界面资源布局','terra','medium'],
  ['按历史模板只改日期字段','sol','low'], ['查一下我的skill目录是否都同步了','sol','medium'], ['完成常规Lua开发和测试','sol','medium'],
  ['兼容迁移每条主动规则的独立策略','sol','high'], ['深度审查请求处理调用链','sol','xhigh'],
  ['已经多轮调查仍无法定位跨系统死锁根因','astra','high'], ['极难的多系统安全审计','astra','xhigh'],
]) test('task profile with configured providers: '+text, () => assert.deepEqual(choose(text).selection, expected(model,effort)));

test('an unknown vendor works with one checked model and its actual effort IDs', () => {
  const pool = [make('other-vendor','custom-model','auto',['low','high'])];
  assert.deepEqual(choose('普通开发任务',{models:pool}).selection,{provider:'other-vendor',model:'custom-model',reasoningEffort:'high'});
});
test('explicit purpose can assign an unfamiliar model to expert work', () => {
  const pool = [make('private-service','daily','general'),make('another-service','reviewer','expert')];
  assert.equal(choose('跨系统疑难根因',{models:pool}).selection.model,'reviewer');
});
test('no reasoning declaration means omit the effort instead of inventing one', () => {
  const pool = [make('custom','no-reasoning','general',null)];
  assert.deepEqual(choose('常规任务',{models:pool}).selection,{provider:'custom',model:'no-reasoning'});
});
test('max is not automatically selected when it is the only supported effort', () => {
  assert.equal(selectionFor(make('vendor','max-only','auto',['max']),'high'),null);
  assert.throws(()=>choose('普通任务',{models:[make('vendor','max-only','auto',['max'])]}),/max/);
});
test('continuation retains only a still-checked model', () => {
  const current = expected('astra','high');
  assert.deepEqual(choose('继续',{current}).selection,current);
  const result = choose('继续',{current,models:[models[2]]});
  assert.equal(result.selection.model,'sol');
});
test('an empty pool never falls back to the developer machine model', () => {
  assert.throws(()=>choose('普通开发任务',{models:[]}),/勾选/);
});
test('history remains context while only checked image-capable models are eligible', () => {
  const image = {role:'user',source:{kind:'user'},content:[{type:'image',attachment:{}}]};
  assert.throws(()=>choose('修复请求处理逻辑',{models:[{...models[2],modalities:['text']}],history:[image]}),/上下文/);
  assert.equal(choose('把这个改一下',{models:[models[2]],history:[user('需要兼容迁移旧配置')]}).selection.reasoningEffort,'high');
});
test('model identity remains unambiguous with slashes', () => {
  assert.notEqual(modelKey({provider:'a/b',model:'c'}),modelKey({provider:'a',model:'b/c'}));
});
test('runtime reminders are not reclassified as human tasks', () => {
  assert.equal(isHumanInput(user('<system-reminder>runtime</system-reminder>')),false);
});
test('the public configuration starts empty', () => assert.deepEqual(Config({runtime:'../dist/fixture/host.mjs'}).models.get(),[]));
test('the loader mounts the package root so DSH discovers the chat client', async () => {
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8');
  const loaderName = patch.match(/^\s+name: '([^']+)'$/m)?.[1];
  assert.equal(loaderName, manifest.name, 'DSH excludes package subpaths from the client graph');
  assert.equal(manifest.dsh.client.platform, 'web');
  const client = await readFile(new URL('../' + manifest.exports['./client'], import.meta.url), 'utf8');
  assert.ok(client.includes("id: '" + manifest.name + "'"));
});

async function host(initial = models.slice(2,4).map(({provider,model,purpose})=>({provider,model,purpose}))) {
  let checked = initial, tool, command;
  const listeners = new Map(), disposers = [];
  const ctx = {
    fiber:{entry:{id:'different-profile:auto-model-router',options:{id:'auto-model-router'}}},
    llm:{listProviders:()=>models.map(item=>({id:item.provider,name:item.provider})),listModels:async provider=>models.filter(item=>item.provider===provider).map(item=>({id:item.model,name:item.name})),resolveModelInfo:async(provider,id)=>{const item=models.find(item=>item.provider===provider&&item.model===id);return {name:item.name,inputModalities:item.modalities,context:{contextWindow:item.contextWindow},reasoning:item.reasoning};}},
    settings:{configure:()=>()=>{},update:async(ns,patch)=>{assert.equal(ns,ctx.fiber.entry.options.id);checked=Config({runtime:'../dist/fixture/host.mjs',...patch}).models.get();}},
    commands:{register:value=>{command=value;}},tools:{register:value=>{tool=value;}},
    tokenMeter:{measure:()=>({totalTokens:0}),estimateMessage:message=>message.content[0].text.length},logger:{warn(){}},
    on:(name,callback)=>listeners.set(name,callback),effect:callback=>disposers.push(callback()),
  };
  await apply(ctx,{models:{get:()=>checked}});
  let current = {provider:'vendor-c',model:'sol',reasoningEffort:'medium'};const selections=[];
  const parked=[];
  const agent={id:'fixture-session',session:{deriveMessages:()=>[]},inbox:{append:(target,message)=>{assert.equal(target,'next-step');parked.push(message);}},model:{current:()=>current,select:value=>{current=value;selections.push(value);}}};
  const run = args => tool.execute(args,{agent});
  return {agent,listeners,selections,parked,run,command,dispose:()=>Promise.all(disposers.map(fn=>fn()))};
}
test('configuration is persisted through native settings; next input immediately respects unchecking', async () => {
  const f=await host();try{
    await f.run({action:'on'});
    f.listeners.get('agent/inbox/claimed')({agent:f.agent,message:user('跨系统疑难根因'),turn:1});
    assert.equal(f.agent.model.current().model,'astra');
    const saved=await f.run({action:'configure',models:[{provider:'vendor-c',model:'sol',purpose:'general'}]});
    assert.equal(saved.enabled,true);assert.equal(saved.settingsNamespace,'auto-model-router');
    f.listeners.get('agent/inbox/claimed')({agent:f.agent,message:user('继续'),turn:2});
    assert.equal(f.agent.model.current().model,'sol');
  }finally{await f.dispose();}
});
test('catalogue is runtime-owned and configure rejects nonexistent IDs without modifying the saved selection', async () => {
  const f=await host();try{
    const directory=await f.run({action:'catalog'});assert.equal(directory.groups.length,5);assert.deepEqual(directory,JSON.parse(JSON.stringify(directory)));
    await assert.rejects(f.run({action:'configure',models:[{provider:'not-a-provider',model:'unknown'}]}),/目录/);
    assert.equal((await f.run({action:'status'})).models.length,2);
  }finally{await f.dispose();}
});
test('preview does not select a model; empty configuration cannot enable automation', async () => {
  const f=await host([]);try{
    await assert.rejects(f.run({action:'on'}),/勾选/);
    await f.run({action:'configure',models:[{provider:'vendor-c',model:'sol'}]});
    assert.equal((await f.run({action:'preview',text:'兼容迁移'})).preview.selection.model,'sol');
    assert.equal(f.selections.length,0);
    const noReasoning=await f.run({action:'configure',models:[{provider:'vendor-e',model:'no-reasoning'}]});
    assert.deepEqual(noReasoning,JSON.parse(JSON.stringify(noReasoning)));
  }finally{await f.dispose();}
});
