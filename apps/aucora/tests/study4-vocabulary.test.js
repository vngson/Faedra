import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Store} from '../lib/store.ts';
import {enrollStudy4,answerStudy4,study4View,startPronounsAfterReportedNouns} from '../lib/study4-tutor.ts';
import {listOneCards,vocabularySupplements} from '../lib/study4-vocabulary.ts';
import {study4Lessons} from '../lib/study4-catalog.ts';
import {gradeStudy4,isWrittenQuestion} from '../lib/study4-grading.ts';
import facts from '../content/study4-vocabulary/source-facts.json' with {type:'json'};
import media from '../content/study4-vocabulary/audio.json' with {type:'json'};

const steps=vocabularySupplements['6784'],lessonId='s4-6784';
function setup(t){const s=new Store(':memory:');t.after(()=>s.close());const p=s.createProfile('Vocabulary test');enrollStudy4(s,p.id,'sonvo1611@gmail.com');return {s,p};}
const forWord=(word,mode)=>steps.flatMap(s=>s.questions).find(q=>q.id===listOneCards.find(c=>c.word===word).id+'-'+mode);
const right=q=>isWrittenQuestion(q)?q.options[q.answer]:q.answer;

test('List 1 covers all source words with original usage, context and six practice tasks',()=>{
  assert.equal(facts.lists.length,23);assert.equal(facts.lists.reduce((n,l)=>n+l.words.length,0),1257);
  for(const list of facts.lists)assert.equal(list.words.length,list.expected,list.title);
  const source=facts.lists.find(l=>l.title==='List 1');
  assert.deepEqual(listOneCards.map(c=>c.word),source.words.map(w=>w.headword));
  assert.equal(listOneCards.length,55);assert.equal(steps.length,15);
  for(const card of listOneCards){assert.ok(card.note.length>100&&card.meaning&&card.collocations&&card.translation&&card.ipa&&card.partOfSpeech);assert.ok(card.example.toLowerCase().includes(card.word));}
  const questions=steps.flatMap(s=>s.questions);assert.equal(questions.length,330);assert.equal(new Set(questions.map(q=>q.id)).size,330);
  for(const mode of ['meaning','context','match','listening','recall','dictation'])assert.equal(questions.filter(q=>q.id.endsWith('-'+mode)).length,55,mode);
  assert.equal(steps.flatMap(s=>s.cards||[]).length,55);
  for(const question of questions){assert.ok(gradeStudy4(question,right(question)));assert.equal(gradeStudy4(question,isWrittenQuestion(question)?'not-the-word':(question.answer+1)%4),false);assert.equal(new Set(question.options).size,4);}
});

test('written answers normalize case, spaces and apostrophes without accepting numeric choices or unrelated spellings',()=>{
  const questions=steps.flatMap(s=>s.questions),q=forWord('airport','recall');
  assert.ok(gradeStudy4(q,'  AIRPORT  '));assert.equal(gradeStudy4(q,'air port'),false);
  for(const bad of [null,undefined,0,{},[], '', ' '.repeat(10), 'x'.repeat(501)])assert.throws(()=>gradeStudy4(q,bad));
  assert.ok(gradeStudy4(forWord("o'clock",'dictation'),'o’clock'));
  assert.ok(gradeStudy4(forWord('traveler','dictation'),'traveller'));
  assert.ok(gradeStudy4(forWord('mister','recall'),'Mr.'));
});

test('new vocabulary requires every task, hides written keys and preserves string answers, positions and old progress through restore',t=>{
  const {s,p}=setup(t);startPronounsAfterReportedNouns(s,p.id);answerStudy4(s,p.id,{lessonId:'pronouns',questionId:'personal-1',response:1});
  const lessonSteps=study4Lessons[lessonId].steps;
  const first=answerStudy4(s,p.id,{lessonId});assert.equal(first.lessonWordCount,55);assert.equal(first.lessonQuestionCount,416);assert.equal(first.completed.length,0);
  for(const step of first.steps)for(const q of step.questions){assert.equal(q.answer,undefined);assert.equal(q.explanation,undefined);assert.equal(q.acceptedAnswers,undefined);if(isWrittenQuestion(q)){assert.deepEqual(q.options,[]);assert.ok(lessonSteps.some(step=>step.questions.some(full=>full.id===q.id&&isWrittenQuestion(full))));}}
  const last=lessonSteps.at(-1),lastQuestion=last.questions.at(-1);
  assert.throws(()=>answerStudy4(s,p.id,{lessonId,questionId:lastQuestion.id,response:right(lastQuestion)}),/chặng trước/);
  for(const step of lessonSteps)for(const q of step.questions){if(q===lastQuestion)continue;answerStudy4(s,p.id,{lessonId,questionId:q.id,response:right(q)});}
  assert.equal(study4View(s,p.id).completed.length,19);
  const wrong=answerStudy4(s,p.id,{lessonId,questionId:lastQuestion.id,response:isWrittenQuestion(lastQuestion)?'incorrect':(lastQuestion.answer+1)%4});assert.equal(wrong.completed.length,19);assert.equal(wrong.steps.at(-1).questions.at(-1).correct,false);
  const finished=answerStudy4(s,p.id,{lessonId,questionId:lastQuestion.id,response:right(lastQuestion)});assert.equal(finished.completed.length,20);assert.equal(finished.nextLesson.title,'List 2');
  const snapshot=s.exportProgress(),restored=s.restoreProgress(snapshot)[0];assert.deepEqual(study4View(s,restored.id),finished);
  const old=answerStudy4(s,restored.id,{lessonId:'pronouns'});assert.equal(old.steps[0].questions[0].correct,true);assert.equal(old.completed.length,0);
  const bad=structuredClone(snapshot);bad.profiles[0].study4.responses[lastQuestion.id]=isWrittenQuestion(lastQuestion)?0:'invalid-choice';const before=s.profiles().length;assert.throws(()=>s.restoreProgress(bad));assert.equal(s.profiles().length,before);
});

test('all vocabulary listening and dictation audio exists, has valid WAV metadata and matches its immutable checksum',()=>{
  for(const card of Object.values(vocabularySupplements).flatMap(steps=>steps.flatMap(s=>s.cards||[]))){const record=media[card.word],bytes=readFileSync('.'+record.url);assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256);assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.readUInt32LE(24),24000);assert.ok(record.frames>2400);assert.equal(record.status,'generated-unreviewed');}
  for(const q of Object.values(vocabularySupplements).flatMap(steps=>steps.flatMap(s=>s.questions)).filter(q=>q.kind==='listening'||q.kind==='dictation'))assert.match(q.audio,/^\/assets\/audio\/[a-f0-9]{64}\.wav$/);
});


test('all 23 lists contain all source words and six practice tasks per word',()=>{
 assert.equal(Object.keys(vocabularySupplements).length,23);
 let total=0;
 for(const source of facts.lists){
  const activity=source.activity.split('/').filter(Boolean).at(-1),steps=vocabularySupplements[activity],cards=steps.flatMap(s=>s.cards||[]);
  assert.deepEqual(cards.map(c=>c.word),source.words.map(w=>w.headword));
  assert.equal(steps.flatMap(s=>s.questions).length,cards.length*6);
  for(const card of cards){assert.ok(card.note.length>=90&&card.collocations&&card.translation,card.word);assert.ok(card.example.toLowerCase().includes(card.word.toLowerCase()),card.word);}
  for(const q of steps.flatMap(s=>s.questions)){assert.ok(gradeStudy4(q,right(q)));assert.equal(new Set(q.options).size,4);}
  total+=cards.length;
 }
 assert.equal(total,1257);
});
