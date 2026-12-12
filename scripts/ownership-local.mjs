import {readFileSync,writeFileSync,mkdirSync,existsSync,cpSync,rmSync,readdirSync,realpathSync,chmodSync}from'node:fs';
import{resolve}from'node:path';
import{fileURLToPath}from'node:url';
import{createHash,randomBytes,scryptSync,timingSafeEqual,randomUUID}from'node:crypto';
import{DatabaseSync}from'node:sqlite';
import assert from'node:assert/strict';
import{sql,compose}from'./supabase-local.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export const trial=resolve(root,'.test-artifacts/phase5b/workspace');
const out=resolve(root,'.test-artifacts/phase5c');
const q=value=>"'"+String(value).replaceAll("'","''")+"'";
const uuid=value=>{assert.match(value,/^[a-f0-9-]{36}$/);return value;};
const hash=value=>createHash('sha256').update(value).digest('hex');
export function ensureLocal(){assert.equal(sql("select shobj_description(oid,'pg_database') from pg_database where datname=current_database();"),'faedra-local-5a:fixtures-only');}
function stopped(){const path=resolve(root,'.test-artifacts/phase5b/processes.json'),rows=existsSync(path)?JSON.parse(readFileSync(path)):[];for(const row of rows){try{const fields=readFileSync(`/proc/${row.pid}/stat`,'utf8').split(') ')[1].split(' ');assert.ok(fields[0]==='Z'||fields[19]!==row.token,'Stop the local auth trial before this operation');}catch(error){if(error.code!=='ENOENT')throw error;}}}

export function apply(){
 ensureLocal();stopped();mkdirSync(out,{recursive:true,mode:0o700});chmodSync(out,0o700);
 for(const file of readdirSync(resolve(root,'infra/supabase/migrations')).filter(f=>/^20261204\d+_[a-z_]+\.sql$/.test(f)).sort()){
  const name=file.slice(0,-4),body=readFileSync(resolve(root,'infra/supabase/migrations',file),'utf8'),digest=hash(body);
  const exists=sql("select to_regclass('core.schema_migrations') is not null;")==='t';
  const applied=exists?sql(`select sha256 from core.schema_migrations where version=${q(name)};`):'';
  if(applied)assert.equal(applied,digest,'Applied migration changed; do not replay/reset');
  else sql('BEGIN;\n'+body+`\ninsert into core.schema_migrations values(${q(name)},${q(digest)});COMMIT;`);
 }
 const env=JSON.parse(readFileSync(trial+'/trial-env.json')),users=JSON.parse(env.FAEDRA_TRIAL_USERS);
 assert.equal(users.length,2);
 const manifest=JSON.stringify({source:'explicit-local-5b-fixtures',users:users.map(u=>({id:u.id,learnerId:u.learnerId})).sort((a,b)=>a.id.localeCompare(b.id))});
 const digestSource=hash(manifest),source='c5000000-0000-4000-8000-000000000001';
 sql(`BEGIN;insert into core.source_instances values('${source}','aucora','explicit-local-5b-fixtures',${q(digestSource)}) on conflict do nothing;
 do $$begin if exists(select from core.source_instances where id='${source}' and snapshot_sha256<>${q(digestSource)}) then raise exception 'Fixture source changed: restore its checkpoint instead of guessing ownership';end if;end $$;
 ${users.map(u=>{uuid(u.id);uuid(u.learnerId);assert.match(u.email,/^fixture-(alice|bob)@faedra\.test$/);return `
 insert into core.users(id) select id from auth.users where id='${u.id}' and email=${q(u.email)} and email_confirmed_at is not null on conflict do nothing;
 insert into core.user_app_access(user_id,app) select '${u.id}',app from unnest(array['home','perlora','aucora'])app on conflict do nothing;
 insert into core.workspaces(owner_user_id) values('${u.id}') on conflict do nothing;
 insert into aucora.learners(id,owner_user_id,name) values('${u.learnerId}','${u.id}',${q('Synthetic '+u.email.split('@')[0])}) on conflict do nothing;
 insert into core.entity_links(source_id,entity_kind,legacy_id,user_id,learner_id,proof_kind,snapshot_sha256) values('${source}','profile','${u.learnerId}','${u.id}','${u.learnerId}','explicit_fixture',${q(digestSource)}) on conflict do nothing;`;}).join('\n')}
 COMMIT;`);
 for(const user of users){
  assert.equal(sql(`select owner_user_id::text from aucora.learners where id='${uuid(user.learnerId)}';`),user.id,'Learner already belongs to another identity');
  const workspace=sql(`select id::text from core.workspaces where owner_user_id='${user.id}';`);uuid(workspace);
  const old=trial+'/data/home/'+user.id+'.sqlite',dest=trial+'/data/home/'+workspace+'.sqlite';
  if(existsSync(old)&&!existsSync(dest)){cpSync(old,dest);for(const suffix of ['-wal','-shm'])if(existsSync(old+suffix))cpSync(old+suffix,dest+suffix);}
 }
 env.FAEDRA_OWNERSHIP_TRIAL='1';writeFileSync(trial+'/trial-env.json',JSON.stringify(env,null,2),{mode:0o600});
 writeFileSync(out+'/bootstrap-source.json',manifest,{mode:0o600});
 sql("NOTIFY pgrst, 'reload schema';");console.log('Applied ownership once; fixture identities/legacy learner IDs retained.');
}

/** Operator-only issuance: source snapshot + old credential proof + explicit canonical UUID. */
export function approveClaim(input){
 ensureLocal();const env=JSON.parse(readFileSync(trial+'/trial-env.json'));assert.equal(env.FAEDRA_OWNERSHIP_TRIAL,'1');
 const users=JSON.parse(env.FAEDRA_TRIAL_USERS);assert.ok(users.some(u=>u.id===input.user_id),'Only an explicit synthetic target is allowed');
 assert.equal(input.operator_confirmed,true,'Explicit trusted operator approval required');
 const source=JSON.parse(sql(`select row_to_json(s) from core.source_instances s where id='${uuid(input.source_id)}';`));
 assert.equal(hash(JSON.stringify(input.snapshot)),source.snapshot_sha256,'Source snapshot mismatch');
 assert.equal(input.snapshot.source_id,source.id);assert.equal(input.snapshot.app,source.app);
 assert.equal(input.snapshot.legacy_id,input.legacy_id);assert.equal(input.snapshot.entity_kind,input.entity_kind);
 let proof='operator_snapshot';
 if(source.app==='aucora'){
  const credential=input.snapshot.credential;assert.ok(credential&&credential.salt&&credential.password_hash,'Old account proof is required');
  assert.equal(credential.username,input.legacy_username);
  assert.equal(typeof input.legacy_password,'string');assert.ok(input.legacy_password.length<=128);
  const expected=Buffer.from(credential.password_hash,'hex'),actual=scryptSync(input.legacy_password,credential.salt,64);
  assert.equal(expected.length,actual.length);assert.ok(timingSafeEqual(expected,actual),'Legacy credential proof failed');proof='legacy_password';
 }
 const token=randomBytes(32).toString('hex'),ticket=randomUUID();
 sql(`insert into core.claim_tickets(id,source_id,entity_kind,legacy_id,user_id,workspace_id,learner_id,token_hash,proof_kind,snapshot_sha256,expires_at)
 values('${ticket}','${source.id}',${q(input.entity_kind)},${q(input.legacy_id)},'${uuid(input.user_id)}',${input.workspace_id?q(uuid(input.workspace_id)):'null'},${input.learner_id?q(uuid(input.learner_id)):'null'},${q(hash(token))},${q(proof)},${q(source.snapshot_sha256)},now()+interval '10 minutes');`);
 return{ticket_id:ticket,token};
}

export function purgeApp(job){
 ensureLocal();stopped();uuid(job);
 if(sql(`select state from core.deletion_jobs where id='${job}' and kind='app';`)==='completed'){console.log('App purge was already completed; no data changed.');return;}
 const folder=resolve(out,'purges',job);mkdirSync(folder,{recursive:true,mode:0o700});
 const scope=JSON.parse(sql(`select core.start_app_purge('${job}');`));
 assert.equal(scope.job_id,job);uuid(scope.user_id);assert.ok(['home','perlora','aucora'].includes(scope.app));
 // The running/purging state forbids cancellation/writes until a retry finishes.
 const archive=folder+'/local-before.dump';if(!existsSync(archive))writeFileSync(archive,Buffer.from(compose(['exec','-T','db','sh','-c','pg_dump -U supabase_admin -Fc -d postgres | base64 -w0']).trim(),'base64'),{mode:0o600});
 if(scope.app==='home')for(const id of scope.workspaces){
  uuid(id);const path=trial+'/data/home/'+id+'.sqlite';if(existsSync(path)){
   const backup=folder+'/'+id+'.sqlite';if(!existsSync(backup)){cpSync(path,backup);for(const suffix of ['-wal','-shm'])if(existsSync(path+suffix))cpSync(path+suffix,backup+suffix);}
   for(const suffix of ['','-wal','-shm'])rmSync(path+suffix,{force:true});
  }
 }
 if(scope.app==='aucora'){
  const path=trial+'/data/aucora.sqlite',backup=folder+'/aucora.sqlite';
  if(!existsSync(backup)){cpSync(path,backup);for(const suffix of ['-wal','-shm'])if(existsSync(path+suffix))cpSync(path+suffix,backup+suffix);}
  const db=new DatabaseSync(path);try{
   db.exec('PRAGMA foreign_keys=ON;BEGIN IMMEDIATE;');
   for(const id of scope.learners){uuid(id);for(const table of ['account_sessions','accounts']){
    if(table==='account_sessions')db.prepare('delete from account_sessions where username in(select username from accounts where profile_id=?)').run(id);
    else db.prepare('delete from accounts where profile_id=?').run(id);
   }
   for(const table of ['attempts','bookmarks','legacy_imports','lesson_completion','review_cards','diagnostics'])db.prepare(`delete from ${table} where profile_id=?`).run(id);
   db.prepare('delete from profiles where id=?').run(id);
   }db.exec('COMMIT;');
  }catch(error){db.exec('ROLLBACK;');throw error;}finally{db.close();}
 }
 sql(`select core.finish_app_purge('${job}');`);
 writeFileSync(folder+'/report.json',JSON.stringify({...scope,completed_utc:new Date().toISOString(),auth_user_deleted:false},null,2),{mode:0o600});
 console.log('Purged only the requested synthetic app scope; Auth identity and other apps retained.');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const action=process.argv[2];
 if(action==='apply')apply();
 else if(action==='approve'){
  const path=realpathSync(process.argv[3]);assert.ok(path.startsWith(out+'/'),'Use a private fixture request file inside phase5c');
  const result=approveClaim(JSON.parse(readFileSync(path)));writeFileSync(path+'.ticket.json',JSON.stringify(result),{mode:0o600});chmodSync(path+'.ticket.json',0o600);console.log('Wrote a single-use ticket beside the private approval request.');
 }else if(action==='purge')purgeApp(process.argv[3]);
 else throw Error('Use apply, approve <private-request.json> or purge <local-job-uuid>');
}
