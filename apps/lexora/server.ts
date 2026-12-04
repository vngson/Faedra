import next from 'next';
import {getBackend} from './src/backend.ts';
import {createServer} from 'node:http';
import {lanInterfaces,lanAccess,loopback} from './lib/lan.js';
const port=Number(process.env.PORT||5173);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('PORT cần nằm trong 1024–65535');
const lan=!process.argv.includes('--local');process.env.LEXORA_LAN=lan?'1':'0';process.env.PORT=String(port);
const access=lan?lanAccess():null;
const application=next({dev:!process.argv.includes('--production'),dir:process.cwd(),hostname:lan?'0.0.0.0':'127.0.0.1',port});
// Keep the legacy startup workflow: immutable packs import idempotently; no account seeding.
getBackend().store.importLocalPacks();
await application.prepare();
const handler=application.getRequestHandler();
const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 const host=req.headers.host||'',pathname=(req.url||'').split('?')[0],pageNavigation=['GET','HEAD'].includes(req.method||'')&&['/','/index.html','/login'].includes(pathname)&&req.headers['sec-fetch-mode']==='navigate'&&req.headers['sec-fetch-dest']==='document';
 if((access?!access.allowedHost(host,port):!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))||(req.headers.origin&&req.headers.origin!==`http://${host}`)||(req.headers['sec-fetch-site']==='cross-site'&&!pageNavigation)||(access?!access.allowedPeer(req.socket.remoteAddress):!loopback(req.socket.remoteAddress))){res.writeHead(403,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Chỉ chấp nhận truy cập cùng nguồn từ máy chủ hoặc mạng LAN đã chọn'}));return;}
 req.headers['x-lexora-peer']=req.socket.remoteAddress||'';
 req.headers['x-lexora-path']=pathname;
 if(pathname==='/'&&getBackend().auth.enabled()&&!getBackend().auth.current(req)){res.writeHead(302,{Location:'/login','Cache-Control':'no-store'});res.end();return;}
 if(pathname==='/index.html'){res.writeHead(302,{Location:'/','Cache-Control':'no-store'});res.end();return;}
 try{await handler(req,res);}catch{if(!res.headersSent)res.writeHead(500);res.end();}
});
server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{console.log(`Lexora Next.js: http://localhost:${port}`);if(lan)for(const row of lanInterfaces())console.log(`LAN: http://${row.address}:${port}`);});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>{void application.close().finally(()=>process.exit(0));}));
