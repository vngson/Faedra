import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { createStore, validateTask, validateApp } from '../lib/store.mjs';
import { createApp } from '../server.mjs';
import { request as httpRequest } from 'node:http';

test('task/app validation rejects unsafe URLs, invalid dates and malformed fields', () => {
  for (const url of ['javascript:alert(1)', 'file:///secret', 'http://user:password@localhost:3456', '//localhost:5173']) assert.throws(() => validateApp({ name: 'App', url }));
  for (const due of ['2026-02-30', 'not-a-date', '2026-2-1']) assert.throws(() => validateTask({ title: 'Việc', due }));
  assert.throws(() => validateTask({ title: ' ', done: false }));
  assert.throws(() => validateTask({ title: 'Việc', done: 'false' }));
  assert.equal(validateApp({ name: 'Lexora', url: 'http://localhost:5173', icon: 'invalid' }).url, 'http://localhost:5173/');
  assert.equal(validateTask({ title: '  Gọi cho mẹ  ', due: '2028-02-29' }).title, 'Gọi cho mẹ');
});
test('SQLite survives reopening; deleting all apps does not reseed; invalid restores preserve data', () => {
  const testRoot = resolve('.test-artifacts'); mkdirSync(testRoot, { recursive: true });
  const dir = mkdtempSync(join(testRoot, 'store-')), path = join(dir, 'state.sqlite');
  let store;
  try {
    store = createStore(path);
    assert.deepEqual(store.snapshot().apps.map(a => a.id).sort(), ['lexora', 'perlora']);
    const id = store.saveTask({ title: 'Mua đồ ăn', note: 'Rau và trái cây', due: '2026-12-04' });
    store.saveTask({ title: 'Mua đồ ăn', done: true }, id);
    const backup = store.snapshot();
    assert.equal(backup.tasks[0].done, true);
    assert.equal(store.saveTask({ title: 'không có' }, 'unknown'), null);
    assert.throws(() => store.restore({ ...backup, tasks: [...backup.tasks, backup.tasks[0]] }));
    assert.throws(() => store.restore({ ...backup, apps: [{ ...backup.apps[0], url: 'javascript:alert(1)' }] }));
    assert.throws(() => store.restore({ ...backup, tasks: [{ ...backup.tasks[0], id: 'bad/id' }] }));
    assert.deepEqual(store.snapshot(), backup);
    store.remove('tasks', id); store.restore(backup);
    assert.deepEqual(store.snapshot(), backup);
    for (const app of backup.apps) store.remove('apps', app.id);
    store.close(); store = createStore(path);
    assert.equal(store.snapshot().tasks[0].title, 'Mua đồ ăn');
    assert.equal(store.snapshot().apps.length, 0);
  } finally { store?.close(); assert.ok(resolve(dir).startsWith(testRoot + sep)); rmSync(dir, { recursive: true, force: true }); }
});
test('HTTP CRUD, backup, origin guard, body limits, and private file isolation', async t => {
  const server = createApp({ database: ':memory:' });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (path, method = 'GET', body, headers = {}) => fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  const response = await request('/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
  const html = await response.text();
  assert.match(html, /Faedra/);
  assert.equal((await request('/enhancements.css')).status, 200);
  const images = [...new Set([...html.matchAll(/src="(\/assets\/[^\"]+)"/g)].map(match => match[1]))];
  assert.ok(images.length >= 2, 'Original logo and hero image must be present');
  for (const image of images) {
    const asset = await request(image);
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get('Content-Type'), /^image\//);
  }
  for (const path of ['/runtime/faedra.sqlite', '/ecosystem.json', '/lib/store.mjs', '/assets/..%2f..%2fserver.mjs']) assert.equal((await request(path)).status, 404);
  const foreignHostStatus = await new Promise((resolve, reject) => {
    const req = httpRequest(`${base}/api/state`, { headers: { Host: 'evil.example:4173' } }, res => { res.resume(); resolve(res.statusCode); });
    req.on('error', reject); req.end();
  });
  assert.equal(foreignHostStatus, 403);
  assert.equal((await request('/api/tasks', 'POST', { title: 'Việc' }, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await request('/api/tasks', 'POST', { title: 'Việc' }, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await request('/api/tasks', 'POST', { title: ' ' })).status, 400);
  const { id } = await (await request('/api/tasks', 'POST', { title: 'Gọi cho mẹ', due: '2026-12-04' })).json();
  assert.ok(id);
  assert.equal((await request(`/api/tasks/${id}`, 'PUT', { title: 'Gọi cho mẹ', done: true })).status, 200);
  const backupResponse = await request('/api/backup');
  assert.match(backupResponse.headers.get('Content-Disposition'), /attachment/);
  const backup = await backupResponse.json();
  assert.equal(backup.tasks[0].title, 'Gọi cho mẹ');
  assert.equal(backup.tasks[0].done, true);
  assert.equal((await request(`/api/tasks/${id}`, 'DELETE')).status, 200);
  assert.equal((await request('/api/restore', 'POST', backup)).status, 200);
  assert.equal((await (await request('/api/state')).json()).tasks.length, 1);
  const app = await (await request('/api/apps', 'POST', { name: 'Nhà mình', url: 'https://example.com', icon: 'home' })).json();
  assert.equal((await request(`/api/apps/${app.id}`, 'PUT', { name: 'Nhà mình mới', url: 'http://localhost:9000' })).status, 200);
  assert.equal((await request(`/api/apps/${app.id}`, 'DELETE')).status, 200);
  assert.equal((await request('/api/tasks', 'POST', { title: 'a'.repeat(2_000_001) })).status, 413);
});
