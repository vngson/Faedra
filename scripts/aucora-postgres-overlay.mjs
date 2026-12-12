import{readFileSync,writeFileSync,cpSync,existsSync}from'node:fs';import{resolve}from'node:path';import assert from'node:assert/strict';import{generateAucora}from'./aucora-postgres-generate.mjs';
export function aucoraPostgresOverlay(trial){
 assert.equal(trial,resolve('.test-artifacts/phase5b/workspace'));generateAucora(trial);
 cpSync('infra/auth-trial/aucora/postgres/database.ts',trial+'/apps/aucora/lib/postgres-database.ts');

 const component=trial+'/apps/aucora/src/aucora.tsx';let ui=readFileSync(component,'utf8');
 if(ui.includes('export default function Aucora()')){ui=ui.replace('export default function Aucora()','export default function Aucora({backend=\'sqlite\'}:{backend?:\'sqlite\'|\'postgres\'})').replace('<small>Lưu trong SQLite local</small>',"<small>{backend==='postgres'?'Lưu trong PostgreSQL local':'Lưu trong SQLite local'}</small>").replace('Lưu trong runtime/aucora.sqlite trên máy chạy server.',"{backend==='postgres'?'Lưu trong PostgreSQL local theo hồ sơ được cấp quyền.':'Lưu trong SQLite local theo hồ sơ được cấp quyền.'}").replace('title="Dữ liệu lưu trong trình duyệt"','title="Dữ liệu lưu trên server local"');writeFileSync(component,ui);writeFileSync(trial+'/apps/aucora/app/page.tsx',"import Aucora from'../src/aucora';export default function Page(){return <Aucora backend={process.env.FAEDRA_AUCORA_BACKEND==='postgres'?'postgres':'sqlite'}/>;}\n");}
 if(existsSync(trial+'/aucora-postgres-overlay.json'))return;
 let s=readFileSync(trial+'/apps/aucora/src/backend.ts','utf8');
 s=s.replace("import { createApp }", "import{connect}from'../lib/postgres-database.ts';\nimport{Store as PostgresStore}from'../lib/postgres-store.ts';\nimport{current}from'./trial-auth.ts';\nimport { createApp }");
 s=s.replace('return new Promise(resolve=>{','let db;const usePostgres=process.env.FAEDRA_AUCORA_BACKEND===\'postgres\';\n  if(new URL(request.url).pathname.includes("/api/")&&!new URL(request.url).pathname.includes("/api/auth/")){try{const account=current(incoming);db=await connect(account?.userId??null,!["GET","HEAD"].includes(request.method),false,account?.profileId);}catch(error){return Response.json({error:error.code===\'42501\'?\'Không có quyền truy cập.\':\'Aucora database chưa sẵn sàng.\'},{status:error.code===\'42501\'?403:503});}}\n  return new Promise(resolve=>{');
 s=s.replace("resolve(new Response(request.method", "const finish=()=>resolve(new Response(request.method");
 s=s.replace('headers:responseHeaders}));}};','headers:responseHeaders}));if(db)(status>=400?db.abort():db.close()).then(finish).catch(()=>resolve(Response.json({error:\'Không thể hoàn tất PostgreSQL transaction.\'},{status:503})));else finish();}};');
 s=s.replace('void getBackend().handler(',"const app=usePostgres?createApp({seed:false,root:process.cwd(),portOverride:15173,injectedStore:db?new PostgresStore(db,process.cwd()):{}}):getBackend();\n    void app.handler(");
 writeFileSync(trial+'/apps/aucora/src/backend.ts',s);
 let server=readFileSync(trial+'/apps/aucora/server.ts','utf8');server=server.replace('getBackend().store.importLocalPacks();',"if(process.env.FAEDRA_AUCORA_BACKEND!=='postgres')await getBackend().store.importLocalPacks();");writeFileSync(trial+'/apps/aucora/server.ts',server);
 writeFileSync(trial+'/aucora-postgres-overlay.json',JSON.stringify({version:1,scope:'synthetic-local-only'}));
}
