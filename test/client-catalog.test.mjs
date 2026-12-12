import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('model settings read the models Remote catalog without a Session Remote', async () => {
  const source = await readFile(new URL('../src/client.js', import.meta.url), 'utf8');
  const effects = [], states = [];
  const React = {
    createElement: (type, props, ...children) => ({type, props: {...props, children}}),
    useState(value) {const index = states.length; states.push(value); return [value, next => {states[index] = next;}];},
    useRef: value => ({current: value}),
    useCallback: callback => callback,
    useEffect: callback => effects.push(callback),
  };
  let plugin, settings, calls = 0;
  const catalog = {groups: [{id: 'fixture', name: 'Fixture', models: [{id: 'model', name: 'Model'}]}]};
  vm.runInNewContext(source, {window: {__ModuleLoader__: {load(definition) {plugin = definition.factory(() => React);}}}});
  assert.ok(plugin.inject.includes('remote.models'));
  const ctx = {
    effect: callback => callback(), locale: {register() {}},
    slots: {inject: (_slot, callback) => callback(), register(slot, component) {if (slot.key === '@local/dsh-auto-model-router') settings = component;}},
    remote: {models: {async catalog() {calls++; return {ok: true, value: catalog};}}},
  };
  plugin.apply(ctx);
  const editor = settings({form: {state: {value: {models: []}, status: 'ready', writable: true, revision: 1}}, t: value => value});
  editor.type(editor.props);
  for (const effect of effects) effect();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(states[0], catalog);
});
