import { NextRequest, NextResponse } from 'next/server';
import { AUTH_URL, TRIAL_ORIGIN, COOKIE_NAME, createServerClient, safeReturnTo, trialConfig, requireGateway } from '@faedra/auth';
import { cookies } from 'next/headers';
import {createHmac,timingSafeEqual} from 'node:crypto';

const failures=new Map<string,{count:number;at:number}>();
function proof(userId:string){const payload=Buffer.from(JSON.stringify({id:userId,until:Date.now()+600000})).toString('base64url');return payload+'.'+createHmac('sha256',trialConfig().gatewayKey).update('recovery:'+payload).digest('base64url');}
function validProof(value:string|undefined,userId:string){try{const[payload,signature]=String(value).split('.');const actual=Buffer.from(signature,'base64url'),expected=createHmac('sha256',trialConfig().gatewayKey).update('recovery:'+payload).digest();const data=JSON.parse(Buffer.from(payload,'base64url').toString());return actual.length===expected.length&&timingSafeEqual(actual,expected)&&data.id===userId&&data.until>Date.now()&&data.until<=Date.now()+600000;}catch{return false;}}
function markRecovery(response:NextResponse,id:string){response.cookies.set(COOKIE_NAME+'-recovery',proof(id),{httpOnly:true,path:'/',sameSite:'strict',maxAge:600});}
async function clientFor(response:NextResponse){const jar=await cookies();return createServerClient(AUTH_URL,trialConfig().key,{cookies:{getAll:()=>jar.getAll(),setAll(values){for(const c of values){jar.set(c.name,c.value,c.options);response.cookies.set(c.name,c.value,c.options);}}}});}
function target(path:string){return NextResponse.redirect(new URL(path,TRIAL_ORIGIN),303);}
function noStore(response:NextResponse){response.headers.set('Cache-Control','private, no-store, max-age=0');response.headers.set('Referrer-Policy','no-referrer');return response;}

export async function action(request:NextRequest){
 try{requireGateway(request.headers,true);}catch{return NextResponse.json({error:'Nguồn truy cập không hợp lệ.'},{status:403});}
 const peer=request.headers.get('x-faedra-peer')??'unknown', now=Date.now();
 for(const[key,value]of failures)if(now-value.at>600000)failures.delete(key);
 if((failures.get(peer)?.count??0)>=10||failures.size>=1000&&!failures.has(peer))return NextResponse.json({error:'Vui lòng thử lại sau.'},{status:429,headers:{'Cache-Control':'no-store'}});
 let bytes=0;const chunks:Uint8Array[]=[];const reader=request.body?.getReader();
 if(reader)for(;;){const{value,done}=await reader.read();if(done)break;bytes+=value.length;if(bytes>8192){await reader.cancel();return new NextResponse(null,{status:413});}chunks.push(value);}
 const form=new URLSearchParams(Buffer.concat(chunks).toString('utf8')), op=form.get('op'), email=form.get('email')?.trim().toLowerCase()??'', password=form.get('password')??'';
 if(!['login','forgot','verify','reset','logout'].includes(op??''))return new NextResponse(null,{status:400});
 const returnTo=safeReturnTo(form.get('returnTo'));
 const response=noStore(target(op==='logout'?'/auth/login':returnTo));
 const client=await clientFor(response);
 const fail=()=>{const old=failures.get(peer);failures.set(peer,{count:(old?.count??0)+1,at:old?.at??now});response.headers.set('Location',new URL('/auth/login?error=1',TRIAL_ORIGIN).href);return response;};
 try{
  if(op==='logout'){await client.auth.signOut({scope:'global'});for(const c of (await cookies()).getAll())if(c.name===COOKIE_NAME||c.name.startsWith(COOKIE_NAME+'.')||c.name.startsWith(COOKIE_NAME+'-'))response.cookies.set(c.name,'',{path:'/',httpOnly:true,sameSite:'lax',maxAge:0});return response;}
  if(op==='login'){
   if(!trialConfig().users.some(u=>u.email===email)||password.length<8||password.length>128)return fail();
   const{data,error}=await client.auth.signInWithPassword({email,password});
   if(error||!data.user||!trialConfig().users.some(u=>u.id===data.user!.id))return fail();
   failures.delete(peer);return response;
  }
  if(op==='forgot'){
   const old=failures.get(peer);failures.set(peer,{count:(old?.count??0)+1,at:old?.at??now});
   // Generic response even for an unknown identity; mail stays inside the local stack.
   if(trialConfig().users.some(u=>u.email===email))await client.auth.resetPasswordForEmail(email,{redirectTo:TRIAL_ORIGIN+'/auth/callback?returnTo=/auth/reset'});
   response.headers.set('Location',new URL('/auth/verify?sent=1&email='+encodeURIComponent(email),TRIAL_ORIGIN).href);return response;
  }
  if(op==='verify'){
   const token=form.get('token')??'';if(!/^\d{8}$/.test(token)||!trialConfig().users.some(u=>u.email===email))return fail();
   const{data,error}=await client.auth.verifyOtp({email,token,type:'recovery'});
   if(error||!data.user)return fail();markRecovery(response,data.user.id);response.headers.set('Location',TRIAL_ORIGIN+'/auth/reset');return response;
  }
  const {data:{user}}=await client.auth.getUser();
  if(!user||!trialConfig().users.some(u=>u.id===user.id)||!validProof((await cookies()).get(COOKIE_NAME+'-recovery')?.value,user.id)||password.length<8||password.length>128)return fail();
  const{error}=await client.auth.updateUser({password});if(error)return fail();response.cookies.set(COOKIE_NAME+'-recovery','',{path:'/',maxAge:0,httpOnly:true,sameSite:'strict'});return response;
 }catch{return NextResponse.json({error:'Chưa kết nối được Supabase local.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}

export async function callback(request:NextRequest){
 try{requireGateway(request.headers);}catch{return new NextResponse(null,{status:403});}
 const query=new URL(request.url).searchParams, code=query.get('code');
 const response=noStore(target(safeReturnTo(query.get('returnTo'))));
 if(!code||code.length>2048){response.headers.set('Location',TRIAL_ORIGIN+'/auth/login?error=1');return response;}
 try{const client=await clientFor(response);const{data,error}=await client.auth.exchangeCodeForSession(code);if(error)response.headers.set('Location',TRIAL_ORIGIN+'/auth/login?error=1');else if(data.user&&safeReturnTo(query.get('returnTo'))==='/auth/reset')markRecovery(response,data.user.id);return response;}catch{return noStore(target('/auth/login?error=1'));}
}

export async function me(){const response=noStore(NextResponse.json({}));const client=await clientFor(response);const{data:{user}}=await client.auth.getUser();const allowed=user&&trialConfig().users.some(u=>u.id===user.id);const result=NextResponse.json(allowed?{id:user!.id,email:user!.email}:{error:'Vui lòng đăng nhập.'},{status:allowed?200:401});for(const c of response.cookies.getAll())result.cookies.set(c);return noStore(result);}
