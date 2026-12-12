import assert from'node:assert/strict';
import{readFileSync,writeFileSync,existsSync,mkdirSync,rmSync}from'node:fs';
import{randomUUID,createHash}from'node:crypto';
import{DatabaseSync}from'node:sqlite';
import{pathToFileURL}from'node:url';
import{localConfig,request,sql}from'./supabase-local.mjs';
import{ensureLocal,purgeApp,trial}from'./ownership-local.mjs';
ensureLocal();const config=localConfig(),admin={key:config.LOCAL_SERVICE_ROLE_KEY,token:config.LOCAL_SERVICE_ROLE_KEY},out='.test-artifacts/phase5c';
mkdirSync(out,{recursive:true,mode:0o700});
const before=sql("select json_build_object('wallets',(select json_agg(to_jsonb(a) order by id) from public.accounts a),'transactions',(select json_agg(to_jsonb(t) order by id) from public.transactions t));");
const {Store}=await import(pathToFileURL(trial+'/apps/aucora/lib/store.ts'));
const store=new Store(trial+'/data/aucora.sqlite',trial+'/apps/aucora');
const learner=store.createProfile('Synthetic purge only');store.close();
const user=await request('/auth/v1/admin/users',{...admin,method:'POST',body:{email:'fixture-purge-'+randomUUID()+'@faedra.test',password:config.LOCAL_FIXTURE_PASSWORD,email_confirm:true}});
const workspace=randomUUID(),wallet=randomUUID(),transaction=randomUUID();let jobs=[];
try{
 sql(`begin;
 insert into core.users(id) values('${user.id}');insert into core.user_app_access(user_id,app) select '${user.id}',app from unnest(array['home','perlora','aucora'])app;
 insert into core.workspaces(id,owner_user_id) values('${workspace}','${user.id}');
 insert into aucora.learners(id,owner_user_id,name) values('${learner.id}','${user.id}','Synthetic purge only');
 insert into public.profiles(id,username) values('${user.id}','purge_${user.id.slice(0,8)}');
 insert into public.accounts(id,user_id,name,initial_balance,current_balance) values('${wallet}','${user.id}','Synthetic purge wallet',0,0);
 insert into public.transactions(id,user_id,account_id,type,amount,occurred_at) values('${transaction}','${user.id}','${wallet}','income',12.34,'2026-01-01');commit;`);
 mkdirSync(trial+'/data/home',{recursive:true});const home=new DatabaseSync(trial+'/data/home/'+workspace+'.sqlite');home.exec("create table tasks(id text);insert into tasks values('synthetic');");home.close();
 const login=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:user.email,password:config.LOCAL_FIXTURE_PASSWORD}});
 const claims=Buffer.from(login.access_token.split('.')[1],'base64url').toString();
 for(const app of ['home','aucora','perlora']){
  const job=sql(`begin;set local role authenticated;set local request.jwt.claims='${claims.replaceAll("'","''")}';select core.request_app_deletion('${app}','DELETE ${app.toUpperCase()}');commit;`);jobs.push(job);
  assert.throws(()=>purgeApp(job),'Retention cannot be skipped by the worker');
  sql(`update core.deletion_jobs set not_before=now()-interval '1 second' where id='${job}';update core.user_app_access set delete_after=now()-interval '1 second' where user_id='${user.id}' and app='${app}';`);
  purgeApp(job);
  purgeApp(job);
  assert.equal(sql(`select status from core.user_app_access where user_id='${user.id}' and app='${app}';`),'deleted');
  assert.equal(sql(`select count(*) from auth.users where id='${user.id}';`),'1');
  if(app==='home')assert.equal(existsSync(trial+'/data/home/'+workspace+'.sqlite'),false);
  if(app==='aucora'){const db=new DatabaseSync(trial+'/data/aucora.sqlite',{readOnly:true});assert.equal(db.prepare('select count(*) as n from profiles where id=?').get(learner.id).n,0);assert.ok(db.prepare('select count(*) as n from exercises').get().n>0);db.close();}
  if(app==='perlora')assert.equal(sql(`select count(*) from public.accounts where user_id='${user.id}';`),'0');
 }
 assert.equal(before,sql("select json_build_object('wallets',(select json_agg(to_jsonb(a) order by id) from public.accounts a),'transactions',(select json_agg(to_jsonb(t) order by id) from public.transactions t));"));
 const report={checked_utc:new Date().toISOString(),actual_scoped_purges:3,auth_identity_retained:true,other_users_financial_rows_unchanged:true,aucora_shared_content_retained:true,retention_enforced:true,private_backups:true,global_auth_hard_delete_enabled:false};
 writeFileSync(out+'/purge-check.json',JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(JSON.stringify(report,null,2));
}finally{
 // Remove only this disposable test identity after the assertions, as an operator.
 const db=new DatabaseSync(trial+'/data/aucora.sqlite');db.prepare('delete from profiles where id=?').run(learner.id);db.close();
 sql(`begin;delete from public.transactions where user_id='${user.id}';delete from public.accounts where user_id='${user.id}';delete from public.profiles where id='${user.id}';
 delete from core.lifecycle_events where user_id='${user.id}';delete from core.deletion_jobs where user_id='${user.id}';
 delete from aucora.learner_access where learner_id='${learner.id}';delete from aucora.learners where id='${learner.id}';delete from core.workspaces where owner_user_id='${user.id}';delete from core.user_app_access where user_id='${user.id}';delete from core.users where id='${user.id}';commit;`);
 await request('/auth/v1/admin/users/'+user.id,{...admin,method:'DELETE',expected:[200]});
 rmSync(trial+'/data/home/'+workspace+'.sqlite',{force:true});
}
