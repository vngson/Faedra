import test from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../lib/store.js';
import {grade} from '../lib/content.js';

test('beginner Pinyin questions explain tone marks without changing correct answers',t=>{
  const store=new Store(':memory:');t.after(()=>store.close());store.importLocalPacks();
  const second=store.entity('exercises','zh-found-01-q01');
  assert.match(second.prompt,/giọng đi lên/);
  assert.equal(second.options[second.answer],'má');
  assert.equal(grade(second,second.options.indexOf('mā')),false);
  assert.equal(grade(second,second.options.indexOf('má')),true);
  const horse=store.entity('exercises','zh-found-01-q02');
  assert.equal(grade(horse,'mǎ'),true);
  assert.equal(grade(horse,'ma\u030c'),true);
  for(const answer of ['mā','má','mà','ma'])assert.equal(grade(horse,answer),false);
  const final=store.entity('exercises','zh-found-01-q07');
  assert.match(final.prompt,/phần vần \(vận mẫu\)/);
  assert.equal(final.options[final.answer],'a');
  assert.equal(store.lesson('zh-found-01').contentVersion,'1.0.3');
});

test('negative possession and event gaps accept both 没 and 没有 where the prompt does not restrict length',t=>{
 const store=new Store(':memory:');t.after(()=>store.close());store.importLocalPacks();
 for(const id of ['zh-found-09-q01','zh-found-13-q01','zh-found-14-q02','zh-found-20-q02']){
  const question=store.entity('exercises',id);
  for(const response of ['没','没有'])assert.equal(grade(question,response),true,id+': '+response);
  assert.equal(grade(question,'不'),false,id);
 }
 const lesson=store.lesson('zh-pinyin-map');
 assert.match(lesson.listening.pinyin,/Wàimian yǒu fēng ma/);
 assert.match(lesson.reading.pinyin,/Wǒ xiǎng chī yú/);
 assert.equal(store.entity('exercises','zh-pinyin-map-q06').audioPinyin,lesson.listening.pinyin);
});

test('every current Mandarin curriculum example has an explicit sentence Pinyin annotation',t=>{
 const store=new Store(':memory:');t.after(()=>store.close());store.importLocalPacks();
 const lessons=store.db.prepare("SELECT data FROM lessons WHERE language='zh' AND json_extract(data,'$.track')!='legacy'").all().map(r=>JSON.parse(r.data));
 for(const lesson of lessons){
  const detail=store.lesson(lesson.id);
  for(const word of detail.vocabulary)assert.ok(typeof word.examplePinyin==='string'&&word.examplePinyin.trim(),word.id);
 }
 // Source notation preserves dictionary tone and lexical neutral syllables, rather than guessing from TTS.
 assert.equal(store.lesson('zh-found-03').vocabulary.find(w=>w.word==='绿').examplePinyin,'Zhè jiàn yīfu shì lǜsè de.');
 assert.equal(store.lesson('zh-found-24').vocabulary.find(w=>w.example.includes('多长时间')).examplePinyin,'Nǐ měi tiān xué duō cháng shíjiān?');
});
