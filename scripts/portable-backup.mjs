import { DatabaseSync, backup } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, constants, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = value => createHash('sha256').update(value).digest('hex');

// Live databases that make up a complete home-to-home Faedra package.
// Paths match scripts/family.mjs `environment()`.
const DATABASES = [
  ['lexora', 'apps/lexora/runtime/lexora.sqlite'],
  ['home', 'apps/home/runtime/faedra.sqlite'],
  ['lexora-links', 'apps/lexora/runtime/faedra-links.sqlite'],
  ['nodora', 'apps/nodora/runtime/nodora.sqlite'],
];
// Private config carried outside Git; missing files are simply skipped.
const CONFIGS = ['apps/perlora/.env', '.test-artifacts/integration/config.json'];

function inventory(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    if (db.prepare('PRAGMA quick_check').get().quick_check !== 'ok') throw Error('Kiểm tra toàn vẹn database thất bại');
    const tables = [];
    for (const { name, sql } of db.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name").all()) {
      const columns = db.prepare(`PRAGMA table_info("${name}")`).all();
      const keys = columns.filter(c => c.pk).sort((a, b) => a.pk - b.pk).map(c => `"${c.name}"`);
      const order = keys.length ? keys.join(',') : /WITHOUT\s+ROWID/i.test(sql ?? '') ? columns.map(c => `"${c.name}"`).join(',') : 'rowid';
      const count = db.prepare(`SELECT count(*) AS c FROM "${name}"`).get().c;
      const hash = createHash('sha256');
      const stmt = db.prepare(`SELECT * FROM "${name}" ORDER BY ${order}`);
      stmt.setReadBigInts(true);
      for (const row of stmt.iterate()) hash.update(JSON.stringify(row, (_k, v) => typeof v === 'bigint' ? { bigint: v.toString() } : v instanceof Uint8Array ? { bytes: Buffer.from(v).toString('base64') } : v) + '\n');
      if (count > 0) tables.push({ name, count, sha256: hash.digest('hex') });
      else tables.push({ name, count });
    }
    return tables;
  } finally {
    db.close();
  }
}

export async function createPortableBackup(destination) {
  const directory = resolve(destination);
  if (existsSync(directory)) throw Error(`Thư mục đích đã tồn tại, không ghi đè: ${directory}`);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const manifest = { createdAt: new Date().toISOString(), databases: [], configurations: [] };
  for (const [name, relative] of DATABASES) {
    const source = resolve(root, relative);
    if (!existsSync(source)) { console.log(`- bỏ qua ${name}: không có ${relative}`); continue; }
    if (statSync(source).size === 0) throw Error(`Database rỗng, không backup: ${relative}`);
    const target = join(directory, `db-${name}.sqlite`);
    const sourceDb = new DatabaseSync(source, { readOnly: true });
    try { await backup(sourceDb, target); } finally { sourceDb.close(); }
    const tables = inventory(target);
    const bytes = readFileSync(target);
    manifest.databases.push({
      name, source: relative, file: `db-${name}.sqlite`, bytes: bytes.length, sha256: sha256(bytes),
      rows: tables.reduce((n, t) => n + t.count, 0), tables,
    });
    console.log(`+ db-${name}.sqlite  (${tables.length} bảng, ${tables.reduce((n, t) => n + t.count, 0)} dòng)`);
  }
  for (const relative of CONFIGS) {
    const source = resolve(root, relative);
    if (!existsSync(source)) continue;
    const file = relative.replaceAll('/', '_') + '.private';
    copyFileSync(source, join(directory, file), constants.COPYFILE_EXCL);
    manifest.configurations.push({ source: relative, file, sha256: sha256(readFileSync(join(directory, file))) });
    console.log(`+ ${file}  (cấu hình riêng)`);
  }
  writeFileSync(join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600 });
  return { directory, databases: manifest.databases, configurations: manifest.configurations };
}

if (import.meta.main) {
  const destination = process.argv[2];
  if (!destination) throw Error('Dùng: node scripts/portable-backup.mjs <thư-mục-đích-mới>');
  const result = await createPortableBackup(destination);
  console.log(JSON.stringify({ directory: result.directory, databases: result.databases.map(d => ({ name: d.name, rows: d.rows })), configurations: result.configurations.length }, null, 2));
}
