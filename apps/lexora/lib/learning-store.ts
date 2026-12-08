import type {ContentEntity} from './types.ts';
import { randomUUID } from 'node:crypto';
import { assert,grade,validId } from './content.ts';
import { exportStudy4, restoreStudy4 } from './study4-tutor.ts';
export function initLearning(s){
  s.db.exec(`CREATE TABLE IF NOT EXISTS review_cards(profile_id TEXT NOT NULL REFERENCES profiles(id),question_id TEXT NOT NULL,due TEXT NOT NULL,interval_days INTEGER NOT NULL,repetitions INTEGER NOT NULL,PRIMARY KEY(profile_id,question_id));
    CREATE TABLE IF NOT EXISTS diagnostics(id TEXT PRIMARY KEY,profile_id TEXT NOT NULL REFERENCES profiles(id),data TEXT NOT NULL);`);
  s.db.prepare('INSERT OR IGNORE INTO migrations VALUES(2,?)').run(new Date().toISOString());
  if(!s.db.prepare('SELECT version FROM migrations WHERE version=3').get())s.transaction(()=>{
    // Existing attempts establish review eligibility, never invented mastery or repetitions.
    s.db.exec(`INSERT OR IGNORE INTO review_cards(profile_id,question_id,due,interval_days,repetitions)
      SELECT a.profile_id,a.question_id,a.occurred_on,0,0 FROM attempts a
      JOIN exercises e ON e.id=a.question_id JOIN lessons l ON l.id=json_extract(e.data,'$.lessonId')
      WHERE a.rowid IN (SELECT MAX(rowid) FROM attempts GROUP BY profile_id,question_id)
      AND json_extract(l.data,'$.track')!='legacy';`);
    s.db.prepare('INSERT INTO migrations VALUES(3,?)').run(new Date().toISOString());
  });
}
export function validDay(day){assert(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&!Number.isNaN(Date.parse(day))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day,'Ngày không hợp lệ');return day;}
const addDays=(day,n)=>{const d=new Date(validDay(day)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
export function scheduleReview(s,profileId,q,input,correct){
  if(s.entity('lessons',q.lessonId)?.track==='legacy')return;
  const old=s.db.prepare('SELECT * FROM review_cards WHERE profile_id=? AND question_id=?').get(profileId,q.id);
  if(old&&old.due>input.date&&correct&&!input.hinted)return;
  const reps=correct&&!input.hinted?(old?.repetitions||0)+1:0;
  const interval=!correct?0:input.hinted?1:reps===1?1:reps===2?3:Math.min(180,Math.max(7,Math.round((old?.interval_days||3)*2.2)));
  s.db.prepare('INSERT OR REPLACE INTO review_cards VALUES(?,?,?,?,?)').run(profileId,q.id,addDays(input.date,interval),interval,reps);
}
export function reviewQueue(s,profileId,day){
  const {preferences:p}=s.profile(profileId);validDay(day);
  const rows=s.db.prepare(`SELECT e.data,r.due,r.interval_days FROM review_cards r JOIN exercises e ON e.id=r.question_id WHERE r.profile_id=? AND e.language=? AND r.due<=? ORDER BY r.due,r.repetitions,e.id LIMIT 20`).all(profileId,p.language,day);
  return {items:rows.map(r=>({...s.publicQuestion(JSON.parse(r.data)),due:r.due,intervalDays:r.interval_days})),total:s.db.prepare('SELECT COUNT(*) n FROM review_cards r JOIN exercises e ON e.id=r.question_id WHERE r.profile_id=? AND e.language=? AND r.due<=?').get(profileId,p.language,day).n};
}
export function learningPath(s,profileId){
  const state=s.state(profileId),lang=state.preferences.language;
  const order=l=>l.order??Number(l.id.match(/-found-(\d+)/)?.[1]||999);
  const lessons=s.db.prepare("SELECT data FROM lessons WHERE language=? AND json_extract(data,'$.track')!='legacy'").all(lang).map(r=>JSON.parse(r.data)).sort((a,b)=>order(a)-order(b));
  const completedObjectives=new Set(lessons.filter(l=>state.completed.includes(l.id)).flatMap(l=>l.objectives));
  return lessons.map(l=>({...l,completed:state.completed.includes(l.id),missingPrerequisites:(l.prerequisites||[]).filter(id=>!completedObjectives.has(id)),locked:(l.prerequisites||[]).some(id=>!completedObjectives.has(id))}));
}
export function library(s,{language,level,kind='lexemes',q='',offset=0,limit=12}:ContentEntity){
  assert(['lexemes','grammar','passages'].includes(kind)&&Number.isInteger(offset)&&offset>=0&&Number.isInteger(limit)&&limit>0&&limit<=50&&typeof q==='string'&&q.length<=120,'Bộ lọc thư viện không hợp lệ');
  const lessons=s.listLessons(language,level),ids=new Map();
  const fields={lexemes:['lexemeIds'],grammar:['grammarIds'],passages:['listeningIds','readingIds']}[kind];
  for(const l of lessons)for(const field of fields)for(const id of l[field])if(!ids.has(id))ids.set(id,{lessonId:l.id,lessonTitle:l.title});
  const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
  const rows=[...ids].map(([id,l])=>{const item=s.entity(kind,id);return {...item,...l,...(kind==='lexemes'?{examples:(item.exampleIds||[]).map(id=>s.entity('examples',id))}:{})};}).filter(x=>!q||norm(JSON.stringify(x)).includes(norm(q)));
  return {total:rows.length,items:rows.slice(offset,offset+limit)};
}
const blueprints={en:[2,3,6,7,9,11,12,14,17,19],zh:[1,3,6,7,9,11,12,14,17,19]};
export function startDiagnostic(s,profileId){
  const lang=s.profile(profileId).preferences.language;
  const questionIds=blueprints[lang].map(n=>{
    const l=s.entity('lessons',`${lang}-found-${String(n).padStart(2,'0')}`);assert(l,'Thiếu nội dung cho kiểm tra đầu vào');
    return l.exerciseIds.find(id=>s.entity('exercises',id).type!=='listen')||l.exerciseIds[0];
  });
  const id=randomUUID(),data={language:lang,questionIds,answers:[],createdAt:new Date().toISOString(),finished:false};
  s.db.prepare('INSERT INTO diagnostics VALUES(?,?,?)').run(id,profileId,JSON.stringify(data));
  return {id,questions:questionIds.map(id=>s.publicQuestion(s.entity('exercises',id))),notice:'10 câu lấy mẫu kiến thức và đọc; chưa đo nghe/nói. Chỉ gợi ý ôn, không chứng nhận CEFR/HSK/TOEIC.'};
}
export function answerDiagnostic(s,profileId,input){
  s.profile(profileId);validId(input.diagnosticId);const row=s.db.prepare('SELECT data FROM diagnostics WHERE id=? AND profile_id=?').get(input.diagnosticId,profileId);assert(row,'Không tìm thấy bài kiểm tra');
  const data=JSON.parse(row.data),index=data.questionIds.indexOf(input.questionId);assert(index>=0,'Câu không thuộc bài kiểm tra');
  const q=s.entity('exercises',input.questionId),correct=grade(q,input.response);
  const previous=data.answers.find(a=>a.questionId===q.id);
  if(previous)assert(JSON.stringify(previous.response)===JSON.stringify(input.response),'Câu kiểm tra đã được trả lời khác');
  else {assert(!data.finished&&index===data.answers.length,'Trả lời lần lượt theo bài kiểm tra');data.answers.push({questionId:q.id,response:input.response,correct});}
  data.finished=data.answers.length===data.questionIds.length;
  if(data.finished){data.score=data.answers.filter(a=>a.correct).length;data.recommendedLessonId=data.answers.find(a=>!a.correct)?s.entity('exercises',data.answers.find(a=>!a.correct).questionId).lessonId:`${data.language}-found-20`;}
  s.db.prepare('UPDATE diagnostics SET data=? WHERE id=? AND profile_id=?').run(JSON.stringify(data),input.diagnosticId,profileId);
  return {correct,answer:q.answer??null,acceptedAnswers:q.acceptedAnswers||[],explanation:q.explanation,diagnostic:data.finished?{score:data.score,total:data.questionIds.length,recommendedLessonId:data.recommendedLessonId}:null};
}
export function extraProgress(s,profileId){return {study4:exportStudy4(s,profileId),reviewCards:s.db.prepare('SELECT question_id,due,interval_days,repetitions FROM review_cards WHERE profile_id=?').all(profileId),diagnostics:s.db.prepare('SELECT data FROM diagnostics WHERE profile_id=?').all(profileId).map(r=>JSON.parse(r.data))};}
export function restoreExtra(s,profileId,old){
  restoreStudy4(s,profileId,old.study4);
  for(const r of old.reviewCards||[]){assert(s.entity('exercises',r.question_id),'Thẻ ôn trỏ câu chưa có');validDay(r.due);assert(Number.isInteger(r.interval_days)&&r.interval_days>=0&&r.interval_days<=180&&Number.isInteger(r.repetitions)&&r.repetitions>=0,'Thẻ ôn không hợp lệ');s.db.prepare('INSERT INTO review_cards VALUES(?,?,?,?,?)').run(profileId,r.question_id,r.due,r.interval_days,r.repetitions);}
  for(const d of old.diagnostics||[]){assert(['en','zh'].includes(d.language)&&Array.isArray(d.questionIds)&&d.questionIds.length<=30&&d.questionIds.every(id=>s.entity('exercises',id))&&Array.isArray(d.answers),'Kiểm tra sao lưu không hợp lệ');s.db.prepare('INSERT INTO diagnostics VALUES(?,?,?)').run(randomUUID(),profileId,JSON.stringify(d));}
}
