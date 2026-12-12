import test from 'node:test';
import assert from 'node:assert/strict';
import {createTaskClient} from '../lib/solora-client.ts';
test('Home uses Solora tasks and preserves project, doing status, recurring metadata and revision',async()=>{
  const task={id:'one',name:'Việc chung',note:'Ghi chú',date:'2026-12-10',status:'doing',project:'family',owner:'Mẹ',priority:'high',recurringId:'daily',recurringDate:'2026-12-10'};
  let state={version:1 as const,revision:3,tasks:[task],projects:[{id:'family'}],recurring:[{id:'daily',name:'Việc chung',project:'family',owner:'Mẹ',priority:'high',status:'todo'}]};
  const client=createTaskClient(async(method,body)=>{
    if(method==='PUT'){const next=body as typeof state;assert.equal(next.revision,state.revision);state={...next,revision:state.revision+1};}
    return structuredClone(state);
  },()=>'2026-12-10');
  const [home]=await client.tasks();assert.equal(home.title,task.name);assert.equal(home.done,false);
  await client.save('PUT',{...home,title:'Đổi tên'},home.id);
  assert.deepEqual(state.tasks[0],{...task,name:'Đổi tên'});assert.equal(state.revision,4);
  await client.save('PUT',{...home,done:true},home.id);assert.equal(state.tasks[0].status,'done');
  await client.save('DELETE',undefined,home.id);assert.equal(state.tasks.length,0);
  await client.save('POST',{...home,done:true});assert.deepEqual(state.tasks[0],{...task,status:'done'});
  assert.equal(state.recurring[0].id,'daily');
});
test('failed or stale writes retain the last snapshot and surface an error',async()=>{
  const client=createTaskClient(async method=>{if(method==='PUT')throw Error('Xung đột');return {version:1,revision:0,tasks:[],projects:[],recurring:[]};});
  await assert.rejects(client.save('POST',{title:'Mới'}),/Đợi kết nối/);
  await client.tasks();await assert.rejects(client.save('POST',{title:'Mới'}),/Xung đột/);
  await assert.rejects(client.save('PUT',{title:'Mới'},'missing'),/không còn tồn tại/);
});

test('Faedra calendar projects future months without writing and persists completion, edits, skips and undo for one day',async()=>{
  const {createStore}=await import('../../solora/lib/store.ts');
  const store=createStore(':memory:');
  const client=createTaskClient(async(method,body)=>method==='PUT'?store.save(body):store.snapshot(),()=> '2026-12-11');
  try{
    assert.equal((await client.tasks()).length,5);assert.equal(store.snapshot().tasks.length,0);
    assert.equal(client.calendarTasks('2027-01-01','2027-01-31').length,122);assert.equal(store.snapshot().revision,0);
    const first=client.calendarTasks('2026-12-14','2026-12-14')[0];
    await client.save('PUT',{...first,done:true},first.id);
    assert.equal(store.snapshot().tasks.length,1);
    assert.equal(client.calendarTasks('2026-12-14','2026-12-14').length,5);
    assert.equal(client.calendarTasks('2026-12-14','2026-12-14').filter(t=>t.done).length,1);
    assert.equal(client.calendarTasks('2026-12-15','2026-12-15').filter(t=>t.done).length,0);
    const completed=client.calendarTasks('2026-12-14','2026-12-14').find(t=>t.done)!;
    await client.save('PUT',{...completed,note:'Chỉ ngày 12',due:'2026-12-16'},completed.id);
    assert.equal(client.calendarTasks('2026-12-14','2026-12-14').length,4);
    assert.equal(client.calendarTasks('2026-12-16','2026-12-16').length,6);
    const skipped=client.calendarTasks('2026-12-15','2026-12-15')[1];
    await client.save('DELETE',undefined,skipped.id);
    await client.tasks();assert.equal(client.calendarTasks('2026-12-15','2026-12-15').length,4);
    await client.save('POST',skipped);
    assert.equal(client.calendarTasks('2026-12-15','2026-12-15').length,5);assert.equal(store.snapshot().tasks.length,1);
    assert.deepEqual(store.snapshot().skipped,[]);
    const data=JSON.parse(JSON.stringify(store.snapshot()));assert.equal(data.tasks[0].recurringDate,'2026-12-14');
  }finally{store.close();}
});

test('two Faedra clients cannot overwrite each other when committing the same future occurrence',async()=>{
  const {createStore,ConflictError}=await import('../../solora/lib/store.ts');
  const store=createStore(':memory:');
  const request=async(method?:string,body?:unknown)=>method==='PUT'?store.save(body):store.snapshot();
  const a=createTaskClient(request,()=> '2026-12-11'),b=createTaskClient(request,()=> '2026-12-11');
  try{
    await a.tasks();await b.tasks();
    const task=a.calendarTasks('2026-12-14','2026-12-14')[0];
    await a.save('PUT',{...task,done:true},task.id);
    await assert.rejects(b.save('PUT',{...task,note:'Tab cũ'},task.id),ConflictError);
    await b.tasks();assert.equal(b.calendarTasks('2026-12-14','2026-12-14').length,5);
    assert.equal(store.snapshot().tasks.length,1);assert.equal(store.snapshot().tasks[0].status,'done');
  }finally{store.close();}
});

test('Faedra uses the same workday policy on weekends, Tet and observed holidays',async()=>{
  const {createStore}=await import('../../solora/lib/store.ts');const store=createStore(':memory:');
  const client=createTaskClient(async(method,body)=>method==='PUT'?store.save(body):store.snapshot(),()=> '2026-12-11');
  try{
    await client.tasks();
    for(const date of ['2026-12-12','2026-12-13','2027-01-01','2027-02-08','2027-05-03']){
      assert.deepEqual(client.calendarTasks(date,date).map(t=>t.title),['Nghe tiếng Anh','Học ngữ pháp']);
    }
    assert.equal(client.calendarTasks('2026-12-14','2026-12-14').length,5);
    assert.equal(store.snapshot().tasks.length,0);
  }finally{store.close();}
});
