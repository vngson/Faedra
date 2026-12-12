import test from 'node:test';
import assert from 'node:assert/strict';
import {grammarSourceReview,grammarSourceSupplements} from '../lib/study4-grammar-source.ts';
import {grammarSupplements} from '../lib/study4-grammar.ts';
import {expandedGrammar} from '../lib/study4-grammar-expanded.ts';
import {nounSteps} from '../lib/study4-nouns.ts';
import {pronounSteps} from '../lib/study4-pronouns.ts';
import {gradeStudy4,isWrittenQuestion} from '../lib/study4-grading.ts';

test('source text supplements have disjoint IDs and leave video and slides explicitly unverified',()=>{
  const existing=[...Object.values(grammarSupplements).flat(),...Object.values(expandedGrammar).flat(),...nounSteps,...pronounSteps];
  const ids=new Set(existing.flatMap(s=>[s.id,...s.questions.map(q=>q.id)]));
  for(const [activity,steps]of Object.entries(grammarSourceSupplements)){
    assert.equal(grammarSourceReview[activity].text,'reviewed');
    assert.equal(grammarSourceReview[activity].video,'unreviewed');assert.equal(grammarSourceReview[activity].slides,'unreviewed');
    for(const step of steps){
      assert.ok(!ids.has(step.id),step.id);ids.add(step.id);
      assert.equal(step.source,`https://study4.com/courses/28/complete-toeic/learn/activities/${activity}/`);
      assert.ok(step.goal&&step.explanation&&step.example&&step.translation&&step.takeaway);
      for(const q of step.questions){assert.ok(!ids.has(q.id),q.id);ids.add(q.id);}
    }
  }
});
test('every original question grades its answer, rejects unrelated responses and supports written practice',()=>{
  for(const steps of Object.values(grammarSourceSupplements)){
    const questions=steps.flatMap(s=>s.questions);
    assert.ok(questions.some(isWrittenQuestion));assert.ok(questions.some(q=>!isWrittenQuestion(q)));
    for(const q of questions){
      assert.ok(q.explanation&&q.prompt,q.id);
      const response=isWrittenQuestion(q)?q.options[q.answer]:q.answer;
      assert.ok(gradeStudy4(q,response),q.id);
      assert.equal(gradeStudy4(q,isWrittenQuestion(q)?'unrelated-response':(q.answer+1)%q.options.length),false,q.id);
      if(isWrittenQuestion(q)){
        assert.ok(gradeStudy4(q,'  '+String(response).toUpperCase()+'  '),q.id);
        assert.throws(()=>gradeStudy4(q,0));assert.throws(()=>gradeStudy4(q,''));
      }else{assert.equal(new Set(q.options).size,4,q.id);assert.equal(q.options.length,4,q.id);}
    }
  }
});
test('written repairs reject common wrong inflections and possessive/pronoun forms',()=>{
  const questions=grammarSourceSupplements['6473'].flatMap(s=>s.questions);
  for(const [suffix,right,wrong]of [
    ['count-many','tickets','ticket'],['object-repair','them','they'],['possessive-recall','mine','my'],
    ['aux-base','work','works'],['modal-base','inspect','to inspect'],['verb-participle','written','wrote'],
    ['adj-link','clear','clearly'],['adv-action','politely','polite'],['prep-ing','checking','check'],
    ['phrase-agreement','is','are'],['np-head','schedule','assistants'],
  ]){
    const q=questions.find(q=>q.id==='grammar-source-6473-'+suffix);assert.ok(q,suffix);
    assert.ok(gradeStudy4(q,right),suffix);assert.equal(gradeStudy4(q,wrong),false,suffix);
  }
});
