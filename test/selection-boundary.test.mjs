import test from 'node:test';
import assert from 'node:assert/strict';
import {apply} from '../src/host.mjs';
import {decideRoute} from '../src/routing.mjs';
const model={provider:'vendor',model:'configured',name:'Configured',purpose:'general',modalities:['text'],contextWindow:10000,reasoning:{efforts:[{id:'high'},{id:'max'}],defaultEffort:'max'}};
const message={id:'user-original',role:'user',source:{kind:'user'},content:[{type:'text',text:'继续'}]};
for (const current of [{provider:'vendor',model:'configured',reasoningEffort:'max'},{provider:'vendor',model:'configured'}]) {
  test('continuation does not retain explicit or implicit max: '+JSON.stringify(current),()=>{
    assert.deepEqual(decideRoute({message,history:[],current,models:[model]}).selection,{provider:'vendor',model:'configured',reasoningEffort:'high'});
  });
}
test('clearing the whitelist parks original input once and rejects the step without using the old model',async()=>{
  let checked=[{provider:'vendor',model:'configured'}], tool, selected=0;
  const listeners=new Map(),parked=[];
  const ctx={fiber:{entry:{id:'profile:auto-model-router',options:{id:'auto-model-router'}}},
    llm:{listProviders:()=>[{id:'vendor',name:'Vendor'}],listModels:async()=>[{id:'configured',name:'Configured'}],resolveModelInfo:async()=>({name:model.name,inputModalities:model.modalities,context:{contextWindow:model.contextWindow},reasoning:model.reasoning})},
    settings:{configure:()=>()=>{}},commands:{register(){}},tools:{register:value=>{tool=value;}},tokenMeter:{measure:()=>({totalTokens:0}),estimateMessage:()=>10},
    effect:callback=>callback(),on:(name,callback)=>listeners.set(name,callback),logger:{warn(){}},
  };
  await apply(ctx,{models:{get:()=>checked}});
  const agent={id:'isolated',session:{deriveMessages:()=>[]},model:{current:()=>({provider:'vendor',model:'old-unchecked',reasoningEffort:'high'}),select:()=>{selected++;}},inbox:{append:(target,value)=>parked.push({target,value})}};
  await tool.execute({action:'on'},{agent});checked=[];
  listeners.get('agent/inbox/claimed')({agent,message,turn:1});
  let nextCalled=false;
  const decision=await listeners.get('agent/pre-step')({agent,messages:[message]},async()=>{nextCalled=true;return {kind:'enter',messages:[message]};});
  assert.equal(decision.kind,'reject');assert.equal(nextCalled,false);assert.equal(selected,0);
  assert.deepEqual(parked,[{target:'next-step',value:message}]);
  assert.match((await tool.execute({action:'status'},{agent})).error,/输入保留/);
  checked=[{provider:'vendor',model:'configured'}];
  listeners.get('agent/inbox/claimed')({agent,message,turn:2});
  const resumed=await listeners.get('agent/pre-step')({agent,messages:[message]},async()=>({kind:'enter',messages:[message]}));
  assert.equal(resumed.kind,'enter');assert.equal(selected,1);assert.equal(parked.length,1);
});
