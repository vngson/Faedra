import test from 'node:test';
import assert from 'node:assert/strict';
import {createStore} from '../lib/store.ts';
import {handleApi} from '../lib/api.ts';
test('API rejects cross-origin, malformed, oversized and stale writes; supports backup',async()=>{
  const store=createStore(':memory:');
  const call=(method='GET',body?:string,headers:Record<string,string>={})=>handleApi(new Request('http://localhost:6173/api/state',{method,headers:{host:'localhost:6173',...(method==='GET'?{}:{origin:'http://localhost:6173','content-type':'application/json'}),...headers},body}),store);
  try{
    const response=await call(),initial=await response.json();assert.equal(response.status,200);
    assert.equal((await call('PUT',JSON.stringify(initial),{origin:'https://evil.example'})).status,403);
    assert.equal((await call('PUT',JSON.stringify(initial),{origin:''})).status,403);
    assert.equal((await call('GET',undefined,{host:'evil.example:6173'})).status,403);
    assert.equal((await call('PUT','{')).status,400);
    assert.equal((await call('PUT','null')).status,400);
    assert.equal((await call('PUT','{}',{'content-type':'text/plain'})).status,415);
    assert.equal((await call('PUT',' '.repeat(2_000_001))).status,413);
    assert.equal((await call('PUT',JSON.stringify(initial))).status,200);
    assert.equal((await call('PUT',JSON.stringify(initial))).status,409);
    assert.equal((await call('DELETE')).status,405);
    const backup=await handleApi(new Request('http://localhost:6173/api/state?download=1',{headers:{host:'localhost:6173'}}),store);
    assert.match(backup.headers.get('content-disposition')!,/attachment; filename="solora-/);assert.equal((await backup.json()).revision,1);
  }finally{store.close();}
});
test('integrated API fails closed without a trusted gateway',async()=>{
  const previous=process.env.FAEDRA_INTEGRATED;process.env.FAEDRA_INTEGRATED='1';
  const store=createStore(':memory:');
  try{assert.equal((await handleApi(new Request('http://localhost:6173/api/state',{headers:{host:'localhost:6173'}}),store)).status,403);}
  finally{store.close();if(previous===undefined)delete process.env.FAEDRA_INTEGRATED;else process.env.FAEDRA_INTEGRATED=previous;}
});
