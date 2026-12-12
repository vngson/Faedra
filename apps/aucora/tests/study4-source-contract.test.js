import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {study4Lessons} from '../lib/study4-catalog.ts';
import {listTwoSourceSteps} from '../lib/study4-list-two-source.ts';
import {listOneSourceSteps} from '../lib/study4-list-one-source.ts';
import {gradeStudy4,isWrittenQuestion} from '../lib/study4-grading.ts';

test('List 1 adds missing source senses with both meaning and written transfer tasks',()=>{
 const additions=study4Lessons['s4-6784'].steps.slice(15);
 assert.deepEqual(additions,listOneSourceSteps);
 const questions=additions.flatMap(s=>s.questions);
 assert.equal(questions.length,86);
 for(const q of questions){
  assert.equal(gradeStudy4(q,isWrittenQuestion(q)?q.options[q.answer]:q.answer),true,q.id);
  assert.equal(gradeStudy4(q,isWrittenQuestion(q)?'unrelated':(q.answer+1)%4),false,q.id);
 }
 for(const word of ['subway','workshop','reception','enclose','sincerely','subscription','candidate'])
  assert.ok(additions.some(s=>s.explanation.toLowerCase().includes(word)),word);
 assert.equal(questions.filter(isWrittenQuestion).length,71);
});

test('all previous lesson, step and answer contracts remain byte-for-byte equal',()=>{
 const baseline=JSON.parse(readFileSync(new URL('../content/audits/legacy-grading-contract-20261210.json',import.meta.url)));
 for(const old of baseline){
  const current=study4Lessons[old.id];assert.ok(current,old.id);
  const contract=current.steps.slice(0,old.stepCount).map(s=>({id:s.id,questions:s.questions.map(q=>({id:q.id,prompt:q.prompt,options:q.options,answer:q.answer,...(q.acceptedAnswers?{acceptedAnswers:q.acceptedAnswers}:{})}))}));
  assert.equal(createHash('sha256').update(JSON.stringify(contract)).digest('hex'),old.sha256,old.id);
 }
});


test('new full matching checks all 55 words and rejects one wrong mapping',()=>{
 const step=listOneSourceSteps.find(s=>s.id==='vocab-6784-source-full-match');
 assert.equal(step.questions.length,11);
 for(const q of step.questions){
  assert.equal(q.prompt.split('\n').filter(line=>/^[1-5]\. /.test(line)).length,5);
  assert.equal(gradeStudy4(q,q.options[0].replaceAll(' ','')),true);
  const wrong=q.options[0].split(' ');[wrong[0],wrong[1]]=[wrong[1],wrong[0]];
  assert.equal(gradeStudy4(q,wrong.join(' ')),false);
 }
});

test('List 2 teaches missing meanings and source noun/verb roles without changing legacy cards',()=>{
 const steps=listTwoSourceSteps;
 assert.equal(steps.flatMap(s=>s.questions).length,16);
 for(const q of steps.flatMap(s=>s.questions)){
  assert.ok(gradeStudy4(q,isWrittenQuestion(q)?q.options[q.answer]:q.answer),q.id);
  assert.equal(gradeStudy4(q,isWrittenQuestion(q)?'wrong':(q.answer+1)%4),false,q.id);
 }
});
