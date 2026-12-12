import {screenFromUrl} from '@faedra/navigation/browser';
import next from 'next';
import {getBackend} from './src/backend.ts';
import {createServer} from 'node:http';
import {lanInterfaces,lanAccess,loopback} from './lib/lan.js';
import { localConfig, requireLocalGateway, requestLocalSession, localCookieHeaders, isLocalCookie } from '@faedra/auth/local';
import { aucoraRequestPath, publicSharedPath, signSharedContext, proveLegacyLink, LinkConflict } from './src/shared-auth.ts';
const integrated=process.env.FAEDRA_INTEGRATED==='1';
if(integrated)localConfig();
const port=Number(process.env.PORT||(integrated?15173:5173));
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('PORT cần nằm trong 1024–65535');
const lan=!integrated&&!process.argv.includes('--local');process.env.AUCORA_LAN=lan?'1':'0';process.env.PORT=String(port);
const access=lan?lanAccess():null;
const application=next({dev:!process.argv.includes('--production'),dir:process.cwd(),hostname:lan?'0.0.0.0':'127.0.0.1',port});
// Keep the legacy startup workflow: immutable packs import idempotently; no account seeding.
getBackend().store.importLocalPacks();
await application.prepare();
const handler=application.getRequestHandler();
async function sharedRequest(req,res){
 const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'});res.end(JSON.stringify(body));};
 const headers=new Headers(Object.entries(req.headers).flatMap(([key,value])=>typeof value==='string'?[[key,value] as [string,string]]:[]));
 let trusted;
 try{trusted=requireLocalGateway(headers,!['GET','HEAD','OPTIONS'].includes(req.method||'GET'));}catch{return send(403,{error:'Nguồn truy cập không hợp lệ.'});}
 const path=aucoraRequestPath(req.url||'/'),pathname=path.split('?')[0],method=req.method||'GET';
 if(pathname==='/login'||pathname==='/index.html'){
  res.writeHead(303,{Location:pathname==='/login'?'/auth/login?returnTo=%2Faucora':'/aucora','Cache-Control':'private, no-store'});res.end();return;
 }
 try{
  const backend=getBackend(),publicPath=publicSharedPath(path);
  const session=publicPath?null:await requestLocalSession(headers);
  if(session?.changes.length)res.setHeader('Set-Cookie',localCookieHeaders(session.changes));
  if(session)req.headers.cookie=session.cookie;
  if(pathname==='/api/auth/logout'&&method==='POST'){
   await session!.client.auth.signOut({scope:'local'});
   const names=new Set((String(headers.get('cookie')||'')+';'+session!.cookie).split(';').map(cookie=>cookie.trim().split('=')[0]).filter(isLocalCookie));
   for(const cookie of session!.changes)if(isLocalCookie(cookie.name))names.add(cookie.name);
   res.setHeader('Set-Cookie',[...localCookieHeaders(session!.changes),...Array.from(names,name=>`${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)]);
   return send(200,{ok:true});
  }
  if(!publicPath&&!session?.user){
   if(pathname.startsWith('/api/'))return send(401,{error:'Vui lòng đăng nhập Faedra.'});
   res.writeHead(303,{Location:'/auth/login?returnTo='+encodeURIComponent('/aucora'+(path==='/'?'':path)),'Cache-Control':'private, no-store'});res.end();return;
  }
  let account=session?.user?backend.sharedLinks?.get(session.user.id):null;
  if(account&&!backend.store.db.prepare('SELECT 1 FROM accounts WHERE username=? AND profile_id=?').get(account.username,account.profileId))account=null;
  if(pathname==='/api/faedra/account'&&method==='GET')return send(200,{linked:!!account,account:account||null,needsLink:!account});
  if(pathname==='/api/faedra/link'&&method==='POST'){
   if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'Cần dữ liệu JSON.'});
   let size=0;const chunks:Buffer[]=[];
   for await(const chunk of req){size+=chunk.length;if(size>4096)return send(413,{error:'Dữ liệu vượt giới hạn.'});chunks.push(chunk);}
   let input;try{input=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return send(400,{error:'Dữ liệu JSON không hợp lệ.'});}
   const result=await proveLegacyLink(backend.legacyAuth,backend.sharedLinks!,session!.user!.id,trusted.peer,input);
   return send(result.status,result.status===200?{ok:true,account:result.account}:{error:'Không xác minh được tài khoản Aucora. Kiểm tra thông tin rồi thử lại.'});
  }
  if(!publicPath&&!account){
   if(pathname.startsWith('/api/'))return send(403,{error:'Cần liên kết hồ sơ Aucora hiện có.',needsLink:true});
   res.writeHead(303,{Location:'/auth/link-aucora','Cache-Control':'private, no-store'});res.end();return;
  }
  req.headers['x-faedra-context']=signSharedContext(session?.user?.id||null,account||null,String(req.headers.cookie||''),path,method);
  if(session?.user?.email)req.headers['x-faedra-email']=String(session.user.email);else delete req.headers['x-faedra-email'];
  req.headers['x-aucora-peer']='127.0.0.1';req.headers['x-aucora-path']=pathname;
  res.setHeader('Cache-Control','private, no-store');
  await handler(req,res);
 }catch(error){
  if(!res.headersSent)send(error instanceof LinkConflict?409:503,{error:error instanceof LinkConflict?error.message:'Chưa kết nối được dịch vụ đăng nhập. Vui lòng thử lại.'});
  else res.end();
 }
}
const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 if(integrated){await sharedRequest(req,res);return;}
 const host=req.headers.host||'',pathname=(req.url||'').split('?')[0],pageNavigation=['GET','HEAD'].includes(req.method||'')&&['/','/index.html','/login'].includes(pathname)&&req.headers['sec-fetch-mode']==='navigate'&&req.headers['sec-fetch-dest']==='document';
 if((access?!access.allowedHost(host,port):!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))||(req.headers.origin&&req.headers.origin!==`http://${host}`)||(req.headers['sec-fetch-site']==='cross-site'&&!pageNavigation)||(access?!access.allowedPeer(req.socket.remoteAddress):!loopback(req.socket.remoteAddress))){res.writeHead(403,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Chỉ chấp nhận truy cập cùng nguồn từ máy chủ hoặc mạng LAN đã chọn'}));return;}
 req.headers['x-aucora-peer']=req.socket.remoteAddress||'';
 req.headers['x-aucora-path']=pathname;
 if(pathname!=='/login'&&screenFromUrl('aucora',pathname,'',false)!==null&&getBackend().auth.enabled()&&!getBackend().auth.current(req)){res.writeHead(302,{Location:'/login','Cache-Control':'no-store'});res.end();return;}
 if(pathname==='/index.html'){res.writeHead(302,{Location:'/','Cache-Control':'no-store'});res.end();return;}
 try{await handler(req,res);}catch{if(!res.headersSent)res.writeHead(500);res.end();}
});
server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{console.log(`Aucora Next.js: http://localhost:${port}`);if(lan)for(const row of lanInterfaces())console.log(`LAN: http://${row.address}:${port}`);});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>{void application.close().finally(()=>process.exit(0));}));
