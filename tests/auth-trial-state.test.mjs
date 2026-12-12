import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { assertPreparationEmpty, validateBackendState, aucoraStartup } from '../scripts/auth-trial-state.mjs';

test('startup checks authoritative backend, freeze and adapter presence; old 5B remains compatible', () => {
  assert.doesNotThrow(() => validateBackendState({}, {}, {}));
  const config = { FAEDRA_HOME_BACKEND: 'postgres', FAEDRA_AUCORA_BACKEND: 'postgres' };
  const states = { home: { backend: 'postgres', frozen: false }, aucora: { backend: 'postgres', frozen: false } };
  const overlays = { home: true, aucora: true };
  assert.doesNotThrow(() => validateBackendState(config, states, overlays));
  assert.throws(() => validateBackendState(config, { ...states, home: { backend: 'postgres', frozen: true } }, overlays), /frozen/);
  assert.throws(() => validateBackendState({ ...config, FAEDRA_AUCORA_BACKEND: 'sqlite' }, states, overlays), /stale writer/);
  assert.throws(() => validateBackendState(config, { ...states, aucora: null }, overlays), /unavailable/);
  assert.throws(() => validateBackendState(config, states, { ...overlays, aucora: false }), /not prepared/);
});

test('prepare refuses partial workspaces without touching their data or secrets', t => {
  const temporary = mkdtempSync(resolve(tmpdir(), 'faedra-prepare-'));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const work = resolve(temporary, 'workspace');
  assert.doesNotThrow(() => assertPreparationEmpty(work));
  mkdirSync(work);
  assert.doesNotThrow(() => assertPreparationEmpty(work));
  const secret = resolve(work, 'trial-env.json');
  writeFileSync(secret, 'synthetic-secret-must-survive');
  assert.throws(() => assertPreparationEmpty(work), /not empty/);
  assert.equal(readFileSync(secret, 'utf8'), 'synthetic-secret-must-survive');
});

test('Aucora startup does not import SQLite packs on PostgreSQL and is idempotent', () => {
  const source = 'getBackend().store.importLocalPacks();await application.prepare();';
  const guarded = aucoraStartup(source);
  assert.match(guarded, /FAEDRA_AUCORA_BACKEND!=='postgres'/);
  assert.equal(aucoraStartup(guarded), guarded);
  assert.throws(() => aucoraStartup('unknown startup'), /anchor changed/);
});

test('status/stop imports do not need TypeScript or a generated dependency directory', t => {
  const temporary = mkdtempSync(resolve(tmpdir(), 'faedra-generator-import-'));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const module = resolve(temporary, 'generator.mjs');
  cpSync(new URL('../scripts/aucora-postgres-generate.mjs', import.meta.url), module);
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify('file://' + module)})`], { encoding: 'utf8', env });
  assert.equal(result.status, 0, result.stderr);
});
