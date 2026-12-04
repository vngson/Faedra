import { createHash, createHmac, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';

export const directory = fileURLToPath(new URL('../infra/supabase/', import.meta.url));
const privateDirectory = fileURLToPath(new URL('../.test-artifacts/phase5a/', import.meta.url));
const envFile = resolve(directory, '.env');
export const origin = 'http://127.0.0.1:55431';
const envKeys = ['LOCAL_DB_PASSWORD', 'LOCAL_JWT_SECRET', 'LOCAL_ANON_KEY', 'LOCAL_SERVICE_ROLE_KEY', 'LOCAL_FIXTURE_PASSWORD'];
// Fixed Docker target and scrubbed environment: no db push, project link or remote URL.
const dockerEnv = { PATH: process.env.PATH, HOME: process.env.HOME, DOCKER_HOST: 'unix:///var/run/docker.sock' };

export function sign(claims, secret) {
  const head = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${head}.${body}.${createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url')}`;
}

export function validateConfig(config) {
  assert.deepEqual(Object.keys(config).sort(), [...envKeys].sort(), 'Only generated local keys are allowed');
  assert.match(config.LOCAL_DB_PASSWORD, /^[a-f0-9]{64}$/);
  assert.match(config.LOCAL_JWT_SECRET, /^[a-f0-9]{96}$/);
  assert.match(config.LOCAL_FIXTURE_PASSWORD, /^[a-f0-9]{64}$/);
  for (const [key, role] of [['LOCAL_ANON_KEY', 'anon'], ['LOCAL_SERVICE_ROLE_KEY', 'service_role']]) {
    const token = config[key];
    const [head, body] = token.split('.');
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    assert.equal(claims.iss, 'faedra-local-5a');
    assert.equal(claims.role, role);
    assert.equal(sign(claims, config.LOCAL_JWT_SECRET), token);
    assert.equal(JSON.parse(Buffer.from(head, 'base64url')).alg, 'HS256');
    assert.ok(claims.exp > Date.now() / 1000, 'Local key expired; do not silently rotate persisted credentials');
  }
  return config;
}

function docker(args, input, allowFailure = false) {
  const result = spawnSync('docker', args, { env: dockerEnv, encoding: 'utf8', input, maxBuffer: 16 * 1024 * 1024, timeout: 180000 });
  if (result.status !== 0 && !allowFailure) {
    mkdirSync(privateDirectory, { recursive: true, mode: 0o700 });
    writeFileSync(resolve(privateDirectory, 'last-command-error.log'), result.stderr || String(result.error), { mode: 0o600 });
    throw new Error('Local Docker command failed; see .test-artifacts/phase5a/last-command-error.log');
  }
  return result;
}

export function compose(args, input) {
  validateConfig(parseEnv(readFileSync(envFile, 'utf8')));
  return docker(['compose', '--project-name', 'faedra-local-5a', '--env-file', envFile, '--file', resolve(directory, 'compose.yaml'), ...args], input).stdout;
}

export function sql(query) {
  return compose(['exec', '-T', 'db', 'psql', '-X', '-qAt', '-U', 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'], query).trim();
}

export function localConfig() { return validateConfig(parseEnv(readFileSync(envFile, 'utf8'))); }

export function localUrl(path) {
  assert.ok(path.startsWith('/') && !path.startsWith('//') && !path.includes('://'), 'Only fixed-origin local requests');
  const url = new URL(path, origin);
  assert.equal(url.origin, origin, 'Remote endpoint rejected');
  return url;
}

export async function request(path, { token, key, method = 'GET', body, expected = [200] } = {}) {
  const url = localUrl(path);
  const config = localConfig();
  const response = await fetch(url, {
    method, redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { apikey: key ?? config.LOCAL_ANON_KEY, Authorization: `Bearer ${token ?? config.LOCAL_ANON_KEY}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.ok(expected.includes(response.status), `${method} ${path}: HTTP ${response.status}`);
  const text = await response.text();
  return text ? (response.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text) : null;
}

async function ensureFree(port) {
  await new Promise((accept, reject) => {
    const server = createServer();
    server.once('error', () => reject(new Error(`Port ${port} is occupied; no existing process was stopped`)));
    server.listen(port, '127.0.0.1', () => server.close(accept));
  });
}

async function up() {
  if (!existsSync(envFile)) {
    const volume = docker(['volume', 'inspect', 'faedra-local-5a_data'], undefined, true);
    assert.notEqual(volume.status, 0, 'Existing local volume requires its original .env; refusing to rotate keys');
    const secret = randomBytes(48).toString('hex');
    const config = { LOCAL_DB_PASSWORD: randomBytes(32).toString('hex'), LOCAL_JWT_SECRET: secret,
      LOCAL_ANON_KEY: sign({ iss: 'faedra-local-5a', role: 'anon', exp: Math.floor(Date.now()/1000) + 31536000 }, secret),
      LOCAL_SERVICE_ROLE_KEY: sign({ iss: 'faedra-local-5a', role: 'service_role', exp: Math.floor(Date.now()/1000) + 31536000 }, secret),
      LOCAL_FIXTURE_PASSWORD: randomBytes(32).toString('hex') };
    validateConfig(config);
    writeFileSync(envFile, Object.entries(config).map(([k,v]) => `${k}=${v}`).join('\n')+'\n', { mode: 0o600, flag: 'wx' });
  }
  if (!compose(['ps', '-q']).trim()) for (const port of [55431, 55432, 55434]) await ensureFree(port);
  compose(['up', '-d', '--wait', '--wait-timeout', '120']);
  const manifest = JSON.parse(readFileSync(resolve(directory, 'baseline/manifest.json')));
  const tables = JSON.parse(sql("select coalesce(json_agg(tablename order by tablename),'[]') from pg_tables where schemaname='public';"));
  if (!tables.length) {
    const baseline = readFileSync(resolve(directory, 'baseline/20261204000000_perlora_public.sql'), 'utf8');
    assert.equal(createHash('sha256').update(baseline).digest('hex'), manifest.schema_sql_sha256, 'Baseline checksum mismatch');
    sql("BEGIN;\n"+baseline+"\nCOMMENT ON DATABASE postgres IS 'faedra-local-5a:fixtures-only'; COMMIT; NOTIFY pgrst, 'reload schema';");
  } else assert.deepEqual(tables, manifest.public_objects.tables.map(t => t.name), 'Unexpected local schema; refusing to seed/reset');
  assert.equal(sql("select shobj_description(oid,'pg_database') from pg_database where datname=current_database();"), 'faedra-local-5a:fixtures-only');
  console.log('Local Supabase ready: API 127.0.0.1:55431, PostgreSQL :55432, test mail :55434. Apps unchanged.');
}

const action = process.argv[2];
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (action === 'up') await up();
    else if (action === 'status') console.log(compose(['ps']));
    else if (action === 'stop') { compose(['down']); console.log('Stopped faedra-local-5a only; volumes and generated keys retained.'); }
    else throw new Error('Use up, status or stop; no remote/reset command is supported');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
