import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStore,ValidationError,ConflictError} from '../lib/store.ts';
const task={id:'one',name:'Việc thật',note:'Ghi chú',project:'family',owner:'Tôi',date:'2026-12-08',priority:'high',status:'todo'};
test('tasks, projects, status updates and deletion persist; stale clients cannot overwrite a newer revision',()=>{
  const directory=mkdtempSync(join(tmpdir(),'solora-')),path=join(directory,'solora.sqlite');
  let store=createStore(path);
  try{
    const initial=store.snapshot();assert.deepEqual(initial.tasks,[]);
    assert.equal(initial.recurring.length,5);
    assert.deepEqual(initial.recurring.map(r=>r.name),['Checkin','Nghe tiếng Anh','Học ngữ pháp','Báo cáo công việc','Checkout']);
    assert.deepEqual(initial.recurring.map(r=>r.project),['learn','learn','learn','work','work']);
    const added=store.save({...initial,tasks:[task]});assert.equal(added.revision,1);
    assert.throws(()=>store.save({...initial,tasks:[]}),ConflictError);
    const completed=store.save({...added,tasks:[{...task,status:'done'}]});
    store.close();store=createStore(path);assert.equal(store.snapshot().tasks[0].status,'done');
    const deleted=store.save({...completed,tasks:[]});assert.deepEqual(deleted.tasks,[]);
    const restored=store.save({...deleted,tasks:[task]});assert.equal(restored.tasks[0].name,task.name);
    assert.equal(restored.recurring.length,5);
    const withRecurringTask=store.save({...restored,tasks:[{...task,recurringId:'rec-checkin'}]});
    assert.equal(withRecurringTask.tasks[0].recurringId,'rec-checkin');
  }finally{store.close();rmSync(directory,{recursive:true,force:true});}
});
test('invalid snapshots leave the previous data and revision untouched',()=>{
  const store=createStore(':memory:');
  try{
    const initial=store.snapshot(),valid={...initial,tasks:[task]};
    for(const change of [{name:''},{name:'x'.repeat(161)},{note:'x'.repeat(4001)},{date:'2026-02-30'},{project:'missing'},{id:'<script>'},{priority:'urgent'},{owner:'admin'},{status:'invalid'}])assert.throws(()=>store.save({...valid,tasks:[{...task,...change}]}),ValidationError);
    for(const input of [null,{}, {...valid,revision:-1},{...valid,revision:'0'},{...valid,tasks:[task,task]},{...valid,projects:[...initial.projects,initial.projects[0]]},{...valid,projects:[{id:'bad',name:'Bad',color:'red'}]}])assert.throws(()=>store.save(input),ValidationError);
    assert.deepEqual(store.snapshot(),initial);
  }finally{store.close();}
});
test('Home migration is atomic, persists once and never resurrects deleted tasks',()=>{
  const directory=mkdtempSync(join(tmpdir(),'solora-home-')),path=join(directory,'state.sqlite');
  let store=createStore(path);
  const legacy=[{id:'old',title:'Việc cũ',note:'Ghi chú cũ',due:'2026-12-10',done:true}];
  try{
    store.save({...store.snapshot(),tasks:[task]});
    assert.throws(()=>store.importHomeTasks([...legacy,{...legacy[0],id:'bad',due:'invalid'}]),ValidationError);
    assert.equal(store.homeImported(),false);assert.equal(store.snapshot().tasks.length,1);
    store.importHomeTasks(legacy);
    const snapshot=store.snapshot();assert.equal(snapshot.tasks.length,2);
    assert.deepEqual(snapshot.tasks[1],{id:'home-old',name:'Việc cũ',note:'Ghi chú cũ',date:'2026-12-10',project:'',owner:'Tôi',priority:'none',status:'done'});
    store.save({...snapshot,tasks:[task]});store.close();store=createStore(path);
    store.importHomeTasks(legacy);assert.deepEqual(store.snapshot().tasks,[task]);assert.equal(store.homeImported(),true);
  }finally{store.close();rmSync(directory,{recursive:true,force:true});}
});
