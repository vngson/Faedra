import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {allowedGatewayHost,createFamilyGateway} from '../scripts/family-gateway.mjs';
const interfaces=()=>({wifi:[{family:'IPv4',address:'192.168.1.8'}]});
test('LAN gateway accepts only actual interface hosts',()=>{
  for(const host of ['localhost:4173','127.0.0.1:4173','192.168.1.8:4173'])assert.ok(allowedGatewayHost(host,4173,interfaces()));
  for(const host of ['192.168.1.9:4173','evil.test:4173','8.8.8.8:4173','192.168.1.8:9999'])assert.equal(allowedGatewayHost(host,4173,interfaces()),false);
});
test('gateway strips spoofed identity, preserves ranges, scopes cookies and blocks cross-origin writes',async t=>{
  let received;
  const backend=createServer((req,res)=>{received=req.headers;res.writeHead(206,{'Content-Range':'bytes 0-3/10','Set-Cookie':['faedra-local-auth=one; Path=/; HttpOnly','other=secret; Path=/']});res.end('test');});
  await new Promise(r=>backend.listen(0,'127.0.0.1',r));
  const gateway=createFamilyGateway({port:4173,ports:{home:backend.address().port,perlora:backend.address().port,lexora:backend.address().port,nodora:backend.address().port},gatewayKey:'a'.repeat(64),interfaces});
  await new Promise(r=>gateway.listen(0,'127.0.0.1',r));
  t.after(()=>Promise.all([new Promise(r=>gateway.close(r)),new Promise(r=>backend.close(r))]));
  const call=(headers={},method='GET',path='/lexora/assets/test.pdf')=>new Promise((resolve,reject)=>{const req=request({hostname:'127.0.0.1',port:gateway.address().port,path,method,headers:{Host:'192.168.1.8:4173',...headers}},res=>{let body='';res.on('data',c=>body+=c);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body}));});req.on('error',reject);req.end();});
  const response=await call({'x-faedra-context':'forged','x-faedra-gateway':'bad','cookie':'faedra-local-auth=one; lexora-session=bad','range':'bytes=0-3'});
  assert.equal(response.status,206);assert.equal(response.headers['content-range'],'bytes 0-3/10');assert.equal(response.body,'test');
  assert.equal(received['x-faedra-gateway'],'a'.repeat(64));assert.equal(received['x-faedra-context'],undefined);assert.equal(received.cookie,'faedra-local-auth=one');assert.equal(received.range,'bytes=0-3');
  assert.equal(response.headers['set-cookie'].length,1);
  assert.equal((await call({},'GET','/nodora/api/state')).status,206);
  assert.equal((await call({Origin:'http://evil.test'},'POST')).status,403);
  assert.equal((await call({},'POST')).status,403);
  assert.equal((await call({Host:'evil.test:4173'})).status,403);
});

test('development WebSocket tunnel only permits same-origin Next HMR and strips identity hints',async t=>{
  let received;const sockets=new Set();
  const backend=createServer();backend.on('upgrade',(req,socket)=>{
    received=req.headers;sockets.add(socket);socket.on('error',()=>{});
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n');
    socket.on('data',chunk=>socket.write(chunk));
  });
  await new Promise(r=>backend.listen(0,'127.0.0.1',r));
  const gateway=createFamilyGateway({port:4173,ports:{home:backend.address().port,perlora:backend.address().port,lexora:backend.address().port,nodora:backend.address().port},gatewayKey:'a'.repeat(64),interfaces});
  await new Promise(r=>gateway.listen(0,'127.0.0.1',r));
  t.after(()=>{for(const socket of sockets)socket.destroy();gateway.closeAllConnections();backend.closeAllConnections();return Promise.all([new Promise(r=>gateway.close(r)),new Promise(r=>backend.close(r))]);});
  const upgrade=(path,origin='http://192.168.1.8:4173')=>new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port:gateway.address().port,path,headers:{Host:'192.168.1.8:4173',Origin:origin,Connection:'Upgrade',Upgrade:'websocket','x-faedra-context':'forged',Cookie:'faedra-local-auth=one; other=two'}},res=>{res.resume();resolve({status:res.statusCode});});
    req.once('upgrade',(res,socket)=>{sockets.add(socket);resolve({status:res.statusCode,socket});});req.once('error',reject);req.end();
  });
  const response=await upgrade('/perlora/_next/webpack-hmr');assert.equal(response.status,101);
  assert.equal(received['x-faedra-context'],undefined);assert.equal(received['x-faedra-gateway'],'a'.repeat(64));assert.equal(received.cookie,'faedra-local-auth=one');
  const echo=new Promise(resolve=>response.socket.once('data',chunk=>resolve(chunk.toString())));response.socket.write('ping');assert.equal(await echo,'ping');response.socket.destroy();
  assert.equal((await upgrade('/lexora/api/private')).status,403);
  assert.equal((await upgrade('/_next/webpack-hmr','http://evil.test')).status,403);
});
