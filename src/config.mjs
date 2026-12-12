import Schema from '@deepseek-ai/schemastery';
import {defaultRuntime} from './runtime.mjs';

export const Config = Schema.object({
  models: Schema.array(Schema.object({
    provider: Schema.string().required(), model: Schema.string().required(),
    purpose: Schema.union(['auto', 'light', 'general', 'vision', 'expert']).default('auto'),
  })).default([]).description('参与自动切换的模型').volatile(),
  runtime: Schema.string().default(defaultRuntime),
});
export const inject = ['llm', 'agents', 'commands', 'tools', 'tokenMeter', 'settings'];
