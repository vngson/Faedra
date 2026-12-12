import assert from'node:assert/strict';
import{readFileSync,writeFileSync,mkdirSync,existsSync,rmSync}from'node:fs';
import{randomUUID,createHash}from'node:crypto';
import{createStore}from'../apps/home/lib/store.ts';
import{sql,request,localConfig}from'./supabase-local.mjs';
import{trial,ensureLocal}from'./ownership-local.mjs';
import{startHome,stopHome,switchBackend,sqliteSnapshot,postgresSnapshots,canonical,snapshotHash}from'./home-postgres-local.mjs';
ensureLocal();const out='.test-artifacts/phase5d',env=JSON.parse(readFileSync(trial+'/trial-env.json')),users=JSON.parse(env.FAEDRA_TRIAL_USERS),config=localConfig(),families=[];mkdirSync(out,{recursive:true,mode:0o700});
const beforeProcesses=JSON.parse(readFileSync('.test-artifacts/phase5b/processes.json')).filter(p=>p.name!=='home');
const sessions=[];for(const user of users)sessions.push(await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:user.email,password:config.LOCAL_FIXTURE_PASSWORD}}));
async function rest(index,schema,path,body,status=200,method='POST'){
 const r=await fetch('http://127.0.0.1:55431/rest/v1/'+path,{method,headers:{apikey:config.LOCAL_ANON_KEY,Authorization:'Bearer '+sessions[index].access_token,'Accept-Profile':schema,'Content-Profile':schema,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)});const text=await r.text();if(r.status!==status)writeFileSync(out+'/check-failure.json',text,{mode:0o600});assert.equal(r.status,status,path);return text?JSON.parse(text):null;
}
const rpc=(i,name,body,status=200)=>rest(i,'core','rpc/'+name,body,status);
class Browser{
 jar=new Map();
 async login(user){const r=await fetch('http://localhost:8080/auth/action',{method:'POST',redirect:'manual',headers:{origin:'http://localhost:8080','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({op:'login',email:user.email,password:config.LOCAL_FIXTURE_PASSWORD,returnTo:'/'})});assert.equal(r.status,303);for(const s of r.headers.getSetCookie()){const p=s.split(';')[0],i=p.indexOf('=');this.jar.set(p.slice(0,i),p.slice(i+1));}}
 async call(path,body,method=body?'POST':'GET',status=200){const r=await fetch('http://localhost:8080'+path,{method,redirect:'manual',headers:{cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; '),...(body!==undefined?{origin:'http://localhost:8080','Content-Type':'application/json'}:method==='DELETE'?{origin:'http://localhost:8080'}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)});for(const s of r.headers.getSetCookie()){const p=s.split(';')[0],i=p.indexOf('=');this.jar.set(p.slice(0,i),p.slice(i+1));}const text=await r.text();if(r.status!==status)writeFileSync(out+'/http-failure.txt',text,{mode:0o600});assert.equal(r.status,status,path);return text?JSON.parse(text):null;}
}
const browsers=[new Browser(),new Browser()],report={checked_utc:new Date().toISOString()};let fixtureId,emptyId,newId;
async function family(){const id=await rpc(0,'create_family',{p_name:'Synthetic 5D '+randomUUID()});families.push(id);return{family:id,workspace:sql(`select id from core.workspaces where family_id='${id}';`)};}
const compare=(a,b)=>assert.deepEqual(canonical(a),canonical(b));
try{
 await switchBackend('sqlite');await startHome();for(let i=0;i<2;i++)await browsers[i].login(users[i]);const[a,b]=browsers;
 const first=await family(),empty=await family();fixtureId=first.workspace;emptyId=empty.workspace;
 const token=await rpc(0,'invite_member',{p_family:first.family,p_email:users[1].email,p_role:'member'});await rpc(1,'accept_invite',{p_token:token});
 const fixture={version:1,tasks:Array.from({length:1005},(_,i)=>({id:'task-'+String(i).padStart(4,'0'),title:'Công việc tiếng Việt '+i,note:'Ghi chú 🏡',due:i%2?'0000-02-29':'2026-12-31',done:i%3===0,createdAt:'2026-12-01T00:00:00.000Z'})),apps:[{id:'aucora',name:'Aucora',description:'Tùy chỉnh',url:'http://localhost:8080/aucora',icon:'book',createdAt:'2026-12-01T00:00:00.000Z'},{id:'custom',name:'Liên kết riêng',description:'Unicode 🏡',url:'https://example.test/a?x=1#home',icon:'heart',createdAt:'2026-12-02T00:00:00.000Z'}]};
 const path=id=>trial+'/data/home/'+id+'.sqlite';for(const[id,snapshot]of[[fixtureId,fixture],[emptyId,{version:1,tasks:[],apps:[]}]]){const store=createStore(path(id));store.restore(snapshot);store.close();}
 const api=(suffix,id=fixtureId)=>'/api/'+suffix+'?workspaceId='+id;
 compare(await a.call(api('backup')),fixture);const beforeFileHash=createHash('sha256').update(readFileSync(path(fixtureId))).digest('hex');
 await switchBackend('postgres');await startHome();compare(await a.call(api('state')),fixture);compare(await b.call(api('backup')),fixture);compare(await a.call(api('state',emptyId)),{version:1,tasks:[],apps:[]});
 report.forward_exact_1005_rows_dates_unicode_ids_urls_order=true;
 const originalPG=postgresSnapshots();await switchBackend('postgres');await startHome();compare(postgresSnapshots(),originalPG);report.cutover_idempotent=true;
 const task=await a.call(api('tasks'),{title:'  Thêm sau chuyển  ',note:'  ghi chú  ',due:'2028-02-29'});assert.ok(task.id);
 await b.call(api('tasks/'+task.id),{title:'Đã sửa',note:'cùng gia đình',due:'',done:true},'PUT');await a.call(api('tasks/task-0000'),undefined,'DELETE');
 const app=await a.call(api('apps'),{name:'Mới',url:'https://example.test',icon:'unknown'});await a.call(api('apps/'+app.id),{name:'Đổi tên',description:'x',url:'http://localhost:8080/',icon:'home'},'PUT');await a.call(api('apps/aucora'),undefined,'DELETE');
 await a.call(api('tasks/missing'),{title:'Không tồn tại'},'PUT',404);await a.call(api('tasks/missing'),undefined,'DELETE',404);
 const expected=await a.call(api('backup'));assert.equal(expected.tasks.length,1005);assert.equal(expected.tasks.find(t=>t.id===task.id).title,'Đã sửa');assert.equal(expected.tasks.find(t=>t.id===task.id).done,true);assert.ok(!expected.tasks.some(t=>t.id==='task-0000'));assert.ok(!expected.apps.some(t=>t.id==='aucora'));
 const shadow=createStore(':memory:');shadow.restore(expected);compare(shadow.snapshot(),expected);shadow.close();
 for(const invalid of [{...expected,tasks:[{...expected.tasks[0],due:'2026-02-29'}]}, {...expected,tasks:[expected.tasks[0],expected.tasks[0]]}, {...expected,apps:[{...expected.apps[0],url:'javascript:alert(1)'}]}]){await a.call(api('restore'),invalid,'POST',400);compare(await a.call(api('backup')),expected);}
 await rest(0,'faedra','rpc/restore_snapshot',{p_workspace:fixtureId,p_snapshot:{version:1,tasks:[expected.tasks[0],expected.tasks[0]],apps:[]}},409);compare(await a.call(api('backup')),expected);
 await a.call(api('restore'),expected);compare(await a.call(api('backup')),expected);report.crud_backup_v1_atomic_restore_and_sqlite_parity=true;
 const ownOther=(await b.call('/auth/access-api')).workspaces.find(w=>w.owner_user_id===users[1].id);await a.call(api('state',ownOther.id),undefined,'GET',403);
 await rest(0,'faedra','rpc/snapshot',{p_workspace:ownOther.id},403);for(const table of ['stores','tasks','app_links']){assert.equal(sql(`select has_table_privilege('authenticated','faedra.${table}','INSERT,UPDATE,DELETE');`),'f');await rest(0,'faedra',table,{},403);}
 await rest(0,'faedra','backend_state',undefined,403,'GET');
 const ownVisible=await rest(0,'faedra','tasks?workspace_id=eq.'+ownOther.id,undefined,200,'GET');compare(ownVisible,[]);
 const anon=await fetch('http://127.0.0.1:55431/rest/v1/tasks',{headers:{apikey:config.LOCAL_ANON_KEY,Authorization:'Bearer '+config.LOCAL_ANON_KEY,'Accept-Profile':'faedra'}});assert.equal(anon.status,401);await anon.body?.cancel();
 await rpc(0,'revoke_member',{p_family:first.family,p_user:users[1].id},204);await b.call(api('state'),undefined,'GET',403);report.rls_cross_workspace_anon_direct_dml_revocation_denied=true;
 for(const setting of ["frozen=true","backend='sqlite'"]){sql('update faedra.backend_state set '+setting+' where id=true;');try{await a.call(api('state'),undefined,'GET',503);}finally{sql("update faedra.backend_state set frozen=false,backend='postgres' where id=true;");}}
 assert.equal(createHash('sha256').update(readFileSync(path(fixtureId))).digest('hex'),beforeFileHash);report.frozen_or_mismatched_fails_closed_no_sqlite_writes=true;
 const late=await family();newId=late.workspace;await a.call(api('tasks',newId),{title:'Không gian mở mới sau PG'});await a.call(api('restore',emptyId),{version:1,tasks:[{id:'empty-new',title:'Phát sinh',note:'',due:'',done:false,createdAt:'2026-12-04T00:00:00.000Z'}],apps:[]});
 const beforeRollback=postgresSnapshots();await switchBackend('sqlite');for(const row of beforeRollback)compare(sqliteSnapshot(path(row.workspace_id)),row.snapshot);await startHome();compare(await a.call(api('backup')),expected);assert.equal((await a.call(api('state',newId))).tasks[0].title,'Không gian mở mới sau PG');assert.equal((await a.call(api('state',emptyId))).apps.length,0);
 await a.call(api('tasks',newId),{title:'Ghi tiếp sau rollback'});report.rollback_after_add_edit_delete_new_workspace_and_empty_apps=true;
 await switchBackend('postgres');await startHome();compare(await a.call(api('backup')),expected);assert.equal((await a.call(api('state',newId))).tasks.length,2);assert.equal((await a.call(api('state',emptyId))).apps.length,0);report.forward_again_retains_rollback_writes=true;
 sql(`begin;do $$declare job uuid; identities bigint;begin
 select count(*) into identities from auth.users;
 insert into core.deletion_jobs(user_id,app,kind,not_before) values('${users[0].id}','home','app',now()-interval '1 second') returning id into job;
 update core.user_app_access set status='deletion_requested' where user_id='${users[0].id}' and app='home';
 perform core.start_app_purge(job);perform core.finish_app_purge(job);
 if exists(select from faedra.stores s join core.workspaces w on w.id=s.workspace_id where w.owner_user_id='${users[0].id}') then raise exception 'Personal Home store survived purge';end if;
 if not exists(select from faedra.stores where workspace_id='${fixtureId}') then raise exception 'Shared Home store was purged';end if;
 if (select count(*) from auth.users)<>identities then raise exception 'Auth identity changed';end if;
 if (select status from core.user_app_access where user_id='${users[0].id}' and app='perlora')<>'active' or (select status from core.user_app_access where user_id='${users[0].id}' and app='aucora')<>'active' then raise exception 'Another app state changed';end if;
 end $$;rollback;`);report.operator_home_purge_scoped_without_identity_or_shared_data_loss=true;
 compare(JSON.parse(readFileSync('.test-artifacts/phase5b/processes.json')).filter(p=>p.name!=='home'),beforeProcesses);report.other_trial_pids_unchanged=true;report.fixture_snapshot_sha256=snapshotHash(expected);
}finally{
 // Only disposable fixture workspaces are removed; original per-user trial data survives.
 for(const id of families)sql(`delete from core.invites where family_id='${id}';delete from core.workspaces where family_id='${id}';delete from core.memberships where family_id='${id}';delete from core.families where id='${id}';`);
 for(const id of[fixtureId,emptyId,newId].filter(Boolean))for(const ext of['','-wal','-shm'])if(existsSync(trial+'/data/home/'+id+'.sqlite'+ext))rmSync(trial+'/data/home/'+id+'.sqlite'+ext);
}
report.passed=true;writeFileSync(out+'/check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
