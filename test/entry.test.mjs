import test from 'node:test';
import assert from 'node:assert/strict';
import {apply, Config} from '../src/entry.mjs';
import {defaultRuntime} from '../src/runtime.mjs';

test('configuration without a runtime loads the current built Host and preserves selected models', async () => {
  const models = [{provider: 'fixture', model: 'selected', purpose: 'general'}];
  const config = Config({models});
  assert.equal(config.runtime, defaultRuntime);
  let tool;
  const ctx = {
    fiber: {entry: {options: {id: 'auto-model-router'}}},
    llm: {listProviders: () => []},
    settings: {configure() {}}, commands: {register() {}},
    tools: {register(value) {tool = value;}},
    effect: callback => callback(), on() {},
  };
  await apply(ctx, config);
  const state = await tool.execute({action: 'status'}, {agent: {id: 'fixture', model: {current: () => null}}});
  assert.equal(state.models.length, 1);
  assert.equal(state.models[0].model, 'selected');
});

test('legacy runtime values remain explicit configuration overrides', () => {
  const runtime = '../dist/host-37cc24389251d878/host.mjs';
  assert.equal(Config({runtime}).runtime, runtime);
});

test('the public entry executes an explicit runtime instead of silently replacing it', async () => {
  const runtime = 'data:text/javascript,export function apply(ctx,config){ctx.selected=config.runtime}';
  const ctx = {};
  await apply(ctx, Config({runtime}));
  assert.equal(ctx.selected, runtime);
});
