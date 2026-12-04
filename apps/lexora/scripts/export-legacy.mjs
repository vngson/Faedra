import { writeFileSync } from 'node:fs';
import { units } from '../materials.js';
import { lessons } from '../data.js';
const pack={schemaVersion:2,id:'lexora-legacy',version:'1.0.0',provenance:{author:'Lexora AI-assisted baseline',license:'LicenseRef-Lexora-Personal',sources:['legacy-baseline'],reviewStatus:'legacy'},objectives:[],lexemes:[],examples:[],grammar:[],passages:[],lessons:[],exercises:[]};
for(const unit of units){
  const lexemeIds=unit.vocabulary.map((word,i)=>{
    const id=`${unit.id}-lex-${i+1}`,exId=`${id}-ex`;
    pack.examples.push({id:exId,text:word.example,translationVi:word.translation});
    pack.lexemes.push({id,language:unit.language,headword:word.word,sense:word.meaning,meaningVi:word.meaning,pronunciation:word.pronunciation||'Chưa bổ sung IPA',pronunciationStatus:word.pronunciation?'legacy-unreviewed':'missing',exampleIds:[exId],sources:['legacy-baseline']});return id;
  });
  const grammarId=`${unit.id}-grammar-point`;
  pack.grammar.push({id:grammarId,title:unit.grammar.title,form:'Xem giải thích cũ',usage:unit.grammar.rule,exceptionsVi:'Chưa kiểm định ngoại lệ',commonErrorsVi:'Chưa biên soạn riêng',examples:[{text:unit.grammar.example,translationVi:unit.grammar.translation}]});
  for(const name of ['listening','reading'])pack.passages.push({id:`${unit.id}-${name}-passage`,kind:name,text:unit[name].text,translationVi:unit[name].translation,audioStatus:'browser-fallback-unverified',sources:['legacy-baseline']});
  const exercises=lessons.filter(q=>q.unitId===unit.id);
  pack.lessons.push({id:unit.id,language:unit.language,level:`legacy-${unit.level}`,track:'legacy',title:unit.title,summary:unit.objective,reviewStatus:'legacy',contentVersion:'1.0.0',objectives:[],prerequisites:[],lexemeIds,grammarIds:[grammarId],listeningIds:[`${unit.id}-listening-passage`],readingIds:[`${unit.id}-reading-passage`],exerciseIds:exercises.map(q=>q.id),sections:[],sources:['legacy-baseline']});
  exercises.forEach(q=>pack.exercises.push({...q,lessonId:unit.id,level:`legacy-${q.level}`,format:'mcq',reviewStatus:'legacy'}));
}
for(const language of ['en','zh'])for(const level of ['foundation','intermediate']){
  const exercises=lessons.filter(q=>!q.unitId&&q.language===language&&q.level===level),id=`${language}-legacy-${level}-loose`;
  pack.lessons.push({id,language,level:`legacy-${level}`,track:'legacy',title:'Bài luyện ban đầu',summary:'Các câu thử nghiệm cũ, không dùng chứng nhận trình độ',reviewStatus:'legacy',contentVersion:'1.0.0',objectives:[],prerequisites:[],lexemeIds:[],grammarIds:[],listeningIds:[],readingIds:[],exerciseIds:exercises.map(q=>q.id),sections:[],sources:['legacy-baseline']});
  exercises.forEach(q=>pack.exercises.push({...q,lessonId:id,level:`legacy-${q.level}`,format:'mcq',reviewStatus:'legacy'}));
}
writeFileSync(new URL('../content/packs/legacy-1.0.0.json',import.meta.url),JSON.stringify(pack,null,2)+'\n');
console.log(`Exported ${pack.lessons.length} legacy collections and ${pack.exercises.length} original IDs`);
