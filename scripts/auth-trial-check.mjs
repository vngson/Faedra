import assert from'node:assert/strict';
import{readFileSync,writeFileSync}from'node:fs';
import{randomUUID}from'node:crypto';
import{fileURLToPath}from'node:url';
import{localConfig,request as localRequest}from'./supabase-local.mjs';
const root=fileURLToPath(new URL('../.test-artifacts/phase5b/',import.meta.url));
const env=JSON.parse(readFileSync(root+'workspace/trial-env.json')),users=JSON.parse(env.FAEDRA_TRIAL_USERS),config=localConfig(),base='http://localhost:8080';
const report={checked_utc:new Date().toISOString()};
class Browser {
 cookies=new Map();
 async request(path,{method='GET',form,json,headers={},status}={}){
  assert.ok(path.startsWith('/')&&!path.startsWith('//'));
  const response=await fetch(base+path,{method,redirect:'manual',signal:AbortSignal.timeout(25000),headers:{cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; '),...(!['GET','HEAD'].includes(method)?{origin:base}:{}),...(form?{'Content-Type':'application/x-www-form-urlencoded'}:{}),...(json?{'Content-Type':'application/json'}:{}),...headers},body:form?new URLSearchParams(form):json?JSON.stringify(json):undefined});
  for(const cookie of response.headers.getSetCookie()){
   const pair=cookie.split(';')[0],i=pair.indexOf('='),name=pair.slice(0,i),value=pair.slice(i+1);
   assert.ok(name.startsWith('faedra-5b-auth')||name==='FAEDRA_5B_LOCALE','Trial touched an old cookie namespace');
   if(/max-age=0(?:;|$)/i.test(cookie)||!value)this.cookies.delete(name);else this.cookies.set(name,value);
   if(name.startsWith('faedra-5b-auth')){assert.match(cookie,/httponly/i);assert.match(cookie,/path=\//i);assert.doesNotMatch(cookie,/domain=/i);}
  }
  const text=await response.text();
  if(status!==undefined&&response.status!==status){writeFileSync(root+'http-failure.html',text,{mode:0o600});assert.equal(response.status,status,method+' '+path);}
  return{response,text,json:()=>JSON.parse(text)};
 }
 async login(user=users[0],password=config.LOCAL_FIXTURE_PASSWORD,returnTo='/'){
  const{response}=await this.request('/auth/action',{method:'POST',form:{op:'login',email:user.email,password,returnTo},status:303});
  assert.equal(response.headers.get('location'),base+returnTo);
 }
}
const a=new Browser(),b=new Browser();
for(const path of ['/','/perlora/vi/dashboard','/lexora']){const{response}=await a.request(path,{status:303});assert.match(response.headers.get('location'),/^http:\/\/localhost:8080\/auth\/login/);}
for(const port of [14173,13456,15173]){const path=port===13456?'/perlora/vi/dashboard':'/';assert.equal((await fetch('http://127.0.0.1:'+port+path,{redirect:'manual'})).status,403);}
await a.request('/auth/action',{method:'POST',headers:{origin:'https://evil.test'},form:{op:'logout'},status:403});
await a.request('/auth/me',{headers:{'x-faedra-context':'forged','x-perlora-request-user':'forged'},status:401});
const invalid=await a.request('/auth/callback?code=invalid&returnTo=//evil.test',{status:303});assert.equal(new URL(invalid.response.headers.get('location')).origin,base);
report.unauthenticated_direct_backend_csrf_and_forged_headers_blocked=true;

a.cookies.set('sb-live-auth-token','do-not-touch');a.cookies.set('PARAGLIDE_LOCALE','vi');
await a.login();await b.login(users[1]);
for(const browser of[a,b]){
 const expected=browser===a?users[0]:users[1];
 const identity=(await browser.request('/auth/me',{status:200})).json();assert.equal(identity.id,expected.id);
 const finance=(await browser.request('/perlora/api/trial-session',{status:200})).json();assert.equal(finance.id,expected.id);assert.ok(finance.accounts.length>0&&finance.accounts.every(row=>row.user_id===expected.id));
 const learner=(await browser.request('/lexora/api/auth/me',{status:200})).json();assert.equal(learner.account.userId,expected.id);assert.equal(learner.account.profileId,expected.learnerId);
 const profiles=(await browser.request('/lexora/api/profiles',{status:200})).json();assert.equal(profiles.length,1);assert.equal(profiles[0].id,expected.learnerId);
 await browser.request('/lexora/api/profiles/'+users.find(u=>u.id!==expected.id).learnerId+'/state',{status:403});
 await browser.request('/lexora/api/restore',{method:'POST',json:{},status:403});
 for(const path of ['/','/perlora/vi/dashboard','/lexora']){const result=await browser.request(path,{status:200});assert.doesNotMatch(result.text,new RegExp(env.FAEDRA_TRIAL_GATEWAY_KEY));}
}
const task=(await a.request('/api/tasks',{method:'POST',json:{title:'Synthetic SSO task '+randomUUID(),note:'Fixture only',due:'',done:false},status:200})).json();
assert.ok((await a.request('/api/state',{status:200})).json().tasks.some(t=>t.id===task.id));
assert.ok(!(await b.request('/api/state',{status:200})).json().tasks.some(t=>t.id===task.id));
await a.request('/api/tasks/'+task.id,{method:'DELETE',status:200});
assert.equal(a.cookies.get('sb-live-auth-token'),'do-not-touch');assert.equal(a.cookies.get('PARAGLIDE_LOCALE'),'vi');
report.one_login_same_identity_three_apps=true;report.synthetic_owner_isolation=true;report.old_cookie_namespaces_untouched=true;
const noProof=await a.request('/auth/action',{method:'POST',form:{op:'reset',password:'Should-not-apply-A1!',returnTo:'/'},status:303});assert.match(noProof.response.headers.get('location'),/error=1/);
const media=(await a.request('/lexora/api/open-courses',{status:200})).json().flatMap(group=>group.items).find(item=>item.kind==='pdf');assert.ok(media);
const pdf=await a.request('/lexora'+media.url,{headers:{Range:'bytes=0-15'},status:206});assert.equal(pdf.text.slice(0,5),'%PDF-');assert.equal(pdf.response.headers.get('content-length'),'16');
const audioMap=(await a.request('/lexora/api/audio-map',{status:200})).json(),audio=Object.values(audioMap).find(item=>item.url)?.url;assert.ok(audio);
const wav=await a.request('/lexora'+audio,{status:200});assert.equal(wav.text.slice(0,4),'RIFF');
for(const path of ['/lexora/runtime/lexora.sqlite','/lexora/.env','/perlora/.env','/.env']){const value=await a.request(path);assert.notEqual(value.response.status,200,path);}
report.media_ranges_audio_and_private_files=true;

// Force SDK refresh through the session expiry hint, without forging the signed JWT.
const chunks=[...a.cookies].filter(([k])=>k==='faedra-5b-auth'||/^faedra-5b-auth\.\d+$/.test(k)).sort(([x],[y])=>x.localeCompare(y));
const raw=chunks.map(([,v])=>decodeURIComponent(v)).join('');assert.ok(raw.startsWith('base64-'));
const session=JSON.parse(Buffer.from(raw.slice(7),'base64url'));session.expires_at=1;session.user.id=users[1].id;
const modified='base64-'+Buffer.from(JSON.stringify(session)).toString('base64url');for(const[k]of chunks)a.cookies.delete(k);
for(let i=0;i<modified.length;i+=3000)a.cookies.set(modified.length<=3000?'faedra-5b-auth':'faedra-5b-auth.'+i/3000,modified.slice(i,i+3000));
const parallel=await Promise.all(['/auth/me','/perlora/api/trial-session','/lexora/api/auth/me'].map(path=>a.request(path,{status:200})));
assert.equal(parallel[0].json().id,users[0].id);assert.equal(parallel[1].json().id,users[0].id);assert.equal(parallel[2].json().account.userId,users[0].id);
await a.request('/auth/me',{status:200});report.parallel_refresh_and_untrusted_cached_user=true;

try{
 await localRequest('/auth/v1/admin/users/'+users[0].id,{key:config.LOCAL_SERVICE_ROLE_KEY,token:config.LOCAL_SERVICE_ROLE_KEY,method:'PUT',body:{user_metadata:{faedra_trial_padding:'x'.repeat(1800)}},expected:[200]});
 const large=new Browser();await large.login();assert.ok([...large.cookies.keys()].filter(k=>/^faedra-5b-auth\.\d+$/.test(k)).length>=2,'SDK must split a large session into cookies');
 assert.equal((await large.request('/perlora/api/trial-session',{status:200})).json().id,users[0].id);
 assert.equal((await large.request('/lexora/api/auth/me',{status:200})).json().account.userId,users[0].id);
 await large.request('/auth/action',{method:'POST',form:{op:'logout'},status:303});assert.ok(![...large.cookies.keys()].some(k=>k.startsWith('faedra-5b-auth')));
 report.chunked_http_only_session_and_cleanup=true;
}finally{await localRequest('/auth/v1/admin/users/'+users[0].id,{key:config.LOCAL_SERVICE_ROLE_KEY,token:config.LOCAL_SERVICE_ROLE_KEY,method:'PUT',body:{user_metadata:{faedra_trial_padding:null}},expected:[200]});}

// Mailpit provides a real PKCE redirect and an eight-digit recovery OTP.
async function recovery(browser){
 const before=await(await fetch('http://127.0.0.1:55434/api/v1/messages')).json();const seen=new Set(before.messages.map(m=>m.ID));
 await browser.request('/auth/action',{method:'POST',form:{op:'forgot',email:users[0].email},status:303});
 for(let i=0;i<40;i++){
  const messages=await(await fetch('http://127.0.0.1:55434/api/v1/messages')).json();const message=messages.messages.find(m=>!seen.has(m.ID)&&m.To.some(to=>to.Address===users[0].email));
  if(message){const mail=await(await fetch('http://127.0.0.1:55434/api/v1/message/'+message.ID)).json();const html=mail.HTML??mail.Text??'';const token=html.match(/\b\d{8}\b/)?.[0];const link=html.match(/href="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');assert.ok(token&&link,'Local recovery template missing token/link');return{token,link};}
  await new Promise(done=>setTimeout(done,250));
 }
 throw Error('Recovery mail was not delivered locally');
}
try{
 const c=new Browser(),first=await recovery(c);
 const confirm=await fetch(first.link,{redirect:'manual'});assert.equal(confirm.status,303);
 const callback=new URL(confirm.headers.get('location'));assert.equal(callback.origin,base);assert.ok(callback.searchParams.has('code'));
 const wrongBrowser=new Browser();const rejected=await wrongBrowser.request(callback.pathname+callback.search,{status:303});assert.equal(rejected.response.headers.get('location'),base+'/auth/login?error=1');await wrongBrowser.request('/auth/me',{status:401});
 const result=await c.request(callback.pathname+callback.search,{status:303});assert.equal(result.response.headers.get('location'),base+'/auth/reset');
 await c.request('/auth/me',{status:200});report.pkce_callback_via_local_email=true;
 // GoTrue throttles repeated recovery mail for the same user; the configured local interval is tested separately.
 const reset=await c.request('/auth/action',{method:'POST',form:{op:'reset',password:'Trial-'+randomUUID()+'-A1!',returnTo:'/'},status:303});assert.equal(reset.response.headers.get('location'),base+'/');
 report.recovery_proof_and_password_update=true;
 await new Promise(done=>setTimeout(done,1100));
 const d=new Browser(),second=await recovery(d);
 const invalidOtp=await d.request('/auth/action',{method:'POST',form:{op:'verify',email:users[0].email,token:'00000000'},status:303});assert.match(invalidOtp.response.headers.get('location'),/error=1/);await d.request('/auth/me',{status:401});
 const verified=await d.request('/auth/action',{method:'POST',form:{op:'verify',email:users[0].email,token:second.token},status:303});assert.equal(verified.response.headers.get('location'),base+'/auth/reset');
 assert.equal((await d.request('/auth/me',{status:200})).json().id,users[0].id);
 const updated=await d.request('/auth/action',{method:'POST',form:{op:'reset',password:'Trial-'+randomUUID()+'-B2!',returnTo:'/'},status:303});assert.equal(updated.response.headers.get('location'),base+'/');
 report.eight_digit_otp_and_password_update=true;
 const replay=new Browser();const replayed=await replay.request('/auth/action',{method:'POST',form:{op:'verify',email:users[0].email,token:second.token},status:303});assert.match(replayed.response.headers.get('location'),/error=1/);await replay.request('/auth/me',{status:401});report.pkce_browser_binding_and_otp_replay_rejected=true;
}finally{
 // Keep the documented fixture credentials, even if a check fails midway.
 await localRequest('/auth/v1/admin/users/'+users[0].id,{key:config.LOCAL_SERVICE_ROLE_KEY,token:config.LOCAL_SERVICE_ROLE_KEY,method:'PUT',body:{password:config.LOCAL_FIXTURE_PASSWORD},expected:[200]});
}
await a.login();await a.request('/auth/action',{method:'POST',form:{op:'logout'},status:303});
for(const path of ['/auth/me','/perlora/api/trial-session','/lexora/api/auth/me'])await a.request(path,{status:401});
await b.request('/auth/me',{status:200});
assert.equal(a.cookies.get('sb-live-auth-token'),'do-not-touch');
report.logout_shared_cookie_cleared_three_apps=true;

writeFileSync(root+'check.json',JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(JSON.stringify(report,null,2));
