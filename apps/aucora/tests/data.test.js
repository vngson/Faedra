import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {Store} from '../lib/store.js';
import {validatePack,grade} from '../lib/content.js';
import {copyDatabase} from '../scripts/backup.mjs';
import {createApp} from '../server.mjs';
import {lessons as oldQuestions} from '../data.js';
import {calculateStats,localDate,escapeText} from '../learning.ts';
const packs=readdirSync('content/packs').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync('content/packs/'+f,'utf8')));
const current=packs.find(p=>p.id==='foundation-batch-01');
function setup(t){const s=new Store(':memory:');s.importLocalPacks();t.after(()=>s.close());return s;}
function input(q,response,extra={}){return {id:randomUUID(),questionId:q.id,response,hinted:false,date:'2026-11-28',...extra};}

test('example Pinyin stays optional for compatibility but rejects malformed annotations',()=>{
 const p=structuredClone(current),ids=JSON.parse(readFileSync('content/curriculum.json','utf8')).objectives.map(o=>o.id),example=p.examples.find(e=>e.id.startsWith('zh-'));
 for(const invalid of ['', '  ',null,{},['ni hao']]){example.pinyin=invalid;assert.throws(()=>validatePack(p,ids),/Pinyin ví dụ/);}
 delete example.pinyin;assert.doesNotThrow(()=>validatePack(p,ids));
 example.pinyin='Nǐ hǎo.';assert.doesNotThrow(()=>validatePack(p,ids));
});
test('packs: IDs, references, substantive lectures, objective links and graded answers',t=>{
 const s=setup(t),ids=new Set();for(const pack of packs){validatePack(pack,s.curriculum.objectives.map(o=>o.id));for(const l of pack.lessons){assert.ok(!ids.has(l.id));ids.add(l.id);const view=s.lesson(l.id);assert.equal(view.exerciseIds.length,l.exerciseIds.length);if(l.track!=='legacy'){assert.ok(l.sections.every(p=>p.text.length>180));assert.ok(view.grammar.form&&view.grammar.exceptions&&view.grammar.commonErrorsVi);assert.ok(view.listening.translation&&view.reading.translation);for(const objective of l.objectives)assert.ok(s.curriculum.objectives.some(o=>o.id===objective));}}
 for(const q of pack.exercises){assert.ok(grade(q,q.format==='mcq'||!q.format?q.answer:q.acceptedAnswers[0]));if(q.format==='mcq')assert.ok(!grade(q,(q.answer+1)%q.options.length));}}
});
test('legacy versioned fixture preserves every original question ID and content',t=>{const s=setup(t);for(const old of oldQuestions){const q=s.entity('exercises',old.id);assert.ok(q);assert.equal(q.prompt,old.prompt);assert.deepEqual(q.options,old.options);assert.equal(q.answer,old.answer);assert.equal(q.level,'legacy-'+old.level);}assert.equal(oldQuestions.length,232);});
test('pack import is idempotent, immutable per version and transactional on conflict',t=>{const s=setup(t),before=s.db.prepare('SELECT count(*) n FROM lessons').get().n;assert.equal(s.importPack(current).unchanged,true);const changed=structuredClone(current);changed.lessons[0].title='Changed';assert.throws(()=>s.importPack(changed),/checksum/);const conflict=structuredClone(current);conflict.id='other-pack';conflict.version='2.0.0';assert.throws(()=>s.importPack(conflict),/pack khác/);assert.equal(s.db.prepare('SELECT count(*) n FROM lessons').get().n,before);const bad=structuredClone(current);bad.exercises[0].options=['Same',' same '];assert.throws(()=>validatePack(bad,s.curriculum.objectives.map(o=>o.id)),/Trùng/);});
test('Aucora rebrand preserves legacy pack history and learner progress',t=>{
 const s=new Store(':memory:');t.after(()=>s.close());
 const pack=packs.find(p=>p.id==='aucora-legacy'),old=JSON.parse(readFileSync('content/archive/legacy-1.0.0.json','utf8'));
 s.importPack(old);const profile=s.createProfile('Existing learner'),question=old.exercises.find(q=>old.lessons.some(l=>l.id===q.lessonId&&l.language==='en')),q=s.entity('exercises',question.id);
 s.attempt(profile.id,input(q,q.answer));const progress=s.exportProgress().profiles;
 s.importLocalPacks();assert.deepEqual(s.exportProgress().profiles,progress);
 assert.ok(s.db.prepare('SELECT 1 FROM packs WHERE id=? AND version=?').get(old.id,old.version));
 assert.equal(s.db.prepare('SELECT pack_id FROM exercises WHERE id=?').get(q.id).pack_id,pack.id);
 assert.ok(s.importLocalPacks().every(result=>result.unchanged));
 const changed=structuredClone(pack);changed.lessons[0].title='Unexpected edit';assert.throws(()=>s.importPack(changed),/checksum/);
});
test('legacy migration retains raw snapshot, validates counts, rejects unknown IDs and is idempotent',t=>{const s=setup(t),raw={preferences:{language:'en',level:'foundation',goal:'both'},history:[{lessonId:'en-f1',correct:true,hinted:false,date:'2026-01-02'},{lessonId:'en-f1',correct:false,hinted:true,date:'2026-01-03'}],saved:['en-f1','en-f1']};const before=JSON.stringify(raw),first=s.migrateLegacy(raw),second=s.migrateLegacy(raw);assert.equal(first.verified,true);assert.equal(second.profileId,first.profileId);assert.equal(second.reused,true);assert.equal(s.state(first.profileId).history.length,2);assert.equal(s.state(first.profileId).preferences.level,'legacy-foundation');assert.equal(s.db.prepare('SELECT raw_data FROM legacy_imports').get().raw_data,before);assert.equal(JSON.stringify(raw),before);const rejected=s.migrateLegacy({...raw,saved:['missing',null]});assert.equal(rejected.verified,false);assert.equal(rejected.rejected.length,2);});
test('profiles isolate bookmarks, attempts and completion; retry does not duplicate',t=>{const s=setup(t),a=s.createProfile('A'),b=s.createProfile('B'),q=s.entity('exercises','en-found-01-q01'),attempt=input(q,q.answer);s.attempt(a.id,attempt);s.attempt(a.id,attempt);s.bookmark(a.id,q.id,true);assert.equal(s.state(a.id).history.length,1);assert.deepEqual(s.state(b.id).history,[]);assert.deepEqual(s.state(b.id).saved,[]);assert.throws(()=>s.attempt(b.id,attempt),/ID lượt/);const lesson=s.entity('lessons','en-found-01');for(const id of lesson.exerciseIds){const x=s.entity('exercises',id);s.attempt(a.id,input(x,x.format==='mcq'?x.answer:x.acceptedAnswers[0]));}assert.ok(s.state(a.id).completed.includes(lesson.id));assert.equal(s.state(b.id).completed.length,0);});
test('level selection cannot fall through into other levels and incomplete levels stay empty',t=>{const s=setup(t),a=s.createProfile('A');assert.ok(s.session(a.id).every(q=>q.level==='pre-a1'&&q.language==='en'));assert.ok(s.session(a.id).every(q=>!('answer'in q)&&!('acceptedAnswers'in q)));assert.equal(s.questions({language:'en',level:'pre-a1',limit:3}).items.length,3);assert.throws(()=>s.questions({language:'en',level:'pre-a1',limit:1000}));assert.throws(()=>s.updatePreferences(a.id,{language:'zh',level:'a1',goal:'both'}));s.updatePreferences(a.id,{language:'en',level:'c2',goal:'both'});assert.deepEqual(s.session(a.id),[]);});
test('grading accepts punctuation/apostrophe variants but preserves pinyin tone and ü',()=>{const q=current.exercises.find(q=>q.id==='en-found-03-q08');assert.ok(grade(q,'  I’m a student! '));const z=current.exercises.find(q=>q.id==='zh-found-03-q01');assert.ok(grade(z,'nǚ'.normalize('NFC')));assert.equal(grade(z,'nu'),false);assert.equal(grade(z,'nǔ'),false);assert.equal(grade(z,'nǜ'),false);});
test('restore creates new profiles; invalid restore rolls back all rows',t=>{const s=setup(t),a=s.createProfile('A'),q=s.entity('exercises','en-found-01-q01');s.attempt(a.id,input(q,q.answer));const snap=s.exportProgress(),restored=s.restoreProgress(snap);assert.notEqual(restored[0].id,a.id);assert.equal(s.state(a.id).history.length,1);assert.equal(s.state(restored[0].id).history.length,1);const bad=structuredClone(snap);bad.profiles[0].history[0].question_id='missing';const count=s.profiles().length;assert.throws(()=>s.restoreProgress(bad));assert.equal(s.profiles().length,count);});
test('SQLite backup and restore preserve data and refuse to overwrite',async t=>{const dir=mkdtempSync(join(tmpdir(),'aucora-test-')),source=join(dir,'source.sqlite'),target=join(dir,'backup.sqlite');t.after(()=>rmSync(dir,{recursive:true,force:true}));const s=new Store(source);s.importLocalPacks();s.createProfile('Backup');await copyDatabase(source,target);const restored=new Store(target);assert.equal(restored.profiles()[0].name,'Backup');restored.close();await assert.rejects(copyDatabase(source,target),/ghi đè/);s.close();});
test('statistics use profile history language and device calendar day',()=>{const rows=[{language:'en',correct:true,date:localDate()},{language:'zh',correct:false,date:localDate()}];assert.equal(calculateStats(rows,'en').total,1);assert.equal(calculateStats(rows,'en').accuracy,100);assert.equal(localDate(new Date(2026,0,2,0,5)),'2026-01-02');});
test('HTTP API exposes scoped questions, never database/raw banks, rejects foreign origins',async t=>{const {server}=createApp({database:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));const base=`http://127.0.0.1:${server.address().port}`;const questions=await (await fetch(base+'/api/questions?language=en&level=pre-a1&limit=2')).json();assert.equal(questions.items.length,2);assert.equal(questions.items[0].answer,undefined);for(const path of ['/data.js','/materials.js','/runtime/aucora.sqlite','/content/packs/foundation-batch-01-1.0.0.json'])assert.equal((await fetch(base+path)).status,404);assert.equal((await fetch(base+'/api/backup',{headers:{Origin:'https://evil.example'}})).status,403);assert.equal((await fetch(base+'/api/questions?language=en&level=pre-a1&limit=-1')).status,400);assert.equal((await fetch(base+'/api/lessons/en-found-01')).status,200);});

test('imported strings are escaped before HTML rendering',()=>{assert.equal(escapeText('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');assert.equal(escapeText("'&"),'&#39;&amp;');});

test('every authored curriculum objective has substantive linked teaching and assessment',t=>{const s=setup(t),catalog=s.curriculum.objectives,byId=new Map(catalog.map(o=>[o.id,o]));const lessons=s.db.prepare('SELECT data FROM lessons').all().map(r=>JSON.parse(r.data));for(const o of catalog){assert.ok(o.id&&o.title&&o.assessment&&o.sources.length);for(const id of o.prerequisites)assert.ok(byId.has(id));if(o.status==='authored-review-pending'){const linked=lessons.filter(l=>l.objectives.includes(o.id));assert.ok(linked.length);assert.ok(linked.every(l=>l.sections?.length&&l.exerciseIds.length&&l.readingIds.length&&l.listeningIds.length));}}const visiting=new Set(),done=new Set();function visit(id){if(done.has(id))return;assert.ok(!visiting.has(id),'curriculum cycle');visiting.add(id);byId.get(id).prerequisites.forEach(visit);visiting.delete(id);done.add(id);}catalog.forEach(o=>visit(o.id));});

test('archived vocabulary IDs keep their lexical identity across content revisions',t=>{const s=setup(t);for(const file of readdirSync('content/archive').filter(f=>f.endsWith('.json'))){const old=JSON.parse(readFileSync('content/archive/'+file,'utf8'));for(const word of old.lexemes){const current=s.entity('lexemes',word.id);if(current)assert.equal(current.headword,word.headword,word.id);}}});

test('curriculum and packs cite registered sources rather than dangling aliases',t=>{
 const s=setup(t),sources=new Set(JSON.parse(readFileSync('content/sources.json','utf8')).map(r=>r.id));
 for(const o of s.curriculum.objectives)for(const source of o.sources||[])assert.ok(sources.has(source),`${o.id}: ${source}`);
 for(const file of readdirSync('content/packs').filter(f=>f.endsWith('.json'))){const p=JSON.parse(readFileSync('content/packs/'+file,'utf8'));for(const row of [p.provenance,...p.objectives,...p.lessons,...p.lexemes])for(const source of row.sources||[])assert.ok(sources.has(source),`${file}: ${source}`);}
});

test('original Part 5 batch has four choices, Vietnamese translations and an intact 30-item review',t=>{
 const s=setup(t),ls=s.listLessons('en','toeic-part-5');assert.ok(ls.length>=5);
 for(const l of ls){const full=s.entity('lessons',l.id);assert.equal(full.track,'exam');assert.notEqual(full.reviewStatus,'human-reviewed');for(const id of full.exerciseIds){const q=s.entity('exercises',id);assert.equal(q.format,'mcq');assert.equal(q.options.length,4);assert.ok(q.translationVi&&q.meaning===q.translationVi);assert.equal(q.examFormat,'original-part5-four-options');assert.equal((q.prompt.match(/____/g)||[]).length,1);assert.ok(!q.phrase.includes('____'));}}
 assert.equal(s.entity('lessons','en-toeic5-05').exerciseIds.length,30,'Versioned original 30-item review');
});

test('new inflected vocabulary forms link to lemmas rather than inflating independent senses',t=>{
 const s=setup(t);const rows=s.db.prepare("SELECT data FROM lexemes WHERE json_extract(data,'$.kind')='inflected-form'").all().map(r=>JSON.parse(r.data));assert.ok(rows.length);
 for(const w of rows){assert.ok(w.lemma&&w.lemma!==w.headword);assert.equal(w.canonicalSenseId,w.language+'-'+w.lemma+'-lexical');}
 assert.equal(s.entity('lexemes','en-found-28-w01').canonicalSenseId,'en-work-lexical');
});
