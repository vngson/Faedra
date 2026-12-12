import test from 'node:test';
import assert from 'node:assert/strict';
import {profileLabel,learningLevelLabel,availableLevels,calculateStats} from '../learning.ts';

test('profile names remain distinct without deleting or merging existing IDs',()=>{
  const profiles=[{id:'a',name:'Gia đình'},{id:'b',name:'Hồ sơ cũ'},{id:'c',name:'Hồ sơ cũ'}];
  assert.equal(profileLabel(profiles[0],profiles),'Gia đình');
  assert.equal(profileLabel(profiles[1],profiles),'Hồ sơ cũ (1)');
  assert.equal(profileLabel(profiles[2],profiles),'Hồ sơ cũ (2)');
  assert.equal(profiles.length,3);
});
test('learner-facing names explain internal level names and keep user names intact',()=>{
  assert.equal(learningLevelLabel({id:'pre-a1'}),'Mới bắt đầu (Pre-A1)');
  assert.equal(learningLevelLabel({id:'pinyin-foundation'}),'Học phát âm tiếng Trung (Pinyin)');
  assert.equal(learningLevelLabel({id:'unknown',label:'Tên có sẵn'}),'Tên có sẵn');
  const old={id:'a',name:'Hồ sơ từ Aucora cũ'};
  assert.equal(profileLabel(old,[old]),'Tiến độ đã lưu');
  assert.equal(old.name,'Hồ sơ từ Aucora cũ');
});
test('imported learners have meaningful distinct names instead of numbered copies',()=>{
  const profiles=[
    {id:'a',name:'Hồ sơ từ Aucora cũ',preferences:{language:'en',level:'legacy-foundation'}},
    {id:'b',name:'Kiểm thử giáo trình',preferences:{language:'en',level:'a1'}},
    {id:'c',name:'Hồ sơ từ Aucora cũ',preferences:{language:'en',level:'a2'}}
  ];
  assert.deepEqual(profiles.map(p=>profileLabel(p,profiles)),['Ôn tiếng Anh cơ bản','Học thử giáo trình','Tiếng Anh A2']);
  assert.equal(profiles[0].name,'Hồ sơ từ Aucora cũ');
});
test('level picker offers only populated levels of the selected language',()=>{
  const catalog={levels:[{id:'pre-a1',language:'en'},{id:'a2',language:'en'},{id:'pinyin',language:'zh'}],counts:[{level:'pre-a1',language:'en',count:8},{level:'a2',language:'en',count:0},{level:'pinyin',language:'zh',count:4}]};
  assert.deepEqual(availableLevels(catalog,'en').map(l=>l.id),['pre-a1']);
  assert.deepEqual(availableLevels(catalog,'zh').map(l=>l.id),['pinyin']);
  assert.deepEqual(availableLevels({...catalog,counts:[]},'en'),[]);
});
test('weekly days use Monday through today and do not replace lifetime statistics',()=>{
  const rows=['2026-11-22','2026-11-23','2026-11-23','2026-11-28','2026-11-29'].map(date=>({language:'en',date,correct:true}));
  rows.push({language:'zh',date:'2026-11-24',correct:true});
  const stats=calculateStats(rows,'en',new Date(2026,10,28));
  assert.equal(stats.weekDays,2);assert.equal(stats.days,4);assert.equal(stats.today,1);
  assert.equal(calculateStats(rows,'en',new Date(2026,10,23)).weekDays,1);
});
