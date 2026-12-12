import {createHash} from 'node:crypto';
import list01 from '../content/study4-vocabulary/list-01-authored.json' with {type:'json'};
import list02 from '../content/study4-vocabulary/list-02-authored.json' with {type:'json'};
import list03 from '../content/study4-vocabulary/list-03-authored.json' with {type:'json'};
import list04 from '../content/study4-vocabulary/list-04-authored.json' with {type:'json'};
import list05 from '../content/study4-vocabulary/list-05-authored.json' with {type:'json'};
import list06 from '../content/study4-vocabulary/list-06-authored.json' with {type:'json'};
import list07 from '../content/study4-vocabulary/list-07-authored.json' with {type:'json'};
import list08 from '../content/study4-vocabulary/list-08-authored.json' with {type:'json'};
import list09 from '../content/study4-vocabulary/list-09-authored.json' with {type:'json'};
import list10 from '../content/study4-vocabulary/list-10-authored.json' with {type:'json'};
import list11 from '../content/study4-vocabulary/list-11-authored.json' with {type:'json'};
import list12 from '../content/study4-vocabulary/list-12-authored.json' with {type:'json'};
import list13 from '../content/study4-vocabulary/list-13-authored.json' with {type:'json'};
import list14 from '../content/study4-vocabulary/list-14-authored.json' with {type:'json'};
import list15 from '../content/study4-vocabulary/list-15-authored.json' with {type:'json'};
import list16 from '../content/study4-vocabulary/list-16-authored.json' with {type:'json'};
import list17 from '../content/study4-vocabulary/list-17-authored.json' with {type:'json'};
import list18 from '../content/study4-vocabulary/list-18-authored.json' with {type:'json'};
import list19 from '../content/study4-vocabulary/list-19-authored.json' with {type:'json'};
import list20 from '../content/study4-vocabulary/list-20-authored.json' with {type:'json'};
import list21 from '../content/study4-vocabulary/list-21-authored.json' with {type:'json'};
import list22 from '../content/study4-vocabulary/list-22-authored.json' with {type:'json'};
import list23 from '../content/study4-vocabulary/list-23-authored.json' with {type:'json'};
import facts from '../content/study4-vocabulary/source-facts.json' with {type:'json'};
import audio from '../content/study4-vocabulary/audio.json' with {type:'json'};
import type {TutorQuestion,TutorStep,VocabularyCard} from './study4-grammar.ts';
import {assert} from './content.ts';

const spellings:Record<string,string[]>={
  traveler:['traveler','traveller'],mister:['mister','mr','mr.'],'café':['café','cafe'],airplane:['airplane','aeroplane'],coworker:['coworker','co-worker'],
  organizer:['organizer','organiser'],kilometer:['kilometer','kilometre'],centimeter:['centimeter','centimetre'],colorful:['colorful','colourful'],favorable:['favorable','favourable'],paycheck:['paycheck','paycheque'],
};
const sourceUrl=(id:string)=>`https://study4.com/courses/28/complete-toeic/learn/activities/${id}/`;
function choices(target:string,others:string[],seed:number){
  const values=[target,...others.slice(0,3)];
  assert(values.length===4&&new Set(values).size===4,'Phương án từ vựng bị thiếu hoặc trùng.');
  const offset=seed%4,options=values.slice(offset).concat(values.slice(0,offset));
  return {options,answer:options.indexOf(target)};
}
function distractors(card:VocabularyCard,cards:VocabularyCard[]){
  const index=cards.indexOf(card),ordered=cards.slice(index+1).concat(cards.slice(0,index));
  const same=ordered.filter(c=>c.partOfSpeech===card.partOfSpeech);
  const seen=new Set([card.meaning]);
  return [...same,...ordered.filter(c=>c.partOfSpeech!==card.partOfSpeech)].filter(c=>{if(seen.has(c.meaning))return false;seen.add(c.meaning);return true;}).slice(0,3);
}
function cloze(card:VocabularyCard){
  const escaped=card.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const result=card.example.replace(new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','iu'),'_____');
  assert(result!==card.example,'Ví dụ chưa chứa mục từ: '+card.word);return result;
}
function question(card:VocabularyCard,mode:'meaning'|'context'|'match'|'listening'|'recall'|'dictation',index:number,cards:VocabularyCard[]):TutorQuestion{
  const others=distractors(card,cards),explanation=`${card.word}: ${card.meaning}. ${card.example} — ${card.translation} ${card.note}`;
  const common={id:card.id+'-'+mode,explanation},seed=createHash('sha256').update(card.id+'-'+mode).digest()[0];
  if(mode==='meaning')return {...common,prompt:`Trong list này, “${card.word}” mang nghĩa nào?`,...choices(card.meaning,others.map(c=>c.meaning),seed)};
  if(mode==='context')return {...common,prompt:`${cloze(card)}\n${card.translation}`,...choices(card.word,others.map(c=>c.word),seed+1)};
  if(mode==='match'){
    const byPart=new Map(cards.filter(c=>c!==card).map(c=>[c.partOfSpeech,c]));
    const mixed=[...byPart.values()].slice(0,3);
    assert(mixed.length===3,'Cần ba từ loại khác nhau để tránh ghép nhầm các từ đồng nghĩa.');
    const pair=(c:VocabularyCard,meaning:string)=>`${c.word} ${c.partOfSpeech} — ${meaning}`;
    const wrong=mixed.map((c,i)=>pair(c,mixed[(i+1)%mixed.length].meaning));
    return {...common,kind:'match',prompt:'Chọn cặp từ (kèm từ loại đang học) và nghĩa ghép đúng. Các cặp còn lại đã bị đổi nghĩa.',...choices(pair(card,card.meaning),wrong,seed+2)};
  }
  if(mode==='listening')return {...common,kind:'listening',audio:card.audio,prompt:'Nghe bản thu, sau đó chọn đúng từ bạn nghe được.',...choices(card.word,others.map(c=>c.word),seed+3)};
  return {...common,kind:mode,...(mode==='dictation'?{audio:card.audio}:{}),prompt:mode==='recall'?`${cloze(card)}\n${card.translation}\nĐiền mục từ trong list này, bắt đầu bằng “${card.word[0]}”.`:'Nghe và tự gõ mục từ. Không có đáp án lựa chọn; có thể nghe lại.',...choices(card.word,others.map(c=>c.word),index),...(spellings[card.word]?{acceptedAnswers:spellings[card.word]}:{})};
}

export const vocabularyCards:Record<string,VocabularyCard[]>={};
export const vocabularySupplements:Record<string,TutorStep[]>={};
for(const pack of [list01,list02,list03,list04,list05,list06,list07,list08,list09,list10,list11,list12,list13,list14,list15,list16,list17,list18,list19,list20,list21,list22,list23]){
  const activity=pack.sourceActivity,source=facts.lists.find(l=>l.activity.split('/').filter(Boolean).at(-1)===activity);
  assert(source,'Chưa đối chiếu nguồn mục từ: '+activity);
  const sourceWords=new Map(source.words.map(w=>[w.headword,w]));
  const cards:VocabularyCard[]=pack.words.map(([word,meaning,collocations,example,translation,note],index)=>{
    const original=sourceWords.get(word),record=audio[word];
    assert(original&&record&&record.status==='generated-unreviewed'&&/^\/assets\/audio\/[a-f0-9]{64}\.wav$/.test(record.url),'Thiếu mục từ hoặc bản thu: '+word);
    return {id:'vocab-'+activity+'-'+(index+1),word,meaning,collocations,example,translation,note,partOfSpeech:word==='login'?'(n)':original.partOfSpeech,ipa:original.ipa,audio:record.url};
  });
  assert(cards.length===source.expected&&new Set(cards.map(c=>c.word)).size===source.expected&&cards.every((card,i)=>card.word===source.words[i].headword),'List chưa đủ các từ đã đối chiếu: '+activity);
  vocabularyCards[activity]=cards;
  const steps:TutorStep[]=[];

for(let start=0;start<cards.length;start+=5){
  const group=cards.slice(start,start+5);
  steps.push({id:`vocab-${activity}-learn-${start/5+1}`,title:`Học từ ${start+1}–${start+group.length}: nghĩa, cách dùng và ngữ cảnh`,source:sourceUrl(activity),goal:'Hiểu từng mục từ, phân biệt từ dễ nhầm, rồi chọn nghĩa và điền từ trong câu mới.',
    explanation:'Mỗi thẻ bên dưới có từ loại, phiên âm, nghĩa đang học, cụm từ thường đi cùng, một ví dụ mới có bản dịch và ghi chú phân biệt. Đọc cả câu để hiểu vì sao từ được dùng tại vị trí đó; đừng chỉ nhớ một cặp Anh–Việt.\nNghe từng từ khi xem thẻ, thử nhắc lại rồi tự giải thích nghĩa mà không nhìn. Trong phần kiểm tra, mỗi từ xuất hiện ở hai nhiệm vụ khác nhau: nhận diện nghĩa và chọn từ theo ngữ cảnh. Các chặng sau bỏ thẻ trợ giúp và yêu cầu ghép nghĩa, nghe nhận diện, tự gõ và nghe chính tả.\nĐúng các câu trắc nghiệm tại chặng này mới là luyện có hướng dẫn, chưa phải đã hoàn thành cả list. Bạn cần làm tiếp các chặng sau; bản thu giọng Anh–Anh do Aucora tạo và chưa được người dạy kiểm âm độc lập. Phiên âm giữ theo mục nguồn; một số âm có thể khác giữa các giọng Anh và Mỹ.',
    example:group[0].example,translation:group[0].translation,takeaway:'Ghi nhớ cùng từ loại, cụm từ và một tình huống sử dụng; trả lời cả câu về nghĩa lẫn câu ngữ cảnh.',cards:group,
    questions:group.flatMap(c=>[question(c,'meaning',cards.indexOf(c),cards),question(c,'context',cards.indexOf(c),cards)])});
}
const phases=[
  {mode:'match' as const,activity:String(Number(activity)+2),title:'Ghép từ với nghĩa',goal:'Nhận ra đúng mối liên hệ từ – nghĩa trong cả '+cards.length+' mục từ.',explanation:'Ở mỗi câu có bốn cặp từ và nghĩa; chỉ một cặp được ghép chính xác. Ba cặp còn lại dùng từ thật nhưng đã đổi nghĩa cho nhau. Đọc cả hai vế của cặp, không chọn chỉ vì thấy một từ quen.\nPhần này không hiển thị thẻ giải thích trước câu hỏi. Sau khi nộp, đọc lại ví dụ và ghi chú để biết vì sao cặp đúng có nghĩa đó. Làm đúng toàn bộ '+cards.length+' cặp mới mở chặng nghe nhận diện.'},
  {mode:'listening' as const,activity:String(Number(activity)+3),title:'Nghe và nhận diện từ',goal:'Liên hệ âm nghe được với cách viết của cả '+cards.length+' từ.',explanation:'Bấm phát bản thu rồi chọn từ tương ứng trong bốn lựa chọn. Có thể nghe lại, nhưng hãy nghe trước khi đọc lần lượt các phương án để tránh chỉ đoán theo chữ. Chú ý trọng âm và số âm tiết.\nĐây là bản thu từ riêng lẻ do Aucora tổng hợp, không phải điểm nghe hiểu hội thoại hoặc điểm TOEIC. Sau khi trả lời, đối chiếu phiên âm trong thẻ gốc và đọc lại ví dụ. Chặng sau yêu cầu tự gõ, không còn các phương án lựa chọn.'},
  {mode:'recall' as const,activity:String(Number(activity)+4),title:'Tự nhớ và điền từ vào câu',goal:'Tự viết lại đủ '+cards.length+' từ theo câu và bản dịch, thay vì chỉ nhận ra đáp án.',explanation:'Đọc câu tiếng Anh còn trống và bản dịch, rồi gõ mục từ đã học. Chữ cái đầu giúp xác định mục từ cần ôn; không phải mọi từ gần nghĩa đều là mục tiêu của câu này. Không có danh sách phương án để loại trừ.\nChữ hoa/chữ thường và khoảng trắng thừa không làm thay đổi kết quả, nhưng cách viết của từ, dấu nháy và gạch nối cần đúng. Với traveler, chấp nhận cả biến thể Anh traveller. Với mister, chấp nhận dạng viết tắt Mr. Thử tự nhớ trước khi quay lại thẻ; lời giải chỉ hiện sau khi nộp.'},
  {mode:'dictation' as const,activity:String(Number(activity)+5),title:'Nghe chính tả toàn bộ list từ',goal:'Nghe và tự viết đủ '+cards.length+' mục từ, không nhìn nghĩa hay các đáp án lựa chọn.',explanation:'Phát âm thanh và tự gõ từ bạn nghe. Có thể nghe lại trước khi nộp. Phần này không cho lựa chọn hay hiện câu ví dụ trước khi chấm; bạn cần kết hợp nhận diện âm với trí nhớ về cách viết.\nCác từ ghép và dấu nháy thuộc cách viết đang học: e-book, o’clock. Hệ thống chuẩn hóa dấu nháy cong/thẳng và chữ hoa, không tự chấp nhận một từ khác chỉ vì nghe gần giống. Sau khi nộp, đối chiếu lời giải, tự đọc lại và thử lại câu sai. Hoàn thành chặng này mới là làm xong các dạng luyện của list này trong Aucora; không tự ghi điểm lên Study4.'},
];
for(const phase of phases)steps.push({id:'vocab-'+activity+'-'+phase.mode,title:phase.title,source:sourceUrl(phase.activity),goal:phase.goal,explanation:phase.explanation,exampleLanguage:'vi',example:'Học có hướng dẫn → ghép nghĩa → nghe nhận diện → tự viết → nghe chính tả.',translation:'Mỗi chặng kiểm tra lại đầy đủ mục từ, với nhiệm vụ khác nhau.',takeaway:'Đọc và sửa từng lỗi; hoàn thành đủ các câu trong chặng trước khi chuyển tiếp.',questions:cards.map((card,i)=>question(card,phase.mode,i,cards))});
  vocabularySupplements[activity]=steps;
}
export const listOneCards=vocabularyCards['6784'];
