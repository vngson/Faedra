import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import http from 'node:http';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { localConfig, createLocalServerClient, LOCAL_COOKIE_NAME } from '../packages/auth/src/local.ts';

// Resolve the same files Next's bundler resolves, without changing production imports.
const hook=registerHooks({resolve(specifier,context,next){
  if(specifier==='next/server')return next('next/server.js',context);
  if(specifier==='./lib/security'&&context.parentURL?.endsWith('/apps/home/proxy.ts'))return next('./lib/security.ts',context);
  return next(specifier,context);
}});
const {POST}=await import('../apps/home/app/auth/action/route.ts');
const {proxy}=await import('../apps/home/proxy.ts');
const {NextRequest}=await import('../apps/home/node_modules/next/server.js');
hook.deregister();

const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
const env={FAEDRA_INTEGRATED:'1',FAEDRA_OWNER_ID:owner,FAEDRA_GATEWAY_KEY:'a'.repeat(64),NEXT_PUBLIC_SUPABASE_ANON_KEY:'e30.'+Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')+'.test'};
const origin='http://192.168.1.10:4173';
function trusted(extra={}){return new Headers({host:'192.168.1.10:4173',origin,'x-forwarded-host':'192.168.1.10:4173','x-forwarded-proto':'http','x-faedra-peer':'192.168.1.20','x-faedra-gateway':env.FAEDRA_GATEWAY_KEY,...extra});}
async function withAuth(fn){
  let expires=3600,fail=false,serial=0;const calls=[];
  const token=id=>Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:id,exp:Math.floor(Date.now()/1000)+expires,iat:Math.floor(Date.now()/1000)-10,aud:'authenticated',role:'authenticated'})).toString('base64url')+'.mock';
  const session=id=>({access_token:token(id),refresh_token:'refresh-'+(++serial)+'r'.repeat(4500),expires_in:expires,expires_at:Math.floor(Date.now()/1000)+expires,token_type:'bearer',user:{id,email:id===owner?'owner@example.test':'other@example.test'}});
  const server=createServer(async(req,res)=>{
    let body='';for await(const part of req)body+=part;calls.push({path:req.url,body});res.setHeader('Content-Type','application/json');
    if(fail){res.writeHead(503);res.end('{"message":"Unavailable"}');return;}
    if(req.url==='/auth/v1/token?grant_type=password'){const {email}=JSON.parse(body);res.end(JSON.stringify(session(email==='owner@example.test'?owner:other)));return;}
    if(req.url==='/auth/v1/token?grant_type=refresh_token'){expires=3600;res.end(JSON.stringify(session(owner)));return;}
    if(req.url==='/auth/v1/user'){const payload=JSON.parse(Buffer.from(req.headers.authorization.split(' ')[1].split('.')[1],'base64url').toString());res.end(JSON.stringify({id:payload.sub,email:'owner@example.test'}));return;}
    if(req.url?.startsWith('/auth/v1/logout')){res.writeHead(204);res.end();return;}
    res.writeHead(404);res.end('{}');
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const values={...env,NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:'+server.address().port},old=Object.fromEntries(Object.keys(values).map(key=>[key,process.env[key]]));Object.assign(process.env,values);
  const cookie=async(expired=false)=>{
    expires=expired?-3600:3600;const jar=new Map(),config=localConfig();
    const client=createLocalServerClient(config.url,config.key,{cookies:{getAll:()=>[],setAll(changes){for(const c of changes)jar.set(c.name,c.value);}}});
    const result=await client.auth.signInWithPassword({email:'owner@example.test',password:'mock-password'});assert.equal(result.error,null);
    return [...jar].map(([name,value])=>name+'='+encodeURIComponent(value)).join('; ');
  };
  try{return await fn({calls,cookie,fail:()=>{fail=true;}});}finally{for(const[key,value]of Object.entries(old)){if(value===undefined)delete process.env[key];else process.env[key]=value;}await new Promise(resolve=>server.close(resolve));}
}
const action=(data,headers=trusted())=>POST(new Request(origin+'/auth/action',{method:'POST',headers,body:new URLSearchParams(data)}));

test('Home action uses common HttpOnly cookies, constrains returnTo and rejects a different owner',()=>withAuth(async({calls})=>{
  const login=await action({op:'login',email:'owner@example.test',password:'mock-password',returnTo:'/aucora'});
  assert.equal(login.status,303);assert.equal(login.headers.get('location'),origin+'/aucora');
  const cookies=login.headers.getSetCookie();assert.ok(cookies.length>=2);assert.ok(cookies.every(c=>c.startsWith(LOCAL_COOKIE_NAME)&&/HttpOnly/.test(c)&&/Path=\//.test(c)));
  const unsafe=await action({op:'login',email:'owner@example.test',password:'mock-password',returnTo:'//evil.test'});assert.equal(unsafe.headers.get('location'),origin+'/');
  const mismatch=await action({op:'login',email:'other@example.test',password:'mock-password',returnTo:'/perlora/vi/dashboard'});
  assert.equal(mismatch.headers.get('location'),origin+'/auth/login?error=1');
  assert.ok(calls.some(c=>c.path==='/auth/v1/logout?scope=local'));assert.ok(mismatch.headers.getSetCookie().some(c=>/Max-Age=0/i.test(c)));
}));

test('Home action rejects CSRF before Auth calls and logout expires every shared cookie chunk',()=>withAuth(async({calls,cookie})=>{
  for(const extra of [{origin:'http://evil.test'},{'x-faedra-gateway':'b'.repeat(64)},{'sec-fetch-site':'cross-site'}])assert.equal((await action({op:'login',email:'owner@example.test',password:'mock'},trusted(extra))).status,403);
  assert.equal(calls.length,0);
  const jar=await cookie(),logout=await action({op:'logout'},trusted({cookie:jar}));
  assert.equal(logout.headers.get('location'),origin+'/auth/login');
  for(const part of jar.split(';')){const name=part.trim().split('=')[0];assert.ok(logout.headers.getSetCookie().some(c=>c.startsWith(name+'=;')&&/Max-Age=0/i.test(c)),name);}
  assert.equal((await action({op:'invalid'})).status,400);
  assert.equal((await action({op:'login',password:'x'.repeat(9000)})).status,413);
}));

test('Home proxy protects routes, refreshes Auth pages into browser and downstream, and fails closed',()=>withAuth(async({cookie,calls,fail})=>{
  const guest=await proxy(new NextRequest(origin+'/',{headers:trusted()}));assert.equal(guest.status,307);assert.equal(new URL(guest.headers.get('location')).pathname,'/auth/login');
  assert.equal((await proxy(new NextRequest(origin+'/api/state',{headers:trusted()}))).status,401);
  const expired=await cookie(true),response=await proxy(new NextRequest(origin+'/auth/link-aucora',{headers:trusted({cookie:expired})}));
  assert.equal(response.headers.get('x-middleware-next'),'1');assert.ok(response.headers.getSetCookie().length>=2);assert.notEqual(response.headers.get('x-middleware-request-cookie'),expired);assert.ok(calls.some(c=>c.path==='/auth/v1/token?grant_type=refresh_token'));
  assert.equal((await proxy(new NextRequest(origin+'/',{headers:trusted({'x-faedra-peer':'8.8.8.8'})}))).status,403);
  const valid=await cookie();fail();assert.equal((await proxy(new NextRequest(origin+'/',{headers:trusted({cookie:valid})}))).status,503);
}));

test('Aucora link keeps the original trusted host and peer, forwards refreshed session and returns the newest cookie last',()=>withAuth(async({cookie})=>{
  const expired=await cookie(true),original=http.request,downstream=LOCAL_COOKIE_NAME+'.0=downstream-refresh; Path=/; HttpOnly; SameSite=Lax';let captured;
  http.request=(options,callback)=>{
    const req=new EventEmitter();req.setTimeout=()=>req;req.destroy=error=>req.emit('error',error);
    req.end=body=>{captured={options,body};const res=new Readable({read(){this.push(null);}});res.statusCode=200;res.headers={'set-cookie':[downstream,'aucora-session=must-not-leak; Path=/']};callback(res);};return req;
  };
  syncBuiltinESMExports();
  try{
    const response=await action({op:'link',username:'old-user',password:'mock-password'},trusted({cookie:expired}));
    assert.equal(response.headers.get('location'),origin+'/aucora');
    assert.equal(captured.options.hostname,'127.0.0.1');assert.equal(captured.options.port,15173);
    assert.equal(captured.options.headers.host,'192.168.1.10:4173');assert.equal(captured.options.headers['x-faedra-peer'],'192.168.1.20');assert.equal(captured.options.headers['x-faedra-gateway'],env.FAEDRA_GATEWAY_KEY);
    assert.notEqual(captured.options.headers.cookie,expired);assert.deepEqual(JSON.parse(captured.body),{username:'old-user',password:'mock-password'});
    const refreshed=response.headers.getSetCookie().filter(c=>c.startsWith(LOCAL_COOKIE_NAME+'.0='));assert.ok(refreshed.length>=2);assert.equal(refreshed.at(-1),downstream);
    assert.ok(!response.headers.getSetCookie().some(c=>c.startsWith('aucora-session=')));
  }finally{http.request=original;syncBuiltinESMExports();}
}));

test('Aucora custom server logout revokes the shared session and expires original and refreshed cookie chunks',()=>withAuth(async({cookie,calls})=>{
  const expired=await cookie(true),probe=createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
  const entry=new URL('../apps/aucora/server.ts',import.meta.url).href,oldPort=process.env.PORT,oldLan=process.env.AUCORA_LAN;
  const listeners=Object.fromEntries(['SIGINT','SIGTERM'].map(signal=>[signal,new Set(process.listeners(signal))]));
  const module=source=>'data:text/javascript,'+encodeURIComponent(source);
  globalThis.__faedraLogoutServer=null;process.env.PORT=String(port);
  const hook=registerHooks({resolve(specifier,context,next){
    if(context.parentURL===entry){
      if(specifier==='next')return {url:module('export default ()=>({prepare:async()=>{},close:async()=>{},getRequestHandler:()=>(req,res)=>{res.writeHead(500);res.end("Unexpected Next handler");}});'),shortCircuit:true};
      if(specifier==='./src/backend.ts')return {url:module('export const getBackend=()=>({store:{importLocalPacks(){}}});'),shortCircuit:true};
      if(specifier==='node:http')return {url:module('import{createServer as real}from"node:http";export const createServer=handler=>globalThis.__faedraLogoutServer=real(handler);'),shortCircuit:true};
    }
    return next(specifier,context);
  }});
  let server;
  try{
    await import(entry);server=globalThis.__faedraLogoutServer;assert.ok(server);if(!server.listening)await new Promise(resolve=>server.once('listening',resolve));hook.deregister();
    const jar=expired+'; '+LOCAL_COOKIE_NAME+'-code-verifier=stale; aucora-session=must-not-affect-shared-logout';
    const call=(path,method='POST',extra={})=>new Promise((resolve,reject)=>{
      const req=http.request({hostname:'127.0.0.1',port,path,method,headers:Object.fromEntries(trusted({cookie:jar,...extra}))},res=>{const chunks=[];res.on('data',part=>chunks.push(part));res.on('end',()=>{const headers=new Headers();for(const[name,value]of Object.entries(res.headers))for(const part of Array.isArray(value)?value:[value])if(part!==undefined)headers.append(name,part);resolve(new Response(Buffer.concat(chunks),{status:res.statusCode,headers}));});});
      req.once('error',reject);req.end(method==='POST'?'{}':undefined);
    });
    assert.equal((await call('/aucora/api/auth/logout','POST',{origin:'http://evil.test'})).status,403);
    assert.ok(!calls.some(c=>c.path.startsWith('/auth/v1/logout')));
    const response=await call('/aucora/api/auth/logout');assert.equal(response.status,200);assert.deepEqual(await response.json(),{ok:true});
    assert.ok(calls.some(c=>c.path==='/auth/v1/token?grant_type=refresh_token'));assert.ok(calls.some(c=>c.path==='/auth/v1/logout?scope=local'));
    const set=response.headers.getSetCookie();
    for(const part of jar.split(';').filter(c=>c.trim().startsWith(LOCAL_COOKIE_NAME))){const name=part.trim().split('=')[0],last=set.filter(c=>c.startsWith(name+'=')).at(-1);assert.ok(last?.startsWith(name+'=;')&&/Max-Age=0/i.test(last),name);}
    assert.ok(set.every(c=>c.startsWith(LOCAL_COOKIE_NAME)&&/HttpOnly/.test(c)&&/Path=\//.test(c)));
    const guest=await call('/aucora/api/faedra/account','GET',{cookie:''});assert.equal(guest.status,401);
  }finally{
    hook.deregister();server??=globalThis.__faedraLogoutServer;if(server)await new Promise(resolve=>server.close(resolve));delete globalThis.__faedraLogoutServer;
    if(oldPort===undefined)delete process.env.PORT;else process.env.PORT=oldPort;
    if(oldLan===undefined)delete process.env.AUCORA_LAN;else process.env.AUCORA_LAN=oldLan;
    for(const signal of ['SIGINT','SIGTERM'])for(const listener of process.listeners(signal))if(!listeners[signal].has(listener))process.removeListener(signal,listener);
  }
}));
