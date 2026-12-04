import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Store} from '../lib/store.js';

export function seedFamily(store){
  const defaults=[
    {name:'sonvn',preferences:{language:'en',level:'pre-a1',goal:'both'}},
    {name:'ái kỷ',preferences:{language:'zh',level:'pinyin-foundation',goal:'both'}}
  ];
  return store.transaction(()=>defaults.map(person=>{
    const existing=store.profiles().find(p=>p.name.normalize('NFC').toLocaleLowerCase('vi')===person.name);
    return existing||store.createProfile(person.name,person.preferences);
  }));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
  const store=new Store(resolve(root,'runtime/lexora.sqlite'),root);
  try{console.log(JSON.stringify(seedFamily(store),null,2));}finally{store.close();}
}
