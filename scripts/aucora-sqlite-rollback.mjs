import{readFileSync,existsSync,openSync,closeSync}from'node:fs';
import{DatabaseSync}from'node:sqlite';
import assert from'node:assert/strict';
const identifier=value=>{assert.match(value,/^[a-z_]+$/);return '"'+value+'"';};
export function rollbackSchema(previous){
 if(!existsSync(previous))return readFileSync(new URL('../infra/auth-trial/aucora/rollback-schema.sql',import.meta.url),'utf8');
 const db=new DatabaseSync(previous,{readOnly:true});try{return db.prepare("select sql from sqlite_master where sql is not null and type in('table','index') order by type desc,name").all().map(r=>r.sql+';').join('\n');}finally{db.close();}
}
export function writeSqliteRollback(path,snapshot,schema){
 // Never overwrite an existing checkpoint or source database.
 closeSync(openSync(path,'wx',0o600));const db=new DatabaseSync(path);
 try{
  db.exec('pragma foreign_keys=off;begin;'+schema);
  const actualTables=db.prepare("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name").all().map(r=>r.name);
  assert.deepEqual(Object.keys(snapshot).sort(),actualTables,'Rollback schema does not match PostgreSQL tables');
  for(const[table,value]of Object.entries(snapshot)){
   const columns=value.columns;assert.deepEqual(db.prepare('pragma table_info('+identifier(table)+')').all().map(c=>c.name),columns,'Rollback schema columns differ: '+table);
   const insert=db.prepare('insert into '+identifier(table)+'(rowid,'+columns.map(identifier).join(',')+') values('+columns.concat('_order').map(()=>'?').join(',')+')');
   for(const row of value.rows)insert.run(row._order,...columns.map(c=>row[c]));
  }
  assert.equal(db.prepare('pragma foreign_key_check').all().length,0,'Rollback foreign keys invalid');
  assert.equal(db.prepare('pragma quick_check').get().quick_check,'ok');db.exec('commit;');
 }catch(error){db.exec('rollback;');throw error;}finally{db.close();}
}
