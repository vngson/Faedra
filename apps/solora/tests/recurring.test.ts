import test from 'node:test';
import assert from 'node:assert/strict';
import {expandRecurring,findOccurrence,storeOccurrence,isVietnamWorkday,workCalendarNotice} from '../public/recurring.js';
import {createStore,ValidationError} from '../lib/store.ts';

test('projections respect weekdays and holidays across months, years, leap days and DST without writing',()=>{
  const store=createStore(':memory:');try{
    const initial=store.snapshot();
    for(const [from,to,counts] of [
      ['2026-12-30','2027-01-02',[5,5,2,2]],
      ['2028-02-28','2028-03-01',[5,5,5]],
      ['2027-03-13','2027-03-15',[2,2,5]],
      ['2026-10-31','2026-11-02',[2,2,5]]
    ] as const){
      const tasks=expandRecurring(initial,from,to,'2026-01-01');
      assert.equal(tasks.length,counts.reduce((sum,n)=>sum+n,0));assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
      assert.deepEqual([...new Set(tasks.map(t=>t.date))].map(date=>tasks.filter(t=>t.date===date).length),[...counts]);
    }
    assert.equal(expandRecurring(initial,'2027-01-01','2027-01-31','2026-01-01').length,122);
    assert.deepEqual(store.snapshot(),initial);
    assert.equal(expandRecurring(initial,'2026-12-01','2026-12-10','2026-12-11').length,0);
    assert.equal(expandRecurring(initial,'2026-02-30','2026-03-05','2026-01-01').length,0);
    assert.ok(expandRecurring(initial,'9999-12-31','9999-12-31','9999-12-31').length>=2);
  }finally{store.close();}
});

test('stored completion, rescheduling and skipped dates override only their own daily occurrence',()=>{
  const store=createStore(':memory:');try{
    const initial=store.snapshot(),day='2026-12-14';
    const first=expandRecurring(initial,day,day,'2026-12-11')[0];
    const done={...storeOccurrence(first),status:'done'};
    let state=store.save({...initial,tasks:[done]});
    assert.equal(expandRecurring(state,day,day,'2026-12-11').length,5);
    assert.equal(expandRecurring(state,day,day,'2026-12-11').filter(t=>t.status==='done').length,1);
    state=store.save({...state,tasks:[{...done,date:'2026-12-15'}]});
    const tasks=expandRecurring(state,day,'2026-12-15','2026-12-11');
    assert.equal(tasks.filter(t=>t.date===day).length,4);
    assert.equal(tasks.filter(t=>t.date==='2026-12-15').length,6);
    state=store.save({...state,skipped:[{recurringId:initial.recurring[1].id,date:day}]});
    assert.equal(expandRecurring(state,day,day,'2026-12-11').filter(t=>t.date===day).length,3);
    assert.equal(expandRecurring(state,'2026-12-16','2026-12-16','2026-12-11').filter(t=>t.date==='2026-12-16').length,5);
  }finally{store.close();}
});

test('virtual identifiers never enter storage; long template IDs and legacy stored occurrences remain safe',()=>{
  const store=createStore(':memory:');try{
    const state=store.snapshot();state.recurring[0].id='x'.repeat(80);
    const task=expandRecurring(state,'2026-12-12','2026-12-12','2026-12-11')[0];
    assert.throws(()=>store.save({...state,tasks:[task]}),ValidationError);
    const stored=storeOccurrence(task);assert.ok(stored.id.length<=80);assert.equal('virtual' in stored,false);
    assert.equal(store.save({...state,tasks:[stored]}).tasks[0].recurringDate,'2026-12-12');
    const {recurringDate,...legacy}=stored;assert.equal(storeOccurrence(legacy).recurringDate,stored.date);
    assert.equal(findOccurrence(state,undefined),undefined);
    assert.equal(findOccurrence(state,'virtual:2026-02-30:'+state.recurring[0].id,'2026-01-01'),undefined);
  }finally{store.close();}
});

test('invalid exception metadata is rejected atomically',()=>{
  const store=createStore(':memory:');try{
    const state=store.snapshot();
    for(const skipped of [[{recurringId:'rec-checkin',date:'2026-02-30'}],[{recurringId:'rec-checkin',date:''}],[{recurringId:'bad:id',date:'2026-12-12'}],[{recurringId:'rec-checkin',date:'2026-12-12'},{recurringId:'rec-checkin',date:'2026-12-12'}]])assert.throws(()=>store.save({...state,skipped}),ValidationError);
    assert.deepEqual(store.snapshot(),state);
  }finally{store.close();}
});

test('only the three work templates skip weekends, including government makeup Saturdays',()=>{
  const store=createStore(':memory:');try{
    for(const date of ['2026-12-12','2026-12-13','2026-08-22','2026-01-10']){
      assert.equal(isVietnamWorkday(date),false);
      assert.deepEqual(expandRecurring(store.snapshot(),date,date,'2026-01-01').map(t=>t.recurringId),['rec-listen','rec-grammar']);
    }
    assert.equal(isVietnamWorkday('2026-12-14'),true);
    assert.equal(expandRecurring(store.snapshot(),'2026-12-14','2026-12-14','2026-01-01').length,5);
  }finally{store.close();}
});

test('Vietnam holidays, Tet and observed days omit work tasks while study remains daily',()=>{
  const store=createStore(':memory:');try{
    for(const date of ['2026-01-01','2026-01-02','2026-02-16','2026-02-20','2026-04-27','2026-08-31','2026-09-01','2026-09-02','2026-11-24','2027-01-01','2027-02-04','2027-02-05','2027-02-08','2027-02-09','2027-02-10','2027-04-16','2027-04-30','2027-05-03','2027-07-27','2027-09-02','2027-09-03','2027-11-24']){
      assert.equal(isVietnamWorkday(date),false,date);
      assert.deepEqual(expandRecurring(store.snapshot(),date,date,'2026-01-01').map(t=>t.recurringId),['rec-listen','rec-grammar'],date);
    }
    for(const date of ['2027-01-04','2027-02-03','2027-02-11','2027-04-19','2027-05-04','2027-09-06'])assert.equal(isVietnamWorkday(date),true,date);
    assert.equal(isVietnamWorkday('2027-02-30'),false);
    assert.equal(workCalendarNotice('2027-12-31'),'');
    assert.match(workCalendarNotice('2028-01-01'),/2028.*chưa cập nhật/);
  }finally{store.close();}
});

test('the new schedule never deletes or changes an explicitly stored task on a day off',()=>{
  const store=createStore(':memory:');try{
    const state=store.snapshot();
    const task={id:'saved',name:'Đã lưu trước',note:'Giữ nguyên',date:'2027-01-01',project:'work',owner:'Tôi',priority:'high',status:'done',recurringId:'rec-checkin',recurringDate:'2027-01-01'};
    const saved=store.save({...state,tasks:[task]});
    assert.deepEqual(expandRecurring(saved,'2027-01-01','2027-01-01','2026-12-11')[0],task);
    assert.equal(expandRecurring(saved,'2027-01-01','2027-01-01','2026-12-11').length,3);
    assert.deepEqual(store.snapshot().tasks,[task]);
  }finally{store.close();}
});
