import type{requestSession}from'@faedra/auth';
type SupabaseClient=Awaited<ReturnType<typeof requestSession>>['client'];
import{validateTask,validateApp,ValidationError}from'./store.ts';
import{validateSnapshot}from'./snapshot-validation.ts';
import type{Snapshot}from'./types.ts';
import{AccessDenied}from'@faedra/auth/ownership';
export class StoreUnavailable extends Error{}
export async function backendCheck(client:SupabaseClient,backend:'sqlite'|'postgres'){
 const{error}=await client.schema('faedra').rpc('assert_backend',{p_backend:backend});
 if(error?.code==='42501')throw new AccessDenied();if(error)throw new StoreUnavailable('Home đang chuyển backend hoặc chưa kết nối được database.');
}
export async function createPostgresStore(client:SupabaseClient,workspaceId:string){
 async function call<T>(name:string,args:Record<string,unknown>):Promise<T>{
  const{data,error}=await client.schema('faedra').rpc(name,{p_workspace:workspaceId,...args});
  if(error){if(error.code==='42501')throw new AccessDenied();if(['22023','23514','23505','23502'].includes(error.code))throw new ValidationError('Dữ liệu Home không hợp lệ.');throw new StoreUnavailable('Chưa kết nối được PostgreSQL local.');}
  return data as T;
 }
 const createdAt=new Date().toISOString();
 const defaults:Snapshot={version:1,tasks:[],apps:[{id:'perlora',name:'Perlora',description:'Thu chi, ngân sách và tài chính cá nhân.',url:'http://localhost:8080/perlora/vi/dashboard',icon:'wallet',createdAt},{id:'aucora',name:'Aucora',description:'Tiếng Anh và tiếng Trung, theo nhịp học của bạn.',url:'http://localhost:8080/aucora',icon:'book',createdAt}]};
 await call('restore_snapshot',{p_snapshot:defaults,p_initialize:true});
 return{
  snapshot:()=>call<Snapshot>('snapshot',{}),
  saveTask:(input:unknown,id?:string)=>call<string|null>('save_item',{p_kind:'tasks',p_value:validateTask(input),p_id:id??null,p_created_at:new Date().toISOString()}),
  saveApp:(input:unknown,id?:string)=>call<string|null>('save_item',{p_kind:'apps',p_value:validateApp(input),p_id:id??null,p_created_at:new Date().toISOString()}),
  remove:(kind:'tasks'|'apps',id:string)=>call<boolean>('remove_item',{p_kind:kind,p_id:id}),
  restore:(input:unknown)=>call<void>('restore_snapshot',{p_snapshot:validateSnapshot(input),p_initialize:false}),
 };
}
