import test from 'node:test';
import assert from 'node:assert/strict';
import {dictationSupplements,dictationAudioJobs} from '../lib/study4-dictation-expanded.ts';
import {gradeStudy4} from '../lib/study4-grading.ts';
import index from '../content/study4-index.json' with {type:'json'};

test('all 95 dictation sets have original passages and progress from supported gaps to full dictation',()=>{
 const expected=index.groups.find(g=>g.url.includes('/units/200/')).lessons.map(l=>l.activities[0].url.match(/\/activities\/(\d+)\//)[1]);
 assert.deepEqual(Object.keys(dictationSupplements).sort(),expected.sort());
 const jobs=new Map(dictationAudioJobs.map(j=>[j.id,j.text]));assert.equal(jobs.size,380);
 assert.equal(new Set(dictationAudioJobs.filter(j=>j.id.endsWith('whole-audio')).map(j=>j.text)).size,95);
 let total=0;
 for(const steps of Object.values(dictationSupplements)){
  assert.deepEqual(steps.map(s=>s.questions.length),[3,3,1]);
  for(const step of steps)for(const q of step.questions){
   total++;assert.equal(q.kind,'dictation');assert.ok(jobs.has(q.audioId));
   const answer=q.options[q.answer];assert.ok(gradeStudy4(q,answer.toUpperCase()+' .'));
   assert.equal(gradeStudy4(q,'unrelated text'),false);assert.ok(answer.length<=500);
   assert.ok(q.explanation.includes(answer));
  }
  const full=steps[2].questions[0];assert.equal(full.options[0],jobs.get(full.audioId));
  for(const q of steps[1].questions)assert.equal(q.options[0],jobs.get(q.audioId));
 }
 assert.equal(total,665);
});

test('room, platform and gate numbers accept natural written-out alternatives',()=>{
 const questions=Object.values(dictationSupplements).flatMap(steps=>steps.flatMap(s=>s.questions));
 for(const [number,spoken]of [['304','three zero four'],['6','six'],['12','twelve']]){
  const q=questions.find(q=>q.id.includes('-sentence-')&&new RegExp('\\b'+number+'\\b').test(q.options[0]));
  assert.ok(q);assert.equal(gradeStudy4(q,q.options[0].replace(number,spoken)),true);
  assert.equal(gradeStudy4(q,q.options[0].replace(number,'ninety-nine')),false);
 }
});
