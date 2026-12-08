import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { localConfig, localPeer, requireLocalGateway, safeLocalReturnTo, createLocalServerClient, requestLocalSession, localCookieHeaders, LOCAL_COOKIE_NAME } from '../packages/auth/src/local.ts';

const owner = '11111111-1111-4111-8111-111111111111';
const anonKey = 'e30.' + Buffer.from(JSON.stringify({ role: 'anon' })).toString('base64url') + '.test';
const env = { FAEDRA_INTEGRATED: '1', FAEDRA_GATEWAY_KEY: 'a'.repeat(64), FAEDRA_OWNER_ID: owner, NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co', NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey };
async function withEnv(values, fn) {
  const previous = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  Object.assign(process.env, values);
  try { return await fn(); } finally { for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } }
}
const gatewayHeaders = (host = '192.168.1.10:4173') => new Headers({ host, origin: 'http://' + host, 'x-faedra-gateway': env.FAEDRA_GATEWAY_KEY, 'x-faedra-peer': '192.168.1.20', 'x-forwarded-host': host, 'x-forwarded-proto': 'http' });

test('integrated mode requires an explicit owner, scoped public key and fixed Supabase backend', () => {
  assert.equal(localConfig(env).ownerId, owner);
  for (const overrides of [{ FAEDRA_INTEGRATED: '0' }, { FAEDRA_OWNER_ID: '' }, { FAEDRA_OWNER_ID: 'first-login' }, { FAEDRA_GATEWAY_KEY: 'short' }, { NEXT_PUBLIC_SUPABASE_URL: 'http://public.example' }, { NEXT_PUBLIC_SUPABASE_URL: 'https://user:password@example.com' }, { NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_secret_private' }, { NEXT_PUBLIC_SUPABASE_ANON_KEY: 'e30.' + Buffer.from(JSON.stringify({role:'service_role'})).toString('base64url') + '.test' }]) assert.throws(() => localConfig({ ...env, ...overrides }));
});

test('gateway accepts LAN/loopback only and rejects forged context and cross-origin writes', () => withEnv(env, () => {
  const headers = gatewayHeaders();
  assert.equal(requireLocalGateway(headers, true).origin, 'http://192.168.1.10:4173');
  for (const address of ['127.0.0.1', '::1', '::ffff:192.168.20.3', '10.0.0.2', '172.31.2.1', '100.64.0.1', '100.99.185.80', '100.127.255.254']) assert.equal(localPeer(address), true);
  for (const address of ['8.8.8.8', '100.63.255.255', '100.128.0.0', '100.256.0.1', '172.32.0.1', '192.168.1.999', '127.0.0.1.evil.test']) assert.equal(localPeer(address), false);
  for (const [key, value] of [['x-faedra-gateway', 'b'.repeat(64)], ['host', 'evil.example:4173'], ['host', '192.168.1.10:99999'], ['x-faedra-peer', '8.8.8.8'], ['origin', 'http://192.168.1.11:4173'], ['sec-fetch-site', 'cross-site'], ['x-forwarded-host', 'other.example'], ['x-forwarded-proto', 'https']]) {
    const altered = new Headers(headers); altered.set(key, value); assert.throws(() => requireLocalGateway(altered, true), key);
  }
  headers.delete('origin'); assert.throws(() => requireLocalGateway(headers, true)); assert.doesNotThrow(() => requireLocalGateway(headers));
}));

test('returnTo permits app routes but rejects external, encoded and normalized redirects', () => {
  for (const path of ['/', '/tasks', '/family', '/nodora', '/nodora/inbox', '/perlora/vi/dashboard?month=2026-12', '/lexora#path', '/lexora/practice', '/lexora/resources/en-found-01']) assert.equal(safeLocalReturnTo(path), path);
  for (const path of ['https://evil.example', '//evil.example', '/\\evil.example', '/%2f%2fevil.example', '/%252f%252fevil', '/perlora/../../auth/action', '/perlora%0aLocation:evil', '/auth/action', '/api/backup', '/lexora/../private']) assert.equal(safeLocalReturnTo(path), '/');
});

test('session cookies preserve chunking, require server-verified owner and ignore legacy sessions', async () => {
  const now = Math.floor(Date.now() / 1000);
  const token = Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url') + '.' + Buffer.from(JSON.stringify({sub:owner,exp:now+3600,iat:now,aud:'authenticated',role:'authenticated'})).toString('base64url') + '.mock';
  let servedOwner = owner, failAuth = false, userRequests = 0;
  const server = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/auth/v1/token?grant_type=password') { res.end(JSON.stringify({access_token:token,refresh_token:'r'.repeat(6500),expires_in:3600,expires_at:now+3600,token_type:'bearer',user:{id:owner,email:'owner@example.test'}})); return; }
    if (req.url === '/auth/v1/user') { userRequests++; assert.equal(req.headers.authorization, 'Bearer ' + token); if (failAuth) { res.writeHead(503); res.end(JSON.stringify({message:'Unavailable'})); } else res.end(JSON.stringify({id:servedOwner,email:'owner@example.test'})); return; }
    res.writeHead(404); res.end('{}');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const values = { ...env, NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${server.address().port}` };
    await withEnv(values, async () => {
      const jar = new Map([['sb-legacy-auth-token', 'untrusted-old-session']]);
      const changes = [];
      const config = localConfig();
      assert.throws(() => createLocalServerClient('https://other.supabase.co', config.key, {cookies:{getAll:()=>[]}}));
      const client = createLocalServerClient(config.url, config.key, {cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll(values){for(const value of values){jar.set(value.name,value.value);changes.push(value);}}}});
      const signed = await client.auth.signInWithPassword({email:'owner@example.test',password:'test-password'});
      assert.equal(signed.error, null);
      assert.ok([...jar.keys()].filter(name=>name.startsWith(LOCAL_COOKIE_NAME+'.')).length>=2, 'SDK must persist all session chunks');
      const serialized = localCookieHeaders(changes);
      assert.ok(serialized.every(value=>/HttpOnly/i.test(value)&&/Path=\//i.test(value)&&/SameSite=Lax/i.test(value)&&!/Domain=/i.test(value)));
      const headers = gatewayHeaders(); headers.set('cookie', [...jar].map(([name,value])=>`${name}=${encodeURIComponent(value)}`).join('; '));
      const session = await requestLocalSession(headers);
      assert.equal(session.user.id, owner); assert.ok(userRequests>0);
      assert.ok(!session.cookie.includes('sb-legacy'));
      servedOwner = '22222222-2222-4222-8222-222222222222';
      assert.equal((await requestLocalSession(headers)).user, null, 'Another Supabase user cannot claim local data');
      failAuth = true;
      await assert.rejects(()=>requestLocalSession(headers), /temporarily unavailable/);
      assert.deepEqual(localCookieHeaders([{name:'sb-legacy-auth-token',value:'x',options:{}}]), []);
    });
  } finally { await new Promise(resolve => server.close(resolve)); }
});
