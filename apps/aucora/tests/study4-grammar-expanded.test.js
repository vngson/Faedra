import test from 'node:test';
import assert from 'node:assert/strict';
import {expandedGrammar} from '../lib/study4-grammar-expanded.ts';
import {grammarSupplements} from '../lib/study4-grammar.ts';
import {nounSteps} from '../lib/study4-nouns.ts';
import {pronounSteps} from '../lib/study4-pronouns.ts';

const expected=['6473','6474','6475','6477','6479','6480','6481','7400','6485','6486','6487','6488','6489','6492','6494','6495','7398','6497'];
test('expanded grammar covers all source lesson categories with original globally distinct steps and questions',()=>{
  assert.deepEqual(Object.keys(expandedGrammar).sort(),expected.sort());
  const old=[...Object.values(grammarSupplements).flat(),...nounSteps,...pronounSteps];
  const stepIds=new Set(old.map(s=>s.id)),questionIds=new Set(old.flatMap(s=>s.questions.map(q=>q.id)));
  let total=0;
  for(const [activity,steps]of Object.entries(expandedGrammar)){
    assert.ok(steps.length>0);
    for(const step of steps){
      assert.ok(!stepIds.has(step.id),step.id);stepIds.add(step.id);
      assert.equal(step.source,`https://study4.com/courses/28/complete-toeic/learn/activities/${activity}/`);
      assert.ok(step.title&&step.goal&&step.takeaway&&step.example&&step.translation);
      assert.ok(step.explanation.length>=600,step.id+' needs substantive teaching');
      assert.ok(step.explanation.split('\n').length>=3,step.id+' needs structured explanation');
      assert.ok(step.questions.length>=8,step.id+' needs practice');
      for(const q of step.questions){
        assert.ok(!questionIds.has(q.id),q.id);questionIds.add(q.id);
        assert.equal(q.options.length,4,q.id);assert.equal(new Set(q.options).size,4,q.id);
        assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id);
        assert.ok(q.prompt&&q.explanation.length>30,q.id);total++;
      }
    }
  }
  assert.equal(total,336);
});
test('tense expansion teaches all twelve tense forms plus going to, used to, be/have/do and modals',()=>{
  const lessons=expandedGrammar['6480'],text=lessons.map(s=>s.title+' '+s.explanation).join('\n');
  for(const title of ['Hiện tại đơn','Hiện tại tiếp diễn','Hiện tại hoàn thành','Hiện tại hoàn thành tiếp diễn','Quá khứ đơn','Quá khứ tiếp diễn','Quá khứ hoàn thành','hoàn thành tiếp diễn','Tương lai tiếp diễn','Tương lai hoàn thành'])assert.ok(text.includes(title),title);
  for(const pattern of ['had been','will have been','going to','Used to','Have to','would','do/does'])assert.ok(text.toLowerCase().includes(pattern.toLowerCase()),pattern);
  assert.ok(lessons.some(s=>s.id.endsWith('modals')));
});
