import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {environment} from '../scripts/family.mjs';

test('family refuses missing or empty databases without creating or replacing existing data',t=>{
  const parent=resolve('tmp');mkdirSync(parent,{recursive:true});const root=mkdtempSync(join(parent,'family-config-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
  const put=(file,content)=>{const path=join(root,file);mkdirSync(resolve(path,'..'),{recursive:true});writeFileSync(path,content);return path;};
  put('.test-artifacts/integration/config.json',JSON.stringify({ownerId:'11111111-1111-4111-8111-111111111111',gatewayKey:'a'.repeat(64)}));
  put('apps/perlora/.env','NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_test\nSUPABASE_SERVICE_ROLE_KEY=private-only-to-perlora\n');
  assert.throws(()=>environment(root),/Phục hồi checkpoint/);
  assert.equal(existsSync(join(root,'apps/home/runtime/faedra.sqlite')),false);
  const home=put('apps/home/runtime/faedra.sqlite','existing home'),aucora=put('apps/aucora/runtime/aucora.sqlite','');
  assert.throws(()=>environment(root),/Phục hồi checkpoint/);assert.equal(readFileSync(home,'utf8'),'existing home');assert.equal(readFileSync(aucora,'utf8'),'');
  writeFileSync(aucora,'existing learning');const config=environment(root);
  assert.equal(config.FAEDRA_DATABASE_PATH,home);assert.equal(config.AUCORA_DATABASE_PATH,aucora);assert.equal(config.FAEDRA_INTEGRATED,'1');
  assert.notEqual(config.SUPABASE_SERVICE_ROLE_KEY,'private-only-to-perlora');assert.equal(readFileSync(aucora,'utf8'),'existing learning');
});
