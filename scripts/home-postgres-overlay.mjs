import{readFileSync,writeFileSync,cpSync,existsSync}from'node:fs';
import{resolve}from'node:path';
import{fileURLToPath}from'node:url';
import assert from'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
export function homePostgresOverlay(trial){
 assert.equal(trial,resolve(root,'.test-artifacts/phase5b/workspace'));
 for(const file of ['postgres-store.ts','snapshot-validation.ts'])cpSync(root+'infra/auth-trial/home/'+file,trial+'/apps/home/lib/'+file);
 if(existsSync(trial+'/home-postgres-overlay.json'))return;
 function edit(path,from,to){const p=trial+'/'+path,s=readFileSync(p,'utf8');assert.ok(s.includes(from),'Home PG overlay anchor changed: '+path);writeFileSync(p,s.replace(from,to));}
 edit('apps/home/lib/api.ts',"import { resolve } from 'node:path';","import { resolve } from 'node:path';\nimport{createPostgresStore,backendCheck,StoreUnavailable}from'./postgres-store.ts';");
 edit('apps/home/lib/api.ts','export async function handleApi(',`async function activeStore(client:Parameters<typeof createPostgresStore>[0],scope:string){
 const backend=process.env.FAEDRA_HOME_BACKEND??'sqlite';
 if(backend==='postgres')return createPostgresStore(client,scope);
 if(backend!=='sqlite')throw new StoreUnavailable('Backend Home không hợp lệ.');
 await backendCheck(client,'sqlite');return getStore(scope);
}
export async function handleApi(`);
 edit('apps/home/lib/api.ts','store=injected??getStore(scope);','store=injected??await activeStore(auth.client,scope);');
 const p=trial+'/apps/home/lib/api.ts';let s=readFileSync(p,'utf8');
 for(const name of ['snapshot','saveTask','saveApp','restore','remove'])s=s.replaceAll('store.'+name+'(','await store.'+name+'(');
 s=s.replace('if(error instanceof AccessDenied)',"if(error instanceof StoreUnavailable)return send(503,{error:error.message});\n    if(error instanceof AccessDenied)");writeFileSync(p,s);
 edit('apps/home/components/faedra.tsx','export default function Faedra(){',"export default function Faedra({backend='sqlite',workspaceId}:{backend?:'sqlite'|'postgres';workspaceId?:string}){");
 edit('apps/home/components/faedra.tsx','Faedra lưu công việc và liên kết ứng dụng trong SQLite. Các trình duyệt truy cập máy này dùng chung dữ liệu.',"{backend==='postgres'?'Faedra lưu công việc và liên kết ứng dụng trong PostgreSQL local, theo không gian đã được cấp quyền.':'Faedra lưu công việc và liên kết ứng dụng trong SQLite local, theo không gian đã được cấp quyền.'}");
 edit('apps/home/components/faedra.tsx','runtime/faedra.sqlite</span>',"{backend==='postgres'?'PostgreSQL local · không gian của bạn':'SQLite local · không gian của bạn'}</span>");
 edit('apps/home/components/faedra.tsx','Bản local chưa có tài khoản hoặc phân quyền gia đình. Các hồ sơ Bố, Mẹ, Bạn và Em trong giao diện là minh họa từ thiết kế.','Quyền truy cập được kiểm tra theo tài khoản và không gian. Các hồ sơ Bố, Mẹ, Bạn và Em trong giao diện vẫn là minh họa từ thiết kế.');
 edit('apps/home/components/faedra.tsx','href="/api/backup" download',"href={'/api/backup'+(workspaceId?'?workspaceId='+encodeURIComponent(workspaceId):'')} download");
 writeFileSync(trial+'/apps/home/app/page.tsx',"import Faedra from'../components/faedra';export default async function Page({searchParams}:{searchParams:Promise<{workspaceId?:string}>}){const query=await searchParams;return <Faedra backend={process.env.FAEDRA_HOME_BACKEND==='postgres'?'postgres':'sqlite'} workspaceId={query.workspaceId}/>;}\n");
 writeFileSync(trial+'/home-postgres-overlay.json',JSON.stringify({version:1,scope:'local-fixture-home-only'}));
}
