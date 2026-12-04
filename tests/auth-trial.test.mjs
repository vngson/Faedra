import test from'node:test';
import assert from'node:assert/strict';
import{createHmac}from'node:crypto';
import{safeReturnTo,trialConfig,requireGateway,signContext,readContext,isTrialCookie,cookieOptions}from'../packages/auth/src/index.ts';
const env={FAEDRA_AUTH_TRIAL:'1',FAEDRA_TRIAL_ORIGIN:'http://localhost:8080',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:55431',FAEDRA_TRIAL_GATEWAY_KEY:'a'.repeat(64),NEXT_PUBLIC_SUPABASE_ANON_KEY:'e30.'+Buffer.from(JSON.stringify({iss:'faedra-local-5a',role:'anon',exp:4102444800})).toString('base64url')+'.test',FAEDRA_TRIAL_USERS:JSON.stringify([{id:'11111111-1111-4111-8111-111111111111',email:'fixture-alice@faedra.test',learnerId:'21111111-1111-4111-8111-111111111111'},{id:'12222222-2222-4222-8222-222222222222',email:'fixture-bob@faedra.test',learnerId:'22222222-2222-4222-8222-222222222222'}])};
test('returnTo stays in app allowlist, including encoded and normalized attacks',()=>{
 for(const value of ['//evil.test','/\\evil.test','https://evil.test','/perlora/../../evil','/%2f%2fevil','/%252f%252fevil','/perlora%0d%0aLocation:evil','/api/backup','/auth/action'])assert.equal(safeReturnTo(value),'/',value);
 for(const value of ['/','/perlora/vi/dashboard?x=1','/lexora#home','/auth/reset','/auth/access'])assert.equal(safeReturnTo(value),value);
});
test('trial config cannot target production or an unclaimed account',()=>{
 assert.equal(trialConfig(env).users.length,2);
 for(const values of [{FAEDRA_AUTH_TRIAL:'0'},{NEXT_PUBLIC_SUPABASE_URL:'https://project.supabase.co'},{FAEDRA_TRIAL_ORIGIN:'http://localhost:4173'},{FAEDRA_TRIAL_USERS:'[]'}])assert.throws(()=>trialConfig({...env,...values}));
 assert.equal(isTrialCookie('sb-production-auth-token'),false);assert.equal(isTrialCookie('faedra-5b-auth.0'),true);assert.equal(cookieOptions.httpOnly,true);assert.equal(cookieOptions.path,'/');
});
test('gateway/context must match origin, verified fixture, request path and current cookie',()=>{
 const previous={...process.env};Object.assign(process.env,env);
 try{
  const headers=new Headers({host:'localhost:8080','x-faedra-gateway':env.FAEDRA_TRIAL_GATEWAY_KEY,origin:'http://localhost:8080'});
  assert.doesNotThrow(()=>requireGateway(headers,true));
  headers.set('origin','https://evil.test');assert.throws(()=>requireGateway(headers,true));headers.delete('origin');assert.throws(()=>requireGateway(headers,true));
  const user=JSON.parse(env.FAEDRA_TRIAL_USERS)[0],cookie='faedra-5b-auth=fixture',path='/api/profiles';
  const context=signContext(user,cookie,path);assert.equal(readContext({cookie,'x-faedra-context':context},path).userId,user.id);
  assert.equal(readContext({cookie:cookie+'tampered','x-faedra-context':context},path),null);
  assert.equal(readContext({cookie,'x-faedra-context':context},'/api/backup'),null);
  const payload=Buffer.from(JSON.stringify({id:user.id,at:Date.now()-20000,path})).toString('base64url');
  const expired=payload+'.'+createHmac('sha256',env.FAEDRA_TRIAL_GATEWAY_KEY).update(cookie).update('\0').update(payload).digest('base64url');
  assert.equal(readContext({cookie,'x-faedra-context':expired},path),null);
 }finally{for(const key of Object.keys(env)){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}}
});
