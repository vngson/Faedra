import { DatabaseSync, backup } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, constants } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const quote = name => '"' + name.replaceAll('"', '""') + '"';

function sqliteInventory(path) {
  const snapshot = new DatabaseSync(path, { readOnly: true });
  try {
    snapshot.exec('BEGIN');
    if (snapshot.prepare('PRAGMA quick_check').get().quick_check !== 'ok') throw Error('SQLite integrity check failed');
    const tables = [];
    for (const { name: table, sql } of snapshot.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name").all()) {
      const columns = snapshot.prepare(`PRAGMA table_info(${quote(table)})`).all();
      const keys = columns.filter(c => c.pk).sort((a,b) => a.pk-b.pk).map(c => quote(c.name));
      const order = keys.length ? keys.join(',') : /WITHOUT\s+ROWID/i.test(sql ?? '') ? columns.map(c=>quote(c.name)).join(',') : 'rowid';
      const statement = snapshot.prepare(`SELECT * FROM ${quote(table)} ORDER BY ${order}`);
      statement.setReadBigInts(true);
      const hash = createHash('sha256'); let count = 0;
      for (const row of statement.iterate()) {
        hash.update(JSON.stringify(row, (_, value) => typeof value === 'bigint' ? { bigint: value.toString() } : value instanceof Uint8Array ? { bytes: Buffer.from(value).toString('base64') } : value) + '\n');
        count++;
      }
      tables.push({ name: table, count, sha256: hash.digest('hex') });
    }
    const foreignKeyErrors = snapshot.prepare('PRAGMA foreign_key_check').all().length;
    if (foreignKeyErrors) throw Error('SQLite foreign key check failed');
    return tables;
  } finally { snapshot.close(); }
}

export async function createSqliteCheckpoint() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const directory = resolve(root, '.test-artifacts/integration/checkpoints', stamp);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const manifest = { createdAt: new Date().toISOString(), databases: [], configurations: [] };
  const databases = [['home', 'apps/home/runtime/faedra.sqlite'], ['aucora', 'apps/aucora/runtime/aucora.sqlite']];
  if (existsSync(resolve(root,'apps/solora/runtime/solora.sqlite'))) databases.push(['solora','apps/solora/runtime/solora.sqlite']);
  const links = 'apps/aucora/runtime/faedra-links.sqlite';
  if (existsSync(resolve(root, links))) databases.push(['aucora-links', links]);
  for (const [name, relative] of databases) {
    const sourcePath = resolve(root, relative), destination = resolve(directory, name + '.sqlite');
    if (!existsSync(sourcePath)) throw Error(`Missing source database: ${relative}`);
    const source = new DatabaseSync(sourcePath, { readOnly: true });
    try { await backup(source, destination); } finally { source.close(); }
    manifest.databases.push({ name, source: relative, file: name + '.sqlite', sha256: sha256(readFileSync(destination)), tables: sqliteInventory(destination) });
  }
  for (const relative of ['apps/perlora/.env', '.test-artifacts/integration/config.json']) {
    const source = resolve(root, relative);
    if (!existsSync(source)) continue;
    const file = relative.replaceAll('/', '-') + '.private';
    copyFileSync(source, resolve(directory, file), constants.COPYFILE_EXCL);
    manifest.configurations.push({ source: relative, file, sha256: sha256(readFileSync(source)) });
  }
  writeFileSync(resolve(directory, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600, flag: 'wx' });
  return { checkpoint: directory, databases: manifest.databases.map(d=>({name:d.name, tables:d.tables.length, rows:d.tables.reduce((n,t)=>n+t.count,0)})), configurations: manifest.configurations.length };
}

export function verifySqliteCheckpoint(directory) {
  const expected = JSON.parse(readFileSync(resolve(directory, 'manifest.json'), 'utf8'));
  for (const database of expected.databases) {
    const actual = sqliteInventory(resolve(root, database.source));
    if (JSON.stringify(actual) !== JSON.stringify(database.tables)) throw Error(`SQLite data differs from pre-integration checkpoint: ${database.name}`);
  }
  return { unchanged:true, databases:expected.databases.length, tables:expected.databases.reduce((sum,d)=>sum+d.tables.length,0) };
}

const financialTables = ['profiles', 'accounts', 'categories', 'transactions', 'budgets', 'recurring_transactions'];
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])) : value;

/** Read-only owner-scoped REST inventory; never writes rows or stores personal financial values. */
export async function readFinancialBaseline(ownerId, options = {}) {
  assert.match(ownerId, /^[a-f0-9-]{36}$/i, 'Explicit owner UUID required');
  const env = options.env ?? parseEnv(readFileSync(resolve(root, 'apps/perlora/.env'), 'utf8'));
  assert.ok(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY, 'Existing Supabase configuration required');
  const origin = new URL(env.NEXT_PUBLIC_SUPABASE_URL);
  assert.equal(origin.protocol, 'https:', 'Existing financial backend must use HTTPS');
  const result = { version:1, collectedAt:new Date().toISOString(), ownerId, tables:[] };
  const fetcher = options.fetch ?? fetch;
  for (const table of financialTables) {
    const ownerColumn = table === 'profiles' ? 'id' : 'user_id';
    const rows = [], ids = new Set(); let expected, offset = 0;
    do {
      const url = new URL('/rest/v1/' + table, origin);
      url.searchParams.set('select', '*');
      url.searchParams.set(ownerColumn, 'eq.' + ownerId);
      url.searchParams.set('order', 'id.asc');
      const response = await fetcher(url, { method:'GET', redirect:'error', signal:AbortSignal.timeout(20000), headers:{ apikey:env.SUPABASE_SERVICE_ROLE_KEY, Authorization:'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, Prefer:'count=exact', 'Range-Unit':'items', Range:`${offset}-${offset+499}` } });
      if (![200,206].includes(response.status)) throw Error(`Read-only inventory ${table} failed: HTTP ${response.status}`);
      const count = response.headers.get('content-range')?.match(/\/(\d+)$/)?.[1];
      assert.ok(count !== undefined, `Missing exact count for ${table}`);
      if (expected === undefined) expected = Number(count);
      else assert.equal(Number(count), expected, `Concurrent row-count change in ${table}; retry baseline`);
      // Preserve exact Postgres numeric lexemes rather than rounding financial decimals through JS Number.
      const page = JSON.parse(await response.text(), (_key,value,context) => typeof value === 'number' ? { postgresNumber:context.source } : value);
      assert.ok(Array.isArray(page), `Invalid row response for ${table}`);
      for (const row of page) {
        assert.equal(row[ownerColumn], ownerId, `Unexpected owner in ${table}`);
        assert.ok(typeof row.id === 'string' && !ids.has(row.id), `Missing/duplicate ID in ${table}`);
        ids.add(row.id); rows.push(row);
      }
      offset += page.length;
      assert.ok(page.length || offset === expected, `Incomplete page in ${table}`);
      assert.ok(offset <= expected, `Unexpected row count in ${table}`);
    } while (offset < expected);
    const hash = createHash('sha256');
    for (const row of rows.sort((a,b)=>a.id.localeCompare(b.id))) hash.update(JSON.stringify(canonical(row))+'\n');
    result.tables.push({ name:table, count:rows.length, ids:[...ids].sort(), sha256:hash.digest('hex') });
  }
  return result;
}

export async function verifyFinancialBaseline(file, options = {}) {
  const expected = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(expected.version, 1, 'Unsupported financial baseline');
  const actual = await readFinancialBaseline(expected.ownerId, options);
  if (JSON.stringify(actual.tables) !== JSON.stringify(expected.tables)) throw Error('Financial data differs from pre-integration baseline');
  return { unchanged:true, tables:actual.tables.length, rows:actual.tables.reduce((sum,t)=>sum+t.count,0) };
}

if (import.meta.main) {
  const action = process.argv[2] ?? 'sqlite';
  if (action === 'sqlite') console.log(JSON.stringify(await createSqliteCheckpoint()));
  else if (action === 'verify-sqlite' && process.argv[3]) console.log(JSON.stringify(verifySqliteCheckpoint(resolve(process.argv[3]))));
  else if (action === 'verify-finance' && process.argv[3]) console.log(JSON.stringify(await verifyFinancialBaseline(resolve(process.argv[3]))));
  else throw Error('Use: integration-backup.mjs sqlite | verify-sqlite <checkpoint-directory> | verify-finance <private-baseline.json>');
}
