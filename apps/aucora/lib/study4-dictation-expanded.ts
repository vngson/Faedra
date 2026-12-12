import authoredScenarios from '../content/study4-dictation-authored.json' with {type:'json'};
import index from '../content/study4-index.json' with {type:'json'};
import type {TutorQuestion,TutorStep} from './study4-grammar.ts';
import {assert} from './content.ts';

function numberAliases(text:string){
  let answers=[text];
  for(const [digits,forms]of [['304',['three hundred and four','three hundred four','three zero four','three oh four']],['6',['six']],['12',['twelve']]] as [string,string[]][]){
    const pattern=new RegExp('\\b'+digits+'\\b','g');
    if(new RegExp('\\b'+digits+'\\b').test(text))answers=answers.flatMap(answer=>[answer,...forms.map(form=>answer.replace(pattern,form))]);
  }
  return [...new Set(answers)];
}
const source=index.groups.find(g=>g.url.includes('/units/200/'))!;
const scenarios=authoredScenarios.map(row=>({...row,sentences:row.text.match(/[^.!?]+[.!?]/g)!.map(s=>s.trim())}));
assert(scenarios.length===source.lessons.length,'Thiếu bộ tình huống chính tả tương ứng danh mục.');
export const dictationAudioJobs:{id:string;text:string;kind:'dictation'}[]=[];
export const dictationSupplements:Record<string,TutorStep[]>={};
for(const [index,row]of source.lessons.entries()){
  const activity=row.activities[0].url.split('/').filter(Boolean).at(-1)!,scenario=scenarios[index];
  assert(scenario.sentences.length===3&&scenario.focus.length===3,'Tình huống chính tả chưa có đủ ba câu và mục tiêu.');
  const questions:TutorQuestion[]=scenario.sentences.map((sentence,i)=>{
    const id=`dictation-${activity}-sentence-${i+1}`,audioId=id+'-audio';
    dictationAudioJobs.push({id:audioId,text:sentence,kind:'dictation'});
    return {id,kind:'dictation',audioId,prompt:`Nghe và chép lại câu ${i+1}/3. Viết đầy đủ từ; số lượng và thời gian viết bằng chữ. Số hiệu phòng, sân ga, cổng có thể viết bằng chữ hoặc chữ số. Không cần phân biệt hoa/thường hoặc dấu kết câu.`,acceptedAnswers:numberAliases(sentence),options:[sentence,'Không dùng','Không dùng 2','Không dùng 3'],answer:0,
      explanation:`Bản chép: ${sentence}\nNghĩa trong tình huống: ${scenario.translation}\nCần nghe rõ “${scenario.focus[i]}”. So sánh từng từ với câu của bạn: giữ trợ động từ, giới từ, âm cuối và thông tin thời gian; không bỏ từ chỉ vì đã hiểu ý chung.`};
  });
  const gapQuestions:TutorQuestion[]=scenario.sentences.map((sentence,i)=>{
    const word=scenario.focus[i],pattern=new RegExp('\\b'+word+'\\b','i');assert(pattern.test(sentence),'Từ cần nghe không có trong câu: '+activity+'/'+word);
    return {id:`dictation-${activity}-gap-${i+1}`,kind:'dictation',audioId:questions[i].audioId,prompt:`Nghe lại và điền đúng từ bị khuyết:\n${sentence.replace(pattern,'_____')}`,acceptedAnswers:numberAliases(word),options:[word,'Không dùng','Không dùng 2','Không dùng 3'],answer:0,
      explanation:`Từ cần điền: ${word}. Câu đầy đủ: ${sentence}\n${scenario.translation}\nKiểm tra cả cách viết và chức năng của từ trong câu. Ở chặng chép cả câu, hệ thống sẽ không cho khung chữ hỗ trợ này.`};
  });
  const reviewId=`dictation-${activity}-whole-audio`;dictationAudioJobs.push({id:reviewId,text:scenario.text,kind:'dictation'});
  const common={source:row.activities[0].url,goal:'Nghe có khung hỗ trợ, chép toàn câu rồi ghép lại đoạn mà không nhìn bản chép.',
    exampleLanguage:'vi' as const,example:'Nghe lần đầu để xác định tình huống; lần tiếp theo xác định ranh giới từ và thông tin cụ thể.',translation:'Không mở bản chép trước khi tự viết. Lời giải xuất hiện sau khi bạn nộp từng câu.',
    takeaway:'Ưu tiên độ chính xác trước tốc độ; ghi loại lỗi: bỏ từ chức năng, nhầm âm cuối, sai chính tả hoặc nghe sai quan hệ thời gian.'};
  const context=`Bộ luyện nguyên gốc Aucora số ${index+1}: ${scenario.title}. Vị trí trong danh mục nguồn: ${row.title}. Đây là tình huống mới và bản thu tổng hợp do Aucora tạo, không phải bản thu hay đề của bộ thi gốc.\n`;
  dictationSupplements[activity]=[
    {...common,id:`dictation-${activity}-guided`,title:'Nghe có khung câu · '+scenario.title,explanation:context+'Đầu tiên nghe trọn câu, sau đó xem khung và tự gõ từ thiếu. Khung câu hỗ trợ nhận diện vị trí của danh từ, động từ, giới từ và dấu thời gian. Không đọc ra đáp án bằng cách xem lời giải trước khi nghe.\nCó thể nghe lại nhiều lần. Khi sai, tự chỉ ra bạn nghe khác ở âm nào, rồi đối chiếu bản chép sau khi nộp. Việc đoán đúng một từ chưa chứng minh đã nghe chính xác cả câu; chặng tiếp theo bỏ toàn bộ khung chữ.',questions:gapQuestions},
    {...common,id:`dictation-${activity}-sentences`,title:'Chép toàn bộ từng câu',explanation:context+'Nghe câu rồi gõ toàn bộ nội dung. Giữ đầy đủ những từ ngắn như a, the, to, for, will, be; chúng thường nghe nhẹ nhưng quyết định cấu trúc. Sau mỗi lần nộp, đọc lời giải và tìm sự khác biệt giữa câu đã nghe với câu đã gõ.\nBạn có thể bỏ qua khác biệt chữ hoa, dấu nháy cong/thẳng và dấu câu thông dụng. Không được tự đổi một từ sang từ đồng nghĩa: mục tiêu ở đây là chép đúng lời nói. Sau khi làm đúng cả ba câu mới mở phần nghe trọn đoạn.',questions},
    {...common,id:`dictation-${activity}-review`,title:'Tự chép trọn đoạn · kiểm tra cuối bộ',explanation:context+'Phát toàn đoạn gồm ba câu và tự viết lại theo thứ tự. Đây là kiểm tra trí nhớ nghe và cách nối thông tin, nên không hiện bản dịch, từ gợi ý hoặc các đáp án trước khi chấm. Có thể tạm dừng hoặc nghe lại để kiểm tra, nhưng hãy thử lần đầu không dừng.\nKhi xem lời giải, kiểm tra trình tự câu, thời điểm, điều kiện và hành động được yêu cầu. Làm đúng bài chính tả không phải điểm TOEIC hay xác nhận hoàn thành bài gốc trên Study4. Quay lại bản thu gốc khi cần luyện giọng và tốc độ của nguồn.',questions:[{id:`dictation-${activity}-whole`,kind:'dictation',audioId:reviewId,prompt:'Nghe trọn đoạn rồi tự chép lại cả ba câu, đúng thứ tự. Số lượng và thời gian viết bằng chữ; số hiệu phòng, sân ga, cổng có thể viết bằng chữ hoặc chữ số.',acceptedAnswers:numberAliases(scenario.text),options:[scenario.text,'Không dùng','Không dùng 2','Không dùng 3'],answer:0,explanation:`Bản chép đầy đủ: ${scenario.text}\nBản dịch: ${scenario.translation}\nCác từ trọng tâm: ${scenario.focus.join(', ')}. Kiểm tra lại những chỗ nghe nhầm trước khi chuyển sang bộ tiếp theo.`}]},
  ];
}
