import type {HistoryEntry,Profile,ContentEntity} from './lib/types';
export const courses={en:{code:'EN',name:'Tiếng Anh',exam:'TOEIC',locale:'en-GB',phrase:'A little progress, every day.',translation:'Mỗi ngày, tiến bộ thêm một chút.'},zh:{code:'中',name:'Tiếng Trung',exam:'HSK',locale:'zh-CN',phrase:'每天进步一点。',translation:'Mỗi ngày tiến bộ một chút.'}};
export function localDate(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function calculateStats(history:HistoryEntry[],language:string,date=new Date()){const rows=history.filter(h=>h.language===language),correct=rows.filter(h=>h.correct).length,day=localDate(date),monday=new Date(date);monday.setDate(date.getDate()-(date.getDay()+6)%7);const start=localDate(monday);return {total:rows.length,correct,accuracy:rows.length?Math.round(correct/rows.length*100):null,days:new Set(rows.map(h=>h.date)).size,weekDays:new Set(rows.filter(h=>h.date>=start&&h.date<=day).map(h=>h.date)).size,today:rows.filter(h=>h.date===day).length};}
export function profileLabel(profile:Profile,profiles:Profile[]){
  const displayName=p=>{
    if(p.name==='Kiểm thử giáo trình')return 'Học thử giáo trình';
    if(p.name!=='Hồ sơ từ Lexora cũ')return p.name.replace(/^Khôi phục · /,'Bản khôi phục của ');
    const {language,level}=p.preferences||{},subject=courses[language]?.name;
    if(!subject)return 'Tiến độ đã lưu';
    const subjectInSentence=subject[0].toLocaleLowerCase()+subject.slice(1);
    if(level==='legacy-foundation')return `Ôn ${subjectInSentence} cơ bản`;
    if(level==='legacy-intermediate')return `Ôn ${subjectInSentence} mở rộng`;
    if(level==='pinyin-foundation')return 'Phát âm tiếng Trung';
    if(level==='mandarin-foundation')return 'Giao tiếp tiếng Trung';
    if(level==='pre-a1')return `Bắt đầu học ${subjectInSentence}`;
    return `${subject} ${level?.toUpperCase()||'đã lưu'}`;
  };
  const name=displayName(profile),normalized=value=>value.trim().normalize('NFC').toLocaleLowerCase(),matches=profiles.filter(p=>normalized(displayName(p))===normalized(name));
  return matches.length>1?`${name} (${matches.findIndex(p=>p.id===profile.id)+1})`:name;
}
export function learningLevelLabel(level:{id?:string;label?:string}){return ({'pre-a1':'Mới bắt đầu (Pre-A1)','a1':'Cơ bản (A1)','pinyin-foundation':'Học phát âm tiếng Trung (Pinyin)','mandarin-foundation':'Giao tiếp tiếng Trung cơ bản','toeic-part-5':'Ngữ pháp TOEIC (Part 5)','legacy-foundation':'Bài ôn cơ bản (bản cũ)','legacy-intermediate':'Bài ôn mở rộng (bản cũ)'})[level?.id]||level?.label||'';}
export function availableLevels(catalog:ContentEntity,language:string){return catalog.levels.filter(l=>l.language===language&&catalog.counts.some(c=>c.language===language&&c.level===l.id&&c.count>0));}
export const escapeText=(value:unknown)=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function newAttemptId(source=globalThis.crypto){
 if(source.randomUUID)return source.randomUUID();
 const bytes=source.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
