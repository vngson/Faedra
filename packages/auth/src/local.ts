import {applications} from '@faedra/navigation/apps';
import {validScreen} from '@faedra/navigation/browser';
import { createServerClient as sdkClient, parseCookieHeader, serializeCookieHeader, type CookieMethodsServer, type CookieOptions } from '@supabase/ssr';
import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

export const LOCAL_COOKIE_NAME = 'faedra-local-auth';
export const localCookieOptions = { name: LOCAL_COOKIE_NAME, path: '/', httpOnly: true, secure: false, sameSite: 'lax' as const };
export type LocalCookieChange = { name: string; value: string; options: CookieOptions };
export const isLocalCookie = (name: string) => name === LOCAL_COOKIE_NAME || name.startsWith(LOCAL_COOKIE_NAME + '.') || name.startsWith(LOCAL_COOKIE_NAME + '-');

export function localConfig(env: NodeJS.ProcessEnv = process.env) {
  if (env.FAEDRA_INTEGRATED !== '1') throw Error('Integrated Faedra mode is not enabled');
  if (!/^[a-f0-9]{64}$/.test(env.FAEDRA_GATEWAY_KEY ?? '')) throw Error('Missing integrated gateway key');
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(env.FAEDRA_OWNER_ID ?? '')) throw Error('An explicit owner UUID is required');
  let url: URL;
  try { url = new URL(env.NEXT_PUBLIC_SUPABASE_URL ?? ''); } catch { throw Error('Invalid Supabase URL'); }
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/' || !(url.protocol === 'https:' || url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) throw Error('Invalid Supabase endpoint');
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key || key.length > 8192 || /\s/.test(key) || key.startsWith('sb_secret_')) throw Error('A public Supabase key is required');
  if (key.split('.').length === 3) {
    try {
      if (JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role !== 'anon') throw Error();
    } catch { throw Error('A public Supabase anon key is required'); }
  } else if (!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)) throw Error('Invalid public Supabase key');
  return { url: url.href.replace(/\/$/, ''), key, ownerId: env.FAEDRA_OWNER_ID!.toLowerCase(), gatewayKey: env.FAEDRA_GATEWAY_KEY! };
}

const ipv4 = (address: string) => address.startsWith('::ffff:') ? address.slice(7) : address;
// Tailscale assigns 100.64.0.0/10 (RFC 6598 CGNAT); treat it as part of the private family network.
export const isTailscaleIp = (ip: string) => {
  const parts = ip.split('.').map(Number);
  return parts.length === 4 && parts.every(n => Number.isInteger(n) && n >= 0 && n <= 255) && parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
};
export function localPeer(address: string) {
  const ip = ipv4(address);
  return ip === '::1' || isIP(ip) === 4 && (ip === '127.0.0.1' || /^10\./.test(ip) || /^192\.168\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || isTailscaleIp(ip));
}
function localHost(host: string) {
  const match = /^(localhost|\[::1\]|[0-9.]+):(\d{1,5})$/.exec(host);
  return !!match && Number(match[2]) > 0 && Number(match[2]) <= 65535 && (match[1] === 'localhost' || localPeer(match[1].replace(/^\[|\]$/g, '')));
}

export function requireLocalGateway(headers: Headers, write = false) {
  const config = localConfig(), supplied = Buffer.from(headers.get('x-faedra-gateway') ?? ''), expected = Buffer.from(config.gatewayKey);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) throw Error('Only the Faedra gateway is allowed');
  const host = headers.get('host') ?? '', peer = headers.get('x-faedra-peer') ?? '';
  if (!localHost(host) || !localPeer(peer)) throw Error('Only the local family network is allowed');
  const forwardedHost = headers.get('x-forwarded-host'), forwardedProto = headers.get('x-forwarded-proto');
  if (forwardedHost && forwardedHost !== host || forwardedProto && forwardedProto !== 'http') throw Error('Invalid gateway forwarding context');
  const origin = `http://${host}`, suppliedOrigin = headers.get('origin');
  if (headers.get('sec-fetch-site') === 'cross-site' || suppliedOrigin && suppliedOrigin !== origin || write && suppliedOrigin !== origin) throw Error('Cross-origin Faedra request rejected');
  return { host, origin, peer };
}

export function safeLocalReturnTo(value: unknown, fallback = '/') {
  if (typeof value !== 'string' || value.length > 2048 || !value.startsWith('/') || value.startsWith('//') || /[\\\x00-\x20\x7f]/.test(value)) return fallback;
  try {
    const decoded = decodeURIComponent(value);
    if (decoded.startsWith('//') || /[\\\x00-\x20\x7f]/.test(decoded) || /%[a-f0-9]{2}/i.test(decoded)) return fallback;
    const url = new URL(value, 'http://localhost');
    if (url.origin !== 'http://localhost' || !(url.pathname==='/'||validScreen('home',url.pathname.slice(1))||applications.some(app=>app.prefix&&(url.pathname===app.prefix||url.pathname.startsWith(app.prefix+'/'))))) return fallback;
    return url.pathname + url.search + url.hash;
  } catch { return fallback; }
}

export function createLocalServerClient(url: string, key: string, options: { cookies: CookieMethodsServer; [key: string]: unknown }) {
  const config = localConfig();
  if (url.replace(/\/$/, '') !== config.url || key !== config.key) throw Error('Supabase client must use the configured backend');
  return sdkClient(config.url, key, {
    ...options, cookieOptions: localCookieOptions,
    cookies: {
      ...options.cookies,
      async getAll() { return (await options.cookies.getAll() ?? []).filter(cookie => isLocalCookie(cookie.name)); },
    },
  });
}

export async function requestLocalSession(headers: Headers) {
  requireLocalGateway(headers);
  const config = localConfig();
  const jar = new Map(parseCookieHeader(headers.get('cookie') ?? '').filter(cookie => isLocalCookie(cookie.name)).map(cookie => [cookie.name, cookie.value ?? '']));
  const changes: LocalCookieChange[] = [];
  const client = createLocalServerClient(config.url, config.key, { cookies: {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll(values) { for (const cookie of values) { jar.set(cookie.name, cookie.value); changes.push(cookie); } },
  } });
  const { data, error } = await client.auth.getUser();
  if (error && (error.name === 'AuthRetryableFetchError' || (error.status ?? 0) >= 500)) throw Error('Authentication is temporarily unavailable');
  const user = !error && data.user?.id === config.ownerId ? data.user : null;
  return { client, user, changes, cookie: [...jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('; ') };
}

export function localCookieHeaders(changes: LocalCookieChange[]) {
  return changes.filter(cookie => isLocalCookie(cookie.name)).map(cookie => {
    const options = { ...cookie.options, ...localCookieOptions };
    delete options.domain;
    return serializeCookieHeader(cookie.name, cookie.value, options);
  });
}
