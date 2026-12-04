import type {Exercise,Normalization} from './types.ts';
import { createHash } from 'node:crypto';

export const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/;
export const hash = value => createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
export function assert(condition:unknown,message:string):asserts condition{if(!condition)throw new Error(message);}
export function validId(value:unknown):string{assert(typeof value==='string'&&idPattern.test(value),'ID không hợp lệ');return value;}
export function normalizeAnswer(value:unknown,{caseSensitive=false,ignorePunctuation=false}:Normalization={}){
  let text=String(value).normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  if(!caseSensitive)text=text.toLocaleLowerCase();
  if(ignorePunctuation)text=text.replace(/[.,!?。！？、，；;:：]/g,'').trim();
  return text;
}
export function grade(question:Exercise,response:any):boolean{
  if(question.format==='mcq'||!question.format){
    assert(Number.isInteger(response)&&response>=0&&response<question.options.length,'Chọn một đáp án hợp lệ');
    return response===question.answer;
  }
  assert(typeof response==='string'&&response.length<=2000,'Câu trả lời không hợp lệ');
  const actual=normalizeAnswer(response,question.normalization);
  return question.acceptedAnswers.some(answer=>normalizeAnswer(answer,question.normalization)===actual);
}
export function validatePack(pack,existingObjectives=[]){
  assert(pack.schemaVersion===2,'Content pack cần schemaVersion 2');
  validId(pack.id);assert(/^\d+\.\d+\.\d+$/.test(pack.version),'Phiên bản pack không hợp lệ');
  assert(pack.provenance?.author&&pack.provenance?.license&&Array.isArray(pack.provenance.sources),'Thiếu nguồn/giấy phép pack');
  const sets:Record<string,Set<any>>={};
  for(const name of ['objectives','lexemes','examples','grammar','passages','lessons','exercises']){
    assert(Array.isArray(pack[name]),`Thiếu ${name}`);sets[name]=new Set();
    for(const item of pack[name]){validId(item.id);assert(!sets[name].has(item.id),`Trùng ID ${item.id}`);sets[name].add(item.id);}
  }
  const objectiveIds=new Set([...existingObjectives,...sets.objectives]);
  for(const objective of pack.objectives){
    assert(objective.title&&objective.language&&objective.level&&Array.isArray(objective.prerequisites),'Mục tiêu thiếu thông tin');
    for(const id of objective.prerequisites)assert(objectiveIds.has(id),`Mục tiêu tiên quyết không tồn tại: ${id}`);
  }
  // Detect cycles in the pack's own objective graph.
  const visiting=new Set(),done=new Set(),byId=new Map<string,any>(pack.objectives.map(o=>[o.id,o]));
  function visit(id){if(done.has(id)||!byId.has(id))return;assert(!visiting.has(id),`Chu trình mục tiêu: ${id}`);visiting.add(id);byId.get(id).prerequisites.forEach(visit);visiting.delete(id);done.add(id);}
  pack.objectives.forEach(o=>visit(o.id));
  for(const lesson of pack.lessons){
    assert(['en','zh'].includes(lesson.language)&&lesson.level&&lesson.title,'Bài học thiếu ngôn ngữ/mức/tên');
    assert(['legacy','ai-authored-checked','needs-review','human-reviewed'].includes(lesson.reviewStatus),'Trạng thái kiểm định không hợp lệ');
    for(const id of lesson.objectives)assert(objectiveIds.has(id),`Mục tiêu không tồn tại: ${id}`);
    for(const [field,collection]of [['lexemeIds','lexemes'],['grammarIds','grammar'],['listeningIds','passages'],['readingIds','passages'],['exerciseIds','exercises']]){
      assert(Array.isArray(lesson[field]),`Bài ${lesson.id} thiếu ${field}`);
      for(const id of lesson[field])assert(sets[collection].has(id),`Tham chiếu không tồn tại: ${id}`);
    }
    assert(lesson.exerciseIds.length>0,'Bài phải có bài tập thật');
    if(lesson.track!=='legacy'){
      assert(lesson.sections?.length>=2&&lesson.sections.every(s=>typeof s.title==='string'&&typeof s.text==='string'&&s.text.length>=100)&&lesson.objectives.length,'Bài giáo trình thiếu nội dung giảng');
      assert(lesson.sources?.length&&lesson.contentVersion&&Array.isArray(lesson.prerequisites),'Bài giáo trình thiếu provenance/phiên bản/tiên quyết');
      for(const id of lesson.prerequisites)assert(objectiveIds.has(id),`Tiên quyết không tồn tại: ${id}`);
    }
    for(const id of lesson.exerciseIds)assert(pack.exercises.find(q=>q.id===id)?.lessonId===lesson.id,`Câu hỏi không thuộc bài: ${id}`);
  }
  for(const lexeme of pack.lexemes){
    assert(lexeme.headword&&lexeme.meaningVi&&lexeme.sense&&lexeme.pronunciation,'Từ vựng thiếu nghĩa/phát âm/nghĩa cụ thể');
    for(const id of lexeme.exampleIds||[])assert(sets.examples.has(id),`Ví dụ không tồn tại: ${id}`);
  }
  for(const example of pack.examples){
    assert(example.text&&example.translationVi,'Ví dụ thiếu nguyên văn/bản dịch');
    if('pinyin' in example)assert(typeof example.pinyin==='string'&&example.pinyin.trim(),'Pinyin ví dụ phải là chuỗi không rỗng');
  }
  for(const point of pack.grammar)assert(point.title&&point.form&&point.usage&&point.commonErrorsVi,'Ngữ pháp thiếu cấu trúc/cách dùng/lỗi thường gặp');
  for(const passage of pack.passages)assert(passage.text&&passage.translationVi&&passage.audioStatus,'Bài nghe/đọc thiếu bản dịch hoặc trạng thái audio');
  for(const q of pack.exercises){
    assert(sets.lessons.has(q.lessonId),'Bài tập trỏ tới bài không tồn tại');
    assert(pack.lessons.find(l=>l.id===q.lessonId)?.exerciseIds.includes(q.id),`Bài không tham chiếu câu hỏi: ${q.id}`);
    assert(q.prompt&&q.explanation&&q.hint,'Bài tập thiếu đề/gợi ý/giải thích');
    if(q.format==='mcq'||!q.format){
      assert(Array.isArray(q.options)&&q.options.length>=2,'Thiếu phương án');
      assert(new Set(q.options.map(x=>normalizeAnswer(x))).size===q.options.length,`Trùng lựa chọn: ${q.id}`);
      assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,'Đáp án không hợp lệ');
    }else{
      assert(['typed','cloze','ordering','dictation'].includes(q.format),'Dạng bài chưa hỗ trợ');
      assert(q.acceptedAnswers?.length&&q.acceptedAnswers.every(a=>typeof a==='string'&&a.trim()),'Thiếu đáp án chấp nhận');
      if(q.format==='ordering')assert(q.tokens?.length>=2,'Thiếu từ để sắp xếp');
    }
  }
  return pack;
}

export function lessonView(lesson,entities){
  const vocabulary=lesson.lexemeIds.map(id=>{
    const word=entities.lexemes.get(id),example=entities.examples.get(word.exampleIds?.[0]);
    return {word:word.headword,meaning:word.meaningVi,pronunciation:word.pronunciation,example:example?.text||word.headword,examplePinyin:example?.pinyin||'',translation:example?.translationVi||word.meaningVi,id:word.id};
  });
  const point=entities.grammar.get(lesson.grammarIds[0]);
  const listen=entities.passages.get(lesson.listeningIds[0]);
  const read=entities.passages.get(lesson.readingIds[0]);
  return {...lesson,vocabulary,objective:lesson.summary,grammar:point?{title:point.title,rule:point.usage,example:point.examples?.[0]?.text||'',translation:point.examples?.[0]?.translationVi||'',...point}:null,listening:listen?{...listen,translation:listen.translationVi}:null,reading:read?{...read,translation:read.translationVi}:null};
}
