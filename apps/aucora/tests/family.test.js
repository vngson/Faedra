import test from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../lib/store.js';
import {seedFamily} from '../scripts/seed-family.mjs';

test('family seed creates language defaults once and preserves existing learners and preferences',t=>{
  const store=new Store(':memory:');t.after(()=>store.close());
  const previous=store.createProfile('Gia đình');
  const first=seedFamily(store);
  assert.deepEqual(first.map(p=>[p.name,p.preferences.language,p.preferences.level]),[
    ['sonvn','en','pre-a1'],['ái kỷ','zh','pinyin-foundation']
  ]);
  store.updatePreferences(first[0].id,{language:'en',level:'a1',goal:'communication'});
  const second=seedFamily(store);
  assert.deepEqual(second.map(p=>p.id),first.map(p=>p.id));
  assert.equal(second[0].preferences.level,'a1');
  assert.equal(store.profiles().length,3);
  assert.equal(store.profile(previous.id).name,'Gia đình');
});
