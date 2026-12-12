import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import {readingSupplements} from '../lib/study4-reading-expanded.ts';
import {Store} from '../lib/store.ts';
import {enrollStudy4,study4View,answerStudy4} from '../lib/study4-tutor.ts';
import {study4Lessons} from '../lib/study4-catalog.ts';

const require=createRequire(new URL('../package.json',import.meta.url));
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const ts=require('typescript');
const compiled=ts.transpileModule(readFileSync(new URL('../src/study4-tutor.tsx',import.meta.url),'utf8'),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX},
}).outputText;
const output={exports:{}};
runInNewContext(compiled,{exports:output.exports,module:output,process:{env:{}},require:id=>{
 if(id==='./icon')return {default:()=>null};
 if(id==='./select')return {default:props=>React.createElement('select',props),syncControls:()=>{}};
 if(id==='@faedra/navigation/browser')return {browserTitle:()=>''};
 if(id==='@faedra/navigation/paths')return {integratedPath:path=>path};
 return require(id);
}});

function render(step){
 const initial={title:'Reading',lessonId:'s4-6547',groupId:'193',groupTitle:'Part 6',
  position:{stepId:step.id,questionId:step.questions[0].id},steps:[step],groups:[],lessons:[],
  completed:[],activities:[],assessmentStepCount:1,lessonQuestionCount:4,lessonWordCount:0};
 return renderToStaticMarkup(React.createElement(output.exports.default,{initial,save:()=>{throw Error('Unexpected write');}}));
}
test('passage translations remain hidden until every question has a saved response',()=>{
 const step=readingSupplements['6547'][2];
 const translation='Cần mang laptop';
 assert.ok(step.translation.includes(translation));
 assert.ok(!render(step).includes(translation),'unanswered passage must not reveal the inserted sentence');
 const answered={...step,questions:step.questions.map(q=>({...q,response:0}))};
 assert.ok(render(answered).includes(translation),'all attempts unlock the translation even before all answers are correct');
 answered.questions[3]={...step.questions[3]};
 assert.ok(!render(answered).includes(translation),'one answered question must not expose answers to the remaining questions');
});
test('teaching examples remain translated before practice',()=>{
 const step=readingSupplements['7368'][0];
 assert.ok(render(step).includes(step.translation));
});
test('server omits passage translations and grading details until the relevant attempts are saved',t=>{
 const store=new Store(':memory:',fileURLToPath(new URL('..',import.meta.url)));t.after(()=>store.close());
 const profile=store.createProfile('Reading translation test');
 enrollStudy4(store,profile.id,'sonvo1611@gmail.com');
 const source=readingSupplements['6547'][0];
 let view=answerStudy4(store,profile.id,{lessonId:'s4-6547'});
 const indexOfPassage=view.steps.findIndex(step=>step.id===source.id);
 assert.ok(view.steps.slice(indexOfPassage).every(step=>step.translation===''));
 for(const step of study4Lessons['s4-6547'].steps.slice(0,indexOfPassage))for(const q of step.questions)
  view=answerStudy4(store,profile.id,{lessonId:'s4-6547',questionId:q.id,response:q.answer});
 const completedBefore=view.completed;
 for(const [index,q] of source.questions.entries()){
  assert.ok(view.steps[indexOfPassage].questions.slice(index).every(question=>!('answer' in question)&&!('explanation' in question)));
  view=answerStudy4(store,profile.id,{lessonId:'s4-6547',questionId:q.id,response:(q.answer+1)%4});
  assert.equal(view.steps[indexOfPassage].translation,index===source.questions.length-1?source.translation:'');
 }
 assert.equal(view.steps[indexOfPassage].questions.every(q=>q.correct===false),true);
 assert.deepEqual(view.completed,completedBefore,'translation review must not invent completion');
 assert.equal(view.steps[indexOfPassage+1].translation,'','future passages remain hidden');
 assert.equal(study4View(store,profile.id).steps[indexOfPassage].translation,source.translation,'review survives reload');
 const theory=answerStudy4(store,profile.id,{lessonId:'s4-7368'});
 assert.equal(theory.steps.find(step=>step.id===readingSupplements['7368'][0].id).translation,readingSupplements['7368'][0].translation);
});
