import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {Store} from '../lib/store.js';
import {grade,normalizeAnswer} from '../lib/content.js';

export function auditCurriculum(root=resolve('.')){
  const store=new Store(':memory:',root);store.importLocalPacks();
  try{
    const all=table=>store.db.prepare(`SELECT data FROM ${table} ORDER BY id`).all().map(r=>JSON.parse(r.data));
    const order=l=>l.order??Number(l.id.match(/-found-(\d+)/)?.[1]||999);
    const lessons=all('lessons').sort((a,b)=>order(a)-order(b)),questions=all('exercises'),byId=new Map(questions.map(q=>[q.id,q]));
    const audioPath=resolve(root,'content/audio-manifest.json'),audio=existsSync(audioPath)?JSON.parse(readFileSync(audioPath,'utf8')):{assets:{},bindings:{}};
    const bound=id=>{const b=audio.bindings[id];return !!b&&[b.assetId,...b.segments].every(k=>audio.assets[k]&&!audio.assets[k].pronunciationRevisionSuperseded&&existsSync(resolve(root,audio.assets[k].path)));};
    const rows=[],errors=[],profiles=new Map();let gradingChecks=0;
    const objectiveIds=new Set(store.curriculum.objectives.map(o=>o.id));
    const visited=new Set(),visiting=new Set(),objectives=new Map(store.curriculum.objectives.map(o=>[o.id,o]));
    function visit(id){
      if(visiting.has(id)){errors.push({lesson:id,message:'Chu trình tiên quyết toàn giáo trình'});return;}
      if(visited.has(id))return;visiting.add(id);
      for(const parent of objectives.get(id)?.prerequisites||[]){if(!objectiveIds.has(parent))errors.push({lesson:id,message:'Thiếu mục tiêu tiên quyết '+parent});else visit(parent);}
      visiting.delete(id);visited.add(id);
    }
    for(const id of objectiveIds)visit(id);
    for(const lesson of lessons){
      if(!profiles.has(lesson.language))profiles.set(lesson.language,store.createProfile('Audit '+lesson.language,{language:lesson.language,level:lesson.level,goal:'both'}));
      const profile=profiles.get(lesson.language);store.updatePreferences(profile.id,{language:lesson.language,level:lesson.level,goal:'both'});
      const before=store.state(profile.id).history.length;
      const row={id:lesson.id,title:lesson.title,language:lesson.language,level:lesson.level,legacy:lesson.track==='legacy',questions:lesson.exerciseIds.length,checks:[],warnings:[]};
      const require=(condition,message)=>{if(!condition)errors.push({lesson:lesson.id,message});};
      try{require(store.session(profile.id,{unitId:lesson.id}).length===lesson.exerciseIds.length,'Phiên học thiếu câu');}
      catch(error){require(false,'Không mở được bài theo tiến trình: '+error.message);}
      const detail=store.lesson(lesson.id);
      require(detail.vocabulary.every(w=>w.word&&w.meaning&&w.pronunciation&&w.example&&w.translation),'Thiếu mục từ/phát âm/ví dụ/bản dịch');
      if(!row.legacy){
        require(detail.sections.every(s=>s.title&&s.text.length>=100),'Mục giảng thiếu nội dung');
        require(detail.listening?.text&&detail.listening?.translation&&detail.reading?.text&&detail.reading?.translation,'Thiếu bài nghe/đọc/bản dịch');
        if(lesson.language==='zh')require(detail.listening?.pinyin&&detail.reading?.pinyin,'Thiếu Pinyin bài nghe/đọc');
        require(detail.grammar?.form&&detail.grammar?.usage&&detail.grammar?.exceptions&&detail.grammar?.commonErrorsVi,'Thiếu cấu trúc/ngoại lệ/lỗi thường gặp');
        if(lesson.language==='zh'&&detail.vocabulary.some(w=>!w.examplePinyin))row.warnings.push('Ví dụ từ vựng chưa có Pinyin câu đầy đủ trong UI');
      }
      row.checks.push('rendered-content-fields');
      for(const [index,id] of lesson.exerciseIds.entries()){
        const q=byId.get(id),publicQ=store.publicQuestion(q);
        if(!row.legacy&&q.type==='reading')require(q.passage===detail.reading?.text,id+': đề đọc không khớp bài đọc');
        if(!row.legacy&&q.audio&&q.format!=='dictation')require(q.audio===detail.listening?.text,id+': đề nghe không khớp bài nghe');
        if(!row.legacy&&q.audio&&lesson.language==='zh')require(q.audioPinyin,id+': lời thoại câu nghe thiếu Pinyin');
        require(!('answer' in publicQ)&&!('acceptedAnswers' in publicQ)&&!('explanation' in publicQ),'API lộ đáp án trước khi nộp');
        if(q.options){
          for(let choice=0;choice<q.options.length;choice++){require(grade(q,choice)===(choice===q.answer),id+': chấm sai lựa chọn');gradingChecks++;}
          for(const invalid of [-1,q.options.length,'0',null]){let rejected=false;try{grade(q,invalid);}catch{rejected=true;}require(rejected,id+': nhận lựa chọn ngoài miền');gradingChecks++;}
        }else{
          for(const accepted of q.acceptedAnswers){
            for(const variant of [accepted,accepted.normalize('NFD'),'  '+accepted+'  ']){require(grade(q,variant),id+': từ chối biến thể Unicode/khoảng trắng');gradingChecks++;}
          }
          require(!grade(q,'__lexora_invalid_response__'),id+': nhận đáp án sai');gradingChecks++;
          if(q.format==='ordering'){
            const tokens=q.tokens.map(t=>normalizeAnswer(t,q.normalization)).sort().join('|');
            require(q.acceptedAnswers.some(a=>normalizeAnswer(a,q.normalization).split(' ').sort().join('|')===tokens),id+': đáp án không ghép được từ token');
          }
        }
        const answer=q.options?q.answer:q.acceptedAnswers[0];
        const feedback=store.attempt(profile.id,{id:randomUUID(),questionId:id,response:answer,hinted:false,date:'2026-11-30'});
        require(feedback.correct&&feedback.explanation,id+': phản hồi/lời giải lỗi');
        if(!row.legacy&&index<lesson.exerciseIds.length-1)require(!store.state(profile.id).completed.includes(lesson.id),id+': hoàn thành sớm khi còn câu chưa làm');
        if(q.audio&&!bound(id)&&!(q.audio===detail.listening?.text&&bound(lesson.id+'-listening')))row.warnings.push(id+': chưa có audio câu hỏi local hợp lệ');
      }
      require(store.state(profile.id).history.length-before===lesson.exerciseIds.length,'Lịch sử thiếu/trùng lượt');
      if(!row.legacy)require(store.state(profile.id).completed.includes(lesson.id),'Không hoàn thành sau đủ đáp án đúng độc lập');
      row.checks.push('all-answer-options-and-normalization','all-question-feedback','full-lesson-progress','prerequisite-session-access');
      row.localListening=bound(lesson.id+'-listening');row.localReading=bound(lesson.id+'-reading');
      if(!row.legacy&&!row.localListening)row.warnings.push('Bài nghe chưa có audio local hợp lệ');
      row.readingAudioNotApplicable=detail.reading?.audioStatus==='not-applicable-gapped-exam-reading';
      if(!row.legacy&&!row.localReading&&!row.readingAudioNotApplicable)row.warnings.push('Bài đọc chưa có audio local hợp lệ');
      rows.push(row);
    }
    const versions=store.db.prepare('SELECT id,version,checksum FROM packs ORDER BY id,version').all();
    return {schemaVersion:1,generatedAt:new Date().toISOString(),scope:'All currently imported lessons; automated checks are not independent linguistic or acoustic review',counts:{lessons:rows.length,modernLessons:rows.filter(r=>!r.legacy).length,questions:questions.length,modernQuestions:questions.filter(q=>rows.some(r=>r.id===q.lessonId&&!r.legacy)).length,gradingChecks},versions,errors,lessons:rows};
  }finally{store.close();}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=auditCurriculum();mkdirSync('content/audits',{recursive:true});writeFileSync('content/audits/curriculum-audit.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({counts:report.counts,errors:report.errors},null,2));if(report.errors.length)process.exitCode=1;
}
