import assert from'node:assert/strict';
import{readFileSync,writeFileSync,mkdirSync,readdirSync,realpathSync,openSync,closeSync}from'node:fs';
import{createHash}from'node:crypto';import{spawnSync}from'node:child_process';import{resolve}from'node:path';import{fileURLToPath}from'node:url';
import{ensureLocal,trial}from'./ownership-local.mjs';import{sql,compose}from'./supabase-local.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),out=resolve(root,'.test-artifacts/phase5f');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export function protectedState(expectedState){
 const source=JSON.parse(readFileSync(root+'.test-artifacts/phase5e/protected-after.json')),current={processes:{},files:{},original_git:{}};
 for(const[pid,expected]of Object.entries(source.processes)){const fields=readFileSync(`/proc/${pid}/stat`,'utf8').split(') ')[1].split(' ');assert.notEqual(fields[0],'Z');current.processes[pid]={start_token:fields[19],cwd:realpathSync(`/proc/${pid}/cwd`)};assert.deepEqual(current.processes[pid],expected,'A protected live process identity changed');}
 for(const group of['files','original_git'])for(const[path,digest]of Object.entries(source[group])){current[group][path]=hash(readFileSync(resolve(root,path)));if(expectedState)assert.equal(current[group][path],expectedState[group][path],'Protected source/Git changed during this run: '+path);}
 return current;
}
export async function health({originals=true}={}){
 ensureLocal();const env=JSON.parse(readFileSync(trial+'/trial-env.json'));assert.equal(env.FAEDRA_AUTH_TRIAL,'1');assert.equal(env.FAEDRA_OWNERSHIP_TRIAL,'1');assert.equal(env.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:55431');assert.equal(env.FAEDRA_TRIAL_ORIGIN,'http://localhost:8080');
 const processes=JSON.parse(readFileSync(root+'.test-artifacts/phase5b/processes.json'));
 assert.deepEqual(processes.map(p=>p.name).sort(),['gateway','home','lexora','perlora']);
 for(const row of processes){assert.equal(row.port,{home:14173,perlora:13456,lexora:15173,gateway:8080}[row.name]);assert.equal(row.cwd,row.name==='gateway'?root.replace(/\/$/,''):trial+'/apps/'+row.name);const fields=readFileSync(`/proc/${row.pid}/stat`,'utf8').split(') ')[1].split(' ');assert.notEqual(fields[0],'Z');assert.equal(fields[19],row.token);assert.equal(realpathSync(`/proc/${row.pid}/cwd`),row.cwd);}
 const backend={};for(const[app,schema]of[['home','faedra'],['lexora','lexora_data']]){const state=JSON.parse(sql(`select row_to_json(s) from ${schema}.backend_state s;`));assert.equal(state.backend,'postgres');assert.equal(state.frozen,false);assert.equal(env['FAEDRA_'+app.toUpperCase()+'_BACKEND'],'postgres');backend[app]={...state,running:true};}
 const ledger=JSON.parse(sql('select json_agg(t order by version) from core.schema_migrations t;'));
 for(const item of ledger){assert.match(item.version,/^20261204\d+_[a-z_]+$/);assert.equal(hash(readFileSync(root+'infra/supabase/migrations/'+item.version+'.sql')),item.sha256,'Applied migration checksum mismatch');}
 const files=readdirSync(root+'infra/supabase/migrations').filter(f=>/^20261204\d+_[a-z_]+\.sql$/.test(f));assert.equal(ledger.length,files.length,'Unapplied local migration');
 const containers=compose(['ps','--format','json']).trim().split('\n').filter(Boolean).map(JSON.parse);
 assert.equal(containers.length,5);for(const c of containers){assert.equal(c.State,'running');if(c.Health)assert.equal(c.Health,'healthy');for(const p of c.Publishers??[])if(p.PublishedPort)assert.equal(p.URL,'127.0.0.1','Container published outside loopback');}
 const routes=[];
 const endpoints=[['http://localhost:8080/auth/login',200],['http://localhost:8080/api/state',401],['http://localhost:8080/lexora/api/profiles',401],['http://127.0.0.1:14173/api/state',403],['http://127.0.0.1:13456/perlora/vi/dashboard',403],['http://127.0.0.1:15173/lexora/api/profiles',403]];
 if(originals)endpoints.unshift(['http://127.0.0.1:4173/',200],['http://127.0.0.1:3456/vi/login',200],['http://127.0.0.1:5173/',200]);
 for(const[url,status]of endpoints){const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});await r.body?.cancel();assert.equal(r.status,status,url);routes.push({url,status});}
 const inventory={storage_objects_table:sql("select to_regclass('storage.objects') is not null;")==='t',pg_cron_installed:sql("select exists(select from pg_extension where extname='pg_cron');")==='t',pending_app_purge_jobs:Number(sql("select count(*) from core.deletion_jobs where state in ('pending','running');")),lexora_app_bypasses_rls:sql("select rolsuper or rolbypassrls from pg_roles where rolname='faedra_lexora_app';")==='t'};assert.equal(inventory.lexora_app_bypasses_rls,false);
 return{checked_utc:new Date().toISOString(),passed:true,original_apps_checked:originals,backends:backend,trial_processes:processes,containers:containers.map(c=>({service:c.Service,state:c.State,health:c.Health})),migrations_verified:ledger.length,inventory,routes};
}
function run(name,program,args,cwd=root){
 const log=openSync(out+'/'+name+'.log','w',0o600),started=Date.now(),result=spawnSync(program,args,{cwd,env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C.UTF-8',TZ:'Asia/Ho_Chi_Minh'},stdio:['ignore',log,log],timeout:300000});closeSync(log);assert.equal(result.status,0,name+' failed; inspect phase5f/'+name+'.log');return{name,passed:true,elapsed_seconds:Math.round((Date.now()-started)/100)/10,log:out+'/'+name+'.log'};
}
async function acceptance(){
 mkdirSync(out,{recursive:true,mode:0o700});const started=new Date().toISOString(),before=protectedState();writeFileSync(out+'/protected-before.json',JSON.stringify(before,null,2));writeFileSync(out+'/health-before.json',JSON.stringify(await health(),null,2));const stages=[];
 const report={started_utc:started,scope:'synthetic-local-only',online_deployed:false,real_data_migrated:false,stages};writeFileSync(out+'/acceptance.json',JSON.stringify({...report,status:'running'},null,2));
 try{
  stages.push(run('unit',process.execPath,['--test','tests/auth-trial.test.mjs','tests/auth-trial-state.test.mjs','tests/ecosystem-local.test.mjs','tests/lexora-sqlite-rollback.test.mjs','tests/ownership.test.mjs','tests/supabase-local.test.mjs','tests/ecosystem.test.mjs','apps/home/tests/store.test.ts','apps/home/tests/api.test.ts']));
  stages.push(run('lexora-unit',process.execPath,['--test',...readdirSync(root+'apps/lexora/tests').filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f)],root+'apps/lexora'));
  stages.push(run('backup-unit','python3',['tests/ecosystem-local-backup.test.py']));
  // Stateful auth/ownership and cutover checks run sequentially to avoid changing each other's snapshots.
  for(const[name,script,args]of[['ownership-db','ownership-local-check.mjs',['db']],['ownership-http','ownership-local-check.mjs',['http']],['auth','auth-trial-check.mjs',[]],['home-rollback','home-postgres-check.mjs',[]],['lexora-rollback','lexora-postgres-check.mjs',[]],['references','lexora-postgres-reference-check.mjs',[]]])stages.push(run(name,process.execPath,['scripts/'+script,...args]));
  stages.push(run('backup','python3',['scripts/ecosystem-local-backup.py','create']));
  const after=protectedState(before);assert.deepEqual(after,before);writeFileSync(out+'/protected-after.json',JSON.stringify(after,null,2));writeFileSync(out+'/health-after.json',JSON.stringify(await health(),null,2));
  Object.assign(report,{status:'passed',completed_utc:new Date().toISOString(),protected_originals_unchanged:true,backup:JSON.parse(readFileSync(out+'/backup-latest.json'))});writeFileSync(out+'/acceptance.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,stages:stages.length,online_deployed:false,report:out+'/acceptance.json',bundle:report.backup.bundle},null,2));
 }catch(error){writeFileSync(out+'/acceptance.json',JSON.stringify({...report,status:'failed',error:error.message},null,2));throw error;}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){if(process.argv[2]==='health'){mkdirSync(out,{recursive:true,mode:0o700});const report=await health({originals:process.argv[3]!=='--trial-only'});writeFileSync(out+'/health-latest.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}else if(process.argv[2]==='acceptance')await acceptance();else throw Error('Use health or acceptance');}
