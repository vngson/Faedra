import type {Task} from './types.ts';
import {expandRecurring,findOccurrence,localDate,storeOccurrence,type RecurringState,type RecurringTask} from '../../solora/public/recurring.js';
type State=RecurringState&{version:1;revision:number;projects:unknown[]};
const homeTask=(t:RecurringTask):Task=>({id:t.id,title:t.name,note:t.note,due:t.date,done:t.status==='done',createdAt:''});
export function createTaskClient(request:(method?:string,body?:unknown)=>Promise<State>,today=()=>localDate()){
  let snapshot:State|undefined,deleted:RecurringTask|undefined;
  return {
    async tasks():Promise<Task[]>{
      snapshot=await request();
      return expandRecurring(snapshot,today(),today(),today()).map(homeTask);
    },
    calendarTasks(from:string,to:string):Task[]{
      if(!snapshot)return [];
      return expandRecurring(snapshot,from,to,today()).filter(t=>t.date>=from&&t.date<=to).map(homeTask);
    },
    async save(method:string,value?:Partial<Task>,id?:string){
      if(!snapshot)throw Error('Đợi kết nối Solora rồi thử lại.');
      const existing=id?findOccurrence(snapshot,id,today()):undefined;
      if(id&&!existing)throw Error('Công việc này không còn tồn tại.');
      const restored=method==='POST'&&value?.id===deleted?.id?deleted:undefined;
      const source=existing||restored;
      const occurrence=source?.recurringId?{recurringId:source.recurringId,date:source.recurringDate||source.date}:undefined;
      let skipped=snapshot.skipped||[];
      if(occurrence&&(method==='DELETE'||restored)){
        skipped=skipped.filter(s=>s.recurringId!==occurrence.recurringId||s.date!==occurrence.date);
        if(method==='DELETE')skipped=[...skipped,occurrence];
      }
      const stored=source?storeOccurrence(source):undefined;
      const taskId=stored?.id||crypto.randomUUID();
      const task={...stored,id:taskId,name:value?.title??source?.name??'',note:value?.note??source?.note??'',date:value?.due??source?.date??'',status:value?.done?'done':source?.status==='doing'?'doing':'todo',project:source?.project||'',owner:source?.owner||'Tôi',priority:source?.priority||'none'};
      const tasks=method==='DELETE'?snapshot.tasks.filter(t=>t.id!==id):restored?.virtual?snapshot.tasks:existing&&!existing.virtual?snapshot.tasks.map(t=>t.id===id?task:t):[...snapshot.tasks,task];
      snapshot=await request('PUT',{...snapshot,tasks,skipped});
      if(method==='DELETE')deleted=existing;else if(restored)deleted=undefined;
      return {id:taskId};
    }
  };
}
