import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

export class ValidationError extends Error{}
export class ConflictError extends Error{}
const fail=():never=>{throw new ValidationError('Dữ liệu công việc hoặc dự án không hợp lệ.');};
const object=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:fail();
const text=(v:unknown,max:number,required=true):string=>typeof v==='string'&&v.length<=max&&(!required||v.trim().length>0)?v.trim():fail();
const choice=<T extends string>(v:unknown,values:T[]):T=>values.includes(v as T)?v as T:fail();
const id=(v:unknown):string=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)?v:fail();
function date(v:unknown){
  if(v==='')return '';
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)return fail();
  return v;
}
const DEFAULT_RECURRING=[
  {id:'rec-checkin',name:'Checkin',project:'learn',owner:'Tôi' as const,priority:'none' as const,status:'todo' as const},
  {id:'rec-listen',name:'Nghe tiếng Anh',project:'learn',owner:'Tôi' as const,priority:'none' as const,status:'todo' as const},
  {id:'rec-grammar',name:'Học ngữ pháp',project:'learn',owner:'Tôi' as const,priority:'none' as const,status:'todo' as const},
  {id:'rec-report',name:'Báo cáo công việc',project:'work',owner:'Tôi' as const,priority:'none' as const,status:'todo' as const},
  {id:'rec-checkout',name:'Checkout',project:'work',owner:'Tôi' as const,priority:'none' as const,status:'todo' as const},
];
export function validateSnapshot(value:unknown){
  const input=object(value);
  if(input.version!==1||!Number.isSafeInteger(input.revision)||Number(input.revision)<0||!Array.isArray(input.projects)||input.projects.length>200||!Array.isArray(input.tasks)||input.tasks.length>5000)return fail();
  const projects=input.projects.map(v=>{const p=object(v),color=text(p.color,7);if(!/^#[a-f\d]{6}$/i.test(color))return fail();return {id:id(p.id),name:text(p.name,45),color};});
  const projectIds=new Set(projects.map(p=>p.id));if(projectIds.size!==projects.length)return fail();
  const tasks=input.tasks.map(v=>{
    const t=object(v),project=t.project===''?'':id(t.project);if(project&&!projectIds.has(project))return fail();
    const recurringId=t.recurringId===undefined||t.recurringId===''?'':id(t.recurringId);
    const recurringDate=t.recurringDate===undefined?'':date(t.recurringDate);
    if(recurringDate&&!recurringId)return fail();
    return {id:id(t.id),name:text(t.name,160),note:text(t.note,4000,false),project,owner:choice(t.owner,['Tôi','Mẹ','Bố']),date:date(t.date),priority:choice(t.priority,['none','high','medium','low']),status:choice(t.status,['todo','doing','done']),...(recurringId?{recurringId}:{}),...(recurringDate?{recurringDate}:{})};
  });
  if(new Set(tasks.map(t=>t.id)).size!==tasks.length)return fail();
  const rawRecurring=input.recurring===undefined?[]:input.recurring;
  if(!Array.isArray(rawRecurring)||rawRecurring.length>100)return fail();
  const recurring=rawRecurring.map(v=>{
    const r=object(v),project=r.project===''?'':id(r.project);if(project&&!projectIds.has(project))return fail();
    return {id:id(r.id),name:text(r.name,160),project,owner:choice(r.owner,['Tôi','Mẹ','Bố']),priority:choice(r.priority,['none','high','medium','low']),status:choice(r.status,['todo','doing','done'])};
  });
  if(new Set(recurring.map(r=>r.id)).size!==recurring.length)return fail();
  const rawSkipped=input.skipped===undefined?[]:input.skipped;
  if(!Array.isArray(rawSkipped)||rawSkipped.length>5000)return fail();
  const skipped=rawSkipped.map(v=>{const r=object(v),day=date(r.date);if(!day)return fail();return {recurringId:id(r.recurringId),date:day};});
  if(new Set(skipped.map(r=>r.recurringId+':'+r.date)).size!==skipped.length)return fail();
  return {version:1 as const,revision:Number(input.revision),projects,tasks,recurring,skipped};
}
export function createStore(path:string){
  if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
  const db=new DatabaseSync(path);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, data TEXT NOT NULL);');
  const initial={version:1,projects:[{id:'personal',name:'Cá nhân',color:'#a32c24'},{id:'family',name:'Gia đình',color:'#bd934a'},{id:'work',name:'Công việc',color:'#527962'},{id:'learn',name:'Học tập',color:'#84718e'}],tasks:[],recurring:DEFAULT_RECURRING};
  db.prepare('INSERT OR IGNORE INTO state VALUES (1,0,?)').run(JSON.stringify(initial));
  const homeImported=()=>!!db.prepare("SELECT key FROM meta WHERE key='home-import'").get();
  return {
    homeImported,
    importHomeTasks(value:unknown){
      if(homeImported())return;
      if(!Array.isArray(value)||value.length>5000)return fail();
      const tasks=value.map(v=>{const t=object(v);if(typeof t.done!=='boolean')return fail();return {id:'home-'+id(t.id),name:text(t.title,160),note:text(t.note,4000,false),date:date(t.due),project:'',owner:'Tôi',priority:'none',status:t.done?'done':'todo'};});
      db.exec('BEGIN IMMEDIATE');
      try{
        if(!homeImported()){
          const row=db.prepare('SELECT revision,data FROM state WHERE id=1').get()!;
          const current=JSON.parse(row.data as string),revision=Number(row.revision);
          if(tasks.some(t=>current.tasks.some((existing:{id:string})=>existing.id===t.id)))return fail();
          const merged=validateSnapshot({...current,revision:revision+1,tasks:[...current.tasks,...tasks]});
          db.prepare('UPDATE state SET revision=?,data=? WHERE id=1').run(merged.revision,JSON.stringify(merged));
          db.prepare("INSERT INTO meta VALUES ('home-import')").run();
        }
        db.exec('COMMIT');
      }catch(error){db.exec('ROLLBACK');throw error;}
    },
    snapshot(){const row=db.prepare('SELECT revision,data FROM state WHERE id=1').get()!;const parsed=JSON.parse(row.data as string) as ReturnType<typeof validateSnapshot>;return {...parsed,revision:Number(row.revision),recurring:parsed.recurring??DEFAULT_RECURRING,skipped:parsed.skipped??[]};},
    save(value:unknown){
      const input=validateSnapshot(value),revision=input.revision+1;
      const result=db.prepare('UPDATE state SET revision=?, data=? WHERE id=1 AND revision=?').run(revision,JSON.stringify({...input,revision}),input.revision);
      if(!result.changes)throw new ConflictError('Công việc đã thay đổi trên thiết bị khác.');
      return {...input,revision};
    },
    close(){db.close();},
  };
}
