// Offline maintenance: explicit fixture owner, fixed local target, no existing app credentials.
import{readFileSync,writeFileSync}from'node:fs';import{resolve}from'node:path';import assert from'node:assert/strict';import{randomUUID,createHash}from'node:crypto';import{ensureLocal,trial}from'./ownership-local.mjs';import{sql}from'./supabase-local.mjs';import{checkpoint}from'./lexora-postgres-local.mjs';
ensureLocal();const env=JSON.parse(readFileSync(trial+'/trial-env.json'));Object.assign(process.env,env);assert.equal(env.FAEDRA_LEXORA_BACKEND,'postgres');
const action=process.argv[2],input=process.argv[3],owner=process.argv[4];assert.ok(['import-content','import-references','restore-progress','legacy-import','export-progress'].includes(action));
const users=JSON.parse(env.FAEDRA_TRIAL_USERS);if(['restore-progress','legacy-import'].includes(action))assert.ok(users.some(u=>u.id===owner),'Explicit local fixture owner required');
const{connect}=await import('../.test-artifacts/phase5b/workspace/apps/lexora/lib/postgres-database.ts');const{Store}=await import('../.test-artifacts/phase5b/workspace/apps/lexora/lib/postgres-store.ts');
await checkpoint('before-operator');const db=await connect(null,true,true),store=new Store(db,trial+'/apps/lexora');let result;
try{
 if(action==='import-content')result=await store.importLocalPacks();
 if(action==='import-references'){
  const{importReferences}=await import('../.test-artifacts/phase5b/workspace/apps/lexora/scripts/postgres-import-references.mjs');result=await importReferences(store);
 }
 if(action==='export-progress'){assert.ok(input&&resolve(input).startsWith(resolve('.test-artifacts/phase5e')+'/'),'Export only to private 5E artifacts');writeFileSync(input,JSON.stringify(await store.exportProgress()),{mode:0o600});result={exported:true};}
 if(['restore-progress','legacy-import'].includes(action)){
  assert.ok(input&&resolve(input).startsWith(resolve('.test-artifacts/phase5e')+'/'),'Import only explicit synthetic 5E fixtures');const raw=JSON.parse(readFileSync(input));result=action==='restore-progress'?await store.restoreProgress(raw):await store.migrateLegacy(raw);const ids=action==='restore-progress'?result.map(p=>p.id):[result.profileId];
  const sha=createHash('sha256').update(JSON.stringify(raw)).digest('hex'),sourceId=randomUUID();let source=await db.client.query("insert into core.source_instances(id,app,installation_key,snapshot_sha256) values($1,'lexora',$2,$3) on conflict(app,installation_key) do nothing returning id",[sourceId,'phase5e-synthetic-'+sha,sha]);if(!source.rows.length)source=await db.client.query("select id from core.source_instances where app='lexora' and installation_key=$1",['phase5e-synthetic-'+sha]);
  for(const id of ids){assert.match(id,/^[a-f0-9-]{36}$/);const p=await store.profile(id);await db.client.query('insert into lexora.learners(id,owner_user_id,name) values($1,$2,$3) on conflict(id) do nothing',[id,owner,p.name]);const linked=await db.client.query('select owner_user_id from lexora.learners where id=$1',[id]);assert.equal(linked.rows[0].owner_user_id,owner,'Existing imported learner belongs to another owner');await db.client.query("insert into core.entity_links(source_id,entity_kind,legacy_id,user_id,learner_id,proof_kind,snapshot_sha256) values($1,'profile',$2::text,$3,$2::text::uuid,'operator_snapshot',$4) on conflict(source_id,entity_kind,legacy_id) do nothing",[source.rows[0].id,id,owner,sha]);}
 }
 await db.close();console.log(JSON.stringify(result));
}catch(error){await db.abort();throw error;}
