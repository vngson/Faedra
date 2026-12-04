import test from'node:test';import assert from'node:assert/strict';import{fileURLToPath}from'node:url';import{resolve}from'node:path';
import{processState,assertPrepared}from'../scripts/ecosystem-local.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)).replace(/\/$/,''),work=resolve(root,'.test-artifacts/phase5b/workspace');
const row={name:'home',pid:12345,token:'777',port:14173,cwd:work+'/apps/home'};
test('local lifecycle trusts exact recorded process identity and rejects malformed metadata',()=>{
 assert.equal(processState([row],()=>({token:'777',cwd:row.cwd}))[0].running,true);
 for(const identity of[()=>null,()=>({token:'888',cwd:row.cwd}),()=>({token:'777',cwd:'/tmp'})])assert.equal(processState([row],identity)[0].running,false);
 for(const rows of[[{...row,name:'unknown'}],[row,row],[{...row,port:4173}],[{...row,cwd:root+'/apps/home'}],[{...row,pid:-1}],[{...row,token:'no'}]])assert.throws(()=>processState(rows,()=>null));
});
test('local resume requires prepared trial, fixed origins and ownership; it never recreates it',()=>{
 const config={FAEDRA_AUTH_TRIAL:'1',FAEDRA_OWNERSHIP_TRIAL:'1',FAEDRA_TRIAL_ORIGIN:'http://localhost:8080',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:55431',FAEDRA_TRIAL_DATA_ROOT:work+'/data',LEXORA_DATABASE_PATH:work+'/data/lexora.sqlite'};
 assert.doesNotThrow(()=>assertPrepared(config,true,true));
 for(const[prepared,built]of[[false,false],[true,false],[false,true]])assert.throws(()=>assertPrepared(config,prepared,built));
 for(const changed of[{FAEDRA_OWNERSHIP_TRIAL:'0'},{FAEDRA_AUTH_TRIAL:'0'},{FAEDRA_TRIAL_ORIGIN:'https://example.test'},{NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co'},{FAEDRA_TRIAL_DATA_ROOT:'/tmp'},{LEXORA_DATABASE_PATH:root+'/apps/lexora/runtime/lexora.sqlite'}])assert.throws(()=>assertPrepared({...config,...changed},true,true));
});
