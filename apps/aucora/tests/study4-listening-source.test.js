import test from 'node:test';
import assert from 'node:assert/strict';
import {listeningSourceSupplements} from '../lib/study4-listening-source.ts';
import {listeningSupplements} from '../lib/study4-listening-expanded.ts';
import {gradeStudy4} from '../lib/study4-grading.ts';

test('Part 1 source-text supplement distinguishes format, image reasoning and listening procedure',()=>{
 const steps=listeningSourceSupplements['6498'];
 assert.equal(steps.length,3);
 assert.match(steps[0].explanation,/sáu câu.*câu 1.*câu 6/);
 assert.match(steps[0].explanation,/không được in/);
 assert.match(steps[0].explanation,/mỗi bản thu chỉ phát một lần/);
 assert.match(steps[1].explanation,/Có ba nhóm/);
 assert.match(steps[1].explanation,/Có người trong ảnh không bắt buộc/);
 assert.match(steps[2].explanation,/nghe đủ A–D/);
 assert.match(steps[2].explanation,/không cung cấp ảnh thật hoặc âm thanh mới/);
 const oldIds=new Set(Object.values(listeningSupplements).flatMap(s=>s.flatMap(x=>[x.id,...x.questions.map(q=>q.id)])));
 const newIds=steps.flatMap(s=>[s.id,...s.questions.map(q=>q.id)]);
 assert.equal(new Set(newIds).size,newIds.length);
 assert.ok(newIds.every(id=>!oldIds.has(id)));
 for(const step of steps){
  assert.equal(step.source,'https://study4.com/courses/28/complete-toeic/learn/activities/6498/');
  assert.ok(step.goal&&step.example&&step.translation&&step.takeaway);
  for(const q of step.questions){
   assert.equal(new Set(q.options).size,q.options.length);
   assert.equal(q.audioId,undefined,'text analysis must not pretend to be listening media');
   for(let response=0;response<q.options.length;response++)assert.equal(gradeStudy4(q,response),response===q.answer,q.id);
   assert.match(q.explanation,/[àáạảãăâđêôơư]/i);
  }
 }
});
