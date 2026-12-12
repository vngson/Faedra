import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {request} from 'node:http';
import {createApp} from '../server.mjs';
import {lanAccess,lanInterfaces,sameSubnet} from '../lib/lan.js';
import {newAttemptId} from '../learning.ts';
const config=()=>({address:'192.168.34.102',interfaces:()=>[{address:'192.168.34.102',cidr:'192.168.34.102/24'}]});

test('LAN follows current host IP and allows routed private networks without per-subnet configuration',()=>{
 let rows=[{address:'192.168.34.102',cidr:'192.168.34.102/24'}];
 const a=lanAccess({...config(),interfaces:()=>rows});
 for(const ip of ['192.168.34.1','::ffff:192.168.3.44','192.168.1.2','192.168.0.250','10.0.0.1','172.16.1.2','127.0.0.1','100.124.208.70','100.127.255.254'])assert.equal(a.allowedPeer(ip),true,ip);
 for(const ip of ['8.8.8.8','100.63.255.255','100.128.0.0','169.254.1.2','172.32.1.2','192.168.1.999'])assert.equal(a.allowedPeer(ip),false,ip);
 assert.equal(a.allowedHost('192.168.34.102:5173',5173),true);
 rows=[{address:'192.168.1.14',cidr:'192.168.1.14/24'}];
 assert.equal(a.allowedPeer('192.168.1.2'),true);assert.equal(a.allowedPeer('192.168.34.2'),true);
 assert.equal(a.allowedHost('192.168.1.14:5173',5173),true);assert.equal(a.allowedHost('192.168.34.102:5173',5173),false);
 assert.equal(a.allowedHost('192.168.1.14:9999',5173),false);assert.equal(a.allowedHost('evil.example:5173',5173),false);
 assert.equal(a.allowedHost('192.168.1.99:5173',5173),false);
 rows=[];assert.equal(a.allowedHost('192.168.1.14:5173',5173),false);assert.equal(a.allowedPeer('192.168.1.2'),true);assert.equal(a.allowedPeer('127.0.0.1'),true);
 assert.equal(sameSubnet('192.168.0.1','192.168.0.0/24'),true);assert.equal(sameSubnet('192.168.1.1','192.168.0.0/24'),false);
});
test('LAN discovery includes private and Tailscale ranges but excludes public, link-local, loopback and IPv6 addresses',()=>{
 const row=(address,extra={})=>({address,cidr:address+'/24',family:'IPv4',internal:false,...extra});
 const rows=lanInterfaces({wifi:[row('192.168.1.14'),row('10.1.1.5'),row('172.16.1.4'),row('172.32.1.4'),row('100.124.208.70'),row('100.200.1.2'),row('169.254.1.2'),row('8.8.8.8'),row('127.0.0.1',{internal:true}),row('::1',{family:'IPv6'}),row('192.168.1.999')]});
 assert.deepEqual(rows.map(r=>r.address),['192.168.1.14','10.1.1.5','172.16.1.4','100.124.208.70']);
});
test('LAN opens directly without a code or cookie and retains same-origin and file access checks',async t=>{
 const c=config(),{server}=createApp({database:':memory:',lan:c});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const port=server.address().port,base=`http://127.0.0.1:${port}`,host=c.address+':'+port,headers={Host:host};
 const lanRequest=(path,options={})=>new Promise((resolve,reject)=>{const req=request(base+path,{method:options.method||'GET',headers:{...headers,...options.headers}},res=>{let text='';res.setEncoding('utf8');res.on('data',chunk=>text+=chunk);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,text}));});req.on('error',reject);req.end(options.body);});
 const page=await lanRequest('/');assert.equal(page.status,200);assert.match(page.text,/<title>Aucora/);assert.doesNotMatch(page.text,/Mã truy cập gia đình/);
 assert.equal((await lanRequest('/api/catalog')).status,200);
 assert.equal((await lanRequest('/api/profiles')).status,200);
 assert.equal((await lanRequest('/api/backup')).status,200);
 assert.equal((await lanRequest('/runtime/aucora.sqlite')).status,404);
 assert.equal((await lanRequest('/api/lan-login',{method:'POST'})).status,404);
 assert.equal((await lanRequest('/api/profiles',{headers:{Origin:'http://evil.example'}})).status,403);
 assert.equal((await lanRequest('/api/profiles',{headers:{Host:'evil.example:'+port}})).status,403);
 assert.equal((await lanRequest('/api/profiles',{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
 assert.equal((await fetch(base+'/api/catalog')).status,200,'Localhost remains usable without family login');
});
test('page links from other sites open without allowing cross-site API, frames or writes',async t=>{
 for(const lan of [null,config()]){
  const {server}=createApp({database:':memory:',lan});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
  const port=server.address().port,base=`http://127.0.0.1:${port}`,headers={Host:(lan?lan.address:'127.0.0.1')+':'+port,'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document'};
  const open=(path,options={})=>new Promise((resolve,reject)=>{const req=request(base+path,{method:options.method||'GET',headers:{...headers,...options.headers}},res=>{res.resume();res.on('end',()=>resolve({status:res.statusCode}));});req.on('error',reject);req.end();});
  for(const path of ['/','/index.html','/login','/?from=chat'])for(const method of ['GET','HEAD'])assert.equal((await open(path,{method})).status,200,`${path} ${method}`);
  for(const path of ['/api/profiles','/api/backup','/api/auth/me','/styles.css','/runtime/aucora.sqlite'])assert.equal((await open(path)).status,403,path);
  assert.equal((await open('/api/profiles',{method:'POST'})).status,403);
  assert.equal((await open('/login',{method:'POST'})).status,403);
  for(const extra of [{'Sec-Fetch-Dest':'iframe'},{'Sec-Fetch-Mode':'cors'},{Origin:'https://evil.example'},{Host:'evil.example:'+port}])assert.equal((await open('/',{headers:extra})).status,403);
 }
});

test('attempt UUIDs work over LAN HTTP where randomUUID is unavailable',()=>{
 const insecure={getRandomValues:array=>webcrypto.getRandomValues(array)},ids=Array.from({length:100},()=>newAttemptId(insecure));
 assert.equal(new Set(ids).size,100);for(const id of ids)assert.match(id,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
});
