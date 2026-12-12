import { requestSession, cookieHeaders, readContext, trialConfig, requireGateway } from '@faedra/auth';
const failures=new Map<string,{at:number;count:number}>();
export function current(req){return readContext(req.headers,new URL(req.url,'http://localhost:8080').pathname);}
export async function login(req,res,data){
 const headers=new Headers(req.headers);try{requireGateway(headers,true);}catch{return {status:403};}
 const peer=headers.get('x-faedra-peer')??'unknown',now=Date.now();for(const[k,v]of failures)if(now-v.at>=600000)failures.delete(k);
 const old=failures.get(peer);if((old?.count??0)>=10||failures.size>=1000&&!old)return {status:429};failures.set(peer,{at:old?.at??now,count:(old?.count??0)+1});
 const config=trialConfig(), name=String(data.username??'').trim().toLowerCase();
 const email=config.users.find(u=>u.email===name||u.email===`fixture-${name}@faedra.test`)?.email;
 if(!email||typeof data.password!=='string'||data.password.length>128)return {status:401};
 const session=await requestSession(headers);const{error}=await session.client.auth.signInWithPassword({email,password:data.password});
 if(session.changes.length)res.setHeader('Set-Cookie',cookieHeaders(session.changes));if(!error)failures.delete(peer);return {status:error?401:200};
}
export async function logout(req,res){const session=await requestSession(new Headers(req.headers));await session.client.auth.signOut({scope:'global'});res.setHeader('Set-Cookie',cookieHeaders(session.changes));}
