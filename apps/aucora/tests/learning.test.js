import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {Store} from '../lib/store.js';
import {reviewQueue,learningPath,library,startDiagnostic,answerDiagnostic,validDay,initLearning} from '../lib/learning-store.js';
function setup(t){const s=new Store(':memory:');s.importLocalPacks();t.after(()=>s.close());return s;}
function answer(s,p,q,date,correct=true,hinted=false){const x=s.entity('exercises',q);return s.attempt(p.id,{id:randomUUID(),questionId:q,response:correct?(x.format==='mcq'?x.answer:x.acceptedAnswers[0]):x.format==='mcq'?(x.answer+1)%x.options.length:'wrong',hinted,date});}
test('SRS respects due dates, hints, errors, early practice, idempotence and profile isolation',t=>{const s=setup(t),a=s.createProfile('A'),b=s.createProfile('B'),q='en-found-01-q01';answer(s,a,q,'2026-11-28');assert.equal(reviewQueue(s,a.id,'2026-11-28').total,0);answer(s,a,q,'2026-11-28');assert.equal(s.db.prepare('SELECT repetitions FROM review_cards').get().repetitions,1);assert.equal(reviewQueue(s,a.id,'2026-11-29').total,1);assert.equal(reviewQueue(s,b.id,'2026-11-29').total,0);answer(s,a,q,'2026-11-29');assert.equal(s.db.prepare('SELECT due FROM review_cards').get().due,'2026-12-02');answer(s,a,q,'2026-12-02',false);assert.equal(reviewQueue(s,a.id,'2026-12-02').total,1);answer(s,a,q,'2026-12-02',true,true);assert.equal(s.db.prepare('SELECT due FROM review_cards').get().due,'2026-12-03');assert.throws(()=>validDay('2026-02-30'));});
test('path prerequisites span levels and prevent whole-lesson assessment before prerequisites',t=>{const s=setup(t),p=s.createProfile('A');assert.equal(learningPath(s,p.id).find(l=>l.id==='en-found-01').locked,false);assert.equal(learningPath(s,p.id).find(l=>l.id==='en-found-02').locked,true);assert.throws(()=>s.session(p.id,{unitId:'en-found-02'}),/tiên quyết/);const l=s.entity('lessons','en-found-01');for(const id of l.exerciseIds)answer(s,p,id,'2026-11-28');assert.equal(learningPath(s,p.id).find(l=>l.id==='en-found-02').locked,false);assert.ok(s.session(p.id,{unitId:'en-found-02'}).length);});

test('A2 continuation follows A1, unlocks per learner and keeps alternatives valid',t=>{
 const s=setup(t),p=s.createProfile('Continuation',{language:'en',level:'a2',goal:'both'}),other=s.createProfile('Other',{language:'en',level:'a2',goal:'both'});
 const path=learningPath(s,p.id),ids=path.map(l=>l.id);
 assert.ok(ids.indexOf('en-found-30')<ids.indexOf('en-a2-01'));
 assert.ok(ids.indexOf('en-a2-05')<ids.indexOf('en-toeic5-01'));
 assert.throws(()=>s.session(p.id,{unitId:'en-a2-01'}),/tiên quyết/);
 for(const id of s.entity('lessons','en-found-30').exerciseIds)answer(s,p,id,'2026-12-02');
 assert.ok(s.session(p.id,{unitId:'en-a2-01'}).length);
 assert.throws(()=>s.session(other.id,{unitId:'en-a2-01'}),/tiên quyết/);
 const q='en-a2-04-q03';
 for(const response of ['I have not finished yet','I have not yet finished'])assert.equal(s.attempt(p.id,{id:randomUUID(),questionId:q,response,hinted:false,date:'2026-12-02'}).correct,true);
 assert.equal(s.attempt(p.id,{id:randomUUID(),questionId:q,response:'I not have finished yet',hinted:false,date:'2026-12-02'}).correct,false);
});

test('new Mandarin examples expose full sentence Pinyin without removing older vocabulary',t=>{
 const s=setup(t);
 for(const id of ['zh-found-26','zh-found-27','zh-found-28','zh-found-29','zh-found-30']){
  const detail=s.lesson(id);assert.ok(detail.vocabulary.every(w=>w.examplePinyin&&w.example&&w.translation));
  assert.ok(detail.listening.pinyin&&detail.reading.pinyin);
 }
 assert.ok(s.lesson('zh-found-01').vocabulary.length);
});

test('a correct listening answer with transcript support does not complete a lesson until retried independently',t=>{
 const s=setup(t),p=s.createProfile('Transcript trial'),lesson=s.entity('lessons','en-found-01');
 const listening=lesson.exerciseIds.find(id=>s.entity('exercises',id).type==='listen');
 for(const id of lesson.exerciseIds)answer(s,p,id,'2026-11-30',true,id===listening);
 assert.ok(!s.state(p.id).completed.includes(lesson.id));
 assert.equal(learningPath(s,p.id).find(l=>l.id==='en-found-02').locked,true);
 assert.equal(s.state(p.id).history.find(h=>h.lessonId===listening).hinted,true);
 answer(s,p,listening,'2026-11-30',true,false);
 assert.ok(s.state(p.id).completed.includes(lesson.id));
 assert.equal(learningPath(s,p.id).find(l=>l.id==='en-found-02').locked,false);
});
test('library paginates content by language, level and kind with real context',t=>{const s=setup(t);const words=library(s,{language:'en',level:'a1',kind:'lexemes',limit:3,offset:0});assert.equal(words.items.length,3);assert.ok(words.items.every(w=>w.examples[0].translationVi));const grammar=library(s,{language:'zh',level:'mandarin-foundation',kind:'grammar',limit:50});assert.ok(grammar.items.every(g=>g.form&&g.usage&&g.commonErrorsVi));assert.throws(()=>library(s,{language:'en',level:'a1',kind:'exercises'}));});
test('diagnostic is scoped, idempotent, leaves practice history untouched and returns modest recommendation',t=>{const s=setup(t),p=s.createProfile('A'),other=s.createProfile('B'),d=startDiagnostic(s,p.id);assert.equal(d.questions.length,10);assert.ok(d.questions.every(q=>q.language==='en'&&!('answer'in q)));assert.throws(()=>answerDiagnostic(s,other.id,{diagnosticId:d.id,questionId:d.questions[0].id,response:0}));let result;for(const publicQ of d.questions){const q=s.entity('exercises',publicQ.id),input={diagnosticId:d.id,questionId:q.id,response:q.format==='mcq'?q.answer:q.acceptedAnswers[0]};result=answerDiagnostic(s,p.id,input);answerDiagnostic(s,p.id,input);}assert.equal(result.diagnostic.score,10);assert.equal(result.diagnostic.recommendedLessonId,'en-found-20');assert.equal(s.state(p.id).history.length,0);assert.equal(s.state(p.id).completed.length,0);assert.equal(reviewQueue(s,p.id,'2026-11-28').total,0);});
test('JSON backup preserves review schedule and diagnostic in new profiles',t=>{const s=setup(t),p=s.createProfile('A');answer(s,p,'en-found-01-q01','2026-11-28');startDiagnostic(s,p.id);const restored=s.restoreProgress(s.exportProgress());assert.equal(reviewQueue(s,restored[0].id,'2026-11-29').total,1);assert.equal(s.db.prepare('SELECT count(*) n FROM diagnostics WHERE profile_id=?').get(restored[0].id).n,1);});

test('one-time SRS migration includes earlier foundation history without inventing repetitions',t=>{const s=setup(t),p=s.createProfile('A');answer(s,p,'en-found-01-q01','2026-11-20');s.db.exec('DELETE FROM review_cards; DELETE FROM migrations WHERE version=3');initLearning(s);const row=s.db.prepare('SELECT * FROM review_cards').get();assert.equal(row.due,'2026-11-20');assert.equal(row.repetitions,0);assert.equal(s.state(p.id).history.length,1);answer(s,p,'en-found-01-q01','2026-11-28');const due=s.db.prepare('SELECT due FROM review_cards').get().due;initLearning(s);assert.equal(s.db.prepare('SELECT due FROM review_cards').get().due,due);});

test('notebook returns bounded content and separates languages',t=>{const s=setup(t),p=s.createProfile('A');for(const id of ['en-found-01-q01','en-found-01-q02','zh-found-01-q01'])s.bookmark(p.id,id,true);const page=s.savedQuestions(p.id,{limit:1,offset:0});assert.equal(page.total,2);assert.equal(page.items.length,1);assert.ok(page.items.every(q=>q.language==='en'));assert.equal(s.savedQuestions(p.id,{limit:1,offset:1}).items.length,1);assert.throws(()=>s.savedQuestions(p.id,{limit:1000}));});

test('notebook search folds Vietnamese before pagination and stays within the learner language',t=>{
 const s=setup(t),p=s.createProfile('Notebook search'),other=s.createProfile('Other');
 for(const id of ['en-found-01-q01','en-found-01-q02','zh-found-01-q01'])s.bookmark(p.id,id,true);
 const q=s.entity('exercises','en-found-01-q02');q.phrase='Please spell your name.';q.meaning='Đánh vần mã xác nhận';s.db.prepare('UPDATE exercises SET data=? WHERE id=?').run(JSON.stringify(q),q.id);
 const found=s.savedQuestions(p.id,{q:'DANH VAN MA',limit:1,offset:0});assert.equal(found.total,1);assert.equal(found.items[0].id,q.id);
 assert.equal(s.savedQuestions(p.id,{q:'DANH VAN MA',limit:1,offset:1}).items.length,0);
 assert.equal(s.savedQuestions(other.id,{q:'DANH VAN MA'}).total,0);
 assert.equal(s.savedQuestions(p.id,{q:"' OR 1=1 --"}).total,0);
 assert.throws(()=>s.savedQuestions(p.id,{q:'a'.repeat(121)}));
});

test('exam branch respects foundation prerequisite and a 30-question lesson needs every answer',t=>{
 const s=setup(t),p=s.createProfile('Exam',{language:'en',level:'toeic-part-5',goal:'exam'});
 assert.throws(()=>s.session(p.id,{unitId:'en-toeic5-01'}),/tiên quyết/);
 for(const id of s.entity('lessons','en-found-25').exerciseIds)answer(s,p,id,'2026-11-28');
 for(const lesson of ['en-toeic5-01','en-toeic5-02','en-toeic5-03','en-toeic5-04'])for(const q of s.session(p.id,{unitId:lesson}))answer(s,p,q.id,'2026-11-28');
 const qs=s.session(p.id,{unitId:'en-toeic5-05'});assert.equal(qs.length,30);assert.ok(qs.every(q=>q.goal==='exam'&&q.options.length===4));
 for(const q of qs.slice(0,-1))answer(s,p,q.id,'2026-11-28');assert.ok(!s.state(p.id).completed.includes('en-toeic5-05'));
 answer(s,p,qs.at(-1).id,'2026-11-28');assert.ok(s.state(p.id).completed.includes('en-toeic5-05'));assert.equal(s.state(p.id).history.filter(h=>h.unitId==='en-toeic5-05').length,30);
 assert.equal(s.state(p.id).diagnosticResults.length,0,'Practice completion is separate from diagnostic and official scores');
});

test('Part 6 uses contextual four-option text completion and keeps gapped reading out of TTS',t=>{
 const s=setup(t),p=s.createProfile('Part6 trial',{language:'en',level:'toeic-part-6',goal:'exam'});
 assert.throws(()=>s.session(p.id,{unitId:'en-toeic6-01'}),/tiên quyết/);
 for(const id of s.entity('lessons','en-toeic5-05').exerciseIds)answer(s,p,id,'2026-12-02');
 const questions=s.session(p.id,{unitId:'en-toeic6-01'}),reading=s.lesson('en-toeic6-01').reading;
 assert.equal(reading.audioStatus,'not-applicable-gapped-exam-reading');
 assert.match(reading.text,/\[1\]/);assert.match(reading.text,/\[4\]/);
 const exam=questions.filter(q=>q.prompt.startsWith('Part 6'));
 assert.equal(exam.length,4,'Versioned introductory text has four gaps');
 for(const q of exam){assert.equal(q.type,'reading');assert.equal(q.options.length,4);assert.equal(q.passage,reading.text);assert.ok(!('answer' in q));}
 const review=s.entity('lessons','en-toeic6-05'),items=review.exerciseIds.map(id=>s.entity('exercises',id)).filter(q=>q.examFormat==='original-part6-four-options');
 assert.equal(items.length,16,'Versioned cumulative review contains four new texts and sixteen gaps');
});
