import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Store } from '../lib/store.js';
export function importReferences(store){
  const manifest=JSON.parse(readFileSync(resolve(store.root,'content/reference/manifest.json'),'utf8')),result=[];
  for(const source of manifest.filter(s=>['cmudict','cc-cedict'].includes(s.id))){
    const bytes=readFileSync(resolve(store.root,source.path));
    if(createHash('sha256').update(bytes).digest('hex')!==source.sha256)throw Error(`Checksum sai: ${source.id}`);
    const previous=store.db.prepare('SELECT * FROM reference_imports WHERE source=?').get(source.id);
    if(previous?.checksum===source.sha256){result.push({source:source.id,count:previous.entry_count,unchanged:true});continue;}
    let count=0;
    store.transaction(()=>{
      store.db.prepare('DELETE FROM reference_entries WHERE source=?').run(source.id);
      const insert=store.db.prepare('INSERT INTO reference_entries VALUES(?,?,?)');
      for(const line of bytes.toString('utf8').split(/\r?\n/)){
        if(!line||line.startsWith('#'))continue;
        if(source.id==='cmudict'){
          const match=line.match(/^(\S+)\s+(.+)$/);if(!match)throw Error('Dòng CMUdict không hợp lệ');
          insert.run(source.id,match[1],JSON.stringify({word:match[1],arpabet:match[2].replace(/\s+#.*$/,'')}));
        }else{
          const match=line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/$/);if(!match)throw Error(`Dòng CEDICT không hợp lệ: ${line.slice(0,80)}`);
          insert.run(source.id,String(count),JSON.stringify({traditional:match[1],simplified:match[2],pinyin:match[3],glosses:match[4].split('/')}));
        }
        count++;
      }
      if(count<10000)throw Error('Dữ liệu tham chiếu quá ít: dừng import');
      store.db.prepare('INSERT OR REPLACE INTO reference_imports VALUES(?,?,?,?)').run(source.id,source.sha256,count,JSON.stringify(source));
    });
    result.push({source:source.id,count,unchanged:false});
  }
  return result;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const store=new Store();try{console.log(JSON.stringify(importReferences(store)));}finally{store.close();}
}
