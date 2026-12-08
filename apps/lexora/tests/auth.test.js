import test from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../lib/store.js';
import {accountAuth} from '../lib/auth.js';
import {createApp} from '../server.mjs';

test('password hashes, normalized login, expiry, revocation and concurrent attempt limits',async t=>{
  const store=new Store(':memory:');t.after(()=>store.close());let time=Date.now();
  const auth=accountAuth(store.db,()=>time),profile=store.createProfile('A');
  const seeded=auth.seed('SonVN',profile.id);
  assert.equal(auth.seed('sonvn',profile.id).existing,true);
  const row=store.db.prepare('SELECT * FROM accounts').get();assert.notEqual(row.password_hash,seeded.password);assert.equal(row.password_hash.length,128);
  assert.equal((await auth.login('client','sonvn','wrong')).status,401);
  const login=await auth.login('client',' SONVN ',seeded.password);assert.equal(login.status,200);
  assert.match(login.cookie,/HttpOnly; SameSite=Strict/);const req={headers:{cookie:login.cookie.split(';')[0]}};
  assert.equal(auth.current(req).profileId,profile.id);assert.equal(auth.current({headers:{cookie:req.headers.cookie+'a'}}),null);
  auth.logout(req);assert.equal(auth.current(req),null);
  const again=await auth.login('client','sonvn',seeded.password);time+=43200001;assert.equal(auth.current({headers:{cookie:again.cookie.split(';')[0]}}),null);
  const results=await Promise.all(Array.from({length:11},()=>auth.login('bad','sonvn','wrong')));assert.equal(results.filter(r=>r.status===429).length,1);
  assert.equal((await auth.login('bad','sonvn',seeded.password)).status,429);time+=600001;assert.equal((await auth.login('bad','sonvn',seeded.password)).status,200);
});

test('HTTP login selects own existing profile and denies cross-account progress and backup leakage',async t=>{
  const {server,store}=createApp({database:':memory:'}),auth=accountAuth(store.db);
  const a=store.createProfile('sonvn'),b=store.createProfile('ái kỷ',{language:'zh',level:'pinyin-foundation',goal:'both'});
  const first=auth.seed('sonvn',a.id),second=auth.seed('aiky',b.id);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
  const base='http://127.0.0.1:'+server.address().port;
  assert.equal((await fetch(base,{redirect:'manual'})).headers.get('location'),'/login');
  assert.equal((await fetch(base+'/api/profiles')).status,401);
  assert.equal((await fetch(base+'/app.js')).status,401);
  assert.equal((await fetch(base+'/login')).status,200);
  assert.equal((await fetch(base+'/login.js')).status,200);
  for(const [path,type] of [['/components.css','text/css'],['/redesign.css','text/css'],['/assets/logo.png','image/png'],['/assets/emblem.webp','image/webp'],['/assets/heritage-pattern.svg','image/svg+xml']]){
    const response=await fetch(base+path);
    assert.equal(response.status,200,`${path} must load before login`);
    assert.ok(response.headers.get('content-type').startsWith(type),path);
    assert.ok((await response.arrayBuffer()).byteLength>0,path);
  }
  const login=async account=>fetch(base+'/api/auth/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(account)});
  assert.equal((await login({username:'sonvn',password:'wrong'})).status,401);
  for(const [credentials,own,other] of [[first,a,b],[second,b,a]]){
    const res=await login(credentials);assert.equal(res.status,200);const headers={Cookie:res.headers.get('set-cookie').split(';')[0]};
    const profiles=await (await fetch(base+'/api/profiles',{headers})).json();assert.deepEqual(profiles.map(p=>p.id),[own.id]);
    assert.equal((await fetch(base+`/api/profiles/${own.id}/state`,{headers})).status,200);
    assert.equal((await fetch(base+`/api/profiles/${other.id}/state`,{headers})).status,403);
    assert.equal((await fetch(base+`/api/profiles/${other.id}/preferences`,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:'{}'})).status,403);
    const backup=await (await fetch(base+'/api/backup',{headers})).json();assert.deepEqual(backup.profiles.map(p=>p.id),[own.id]);assert.ok(!JSON.stringify(backup).includes('password_hash'));
    for(const path of ['/api/restore','/api/migrate-v1','/api/profiles'])assert.equal((await fetch(base+path,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:'{}'})).status,403);
    assert.equal((await fetch(base+'/api/profiles',{headers:{...headers,Origin:'http://evil.example'}})).status,403);
    assert.equal((await fetch(base+'/api/auth/logout',{method:'POST',headers:{...headers,Origin:base}})).status,200);
    assert.equal((await fetch(base+'/api/profiles',{headers})).status,401);
  }
  assert.equal(store.profile(a.id).name,'sonvn');assert.equal(store.profile(b.id).preferences.language,'zh');
});
