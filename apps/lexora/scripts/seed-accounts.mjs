import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Store} from '../lib/store.js';
import {accountAuth} from '../lib/auth.js';
import {seedFamily} from './seed-family.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const store=new Store(resolve(root,'runtime/lexora.sqlite'),root);
try{
  const profiles=seedFamily(store),auth=accountAuth(store.db);
  console.log(JSON.stringify(store.transaction(()=>profiles.map((profile,i)=>({...auth.seed(i===0?'sonvn':'aiky',profile.id),name:profile.name}))),null,2));
}finally{store.close();}
