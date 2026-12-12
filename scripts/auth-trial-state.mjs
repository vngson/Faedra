import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from './supabase-local.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const apps = [['home', 'faedra'], ['aucora', 'aucora_data']];

export function assertPreparationEmpty(work) {
  assert.ok(!existsSync(work) || readdirSync(work).length === 0,
    'Trial directory is not empty; keep its code/data/secrets and use the existing trial or a new checkpoint, never prepare over it');
}

export function validateBackendState(config, states, overlays) {
  for (const [app] of apps) {
    const key = 'FAEDRA_' + app.toUpperCase() + '_BACKEND';
    if (!overlays[app] && config[key] === undefined) continue;
    assert.ok(overlays[app], `${app}: PostgreSQL adapter is not prepared`);
    const state = states[app];
    assert.ok(state && ['sqlite', 'postgres'].includes(state.backend), `${app}: authoritative backend is unavailable`);
    assert.equal(state.frozen, false, `${app}: backend is frozen; resume its interrupted migration before startup`);
    assert.equal(config[key] ?? 'sqlite', state.backend, `${app}: configured backend disagrees with the database; do not start a stale writer`);
  }
}

export function assertBackendState(work) {
  assert.equal(work, resolve(root, '.test-artifacts/phase5b/workspace'));
  const config = JSON.parse(readFileSync(work + '/trial-env.json', 'utf8'));
  assert.equal(config.AUCORA_DATABASE_PATH, work + '/data/aucora.sqlite', 'Aucora database must remain inside the isolated trial');
  const overlays = Object.fromEntries(apps.map(([app]) => [app, existsSync(work + '/' + app + '-postgres-overlay.json')]));
  const advanced = apps.some(([app]) => overlays[app] || config['FAEDRA_' + app.toUpperCase() + '_BACKEND'] !== undefined);
  const states = {};
  if (advanced) {
    assert.equal(config.FAEDRA_AUTH_TRIAL, '1');
    assert.equal(config.FAEDRA_OWNERSHIP_TRIAL, '1');
    assert.equal(config.NEXT_PUBLIC_SUPABASE_URL, 'http://127.0.0.1:55431');
    assert.equal(sql("select shobj_description(oid,'pg_database') from pg_database where datname=current_database();"), 'faedra-local-5a:fixtures-only');
    for (const [app, schema] of apps) {
      if (!overlays[app]) continue;
      assert.equal(sql(`select to_regclass('${schema}.backend_state') is not null;`), 't', `${app}: authoritative backend table is missing`);
      states[app] = JSON.parse(sql(`select row_to_json(s) from ${schema}.backend_state s where id=true;`));
    }
  }
  validateBackendState(config, states, overlays);
}

export function aucoraStartup(source) {
  const guarded = "if(process.env.FAEDRA_AUCORA_BACKEND!=='postgres')await getBackend().store.importLocalPacks();";
  if (source.includes(guarded)) return source;
  const anchor = 'getBackend().store.importLocalPacks();';
  assert.ok(source.includes(anchor), 'Aucora startup overlay anchor changed');
  return source.replace(anchor, guarded);
}
