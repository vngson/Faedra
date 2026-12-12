import{readFileSync,writeFileSync,existsSync,openSync,closeSync,cpSync,realpathSync}from'node:fs';
import{fileURLToPath}from'node:url';
import{resolve}from'node:path';
import{spawn,spawnSync}from'node:child_process';
import{createServer}from'node:net';
import assert from'node:assert/strict';
import{aucoraPostgresOverlay}from'./aucora-postgres-overlay.mjs';
import{homePostgresOverlay}from'./home-postgres-overlay.mjs';
import{ownershipOverlay}from'./ownership-overlay.mjs';
import{assertBackendState,aucoraStartup}from'./auth-trial-state.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)), out=resolve(root,'.test-artifacts/phase5b'),work=resolve(out,'workspace');
const config=JSON.parse(readFileSync(work+'/trial-env.json','utf8'));
assert.equal(config.FAEDRA_AUTH_TRIAL,'1');assert.equal(config.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:55431');assert.equal(config.FAEDRA_TRIAL_DATA_ROOT,work+'/data');
const env={PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C.UTF-8',TZ:'Asia/Ho_Chi_Minh',NODE_ENV:'production',NODE_OPTIONS:'--max-old-space-size=1536',NEXT_TELEMETRY_DISABLED:'1',...config};
const stateFile=out+'/processes.json', action=process.argv[2];
function identity(pid){try{const fields=readFileSync(`/proc/${pid}/stat`,'utf8').split(') ')[1].split(' ');return fields[0]==='Z'?null:{token:fields[19],cwd:realpathSync(`/proc/${pid}/cwd`)};}catch(error){if(['ENOENT','ESRCH'].includes(error.code))return null;throw error;}}
function alive(row){const info=identity(row.pid),expected=row.name==='gateway'?root.replace(/\/$/,''):work+'/apps/'+row.name;return !!info&&info.token===row.token&&info.cwd===expected&&row.cwd===expected;}
async function free(port){await new Promise((done,reject)=>{const s=createServer();s.on('error',()=>reject(Error(`Port ${port} is occupied; no process stopped`)));s.listen(port,'127.0.0.1',()=>s.close(done));});}
if(action==='build'){
 assert.ok(!(existsSync(stateFile)?JSON.parse(readFileSync(stateFile)):[]).some(alive),'Stop the trial before rebuilding its .next directories');
 cpSync(root+'packages/auth/src',work+'/packages/auth/src',{recursive:true});
 cpSync(root+'packages/auth/package.json',work+'/packages/auth/package.json');
 for(const[file,target]of [['home/auth-form.tsx','apps/home/components/auth-form.tsx'],['home/auth-route.ts','apps/home/lib/auth-route.ts'],['home/auth.css','apps/home/public/auth-trial.css'],['aucora/server.ts','apps/aucora/server.ts'],['aucora/trial-auth.ts','apps/aucora/src/trial-auth.ts']])cpSync(root+'infra/auth-trial/'+file,work+'/'+target);
 if(config.FAEDRA_OWNERSHIP_TRIAL==='1')ownershipOverlay(work);
 if(existsSync(work+'/home-postgres-overlay.json'))homePostgresOverlay(work);
 if(existsSync(work+'/aucora-postgres-overlay.json')){aucoraPostgresOverlay(work);const file=work+'/apps/aucora/server.ts';writeFileSync(file,aucoraStartup(readFileSync(file,'utf8')));}
 const selected=process.argv[3];assert.ok(!selected||['home','perlora','aucora'].includes(selected));
 for(const app of selected?[selected]:['home','perlora','aucora']){
  const log=openSync(out+'/build-'+app+'.log','w',0o600);
  const r=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build','--webpack'],{cwd:work+'/apps/'+app,env,stdio:['ignore',log,log],timeout:240000});closeSync(log);
  assert.equal(r.status,0,`Build ${app} failed; see .test-artifacts/phase5b/build-${app}.log`);
  console.log(`Built trial ${app}`);
 }
 if(['home','perlora','aucora'].every(app=>existsSync(work+'/apps/'+app+'/.next/BUILD_ID')))writeFileSync(out+'/build.json',JSON.stringify({built_utc:new Date().toISOString(),apps:3,isolated:true}));
}else if(action==='up'){
 assertBackendState(work);
 assert.ok(existsSync(out+'/build.json'),'Build trial first');
 const old=existsSync(stateFile)?JSON.parse(readFileSync(stateFile)):[];assert.ok(!old.some(alive),'Trial already running');
 for(const port of [8080,14173,13456,15173])await free(port);
 const rows=[];
 try{
  for(const[name,cwd,args,port]of [
   ['home',work+'/apps/home',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','-p','14173'],14173],
   ['perlora',work+'/apps/perlora',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','-p','13456'],13456],
   ['aucora',work+'/apps/aucora',['server.ts','--production','--local'],15173],
   ['gateway',root,['scripts/auth-trial-gateway.mjs'],8080]]){
    const log=openSync(out+'/runtime-'+name+'.log','a',0o600),child=spawn(process.execPath,args,{cwd,env:{...env,PORT:String(port)},detached:true,stdio:['ignore',log,log]});child.unref();closeSync(log);
    await new Promise(done=>setTimeout(done,100));const info=identity(child.pid);assert.ok(info,`${name} startup failed`);rows.push({name,pid:child.pid,token:info.token,cwd:info.cwd,port});
  }
  writeFileSync(stateFile,JSON.stringify(rows,null,2));
  for(const row of rows){let ready=false;for(let attempt=0;attempt<40;attempt++){try{const response=await fetch('http://localhost:8080'+({home:'/auth/login',perlora:'/perlora/vi/dashboard',aucora:'/aucora',gateway:'/auth/login'}[row.name]),{redirect:'manual',signal:AbortSignal.timeout(2000)});await response.body?.cancel();ready=[200,303,307,308,401].includes(response.status);}catch{}if(ready)break;await new Promise(done=>setTimeout(done,250));}assert.ok(ready,`${row.name} did not become ready; see its private runtime log`);}
  console.log('Started auth trial at http://localhost:8080; originals unchanged.');
 }catch(error){for(const row of rows)if(alive(row))process.kill(row.pid,'SIGTERM');throw error;}
}else if(action==='stop'){
 const rows=existsSync(stateFile)?JSON.parse(readFileSync(stateFile)):[];
 for(const row of rows){assert.ok(['home','perlora','aucora','gateway'].includes(row.name)&&[8080,14173,13456,15173].includes(row.port));if(alive(row))process.kill(row.pid,'SIGTERM');}
 for(let attempt=0;attempt<50&&rows.some(alive);attempt++)await new Promise(done=>setTimeout(done,200));
 assert.ok(!rows.some(alive),'A trial process is still shutting down; no unrelated PID was signalled');
 console.log('Stopped recorded trial processes only; fixture data retained.');
}else if(action==='status'){
 for(const row of existsSync(stateFile)?JSON.parse(readFileSync(stateFile)):[])console.log(`${row.name} :${row.port} ${alive(row)?'running':'stopped'}`);
}else throw Error('Use build, up, status or stop');
