import { existsSync, mkdirSync, openSync, closeSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
export async function copyDatabase(source,destination){
  const from=resolve(source),to=resolve(destination);
  if(!existsSync(from))throw Error('Không tìm thấy database nguồn');
  if(from===to||existsSync(to))throw Error('Chỉ khôi phục/sao lưu vào đường dẫn mới, không ghi đè');
  mkdirSync(dirname(to),{recursive:true});closeSync(openSync(to,'wx'));
  let db;
  try{db=new DatabaseSync(from,{readOnly:true});if(db.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Database nguồn không qua kiểm tra');if(!db.prepare('SELECT version FROM migrations WHERE version=1').get())throw Error('Schema chưa hỗ trợ');await backup(db,to);return to;}
  catch(e){unlinkSync(to);throw e;}finally{db?.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [, ,action,source,destination]=process.argv;
  if(!['backup','restore'].includes(action)||!source||!destination)throw Error('Dùng: node scripts/backup.mjs backup|restore nguồn.sqlite đích-mới.sqlite');
  console.log(await copyDatabase(source,destination));
}
