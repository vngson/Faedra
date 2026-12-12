import {NextResponse} from 'next/server';
import {request as internalRequest} from 'node:http';
import {localConfig,requireLocalGateway,requestLocalSession,localCookieHeaders,safeLocalReturnTo,LOCAL_COOKIE_NAME} from '@faedra/auth/local';
export const runtime='nodejs';
const failures=new Map<string,{count:number;at:number}>();
function linkLegacy(headers:Headers,body:string){
  headers.set('content-type','application/json');headers.set('content-length',String(Buffer.byteLength(body)));
  return new Promise<{ok:boolean;cookies:string[]}>((resolve,reject)=>{
    const req=internalRequest({hostname:'127.0.0.1',port:15173,path:'/aucora/api/faedra/link',method:'POST',headers:Object.fromEntries(headers)},res=>{
      res.resume();res.once('end',()=>resolve({ok:res.statusCode===200,cookies:res.headers['set-cookie']??[]}));
    });
    req.setTimeout(15000,()=>req.destroy(Error('Link timeout')));req.once('error',reject);req.end(body);
  });
}
export async function POST(request:Request){
  let gateway:ReturnType<typeof requireLocalGateway>;
  try{gateway=requireLocalGateway(request.headers,true);}catch{return Response.json({error:'Nguồn không hợp lệ.'},{status:403});}
  const now=Date.now();for(const[k,v]of failures)if(now-v.at>600000)failures.delete(k);
  const previous=failures.get(gateway.peer);if((previous?.count??0)>=10||(!previous&&failures.size>=1000))return Response.json({error:'Thử lại sau ít phút.'},{status:429});
  let size=0;const chunks:Uint8Array[]=[];
  if(request.body)for await(const chunk of request.body as unknown as AsyncIterable<Uint8Array>){size+=chunk.length;if(size>8192)return new Response(null,{status:413});chunks.push(chunk);}
  const form=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),op=form.get('op'),returnTo=safeLocalReturnTo(form.get('returnTo'));
  if(!['login','logout','link'].includes(op??''))return new Response(null,{status:400});
  const destination=op==='link'?'/auth/link-aucora':'/auth/login';
  const target=(path:string)=>NextResponse.redirect(new URL(path,gateway.origin),303);
  try{
    const session=await requestLocalSession(request.headers);
    let response:NextResponse;let linkedCookies:string[]=[];
    if(op==='logout'){
      await session.client.auth.signOut({scope:'local'});response=target('/auth/login');
      for(const c of localCookieHeaders(session.changes))response.headers.append('Set-Cookie',c);
      for(const cookie of (request.headers.get('cookie')??'').split(';')){const name=cookie.trim().split('=')[0];if(name===LOCAL_COOKIE_NAME||name.startsWith(LOCAL_COOKIE_NAME+'.')||name.startsWith(LOCAL_COOKIE_NAME+'-'))response.headers.append('Set-Cookie',`${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);}
    }else{
      failures.set(gateway.peer,{count:(previous?.count??0)+1,at:previous?.at??now});
      if(op==='login'){
        const password=form.get('password')??'',email=form.get('email')?.trim()??'';
        if(password.length>128||!email||email.length>160)return target(destination+'?error=1');
        const {data,error}=await session.client.auth.signInWithPassword({email,password});
        if(error||data.user?.id!==localConfig().ownerId){await session.client.auth.signOut({scope:'local'});response=target(destination+'?error=1');}
        else{response=target(returnTo);failures.delete(gateway.peer);}
      }else{
        if(!session.user)return target('/auth/login?returnTo=/aucora');
        const headers=new Headers(request.headers);headers.set('cookie',session.cookie);
        const result=await linkLegacy(headers,JSON.stringify({username:form.get('username'),password:form.get('password')}));
        response=result.ok?target('/aucora'):target(destination+'?error=1');if(result.ok)failures.delete(gateway.peer);
        linkedCookies=result.cookies.filter(cookie=>cookie.startsWith(LOCAL_COOKIE_NAME+'=')||cookie.startsWith(LOCAL_COOKIE_NAME+'.')||cookie.startsWith(LOCAL_COOKIE_NAME+'-'));
      }
      for(const c of localCookieHeaders(session.changes))response.headers.append('Set-Cookie',c);
      for(const cookie of linkedCookies)response.headers.append('Set-Cookie',cookie);
    }
    response.headers.set('Cache-Control','private, no-store');return response;
  }catch{return target(destination+'?error=unavailable');}
}
