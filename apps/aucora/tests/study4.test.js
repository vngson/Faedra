import test from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../lib/store.ts';
import { enrollStudy4, study4View, answerStudy4, startPronounsAfterReportedNouns } from '../lib/study4-tutor.ts';
import { nounSteps } from '../lib/study4-nouns.ts';
import { pronounSteps } from '../lib/study4-pronouns.ts';
import { study4Lessons, study4Groups, study4Questions } from '../lib/study4-catalog.ts';
import index from '../content/study4-index.json' with {type:'json'};
import { createApp } from '../server.mjs';
import { isWrittenQuestion } from '../lib/study4-grading.ts';

test('private noun lesson grades on server, locks prerequisites and preserves progress in backups', t => {
  const store = new Store(':memory:'); t.after(() => store.close());
  const first = store.createProfile('First'), other = store.createProfile('Other');
  assert.throws(() => enrollStudy4(store, first.id, 'other@example.com'));
  enrollStudy4(store, first.id, 'sonvo1611@gmail.com');
  assert.throws(() => study4View(store, other.id));
  let view = study4View(store, first.id);
  assert.equal(view.steps.length, study4Lessons.nouns.steps.length);
  assert.equal(view.steps.flatMap(s => s.questions).length, 48);
  assert.ok(view.steps[1].locked);
  assert.ok(view.steps.flatMap(s => s.questions).every(q => !('answer' in q) && !('explanation' in q)));
  assert.throws(() => answerStudy4(store, first.id, {questionId: 'plural-1', response: 0}));
  for (const response of [-1, 4, 0.5, '0', null]) assert.throws(() => answerStudy4(store, first.id, {questionId: 'count-1', response}));
  view = answerStudy4(store, first.id, {questionId: 'count-1', response: 1});
  assert.equal(view.steps[0].questions[0].correct, false);
  assert.ok(view.steps[0].questions[0].explanation);
  for (const step of nounSteps) for (const q of step.questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.answer >= 0 && q.answer < q.options.length && q.explanation.length > 30);
    view = answerStudy4(store, first.id, {questionId: q.id, response: q.answer});
  }
  assert.equal(view.completed.length, 6);
  enrollStudy4(store, first.id, 'sonvo1611@gmail.com');
  assert.equal(study4View(store, first.id).completed.length, 6, 'enrollment is idempotent');
  const snapshot = store.exportProgress(), restored = store.restoreProgress(snapshot);
  assert.deepEqual(study4View(store, restored[0].id), view);
  assert.throws(() => study4View(store, restored[1].id));
  assert.equal(store.state(first.id).history.length, 0, 'supplement does not invent course history');
  const before = store.profiles().length;
  snapshot.profiles[0].study4.responses['count-1'] = 99;
  assert.throws(() => store.restoreProgress(snapshot));
  assert.equal(store.profiles().length, before, 'invalid restore rolls back');
});

test('HTTP requires authenticated enrolled profile and rejects cross-profile and cross-origin requests', async t => {
  const {store, server, auth} = createApp({database: ':memory:', seed: false});
  const first = store.createProfile('First'), other = store.createProfile('Other');
  enrollStudy4(store, first.id, 'sonvo1611@gmail.com');
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise(r => server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}`, path = `/api/profiles/${first.id}/study4`;
  assert.equal((await fetch(base + path)).status, 403, 'insecure no-account mode cannot expose course');
  const a = auth.seed('first', first.id), b = auth.seed('other', other.id);
  const login = async credentials => {
    const response = await fetch(base + '/api/auth/login', {method: 'POST', headers: {'Content-Type': 'application/json', Origin: base}, body: JSON.stringify(credentials)});
    assert.equal(response.status, 200); return {Cookie: response.headers.get('set-cookie').split(';')[0]};
  };
  const headers = await login(a), otherHeaders = await login(b);
  assert.equal((await fetch(base + path, {headers})).status, 200);
  assert.equal((await fetch(base + path, {headers: otherHeaders})).status, 403);
  assert.equal((await fetch(base + path, {headers: {...headers, Origin: 'http://evil.test'}})).status, 403);
  assert.equal((await (await fetch(base + '/api/auth/me', {headers})).json()).study4Enrolled, true);
  assert.equal((await (await fetch(base + '/api/auth/me', {headers: otherHeaders})).json()).study4Enrolled, false);
  const response = await fetch(base + path, {method: 'POST', headers: {...headers, 'Content-Type': 'application/json', Origin: base}, body: JSON.stringify({questionId: 'count-1', response: 0})});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).steps[0].questions[0].correct, true);
  const second=nounSteps[0].questions[1],position={stepId:nounSteps[0].id,questionId:second.id};
  const resumed=await fetch(base+path,{method:'POST',headers:{...headers,'Content-Type':'application/json',Origin:base},body:JSON.stringify({position})});
  assert.equal(resumed.status,200);assert.deepEqual((await resumed.json()).position,position);
  const graded=await fetch(base+path,{method:'POST',headers:{...headers,'Content-Type':'application/json',Origin:base},body:JSON.stringify({questionId:second.id,response:second.answer})});
  assert.equal(graded.status,200);
  const reloaded=await(await fetch(base+path,{headers})).json();
  assert.deepEqual(reloaded.position,position);assert.equal(reloaded.steps[0].questions[1].correct,true);

  assert.equal((await fetch(base + '/content/study4-nouns.json', {headers: otherHeaders})).status, 404);
  const audio=study4Lessons['s4-6784'].steps[0].cards[0].audio;
  const partial=await fetch(base+audio,{headers:{...headers,Range:'bytes=0-11'}});
  assert.equal(partial.status,206);assert.equal(partial.headers.get('content-type'),'audio/wav');
  assert.equal(Buffer.from(await partial.arrayBuffer()).subarray(0,4).toString(),'RIFF');
  assert.equal((await fetch(base+audio,{headers:{...headers,Range:'bytes=999999999-'}})).status,416);
  const head=await fetch(base+audio,{method:'HEAD',headers});assert.equal(head.status,200);assert.ok(Number(head.headers.get('content-length'))>44);assert.equal((await head.arrayBuffer()).byteLength,0);

});

test('reported Study4 completion opens pronouns without forging noun results; both lessons remain independent', t => {
  const store = new Store(':memory:'); t.after(() => store.close());
  const profile = store.createProfile('Sơn'); enrollStudy4(store, profile.id, 'sonvo1611@gmail.com');
  startPronounsAfterReportedNouns(store, profile.id);
  const initial = study4View(store, profile.id);
  assert.equal(initial.lessonId, 'pronouns'); assert.ok(initial.nounStudy4CompletionReportedAt);
  assert.deepEqual(initial.completed, []); assert.equal(initial.steps[0].locked, false);
  assert.equal(initial.steps[1].locked, true);
  assert.deepEqual(answerStudy4(store, profile.id, {lessonId: 'nouns'}).completed, [], 'no fabricated noun mastery');
  assert.throws(() => answerStudy4(store, profile.id, {lessonId: '__proto__'}));
  assert.throws(() => answerStudy4(store, profile.id, null));
  assert.throws(() => answerStudy4(store, profile.id, {lessonId: 'pronouns', questionId: 'count-1', response: 0}));
  const ids = [...nounSteps, ...pronounSteps].flatMap(s => s.questions.map(q => q.id));
  assert.equal(new Set(ids).size, 48);
  for (const step of pronounSteps) for (const q of step.questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.answer >= 0 && q.answer < 4 && q.explanation.length > 30);
    answerStudy4(store, profile.id, {lessonId: 'pronouns', questionId: q.id, response: q.answer});
  }
  assert.equal(study4View(store, profile.id).completed.length, 6);
  assert.deepEqual(answerStudy4(store, profile.id, {lessonId: 'nouns'}).completed, []);
  const restored = store.restoreProgress(store.exportProgress())[0];
  assert.ok(study4View(store, restored.id).nounStudy4CompletionReportedAt);
  assert.equal(answerStudy4(store, restored.id, {lessonId: 'pronouns'}).completed.length, 6);
});

test('course inventory has exercises in all 228 lessons and preserves the original 164 questions', () => {
  const lessons=Object.values(study4Lessons),questions=lessons.flatMap(l=>l.steps.flatMap(s=>s.questions));
  assert.equal(study4Groups.length,10);assert.equal(lessons.length,228);
  assert.equal(index.groups.reduce((n,g)=>n+g.lessons.reduce((m,l)=>m+l.activities.length,0),0),786);
  assert.equal(lessons.filter(l=>l.groupId==='186').length,23);
  assert.equal(lessons.filter(l=>l.groupId==='192').length,25);
  assert.equal(lessons.filter(l=>l.groupId==='200').length,95);
  assert.equal(lessons.filter(l=>l.groupId==='187').length,18);
  assert.ok(lessons.filter(l=>l.groupId==='187').every(l=>l.steps.some(s=>s.questions.length>0)));
  assert.equal(new Set(questions.map(q=>q.id)).size,questions.length,'new questions keep globally unique IDs');
  assert.equal(study4Questions.size,164+336+528+576+665+6*1257+205);
  assert.ok(lessons.every(lesson=>lesson.steps.every(step=>step.questions.length>0)));
  for(const lesson of lessons){
    assert.ok(lesson.steps.length>0&&lesson.activities.length>0);
    for(const url of [lesson.sourceUrl,...lesson.activities.map(a=>a.url),...lesson.steps.map(s=>s.source)]){
      const parsed=new URL(url);assert.equal(parsed.origin,'https://study4.com');assert.ok(parsed.pathname.startsWith('/courses/28/complete-toeic/learn/'));
    }
    if(lesson.relatedId)assert.ok(Object.hasOwn(study4Lessons,lesson.relatedId));
    for(const step of lesson.steps){
      assert.ok(step.explanation.length>100&&step.example&&step.translation&&step.takeaway);
      for(const q of step.questions){
        if(isWrittenQuestion(q))assert.ok(q.options.length>=1&&q.options.length<=4,q.id);
        else assert.equal(q.options.length,4,q.id);
        assert.equal(new Set(q.options).size,q.options.length,q.id);
        assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&q.explanation.length>30,q.id);
      }
    }
  }
});

test('new lessons preserve existing results, guides cannot invent completion, and expanded backups restore', t => {
  const store=new Store(':memory:');t.after(()=>store.close());
  const p=store.createProfile('Sơn');enrollStudy4(store,p.id,'sonvo1611@gmail.com');startPronounsAfterReportedNouns(store,p.id);
  answerStudy4(store,p.id,{lessonId:'pronouns',questionId:'personal-1',response:1});
  for(const lesson of Object.values(study4Lessons)){
    const view=answerStudy4(store,p.id,{lessonId:lesson.id});
    assert.equal(view.lessonId,lesson.id);assert.equal(view.lessons.length,228);assert.equal(view.groups.length,10);
    if(lesson.steps.every(s=>!s.questions.length)){
      assert.equal(view.assessmentStepCount,0);assert.deepEqual(view.completed,[]);
      assert.throws(()=>answerStudy4(store,p.id,{lessonId:lesson.id,questionId:'personal-1',response:1}));
    }
  }
  const adjective=study4Lessons['s4-6479'];
  for(const q of adjective.steps[0].questions)answerStudy4(store,p.id,{lessonId:adjective.id,questionId:q.id,response:q.answer});
  assert.equal(study4View(store,p.id).completed.length,1);
  const snapshot=store.exportProgress(),restored=store.restoreProgress(snapshot)[0];
  assert.equal(study4View(store,restored.id).lessonId,adjective.id);
  const old=answerStudy4(store,restored.id,{lessonId:'pronouns'});
  assert.equal(old.steps[0].questions[0].correct,true);assert.equal(old.completed.length,0);
  for(const invalid of ['constructor','prototype','__proto__','s4-missing'])assert.throws(()=>answerStudy4(store,p.id,{lessonId:invalid}));
});

test('resume keeps the exact question after grading, navigation, completion and backup restore', t=>{
  const store=new Store(':memory:');t.after(()=>store.close());
  const p=store.createProfile('Resume'),other=store.createProfile('Other');
  enrollStudy4(store,p.id,'sonvo1611@gmail.com');enrollStudy4(store,other.id,'sonvo1611@gmail.com');
  const first=nounSteps[0],second=nounSteps[1];
  const position=i=>({stepId:first.id,questionId:first.questions[i].id});
  for(const q of first.questions.slice(0,2))answerStudy4(store,p.id,{questionId:q.id,response:q.answer});
  assert.deepEqual(study4View(store,p.id).position,position(1),'reload stays on answered question 2, not question 1 or 3');
  assert.equal(study4View(store,p.id).steps[0].questions[1].correct,true);
  assert.deepEqual(study4View(store,other.id).position,position(0),'profile positions stay separate');
  answerStudy4(store,p.id,{position:position(2)});
  assert.deepEqual(study4View(store,p.id).position,position(2),'next ungraded question is remembered');
  assert.ok(!('response' in study4View(store,p.id).steps[0].questions[2]),'navigation never submits an answer');
  answerStudy4(store,p.id,{position:position(1)});
  assert.deepEqual(study4View(store,p.id).position,position(1),'previous navigation is remembered');
  const before=store.exportProgress();
  assert.throws(()=>answerStudy4(store,p.id,{position:{stepId:second.id,questionId:second.questions[0].id}}));
  assert.throws(()=>answerStudy4(store,p.id,{position:{stepId:first.id,questionId:second.questions[0].id}}));
  assert.deepEqual(store.exportProgress().profiles[0].study4,before.profiles[0].study4,'invalid position rolls back');
  for(const q of first.questions)answerStudy4(store,p.id,{questionId:q.id,response:q.answer});
  assert.deepEqual(study4View(store,p.id).position,position(3),'finishing a step does not move ahead before the user does');
  const target={stepId:second.id,questionId:second.questions[0].id};
  answerStudy4(store,p.id,{position:target});
  const wrong=second.questions[0];answerStudy4(store,p.id,{questionId:wrong.id,response:(wrong.answer+1)%4});
  assert.deepEqual(study4View(store,p.id).position,target);
  assert.equal(study4View(store,p.id).steps[1].questions[0].correct,false,'saved feedback remains available');
  const snapshot=store.exportProgress(),restored=store.restoreProgress(snapshot)[0];
  assert.deepEqual(study4View(store,restored.id),study4View(store,p.id));
  const invalid=structuredClone(snapshot);invalid.profiles[0].study4.position={stepId:first.id,questionId:'unknown'};
  assert.throws(()=>store.restoreProgress(invalid));
  answerStudy4(store,p.id,{lessonId:'pronouns'});
  assert.equal(study4View(store,p.id).position.stepId,pronounSteps[0].id,'switching lessons never reuses a foreign cursor');
  const legacy=structuredClone(snapshot);delete legacy.profiles[0].study4.position;
  const imported=store.restoreProgress(legacy)[0];
  assert.deepEqual(study4View(store,imported.id).position,target,'old progress resumes from its last recorded answer');
});

test('next lesson follows catalog order across groups, preserves completed work and stops at the final lesson', t => {
  const store = new Store(':memory:'); t.after(() => store.close());
  const profile = store.createProfile('Next lesson');
  enrollStudy4(store, profile.id, 'sonvo1611@gmail.com');
  answerStudy4(store, profile.id, {lessonId:'pronouns'});
  let completed;
  for (const step of study4Lessons.pronouns.steps) for (const q of step.questions) completed=answerStudy4(store,profile.id,{lessonId:'pronouns',questionId:q.id,response:q.answer});
  assert.equal(completed.completed.length, completed.assessmentStepCount);
  assert.deepEqual(completed.nextLesson,{id:'s4-6479',title:'Tính từ'});
  const next=answerStudy4(store,profile.id,{lessonId:completed.nextLesson.id});
  assert.equal(next.lessonId,'s4-6479');assert.deepEqual(next.completed,[]);
  assert.equal(study4View(store,profile.id).lessonId,'s4-6479');
  assert.deepEqual(answerStudy4(store,profile.id,{lessonId:'pronouns'}).completed,completed.completed);
  const lessons=Object.values(study4Lessons);
  for(let i=0;i<lessons.length;i++){
    const view=answerStudy4(store,profile.id,{lessonId:lessons[i].id});
    assert.deepEqual(view.nextLesson,lessons[i+1]?{id:lessons[i+1].id,title:lessons[i+1].title}:null);
  }
});

test('old empty-guide positions migrate without altering previous answers', t=>{
  const store=new Store(':memory:');t.after(()=>store.close());
  const p=store.createProfile('Legacy guide');enrollStudy4(store,p.id,'sonvo1611@gmail.com');
  const data={responses:{'personal-1':1},completed:[],currentLesson:'s4-6784',position:{stepId:'guide-6784'}};
  store.db.prepare('UPDATE study_tutor SET data=? WHERE profile_id=?').run(JSON.stringify(data),p.id);
  const view=study4View(store,p.id);assert.equal(view.position.stepId,study4Lessons['s4-6784'].steps[0].id);
  assert.deepEqual(view.completed,[]);
  const restored=store.restoreProgress(store.exportProgress())[0];assert.deepEqual(study4View(store,restored.id).position,view.position);
  assert.equal(answerStudy4(store,restored.id,{lessonId:'pronouns'}).steps[0].questions[0].correct,true);
});

test('restore requires saved answers for completed steps and preserves later review mistakes',t=>{
 const store=new Store(':memory:');t.after(()=>store.close());
 const p=store.createProfile('Restore checks');enrollStudy4(store,p.id,'sonvo1611@gmail.com');
 const snapshot=store.exportProgress();snapshot.profiles[0].study4.completed=[nounSteps[0].id];
 assert.throws(()=>store.restoreProgress(snapshot),/đủ câu trả lời/);
 for(const q of nounSteps[0].questions)answerStudy4(store,p.id,{questionId:q.id,response:q.answer});
 const q=nounSteps[0].questions[0];answerStudy4(store,p.id,{questionId:q.id,response:(q.answer+1)%4});
 const restored=store.restoreProgress(store.exportProgress())[0];
 const view=study4View(store,restored.id);assert.deepEqual(view.completed,[nounSteps[0].id]);assert.equal(view.steps[0].questions[0].correct,false);
});
