import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {openCourses,byteRange,lessonReferenceMap} from '../lib/open-resources.js';
import {Store} from '../lib/store.js';
import {createApp} from '../server.mjs';

test('acquired original books and recordings preserve pinned bytes and attribution',()=>{
 const groups=openCourses(process.cwd());assert.ok(groups.some(g=>g.items.some(r=>r.language==='en')));assert.ok(groups.some(g=>g.items.some(r=>r.language==='zh')));
 for(const g of groups){assert.ok(g.author&&g.license&&g.editionNote);for(const r of g.items){const data=readFileSync(r.path);assert.equal(data.length,r.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),r.sha256);assert.ok(r.sourceUrl.startsWith('https://'));if(r.kind==='pdf')assert.equal(data.subarray(0,5).toString(),'%PDF-');else assert.ok(data.subarray(0,3).toString()==='ID3'||[0xfb,0xf3,0xf2].includes(data[1])&&data[0]===255);}}
 const mit=groups.find(g=>g.id==='mit-learning-chinese-2011');assert.equal(mit.items.length,111,'Explicit acquired 2011 edition inventory');assert.equal(mit.items.filter(r=>r.kind==='mp3').length,78);for(let n=1;n<=12;n++)assert.ok(mit.items.some(r=>r.id===`mit-mitres_21g_003s11_unit${String(n).padStart(2,'0')}`),'Missing original textbook unit '+n);
});
test('audio ranges support seeking and reject malformed or unsatisfiable requests',()=>{
 assert.deepEqual(byteRange('bytes=0-99',1000),{start:0,end:99});assert.deepEqual(byteRange('bytes=900-',1000),{start:900,end:999});assert.deepEqual(byteRange('bytes=-20',1000),{start:980,end:999});assert.deepEqual(byteRange('bytes=0-9999',1000),{start:0,end:999});
 for(const value of ['bytes=-0','bytes=1000-','bytes=5-4','bytes=-','bytes=0-2,4-6','cats=0-3','bytes=9007199254740999-'])assert.equal(byteRange(value,1000),false,value);
 assert.equal(byteRange(undefined,1000),null);
});
test('lesson references point to acquired resources of the same language with useful section guidance',t=>{
 const s=new Store(':memory:');s.importLocalPacks();t.after(()=>s.close());const refs=lessonReferenceMap(process.cwd(),openCourses(process.cwd()));
 for(const [id,items] of Object.entries(refs)){const l=s.entity('lessons',id);assert.ok(l,id);assert.ok(items.length);for(const r of items){assert.equal(r.language,l.language);assert.ok(r.section.length>10&&r.url.startsWith('/assets/open/'));}}
});
test('supplement API links to local original files, supports ranges and denies unlisted assets',async t=>{
 const {server}=createApp({database:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const origin=`http://127.0.0.1:${server.address().port}`,groups=await(await fetch(origin+'/api/open-courses')).json();
 for(const kind of ['pdf','mp3']){const item=groups.flatMap(g=>g.items).find(r=>r.kind===kind);const response=await fetch(origin+item.url,{headers:{Range:'bytes=0-31'}});assert.equal(response.status,206);assert.equal(response.headers.get('content-type'),kind==='pdf'?'application/pdf':'audio/mpeg');assert.equal(response.headers.get('content-range'),`bytes 0-31/${item.bytes}`);assert.equal((await response.arrayBuffer()).byteLength,32);assert.equal((await fetch(origin+item.url,{method:'HEAD'})).headers.get('content-length'),String(item.bytes));assert.equal((await fetch(origin+item.url,{headers:{Range:'bytes=999999999-'}})).status,416);}
 assert.equal((await fetch(origin+'/assets/open/unlisted.pdf')).status,404);assert.equal((await fetch(origin+'/content/open-course.json')).status,404);
 const lesson=await(await fetch(origin+'/api/lessons/zh-found-21')).json();assert.ok(lesson.references.some(r=>r.kind==='pdf'));assert.ok(lesson.references.some(r=>r.kind==='mp3'));assert.ok(lesson.references.every(r=>r.url.startsWith('/assets/open/')));
});
