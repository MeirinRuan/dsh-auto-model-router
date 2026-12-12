import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

async function loadSettings({configForms, models}) {
  const source = await readFile(new URL('../src/client.js', import.meta.url), 'utf8');
  const effects = [], states = [];
  const React = {
    createElement: (type, props, ...children) => ({type, props: {...props, children}}),
    useState(value) {const index = cursor++; if (index >= states.length) states.push(value); return [states[index], next => {states[index] = next;}];},
    useRef: value => ({current: value}),
    useCallback: callback => callback,
    useEffect: callback => effects.push(callback),
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
  };
  let plugin, settings, cursor = 0;
  vm.runInNewContext(source, {window: {__ModuleLoader__: {load(definition) {plugin = definition.factory(() => React);}}}});
  assert.ok(plugin.inject.includes('remote.models'));
  assert.ok(!plugin.inject.includes('remote.pluginManager'));
  const ctx = {
    effect: callback => callback(), locale: {register() {}},
    slots: {inject: (_slot, callback) => callback(), register(slot, component) {if (slot.key === '@local/dsh-auto-model-router') settings = component;}},
    configForms, remote: {models},
  };
  plugin.apply(ctx);
  return {settings, effects, states, render(editor) {cursor = 0; return editor.type(editor.props);}};
}

const catalog = {groups: [{id: 'fixture', name: 'Fixture', models: [{id: 'model', name: 'Model'}]}]};

test('model settings read the models Remote catalog without a Session Remote', async () => {
  let calls = 0;
  const {settings, effects, states} = await loadSettings({models: {async catalog() {calls++; return {ok: true, value: catalog};}}});
  const editor = settings({form: {state: {value: {models: []}, status: 'ready', writable: true, revision: 1}}, t: value => value});
  editor.type(editor.props);
  for (const effect of effects) effect();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(states[0], catalog);
});

test('bundle detail uses the native row without listing plugins and saves the checked model at the draft revision', async () => {
  const writes = [];
  const form = {
    getSnapshot: () => ({value: {models: []}, status: 'ready', writable: true, revision: 7}),
    async mutate(ops, revision) {writes.push({ops, revision}); return true;},
  };
  const {settings, effects, render} = await loadSettings({
    configForms: {get(id) {assert.equal(id, 'auto-model-router'); return form;}},
    models: {async catalog() {return {ok: true, value: catalog};}},
  });
  const editor = render(settings({t: key => key}));
  render(editor);
  for (const effect of effects) effect();
  await new Promise(resolve => setImmediate(resolve));
  const group = render(editor).props.children.flat().find(child => child?.type === 'fieldset');
  const row = group.props.children[1][0];
  const checkbox = row.props.children[0].props.children[0];
  assert.equal(checkbox.props.disabled, false);
  checkbox.props.onChange({target: {checked: true}});
  await render(editor).props.onSubmit({preventDefault() {}});
  assert.deepEqual(structuredClone(writes), [{revision: 7, ops: [{op: 'set', path: ['models'],
    value: [{provider: 'fixture', model: 'model', purpose: 'auto'}]}]}]);
});
