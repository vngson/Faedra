import{validateTask,validateApp,ValidationError}from'./store.ts';
import type{Snapshot}from'./types.ts';
export function validateSnapshot(value:unknown):Snapshot{
 const input=value as {version?:unknown;tasks?:unknown;apps?:unknown};
 const fail=(message:string):never=>{throw new ValidationError(message);};
 if(!input||input.version!==1||!Array.isArray(input.tasks)||!Array.isArray(input.apps)||input.tasks.length>10000||input.apps.length>500)fail('Tệp sao lưu Faedra phiên bản 1 không hợp lệ.');
 const parse=<T>(rows:unknown[],validate:(row:unknown)=>T)=>{
  const seen=new Set<string>();return rows.map(value=>{
   const row=value as Record<string,unknown>|null;
   if(typeof row?.id!=='string'||row.id.length>80||!row.id.trim())fail('Mã mục không hợp lệ (tối đa 80 ký tự).');
   const id=(row!.id as string).trim();if(!/^[a-zA-Z0-9-]+$/.test(id))fail('Mã mục không hợp lệ.');
   if(seen.has(id))fail('Mã mục bị trùng.');seen.add(id);
   if(typeof row?.createdAt!=='string'||!Number.isFinite(Date.parse(row.createdAt)))fail('Ngày tạo không hợp lệ.');
   return{...validate(row),id,createdAt:new Date(row!.createdAt as string).toISOString()};
  });
 };
 return{version:1,tasks:parse(input.tasks as unknown[],validateTask),apps:parse(input.apps as unknown[],validateApp)};
}
