// Original supplementary teaching and exercises; source links identify the Study4 topics only.
const source = 'https://study4.com/courses/28/complete-toeic/learn/';
const q = (id: string, prompt: string, options: string[], answer: number, explanation: string) => ({ id, prompt, options, answer, explanation });
export const nounSteps = [
  {
    id: 'countability', title: 'Đếm từng cái hay đo một lượng?', source: source + 'activities/6475/',
    goal: 'Phân biệt danh từ đếm được và không đếm được trong câu công việc.',
    explanation: 'Hãy tưởng tượng bàn làm việc: bạn đếm được từng chiếc laptop, nhưng nói về equipment như một nhóm thiết bị. Vì vậy, three laptops đúng; three equipments sai. Muốn đếm equipment, thêm đơn vị: three pieces of equipment.\nĐừng dịch từng chữ từ tiếng Việt. Information và advice thường không đếm được: some information, a piece of advice. Động từ đi với chúng thường ở số ít.',
    example: 'The equipment in our new office is ready.', translation: 'Thiết bị trong văn phòng mới của chúng tôi đã sẵn sàng.',
    takeaway: 'Trước khi thêm a/an hoặc -s, hãy kiểm tra danh từ có đếm được trong nghĩa đang dùng không.',
    questions: [
      q('count-1', 'The technician ordered two new ___.', ['laptops', 'equipment', 'information', 'furniture'], 0, 'Two cần danh từ đếm được số nhiều: laptops. Ba lựa chọn còn lại thường không đếm được.'),
      q('count-2', 'Please send me some ___ about the workshop.', ['informations', 'information', 'an information', 'a information'], 1, 'Information không đếm được trong nghĩa thông tin. Dùng some information, không thêm -s hay a/an.'),
      q('count-3', 'Chọn cách nói đúng: ba món thiết bị.', ['three equipments', 'three piece of equipment', 'three pieces of equipment', 'a three equipment'], 2, 'Đếm pieces, giữ equipment nguyên dạng: three pieces of equipment.'),
      q('count-4', 'The advice from our trainer ___ useful.', ['are', 'were', 'be', 'is'], 3, 'Chủ ngữ chính là advice, danh từ không đếm được. Ở hiện tại dùng is; from our trainer chỉ bổ sung thông tin.'),
    ],
  },
  {
    id: 'plural', title: 'Một hay nhiều: nhìn vào danh từ chính', source: source + 'activities/7558/',
    goal: 'Chọn dạng số nhiều và động từ phù hợp.',
    explanation: 'Thông thường thêm -s: invoice → invoices. Với phụ âm + y, đổi y thành ies: company → companies. Nhưng nguyên âm + y giữ y: key → keys. Một số dạng phải nhớ riêng: child → children.\nCó -s chưa chắc là số nhiều: news thường dùng động từ số ít. Ngược lại, scissors dùng dạng số nhiều; a pair of scissors có danh từ chính pair nên đi với động từ số ít. Học theo cả cụm giúp tránh đoán từ một chữ cuối.',
    example: 'A pair of scissors is in the drawer. The scissors are sharp.', translation: 'Một chiếc kéo ở trong ngăn kéo. Chiếc kéo sắc.',
    takeaway: 'Tìm danh từ chính rồi mới quyết định số ít/số nhiều và chia động từ.',
    questions: [
      q('plural-1', 'Several ___ will attend the trade fair.', ['company', 'companys', 'companies', 'a company'], 2, 'Several đi với danh từ đếm được số nhiều. Company có phụ âm + y nên đổi thành companies.'),
      q('plural-2', 'The receptionist has two spare ___.', ['keys', 'keies', 'key', 'a key'], 0, 'Key có nguyên âm e trước y, chỉ thêm -s: keys.'),
      q('plural-3', 'The news about the branch opening ___ encouraging.', ['are', 'is', 'be', 'have'], 1, 'News mang hình thức kết thúc bằng -s nhưng dùng động từ số ít trong nghĩa tin tức.'),
      q('plural-4', 'A pair of safety glasses ___ on the shelf.', ['are', 'were', 'have', 'is'], 3, 'Danh từ chính của chủ ngữ là pair số ít; of safety glasses không làm nó thành số nhiều.'),
    ],
  },
  {
    id: 'noun-slot', title: 'Chỗ trống này cần danh từ nào?', source: source + 'activities/7385/',
    goal: 'Dùng cấu trúc câu để giải câu chọn loại từ.',
    explanation: 'Với câu chọn loại từ, đọc cả cụm quanh chỗ trống. Trong the final ___ of the contract, final mô tả một sự việc, còn of the contract bổ nghĩa cho nó: ta đang tìm danh từ. Sign là động từ; signing có thể gọi tên việc ký.\nCác đuôi như -tion, -ment, -ness thường gợi ý danh từ, nhưng chỉ là dấu hiệu. Sau giới từ cũng có thể là cụm V-ing, và nhiều từ có nhiều loại từ. Luôn kiểm tra cả nghĩa và cấu trúc thay vì chọn máy móc theo đuôi.',
    example: 'The final signing of the contract will take place on Friday.', translation: 'Việc ký kết cuối cùng của hợp đồng sẽ diễn ra vào thứ Sáu.',
    takeaway: 'Khoanh cụm chứa chỗ trống → xác định vai trò → chọn loại từ → kiểm tra nghĩa.',
    questions: [
      q('slot-1', 'Her clear ___ helped the interns understand the task.', ['explain', 'explanation', 'clearly', 'explanatory'], 1, 'Her clear cần một danh từ làm trung tâm cụm chủ ngữ: explanation (lời giải thích).'),
      q('slot-2', 'We appreciate your ___ during the renovation.', ['patient', 'patiently', 'patience', 'be patient'], 2, 'Sau your cần danh từ ở đây: patience, sự kiên nhẫn. Patient là tính từ hoặc danh từ chỉ bệnh nhân, không phù hợp nghĩa.'),
      q('slot-3', 'The supplier confirmed the ___ yesterday.', ['deliver', 'delivery', 'delivered', 'delivering quickly'], 1, 'Confirmed nhận một tân ngữ. The delivery là cụm danh từ chỉ việc/lần giao hàng.'),
      q('slot-4', 'Chọn chủ ngữ trong câu: The delivery of the chairs arrived late.', ['the chairs', 'late', 'of the chairs', 'The delivery of the chairs'], 3, 'Cả cụm The delivery of the chairs làm chủ ngữ; delivery là danh từ chính. Chairs nằm trong cụm bổ nghĩa of the chairs.'),
    ],
  },
  {
    id: 'articles', title: 'A/an, the hay để trống?', source: source + 'activities/7710/',
    goal: 'Chọn mạo từ theo âm đầu và ngữ cảnh.',
    explanation: 'Dùng a/an cho một đối tượng đếm được số ít chưa được xác định cụ thể. Quyết định a hay an bằng âm đầu của từ ngay sau nó: a useful guide nhưng an urgent message.\nDùng the khi người nghe xác định được đối tượng nào, nhờ ngữ cảnh hoặc phần mô tả. Khi nói chung về danh từ số nhiều hoặc không đếm được, thường không có mạo từ: Training takes time. Tuy vậy, the training scheduled for Monday chỉ một buổi đào tạo cụ thể.',
    example: 'We received a parcel. The parcel contains an urgent document.', translation: 'Chúng tôi nhận một bưu kiện. Bưu kiện đó chứa một tài liệu khẩn.',
    takeaway: 'Có đếm được và số ít không? Người nghe biết đối tượng nào không? Từ tiếp theo bắt đầu bằng âm gì?',
    questions: [
      q('article-1', 'The trainer gave us ___ useful checklist.', ['an', 'a', 'many', '— (không dùng mạo từ)'], 1, 'Useful bắt đầu bằng âm /j/, một phụ âm, nên dùng a useful checklist.'),
      q('article-2', 'Please send ___ urgent reply before noon.', ['a', 'many', 'an', '— (không dùng mạo từ)'], 2, 'Urgent bắt đầu bằng nguyên âm; reply đếm được số ít nên dùng an urgent reply.'),
      q('article-3', 'I booked a meeting room. ___ room is on the fifth floor.', ['A', 'An', 'Many', 'The'], 3, 'Room đã được xác định từ câu trước: chính phòng vừa đặt. Dùng The.'),
      q('article-4', 'Nói chung về sự đào tạo: ___ training takes time and effort.', ['— (không dùng mạo từ)', 'A', 'An', 'Many'], 0, 'Training ở đây không đếm được và mang nghĩa chung, nên không cần mạo từ. The training sẽ chỉ một chương trình cụ thể.'),
    ],
  },
  {
    id: 'quantity', title: 'Chọn lượng từ từ danh từ phía sau', source: source + 'activities/7563/',
    goal: 'Phân biệt many/much, a few/a little và each.',
    explanation: 'Hãy chia thành hai đường: many và a few đi với danh từ đếm được số nhiều; much và a little đi với danh từ không đếm được. A few comments là một vài ý kiến; a little feedback là một ít phản hồi.\nCó a và không có a đổi sắc thái: a few = có một ít; few = quá ít hoặc gần như không có. Tương tự với a little/little. Each thường đi trực tiếp với danh từ số ít: each employee. Trong each of the employees, cả nhóm ở số nhiều nhưng each vẫn là trung tâm số ít.',
    example: 'We have a few questions and a little time before the call.', translation: 'Chúng tôi còn một vài câu hỏi và một ít thời gian trước cuộc gọi.',
    takeaway: 'Xác định loại danh từ trước, rồi mới chọn lượng từ và sắc thái muốn nói.',
    questions: [
      q('quantity-1', 'There are too ___ invoices to review today.', ['much', 'little', 'many', 'a little'], 2, 'Invoices đếm được số nhiều nên chọn many. Too many diễn tả quá nhiều.'),
      q('quantity-2', 'We have only ___ time before the client arrives.', ['a little', 'a few', 'many', 'several'], 0, 'Time không đếm được trong nghĩa thời gian, nên dùng a little time.'),
      q('quantity-3', 'Each ___ must sign the attendance sheet.', ['employees', 'employee', 'an employee', 'of employee'], 1, 'Each đứng trực tiếp trước danh từ đếm được số ít: each employee.'),
      q('quantity-4', 'Muốn nói: có một vài ứng viên phù hợp, vẫn có người để chọn.', ['Few suitable candidates are available.', 'Little suitable candidates are available.', 'Much suitable candidates are available.', 'A few suitable candidates are available.'], 3, 'A few nhấn mạnh có một số ứng viên. Few thiên về ít quá, không như mong đợi; little/much không dùng với candidates.'),
    ],
  },
  {
    id: 'noun-phrase', title: 'Ghép cụm danh từ và tự kiểm tra', source: source + 'activities/9618/',
    goal: 'Tìm danh từ chính, sắp xếp cụm và tránh nhầm sở hữu.',
    explanation: 'Đọc cụm danh từ theo phần chính trước, phần mô tả sau. Trong our new training room, room là vật đang nói đến; training cho biết công dụng, new mô tả đặc điểm, our cho biết thuộc về ai. Danh từ làm thành phần bổ nghĩa thường ở số ít, nhưng có ngoại lệ như sales department; đừng biến mẹo thành luật tuyệt đối.\nVới sở hữu, the manager’s desk là bàn của một quản lý; the managers’ desks là bàn của nhiều quản lý. Không ghép the our desk vì our đã xác định người sở hữu. Khi gặp cụm dài, bỏ tạm phần of/with để nhìn rõ danh từ chính và chia động từ.',
    example: 'The list of new suppliers is on our meeting room table.', translation: 'Danh sách các nhà cung cấp mới nằm trên bàn trong phòng họp của chúng tôi.',
    takeaway: 'Danh từ chính quyết định đối tượng và sự hòa hợp; các phần xung quanh chỉ bổ sung nghĩa.',
    questions: [
      q('phrase-1', 'The list of approved suppliers ___ ready.', ['are', 'have', 'is', 'be'], 2, 'List là danh từ chính số ít. Of approved suppliers bổ nghĩa cho list, nên chọn is.'),
      q('phrase-2', 'Chọn cụm tự nhiên: phòng đào tạo mới của chúng tôi.', ['new our room training', 'our new training room', 'the our training room', 'our training new room'], 1, 'Our đứng trước new; training bổ nghĩa công dụng cho danh từ chính room: our new training room.'),
      q('phrase-3', 'Một quản lý có một chiếc bàn. Chọn cách viết đúng.', ['the manager’s desk', 'the managers’ desk', 'the managers desk', 'the manager desk’s'], 0, 'Một người quản lý: manager + ’s. Nhiều người quản lý mới viết managers’.'),
      q('phrase-4', 'Our new ___ will help customers place orders online.', ['serve', 'helpfully', 'efficient', 'service'], 3, 'Our new cần một danh từ chính. Service (dịch vụ) hợp cả cấu trúc và nghĩa; serve là động từ.'),
    ],
  },
];
