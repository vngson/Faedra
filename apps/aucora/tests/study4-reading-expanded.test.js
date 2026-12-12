import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingSupplements} from '../lib/study4-reading-expanded.ts';
const index=JSON.parse(readFileSync(new URL('../content/study4-index.json',import.meta.url),'utf8'));
const lessons=index.groups.filter(g=>/\/units\/(192|193|194)\/$/.test(g.url)).flatMap(g=>g.lessons);
const activityId=l=>l.activities[0].url.match(/activities\/(\d+)\//)[1];
test('Reading expansion covers every Part 5/6/7 source lesson with substantive practice',()=>{
 assert.equal(lessons.length,48);
 assert.deepEqual(Object.keys(readingSupplements).sort(),lessons.map(activityId).sort());
 for(const lesson of lessons){
  const id=activityId(lesson),steps=readingSupplements[id];
  assert.ok(steps.flatMap(s=>s.questions).length>=12,id);
  for(const step of steps){
   assert.equal(step.source,lesson.activities[0].url);
   assert.ok(step.explanation.length>=400,`${id}: detailed teaching`);
   assert.ok(step.translation.length>=20,`${id}: translated example`);
  }
 }
});
test('Reading questions have unique IDs, four distinct options and complete rationales',()=>{
 const seen=new Set();
 for(const steps of Object.values(readingSupplements))for(const step of steps){
  assert.ok(!seen.has(step.id),step.id);seen.add(step.id);
  for(const q of step.questions){
   assert.ok(!seen.has(q.id),q.id);seen.add(q.id);
   assert.equal(q.options.length,4,q.id);assert.equal(new Set(q.options).size,4,q.id);
   assert.ok(q.options.every(o=>typeof o==='string'&&o.trim()),q.id);
   assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id);
   assert.ok(q.explanation.length>=30,q.id);
   assert.ok(q.prompt.length>=20,q.id);
  }
 }
});
test('Every passage question includes its full evidence text',()=>{
 let passages=0;
 for(const steps of Object.values(readingSupplements))for(const step of steps){
  if(!step.id.includes('-text-'))continue;
  passages++;
  assert.equal(step.questions.length,4,step.id);
  assert.ok(step.example.length>=150,step.id);
  for(const q of step.questions)assert.ok(q.prompt.startsWith(step.example+'\n\n'),q.id);
 }
 assert.equal(passages,69);
});
