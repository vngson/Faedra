import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStore,ValidationError,ConflictError} from '../lib/store.ts';
const task={id:'one',name:'Việc thật',note:'Ghi chú',project:'family',owner:'Tôi',date:'2026-12-08',priority:'high',status:'todo'};
test('tasks, projects, status updates and deletion persist; stale clients cannot overwrite a newer revision',()=>{
  const directory=mkdtempSync(join(tmpdir(),'nodora-')),path=join(directory,'nodora.sqlite');
  let store=createStore(path);
  try{
    const initial=store.snapshot();assert.deepEqual(initial.tasks,[]);
    const added=store.save({...initial,tasks:[task]});assert.equal(added.revision,1);
    assert.throws(()=>store.save({...initial,tasks:[]}),ConflictError);
    const completed=store.save({...added,tasks:[{...task,status:'done'}]});
    store.close();store=createStore(path);assert.equal(store.snapshot().tasks[0].status,'done');
    const deleted=store.save({...completed,tasks:[]});assert.deepEqual(deleted.tasks,[]);
    assert.equal(store.save({...deleted,tasks:[task]}).tasks[0].name,task.name);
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
