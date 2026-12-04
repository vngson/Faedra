import{readFileSync,writeFileSync,cpSync,existsSync}from'node:fs';import{resolve}from'node:path';import assert from'node:assert/strict';import{generateLexora}from'./lexora-postgres-generate.mjs';
export function lexoraPostgresOverlay(trial){
 assert.equal(trial,resolve('.test-artifacts/phase5b/workspace'));generateLexora(trial);
 cpSync('infra/auth-trial/lexora/postgres/database.ts',trial+'/apps/lexora/lib/postgres-database.ts');

 const component=trial+'/apps/lexora/src/lexora.tsx';let ui=readFileSync(component,'utf8');
 if(ui.includes('export default function Lexora()')){ui=ui.replace('export default function Lexora()','export default function Lexora({backend=\'sqlite\'}:{backend?:\'sqlite\'|\'postgres\'})').replace('<small>Lưu trong SQLite local</small>',"<small>{backend==='postgres'?'Lưu trong PostgreSQL local':'Lưu trong SQLite local'}</small>").replace('Lưu trong runtime/lexora.sqlite trên máy chạy server.',"{backend==='postgres'?'Lưu trong PostgreSQL local theo hồ sơ được cấp quyền.':'Lưu trong SQLite local theo hồ sơ được cấp quyền.'}").replace('title="Dữ liệu lưu trong trình duyệt"','title="Dữ liệu lưu trên server local"');writeFileSync(component,ui);writeFileSync(trial+'/apps/lexora/app/page.tsx',"import Lexora from'../src/lexora';export default function Page(){return <Lexora backend={process.env.FAEDRA_LEXORA_BACKEND==='postgres'?'postgres':'sqlite'}/>;}\n");}
 if(existsSync(trial+'/lexora-postgres-overlay.json'))return;
 let s=readFileSync(trial+'/apps/lexora/src/backend.ts','utf8');
 s=s.replace("import { createApp }", "import{connect}from'../lib/postgres-database.ts';\nimport{Store as PostgresStore}from'../lib/postgres-store.ts';\nimport{current}from'./trial-auth.ts';\nimport { createApp }");
 s=s.replace('return new Promise(resolve=>{','let db;const usePostgres=process.env.FAEDRA_LEXORA_BACKEND===\'postgres\';\n  if(new URL(request.url).pathname.includes("/api/")&&!new URL(request.url).pathname.includes("/api/auth/")){try{const account=current(incoming);db=await connect(account?.userId??null,!["GET","HEAD"].includes(request.method),false,account?.profileId);}catch(error){return Response.json({error:error.code===\'42501\'?\'Không có quyền truy cập.\':\'Lexora database chưa sẵn sàng.\'},{status:error.code===\'42501\'?403:503});}}\n  return new Promise(resolve=>{');
 s=s.replace("resolve(new Response(request.method", "const finish=()=>resolve(new Response(request.method");
 s=s.replace('headers:responseHeaders}));}};','headers:responseHeaders}));if(db)(status>=400?db.abort():db.close()).then(finish).catch(()=>resolve(Response.json({error:\'Không thể hoàn tất PostgreSQL transaction.\'},{status:503})));else finish();}};');
 s=s.replace('void getBackend().handler(',"const app=usePostgres?createApp({seed:false,root:process.cwd(),portOverride:15173,injectedStore:db?new PostgresStore(db,process.cwd()):{}}):getBackend();\n    void app.handler(");
 writeFileSync(trial+'/apps/lexora/src/backend.ts',s);
 let server=readFileSync(trial+'/apps/lexora/server.ts','utf8');server=server.replace('getBackend().store.importLocalPacks();',"if(process.env.FAEDRA_LEXORA_BACKEND!=='postgres')await getBackend().store.importLocalPacks();");writeFileSync(trial+'/apps/lexora/server.ts',server);
 writeFileSync(trial+'/lexora-postgres-overlay.json',JSON.stringify({version:1,scope:'synthetic-local-only'}));
}
