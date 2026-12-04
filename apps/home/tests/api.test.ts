import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStore} from '../lib/store.ts';
import {handleApi} from '../lib/api.ts';
test('Route Handler preserves CRUD/backup contracts and rejects malformed or oversized restores atomically',async()=>{
 const store=createStore(':memory:');
 const request=(path:string,method='GET',body?:unknown,extra:Record<string,string>={})=>handleApi(new Request('http://localhost:14173/api/'+path,{method,headers:{host:'localhost:14173',...(body===undefined?{}:{'Content-Type':'application/json'}),...extra},body:body===undefined?undefined:JSON.stringify(body)}),store);
 try{
  const created=await request('tasks','POST',{title:'Lịch gia đình',due:'2026-12-04',note:'Giữ nguyên dấu tiếng Việt'});assert.equal(created.status,200);const {id}=await created.json();
  assert.equal((await request('tasks/'+id,'PUT',{title:'Lịch gia đình',done:true})).status,200);
  const response=await request('backup');assert.match(response.headers.get('Content-Disposition')||'',/attachment/);const snapshot=await response.json();assert.equal(snapshot.tasks[0].done,true);
  assert.equal((await request('restore','POST',{...snapshot,tasks:[...snapshot.tasks,...snapshot.tasks]})).status,400);assert.deepEqual(await(await request('state')).json(),snapshot);
  assert.equal((await request('restore','POST',{...snapshot,apps:[{...snapshot.apps[0],url:'javascript:alert(1)'}]})).status,400);assert.deepEqual(await(await request('state')).json(),snapshot);
  assert.equal((await request('tasks/'+id,'DELETE')).status,200);assert.equal((await request('restore','POST',snapshot)).status,200);assert.deepEqual(await(await request('state')).json(),snapshot);
  assert.equal((await request('tasks','POST',{title:' '})).status,400);assert.equal((await request('tasks/absent','PUT',{title:'Không có'})).status,404);
  const app=await(await request('apps','POST',{name:'App mới',url:'https://example.com',icon:'home'})).json();assert.equal((await request('apps/'+app.id,'PUT',{name:'Đã đổi',url:'http://localhost:3456'})).status,200);assert.equal((await request('apps/'+app.id,'DELETE')).status,200);
  assert.equal((await request('restore','POST',{value:'x'.repeat(2_000_001)})).status,413);
  const malformed=await handleApi(new Request('http://localhost:14173/api/restore',{method:'POST',headers:{host:'localhost:14173','Content-Type':'application/json'},body:'{'}),store);assert.equal(malformed.status,400);
  assert.equal((await request('state','GET',undefined,{host:'evil.example:14173'})).status,403);assert.equal((await request('state','GET',undefined,{origin:'http://evil.example'})).status,403);assert.equal((await request('state','GET',undefined,{'sec-fetch-site':'cross-site'})).status,403);
  assert.equal((await request('restore','POST',{}, {'Content-Type':'text/plain'})).status,415);
 }finally{store.close();}
});
