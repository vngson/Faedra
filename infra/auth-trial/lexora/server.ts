import next from 'next';
import{createServer}from'node:http';
import{getBackend}from'./src/backend.ts';
import{requireGateway,requestSession,cookieHeaders,signContext,TRIAL_ORIGIN}from'@faedra/auth';
import{learnerScope,AccessDenied}from'@faedra/auth/ownership';
const port=15173;process.env.PORT=String(port);process.env.LEXORA_LAN='0';
const application=next({dev:false,dir:process.cwd(),hostname:'127.0.0.1',port});
getBackend().store.importLocalPacks();await application.prepare();const handler=application.getRequestHandler();
const server=createServer(async(req,res)=>{
 const headers=new Headers(Object.entries(req.headers).flatMap(([k,v])=>typeof v==='string'?[[k,v]]:[]));
 try{requireGateway(headers,!['GET','HEAD','OPTIONS'].includes(req.method??'GET'));}catch{res.writeHead(403);res.end();return;}
 const path=new URL(req.url??'/',TRIAL_ORIGIN).pathname.replace(/^\/lexora(?=\/|$)/,'')||'/';
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  const publicPath=path.startsWith('/_next/')||['/styles.css','/components.css','/login','/api/auth/login','/assets/logo.svg','/assets/favicon.svg','/assets/logo.png','/assets/emblem.webp','/assets/heritage-pattern.svg'].includes(path)||/^\/assets\/fonts\/BeVietnamPro-(Regular|Medium|SemiBold|Bold)\.ttf$/.test(path);
  const session=await requestSession(headers);
  if(session.changes.length)res.setHeader('Set-Cookie',cookieHeaders(session.changes));
  req.headers.cookie=session.cookie;
  let scope;
  if(session.user&&process.env.FAEDRA_OWNERSHIP_TRIAL==='1'&&!publicPath){
   const target=path.match(/^\/api\/profiles\/([^/]+)/)?.[1];
   scope=await learnerScope(session.client,session.user.id,target,!['GET','HEAD'].includes(req.method??'GET'));
  }else if(session.user&&process.env.FAEDRA_OWNERSHIP_TRIAL==='1'&&path==='/')scope=await learnerScope(session.client,session.user.id);
  req.headers['x-faedra-context']=signContext(session.user,session.cookie,path,scope);
  req.headers['x-lexora-peer']='127.0.0.1';req.headers['x-lexora-path']=path;
  if(!session.user&&!publicPath){res.writeHead(path.startsWith('/api/')?401:303,path.startsWith('/api/')?{'Content-Type':'application/json'}:{Location:'/auth/login?returnTo='+encodeURIComponent('/lexora'+(path==='/'?'':path))});res.end(JSON.stringify({error:'Vui lòng đăng nhập.'}));return;}
  await handler(req,res);
 }catch(error){if(!res.headersSent)res.writeHead(error instanceof AccessDenied?403:503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:error instanceof AccessDenied?'Không có quyền truy cập hồ sơ hoặc ứng dụng.':'Dịch vụ quyền local chưa sẵn sàng.'}));}
});
server.listen(port,'127.0.0.1',()=>console.log('Lexora auth trial ready'));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>void application.close().finally(()=>process.exit(0))));
