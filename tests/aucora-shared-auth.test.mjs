import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { resolve, join, sep } from 'node:path';
import { accountAuth } from '../apps/aucora/lib/auth.ts';
import { createApp } from '../apps/aucora/src/server-core.ts';
import { createSharedLinks, signSharedContext, readSharedContext, linkedCurrent, proveLegacyLink, publicSharedPath, LinkConflict } from '../apps/aucora/src/shared-auth.ts';

const owner='11111111-1111-4111-8111-111111111111';
const env={FAEDRA_INTEGRATED:'1',FAEDRA_OWNER_ID:owner,FAEDRA_GATEWAY_KEY:'a'.repeat(64),NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co',NEXT_PUBLIC_SUPABASE_ANON_KEY:'e30.'+Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')+'.test'};
async function withEnv(extra,fn){const values={...env,...extra},old=Object.fromEntries(Object.keys(values).map(key=>[key,process.env[key]]));Object.assign(process.env,values);try{return await fn();}finally{for(const[key,value]of Object.entries(old)){if(value===undefined)delete process.env[key];else process.env[key]=value;}}}
function temp(){const base=resolve('.test-artifacts');mkdirSync(base,{recursive:true});return mkdtempSync(join(base,'aucora-shared-'));}
function cleanup(path){assert.ok(resolve(path).startsWith(resolve('.test-artifacts')+sep));rmSync(path,{recursive:true,force:true});}

test('legacy account proof persists only the explicit mapping and removes its temporary session',()=>withEnv({},async()=>{
 const dir=temp(),path=join(dir,'links.sqlite'),db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE profiles(id TEXT PRIMARY KEY); INSERT INTO profiles VALUES (\'profile-one\'),(\'profile-two\');');
 const auth=accountAuth(db),first=auth.seed('old-user','profile-one'),second=auth.seed('other-user','profile-two');
 let links=createSharedLinks(path);
 try{
  assert.equal((await proveLegacyLink(auth,links,owner,'192.168.1.2',{username:first.username,password:'wrong-password'})).status,401);
  assert.equal(links.get(owner),null);
  const proof=await proveLegacyLink(auth,links,owner,'192.168.1.2',{username:first.username,password:first.password});
  assert.equal(proof.status,200);assert.deepEqual(proof.account,{username:'old-user',profileId:'profile-one'});
  assert.equal(db.prepare('SELECT count(*) AS n FROM account_sessions').get().n,0);
  await assert.rejects(()=>proveLegacyLink(auth,links,owner,'192.168.1.2',{username:second.username,password:second.password}),LinkConflict);
  assert.equal(db.prepare('SELECT count(*) AS n FROM account_sessions').get().n,0);
  links.close();links=createSharedLinks(path);
  assert.deepEqual(links.get(owner),{username:'old-user',profileId:'profile-one'});
  const inspect=new DatabaseSync(path,{readOnly:true});
  try{assert.deepEqual(inspect.prepare('PRAGMA table_info(identity_links)').all().map(row=>row.name),['user_id','profile_id','username','linked_at']);assert.ok(!JSON.stringify(inspect.prepare('SELECT * FROM identity_links').all()).includes(first.password));}finally{inspect.close();}
 }finally{links.close();db.close();cleanup(dir);}
}));

test('request identity is bound to owner, current mapping, cookie, full path, method and short lifetime',()=>withEnv({},()=>{
 const db=new DatabaseSync(':memory:');db.exec("CREATE TABLE accounts(username TEXT,profile_id TEXT);INSERT INTO accounts VALUES('old-user','profile-one');");
 const links=createSharedLinks(':memory:');links.link(owner,{username:'old-user',profileId:'profile-one'});
 const cookie='faedra-local-auth=mock',path='/api/profiles/profile-one/state?date=2026-12-04',account=links.get(owner);
 const headers={cookie,'x-faedra-context':signSharedContext(owner,account,cookie,path,'GET')};
 try{
  assert.equal(publicSharedPath('/assets/logo.png'),true);
  assert.equal(publicSharedPath('/_next/static/chunks/app.js'),true);
  assert.equal(publicSharedPath('/_next/data/build/index.json'),false);
  assert.equal(publicSharedPath('/assets/audio/'+'a'.repeat(64)+'.wav'),false);
  assert.equal(publicSharedPath('/api/auth/login'),false);
  assert.equal(readSharedContext(headers,path,'GET').account.profileId,'profile-one');
  assert.deepEqual(linkedCurrent({headers,url:path,method:'GET'},links,db),account);
  assert.equal(readSharedContext({...headers,cookie:cookie+'changed'},path,'GET'),null);
  assert.equal(readSharedContext(headers,path,'POST'),null);
  assert.equal(readSharedContext(headers,path.replace('profile-one','profile-two'),'GET'),null);
  const changed={...headers,'x-faedra-context':signSharedContext(owner,{...account,profileId:'profile-two'},cookie,path,'GET')};
  assert.equal(linkedCurrent({headers:changed,url:path,method:'GET'},links,db),null);
  const payload=Buffer.from(JSON.stringify({userId:owner,account,path,method:'GET',at:Date.now()-20000})).toString('base64url');
  const signature=createHmac('sha256',env.FAEDRA_GATEWAY_KEY).update(cookie).update('\0').update(payload).digest('base64url');
  assert.equal(readSharedContext({cookie,'x-faedra-context':payload+'.'+signature},path,'GET'),null);
 }finally{links.close();db.close();}
}));

test('integrated legacy API retains profile isolation and scoped backup without changing study data',()=>{
 const dir=temp();
 return withEnv({FAEDRA_LINKS_PATH:join(dir,'links.sqlite')},async()=>{
  const app=createApp({database:':memory:',root:resolve('apps/aucora'),seed:false,portOverride:15173});
  const one=app.store.createProfile('Owner learning'),two=app.store.createProfile('Other learner');
  app.legacyAuth.seed('old-user',one.id);app.legacyAuth.seed('other-user',two.id);
  app.sharedLinks.link(owner,{username:'old-user',profileId:one.id});
  const snapshot=()=>{const {exportedAt,...data}=app.store.exportProgress();return data;};
  const before=snapshot(),cookie='faedra-local-auth=mock';
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  const call=(path,{method='GET',forged=false,body}={})=>new Promise((resolve,reject)=>{
   const context=forged?'invalid':signSharedContext(owner,app.sharedLinks.get(owner),cookie,path,method);
   const req=request({hostname:'127.0.0.1',port:app.server.address().port,path,method,headers:{host:'localhost:15173',origin:'http://localhost:15173',cookie,'x-faedra-context':context,...(body?{'Content-Type':'application/json'}:{})}},res=>{let text='';res.setEncoding('utf8');res.on('data',part=>text+=part);res.on('end',()=>resolve({status:res.statusCode,data:JSON.parse(text)}));});
   req.on('error',reject);req.end(body?JSON.stringify(body):undefined);
  });
  try{
   const profiles=await call('/api/profiles');assert.equal(profiles.status,200);assert.deepEqual(profiles.data.map(row=>row.id),[one.id]);
   assert.equal((await call(`/api/profiles/${two.id}/state`)).status,403);
   assert.equal((await call('/api/profiles',{method:'POST',body:{name:'Hidden new profile'}})).status,403);
   assert.equal((await call('/api/profiles',{forged:true})).status,401);
   const backup=await call('/api/backup');assert.equal(backup.status,200);assert.deepEqual(backup.data.profiles.map(row=>row.id),[one.id]);
   assert.equal((await call('/api/auth/login',{method:'POST',body:{username:'old-user',password:'irrelevant'}})).status,403);
   assert.deepEqual(snapshot(),before);
  }finally{await new Promise(resolve=>app.server.close(resolve));cleanup(dir);}
 });
});
