import test from 'node:test';
import assert from 'node:assert/strict';
import {apply} from '../src/host.mjs';

test('first-turn claimed text and growing tool surface exclude a checked narrow-window model', async () => {
  const listeners=new Map();let tool,current,surfaceTokens=0;
  const checked=['narrow','wide'].map(model=>({provider:'fixture',model,purpose:'general'}));
  const ctx={fiber:{entry:{id:'fixture:auto-model-router',options:{id:'auto-model-router'}}},
    llm:{listProviders:()=>[{id:'fixture',name:'Fixture'}],listModels:async()=>checked.map(item=>({id:item.model,name:item.model})),resolveModelInfo:async(_provider,model)=>({name:model,inputModalities:['text'],context:{contextWindow:model==='narrow'?100:20000}})},
    settings:{configure:()=>()=>{}},commands:{register(){}},tools:{register:value=>{tool=value;}},
    tokenMeter:{measure:()=>({totalTokens:surfaceTokens}),estimateMessage:message=>message.content[0].text.length},
    effect:callback=>callback(),on:(name,callback)=>listeners.set(name,callback),logger:{warn(){}},
  };
  await apply(ctx,{models:{get:()=>checked}});
  const agent={id:'window-test',session:{deriveMessages:()=>[]},model:{current:()=>current,select:value=>{current=value;}}};
  await tool.execute({action:'on'},{agent});
  const claim=text=>listeners.get('agent/inbox/claimed')({agent,turn:1,message:{role:'user',source:{kind:'user'},content:[{type:'text',text}]}});
  claim('解释'+'a'.repeat(10005));assert.equal(current.model,'wide');
  await listeners.get('agent/pre-step')({agent},async()=>({kind:'enter',messages:[]}));
  claim('解释中转站');assert.equal(current.model,'narrow');
  await listeners.get('agent/pre-step')({agent},async()=>({kind:'enter',messages:[]}));
  surfaceTokens=500;claim('解释中转站');assert.equal(current.model,'wide');
});
