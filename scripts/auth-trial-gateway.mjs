import {createServer,request as proxyRequest} from 'node:http';
import {readFileSync}from'node:fs';
import {fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('../.test-artifacts/phase5b/workspace/',import.meta.url));
const env=JSON.parse(readFileSync(root+'trial-env.json','utf8'));
if(env.FAEDRA_AUTH_TRIAL!=='1'||env.FAEDRA_TRIAL_ORIGIN!=='http://localhost:8080'||env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:55431'||!/^[a-f0-9]{64}$/.test(env.FAEDRA_TRIAL_GATEWAY_KEY))throw Error('Not a local trial environment');
const counts=new Map();
const server=createServer((req,res)=>{
 const path=req.url??'/';
 if(req.headers.host!=='localhost:8080'||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)){res.writeHead(403);res.end();return;}
 if(!path.startsWith('/')||path.startsWith('//')||path.includes('\\')||req.headers['sec-fetch-site']==='cross-site'||req.headers.origin&&req.headers.origin!==env.FAEDRA_TRIAL_ORIGIN||!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin!==env.FAEDRA_TRIAL_ORIGIN){res.writeHead(403);res.end();return;}
 const pathname=new URL(path,env.FAEDRA_TRIAL_ORIGIN).pathname;
 const app=/^\/perlora(?:\/|$)/.test(pathname)?'perlora':/^\/aucora(?:\/|$)/.test(pathname)?'aucora':'home';
 const port={home:14173,perlora:13456,aucora:15173}[app];
 // Bound memory and count before forwarding asynchronous login attempts.
 if(req.method==='POST'&&(/\/login(?:\?|$)|\/auth\/(action|login)(?:\?|$)/.test(path))){
  const now=Date.now(),peer=req.socket.remoteAddress;
  for(const[k,v]of counts)if(now-v.at>=600000)counts.delete(k);
  const old=counts.get(peer);if((old?.count??0)>=40){res.writeHead(429,{'Cache-Control':'no-store'});res.end();return;}
  counts.set(peer,{count:(old?.count??0)+1,at:old?.at??now});
 }
 const headers={...req.headers,host:'localhost:8080','x-forwarded-host':'localhost:8080','x-forwarded-proto':'http','x-forwarded-for':req.socket.remoteAddress};
 for(const key of Object.keys(headers))if(key.startsWith('x-faedra-')||key.startsWith('x-aucora-')||key.startsWith('x-perlora-'))delete headers[key];
 headers['x-faedra-gateway']=env.FAEDRA_TRIAL_GATEWAY_KEY;headers['x-faedra-peer']=req.socket.remoteAddress;
 headers.cookie=String(req.headers.cookie??'').split(';').filter(c=>/^\s*(faedra-5b-auth(?:[.\-][^=;]*)?|FAEDRA_5B_LOCALE)=/.test(c)).join('; ');
 delete headers.connection;delete headers.upgrade;
 const upstream=proxyRequest({hostname:'127.0.0.1',port,path,method:req.method,headers},response=>{
  // Native HTML form POSTs can serialize Origin as null under no-referrer.
  // Keep strict Origin validation; allow referrers only within the trial origin on auth forms.
  const output={...response.headers,'cache-control':'private, no-store, max-age=0','referrer-policy':/^\/auth\/(login|forgot|verify|reset)$/.test(pathname)?'same-origin':'no-referrer'};
  if(output['set-cookie'])output['set-cookie']=output['set-cookie'].filter(c=>/^(faedra-5b-auth(?:[.\-][^=;]*)?|FAEDRA_5B_LOCALE)=/.test(c));
  if(output.location){
   const url=new URL(output.location,env.FAEDRA_TRIAL_ORIGIN);
   if(!['localhost','127.0.0.1'].includes(url.hostname)){res.writeHead(502);res.end();response.resume();return;}
   if(app==='perlora'&&!url.pathname.startsWith('/perlora')&&!url.pathname.startsWith('/auth/'))url.pathname='/perlora'+url.pathname;
   output.location=env.FAEDRA_TRIAL_ORIGIN+url.pathname+url.search+url.hash;
  }
  res.writeHead(response.statusCode??502,output);response.pipe(res);
 });
 upstream.setTimeout(30000,()=>upstream.destroy());
 upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end();});
 req.on('aborted',()=>upstream.destroy());req.pipe(upstream);
});
server.listen(8080,'127.0.0.1',()=>console.log('Auth trial: http://localhost:8080'));
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close(()=>process.exit(0)));
