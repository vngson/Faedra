import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {createStore} from '../lib/store.ts';
import {handleApi} from '../lib/api.ts';
import {initialFamily,saveFamilyMember,familyLayout,moveSibling} from '../lib/family-tree.ts';

test('family changes survive a restart, reject stale updates and round-trip through backups',async()=>{
  mkdirSync('.test-artifacts',{recursive:true});
  const dir=mkdtempSync(join(process.cwd(),'.test-artifacts/family-'));
  const file=join(dir,'family.sqlite');
  let store=createStore(file);
  const request=(path:string,body?:unknown)=>handleApi(new Request('http://localhost:14173/api/'+path,{
    method:body===undefined?'GET':path==='family'?'PUT':'POST',
    headers:{host:'localhost:14173','Content-Type':'application/json'},body:JSON.stringify(body)
  }),store);
  const read=async()=> (await request('state')).json();
  try{
    const legacy=await read();
    const added=saveFamilyMember(initialFamily,{id:5,name:'Con',relation:'child',role:'Thành viên',color:4},[{type:'daughter',targetId:1},{type:'daughter',targetId:2}]);
    const members=moveSibling(added,familyLayout(added).siblingsById.get(5)!,5,-1);
    assert.equal((await request('family',{revision:0,members})).status,200);
    store.close();
    store=createStore(file);
    const backup=await (await request('backup')).json();
    assert.deepEqual(backup.family,{revision:1,members});
    assert.equal((await request('family',{revision:0,members:[]})).status,409);
    for(const connections of [[{type:'child',targetId:999}],[{type:'child',targetId:1}],[{type:'unknown',targetId:2}]]){
      assert.equal((await request('family',{revision:1,members:[{...members[0],connections},...members.slice(1)]})).status,400);
    }
    assert.deepEqual(await read(),backup);
    assert.equal((await request('restore',legacy)).status,200);
    assert.deepEqual((await read()).family,backup.family);
    assert.equal((await request('family',{revision:1,members:[]})).status,200);
    store.close();
    store=createStore(file);
    assert.deepEqual((await read()).family,{revision:2,members:[]});
    assert.equal((await request('restore',backup)).status,200);
    assert.deepEqual((await read()).family,{revision:3,members});
  }finally{store.close();rmSync(dir,{recursive:true,force:true});}
});
