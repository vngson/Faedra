import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {expandRecurring,findOccurrence,storeOccurrence} from '../public/recurring.js';
import {createStore} from '../lib/store.ts';

const source=readFileSync(new URL('../public/solora-calendar.js',import.meta.url),'utf8');
// Exercise the shipped functions and form handlers without a second copy of their logic.
function client(baseUrl=''){
  const store=createStore(':memory:');
  const elements=new Map<string,any>();
  const get=(id:string)=>{
    if(!elements.has(id))elements.set(id,{value:'',hidden:true,changes:0,focus(){},showModal(){},close(){},dispatchEvent(){this.changes++;this.label=this.value;},setAttribute(){},querySelectorAll(){return ['taskProject','taskOwner','taskPriority','taskStatus'].map(get);}});
    return elements.get(id);
  };
  const context=createContext({data:{...store.snapshot(),space:'all'},persisted:null,baseUrl,today:'2026-12-11',now:new Date(2026,11,11),page:'today',view:'list',filter:'all',owner:'all',selected:'2026-12-11',month:new Date(2026,11,1),editId:null,
    navItems:[['today'],['inbox'],['upcoming'],['overdue'],['done']],
    $:get,Event,URLSearchParams,structuredClone,expandRecurring,findOccurrence,storeOccurrence,workspaceRoot:{inert:false},setTimeout(){},clearTimeout(){},
    request:async(_method:string,value:unknown)=>store.save(value),render(){},showToast(){},esc:(v:string)=>v,
    window:{scrollTo(){}},history:{pushState(_state:unknown,_title:string,url:string){const u=new URL(url,'http://localhost:6273');Object.assign(context.location,{pathname:u.pathname,search:u.search,hash:u.hash});}},
    location:{pathname:baseUrl||'/',search:'',hash:''}});
  context.persisted=structuredClone(context.data);
  for(const name of ['key','offset','dateObj','uid','save','materializeRecurring','base','assignedTasks','calendarTasks','calendarDays','renderBigCal','toggle','count','visibleTasks','nav','taskDefaults','openTask','restoreRoute']){
    const match=source.match(new RegExp('^  (?:async )?function '+name+'\\([^]*?^  }','m'));
    assert.ok(match,`Missing client function ${name}`);runInContext(match[0],context);
  }
  for(const form of ['taskForm','quickForm']){
    const start=source.indexOf(`  $('${form}').addEventListener('submit', `);
    assert.ok(start>=0);const end=source.indexOf('\n  });',start);
    runInContext(`${form}Submit = ${source.slice(start,end).split("'submit', ")[1]}\n};`,context);
  }
  return {store,get,context,run:(code:string)=>runInContext(code,context),json:(code:string)=>JSON.parse(runInContext(`JSON.stringify(${code})`,context)),submit:(form:string)=>runInContext(`${form}Submit({preventDefault(){}})`,context)};
}

test('editing a projected occurrence persists only that day without duplicates',async()=>{
  const c=client();try{
    const task=c.json('base()[0]');assert.equal(c.store.snapshot().tasks.length,0);
    c.run(`openTask(${JSON.stringify(task.id)})`);c.get('taskNote').value='Đã sửa ghi chú';
    await c.submit('taskForm');assert.equal(c.store.snapshot().tasks[0].recurringId,task.recurringId);
    c.context.data={...c.store.snapshot(),space:'all'};
    assert.equal(c.run('base().length'),5);assert.equal(c.store.snapshot().tasks.length,1);
    assert.equal(c.store.snapshot().tasks[0].note,'Đã sửa ghi chú');
  }finally{c.store.close();}
});

test('reopening task forms synchronizes selects and keeps intentional empty fields',()=>{
  const c=client();try{
    c.context.data.tasks=[{id:'mother',name:'Mẹ',note:'',project:'',owner:'Mẹ',date:'',priority:'high',status:'doing'}];
    c.run("openTask('mother')");assert.equal(c.get('taskOwner').label,'Mẹ');assert.equal(c.get('taskPriority').label,'high');
    c.run('openTask()');assert.equal(c.get('taskOwner').value,'Tôi');assert.equal(c.get('taskOwner').label,'Tôi');assert.equal(c.get('taskPriority').label,'none');
    c.context.page='p:family';c.run("openTask('mother')");assert.equal(c.get('taskProject').value,'');assert.equal(c.get('taskDate').value,'');
  }finally{c.store.close();}
});

test('full form and quick add share dates, project, assignee and status defaults',async()=>{
  const c=client();try{
    for(const [page,filter,date,status,project] of [
      ['upcoming','all','2026-12-12','todo',''],['overdue','all','2026-12-10','todo',''],
      ['done','all','2026-12-11','done',''],['date','doing','2026-12-20','doing',''],['p:family','todo','2026-12-11','todo','']
    ]){
      Object.assign(c.context,{page,filter,owner:'Mẹ',selected:'2026-12-20'});
      c.run('openTask()');assert.equal(c.get('taskDate').value,date);assert.equal(c.get('taskStatus').value,status);assert.equal(c.get('taskOwner').value,'Mẹ');
      c.get('quickInput').value='Thử thêm';await c.submit('quickForm');
      const saved=c.store.snapshot().tasks.at(-1)!;assert.equal(saved.date,date);assert.equal(saved.status,status);assert.equal(saved.owner,'Mẹ');assert.equal(saved.project,page==='p:family'?'family':project);
    }
  }finally{c.store.close();}
});

test('a stale quick add retains its text, rolls back unsaved data and leaves the latest revision intact',async()=>{
  const c=client();try{
    c.store.save({...c.store.snapshot(),tasks:[{id:'latest',name:'Tab khác',note:'',date:'',project:'',owner:'Tôi',priority:'none',status:'todo'}]});
    c.get('quickInput').value='Nội dung chưa lưu';await c.submit('quickForm');
    assert.equal(c.get('quickInput').value,'Nội dung chưa lưu');assert.equal(c.context.data.tasks.length,0);
    assert.match(c.get('connection').textContent,/thiết bị khác/);assert.equal(c.context.workspaceRoot.inert,false);assert.equal(c.store.snapshot().tasks[0].id,'latest');
    c.context.data={...c.store.snapshot(),space:'all'};await c.submit('quickForm');assert.equal(c.get('quickInput').value,'');assert.equal(c.store.snapshot().tasks.length,2);
  }finally{c.store.close();}
});

test('calendar URLs restore dates on standalone and Faedra, rejecting malformed dates safely',()=>{
  for(const prefix of ['','/solora']){
    const c=client(prefix);try{
      c.context.selected='2027-01-03';c.run("nav('date')");assert.equal(c.context.location.search,'?date=2027-01-03');
      c.context.page='today';c.context.selected='2026-12-11';c.run('restoreRoute()');assert.equal(c.context.page,'date');assert.equal(c.context.selected,'2027-01-03');assert.equal(c.context.month.getMonth(),0);
      for(const date of ['2026-02-30','garbage','2026-1-1','2026-12-11<script>']){c.context.location.search='?date='+date;c.run('restoreRoute()');assert.equal(c.context.page,'today');}
      c.context.location.search='';c.context.location.pathname=prefix+'/projects/family';c.run('restoreRoute()');assert.equal(c.context.page,'p:family');
      c.context.location.pathname=prefix+'/%E0%A4%A';assert.doesNotThrow(()=>c.run('restoreRoute()'));assert.equal(c.context.page,'today');
    }finally{c.store.close();}
  }
});

test('counts and task lists use the same assignee, preserved across navigation and history',()=>{
  const c=client();try{
    c.context.data.tasks=['Tôi','Mẹ','Bố'].map((owner,i)=>({id:String(i),name:owner,owner,date:'2026-12-12',status:'todo',project:'family'}));
    for(const owner of ['all','Tôi','Mẹ','Bố']){
      c.context.owner=owner;c.run("nav('upcoming')");assert.equal(c.run("count('upcoming')"),c.run('visibleTasks().length'));
      assert.equal(c.run("count('family')"),owner==='all'?3:1);c.run('restoreRoute()');assert.equal(c.context.owner,owner);
    }
    c.context.data.space='mine';c.context.owner='all';assert.equal(c.run("count('upcoming')"),1);
  }finally{c.store.close();}
});

test('month calendar ignores Today scope and shows study tasks on weekends and work tasks on working days',()=>{
  const c=client();try{
    c.run('renderBigCal()');assert.match(c.get('tasks').innerHTML,/2026-12-12, 2 việc/);
    assert.match(c.get('tasks').innerHTML,/\+2 việc/);
    c.context.month=new Date(2027,0,1);c.run('renderBigCal()');assert.match(c.get('tasks').innerHTML,/2027-01-31, 2 việc/);
    c.context.owner='Mẹ';c.run('renderBigCal()');assert.match(c.get('tasks').innerHTML,/2027-01-31, 0 việc/);
    c.context.owner='all';c.context.page='p:learn';c.run('renderBigCal()');assert.match(c.get('tasks').innerHTML,/2027-01-29, 3 việc/);assert.match(c.get('tasks').innerHTML,/2027-01-31, 2 việc/);
    assert.equal(c.store.snapshot().tasks.length,0);
  }finally{c.store.close();}
});

test('toggling a future projected task persists that date only and reopening does not duplicate it',async()=>{
  const c=client();try{
    const task=c.json("calendarTasks('2026-12-14','2026-12-14')[0]");
    await c.run(`toggle(${JSON.stringify(task.id)})`);
    assert.equal(c.store.snapshot().tasks.length,1);assert.equal(c.store.snapshot().tasks[0].status,'done');
    assert.equal(c.run("calendarTasks('2026-12-14','2026-12-14').length"),5);
    assert.equal(c.run("calendarTasks('2026-12-15','2026-12-15').filter(t=>t.status==='done').length"),0);
    const saved=c.store.snapshot().tasks[0];c.run(`openTask(${JSON.stringify(saved.id)})`);c.get('taskDate').value='2026-12-16';await c.submit('taskForm');
    assert.equal(c.run("calendarTasks('2026-12-14','2026-12-14').filter(t=>t.date==='2026-12-14').length"),4);
  }finally{c.store.close();}
});


test('opening Solora records today once and keeps unfinished history when the day advances',async()=>{
  const c=client();try{
    await c.run('materializeRecurring()');assert.equal(c.store.snapshot().tasks.length,5);
    await c.run('materializeRecurring()');assert.equal(c.store.snapshot().tasks.length,5);
    c.context.today='2026-12-12';c.context.now=new Date(2026,11,12);
    await c.run('materializeRecurring()');assert.equal(c.store.snapshot().tasks.length,7);
    assert.equal(c.run("count('overdue')"),5);
    assert.equal(c.run("calendarTasks('2026-12-13','2026-12-13').length"),2);
    assert.equal(c.store.snapshot().tasks.length,7);
  }finally{c.store.close();}
});

test('daily materialization does not set work tasks on a holiday or weekend',async()=>{
  const c=client();try{
    c.context.today='2027-01-01';c.context.now=new Date(2027,0,1);
    await c.run('materializeRecurring()');
    assert.deepEqual(c.store.snapshot().tasks.map(t=>t.recurringId),['rec-listen','rec-grammar']);
    c.context.today='2027-01-02';c.context.now=new Date(2027,0,2);
    await c.run('materializeRecurring()');assert.equal(c.store.snapshot().tasks.length,4);
    c.context.today='2027-01-04';c.context.now=new Date(2027,0,4);
    await c.run('materializeRecurring()');assert.equal(c.store.snapshot().tasks.length,9);
  }finally{c.store.close();}
});
