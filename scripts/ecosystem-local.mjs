import assert from 'node:assert/strict';
import {readFileSync,existsSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {compose} from './supabase-local.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const work=resolve(root,'.test-artifacts/phase5b/workspace');
const stateFile=resolve(root,'.test-artifacts/phase5b/processes.json');
const definitions={home:{port:14173,cwd:work+'/apps/home'},perlora:{port:13456,cwd:work+'/apps/perlora'},lexora:{port:15173,cwd:work+'/apps/lexora'},gateway:{port:8080,cwd:root.replace(/\/$/,'')}};

export function processState(rows,identity){
 assert.ok(Array.isArray(rows),'Invalid trial process metadata');
 const seen=new Set();
 return rows.map(row=>{
  const expected=definitions[row.name];assert.ok(expected&&!seen.has(row.name),'Unknown or duplicate trial process');seen.add(row.name);
  assert.equal(row.port,expected.port);assert.equal(row.cwd,expected.cwd);assert.ok(Number.isInteger(row.pid)&&row.pid>0);assert.match(row.token,/^\d+$/);
  const info=identity(row.pid);return{...row,running:!!info&&info.token===row.token&&info.cwd===row.cwd};
 });
}
function identity(pid){try{const fields=readFileSync(`/proc/${pid}/stat`,'utf8').split(') ')[1].split(' ');return fields[0]==='Z'?null:{token:fields[19],cwd:realpathSync(`/proc/${pid}/cwd`)};}catch(error){if(['ENOENT','ESRCH'].includes(error.code))return null;throw error;}}
function processes(){return processState(existsSync(stateFile)?JSON.parse(readFileSync(stateFile)):[],identity);}
function run(script,args=[]){const result=spawnSync(process.execPath,[root+'scripts/'+script,...args],{cwd:root,env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C.UTF-8',TZ:'Asia/Ho_Chi_Minh'},stdio:'inherit',timeout:240000});assert.equal(result.status,0,script+' failed; no source data or Git was reset');}
export function assertPrepared(config,hasPrepared,hasBuild){
 assert.ok(hasPrepared&&hasBuild,'Complete the local trial preparation/build first; this command never seeds or replaces a workspace');
 assert.equal(config.FAEDRA_AUTH_TRIAL,'1');assert.equal(config.FAEDRA_OWNERSHIP_TRIAL,'1');assert.equal(config.FAEDRA_TRIAL_ORIGIN,'http://localhost:8080');assert.equal(config.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:55431');assert.equal(config.FAEDRA_TRIAL_DATA_ROOT,work+'/data');assert.equal(config.LEXORA_DATABASE_PATH,work+'/data/lexora.sqlite');
}
function existingVolume(){
 const result=spawnSync('docker',['volume','inspect','faedra-local-5a_data','--format','{{index .Labels "com.docker.compose.project"}}'],{env:{PATH:process.env.PATH,HOME:process.env.HOME,DOCKER_HOST:'unix:///var/run/docker.sock'},encoding:'utf8',timeout:15000});
 assert.ok(result.status===0&&result.stdout.trim()==='faedra-local-5a','Existing local database volume is missing; recover the saved bundle instead of creating an empty database');
}
export async function main(action){
 assert.ok(['up','down','status'].includes(action),'Use up, down or status');
 const rows=processes();
 if(action==='status'){
  for(const row of rows)console.log(`${row.name} :${row.port} ${row.running?'running':'stopped'}`);
  if(!rows.length)console.log('Trial is not started; no process metadata was created.');
  console.log(compose(['ps']));return;
 }
 if(action==='down'){
  run('auth-trial.mjs',['stop']);compose(['down']);
  console.log('Stopped the prepared local trial and its containers; database volume, keys and source repositories retained.');return;
 }
 const config=JSON.parse(readFileSync(work+'/trial-env.json'));
 assertPrepared(config,existsSync(work+'/prepared.json'),existsSync(resolve(root,'.test-artifacts/phase5b/build.json')));
 const running=rows.filter(row=>row.running);
 assert.ok(!running.length||running.length===4,'Trial is only partially running; use local:down then local:up to resume it coherently. No process was stopped.');
 if(running.length===4){run('ecosystem-local-check.mjs',['health','--trial-only']);console.log('Local trial is already running; PIDs and keys retained.');return;}
 existingVolume();
 // Reuse the existing volume and configuration. No baseline/seed/migration commands on startup.
 compose(['up','-d','--wait','--wait-timeout','120']);
 run('auth-trial.mjs',['up']);
 run('ecosystem-local-check.mjs',['health','--trial-only']);
 console.log('Prepared local ecosystem ready: http://localhost:8080');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main(process.argv[2]);
