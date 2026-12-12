import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {NextRequest} from 'next/server.js';
import {createLocalServerClient,localConfig} from '@faedra/auth/local';
import {handleApi} from '../lib/api.ts';
import {readHomeTasks} from '../lib/home-tasks.ts';
import {handleApi as handleHomeApi} from '../../home/lib/api.ts';
import {createStore as createHomeStore} from '../../home/lib/store.ts';
import {createStore} from '../lib/store.ts';
import {proxy} from '../proxy.ts';
test('Solora shares verified Faedra owner sessions, redirects guests and denies other owners or Auth outages',async()=>{
  const owner='11111111-1111-4111-8111-111111111111',now=Math.floor(Date.now()/1000);
  const token=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:owner,exp:now+3600,iat:now,aud:'authenticated',role:'authenticated'})).toString('base64url')+'.mock';
  let userId=owner,outage=false;
  const auth=createServer((req,res)=>{
    res.setHeader('Content-Type','application/json');
    if(req.url==='/auth/v1/token?grant_type=password'){res.end(JSON.stringify({access_token:token,refresh_token:'fixture-refresh',expires_in:3600,expires_at:now+3600,token_type:'bearer',user:{id:owner}}));return;}
    if(req.url==='/auth/v1/user'){if(outage)res.writeHead(503);res.end(JSON.stringify(outage?{message:'Unavailable'}:{id:userId}));return;}
    res.writeHead(404);res.end('{}');
  });
  await new Promise<void>(r=>auth.listen(0,'127.0.0.1',r));
  const port=(auth.address() as {port:number}).port;
  const env={FAEDRA_INTEGRATED:'1',FAEDRA_OWNER_ID:owner,FAEDRA_GATEWAY_KEY:'a'.repeat(64),NEXT_PUBLIC_SUPABASE_URL:`http://127.0.0.1:${port}`,NEXT_PUBLIC_SUPABASE_ANON_KEY:'e30.'+Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')+'.test'};
  const previous=Object.fromEntries(Object.keys(env).map(key=>[key,process.env[key]]));Object.assign(process.env,env);
  const store=createStore(':memory:');
  const headers=new Headers({host:'localhost:4173',origin:'http://localhost:4173','x-faedra-gateway':env.FAEDRA_GATEWAY_KEY,'x-faedra-peer':'127.0.0.1'});
  let homeAvailable=false,homeReads=0,receivedHost='';
  const homeStore=createHomeStore(':memory:');
  homeStore.saveTask({title:'Việc cũ',note:'Giữ lại',due:'',done:false});
  const home=createServer(async(req,res)=>{
    homeReads++;receivedHost=req.headers.host??'';
    const incoming=new Headers(Object.entries(req.headers).flatMap(([key,value])=>typeof value==='string'?[[key,value] as [string,string]]:[]));
    const response=homeAvailable?await handleHomeApi(new Request('http://localhost:4173/api/state',{headers:incoming}),homeStore):new Response(null,{status:503});
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());
  });
  await new Promise<void>(resolve=>home.listen(0,'127.0.0.1',resolve));
  const homePort=(home.address() as {port:number}).port;

  try{
    const request=()=>new Request('http://localhost:4173/solora/api/state',{headers});
    const call=()=>handleApi(request(),store,source=>readHomeTasks(source,homePort));
    assert.equal((await call()).status,401);assert.equal(homeReads,0);
    const guest=await proxy(new NextRequest('http://localhost:4173/solora/inbox',{headers}));
    assert.equal(guest.status,307);assert.equal(new URL(guest.headers.get('location')!).searchParams.get('returnTo'),'/solora/inbox');
    const jar=new Map<string,string>(),config=localConfig();
    const client=createLocalServerClient(config.url,config.key,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll(values){for(const {name,value} of values)jar.set(name,value);}}});
    assert.equal((await client.auth.signInWithPassword({email:'fixture@example.test',password:'fixture-only'})).error,null);
    headers.set('cookie',[...jar].map(([key,value])=>`${key}=${encodeURIComponent(value)}`).join('; '));
    assert.equal((await call()).status,503);assert.equal(store.homeImported(),false);assert.equal(store.snapshot().tasks.length,0);
    homeAvailable=true;assert.equal((await call()).status,200);
    assert.equal((await call()).status,200);assert.equal(homeReads,2);assert.equal(receivedHost,'localhost:4173');
    assert.equal(store.snapshot().tasks[0].name,'Việc cũ');assert.equal(store.homeImported(),true);
    const page=await proxy(new NextRequest('http://localhost:4173/solora',{headers}));assert.equal(page.headers.get('x-middleware-next'),'1');
    const initial=store.snapshot(),writeHeaders=new Headers(headers);writeHeaders.set('content-type','application/json');
    assert.equal((await handleApi(new Request('http://localhost:4173/solora/api/state',{method:'PUT',headers:writeHeaders,body:JSON.stringify(initial)}),store)).status,200);
    userId='22222222-2222-4222-8222-222222222222';assert.equal((await call()).status,401);
    outage=true;assert.equal((await call()).status,503);
    const forged=new Headers(headers);forged.set('x-faedra-gateway','forged');assert.equal((await proxy(new NextRequest('http://localhost:4173/solora',{headers:forged}))).status,403);
  }finally{
    store.close();homeStore.close();for(const key of Object.keys(env)){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}
    await new Promise<void>(r=>home.close(()=>r()));
    await new Promise<void>(r=>auth.close(()=>r()));
  }
});
