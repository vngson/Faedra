import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {createApp} from '../server.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
test('bundled font bytes preserve OFL attribution and remove external font dependency',()=>{const rows=JSON.parse(readFileSync('content/font-manifest.json','utf8'));for(const r of rows)assert.equal(sha(readFileSync(r.path)),r.sha256);assert.match(readFileSync('licenses/BeVietnamPro-OFL.txt','utf8'),/SIL OPEN FONT LICENSE/);assert.doesNotMatch(readFileSync('styles.css','utf8'),/fonts\.googleapis\.com/);});
test('generated audio is real local PCM with checksum and an explicit unreviewed status',()=>{assert.ok(existsSync('content/audio-manifest.json'),'Run audio generation first');const m=JSON.parse(readFileSync('content/audio-manifest.json','utf8'));assert.ok(Object.keys(m.assets).length>0);for(const a of Object.values(m.assets)){const b=readFileSync(a.path);assert.equal(sha(b),a.sha256);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');assert.equal(a.sampleRate,24000);assert.ok(a.frames>2400);assert.equal(a.status,'generated-unreviewed');}for(const binding of Object.values(m.bindings)){assert.ok(m.assets[binding.assetId]);assert.ok(binding.segments.every(id=>m.assets[id]));}});
test('local server supplies audio and fonts without contacting an external service',async t=>{const {server}=createApp({database:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));const origin=`http://127.0.0.1:${server.address().port}`;const localFetch=path=>{assert.ok(path.startsWith('/'));return fetch(origin+path);};const map=await(await localFetch('/api/audio-map')).json();const first=Object.values(map).find(a=>a.url);assert.ok(first);const response=await localFetch(first.url);assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'audio/wav');const data=Buffer.from(await response.arrayBuffer());assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal((await localFetch('/assets/fonts/BeVietnamPro-Regular.ttf')).status,200);assert.equal((await localFetch('/assets/audio/../../runtime/lexora.sqlite')).status,404);});

test('active audio bindings never point to pronunciation variants retired from teaching',()=>{
 const m=JSON.parse(readFileSync('content/audio-manifest.json','utf8'));
 for(const [id,b] of Object.entries(m.bindings))for(const key of [b.assetId,...b.segments])assert.ok(!m.assets[key].pronunciationRevisionSuperseded,id+': '+key);
 const rules=JSON.parse(readFileSync('content/tts-pronunciation.json','utf8'));assert.equal(new Set(rules.phrases.map(r=>r.text)).size,rules.phrases.length);assert.ok(rules.phrases.every(r=>Array.from(r.text).length===r.pinyin.length));
});

test('audio-map withholds retired pronunciation files while retaining valid files',async t=>{
 const root=mkdtempSync(join(tmpdir(),'lexora-audio-map-'));mkdirSync(join(root,'content'));writeFileSync(join(root,'content/curriculum.json'),readFileSync('content/curriculum.json'));
 const asset={url:'/assets/audio/'+'a'.repeat(64)+'.wav'};
 writeFileSync(join(root,'content/audio-manifest.json'),JSON.stringify({assets:{good:asset,retired:{...asset,pronunciationRevisionSuperseded:true}},bindings:{valid:{assetId:'good',segments:['good']},badFull:{assetId:'retired',segments:['good']},badSegment:{assetId:'good',segments:['retired']},missing:{assetId:'absent',segments:[]}}}));
 const {server}=createApp({database:':memory:',root,seed:false});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(async()=>{await new Promise(r=>server.close(r));assert.ok(resolve(root).startsWith(resolve(tmpdir())+sep+'lexora-audio-map-'));rmSync(root,{recursive:true});});
 const map=await(await fetch(`http://127.0.0.1:${server.address().port}/api/audio-map`)).json();assert.deepEqual(Object.keys(map),['valid']);assert.equal(map.valid.url,asset.url);
});
