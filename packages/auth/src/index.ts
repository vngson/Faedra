import { createServerClient as sdkClient, parseCookieHeader, serializeCookieHeader, type CookieOptions, type CookieMethodsServer } from '@supabase/ssr';
import type { User } from '@supabase/supabase-js';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const TRIAL_ORIGIN = 'http://localhost:8080';
export const AUTH_URL = 'http://127.0.0.1:55431';
export const COOKIE_NAME = 'faedra-5b-auth';
export const cookieOptions = { name: COOKIE_NAME, path: '/', httpOnly: true, secure: false, sameSite: 'lax' as const };
export type TrialUser = { id: string; email: string; learnerId: string };
export type CookieChange = { name: string; value: string; options: CookieOptions };
export const isTrialCookie = (name: string) => name === COOKIE_NAME || name.startsWith(COOKIE_NAME + '.') || name.startsWith(COOKIE_NAME + '-');

export function trialConfig(env: NodeJS.ProcessEnv = process.env) {
  if (env.FAEDRA_AUTH_TRIAL !== '1' || env.FAEDRA_TRIAL_ORIGIN !== TRIAL_ORIGIN || env.NEXT_PUBLIC_SUPABASE_URL !== AUTH_URL)
    throw Error('Trial auth requires the isolated local environment');
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  let claims;
  try { claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()); } catch { throw Error('Invalid local anon key'); }
  if (claims.iss !== 'faedra-local-5a' || claims.role !== 'anon' || claims.exp <= Date.now()/1000) throw Error('A production/expired key is not allowed');
  if (!/^[a-f0-9]{64}$/.test(env.FAEDRA_TRIAL_GATEWAY_KEY ?? '')) throw Error('Missing trial gateway key');
  const users: TrialUser[] = JSON.parse(env.FAEDRA_TRIAL_USERS ?? '[]');
  if (users.length !== 2 || new Set(users.map(u=>u.id)).size !== 2 || users.some(u => !/^[a-f0-9-]{36}$/.test(u.id) || !/^[a-f0-9-]{36}$/.test(u.learnerId) || !/^fixture-(alice|bob)@faedra\.test$/.test(u.email))) throw Error('Only the two explicit synthetic identities are allowed');
  return { key, users, gatewayKey: env.FAEDRA_TRIAL_GATEWAY_KEY! };
}

/** No fallback to the cloud, browser storage or the old apps' cookie namespace. */
export function createServerClient(url: string, key: string, options: { cookies: CookieMethodsServer; [key: string]: unknown }) {
  const config = trialConfig();
  if (url !== AUTH_URL || key !== config.key) throw Error('Remote auth client rejected');
  return sdkClient(url, key, { ...options, cookieOptions, cookies: {
    ...options.cookies,
    async getAll() { return (await options.cookies.getAll() ?? []).filter(c => isTrialCookie(c.name)); },
  }});
}

export function safeReturnTo(value: unknown, fallback = '/') {
  if (typeof value !== 'string' || value.length > 2048 || /[\\\r\n\x00-\x20]/.test(value) || !value.startsWith('/') || value.startsWith('//')) return fallback;
  try {
    const decoded = decodeURIComponent(value);
    if (/[\\\r\n\x00-\x20]/.test(decoded) || decoded.startsWith('//') || /%[0-9a-f]{2}/i.test(decoded)) return fallback;
    const url = new URL(value, TRIAL_ORIGIN);
    if (url.origin !== TRIAL_ORIGIN || url.username || url.password || !(url.pathname === '/' || /^\/(perlora|lexora)(\/|$)/.test(url.pathname) || ['/auth/reset','/auth/access'].includes(url.pathname))) return fallback;
    return url.pathname + url.search + url.hash;
  } catch { return fallback; }
}

export function requireGateway(headers: Headers, write = false) {
  const config = trialConfig();
  const supplied = headers.get('x-faedra-gateway') ?? '';
  if (supplied.length !== config.gatewayKey.length || !timingSafeEqual(Buffer.from(supplied), Buffer.from(config.gatewayKey)) || headers.get('host') !== 'localhost:8080') throw Error('Only the trial gateway is allowed');
  const origin = headers.get('origin');
  if ((write && origin !== TRIAL_ORIGIN) || (origin && origin !== TRIAL_ORIGIN) || headers.get('sec-fetch-site') === 'cross-site') throw Error('Cross-origin trial request rejected');
}

export async function requestSession(headers: Headers) {
  const config = trialConfig();
  const jar = new Map(parseCookieHeader(headers.get('cookie') ?? '').filter(c=>isTrialCookie(c.name)||c.name==='FAEDRA_5B_LOCALE').map(c=>[c.name,c.value ?? '']));
  const changes: CookieChange[] = [];
  const client = createServerClient(AUTH_URL, config.key, { cookies: {
    getAll: () => [...jar].map(([name,value])=>({name,value})),
    setAll(values) { for (const c of values) { jar.set(c.name,c.value); changes.push(c); } },
  }});
  const { data, error } = await client.auth.getUser();
  if (error && (error.name === 'AuthRetryableFetchError' || (error.status ?? 0) >= 500)) throw Error('Local authentication unavailable');
  const user = data.user && config.users.some(u=>u.id===data.user!.id && u.email===data.user!.email) ? data.user : null;
  return { client, user, changes, cookie: [...jar].map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('; ') };
}

export function cookieHeaders(changes: CookieChange[]) {
  return changes.map(c => serializeCookieHeader(c.name,c.value,{...c.options,...cookieOptions}));
}

// The custom Lexora server verifies Auth, then signs the exact request for its Next adapter.
export function signContext(user: User | null, cookie: string, path: string, access?:{profileId:string;readableIds:string[]}) {
  const payload = Buffer.from(JSON.stringify({ id:user?.id ?? null, at:Date.now(), path, access })).toString('base64url');
  return payload + '.' + createHmac('sha256',trialConfig().gatewayKey).update(cookie).update('\0').update(payload).digest('base64url');
}

export function readContext(headers: Record<string, string | string[] | undefined>, path: string) {
  const context = String(headers['x-faedra-context'] ?? '');
  if (context.length > 2048) return null;
  const [payload, signature] = context.split('.');
  try {
    const expected = createHmac('sha256',trialConfig().gatewayKey).update(String(headers.cookie ?? '')).update('\0').update(payload).digest();
    const actual = Buffer.from(signature,'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual,expected)) return null;
    const data = JSON.parse(Buffer.from(payload,'base64url').toString());
    if (data.path !== path || !Number.isFinite(data.at) || data.at > Date.now()+500 || Date.now()-data.at > 10000) return null;
    const owner = trialConfig().users.find(u=>u.id===data.id);
    if(!owner)return null;
    if(process.env.FAEDRA_OWNERSHIP_TRIAL==='1'){
      if(!data.access||!Array.isArray(data.access.readableIds)||!data.access.readableIds.includes(data.access.profileId))return null;
      return{userId:owner.id,username:owner.email,profileId:data.access.profileId,readableIds:data.access.readableIds};
    }
    return {userId:owner.id,username:owner.email,profileId:owner.learnerId,readableIds:[owner.learnerId]};
  } catch { return null; }
}
