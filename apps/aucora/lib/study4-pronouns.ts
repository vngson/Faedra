// New examples and exercises supplement the topics in Study4 lesson 2652.
const source = 'https://study4.com/courses/28/complete-toeic/learn/';
const q = (id: string, prompt: string, options: string[], answer: number, explanation: string) => ({id, prompt, options, answer, explanation});
export const pronounSteps = [
  {
    id: 'personal', title: 'Ai làm, tác động đến ai?', source: source + 'activities/7565/',
    goal: 'Chọn I/me, she/her, they/them theo vai trò trong câu.',
    explanation: 'Đừng bắt đầu bằng việc dịch “cô ấy”. Hãy hỏi chỗ trống làm nhiệm vụ gì. She gọi tên người thực hiện hành động; her chỉ người nhận tác động hoặc đứng sau giới từ: She called us. We spoke to her.\nNhóm làm chủ ngữ: I, you, he, she, it, we, they. Nhóm tân ngữ: me, you, him, her, it, us, them. Đại từ còn phải khớp đối tượng được nhắc đến: hai nhân viên → they/them; một tài liệu → it.',
    example: 'Mai and I prepared the slides. The director thanked us.', translation: 'Mai và tôi chuẩn bị các slide. Giám đốc cảm ơn chúng tôi.',
    takeaway: 'Tìm đối tượng được thay thế → xác định chủ ngữ hay tân ngữ → chọn dạng đúng.',
    questions: [
      q('personal-1', 'Linh is our new accountant. ___ starts work on Monday.', ['Her', 'She', 'Hers', 'Herself'], 1, 'Chỗ trống làm chủ ngữ của starts, thay cho Linh: She. Her là dạng tân ngữ hoặc từ sở hữu đứng trước danh từ.'),
      q('personal-2', 'The courier called Nam and ___.', ['I', 'my', 'me', 'mine'], 2, 'Called tác động đến Nam và tôi, nên dùng tân ngữ me. Bỏ Nam and đi sẽ thấy The courier called me.'),
      q('personal-3', 'These folders are confidential. Please keep ___ in the cabinet.', ['they', 'their', 'theirs', 'them'], 3, 'Keep cần tân ngữ thay cho these folders số nhiều: them.'),
      q('personal-4', 'The supervisor spoke to ___ after the briefing.', ['us', 'we', 'our', 'ours'], 0, 'Sau giới từ to cần dạng tân ngữ us, không dùng we.'),
    ],
  },
  {
    id: 'possessive', title: 'My report khác mine ở đâu?', source: source + 'activities/7567/',
    goal: 'Phân biệt từ sở hữu cần danh từ với đại từ sở hữu đứng độc lập.',
    explanation: 'My, your, her, our, their cần một danh từ theo sau: our office, their schedule. Mine, yours, hers, ours, theirs đã thay cho cả cụm: This office is ours. Không viết ours office hoặc This office is our. His có thể dùng ở cả hai vị trí: his desk; the desk is his.\nIts diễn tả thuộc về nó; it’s là viết tắt của it is hoặc it has. Hãy thử thay it’s bằng it is: nếu câu không còn đúng nghĩa/cấu trúc, có thể bạn đang cần its.',
    example: 'My badge is blue, but yours is green.', translation: 'Thẻ của tôi màu xanh dương, nhưng thẻ của bạn màu xanh lá.',
    takeaway: 'Có danh từ ngay sau chỗ trống? Chọn my/your/our… Đã thay cả cụm? Chọn mine/yours/ours…',
    questions: [
      q('possessive-1', 'Please attach ___ receipt to the form.', ['yours', 'you', 'your', 'yourself'], 2, 'Receipt là danh từ ngay sau chỗ trống, nên dùng your receipt. Yours thay cho cả cụm, không đứng trước receipt.'),
      q('possessive-2', 'That laptop belongs to Hoa. It is ___.', ['her', 'she', 'herself', 'hers'], 3, 'Không có danh từ phía sau. Hers thay cho her laptop: It is hers.'),
      q('possessive-3', 'Our room is smaller than ___. (phòng của họ)', ['theirs', 'their', 'them', 'they'], 0, 'Theirs thay cho their room, giúp tránh lặp room. Their phải có danh từ theo sau.'),
      q('possessive-4', 'The company updated ___ website last night.', ['it’s', 'its', 'it', 'itself'], 1, 'Website cần từ sở hữu: its website. It’s = it is/it has, không hợp cấu trúc câu này.'),
    ],
  },
  {
    id: 'reflexive', title: 'Khi nào cần myself, yourself, themselves?', source: source + 'activities/7566/',
    goal: 'Nhận ra tự tác động, nhấn mạnh và by oneself.',
    explanation: 'Dùng dạng phản thân khi người thực hiện và người chịu tác động là một: I introduced myself. Nếu giới thiệu một người khác, dùng tân ngữ: I introduced her. Đừng dùng myself chỉ vì câu có I.\nPhản thân còn nhấn mạnh ai đích thân làm: The owner herself answered. Bỏ herself, câu vẫn đủ cấu trúc. By themselves có nghĩa tự làm không cần giúp, hoặc ở một mình tùy ngữ cảnh. Chọn số nhiều selves cho we/you số nhiều/they.',
    example: 'The interns checked the figures themselves before sending them.', translation: 'Các thực tập sinh tự kiểm tra số liệu trước khi gửi chúng đi.',
    takeaway: 'Cùng một đối tượng? Tự làm không có người giúp? Hay chỉ nhấn mạnh? Xác định ý trước khi chọn -self/-selves.',
    questions: [
      q('reflexive-1', 'I introduced ___ to the project team.', ['me', 'my', 'mine', 'myself'], 3, 'Tôi giới thiệu chính bản thân tôi: chủ ngữ và đối tượng trùng nhau, nên dùng myself.'),
      q('reflexive-2', 'The trainees completed the setup by ___.', ['themselves', 'them', 'their', 'they'], 0, 'By themselves nghĩa là tự làm không có người giúp. Trainees số nhiều nên dùng themselves.'),
      q('reflexive-3', 'The owner ___ greeted every visitor. (đích thân bà chủ)', ['her', 'herself', 'hers', 'she'], 1, 'Herself nhấn mạnh the owner đích thân chào khách. The owner greeted every visitor vốn đã là câu đầy đủ.'),
      q('reflexive-4', 'Please email ___ the revised schedule. (gửi cho tôi)', ['myself', 'mine', 'me', 'my'], 2, 'Người gửi là you ngầm hiểu, người nhận là tôi: hai đối tượng khác nhau. Dùng me; không cần myself.'),
    ],
  },
  {
    id: 'demonstrative', title: 'This/that và these/those thay cho cái gì?', source: source + 'activities/7568/',
    goal: 'Khớp số lượng và nhận ra that/those trong phép so sánh.',
    explanation: 'This/that thường chỉ một đối tượng hoặc một ý; these/those chỉ nhiều đối tượng. This invoice có danh từ phía sau nên this là từ hạn định; This is overdue dùng this đứng độc lập như đại từ.\nTrong so sánh, that/those có thể thay danh từ để so đúng hai thứ cùng loại: the rent of office A và that of office B. That thay rent số ít; those thay những danh từ số nhiều như prices. Hỏi “thay cho từ nào?” trước khi chọn.',
    example: 'The delivery fees here are lower than those at the other branch.', translation: 'Phí giao hàng ở đây thấp hơn phí ở chi nhánh còn lại.',
    takeaway: 'Một → this/that; nhiều → these/those. Trong so sánh, kiểm tra danh từ thật sự được thay thế.',
    questions: [
      q('demonstrative-1', '___ is the contract you requested. (bản hợp đồng ở đây)', ['These', 'Those', 'This', 'Them'], 2, 'Một bản hợp đồng ở gần: This is the contract. These/those là số nhiều.'),
      q('demonstrative-2', '___ are the receipts from last week. (những hóa đơn kia)', ['That', 'This', 'It', 'Those'], 3, 'Receipts và are ở số nhiều, nên dùng Those.'),
      q('demonstrative-3', 'The rent for this office is higher than ___ for our old office.', ['that', 'those', 'these', 'them'], 0, 'That thay cho the rent, danh từ số ít. Ta so tiền thuê với tiền thuê, không so tiền thuê với văn phòng.'),
      q('demonstrative-4', 'Our delivery times are shorter than ___ of our competitors.', ['that', 'those', 'this', 'it'], 1, 'Those thay delivery times số nhiều. Of our competitors xác định các thời gian giao hàng được đem so sánh.'),
    ],
  },
  {
    id: 'indefinite', title: 'Someone, anyone, everyone và các nhóm “of”', source: source + 'activities/7569/',
    goal: 'Chọn đại từ bất định và dạng động từ phù hợp.',
    explanation: 'Someone/something thường nói có một người hoặc một việc chưa nêu tên. Anyone/anything thường xuất hiện trong câu hỏi, phủ định, và cũng có nghĩa bất kỳ trong câu khẳng định. Everyone chỉ mọi người nhưng đi với động từ số ít: everyone is.\nTính từ thường đứng sau: something important. Khi nói một phần của nhóm cụ thể, dùng some of them, most of our files. Sau of + đại từ, chọn dạng tân ngữ: us/them, không phải we/they. Với both of us, đang nói cả hai người.',
    example: 'Everyone is ready, but some of them have a final question.', translation: 'Mọi người đã sẵn sàng, nhưng một số người còn một câu hỏi cuối.',
    takeaway: 'Everyone/someone/anyone → động từ số ít. Of + us/them/you → nhóm đã xác định.',
    questions: [
      q('indefinite-1', 'Everyone ___ required to wear a visitor badge.', ['are', 'is', 'have', 'be'], 1, 'Everyone chỉ nhiều người về nghĩa nhưng dùng động từ số ít: is required.'),
      q('indefinite-2', 'Chọn trật tự đúng: một điều quan trọng.', ['important something', 'something importance', 'something important', 'some important'], 2, 'Tính từ important đứng sau đại từ bất định something.'),
      q('indefinite-3', 'Both of ___ attended the safety course.', ['we', 'our', 'ours', 'us'], 3, 'Sau of cần dạng tân ngữ us. Both of us nghĩa là cả hai chúng tôi.'),
      q('indefinite-4', 'Visitors must not share their access codes with ___.', ['anyone', 'everyone is', 'every', 'any of'], 0, 'Must not ... with anyone = không chia sẻ với bất kỳ ai. Every cần danh từ; any of cần một nhóm theo sau.'),
    ],
  },
  {
    id: 'alternatives', title: 'Another, the other, others; either hay neither?', source: source + 'activities/7571/',
    goal: 'Phân biệt thêm một cái, cái còn lại và lựa chọn trong hai.',
    explanation: 'Another là thêm một hoặc một cái khác chưa chỉ rõ. The other chỉ cái còn lại trong một cặp đã xác định. Others đứng độc lập thay cho những người/vật khác; other thường cần danh từ: other branches. The others chỉ toàn bộ những người/vật còn lại của nhóm đã biết.\nEither nói một trong hai; neither nói không cái/người nào trong hai. Trong văn viết trang trọng, either/neither làm trung tâm chủ ngữ thường dùng động từ số ít. Both diễn tả cả hai và đi với động từ số nhiều. Khi làm câu hỏi, xác định nhóm có hai hay nhiều hơn và đang nói phần nào của nhóm.',
    example: 'We have two meeting rooms. One is booked; the other is available.', translation: 'Chúng tôi có hai phòng họp. Một phòng đã được đặt; phòng còn lại đang trống.',
    takeaway: 'Hỏi ba câu: nhóm có mấy đối tượng, đã xác định chưa, chỗ trống có danh từ theo sau không?',
    questions: [
      q('alternative-1', 'There are two copies. Keep one and give me ___.', ['another', 'others', 'the other', 'other'], 2, 'Nhóm chỉ có hai bản. Sau one, bản còn lại xác định là the other.'),
      q('alternative-2', 'This pen does not work. Could I have ___ one?', ['others', 'the others', 'other', 'another'], 3, 'Muốn một chiếc khác chưa chỉ rõ: another one. Others/the others không đứng trước one như vậy.'),
      q('alternative-3', 'Some participants arrived early; ___ joined after lunch.', ['others', 'other', 'another participants', 'either participants'], 0, 'Others thay cho other participants, đứng độc lập. Other cần một danh từ theo sau.'),
      q('alternative-4', 'There are two proposed dates, but ___ is convenient for me. (không ngày nào)', ['both', 'neither', 'every', 'others'], 1, 'Nhóm có hai ngày và không ngày nào phù hợp: neither is convenient. Both nghĩa là cả hai, không khớp is hoặc nghĩa phủ định.'),
    ],
  },
];
