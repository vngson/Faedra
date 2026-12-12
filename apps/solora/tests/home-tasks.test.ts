import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readHomeTasks} from '../lib/home-tasks.ts';

test('Home bridge preserves gateway Host and refuses redirects, invalid JSON and oversized responses',async()=>{
  let mode='ok',receivedHost='',receivedCookie='';
  const server=createServer((req,res)=>{
    receivedHost=req.headers.host??'';receivedCookie=req.headers.cookie??'';
    if(mode==='redirect'){res.writeHead(302,{Location:'https://example.invalid/'});res.end();return;}
    res.setHeader('Content-Type','application/json');
    res.end(mode==='invalid'?'{':mode==='large'?'x'.repeat(2_000_001):JSON.stringify({tasks:[]}));
  });
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=(server.address() as {port:number}).port;
  const headers=new Headers({host:'localhost:4173','x-forwarded-host':'localhost:4173',cookie:'test-session=fixture'});
  try{
    assert.deepEqual(await readHomeTasks(headers,port),[]);
    assert.equal(receivedHost,'localhost:4173');assert.equal(receivedCookie,'test-session=fixture');
    for(mode of ['redirect','invalid','large'])await assert.rejects(readHomeTasks(headers,port));
  }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
