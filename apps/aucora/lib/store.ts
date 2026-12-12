import type {SqlDatabase,ContentEntity,Profile} from './types.ts';
import { DatabaseSync, backup } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { assert, validId, validatePack, hash, grade, lessonView } from './content.ts';
import { initLearning,scheduleReview,validDay,extraProgress,restoreExtra,learningPath } from './learning-store.ts';
import { initStudy4 } from './study4-tutor.ts';

const json=value=>JSON.stringify(value);
const parse=row=>row?JSON.parse(row.data):null;
const today=()=>new Date().toLocaleDateString('en-CA');
const tables=['objectives','lexemes','examples','grammar','passages','lessons','exercises'];
export class Store {
  root: string;
  db: SqlDatabase;
  curriculum: ContentEntity;
  constructor(path='runtime/aucora.sqlite',root=resolve('.')) {
    this.root=root;
    if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
    this.db=new DatabaseSync(path,{timeout:5000}) as unknown as SqlDatabase;
    this.db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
    this.db.function('fold_text',{deterministic:true},value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d'));
    this.db.exec(`CREATE TABLE IF NOT EXISTS migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS packs(id TEXT NOT NULL, version TEXT NOT NULL, checksum TEXT NOT NULL, data TEXT NOT NULL, imported_at TEXT NOT NULL, PRIMARY KEY(id,version));
      CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY,name TEXT NOT NULL,preferences TEXT NOT NULL,created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,profile_id TEXT NOT NULL REFERENCES profiles(id),question_id TEXT NOT NULL,correct INTEGER NOT NULL,hinted INTEGER NOT NULL,occurred_on TEXT NOT NULL,response TEXT,import_key TEXT,created_at TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS attempts_profile ON attempts(profile_id,question_id);
      CREATE TABLE IF NOT EXISTS bookmarks(profile_id TEXT NOT NULL REFERENCES profiles(id),question_id TEXT NOT NULL,PRIMARY KEY(profile_id,question_id));
      CREATE TABLE IF NOT EXISTS legacy_imports(checksum TEXT PRIMARY KEY,profile_id TEXT NOT NULL REFERENCES profiles(id),raw_data TEXT NOT NULL,report TEXT NOT NULL,created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS lesson_completion(profile_id TEXT NOT NULL REFERENCES profiles(id),lesson_id TEXT NOT NULL,completed_at TEXT NOT NULL,PRIMARY KEY(profile_id,lesson_id));
      CREATE TABLE IF NOT EXISTS reference_entries(source TEXT NOT NULL,entry_key TEXT NOT NULL,data TEXT NOT NULL,PRIMARY KEY(source,entry_key));
      CREATE INDEX IF NOT EXISTS reference_lookup ON reference_entries(source,entry_key);
      CREATE TABLE IF NOT EXISTS reference_imports(source TEXT PRIMARY KEY,checksum TEXT NOT NULL,entry_count INTEGER NOT NULL,metadata TEXT NOT NULL);`);
    for(const table of tables)this.db.exec(`CREATE TABLE IF NOT EXISTS ${table}(id TEXT PRIMARY KEY,pack_id TEXT NOT NULL,language TEXT,level TEXT,data TEXT NOT NULL);`);
    this.db.exec('CREATE INDEX IF NOT EXISTS lessons_scope ON lessons(language,level);CREATE INDEX IF NOT EXISTS exercises_scope ON exercises(language,level);');
    this.db.prepare('INSERT OR IGNORE INTO migrations VALUES(1,?)').run(new Date().toISOString());
    initLearning(this);
    initStudy4(this);
    this.curriculum=JSON.parse(readFileSync(resolve(root,'content/curriculum.json'),'utf8'));
    const objectiveInsert=this.db.prepare('INSERT OR IGNORE INTO objectives VALUES(?,?,?,?,?)');
    this.transaction(()=>this.curriculum.objectives.forEach(o=>objectiveInsert.run(o.id,'curriculum',o.language,o.level,json(o))));
  }
  transaction(fn){this.db.exec('BEGIN IMMEDIATE');try{const result=fn();this.db.exec('COMMIT');return result;}catch(e){this.db.exec('ROLLBACK');throw e;}}
  close(){this.db.close();}
  importPack(pack){
    validatePack(pack,this.curriculum.objectives.map(o=>o.id));
    const checksum=hash(pack),previous=this.db.prepare('SELECT checksum FROM packs WHERE id=? AND version=?').get(pack.id,pack.version);
    if(previous){assert(previous.checksum===checksum,'Cùng phiên bản nhưng checksum khác: hãy tăng version');return {unchanged:true,checksum};}
    this.transaction(()=>{
      // Transfer legacy content ownership while retaining immutable pack history and learner IDs.
      if(pack.id==='aucora-legacy'&&this.db.prepare('SELECT 1 FROM packs WHERE id=?').get('lexora-legacy')){
        for(const table of tables)this.db.prepare(`UPDATE ${table} SET pack_id=? WHERE pack_id=?`).run(pack.id,'lexora-legacy');
      }
      for(const table of tables){
        const upsert=this.db.prepare(`INSERT INTO ${table} VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET language=excluded.language,level=excluded.level,data=excluded.data`);
        for(const item of pack[table]){
          const prior=this.db.prepare(`SELECT pack_id FROM ${table} WHERE id=?`).get(item.id);
          assert(!prior||prior.pack_id===pack.id||(table==='objectives'&&prior.pack_id==='curriculum'),`ID thuộc pack khác: ${item.id}`);
          let value=item;
          if(table==='exercises'){
            const lesson=pack.lessons.find(l=>l.id===item.lessonId);
            value={...item,language:lesson.language,level:lesson.level,unitId:lesson.id,topic:lesson.title,skill:item.skill||item.type||'Thực hành',phrase:item.phrase||item.prompt,meaning:item.meaning||item.explanation};
          }
          upsert.run(item.id,pack.id,value.language||null,value.level||null,json(value));
        }
      }
      this.db.prepare('INSERT INTO packs VALUES(?,?,?,?,?)').run(pack.id,pack.version,checksum,json(pack.provenance),new Date().toISOString());
    });
    return {unchanged:false,checksum,lessons:pack.lessons.length,exercises:pack.exercises.length};
  }
  importLocalPacks(){return readdirSync(resolve(this.root,'content/packs')).filter(f=>f.endsWith('.json')).sort().map(f=>this.importPack(JSON.parse(readFileSync(resolve(this.root,'content/packs',f),'utf8'))));}
  preferences(value){
    assert(value&&['en','zh'].includes(value.language)&&['both','exam','communication'].includes(value.goal),'Mục tiêu không hợp lệ');
    assert(this.curriculum.levels.some(l=>l.language===value.language&&l.id===value.level),'Mức học không thuộc ngôn ngữ đã chọn');
    return {language:value.language,level:value.level,goal:value.goal};
  }
  createProfile(name,preferences={language:'en',level:'pre-a1',goal:'both'}){
    assert(typeof name==='string'&&name.trim().length>0&&name.trim().length<=60,'Tên hồ sơ cần 1–60 ký tự');
    const profile={id:randomUUID(),name:name.trim(),preferences:this.preferences(preferences)};
    this.db.prepare('INSERT INTO profiles VALUES(?,?,?,?)').run(profile.id,profile.name,json(profile.preferences),new Date().toISOString());return profile;
  }
  profiles():Profile[]{return this.db.prepare('SELECT id,name,preferences FROM profiles ORDER BY created_at').all().map(p=>({id:p.id,name:p.name,preferences:JSON.parse(p.preferences)}));}
  profile(id){validId(id);const row=this.db.prepare('SELECT id,name,preferences FROM profiles WHERE id=?').get(id);assert(row,'Không tìm thấy hồ sơ');return {...row,preferences:JSON.parse(row.preferences)};}
  updatePreferences(id,prefs){this.profile(id);const value=this.preferences(prefs);this.db.prepare('UPDATE profiles SET preferences=? WHERE id=?').run(json(value),id);return value;}
  entity(table,id){assert(tables.includes(table),'Collection không hợp lệ');return parse(this.db.prepare(`SELECT data FROM ${table} WHERE id=?`).get(validId(id)));}
  lesson(id){
    const lesson=this.entity('lessons',id);assert(lesson,'Không tìm thấy bài học');
    const entities={};
    for(const table of ['lexemes','examples','grammar','passages']){
      const ids=table==='lexemes'?lesson.lexemeIds:table==='grammar'?lesson.grammarIds:table==='passages'?[...lesson.listeningIds,...lesson.readingIds]:lesson.lexemeIds.flatMap(id=>this.entity('lexemes',id).exampleIds||[]);
      entities[table]=new Map(ids.map(id=>[id,this.entity(table,id)]));
    }
    return lessonView(lesson,entities);
  }
  listLessons(language,level,query=''){
    assert(['en','zh'].includes(language),'Ngôn ngữ không hợp lệ');
    return this.db.prepare('SELECT data FROM lessons WHERE language=? AND level=? ORDER BY id').all(language,level).map(parse).filter(l=>!query||`${l.title} ${l.summary}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d'))).map(l=>({...l,lexemeCount:l.lexemeIds.length,exerciseCount:l.exerciseIds.length}));
  }
  publicQuestion(q){const {answer,acceptedAnswers,explanation,...publicPart}=q;return publicPart;}
  questions({language,level,type='all',unitId,q='',limit=12,offset=0}:ContentEntity={}){
    assert(['en','zh'].includes(language)&&this.curriculum.levels.some(l=>l.language===language&&l.id===level),'Mức/ngôn ngữ không hợp lệ');
    assert(['all','listen','vocab','grammar','reading'].includes(type),'Kỹ năng không hợp lệ');
    assert(Number.isInteger(limit)&&limit>=1&&limit<=100&&Number.isInteger(offset)&&offset>=0,'Phân trang không hợp lệ');
    const where=['language=?','level=?'],params=[language,level];
    if(type!=='all'){where.push("json_extract(data,'$.type')=?");params.push(type);}
    if(unitId){validId(unitId);where.push("json_extract(data,'$.lessonId')=?");params.push(unitId);}
    assert(typeof q==='string'&&q.length<=120,'Từ khóa quá dài');
    if(q){where.push("instr(fold_text(json_extract(data,'$.topic')||' '||json_extract(data,'$.prompt')),fold_text(?))>0");params.push(q);}
    const clause=where.join(' AND '),total=this.db.prepare(`SELECT COUNT(*) AS n FROM exercises WHERE ${clause}`).get(...params).n;
    const items=this.db.prepare(`SELECT data FROM exercises WHERE ${clause} ORDER BY id LIMIT ? OFFSET ?`).all(...params,limit,offset).map(parse);
    return {total,items:items.map(q=>this.publicQuestion(q))};
  }
  session(profileId,{type='all',unitId,questionId}:ContentEntity={}){
    const profile=this.profile(profileId),prefs=profile.preferences;
    if(questionId){const q=this.entity('exercises',questionId);assert(q&&q.language===prefs.language,'Bài không thuộc ngôn ngữ hiện tại');return [this.publicQuestion(q)];}
    if(unitId){const l=this.entity('lessons',unitId);assert(l&&l.language===prefs.language&&l.level===prefs.level,'Chủ đề không thuộc mức hiện tại');if(l.track!=='legacy')assert(!learningPath(this,profileId).find(x=>x.id===l.id)?.locked,'Hoàn thành bài tiên quyết trước khi kiểm tra cả bài; có thể đọc bài giảng hoặc luyện riêng để ôn');return l.exerciseIds.map(id=>this.publicQuestion(this.entity('exercises',id)));}
    const rows=this.db.prepare('SELECT data FROM exercises WHERE language=? AND level=?').all(prefs.language,prefs.level).map(parse).filter(q=>type==='all'||q.type===type);
    const history=this.history(profileId),score=q=>{
      const attempts=history.filter(h=>h.lessonId===q.id),last=attempts.at(-1);
      return (!last?20:!last.correct?10:0)+(q.goal===prefs.goal||q.goal==='both'?2:0)-attempts.length;
    };
    rows.sort((a,b)=>score(b)-score(a));
    if(type!=='all')return rows.slice(0,4).map(q=>this.publicQuestion(q));
    const selected=['listen','vocab','grammar','reading'].map(t=>rows.find(q=>q.type===t)).filter(Boolean);
    return [...selected,...rows.filter(q=>!selected.includes(q))].slice(0,4).map(q=>this.publicQuestion(q));
  }
  history(profileId){
    return this.db.prepare(`SELECT a.*,e.language,json_extract(e.data,'$.skill') AS skill,json_extract(e.data,'$.lessonId') AS unit_id FROM attempts a LEFT JOIN exercises e ON e.id=a.question_id WHERE profile_id=? ORDER BY a.rowid`).all(profileId).map(a=>({id:a.id,lessonId:a.question_id,correct:!!a.correct,hinted:!!a.hinted,date:a.occurred_on,language:a.language,skill:a.skill,unitId:a.unit_id}));
  }
  state(profileId){const profile=this.profile(profileId);return {profile,preferences:profile.preferences,diagnosticResults:this.db.prepare("SELECT id,json_extract(data,'$.score') AS score,json_array_length(json_extract(data,'$.questionIds')) AS total,json_extract(data,'$.recommendedLessonId') AS recommendedLessonId,json_extract(data,'$.createdAt') AS createdAt FROM diagnostics WHERE profile_id=? AND json_extract(data,'$.finished')=1 AND json_extract(data,'$.language')=? ORDER BY rowid DESC LIMIT 5").all(profileId,profile.preferences.language),history:this.history(profileId),saved:this.db.prepare('SELECT question_id FROM bookmarks WHERE profile_id=?').all(profileId).map(r=>r.question_id),completed:this.db.prepare('SELECT lesson_id FROM lesson_completion WHERE profile_id=?').all(profileId).map(r=>r.lesson_id)};}
  attempt(profileId,input){
    const profile=this.profile(profileId);validId(input.id);const question=this.entity('exercises',input.questionId);assert(question,'Không tìm thấy câu hỏi');
    assert(question.language===profile.preferences.language,'Câu hỏi không thuộc ngôn ngữ hiện tại');
    assert(typeof input.hinted==='boolean','Thiếu trạng thái gợi ý');
    validDay(input.date);
    const previous=this.db.prepare('SELECT * FROM attempts WHERE id=?').get(input.id);
    if(previous)assert(previous.profile_id===profileId&&previous.question_id===input.questionId&&previous.response===json(input.response)&&previous.hinted===Number(input.hinted)&&previous.occurred_on===input.date,'ID lượt làm đã được dùng với dữ liệu khác');
    const correct=grade(question,input.response);
    if(!previous)this.transaction(()=>{
      this.db.prepare('INSERT INTO attempts VALUES(?,?,?,?,?,?,?,?,?)').run(input.id,profileId,question.id,Number(correct),Number(input.hinted),input.date,json(input.response),null,new Date().toISOString());
      scheduleReview(this,profileId,question,input,correct);
    });
    const lesson=this.entity('lessons',question.lessonId);
    if(lesson?.track!=='legacy'){
      const history=this.history(profileId);
      if(lesson.exerciseIds.every(id=>{const last=history.findLast(h=>h.lessonId===id);return last?.correct&&!last.hinted;}))this.db.prepare('INSERT OR IGNORE INTO lesson_completion VALUES(?,?,?)').run(profileId,lesson.id,new Date().toISOString());
    }
    return {correct,answer:question.answer??null,acceptedAnswers:question.acceptedAnswers||[],explanation:question.explanation};
  }
  bookmark(profileId,questionId,saved){this.profile(profileId);assert(this.entity('exercises',questionId),'Câu không tồn tại');assert(typeof saved==='boolean','Trạng thái lưu không hợp lệ');if(saved)this.db.prepare('INSERT OR IGNORE INTO bookmarks VALUES(?,?)').run(profileId,questionId);else this.db.prepare('DELETE FROM bookmarks WHERE profile_id=? AND question_id=?').run(profileId,questionId);return this.state(profileId).saved;}
  savedQuestions(profileId,{limit=12,offset=0,q=''}={}){
    const language=this.profile(profileId).preferences.language;
    assert(Number.isInteger(limit)&&limit>0&&limit<=50&&Number.isInteger(offset)&&offset>=0,'Phân trang sổ tay không hợp lệ');
    assert(typeof q==='string'&&q.length<=120,'Từ khóa sổ tay không hợp lệ');
    const params=[profileId,language];
    let clause='FROM exercises e JOIN bookmarks b ON e.id=b.question_id WHERE b.profile_id=? AND e.language=?';
    if(q.trim()){clause+=" AND instr(fold_text(coalesce(json_extract(e.data,'$.phrase'),'')||' '||coalesce(json_extract(e.data,'$.meaning'),'')||' '||coalesce(json_extract(e.data,'$.topic'),'')),fold_text(?))>0";params.push(q.trim());}
    return {total:this.db.prepare('SELECT COUNT(*) n '+clause).get(...params).n,items:this.db.prepare('SELECT e.data '+clause+' ORDER BY e.id LIMIT ? OFFSET ?').all(...params,limit,offset).map(parse).map(q=>this.publicQuestion(q))};
  }
  migrateLegacy(raw){
    assert(raw&&typeof raw==='object'&&!Array.isArray(raw),'Dữ liệu cũ không hợp lệ');
    assert(Array.isArray(raw.history)&&raw.history.length<=100000&&Array.isArray(raw.saved)&&raw.saved.length<=100000,'Lịch sử/sổ tay cũ không hợp lệ');
    const checksum=hash(raw),previous=this.db.prepare('SELECT profile_id,report FROM legacy_imports WHERE checksum=?').get(checksum);
    if(previous)return {...JSON.parse(previous.report),profileId:previous.profile_id,reused:true};
    let profile,report={checksum,attempts:0,bookmarks:0,rejected:[],verified:false};
    this.transaction(()=>{
      const p=raw.preferences||{},preferences={language:['en','zh'].includes(p.language)?p.language:'en',level:p.level==='intermediate'?'legacy-intermediate':'legacy-foundation',goal:['both','exam','communication'].includes(p.goal)?p.goal:'both'};
      profile=this.createProfile('Hồ sơ từ Aucora cũ',preferences);
      raw.history.forEach((h,index)=>{
        if(!h||typeof h.correct!=='boolean'||typeof h.hinted!=='boolean'||typeof h.lessonId!=='string'||!idPatternSafe(h.lessonId)||!/^\d{4}-\d{2}-\d{2}$/.test(h.date)||!this.entity('exercises',h.lessonId)){report.rejected.push({kind:'attempt',index});return;}
        this.db.prepare('INSERT INTO attempts VALUES(?,?,?,?,?,?,?,?,?)').run(`legacy-${checksum}-${index}`,profile.id,h.lessonId,Number(h.correct),Number(h.hinted),h.date,null,checksum,new Date().toISOString());report.attempts++;
      });
      for(const [index,id]of raw.saved.entries()){
        if(typeof id!=='string'||!idPatternSafe(id)||!this.entity('exercises',id)){report.rejected.push({kind:'bookmark',index});continue;}
        this.db.prepare('INSERT OR IGNORE INTO bookmarks VALUES(?,?)').run(profile.id,id);
      }
      report.bookmarks=this.db.prepare('SELECT COUNT(*) AS n FROM bookmarks WHERE profile_id=?').get(profile.id).n;
      report.verified=report.rejected.length===0&&report.attempts===raw.history.length&&report.bookmarks===new Set(raw.saved).size;
      this.db.prepare('INSERT INTO legacy_imports VALUES(?,?,?,?,?)').run(checksum,profile.id,json(raw),json(report),new Date().toISOString());
    });
    return {...report,profileId:profile.id,reused:false};
  }
  exportProgress(){return {schemaVersion:1,exportedAt:new Date().toISOString(),packs:this.db.prepare('SELECT id,version,checksum FROM packs').all(),profiles:this.profiles().map(p=>({...p,...extraProgress(this,p.id),history:this.db.prepare('SELECT * FROM attempts WHERE profile_id=?').all(p.id),saved:this.state(p.id).saved,completed:this.db.prepare('SELECT lesson_id,completed_at FROM lesson_completion WHERE profile_id=?').all(p.id)}))};}
  restoreProgress(snapshot){
    assert(snapshot?.schemaVersion===1&&Array.isArray(snapshot.profiles)&&snapshot.profiles.length<=100,'Sao lưu không hợp lệ');
    const restored=[];
    this.transaction(()=>{
      for(const old of snapshot.profiles){
        assert(Array.isArray(old.history)&&old.history.length<=100000&&Array.isArray(old.saved),'Lịch sử sao lưu không hợp lệ');
        const profile=this.createProfile(`Khôi phục · ${old.name}`.slice(0,60),old.preferences);
        for(const a of old.history){assert(this.entity('exercises',a.question_id),'Sao lưu chứa câu hỏi chưa có: nhập đúng content pack trước');assert((a.correct===0||a.correct===1)&&(a.hinted===0||a.hinted===1)&&/^\d{4}-\d{2}-\d{2}$/.test(a.occurred_on),'Lượt làm sao lưu không hợp lệ');this.db.prepare('INSERT INTO attempts VALUES(?,?,?,?,?,?,?,?,?)').run(randomUUID(),profile.id,a.question_id,a.correct,a.hinted,a.occurred_on,a.response||null,a.import_key||null,a.created_at||new Date().toISOString());}
        for(const id of old.saved){assert(this.entity('exercises',id),'Câu đã lưu chưa có');this.db.prepare('INSERT OR IGNORE INTO bookmarks VALUES(?,?)').run(profile.id,id);}
        for(const c of old.completed||[]){const l=this.entity('lessons',c.lesson_id);assert(l&&l.track!=='legacy','Hoàn thành sao lưu không hợp lệ');this.db.prepare('INSERT INTO lesson_completion VALUES(?,?,?)').run(profile.id,c.lesson_id,c.completed_at);}
        restoreExtra(this,profile.id,old);
        restored.push(profile);
      }
    });
    return restored;
  }
  async backup(path){await backup(this.db as unknown as DatabaseSync,path);return path;}
}
function idPatternSafe(value){return /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/.test(value);}
