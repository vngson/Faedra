import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createStore, validateTask, validateApp } from '../lib/store.ts';

test('Solora migrates existing links and keeps intentionally deleted links deleted', () => {
  const dir=mkdtempSync('/tmp/faedra-solora-'),path=join(dir,'state.sqlite');
  try {
    let store=createStore(path);store.saveTask({title:'Keep task'});const tasks=store.snapshot().tasks;store.close();
    const db=new DatabaseSync(path);
    db.prepare("UPDATE apps SET id='nodora',name='Nodora',description='Custom description' WHERE id='solora'").run();
    db.prepare("UPDATE meta SET key='nodora-app' WHERE key='solora-app'").run();db.close();
    store=createStore(path);try {const apps=store.snapshot().apps;assert.equal(apps.filter(a=>a.id==='solora').length,1);assert.ok(!apps.some(a=>a.id==='nodora'));assert.equal(apps.find(a=>a.id==='solora')?.name,'Solora');assert.equal(apps.find(a=>a.id==='solora')?.description,'Custom description');assert.deepEqual(store.snapshot().tasks,tasks);store.remove('apps','solora');} finally {store.close();}
    const old=new DatabaseSync(path);old.prepare("DELETE FROM meta WHERE key='solora-app'").run();old.close();
    store=createStore(path);try {assert.ok(!store.snapshot().apps.some(a=>a.id==='solora'));assert.deepEqual(store.snapshot().tasks,tasks);} finally {store.close();}
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('existing app links adopt Aucora without changing tasks or customized app fields', () => {
  const dir=mkdtempSync('/tmp/faedra-rebrand-'),path=join(dir,'state.sqlite');
  try {
    let store=createStore(path);store.saveTask({title:'Keep this task'});const tasks=store.snapshot().tasks;store.close();
    const db=new DatabaseSync(path);db.prepare("UPDATE apps SET id='lexora',name='Lexora',description='Custom description' WHERE id='aucora'").run();db.close();
    store=createStore(path);try {const app=store.snapshot().apps.find(a=>a.id==='aucora');assert.equal(app?.name,'Aucora');assert.equal(app?.description,'Custom description');assert.deepEqual(store.snapshot().tasks,tasks);} finally {store.close();}
    store=createStore(path);try {assert.equal(store.snapshot().apps.filter(a=>a.id==='aucora').length,1);} finally {store.close();}
  } finally {rmSync(dir,{recursive:true,force:true});}
});

test('task/app validation rejects unsafe URLs, invalid dates and malformed fields', () => {
  for (const url of ['javascript:alert(1)', 'file:///secret', 'http://user:password@localhost:3456', '//localhost:5173']) assert.throws(() => validateApp({ name: 'App', url }));
  for (const due of ['2026-02-30', 'not-a-date', '2026-2-1']) assert.throws(() => validateTask({ title: 'Việc', due }));
  assert.throws(() => validateTask({ title: ' ', done: false }));
  assert.throws(() => validateTask({ title: 'Việc', done: 'false' }));
  assert.equal(validateApp({ name: 'Aucora', url: 'http://localhost:5173', icon: 'invalid' }).url, 'http://localhost:5173/');
  assert.equal(validateTask({ title: '  Gọi cho mẹ  ', due: '2028-02-29' }).title, 'Gọi cho mẹ');
});
test('SQLite survives reopening; deleting all apps does not reseed; invalid restores preserve data', () => {
  const testRoot = resolve('.test-artifacts'); mkdirSync(testRoot, { recursive: true });
  const dir = mkdtempSync(join(testRoot, 'store-')), path = join(dir, 'state.sqlite');
  let store: ReturnType<typeof createStore> | undefined;
  try {
    store = createStore(path);
    assert.deepEqual(store.snapshot().apps.map(a => a.id).sort(), ['aucora', 'perlora', 'solora']);
    const id = store.saveTask({ title: 'Mua đồ ăn', note: 'Rau và trái cây', due: '2026-12-04' });
    assert.ok(id);
    store.saveTask({ title: 'Mua đồ ăn', done: true }, id);
    const backup = store.snapshot();
    assert.equal(backup.tasks[0].done, true);
    assert.equal(store.saveTask({ title: 'không có' }, 'unknown'), null);
    assert.throws(() => store!.restore({ ...backup, tasks: [...backup.tasks, backup.tasks[0]] }));
    assert.throws(() => store!.restore({ ...backup, apps: [{ ...backup.apps[0], url: 'javascript:alert(1)' }] }));
    assert.throws(() => store!.restore({ ...backup, tasks: [{ ...backup.tasks[0], id: 'bad/id' }] }));
    assert.deepEqual(store.snapshot(), backup);
    store.remove('tasks', id); store.restore(backup);
    assert.deepEqual(store.snapshot(), backup);
    for (const app of backup.apps) store.remove('apps', app.id);
    store.close(); store = createStore(path);
    assert.equal(store.snapshot().tasks[0].title, 'Mua đồ ăn');
    assert.equal(store.snapshot().apps.length, 0);
  } finally { store?.close(); assert.ok(resolve(dir).startsWith(testRoot + sep)); rmSync(dir, { recursive: true, force: true }); }
});
