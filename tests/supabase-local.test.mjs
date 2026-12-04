import test from 'node:test';
import assert from 'node:assert/strict';
import { sign, validateConfig, localUrl, origin, directory } from '../scripts/supabase-local.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const secret = 'b'.repeat(96);
const fixture = () => ({ LOCAL_DB_PASSWORD: 'a'.repeat(64), LOCAL_JWT_SECRET: secret,
  LOCAL_FIXTURE_PASSWORD: 'c'.repeat(64),
  LOCAL_ANON_KEY: sign({ iss:'faedra-local-5a', role:'anon', exp:4102444800 }, secret),
  LOCAL_SERVICE_ROLE_KEY: sign({ iss:'faedra-local-5a', role:'service_role', exp:4102444800 }, secret) });

test('local guard rejects remote configuration, keys from another project and expired keys', () => {
  assert.equal(origin, 'http://127.0.0.1:55431');
  assert.equal(localUrl('/auth/v1/health').origin,origin);
  for (const path of ['https://production.supabase.co','//production.supabase.co','/\\production.supabase.co']) assert.throws(() => localUrl(path));
  assert.doesNotThrow(() => validateConfig(fixture()));
  assert.throws(() => validateConfig({ ...fixture(), DATABASE_URL:'postgres://production.example/db' }));
  assert.throws(() => validateConfig({ ...fixture(), LOCAL_DB_PASSWORD:'remote-password' }));
  assert.throws(() => validateConfig({ ...fixture(), LOCAL_ANON_KEY:sign({ iss:'production',role:'anon',exp:4102444800 },secret) }));
  assert.throws(() => validateConfig({ ...fixture(), LOCAL_ANON_KEY:sign({ iss:'faedra-local-5a',role:'anon',exp:1 },secret) }));
  assert.throws(() => validateConfig({ ...fixture(), LOCAL_SERVICE_ROLE_KEY:fixture().LOCAL_ANON_KEY }));
});

test('baseline is schema-only and matches its manifest', () => {
  const sql = readFileSync(directory+'baseline/20261204000000_perlora_public.sql','utf8');
  const manifest = JSON.parse(readFileSync(directory+'baseline/manifest.json','utf8'));
  assert.equal(createHash('sha256').update(sql).digest('hex'),manifest.schema_sql_sha256);
  assert.doesNotMatch(sql,/^(INSERT|COPY)\s/im);
  assert.equal(manifest.public_objects.tables.length,6);
  assert.equal(manifest.public_objects.policies.length,24);
  const compose = readFileSync(directory+'compose.yaml','utf8');
  assert.match(compose,/internal: true/);
  assert.equal((compose.match(/127\.0\.0\.1:5543[124]:/g)||[]).length,3);
  assert.doesNotMatch(compose,/supabase\.co|host\.docker\.internal|external: true/);
});
