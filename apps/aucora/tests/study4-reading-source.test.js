import test from 'node:test';
import assert from 'node:assert/strict';
import {readingSourceSupplements} from '../lib/study4-reading-source.ts';
import {readingSupplements} from '../lib/study4-reading-expanded.ts';
import {gradeStudy4,isWrittenQuestion} from '../lib/study4-grading.ts';

test('source-text supplement adds distinct steps without replacing existing Part 5 work',()=>{
 assert.deepEqual(Object.keys(readingSourceSupplements),['6529']);
 const existing=new Set(Object.values(readingSupplements).flatMap(steps=>steps.flatMap(step=>[step.id,...step.questions.map(q=>q.id)])));
 const added=new Set();
 for(const step of readingSourceSupplements['6529']){
  assert.equal(step.source,'https://study4.com/courses/28/complete-toeic/learn/activities/6529/');
  assert.ok(step.goal&&step.explanation&&step.example&&step.translation&&step.takeaway);
  for(const id of [step.id,...step.questions.map(q=>q.id)]){
   assert.ok(!existing.has(id),id);assert.ok(!added.has(id),id);added.add(id);
  }
  for(const q of step.questions){
   assert.ok(q.explanation&&q.prompt);
   assert.equal(gradeStudy4(q,q.kind==='recall'?q.options[q.answer]:q.answer),true,q.id);
   assert.equal(gradeStudy4(q,q.kind==='recall'?'unrelated answer':(q.answer+1)%q.options.length),false,q.id);
   if(!isWrittenQuestion(q))assert.equal(new Set(q.options).size,4,q.id);
  }
 }
});
test('overview teaches source format, three decision paths and limits rather than question count alone',()=>{
 const [format,worked,review]=readingSourceSupplements['6529'];
 assert.match(format.explanation,/30 câu.*101–130/);
 assert.match(format.explanation,/bốn lựa chọn/);
 for(const path of ['Từ loại:','Từ vựng:','Ngữ pháp:'])assert.ok(worked.explanation.includes(path));
 assert.match(worked.explanation,/would like \+ to V/);
 assert.match(review.explanation,/46 trong 100/);
 assert.match(review.explanation,/không phải.*cam kết/);
 assert.match(review.explanation,/không phải định mức cố định/);
 assert.ok(readingSourceSupplements['6529'].flatMap(s=>s.questions).some(isWrittenQuestion));
});
