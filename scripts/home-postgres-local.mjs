import{readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,readdirSync,renameSync,openSync,closeSync,realpathSync,chmodSync}from'node:fs';
import{resolve,basename}from'node:path';
import{fileURLToPath}from'node:url';
import{spawn,spawnSync}from'node:child_process';
import{createServer}from'node:net';
import{randomUUID,createHash}from'node:crypto';
import{DatabaseSync}from'node:sqlite';
import assert from'node:assert/strict';
import{sql,compose}from'./supabase-local.mjs';
import{ensureLocal,trial}from'./ownership-local.mjs';
import{homePostgresOverlay}from'./home-postgres-overlay.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),out=resolve(root,'.test-artifacts/phase5d'),stateFile=resolve(root,'.test-artifacts/phase5b/processes.json'),envFile=trial+'/trial-env.json';
const q=value=>"'"+String(value).replaceAll("'","''")+"'";
const uuid=value=>{assert.match(value,/^[a-f0-9-]{36}$/);return value;};
const hash=value=>createHash('sha256').update(value).digest('hex');
export function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
export const snapshotHash=value=>hash(JSON.stringify(canonical(value)));
function config(){const env=JSON.parse(readFileSync(envFile));assert.equal(env.FAEDRA_AUTH_TRIAL,'1');assert.equal(env.FAEDRA_OWNERSHIP_TRIAL,'1');assert.equal(env.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:55431');assert.equal(env.FAEDRA_TRIAL_DATA_ROOT,trial+'/data');return env;}
function rows(){return JSON.parse(readFileSync(stateFile));}
function alive(row){try{const fields=readFileSync(`/proc/${row.pid}/stat`,'utf8').split(') ')[1].split(' ');return fields[0]!=='Z'&&fields[19]===row.token&&realpathSync(`/proc/${row.pid}/cwd`)===row.cwd;}catch{return false;}}
export async function stopHome(){const all=rows(),row=all.find(r=>r.name==='home');assert.equal(row.cwd,trial+'/apps/home');assert.equal(row.port,14173);if(alive(row))process.kill(row.pid,'SIGTERM');for(let i=0;i<60&&alive(row);i++)await new Promise(done=>setTimeout(done,100));assert.ok(!alive(row),'Home trial is still stopping');}
function backend(){if(sql("select to_regclass('faedra.backend_state') is not null;")!=='t')return{backend:'sqlite',frozen:false};return JSON.parse(sql('select row_to_json(s) from faedra.backend_state s;'));}
function persistBackend(value){const env=config();env.FAEDRA_HOME_BACKEND=value;writeFileSync(envFile+'.new',JSON.stringify(env,null,2),{mode:0o600});renameSync(envFile+'.new',envFile);}
export async function startHome(){
 ensureLocal();const state=backend(),env=config();assert.equal(state.frozen,false,'Home is frozen');assert.equal(env.FAEDRA_HOME_BACKEND??'sqlite',state.backend,'Home process config disagrees with authoritative backend');
 const all=rows(),existing=all.find(r=>r.name==='home');assert.equal(existing.cwd,trial+'/apps/home');if(alive(existing))return;
 await new Promise((done,reject)=>{const server=createServer();server.on('error',()=>reject(Error('Port 14173 occupied; no unknown process was stopped')));server.listen(14173,'127.0.0.1',()=>server.close(done));});
 const log=openSync(out+'/home-runtime.log','a',0o600),child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','-p','14173'],{cwd:trial+'/apps/home',env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C.UTF-8',TZ:'Asia/Ho_Chi_Minh',NODE_ENV:'production',NODE_OPTIONS:'--max-old-space-size=1536',NEXT_TELEMETRY_DISABLED:'1',...env,PORT:'14173'},detached:true,stdio:['ignore',log,log]});child.unref();closeSync(log);
 await new Promise(done=>setTimeout(done,100));const token=readFileSync(`/proc/${child.pid}/stat`,'utf8').split(') ')[1].split(' ')[19];
 const row={...existing,pid:child.pid,token,backend:state.backend};writeFileSync(stateFile,JSON.stringify(all.map(r=>r.name==='home'?row:r),null,2));
 for(let i=0;i<60;i++){try{const r=await fetch('http://localhost:8080/auth/login',{signal:AbortSignal.timeout(1000)});await r.body?.cancel();if(r.status===200){console.log('Home trial ready on '+state.backend);return;}}catch{}await new Promise(done=>setTimeout(done,150));}
 throw Error('Home trial did not become ready; no other app was restarted');
}
export function sqliteSnapshot(path){
 const db=new DatabaseSync(path,{readOnly:true});try{return{version:1,tasks:db.prepare('select * from tasks order by createdAt desc,id').all().map(t=>({...t,done:!!t.done})),apps:db.prepare('select * from apps order by createdAt,id').all()};}finally{db.close();}
}
export function postgresSnapshots(){return JSON.parse(sql(`select coalesce(json_agg(json_build_object('workspace_id',s.workspace_id,'snapshot',json_build_object('version',1,
 'tasks',(select coalesce(json_agg(to_jsonb(t)-'workspace_id' order by t."createdAt" desc,t.id),'[]') from faedra.tasks t where t.workspace_id=s.workspace_id),
 'apps',(select coalesce(json_agg(to_jsonb(a)-'workspace_id' order by a."createdAt",a.id),'[]') from faedra.app_links a where a.workspace_id=s.workspace_id))) order by s.workspace_id),'[]') from faedra.stores s;`));}
function checkpoint(label){const folder=resolve(out,label+'-'+new Date().toISOString().replace(/[:.]/g,'')+'-'+randomUUID().slice(0,8));mkdirSync(folder,{recursive:true,mode:0o700});
 const dump=compose(['exec','-T','db','sh','-c','pg_dump -U supabase_admin -Fc -d postgres | base64 -w0']);writeFileSync(folder+'/local.dump',Buffer.from(dump.trim(),'base64'),{mode:0o600});
 cpSync(envFile,folder+'/trial-env.json');if(existsSync(trial+'/data/home'))cpSync(trial+'/data/home',folder+'/sqlite',{recursive:true});
 writeFileSync(folder+'/before.json',JSON.stringify({created_utc:new Date().toISOString(),backend:backend(),processes:rows()},null,2));return folder;}
function importSql(snapshots){return snapshots.map(({workspace_id:id,snapshot:s})=>{uuid(id);return `insert into faedra.stores values('${id}');
 insert into faedra.tasks select '${id}',r.id,r.title,r.note,r.due,r.done,r."createdAt" from jsonb_to_recordset(${q(JSON.stringify(s.tasks))}::jsonb) as r(id text,title text,note text,due text,done boolean,"createdAt" text);
 insert into faedra.app_links select '${id}',r.id,r.name,r.description,r.url,r.icon,r."createdAt" from jsonb_to_recordset(${q(JSON.stringify(s.apps))}::jsonb) as r(id text,name text,description text,url text,icon text,"createdAt" text);`;}).join('\n');}
function assertSame(a,b){assert.deepEqual(canonical(a),canonical(b),'Home snapshot comparison failed; keep the backend frozen and inspect the private checkpoint');}

export async function prepare(){
 ensureLocal();config();await stopHome();mkdirSync(out,{recursive:true,mode:0o700});chmodSync(out,0o700);
 const folder=checkpoint('before-prepare');cpSync(trial+'/apps/home',folder+'/home-code',{recursive:true,filter:path=>!['node_modules','.next'].includes(basename(path))});
 for(const file of readdirSync(root+'infra/supabase/migrations').filter(f=>/^2026120402\d+_[a-z_]+\.sql$/.test(f)).sort()){
  const body=readFileSync(root+'infra/supabase/migrations/'+file,'utf8'),name=file.slice(0,-4),sha=hash(body),existing=sql(`select sha256 from core.schema_migrations where version=${q(name)};`);
  if(existing)assert.equal(existing,sha,'Applied migration checksum changed');else sql('begin;\n'+body+`\ninsert into core.schema_migrations values(${q(name)},${q(sha)});commit;`);
 }
 homePostgresOverlay(trial);persistBackend(backend().backend);writeFileSync(out+'/prepared.json',JSON.stringify({prepared_utc:new Date().toISOString(),checkpoint:folder,home_only:true}));console.log('Prepared Home-only PG adapter; build before switching.');
}
export async function buildHome(){
 ensureLocal();await stopHome();homePostgresOverlay(trial);const env=config(),log=openSync(out+'/build-home.log','w',0o600);
 const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build','--webpack'],{cwd:trial+'/apps/home',env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C.UTF-8',TZ:'Asia/Ho_Chi_Minh',NODE_ENV:'production',NODE_OPTIONS:'--max-old-space-size=1536',NEXT_TELEMETRY_DISABLED:'1',...env},stdio:['ignore',log,log],timeout:240000});closeSync(log);assert.equal(result.status,0,'Home build failed; inspect phase5d/build-home.log');console.log('Built isolated Home only.');
}
export async function switchBackend(target){
 ensureLocal();config();assert.ok(['sqlite','postgres'].includes(target));await stopHome();mkdirSync(out,{recursive:true,mode:0o700});const state=backend();
 if(state.backend===target&&!state.frozen){persistBackend(target);console.log('Already authoritative on '+target+'; no stale snapshot was imported.');return;}
 assert.notEqual(state.backend,target,'Resume the interrupted operation in the opposite direction; do not unfreeze by guessing');
 const folder=checkpoint(target==='postgres'?'cutover':'rollback');
 sql("begin;select id from faedra.backend_state where id=true for update;update faedra.backend_state set frozen=true where id=true;commit;");
 writeFileSync(out+'/last-operation.json',JSON.stringify({target,checkpoint:folder,phase:'frozen'},null,2));
 if(target==='postgres'){
  const workspaces=JSON.parse(sql("select coalesce(json_agg(id order by id),'[]') from core.workspaces where status='active';")),snapshots=[];
  const previous=postgresSnapshots();
  for(const id of workspaces){uuid(id);const file=trial+'/data/home/'+id+'.sqlite';if(existsSync(file))snapshots.push({workspace_id:id,snapshot:sqliteSnapshot(file)});}
  for(const old of previous)assert.ok(snapshots.some(s=>s.workspace_id===old.workspace_id),'An initialized SQLite workspace is missing; refusing to discard PG data');
  writeFileSync(folder+'/source-snapshots.json',JSON.stringify(snapshots),{mode:0o600});
  sql("begin;select id from faedra.backend_state where id=true for update;delete from faedra.stores where true;\n"+importSql(snapshots)+"\ncommit;");
  assertSame(snapshots,postgresSnapshots());
  writeFileSync(folder+'/comparison.json',JSON.stringify(snapshots.map(row=>({workspace_id:row.workspace_id,tasks:row.snapshot.tasks.length,apps:row.snapshot.apps.length,sha256:snapshotHash(row.snapshot)})),null,2));
 }else{
  const snapshots=postgresSnapshots(),temporary=trial+'/data/home-export-'+randomUUID();mkdirSync(temporary,{mode:0o700});
  const sourceModule=await import(new URL('../.test-artifacts/phase5b/workspace/apps/home/lib/store.ts',import.meta.url));
  for(const {workspace_id:id,snapshot}of snapshots){uuid(id);const path=temporary+'/'+id+'.sqlite',store=sourceModule.createStore(path);store.close();
   const db=new DatabaseSync(path);try{db.exec('begin immediate;delete from tasks;delete from apps;');const t=db.prepare('insert into tasks values(?,?,?,?,?,?)'),a=db.prepare('insert into apps values(?,?,?,?,?,?)');
    for(const row of snapshot.tasks)t.run(row.id,row.title,row.note,row.due,+row.done,row.createdAt);
    for(const row of snapshot.apps)a.run(row.id,row.name,row.description,row.url,row.icon,row.createdAt);db.exec('commit;');
   }catch(error){db.exec('rollback;');throw error;}finally{db.close();}assertSame(snapshot,sqliteSnapshot(path));
  }
  writeFileSync(folder+'/source-snapshots.json',JSON.stringify(snapshots),{mode:0o600});
  if(existsSync(trial+'/data/home'))renameSync(trial+'/data/home',folder+'/sqlite-replaced');renameSync(temporary,trial+'/data/home');
  for(const row of snapshots)assertSame(row.snapshot,sqliteSnapshot(trial+'/data/home/'+row.workspace_id+'.sqlite'));
 }
 sql(`begin;select id from faedra.backend_state where id=true for update;update faedra.backend_state set backend=${q(target)},frozen=false where id=true;commit;`);
 persistBackend(target);writeFileSync(out+'/last-operation.json',JSON.stringify({target,checkpoint:folder,phase:'verified-and-switched'},null,2));
 console.log('Verified Home cutover to '+target+'; other app data/processes untouched.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const action=process.argv[2];if(action==='prepare')await prepare();else if(action==='build')await buildHome();else if(action==='cutover')await switchBackend('postgres');else if(action==='rollback')await switchBackend('sqlite');else if(action==='stop')await stopHome();else if(action==='start')await startHome();else if(action==='status'){ensureLocal();console.log(JSON.stringify({state:backend(),configured:config().FAEDRA_HOME_BACKEND??'sqlite',home_running:alive(rows().find(r=>r.name==='home'))},null,2));}else throw Error('Use prepare, build, cutover, rollback, stop, start or status');
}
