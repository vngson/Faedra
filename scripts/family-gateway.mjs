import {applications} from '../packages/navigation/src/apps.ts';
import {createServer,request as upstreamRequest} from 'node:http';
import {networkInterfaces} from 'node:os';
import {isIP} from 'node:net';
import {pathToFileURL} from 'node:url';
import {localPeer,localConfig,isLocalCookie} from '../packages/auth/src/local.ts';

export function allowedGatewayHost(host,port,interfaces=networkInterfaces()){
  const hosts=new Set(['localhost','127.0.0.1',...Object.values(interfaces).flatMap(rows=>(rows??[]).filter(row=>row.family==='IPv4'&&isIP(row.address)===4&&localPeer(row.address)).map(row=>row.address))]);
  return [...hosts].some(address=>host===`${address}:${port}`);
}
export function createFamilyGateway({port=4173,ports=Object.fromEntries(applications.map(app=>[app.id,app.port])),gatewayKey=localConfig().gatewayKey,interfaces=networkInterfaces}={}){
  const failures=new Map();
  const server=createServer((req,res)=>{
    const host=req.headers.host??'',peer=req.socket.remoteAddress??'',path=req.url??'/';
    const reject=(status=403)=>{res.writeHead(status,{'Cache-Control':'no-store','Content-Type':'application/json'});res.end(JSON.stringify({error:status===502?'Ứng dụng đang khởi động. Vui lòng thử lại.':'Yêu cầu không được phép.'}));};
    if(!localPeer(peer)||!allowedGatewayHost(host,port,interfaces())||!path.startsWith('/')||path.startsWith('//')||/[\\\r\n\x00]/.test(path))return reject();
    const origin=`http://${host}`;
    if(req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&req.headers.origin!==origin)||(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin!==origin))return reject();
    const pathname=new URL(path,origin).pathname;
    const app=applications.find(app=>app.prefix&&(pathname===app.prefix||pathname.startsWith(app.prefix+'/')))?.id||'home';
    if(req.method==='POST'&&/^\/auth\/action(?:\?|$)/.test(path)){
      const now=Date.now();for(const[k,v]of failures)if(now-v.at>=600000)failures.delete(k);
      const previous=failures.get(peer);if((previous?.count??0)>=40||(!previous&&failures.size>=1000))return reject(429);
      failures.set(peer,{count:(previous?.count??0)+1,at:previous?.at??now});
    }
    const headers={...req.headers};
    for(const name of Object.keys(headers))if(/^x-(faedra|aucora|perlora|forwarded)-/.test(name)||name==='forwarded')delete headers[name];
    Object.assign(headers,{host,'x-forwarded-host':host,'x-forwarded-proto':'http','x-forwarded-for':peer,'x-faedra-gateway':gatewayKey,'x-faedra-peer':peer});
    headers.cookie=String(req.headers.cookie??'').split(';').filter(c=>{const name=c.trim().split('=')[0];return isLocalCookie(name)||name==='PARAGLIDE_LOCALE';}).join('; ');
    delete headers.connection;delete headers.upgrade;
    const upstream=upstreamRequest({hostname:'127.0.0.1',port:ports[app],path,method:req.method,headers},response=>{
      const output={...response.headers,'cache-control':'private, no-store','referrer-policy':'same-origin','x-content-type-options':'nosniff'};
      if(output['set-cookie'])output['set-cookie']=output['set-cookie'].filter(c=>isLocalCookie(c.split('=')[0])||c.startsWith('PARAGLIDE_LOCALE='));
      if(output.location){
        const url=new URL(output.location,origin);
        if(url.origin!==origin&&!['localhost','127.0.0.1'].includes(url.hostname)){response.resume();return reject(502);}
        if(app==='perlora'&&!url.pathname.startsWith('/perlora')&&!url.pathname.startsWith('/auth/'))url.pathname='/perlora'+url.pathname;
        output.location=origin+url.pathname+url.search+url.hash;
      }
      res.writeHead(response.statusCode??502,output);response.pipe(res);
    });
    upstream.setTimeout(120000,()=>upstream.destroy());
    upstream.on('error',()=>{if(!res.headersSent)reject(502);else res.destroy();});
    req.on('aborted',()=>upstream.destroy());req.pipe(upstream);
  });
  server.on('upgrade',(req,socket,head)=>{
    const host=req.headers.host??'',peer=req.socket.remoteAddress??'',path=req.url??'/';
    const deny=()=>socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    if(!localPeer(peer)||!allowedGatewayHost(host,port,interfaces())||!path.startsWith('/')||path.startsWith('//')||/[\\\r\n\x00]/.test(path)||req.headers.origin!==`http://${host}`||req.headers.upgrade?.toLowerCase()!=='websocket')return deny();
    // Only Next development updates use WebSockets in this integration.
    const pathname=new URL(path,`http://${host}`).pathname;
    const application=applications.find(app=>pathname===app.prefix+'/_next/webpack-hmr');
    if(!application)return deny();
    const app=application.id;
    const headers={...req.headers};
    for(const name of Object.keys(headers))if(/^x-(faedra|aucora|perlora|forwarded)-/.test(name)||name==='forwarded')delete headers[name];
    Object.assign(headers,{host,'x-faedra-gateway':gatewayKey,'x-faedra-peer':peer});
    headers.cookie=String(req.headers.cookie??'').split(';').filter(c=>isLocalCookie(c.trim().split('=')[0])).join('; ');
    const upstream=upstreamRequest({hostname:'127.0.0.1',port:ports[app],path,method:'GET',headers});
    upstream.once('upgrade',(response,remote,remoteHead)=>{
      socket.write(`HTTP/1.1 ${response.statusCode} ${response.statusMessage}\r\n`+Object.entries(response.headers).map(([key,value])=>`${key}: ${value}`).join('\r\n')+'\r\n\r\n');
      if(remoteHead.length)socket.write(remoteHead);if(head.length)remote.write(head);
      remote.pipe(socket);socket.pipe(remote);remote.on('error',()=>socket.destroy());socket.on('error',()=>remote.destroy());socket.on('close',()=>remote.destroy());
    });
    upstream.once('response',response=>{response.resume();socket.end('HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\n\r\n');});
    upstream.once('error',()=>socket.destroy());socket.once('close',()=>upstream.destroy());upstream.end();
  });
  return server;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const port=Number(process.env.FAEDRA_LAN_PORT||4173);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Cổng Faedra không hợp lệ.');
  const server=createFamilyGateway({port});server.on('error',error=>{console.error(error.message);process.exitCode=1;});
  server.listen(port,'0.0.0.0',()=>{console.log(`Faedra: http://localhost:${port}`);for(const rows of Object.values(networkInterfaces()))for(const row of rows??[])if(row.family==='IPv4'&&!row.internal&&localPeer(row.address))console.log(`LAN: http://${row.address}:${port}`);});
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close());
}
