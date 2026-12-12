import type { Task, AppLink, Snapshot } from './types.ts';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export class ValidationError extends Error {}
function fail(message: string): never { throw new ValidationError(message); }
const text = (value: unknown, label: string, max: number, required = true) => {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) fail(`${label} không hợp lệ (tối đa ${max} ký tự).`);
  return value.trim();
};
const date = (value: unknown): string => {
  if (!value) return '';
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) fail('Ngày không hợp lệ.');
  return value;
};
export function validateTask(value: unknown) {
  const input = value as Record<string, unknown>;
  if (!input || typeof input !== 'object') fail('Công việc không hợp lệ.');
  if (input.done !== undefined && typeof input.done !== 'boolean') fail('Trạng thái không hợp lệ.');
  return { title: text(input.title, 'Tiêu đề', 160), note: text(input.note ?? '', 'Ghi chú', 2000, false), due: date(input.due), done: input.done ?? false };
}
export function validateApp(value: unknown) {
  const input = value as Record<string, unknown>;
  if (!input || typeof input !== 'object') fail('Ứng dụng không hợp lệ.');
  const name = text(input.name, 'Tên ứng dụng', 60), description = text(input.description ?? '', 'Mô tả', 200, false);
  let url;
  try { url = new URL(text(input.url, 'Địa chỉ', 2048)); } catch { fail('Nhập địa chỉ HTTP hoặc HTTPS đầy đủ.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) fail('Chỉ chấp nhận HTTP/HTTPS, không kèm thông tin đăng nhập.');
  return { name, description, url: url.href, icon: typeof input.icon === 'string' && ['wallet', 'book', 'grid', 'heart', 'home'].includes(input.icon) ? input.icon : 'grid' };
}

export function createStore(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, title TEXT NOT NULL, note TEXT NOT NULL, due TEXT NOT NULL, done INTEGER NOT NULL, createdAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS apps (id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, url TEXT NOT NULL, icon TEXT NOT NULL, createdAt TEXT NOT NULL);`);
  const taskInsert = db.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?, ?)');
  const appInsert = db.prepare('INSERT INTO apps VALUES (?, ?, ?, ?, ?, ?)');
  const transaction = (fn: () => void) => { db.exec('BEGIN IMMEDIATE'); try { const result = fn(); db.exec('COMMIT'); return result; } catch (error) { db.exec('ROLLBACK'); throw error; } };
  if (!db.prepare("SELECT value FROM meta WHERE key = 'version'").get()) transaction(() => {
    db.prepare("INSERT INTO meta VALUES ('version', '1')").run();
    const now = new Date().toISOString();
    appInsert.run('perlora', 'Perlora', 'Thu chi, ngân sách và tài chính cá nhân.', 'http://localhost:3456/', 'wallet', now);
    appInsert.run('aucora', 'Aucora', 'Tiếng Anh và tiếng Trung, theo nhịp học của bạn.', 'http://localhost:5173/', 'book', now);
  });
  // Preserve the previous seed marker so deleted app links are not recreated on rebrand.
  db.prepare("INSERT OR IGNORE INTO meta SELECT 'solora-app', value FROM meta WHERE key='nodora-app'").run();
  if (!db.prepare("SELECT value FROM meta WHERE key = 'solora-app'").get()) transaction(() => {
    db.prepare('INSERT OR IGNORE INTO apps VALUES (?, ?, ?, ?, ?, ?)').run('solora', 'Solora', 'Công việc, dự án và lịch hằng ngày.', 'http://localhost:6173/', 'grid', new Date().toISOString());
    db.prepare("INSERT INTO meta VALUES ('solora-app', '1')").run();
  });
  db.prepare("UPDATE apps SET id='aucora', name=CASE WHEN name='Lexora' THEN 'Aucora' ELSE name END WHERE id='lexora' AND NOT EXISTS (SELECT 1 FROM apps WHERE id='aucora')").run();
  db.prepare("UPDATE apps SET id='solora', name=CASE WHEN name='Nodora' THEN 'Solora' ELSE name END WHERE id='nodora' AND NOT EXISTS (SELECT 1 FROM apps WHERE id='solora')").run();
  const snapshot = (): Snapshot => ({ version: 1, tasks: (db.prepare('SELECT * FROM tasks ORDER BY createdAt DESC, id').all() as unknown as Array<Omit<Task, 'done'> & {done: number}>).map(t => ({ ...t, done: !!t.done })), apps: db.prepare('SELECT * FROM apps ORDER BY createdAt, id').all() as unknown as AppLink[] });
  return {
    snapshot, close: () => db.close(),
    saveTask(input: unknown, id?: string) {
      const value = validateTask(input), existing = id && db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);
      if (id && !existing) return null;
      id ??= randomUUID();
      if (existing) db.prepare('UPDATE tasks SET title=?, note=?, due=?, done=? WHERE id=?').run(value.title, value.note, value.due, +value.done, id);
      else taskInsert.run(id, value.title, value.note, value.due, +value.done, new Date().toISOString());
      return id;
    },
    saveApp(input: unknown, id?: string) {
      const value = validateApp(input), existing = id && db.prepare('SELECT id FROM apps WHERE id = ?').get(id);
      if (id && !existing) return null;
      id ??= randomUUID();
      if (existing) db.prepare('UPDATE apps SET name=?, description=?, url=?, icon=? WHERE id=?').run(value.name, value.description, value.url, value.icon, id);
      else appInsert.run(id, value.name, value.description, value.url, value.icon, new Date().toISOString());
      return id;
    },
    remove(kind: 'tasks' | 'apps', id: string) { return db.prepare(`DELETE FROM ${kind === 'tasks' ? 'tasks' : 'apps'} WHERE id = ?`).run(id).changes > 0; },
    restore(value: unknown) {
      const input = value as {version?: unknown; tasks?: unknown; apps?: unknown};
      if (!input || input.version !== 1 || !Array.isArray(input.tasks) || !Array.isArray(input.apps) || input.tasks.length > 10000 || input.apps.length > 500) fail('Tệp sao lưu Faedra phiên bản 1 không hợp lệ.');
      const parse = <T>(rows: unknown[], validate: (row: unknown) => T) => {
        const seen = new Set();
        return rows.map(value => {
          const row = value as Record<string, unknown> | null;
          const id = text(row?.id, 'Mã mục', 80);
          if (!/^[a-zA-Z0-9-]+$/.test(id)) fail('Mã mục không hợp lệ.');
          if (seen.has(id)) fail('Mã mục bị trùng.');
          seen.add(id);
          if (typeof row?.createdAt !== 'string' || !Number.isFinite(Date.parse(row?.createdAt))) fail('Ngày tạo không hợp lệ.');
          return { ...validate(row), id, createdAt: new Date(row?.createdAt).toISOString() };
        });
      };
      const tasks = parse(input.tasks, validateTask), apps = parse(input.apps, validateApp);
      transaction(() => {
        db.exec('DELETE FROM tasks; DELETE FROM apps;');
        for (const t of tasks) taskInsert.run(t.id, t.title, t.note, t.due, +t.done, t.createdAt);
        for (const a of apps) appInsert.run(a.id, a.name, a.description, a.url, a.icon, a.createdAt);
      });
    }
  };
}
