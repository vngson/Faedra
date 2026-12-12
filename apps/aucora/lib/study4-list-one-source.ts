import type {TutorStep} from './study4-grammar.ts';
import {listOneCards,vocabularySupplements} from './study4-vocabulary.ts';

// Append after the original steps: their order, IDs and grading contracts stay stable.
export const listOneSourceSteps:TutorStep[]=[
  {
    id:'vocab-6784-source-places',title:'Đối chiếu List 1: một từ, nhiều địa điểm',
    source:'https://study4.com/courses/28/complete-toeic/learn/activities/6784/',
    goal:'Phân biệt nghĩa nguồn của subway, workshop và reception với những nghĩa đã học.',
    explanation:'Subway có hai nghĩa theo vùng và ngữ cảnh. Trong List 1 nguồn, nó là đường hầm dành cho người đi bộ qua dưới đường: walk through a subway. Trong tiếng Anh Mỹ, take the subway là đi tàu điện ngầm. Pedestrian, walk và under the road giúp nhận ra nghĩa đường hầm; train, station và line gợi nghĩa hệ thống tàu. Không áp một bản dịch cho mọi câu.\nWorkshop cũng không luôn là lớp thực hành. Nếu có tools, repairs, furniture, mechanic, nó có thể là xưởng làm hoặc sửa đồ. Nếu có participants, training, exercises, nó thường là buổi thực hành chuyên đề. Seminar thường có trình bày/thảo luận; conference là hội nghị có thể gồm nhiều phiên. Tên sự kiện không tạo ranh giới tuyệt đối giữa ba từ.\nReception ở nguồn có nghĩa sự đón tiếp và tiệc đón tiếp/chiêu đãi. A warm reception nói cách người ta đón nhận ai; a wedding reception là tiệc sau lễ cưới. At reception trong khách sạn lại chỉ khu/quầy lễ tân; receptionist là người, lobby là không gian sảnh. Hãy tìm cả hành động và vật xung quanh trước khi dịch.',
    example:'The mechanic left the tools in the workshop before attending the reception.',
    translation:'Thợ máy để dụng cụ trong xưởng trước khi dự buổi tiệc đón tiếp.',
    takeaway:'Walk through có thể là hầm đi bộ; repair gợi xưởng; attend a reception gợi một sự kiện.',
    questions:[
      {id:'vocab-6784-source-places-1',prompt:'Pedestrians can use the subway to cross beneath the busy road. Subway ở đây là gì?',options:['Đường hầm dành cho người đi bộ','Hệ thống tàu điện ngầm','Sảnh đón khách','Xưởng sửa chữa'],answer:0,explanation:'Pedestrians là người đi bộ; cross beneath the road là băng qua bên dưới đường. Vì vậy đây là hầm đi bộ, không có bằng chứng về tàu.'},
      {id:'vocab-6784-source-places-2',prompt:'The cabinetmaker repairs tables in a small workshop. Workshop chỉ gì?',options:['Buổi hội thảo bán hàng','Xưởng làm hoặc sửa đồ','Hội nghị quốc tế','Tiệc chiêu đãi'],answer:1,explanation:'Cabinetmaker là thợ làm đồ gỗ; repairs tables là sửa bàn. Workshop ở đây là địa điểm có công việc thủ công, không phải một lớp học.'},
      {id:'vocab-6784-source-places-3',prompt:'Guests will attend a reception after the awards ceremony. Reception ở đây là gì?',options:['Nhân viên lễ tân','Đường hầm','Tiệc đón tiếp','Quầy kiểm vé'],answer:2,explanation:'Attend và after the ceremony cho biết đây là một sự kiện đón tiếp. Receptionist mới là người làm lễ tân; quầy lễ tân không phải sự kiện để attend.'},
      {id:'vocab-6784-source-places-4',prompt:'The visiting speaker received a warm reception. Cách hiểu nào đúng?',options:['Diễn giả được đón tiếp nồng nhiệt','Diễn giả nhận một quầy lễ tân nóng','Diễn giả đặt chỗ ở nhà hàng','Diễn giả sửa máy sưởi trong xưởng'],answer:0,explanation:'A warm reception là sự đón tiếp nhiệt tình. Warm mô tả thái độ chào đón, không phải nhiệt độ vật lý của quầy lễ tân.'},
      {id:'vocab-6784-source-places-5',kind:'recall',prompt:'Điền từ List 1 bắt đầu bằng w: The damaged chairs were taken to the repair _____.',options:['workshop','conference','cafeteria','lobby'],answer:0,explanation:'Repair workshop là xưởng sửa chữa. Ghế bị hỏng được đưa tới xưởng; conference/cafeteria/lobby không diễn tả nơi sửa đồ.'},
      {id:'vocab-6784-source-places-6',kind:'recall',prompt:'Điền từ List 1 bắt đầu bằng r: The company organized a welcome _____ for its overseas guests. (tiệc đón tiếp)',options:['reception','reservation','receipt','rental'],answer:0,explanation:'Welcome reception là tiệc đón tiếp. Reservation là đặt chỗ, receipt là biên nhận, rental là việc thuê; chúng không phải sự kiện chào đón khách.'},
    ],
  },
  {
    id:'vocab-6784-source-enclose',title:'Đối chiếu List 1: bao quanh, chứa bên trong, gửi kèm',
    source:'https://study4.com/courses/28/complete-toeic/learn/activities/6784/',
    goal:'Hiểu các nghĩa của enclose qua chủ thể và vật được bao quanh/chứa bên trong.',
    explanation:'Trong nguồn, enclose tập trung vào nghĩa bao quanh/rào kín; ví dụ còn có vật được chứa bên trong. A fence encloses a yard: hàng rào là chủ thể bao quanh, yard là khu vực bên trong. A box encloses a fragile instrument: chiếc hộp chứa và bao bọc thiết bị. Enclose là ngoại động từ nên có thể nhận tân ngữ trực tiếp.\nTrong thư tín, enclose còn là gửi kèm thứ gì bên trong phong bì hoặc gói hàng: enclose a form with a letter. Nghĩa này đã có trong bài cũ nhưng không thay thế nghĩa bao quanh. Với email, attach a file thường diễn tả tệp đính kèm rõ hơn. Enclosed vừa có thể là quá khứ/phân từ, vừa dùng mô tả trạng thái: an enclosed courtyard là sân có các phía bao quanh.\nĐọc cấu trúc chủ động và bị động: The walls enclose the garden → The garden is enclosed by walls. Garden không thực hiện việc bao quanh nên không dịch là khu vườn bao quanh các bức tường. Không nhầm enclosed form (mẫu đơn gửi kèm) với enclosure có thể chỉ vật gửi kèm hoặc khu vực được rào kín.',
    example:'Tall hedges enclose the courtyard behind the office.',translation:'Những hàng cây cao bao quanh sân phía sau văn phòng.',
    takeaway:'Xác định cái gì bao quanh và cái gì nằm bên trong; nghĩa gửi kèm chỉ là một cách dùng của enclose.',
    questions:[
      {id:'vocab-6784-source-enclose-1',prompt:'Stone walls enclose the garden. Cách dịch đúng là gì?',options:['Khu vườn gửi thư cho người xây tường','Các bức tường đá bao quanh khu vườn','Khu vườn phá các bức tường đá','Những bức tường được đặt trước'],answer:1,explanation:'Walls là chủ ngữ của enclose; garden là tân ngữ, tức phần được bao quanh. Không đảo bên thực hiện và bên nhận tác động.'},
      {id:'vocab-6784-source-enclose-2',prompt:'The instrument is enclosed in a protective case. Điều gì được nói?',options:['Thiết bị nằm trong hộp bảo vệ','Thiết bị gửi email','Hộp đã được cho thuê','Thiết bị bao quanh tòa nhà'],answer:0,explanation:'Is enclosed in là cấu trúc bị động chỉ vật được chứa/bao bọc bên trong. Câu không nói về gửi thư hay thuê đồ.'},
      {id:'vocab-6784-source-enclose-3',kind:'recall',prompt:'Điền động từ nguyên mẫu List 1 bắt đầu bằng e: The new fence will _____ the entire garden. (bao quanh)',options:['enclose','publish','notify','infer'],answer:0,explanation:'Fence và entire garden xác định nghĩa bao quanh. Sau will dùng nguyên mẫu enclose; không thêm -s hoặc -ed.'},
      {id:'vocab-6784-source-enclose-4',prompt:'Which sentence describes a document included inside an envelope?',options:['The walls enclose the courtyard.','Please enclose the signed form with your letter.','The workshop begins at noon.','The receptionist received a visitor.'],answer:1,explanation:'The signed form with your letter chỉ giấy tờ được gửi kèm trong thư. Câu về walls dùng nghĩa bao quanh, hai câu còn lại không nói đến vật gửi kèm.'},
      {id:'vocab-6784-source-enclose-5',prompt:'Chọn cách chuyển đúng: A fence encloses the yard.',options:['The fence is enclosed by the yard.','The yard is enclosed by a fence.','The yard encloses by a fence.','The yard is enclose a fence.'],answer:1,explanation:'Yard nhận hành động nên dùng is enclosed; by a fence chỉ vật bao quanh. Phương án đầu đảo quan hệ, hai phương án sau thiếu cấu trúc bị động đúng.'},
      {id:'vocab-6784-source-enclose-6',prompt:'Trong an enclosed courtyard, enclosed mô tả gì?',options:['Một sân được các phía bao quanh','Một hội nghị được xuất bản','Một người nộp đơn','Một hóa đơn đã trả tiền'],answer:0,explanation:'Courtyard là sân trong; enclosed mô tả trạng thái được bao quanh. Không phải mọi enclosed đều mang nghĩa tài liệu gửi kèm.'},
    ],
  },
  {
    id:'vocab-6784-source-usage',title:'Đối chiếu List 1: nghĩa trong câu và dạng từ',
    source:'https://study4.com/courses/28/complete-toeic/learn/activities/6784/',
    goal:'Bổ sung cách dùng sincerely, subscription, candidate và các danh từ qua ngữ cảnh nguồn.',
    explanation:'Sincerely không chỉ là lời kết thư. Nó còn là trạng từ mang nghĩa chân thành/thật lòng trong sincerely believe, sincerely hope, sincerely grateful. Sincere là tính từ: a sincere apology; sincerely bổ nghĩa cho believe hoặc tăng sắc thái cho grateful. Không suy rằng cứ thấy sincerely là một bức thư sắp kết thúc.\nSubscription có thể chỉ việc/gói đăng ký nhận định kỳ hoặc chính khoản phí thuê bao. Renew a subscription là gia hạn; a monthly subscription of $12 nhấn mạnh khoản phí. A subscription to a magazine dùng to; a subscription fee là phí đăng ký. Rental cũng có thể chỉ việc thuê hoặc khoản thuê. Lease dùng động từ thuê/cho thuê tùy quan hệ: lease from là thuê từ bên khác, lease to là cho bên khác thuê.\nCandidate không chỉ có trong tuyển dụng: candidate in an election là ứng cử viên bầu cử. Applicant tập trung vào người nộp đơn. Goods là hàng hóa số nhiều (goods are), luggage là hành lý không đếm được (luggage is). Cloth có thể là chất liệu vải hoặc một khăn/miếng vải; clothes là quần áo. Invoice yêu cầu thanh toán, receipt trong mua sắm xác nhận đã trả tiền. Receipt còn có nghĩa sự nhận được, nên on receipt of an invoice là khi nhận hóa đơn, không có nghĩa hóa đơn đã được trả.\nVí dụ nguồn có cả từ biến đổi: applicant → applicants, enclose → encloses/enclosed/enclosing, publish → publishes/published, fax → faxed. Khi đọc câu, xác định chủ ngữ, thời gian và cấu trúc trước khi chọn dạng. Bài tự gõ cũ yêu cầu mục từ nguyên dạng; câu mới dưới đây sẽ ghi rõ nếu cần dạng số nhiều hoặc quá khứ.',
    example:'We sincerely hope the annual subscription remains affordable.',translation:'Chúng tôi thật lòng hy vọng phí đăng ký hằng năm vẫn ở mức vừa túi tiền.',
    takeaway:'Nghĩa và dạng đúng phụ thuộc cả cụm từ, thời điểm và quan hệ giữa các thành phần.',
    questions:[
      {id:'vocab-6784-source-usage-1',prompt:'I sincerely appreciate your help. Sincerely diễn tả gì?',options:['Vào một lúc chưa rõ','Một cách chân thành','Mỗi tháng một lần','Ở khu trung tâm'],answer:1,explanation:'Sincerely bổ nghĩa cho appreciate, diễn tả sự cảm kích thật lòng. Nó không phải từ chỉ thời gian, tần suất hay địa điểm.'},
      {id:'vocab-6784-source-usage-2',prompt:'The monthly subscription is $18. Subscription nhấn mạnh gì trong câu?',options:['Khoản phí thuê bao định kỳ','Một ứng cử viên','Hạn chót nộp đơn','Xưởng sản xuất'],answer:0,explanation:'Monthly và $18 chỉ số tiền trả theo tháng để nhận/sử dụng dịch vụ. Không phải tiền vé cho một chuyến đi như fare.'},
      {id:'vocab-6784-source-usage-3',prompt:'Three candidates are running in the local election. Candidates là ai?',options:['Người bán vé','Ứng cử viên bầu cử','Người sửa máy','Người gọi điện'],answer:1,explanation:'Election là cuộc bầu cử; running ở đây là tranh cử. Candidate không bị giới hạn ở người dự tuyển công việc.'},
      {id:'vocab-6784-source-usage-4',kind:'recall',prompt:'Viết dạng số nhiều của applicant: All _____ must submit their forms by noon.',options:['applicants','applicant','application','apply'],answer:0,explanation:'All và their trong câu này chỉ nhiều người nộp đơn nên cần applicants. Application là đơn/việc ứng tuyển, không phải người.'},
      {id:'vocab-6784-source-usage-5',kind:'recall',prompt:'Viết dạng quá khứ đơn của fax: Yesterday the clerk _____ the form to our branch.',options:['faxed','fax','faxes','faxing'],answer:0,explanation:'Yesterday xác định một hành động đã hoàn tất; fax là động từ có quy tắc, thêm -ed thành faxed. Chủ ngữ số ít không khiến ta chọn faxes khi thời gian đã là quá khứ.'},
      {id:'vocab-6784-source-usage-6',prompt:'We lease the building from the owner. Ai đang thuê?',options:['Chúng tôi thuê tòa nhà của chủ sở hữu','Chủ sở hữu thuê tòa nhà của chúng tôi','Chúng tôi đã mua tòa nhà','Chủ sở hữu đã hoàn tiền'],answer:0,explanation:'Lease ... from xác định chúng tôi là bên đi thuê; owner là bên cho thuê. Lease ... to diễn tả hướng cho người khác thuê.'},
      {id:'vocab-6784-source-usage-7',prompt:'Chọn câu đúng về số ít/số nhiều.',options:['The goods is ready.','The luggage are heavy.','The goods are ready, and the luggage is here.','Two luggages is missing.'],answer:2,explanation:'Goods mang nghĩa hàng hóa đi với are; luggage không đếm được đi với is. Muốn đếm dùng two pieces of luggage, không dùng two luggages.'},
      {id:'vocab-6784-source-usage-8',prompt:'Payment is due on receipt of the invoice. Câu này yêu cầu gì?',options:['Trả tiền khi nhận hóa đơn','Hóa đơn chứng minh đã trả tiền','Đổi hàng khi hết bảo hành','Trả phí trước khi có hóa đơn một tháng'],answer:0,explanation:'On receipt of là khi nhận được. Invoice là yêu cầu thanh toán; câu không xác nhận đã trả tiền. Receipt trong cụm này là sự nhận, khác biên lai mua hàng.'},
    ],
  },
];

const sourceMeanings:Record<string,string>={enclose:'bao quanh hoặc chứa kín bên trong',reception:'sự đón tiếp hoặc tiệc chiêu đãi',sincerely:'một cách chân thành, thật lòng',subway:'hầm dành cho người đi bộ qua dưới đường',workshop:'xưởng làm hoặc sửa đồ'};
const sourceExamples:Record<string,string>={
  enclose:'The walls enclose a small garden. — Các bức tường bao quanh một khu vườn nhỏ.',
  reception:'A reception will follow the presentation. — Một buổi tiệc đón tiếp sẽ diễn ra sau phần trình bày.',
  sincerely:'I sincerely appreciate your advice. — Tôi thật lòng trân trọng lời khuyên của bạn.',
  subway:'The pedestrian subway runs beneath the main road. — Đường hầm đi bộ chạy bên dưới đường chính.',
  workshop:'The mechanic keeps spare tools in the workshop. — Thợ máy cất dụng cụ dự phòng trong xưởng.',
};
listOneSourceSteps.push({
  id:'vocab-6784-source-full-match',title:'List 1: tự ghép đủ các cặp, không chọn một cặp duy nhất',
  source:'https://study4.com/courses/28/complete-toeic/learn/activities/6786/',
  goal:'Ghép đủ năm từ với năm nghĩa trong mỗi nhóm; luyện lại toàn bộ 55 mục từ.',
  explanation:'Bài tìm cặp nguồn yêu cầu nối nhiều từ với nhiều nghĩa trong một bảng. Chọn một cặp đúng trong bốn lựa chọn chỉ kiểm tra nhận diện, chưa kiểm tra đủ quan hệ trong cả bảng. Ở chặng mới này, mỗi câu đưa ra năm từ đánh số 1–5 và năm nghĩa mang nhãn A–E; bạn cần ghép tất cả.\nĐọc từng từ cùng nghĩa đang hỏi. Điền đúng năm chữ cái theo thứ tự từ 1 đến 5, cách nhau bằng khoảng trắng, ví dụ E C A D B. Mỗi chữ dùng một lần. Có thể viết liền hoặc ngăn bằng dấu phẩy. Một cặp sai làm cả nhóm chưa đúng; lời giải sau khi nộp liệt kê từng cặp để bạn sửa.\nĐây là bài ghép tự gõ của Aucora, không phải giao diện bấm ô của Study4. Nghĩa ở chặng này ưu tiên ngữ cảnh đã đọc ở nguồn: subway là hầm đi bộ, workshop là xưởng, reception là đón tiếp/tiệc; các nghĩa khác vẫn giữ trong thẻ cũ.',
  exampleLanguage:'vi',example:'Mỗi nhóm có năm từ và năm nghĩa; cần trả lời đủ cả năm cặp.',
  translation:'Viết chữ cái của nghĩa tương ứng theo đúng thứ tự các từ, không viết lại nguyên từ.',
  takeaway:'Ghép từ theo đúng nghĩa trong ngữ cảnh, rồi kiểm tra mỗi nhãn chỉ dùng một lần.',
  questions:Array.from({length:11},(_,groupIndex)=>{
    const cards=listOneCards.slice(groupIndex*5,groupIndex*5+5);
    const meanings=cards.map(c=>sourceMeanings[c.word]||c.meaning);
    const order=cards.map((_,i)=>(i*2+groupIndex)%5);
    const letters=cards.map((_,i)=>'ABCDE'[order.indexOf(i)]),answer=letters.join(' ');
    const rotate=(n:number)=>letters.slice(n).concat(letters.slice(0,n)).join(' ');
    return {id:`vocab-6784-source-full-match-${groupIndex+1}`,kind:'recall' as const,
      prompt:'Ghép đủ năm cặp. Gõ năm chữ cái theo thứ tự 1–5.\n'+cards.map((c,i)=>`${i+1}. ${c.word}`).join('\n')+'\n\n'+order.map((index,i)=>`${'ABCDE'[i]}. ${meanings[index]}`).join('\n'),
      options:[answer,rotate(1),rotate(2),rotate(3)],answer:0,
      acceptedAnswers:[answer,letters.join(''),letters.join(', '),letters.join(',')],
      explanation:cards.map((c,i)=>`${i+1}–${letters[i]}: ${c.word} nghĩa là ${meanings[i]}. ${c.note}`).join('\n')};
  }),
});

listOneSourceSteps.push({
  id:'vocab-6784-source-translation',title:'List 1: tự nhớ từ khi chỉ có nghĩa',
  source:'https://study4.com/courses/28/complete-toeic/learn/activities/6788/',
  goal:'Tự viết đủ 55 mục từ từ nghĩa tiếng Việt, không dựa vào câu tiếng Anh có sẵn.',
  explanation:'Bài dịch nghĩa/điền từ nguồn có cả câu ngữ cảnh và nghĩa đứng riêng. Tự điền vào câu có gợi ý cấu trúc khác với việc nhớ lại từ khi chỉ biết nghĩa. Chặng này luyện riêng chiều Việt → Anh cho từng mục từ.\nChỉ viết mục từ nguyên dạng trong List 1, không viết cả câu và không tự thêm số nhiều. Chẳng hạn khi học một danh từ chỉ nghề nghiệp, cần nhớ từ chỉ người, không đổi thành danh từ chỉ công việc hoặc động từ. Với một từ có nhiều nghĩa, dùng nghĩa được hỏi trong câu này; những nghĩa khác đã học vẫn đúng trong ngữ cảnh khác.\nĐây là kiểm tra từ thuộc list, không phải khẳng định mỗi nghĩa tiếng Việt chỉ có một cách dịch trong toàn bộ tiếng Anh. Với từ dễ gần nghĩa như applicant/candidate, lời nhắc làm rõ vai trò người nộp đơn hoặc người được cân nhắc. Sau khi trả lời, dùng ví dụ trong lời giải để gắn từ với cấu trúc và tình huống cụ thể.',
  exampleLanguage:'vi',example:'Nghĩa → tự nhớ mục từ → kiểm tra từ loại và cách viết → đọc lại ví dụ.',
  translation:'Không có câu tiếng Anh điền sẵn hay đáp án lựa chọn trước khi nộp.',
  takeaway:'Nhận ra một từ trong trắc nghiệm và tự viết lại nó là hai nhiệm vụ khác nhau.',
  questions:listOneCards.map((card,index)=>{
    const spelling=vocabularySupplements['6784'].at(-1)!.questions[index].acceptedAnswers;
    return {id:`vocab-6784-source-translation-${index+1}`,kind:'recall' as const,
      prompt:`Viết mục từ List 1 mang nghĩa: ${sourceMeanings[card.word]||card.meaning}. Chỉ viết mục từ nguyên dạng.`,
      options:[card.word,...listOneCards.filter(c=>c!==card).slice(0,3).map(c=>c.word)],answer:0,
      ...(spelling?{acceptedAnswers:spelling}:{}),
      explanation:`${card.word}: ${sourceMeanings[card.word]||card.meaning}. ${sourceExamples[card.word]||card.example+' — '+card.translation} ${card.note}`};
  }),
});
