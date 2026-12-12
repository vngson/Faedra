import { createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { localConfig } from '@faedra/auth/local';

export type LinkedAccount = { username: string; profileId: string };
type SharedContext = { userId: string | null; account: LinkedAccount | null; path: string; method: string; at: number };
type RequestHeaders = Record<string, string | string[] | undefined>;
type LegacyAuth = {
  login(ip: string, username: unknown, password: unknown): Promise<{ status: number; cookie?: string }>;
  current(req: { headers: RequestHeaders }): LinkedAccount | null;
  logout(req: { headers: RequestHeaders }): string;
};
export class LinkConflict extends Error {}

export function createSharedLinks(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS identity_links (
      user_id TEXT PRIMARY KEY, profile_id TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL, linked_at TEXT NOT NULL
    );`);
  const get = (userId: string): LinkedAccount | null => {
    const row = db.prepare('SELECT username,profile_id AS profileId FROM identity_links WHERE user_id=?').get(userId);
    return row ? { username: String(row.username), profileId: String(row.profileId) } : null;
  };
  return {
    get,
    link(userId: string, account: LinkedAccount) {
      if (userId !== localConfig().ownerId || !account?.username || !account.profileId || account.username.length > 60 || account.profileId.length > 128) throw Error('Invalid account mapping');
      db.exec('BEGIN IMMEDIATE');
      try {
        const previous = get(userId), claimed = db.prepare('SELECT user_id FROM identity_links WHERE profile_id=?').get(account.profileId);
        if (previous && (previous.profileId !== account.profileId || previous.username !== account.username) || claimed && claimed.user_id !== userId) throw new LinkConflict('Hồ sơ đã được liên kết. Không tự chuyển quyền sở hữu.');
        db.prepare('INSERT OR IGNORE INTO identity_links VALUES(?,?,?,?)').run(userId, account.profileId, account.username, new Date().toISOString());
        db.exec('COMMIT');
        return get(userId)!;
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
    close() { db.close(); },
  };
}
export type SharedLinks = ReturnType<typeof createSharedLinks>;

export function aucoraRequestPath(value: string) {
  const url = new URL(value, 'http://localhost');
  return (url.pathname.replace(/^\/aucora(?=\/|$)/, '') || '/') + url.search;
}
export function publicSharedPath(value: string) {
  const path = value.split('?')[0];
  return path.startsWith('/_next/static/') || path === '/_next/image' || ['/styles.css', '/components.css', '/redesign.css', '/assets/logo.svg', '/assets/favicon.svg', '/assets/logo.png', '/assets/emblem.webp', '/assets/heritage-pattern.svg'].includes(path) || /^\/assets\/fonts\/BeVietnamPro-(Regular|Medium|SemiBold|Bold)\.ttf$/.test(path);
}
export function signSharedContext(userId: string | null, account: LinkedAccount | null, cookie: string, path: string, method: string) {
  const payload = Buffer.from(JSON.stringify({ userId, account, path, method, at: Date.now() } satisfies SharedContext)).toString('base64url');
  return payload + '.' + createHmac('sha256', localConfig().gatewayKey).update(cookie).update('\0').update(payload).digest('base64url');
}
export function readSharedContext(headers: RequestHeaders, path: string, method: string): SharedContext | null {
  const context = String(headers['x-faedra-context'] ?? '');
  if (context.length > 4096) return null;
  const [payload, signature, extra] = context.split('.');
  try {
    if (!payload || !signature || extra) return null;
    const config = localConfig();
    const expected = createHmac('sha256', config.gatewayKey).update(String(headers.cookie ?? '')).update('\0').update(payload).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const value = JSON.parse(Buffer.from(payload, 'base64url').toString()) as SharedContext;
    if (value.path !== path || value.method !== method || !Number.isFinite(value.at) || value.at > Date.now() + 500 || Date.now() - value.at > 10000 || value.userId !== null && value.userId !== config.ownerId) return null;
    if (value.account && (typeof value.account.username !== 'string' || typeof value.account.profileId !== 'string')) return null;
    return value;
  } catch { return null; }
}
export function linkedCurrent(req: { headers: RequestHeaders; url?: string; method?: string }, links: SharedLinks, db: { prepare(sql: string): { get(...values: string[]): unknown } }): LinkedAccount | null {
  const context = readSharedContext(req.headers, req.url ?? '/', req.method ?? 'GET');
  if (!context?.userId || !context.account) return null;
  const linked = links.get(context.userId);
  if (!linked || linked.profileId !== context.account.profileId || linked.username !== context.account.username) return null;
  const account = db.prepare('SELECT username,profile_id AS profileId FROM accounts WHERE username=? AND profile_id=?').get(linked.username, linked.profileId);
  return account ? linked : null;
}

export async function proveLegacyLink(auth: LegacyAuth, links: SharedLinks, userId: string, peer: string, input: unknown) {
  if (userId !== localConfig().ownerId) return { status: 403 as const };
  if (!input || typeof input !== 'object' || !('username' in input) || !('password' in input)) return { status: 401 as const };
  const result = await auth.login(peer, input.username, input.password);
  if (result.status !== 200 || !result.cookie) return { status: result.status };
  const temporary = { headers: { cookie: result.cookie.split(';')[0] } };
  try {
    const account = auth.current(temporary);
    if (!account) return { status: 401 as const };
    return { status: 200 as const, account: links.link(userId, account) };
  } finally { auth.logout(temporary); }
}
