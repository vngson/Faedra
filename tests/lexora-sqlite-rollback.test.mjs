import test from'node:test';import assert from'node:assert/strict';
import{mkdtempSync,rmSync,existsSync}from'node:fs';import{tmpdir}from'node:os';import{join,resolve,sep}from'node:path';import{DatabaseSync}from'node:sqlite';
import{Store}from'../apps/lexora/lib/store.ts';import{accountAuth}from'../apps/lexora/lib/auth.ts';
import{rollbackSchema,writeSqliteRollback}from'../scripts/lexora-sqlite-rollback.mjs';
const root=resolve('apps/lexora'),plain=value=>JSON.parse(JSON.stringify(value));
function snapshot(db){return Object.fromEntries(db.prepare("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name").all().map(({name})=>[name,{columns:db.prepare('pragma table_info('+name+')').all().map(c=>c.name),rows:plain(db.prepare('select rowid as _order,* from '+name+' order by rowid').all())}]));}
function schema(db){return db.prepare("select name,type,sql from sqlite_master where sql is not null and type in('table','index') order by type desc,name").all();}
function setup(t,path=':memory:'){const store=new Store(path,root);accountAuth(store.db);t.after(()=>store.close());return store;}
function directory(t){const path=mkdtempSync(join(tmpdir(),'lexora-rollback-')),closers=[];t.after(()=>{for(const close of closers.reverse())close();assert.ok(resolve(path).startsWith(resolve(tmpdir())+sep+'lexora-rollback-'));rmSync(path,{recursive:true,force:true});});return {path,after:close=>closers.push(close)};}
test('versioned rollback schema exactly matches current SQLite tables, constraints and indexes',t=>{
 const store=setup(t),db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(rollbackSchema('/missing-prior-sqlite'));assert.deepEqual(schema(db),schema(store.db));
});
test('cold rollback restores all rows, raw values and rowids without the old SQLite file',t=>{
 const scope=directory(t),dir=scope.path,store=setup(scope),id=store.createProfile('Hồ sơ 🏡').id;
 store.db.prepare('insert into attempts(rowid,id,profile_id,question_id,correct,hinted,occurred_on,response,import_key,created_at) values(?,?,?,?,?,?,?,?,?,?)').run(103,'a-late',id,'legacy.question',1,0,'2026-12-04',null,'raw-import','2026-12-04T00:00:00.000Z');
 store.db.prepare('insert into attempts(rowid,id,profile_id,question_id,correct,hinted,occurred_on,response,import_key,created_at) values(?,?,?,?,?,?,?,?,?,?)').run(7,'a-early',id,'legacy.question',0,1,'2026-12-03','"Đáp án ü"',null,'2026-12-03T00:00:00.000Z');
 store.db.prepare('insert into legacy_imports values(?,?,?,?,?)').run('checksum',id,'{ "history" : [] }','{"verified":false}','2026-12-04T00:00:00Z');
 const expected=snapshot(store.db),previous=join(dir,'missing.sqlite'),target=join(dir,'restored.sqlite');assert.equal(existsSync(previous),false);
 writeSqliteRollback(target,expected,rollbackSchema(previous));const restored=new DatabaseSync(target,{readOnly:true});scope.after(()=>restored.close());assert.deepEqual(snapshot(restored),expected);assert.deepEqual(schema(restored),schema(store.db));assert.equal(existsSync(previous),false);
});
test('existing custom indexes are preserved; rollback never overwrites a checkpoint',t=>{
 const scope=directory(t),dir=scope.path,store=setup(scope,join(dir,'previous.sqlite'));store.db.exec('create index custom_progress_day on attempts(occurred_on)');const expected=snapshot(store.db),target=join(dir,'restored.sqlite');writeSqliteRollback(target,expected,rollbackSchema(join(dir,'previous.sqlite')));const restored=new DatabaseSync(target,{readOnly:true});scope.after(()=>restored.close());assert.deepEqual(schema(restored),schema(store.db));assert.throws(()=>writeSqliteRollback(target,expected,rollbackSchema(join(dir,'previous.sqlite'))),{code:'EEXIST'});
});
test('rollback rejects schema drift and orphan progress before commit',t=>{
 const scope=directory(t),dir=scope.path,store=setup(scope),rows=snapshot(store.db),sql=rollbackSchema('/missing-prior-sqlite');rows.profiles.columns.push('unexpected_column');assert.throws(()=>writeSqliteRollback(join(dir,'drift.sqlite'),rows,sql),/columns differ/);
 const orphan=snapshot(store.db);orphan.attempts.rows=[{_order:1,id:'orphan',profile_id:'missing-owner',question_id:'old-question',correct:1,hinted:0,occurred_on:'2026-12-04',response:null,import_key:null,created_at:'2026-12-04T00:00:00Z'}];assert.throws(()=>writeSqliteRollback(join(dir,'orphan.sqlite'),orphan,sql),/foreign keys invalid/);
});
