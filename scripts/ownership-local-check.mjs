import assert from'node:assert/strict';
import{readFileSync,writeFileSync,mkdirSync}from'node:fs';
import{createHash,randomBytes,randomUUID,scryptSync}from'node:crypto';
import{localConfig,request,sql}from'./supabase-local.mjs';
import{approveClaim,ensureLocal,trial}from'./ownership-local.mjs';
const config=localConfig(),env=JSON.parse(readFileSync(trial+'/trial-env.json')),users=JSON.parse(env.FAEDRA_TRIAL_USERS),out='.test-artifacts/phase5c';
ensureLocal();assert.equal(env.FAEDRA_OWNERSHIP_TRIAL,'1');mkdirSync(out,{recursive:true,mode:0o700});
const hash=value=>createHash('sha256').update(value).digest('hex');
const q=value=>"'"+String(value).replaceAll("'","''")+"'";
const sessions=[];
for(const user of users)sessions.push(await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:user.email,password:config.LOCAL_FIXTURE_PASSWORD}}));
const [alice,bob]=users,[a,b]=sessions;
async function rest(token,schema,path,{method='GET',body,status=200}={}){
 const response=await fetch('http://127.0.0.1:55431/rest/v1/'+path,{redirect:'error',signal:AbortSignal.timeout(15000),method,headers:{apikey:config.LOCAL_ANON_KEY,Authorization:'Bearer '+token,'Accept-Profile':schema,'Content-Profile':schema,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const text=await response.text();if(response.status!==status){writeFileSync(out+'/rest-failure.json',text,{mode:0o600});assert.equal(response.status,status,method+' '+schema+'.'+path);}return text?JSON.parse(text):null;
}
const rpc=(session,name,body={},status)=>rest(session.access_token,'core','rpc/'+name,{method:'POST',body,status:status??(['revoke_member','set_learner_access','restore_app','restore_account'].includes(name)?204:200)});
const report={checked_utc:new Date().toISOString()};
const mode=process.argv[2]??'db';
if(mode==='db'){
 assert.equal((await rest(a.access_token,'core','users')).length,1);
 assert.equal(sql("select has_table_privilege('authenticated','public.accounts','TRUNCATE') or has_table_privilege('authenticated','public.accounts','TRIGGER');"),'f');
 for(const [schema,table]of [['core','users'],['core','user_app_access'],['core','memberships'],['core','workspaces'],['lexora','learners'],['lexora','learner_access'],['core','entity_links'],['core','deletion_jobs']]){
  const mutation={users:{status:'suspended'},user_app_access:{status:'deleted'},memberships:{role:'owner'},workspaces:{status:'deleted'},learners:{owner_user_id:bob.id},learner_access:{role:'guardian'},entity_links:{user_id:bob.id},deletion_jobs:{state:'completed'}}[table];
  assert.equal(sql(`select has_table_privilege('authenticated','${schema}.${table}','INSERT,UPDATE,DELETE');`),'f');
  const filter=table==='users'?'id':['workspaces','learners'].includes(table)?'owner_user_id':'user_id';
  for(const method of ['POST','PATCH','DELETE'])await rest(a.access_token,schema,table+(method==='POST'?'':`?${filter}=eq.${alice.id}`),{method,...(method!=='DELETE'?{body:mutation}:{}),status:403});
 }
 await rest(config.LOCAL_ANON_KEY,'core','users',{status:401});
 for(const table of ['invites','claim_tickets','source_instances','schema_migrations'])await rest(a.access_token,'core',table,{status:403});
 await rpc(a,'start_app_purge',{p_job:randomUUID()},403);
 const own=(await rest(a.access_token,'core','workspaces'))[0];assert.equal(own.owner_user_id,alice.id);
 const sourceWallet=(await rest(a.access_token,'public','accounts?select=id,current_balance'))[0],foreignWallet=(await rest(b.access_token,'public','accounts?select=id'))[0];
 await rest(a.access_token,'public','transactions',{method:'POST',body:{user_id:alice.id,account_id:foreignWallet.id,type:'income',amount:1,occurred_at:'2026-01-02'},status:403});
 const extraWallet=randomUUID(),operation=randomUUID();
 await rest(a.access_token,'public','accounts',{method:'POST',body:{id:extraWallet,user_id:alice.id,name:'Synthetic transfer test',initial_balance:0,current_balance:0},status:201});
 try{
  const totals=await rest(a.access_token,'public','rpc/get_month_totals',{method:'POST',body:{p_month:'2026-01-01'}});
  await rest(a.access_token,'public','transactions',{method:'POST',body:[{id:randomUUID(),user_id:alice.id,account_id:sourceWallet.id,type:'expense',amount:10,occurred_at:'2026-01-02',operation_id:operation,operation_kind:'transfer',operation_role:'movement'},{id:randomUUID(),user_id:alice.id,account_id:extraWallet,type:'income',amount:10,occurred_at:'2026-01-02',operation_id:operation,operation_kind:'transfer',operation_role:'movement'}],status:201});
  // The existing summary counts a transfer as one posting, while excluding it from income/expense.
  assert.deepEqual(await rest(a.access_token,'public','rpc/get_month_totals',{method:'POST',body:{p_month:'2026-01-01'}}),totals.map(row=>({...row,posting_count:Number(row.posting_count)+1})));
  assert.equal(Number((await rest(a.access_token,'public','accounts?id=eq.'+sourceWallet.id+'&select=current_balance'))[0].current_balance),Number(sourceWallet.current_balance)-10);
 }finally{
  await rest(a.access_token,'public','transactions?operation_id=eq.'+operation,{method:'DELETE',status:204});
  await rest(a.access_token,'public','accounts?id=eq.'+extraWallet,{method:'DELETE',status:204});
 }
 report.financial_transfer_balance_and_totals_compatible=true;report.cross_owner_financial_reference_denied=true;
 const other=(await rest(b.access_token,'core','workspaces'))[0];assert.equal(await rpc(a,'can_workspace',{p_id:other.id}),false);
 const family=await rpc(a,'create_family',{p_name:'Synthetic access test '+randomUUID()});
 let invite;
 try{
  invite=await rpc(a,'invite_member',{p_family:family,p_email:bob.email,p_role:'admin'});
  await rpc(a,'accept_invite',{p_token:invite},403);
  assert.equal(await rpc(b,'accept_invite',{p_token:invite}),family);
  await rpc(b,'accept_invite',{p_token:invite},403);
  const shared=(await rest(b.access_token,'core','workspaces')).find(w=>w.family_id===family);assert.ok(shared);
  assert.equal(await rpc(b,'can_workspace',{p_id:shared.id}),true);
  assert.equal(await rpc(b,'can_workspace',{p_id:own.id}),false);
  const wallets=await rest(b.access_token,'public','accounts?select=user_id');assert.ok(wallets.length&&wallets.every(w=>w.user_id===bob.id));
  assert.equal(await rpc(b,'can_learner',{p_id:alice.learnerId,p_write:false}),false);
  const expired=await rpc(a,'invite_member',{p_family:family,p_email:bob.email,p_role:'member'});sql(`update core.invites set expires_at=now()-interval '1 second' where token_hash=${q(hash(expired))};`);await rpc(b,'accept_invite',{p_token:expired},403);
  await rpc(b,'invite_member',{p_family:family,p_email:alice.email,p_role:'admin'},403);
  await rpc(b,'revoke_member',{p_family:family,p_user:alice.id},403);
  await rpc(a,'revoke_member',{p_family:family,p_user:bob.id});
  assert.equal(await rpc(b,'can_workspace',{p_id:shared.id}),false);
  assert.deepEqual(await rest(b.access_token,'core','memberships?family_id=eq.'+family),[]);
 }finally{sql(`delete from core.invites where family_id='${family}';delete from core.workspaces where family_id='${family}';delete from core.memberships where family_id='${family}';delete from core.families where id='${family}';`);}
 report.family_invite_proof_no_escalation_and_revoke=true;report.family_admin_cannot_read_wallets_or_learning=true;
 for(const role of ['viewer','guardian']){
  await rpc(a,'set_learner_access',{p_learner:alice.learnerId,p_user:bob.id,p_role:role});
  assert.equal(await rpc(b,'can_learner',{p_id:alice.learnerId,p_write:false}),true);
  assert.equal(await rpc(b,'can_learner',{p_id:alice.learnerId,p_write:true}),role==='guardian');
  await rpc(b,'set_learner_access',{p_learner:alice.learnerId,p_user:alice.id,p_role:'guardian'},403);
  await rpc(a,'set_learner_access',{p_learner:alice.learnerId,p_user:bob.id,p_role:role,p_active:false});
  assert.equal(await rpc(b,'can_learner',{p_id:alice.learnerId,p_write:false}),false);
 }
 report.learner_viewer_guardian_and_revocation=true;
 const source=randomUUID(),legacy='synthetic-legacy-account',password='Legacy-'+randomUUID(),salt=randomBytes(16).toString('hex');
 const snapshot={source_id:source,app:'lexora',entity_kind:'account',legacy_id:legacy,credential:{username:'legacy-alice',salt,password_hash:scryptSync(password,salt,64).toString('hex')}};
 sql(`insert into core.source_instances values('${source}','lexora',${q('synthetic-'+source)},${q(hash(JSON.stringify(snapshot)))});`);
 const input={source_id:source,user_id:alice.id,learner_id:alice.learnerId,entity_kind:'account',legacy_id:legacy,snapshot,operator_confirmed:true,legacy_username:'legacy-alice',legacy_password:password};
 try{
  assert.throws(()=>approveClaim({...input,operator_confirmed:false}));assert.throws(()=>approveClaim({...input,legacy_password:'wrong'}));assert.throws(()=>approveClaim({...input,snapshot:{...snapshot,legacy_id:'changed'}}));
  await rpc(b,'claim_legacy',{p_token:randomBytes(32).toString('hex')},403);
  const ticket=approveClaim(input);await rpc(b,'claim_legacy',{p_token:ticket.token},403);
  assert.equal((await rpc(a,'claim_legacy',{p_token:ticket.token})).user_id,alice.id);
  await rpc(a,'claim_legacy',{p_token:ticket.token},403);
  const conflict=approveClaim({...input,user_id:bob.id,learner_id:bob.learnerId});await rpc(b,'claim_legacy',{p_token:conflict.token},400);
  const expired=approveClaim(input);sql(`update core.claim_tickets set expires_at=now()-interval '1 second' where id='${expired.ticket_id}';`);await rpc(a,'claim_legacy',{p_token:expired.token},403);
  const changed=approveClaim(input);sql(`update core.source_instances set snapshot_sha256=repeat('a',64) where id='${source}';`);await rpc(a,'claim_legacy',{p_token:changed.token},400);
 }finally{sql(`delete from core.claim_tickets where source_id='${source}';delete from core.entity_links where source_id='${source}';delete from core.source_instances where id='${source}';`);}
 report.explicit_legacy_password_and_operator_snapshot_proof=true;report.claim_wrong_user_replay_expiry_collision_and_changed_snapshot_denied=true;
 for(const app of ['home','lexora','perlora']){
  await rpc(a,'request_app_deletion',{p_app:app,p_confirmation:'DELETE FAEDRA'},403);
  await rpc(a,'request_app_deletion',{p_app:app,p_confirmation:null},403);
  const job=await rpc(a,'request_app_deletion',{p_app:app,p_confirmation:'DELETE '+app.toUpperCase()});
  try{
   assert.equal(await rpc(a,'has_app_access',{p_app:app}),false);assert.equal(await rpc(b,'has_app_access',{p_app:app}),true);
   assert.equal(sql(`select count(*) from auth.users where id='${alice.id}';`),'1');
   for(const otherApp of ['home','lexora','perlora'].filter(x=>x!==app))assert.equal(await rpc(a,'has_app_access',{p_app:otherApp}),true);
   if(app==='perlora'){
    assert.deepEqual(await rest(a.access_token,'public','accounts?select=id'),[]);
    await rest(a.access_token,'public','rpc/seed_default_categories_for',{method:'POST',body:{p_user_id:alice.id},status:403});
   }
   assert.throws(()=>sql(`select core.start_app_purge('${job}');`),'Cannot purge before 30 days');
  }finally{await rpc(a,'restore_app',{p_app:app});}
 }
 await rest(a.access_token,'public','rpc/seed_default_categories_for',{method:'POST',body:{p_user_id:bob.id},status:403});
 await rpc(a,'request_account_deletion',{p_confirmation:null},403);
 const accountJob=await rpc(a,'request_account_deletion',{p_confirmation:'DELETE FAEDRA'});
 try{
  for(const app of ['home','perlora','lexora'])assert.equal(await rpc(a,'has_app_access',{p_app:app}),false);
  assert.deepEqual(await rest(a.access_token,'public','accounts?select=id'),[]);
  assert.equal(sql(`select count(*) from auth.users where id='${alice.id}';`),'1');
  await rpc(b,'restore_app',{p_app:'perlora'},400);
 }finally{await rpc(a,'restore_account');}
 // A stale password proof cannot be made fresh merely by refreshing the access JWT.
 const claims=JSON.parse(Buffer.from(a.access_token.split('.')[1],'base64url'));claims.amr=[{method:'password',timestamp:1}];
 // SQL role emulation only for time-bound claim logic; other assertions use real signed JWTs.
 assert.throws(()=>sql(`begin;set local role authenticated;set local request.jwt.claims=${q(JSON.stringify(claims))};select core.request_app_deletion('home','DELETE HOME');rollback;`));
 report.app_delete_restore_does_not_delete_auth_or_other_apps=true;report.account_deletion_is_separate_and_blocks_existing_jwts=true;report.recent_password_and_retention_enforced=true;
 report.schema_tables_rls_and_grants=true;
 writeFileSync(out+'/db-check.json',JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(JSON.stringify(report,null,2));
}else if(mode==='http'){
 class Browser{
  jar=new Map();
  async request(path,{method='GET',body,status=200}={}){
   const response=await fetch('http://localhost:8080'+path,{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; '),...(body?{origin:'http://localhost:8080','Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
   for(const header of response.headers.getSetCookie()){const s=header.split(';')[0],i=s.indexOf('=');if(!s.slice(i+1)||/max-age=0/i.test(header))this.jar.delete(s.slice(0,i));else this.jar.set(s.slice(0,i),s.slice(i+1));}
   const text=await response.text();if(response.status!==status)writeFileSync(out+'/http-failure.txt',text,{mode:0o600});assert.equal(response.status,status,path);return text?JSON.parse(text):null;
  }
 }
 const first=new Browser(),second=new Browser();
 // Establish SSR cookies using the existing central password form endpoint.
 for(const[browser,user]of [[first,alice],[second,bob]]){
  const response=await fetch('http://localhost:8080/auth/action',{method:'POST',redirect:'manual',headers:{origin:'http://localhost:8080','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({op:'login',email:user.email,password:config.LOCAL_FIXTURE_PASSWORD,returnTo:'/'})});assert.equal(response.status,303);
  for(const header of response.headers.getSetCookie()){const pair=header.split(';')[0],i=pair.indexOf('=');browser.jar.set(pair.slice(0,i),pair.slice(i+1));}
 }
 const firstAccess=await first.request('/auth/access-api'),secondAccess=await second.request('/auth/access-api');
 const own=firstAccess.workspaces.find(w=>w.owner_user_id===alice.id),other=secondAccess.workspaces.find(w=>w.owner_user_id===bob.id);
 const ownSnapshot=await first.request('/api/backup?workspaceId='+own.id);
 await second.request('/api/state?workspaceId='+own.id,{status:403});
 await second.request('/api/restore?workspaceId='+own.id,{method:'POST',body:{version:1,tasks:[],apps:[]},status:403});
 const family=await rpc(a,'create_family',{p_name:'Synthetic HTTP family'});
 try{
  const token=await rpc(a,'invite_member',{p_family:family,p_email:bob.email,p_role:'admin'});await rpc(b,'accept_invite',{p_token:token});
  const shared=(await first.request('/auth/access-api')).workspaces.find(w=>w.family_id===family);
  const task=await first.request('/api/tasks?workspaceId='+shared.id,{method:'POST',body:{title:'Synthetic shared task',note:'',due:'',done:false}});
  assert.ok((await second.request('/api/state?workspaceId='+shared.id)).tasks.some(t=>t.id===task.id));
  await first.request('/api/restore?workspaceId='+own.id,{method:'POST',body:{version:1,tasks:[],apps:[]}});
  assert.ok((await first.request('/api/state?workspaceId='+shared.id)).tasks.some(t=>t.id===task.id));
  await rpc(a,'revoke_member',{p_family:family,p_user:bob.id});await second.request('/api/state?workspaceId='+shared.id,{status:403});
 }finally{await first.request('/api/restore?workspaceId='+own.id,{method:'POST',body:ownSnapshot});sql(`delete from core.invites where family_id='${family}';delete from core.workspaces where family_id='${family}';delete from core.memberships where family_id='${family}';delete from core.families where id='${family}';`);}
 for(const role of ['viewer','guardian']){
  await rpc(a,'set_learner_access',{p_learner:alice.learnerId,p_user:bob.id,p_role:role});
  try{
   const before=await first.request('/lexora/api/profiles/'+alice.learnerId+'/state');
   await second.request('/lexora/api/profiles/'+alice.learnerId+'/state');
   await second.request('/lexora/api/profiles/'+alice.learnerId+'/preferences',{method:'PUT',body:before.preferences,status:role==='guardian'?200:403});
  }finally{await rpc(a,'set_learner_access',{p_learner:alice.learnerId,p_user:bob.id,p_role:role,p_active:false});}
  await second.request('/lexora/api/profiles/'+alice.learnerId+'/state',{status:403});
 }
 await rpc(b,'set_learner_access',{p_learner:bob.learnerId,p_user:alice.id,p_role:'guardian'});
 sql(`update lexora.learners set status='deleted' where id='${alice.learnerId}';`);
 try{assert.equal((await first.request('/lexora/api/auth/me')).account.profileId,bob.learnerId);assert.equal((await first.request('/lexora/api/profiles')).length,1);}
 finally{sql(`update lexora.learners set status='active' where id='${alice.learnerId}';`);await rpc(b,'set_learner_access',{p_learner:bob.learnerId,p_user:alice.id,p_role:'guardian',p_active:false});}
 await first.request('/auth/access-api',{method:'POST',body:{action:'delete-app',app:'perlora',confirmation:'DELETE PERLORA',password:'wrong'},status:403});
 await first.request('/auth/access-api',{method:'POST',body:{action:'delete-app',app:'perlora',confirmation:'DELETE PERLORA',password:config.LOCAL_FIXTURE_PASSWORD}});
 try{
  await first.request('/perlora/api/trial-session',{status:403});assert.equal((await first.request('/auth/me')).id,alice.id);
  await first.request('/api/state');await first.request('/lexora/api/profiles');await second.request('/perlora/api/trial-session');
 }finally{await first.request('/auth/access-api',{method:'POST',body:{action:'restore-app',app:'perlora',password:config.LOCAL_FIXTURE_PASSWORD}});}
 await first.request('/auth/access-api',{method:'POST',body:{action:'delete-account',confirmation:'DELETE FAEDRA',password:config.LOCAL_FIXTURE_PASSWORD}});
 try{for(const path of ['/api/state','/perlora/api/trial-session','/lexora/api/profiles'])await first.request(path,{status:403});await first.request('/auth/access-api');}
 finally{await first.request('/auth/access-api',{method:'POST',body:{action:'restore-account',password:config.LOCAL_FIXTURE_PASSWORD}});}
 for(const path of ['/api/state','/perlora/api/trial-session','/lexora/api/profiles'])await first.request(path);
 report.workspace_isolation_and_scoped_restore=true;report.family_membership_revocation_checked_per_request=true;report.learner_viewer_write_denied_guardian_explicit=true;report.guardian_without_own_learner_supported=true;report.app_delete_preserves_shared_session_other_apps=true;report.account_delete_restore_proof_and_existing_session_gates=true;
 writeFileSync(out+'/http-check.json',JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(JSON.stringify(report,null,2));
}else throw Error('Use db or http');
