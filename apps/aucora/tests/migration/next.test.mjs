import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {createServer,request as httpRequest} from 'node:http';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {Store} from '../../lib/store.ts';
import {accountAuth} from '../../lib/auth.ts';
const root=resolve('.');
const freePort=async()=>{const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;};
async function start(t,{secured=false,lan=false}={}){
 const temporary=await mkdtemp(join(tmpdir(),'aucora-next-')),database=join(temporary,'aucora.sqlite');
 const store=new Store(database,root);store.importLocalPacks();const first=store.createProfile('A'),second=store.createProfile('B'),question=store.entity('exercises','en-found-01-q01');
 let credentials;if(secured){const auth=accountAuth(store.db);credentials=auth.seed('alice',first.id);auth.seed('bob',second.id);}store.close();
 const port=await freePort(),base=`http://127.0.0.1:${port}`;
 const child=spawn(process.execPath,['server.ts','--production',lan?'--lan':'--local'],{cwd:root,env:{...process.env,PORT:String(port),AUCORA_DATABASE_PATH:database},stdio:['ignore','pipe','pipe']});let log='';for(const stream of [child.stdout,child.stderr])stream.on('data',b=>log+=b);
 t.after(async()=>{if(child.exitCode===null)await new Promise(r=>{child.once('exit',r);child.kill('SIGTERM');});await rm(temporary,{recursive:true,force:true});});
 for(let n=0;n<150;n++){try{const r=await fetch(base+'/login');if(r.ok)return {base,first,second,question,credentials,database,port};}catch{}if(child.exitCode!==null)throw Error(log);await new Promise(r=>setTimeout(r,100));}throw Error('Next did not start: '+log);
}
const json=(base,path,method='GET',data,cookie)=>fetch(base+path,{method,headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),Origin:base,...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});

test('Next production keeps scoped learning, idempotent grading/SRS, restore and acquired asset byte ranges',async t=>{
 const {base,first,second,question,database}=await start(t);
 assert.equal((await fetch(base)).status,200);assert.match(await(await fetch(base)).text(),/_next\//);
 for(const [path,title] of [['/practice','Luyện tập'],['/resources','Bài học'],['/notebook','Sổ tay của tôi'],['/progress','Tiến bộ'],['/resources/en-found-01','Bài học']]){
  const response=await fetch(base+path);assert.equal(response.status,200,path);const html=await response.text();assert.ok(html.includes(`<title>${title} · Aucora | Faedra</title>`),path+' title');assert.ok(html.includes('/assets/favicon.svg?v=20261208-framed'),path+' favicon');assert.ok(html.includes('href="/practice"'),path+' native clean links');
 }

 const profiles=await(await json(base,'/api/profiles')).json();assert.equal(profiles.length,2);
 const lesson=await(await json(base,'/api/lessons/en-found-01')).json();assert.equal(lesson.id,'en-found-01');assert.ok(lesson.vocabulary.length);
 const session=await(await json(base,`/api/profiles/${first.id}/session`,'POST',{questionId:question.id})).json();assert.equal(session[0].id,question.id);assert.equal(session[0].answer,undefined);
 const attempt={id:randomUUID(),questionId:question.id,response:question.answer,hinted:false,date:'2026-12-04'};
 for(let i=0;i<2;i++){const response=await json(base,`/api/profiles/${first.id}/attempts`,'POST',attempt);assert.equal(response.status,200);assert.equal((await response.json()).correct,true);}
 assert.equal((await(await json(base,`/api/profiles/${first.id}/state`)).json()).history.length,1);
 assert.equal((await(await json(base,`/api/profiles/${second.id}/state`)).json()).history.length,0);
 const review=await(await json(base,`/api/profiles/${first.id}/review?date=2026-12-05`)).json();assert.ok(review.items.some(q=>q.id===question.id));
 await json(base,`/api/profiles/${first.id}/bookmarks`,'PUT',{questionId:question.id,saved:true});
 const saved=await(await json(base,`/api/profiles/${first.id}/bookmarks`)).json();assert.equal(saved.total,1);const found=await(await json(base,`/api/profiles/${first.id}/bookmarks?q=${encodeURIComponent(question.phrase)}`)).json();assert.equal(found.total,1);assert.equal((await(await json(base,`/api/profiles/${first.id}/bookmarks?q=no-such-bookmark-xyz`)).json()).total,0);
 const diagnostic=await(await json(base,`/api/profiles/${first.id}/diagnostics`,'POST',{})).json();assert.equal(diagnostic.questions.length,10);const answers=new Store(database,root);try{for(const q of diagnostic.questions){const full=answers.entity('exercises',q.id),response=full.format==='mcq'||!full.format?full.answer:full.acceptedAnswers[0];const result=await(await json(base,`/api/profiles/${first.id}/diagnostics`,'POST',{diagnosticId:diagnostic.id,questionId:q.id,response})).json();assert.equal(result.correct,true);}}finally{answers.close();}
 assert.equal((await(await json(base,`/api/profiles/${first.id}/state`)).json()).history.length,1,'diagnostic does not count as practice');
 const legacy={preferences:{language:'en',level:'foundation',goal:'both'},history:[{lessonId:'en-f1',correct:true,hinted:false,date:'2026-01-02'}],saved:['en-f1']};const imported=await(await json(base,'/api/migrate-v1','POST',legacy)).json();assert.equal(imported.verified,true);const repeated=await(await json(base,'/api/migrate-v1','POST',legacy)).json();assert.equal(repeated.profileId,imported.profileId);assert.equal(repeated.reused,true);
 const backup=await(await json(base,'/api/backup')).json();const restored=await json(base,'/api/restore','POST',backup);assert.equal(restored.status,200);const restoredProfiles=await restored.json();assert.equal(restoredProfiles.length,3);assert.notEqual(restoredProfiles[0].id,first.id);
 const before=await(await json(base,'/api/profiles')).json();assert.equal((await json(base,'/api/restore','POST',{schemaVersion:999,profiles:[]})).status,400);assert.deepEqual(await(await json(base,'/api/profiles')).json(),before);
 const audioMap=await(await json(base,'/api/audio-map')).json();const wav=Object.values(audioMap)[0].url;const audio=await fetch(base+wav);assert.equal(audio.status,200);assert.equal(Buffer.from(await audio.arrayBuffer()).subarray(0,4).toString(),'RIFF');
 const groups=await(await json(base,'/api/open-courses')).json();const pdf=groups.flatMap(g=>g.items).find(x=>x.kind==='pdf');const response=await fetch(base+pdf.url,{headers:{Range:'bytes=0-15'}});assert.equal(response.status,206);assert.equal(Number(response.headers.get('content-length')),16);assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,5).toString(),'%PDF-');assert.equal((await fetch(base+pdf.url,{method:'HEAD',headers:{Range:'bytes=0-15'}})).status,206);assert.equal((await fetch(base+pdf.url,{headers:{Range:'bytes=9999999999-'}})).status,416);
 for(const path of ['/runtime/aucora.sqlite','/content/packs/legacy-1.0.1.json','/assets/open/not-acquired.pdf','/.env','/server.ts'])assert.notEqual((await fetch(base+path)).status,200,path);
 const badHost=await new Promise((done,reject)=>{const req=httpRequest(base+'/api/profiles',{headers:{Host:'evil.test'}},res=>{res.resume();done(res.statusCode);});req.on('error',reject);req.end();});assert.equal(badHost,403);
 assert.equal((await fetch(base+'/api/profiles',{headers:{Origin:'http://evil.test'}})).status,403);assert.equal((await fetch(base+'/api/profiles',{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
 assert.equal((await fetch(base+'/api/profiles',{headers:{'x-aucora-peer':'192.0.2.1'}})).status,200,'real socket peer overwrites forged header');
});

test('Next production preserves auth cookies, profile isolation, public login assets and concurrent login limits',async t=>{
 const {base,first,second,credentials}=await start(t,{secured:true});
 assert.equal((await fetch(base,{redirect:'manual'})).status,302);assert.equal((await fetch(base+'/login')).status,200);assert.match(await(await fetch(base+'/login')).text(),/<title>Đăng nhập · Aucora \| Faedra<\/title>/);assert.equal((await fetch(base+'/api/profiles')).status,401);assert.equal((await fetch(base+'/assets/fonts/BeVietnamPro-Regular.ttf')).status,200);assert.equal((await fetch(base+'/redesign.css')).status,200);
 assert.equal((await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(credentials)})).status,403);
 const login=await json(base,'/api/auth/login','POST',credentials);assert.equal(login.status,200);const cookie=login.headers.get('set-cookie');assert.match(cookie,/HttpOnly; SameSite=Strict; Path=\/; Max-Age=43200/);
 const me=await(await json(base,'/api/auth/me','GET',undefined,cookie)).json();assert.equal(me.account.profileId,first.id);
 assert.deepEqual((await(await json(base,'/api/profiles','GET',undefined,cookie)).json()).map(p=>p.id),[first.id]);assert.equal((await json(base,`/api/profiles/${second.id}/state`,'GET',undefined,cookie)).status,403);
 assert.deepEqual((await(await json(base,'/api/backup','GET',undefined,cookie)).json()).profiles.map(p=>p.id),[first.id]);assert.equal((await json(base,'/api/restore','POST',{},cookie)).status,403);
 assert.equal((await json(base,'/api/auth/logout','POST',{},cookie)).status,200);assert.equal((await json(base,'/api/profiles','GET',undefined,cookie)).status,401);
 const statuses=await Promise.all(Array.from({length:12},()=>json(base,'/api/auth/login','POST',{username:'alice',password:'wrong'}).then(r=>r.status)));assert.equal(statuses.filter(s=>s===429).length,2);assert.equal(statuses.filter(s=>s===401).length,10);
});


test('Next LAN entrypoint preserves cross-site document navigation while denying cross-site APIs and spoofed peers',async t=>{
 const {base}=await start(t,{lan:true});
 const page=await new Promise((done,reject)=>{const req=httpRequest(base+'/',{headers:{'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document'}},res=>{res.resume();done({status:res.statusCode,headers:res.headers});});req.on('error',reject);req.end();});assert.equal(page.status,200);assert.equal(page.headers['x-content-type-options'],'nosniff');
 assert.equal((await fetch(base+'/api/profiles',{headers:{'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document'}})).status,403);
 assert.equal((await fetch(base+'/api/profiles',{headers:{Origin:'http://evil.test','x-aucora-peer':'127.0.0.1'}})).status,403);
 assert.equal((await fetch(base+'/assets/open/not-acquired.mp3')).status,404);
});
