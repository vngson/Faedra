import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { directory, localConfig, request, sql, sign } from './supabase-local.mjs';

const config = localConfig();
const admin = { key: config.LOCAL_SERVICE_ROLE_KEY, token: config.LOCAL_SERVICE_ROLE_KEY };
assert.equal(sql("select shobj_description(oid,'pg_database') from pg_database where datname=current_database();"), 'faedra-local-5a:fixtures-only');
const manifest = JSON.parse(readFileSync(directory+'baseline/manifest.json'));
const actual = JSON.parse(sql(readFileSync(directory+'baseline/catalog.sql','utf8')));
assert.ok(!actual.tables.some(t=>t.schema==='core'&&t.name==='schema_migrations'),'Ownership migrations are installed. Use pnpm ownership:local:check; do not replay the phase 5A-only fixture baseline.');
mkdirSync('.test-artifacts/phase5a',{recursive:true,mode:0o700});
writeFileSync('.test-artifacts/phase5a/local-catalog.json',JSON.stringify(actual,null,2),{mode:0o600});
for (const [kind, objects] of Object.entries(manifest.public_objects)) {
  assert.ok(isDeepStrictEqual(actual[kind].filter(row => row.schema === 'public'), objects), `Baseline mismatch: ${kind}; inspect private local-catalog.json`);
}
for (const extension of manifest.extensions) assert.ok(actual.extensions.some(row => JSON.stringify(row) === JSON.stringify(extension)), `Missing compatible extension: ${extension.name}`);
assert.equal(sql("select current_setting('server_version');"),'17.12');
if (sql("select to_regclass('cron.job') is not null;") === 't') assert.equal(sql("select count(*) from cron.job;"),'0');

const users = (await request('/auth/v1/admin/users?per_page=100', admin)).users;
assert.ok(users.length < 100 && users.every(u => u.email?.endsWith('@faedra.test')), 'Non-fixture users found; refusing to seed');
const identities = [];
for (const name of ['alice','bob']) {
  const email = `fixture-${name}@faedra.test`;
  let user = users.find(u => u.email === email);
  if (!user) user = await request('/auth/v1/admin/users', { ...admin, method:'POST', body:{ email, password:config.LOCAL_FIXTURE_PASSWORD, email_confirm:true } });
  assert.match(user.id,/^[a-f0-9-]{36}$/);
  identities.push({ name, email, id:user.id });
}
const existingOwners = JSON.parse(sql("select coalesce(json_agg(id),'[]') from public.profiles;"));
assert.ok(existingOwners.every(id => identities.some(u => u.id === id)), 'Unexpected data owner; refusing to seed');
for (const [index,user] of identities.entries()) {
  const account = `50000000-0000-4000-8000-00000000000${index+1}`;
  const transaction = `51000000-0000-4000-8000-00000000000${index+1}`;
  sql(`BEGIN;
    INSERT INTO public.profiles(id,username,full_name) VALUES ('${user.id}','fixture_${user.name}','Synthetic ${user.name}') ON CONFLICT DO NOTHING;
    INSERT INTO public.accounts(id,user_id,name,initial_balance,current_balance) VALUES ('${account}','${user.id}','Fixture wallet',1000,1000) ON CONFLICT DO NOTHING;
    INSERT INTO public.transactions(id,user_id,account_id,type,amount,occurred_at,note) VALUES ('${transaction}','${user.id}','${account}','income',125.25,'2026-01-02','Synthetic fixture only') ON CONFLICT DO NOTHING;
    COMMIT; NOTIFY pgrst, 'reload schema';`);
}

// Exercise real Auth -> signed JWT -> PostgREST -> RLS, not just SET ROLE.
for (const [index,user] of identities.entries()) {
  const login = await request('/auth/v1/token?grant_type=password', { method:'POST', body:{email:user.email,password:config.LOCAL_FIXTURE_PASSWORD} });
  const token = login.access_token;
  const accounts = await request('/rest/v1/accounts?select=id,user_id,current_balance', {token});
  assert.equal(accounts.length,1);
  assert.equal(accounts[0].user_id,user.id);
  assert.equal(Number(accounts[0].current_balance),1125.25);
  const foreignId = `50000000-0000-4000-8000-00000000000${index===0?2:1}`;
  assert.deepEqual(await request(`/rest/v1/accounts?id=eq.${foreignId}&select=id`,{token}),[]);
  await request(`/rest/v1/accounts?id=eq.${foreignId}`,{token,method:'PATCH',body:{name:'forbidden'},expected:[204]});
  await request('/rest/v1/accounts',{token,method:'POST',body:{user_id:identities[1-index].id,name:'forbidden'},expected:[403]});
  const refreshed = await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:login.refresh_token}});
  assert.equal(refreshed.user.id,user.id);
  await request('/auth/v1/logout',{token:refreshed.access_token,method:'POST',expected:[204]});
}
assert.equal(sql("select count(*) from public.accounts where name='forbidden';"),'0');
const forged = sign({role:'authenticated',sub:identities[0].id,exp:Math.floor(Date.now()/1000)+300},'unrelated-project-secret');
await request('/rest/v1/accounts',{token:forged,expected:[401]});
assert.deepEqual(await request('/rest/v1/accounts?select=id'),[]);
await request('/rest/v1/accounts',{key:'not-a-local-key',expected:[401]});

const probe = `mail-probe-${randomUUID()}@faedra.test`;
const signedUp = await request('/auth/v1/signup',{method:'POST',body:{email:probe,password:config.LOCAL_FIXTURE_PASSWORD}});
assert.ok(signedUp.id);
try {
  let found = false;
  for (let attempt=0;attempt<20;attempt++) {
    const response = await fetch('http://127.0.0.1:55434/api/v1/messages',{signal:AbortSignal.timeout(5000)});
    assert.equal(response.status,200);
    const messages = await response.json();
    found = messages.messages.some(m => m.To?.some(to => to.Address === probe));
    if (found) break;
    await new Promise(done => setTimeout(done,250));
  }
  assert.ok(found,'Auth confirmation email must arrive at local Mailpit');
} finally { await request(`/auth/v1/admin/users/${signedUp.id}`,{...admin,method:'DELETE',expected:[200]}); }

const summary = {checked_utc:new Date().toISOString(),schema_matches:true,postgres:'17.12',public_tables:6,public_policies:24,public_functions:9,public_triggers:5,
  synthetic_users:2,synthetic_accounts:2,synthetic_transactions:2,rls_read_write_isolation:true,foreign_jwt_rejected:true,anonymous_isolated:true,
  auth_login_refresh_logout:true,mail_delivered_locally:true,production_data_imported:false};
mkdirSync('.test-artifacts/phase5a',{recursive:true,mode:0o700});
writeFileSync('.test-artifacts/phase5a/check.json',JSON.stringify(summary,null,2)+'\n',{mode:0o600});
console.log(JSON.stringify(summary,null,2));
