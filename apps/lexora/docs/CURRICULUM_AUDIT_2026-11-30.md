# Rà giáo trình hiện có và hướng dẫn bắt đầu — 2026-11-30

Bạn có thể bắt đầu lộ trình nền tảng hiện có. Đây là kết quả AI rà văn bản, đối chiếu nguồn và kiểm tra phần mềm; không phải chứng nhận của giáo viên, chứng nhận CEFR/HSK hoặc xác nhận toàn bộ giọng tổng hợp đã phát âm chuẩn.

## Đã kiểm những gì

| Phạm vi | Kết quả và giới hạn |
|---|---|
| 62 bài mới: 36 tiếng Anh, 26 tiếng Trung | Đã đọc các mục giảng, mục từ/phiên âm/nghĩa, ví dụ và bản dịch, đoạn nghe/đọc và đề/đáp án/giải thích. Không dùng số lượng để tuyên bố đã phủ toàn A1 hoặc HSK. |
| 230 mục giảng, 688 cặp ví dụ/bản dịch, 124 đoạn nghe/đọc | AI rà nội dung chữ và tính nhất quán. Những điểm sửa cụ thể ghi bên dưới. Vẫn giữ trạng thái chưa có người duyệt độc lập. |
| 530 câu mới + 232 câu luyện cũ | Đã rà đề và đáp án; nhánh mới cũng được đối chiếu các phương án nhiễu. Luyện cũ vẫn là legacy, không gộp thành giáo trình đạt chuẩn. |
| 90 nhóm bài / 762 câu | Kiểm tự động trên database bộ nhớ: mọi lựa chọn đúng/sai, dữ liệu ngoài miền, đáp án chấp nhận, NFC/NFD/khoảng trắng, phản hồi, lịch sử và chỉ hoàn thành khi đủ câu; đi hết lộ trình bằng hai hồ sơ giả lập để kiểm mở bài theo tiên quyết. |
| 4.721 phép kiểm chấm đáp án | 0 lỗi kỹ thuật sau sửa. Đây là kiểm hành vi phần mềm dựa trên answer key, không phải 4.721 nhận xét độc lập về ngôn ngữ. |
| 406 WAV, 128 binding | Kiểm SHA256/PCM16/24kHz/số frame và liên kết nội dung. 62/62 bài nghe và 60/62 bài đọc có audio local; các câu nghe đóng hiện có đường audio local. Không đồng nghĩa 406 file đã nghe duyệt bằng tai. |
| 51 kiểm thử hồi quy | Đạt sau sửa. Bao gồm tách tài khoản, ID/pack bất biến, SRS, backup, chuẩn hóa đáp án và mạng LAN có định tuyến. |
| Học thử trình duyệt | Đã làm trọn 4 bài, 32 câu khác nhau trong bản sao, 49 lượt gồm làm lại. Không tuyên bố đã bấm học toàn bộ 62 bài trên trình duyệt. |

Bằng chứng có thể chạy lại: `npm run content:audit`, `npm test`, `npm run content:report`. JSON từng bài tại `content/audits/curriculum-audit.json`; bản rà chữ gắn checksum của 10 pack hiện hành tại `content/audits/text-review-2026-11-30.json`. Nếu thay pack, cần rà lại thay vì tự mang kết luận này sang dữ liệu mới.

## Những lỗi đã sửa trong đợt rà toàn bộ

- `zh-found-09-q01`, `zh-found-13-q01`, `zh-found-20-q02`: chấp nhận cả 没 và 没有 khi đề không giới hạn số chữ, ví dụ 我没钱 / 我没有钱. Giữ từ chối 不.
- `zh-found-14-q02`: chấp nhận 没 / 没有 trước 买书 khi phủ định sự việc không diễn ra. Bổ sung giải thích biến thể thay vì buộc một chuỗi duy nhất.
- Sửa mục giảng bài9/13: tránh hiểu nhầm 有 chỉ có thể phủ định bằng chuỗi 没有 mà không được rút thành 没 trước danh từ trong những mẫu đang học.
- `zh-pinyin-map`: bổ sung Pinyin đã biên soạn cho cả bài nghe/đọc và lời thoại câu hỏi nghe, kèm quy ước thanh từ điển và thanh nhẹ. Bản gốc chữ Hán/audio không đổi.
- Sửa hai chỗ hướng dẫn tiếng Việt bị chen chữ 不 thay cho từ hướng dẫn tiếng Việt. Không thay đổi kiến thức hoặc ID.
- Giữ các sửa từ lần học thử: lời thoại tính là hỗ trợ, ôn lại câu sai/có hỗ trợ, hướng dẫn nhập đúng chữ Hán hoặc Pinyin.

Phiên bản hiện hành sau rà: foundation-batch-02 **1.0.3**, batch-03 **1.0.3**, batch-04 **1.0.2**, pronunciation-supplement **1.0.2**. Các bản đã nhập trước được lưu nguyên trong `content/archive`; không sửa checksum cùng phiên bản. UUID tài khoản/hồ sơ, ID câu hỏi và lịch sử học giữ nguyên. Sao lưu trước thay đổi: `backups/lexora-2026-11-30-before-full-audit.sqlite`.

## Nên bắt đầu thế nào

- **sonvn:** đăng nhập, giữ tiếng Anh / Mới bắt đầu (Pre-A1), học `en-found-01` rồi `02 → 03 → 04 → 05`; dùng Bản đồ âm để tra. Tiếp tục A1 theo Lộ trình học khi bài trước đủ điều kiện.
- **aiky (ái kỷ):** giữ tiếng Trung / Học phát âm (Pinyin), học `zh-found-01 → 02 → 03 → 04 → 05`; dùng Bản đồ Pinyin để tra. Sau đó chuyển sang nền tảng giao tiếp Mandarin theo Lộ trình học.
- Mỗi ngày học một phần vừa sức, thử trả lời trước khi xem lời thoại/gợi ý; nếu cần xem thì cứ xem và ôn lại độc lập sau đó. Làm đúng ngay sau khi đọc đáp án không chứng minh đã nhớ bền.
- Các bài phát âm: có thể nghe thêm bản thu MIT gốc được gắn ở mục “Tra sâu và nghe thêm”, giữ nguyên nhãn nguồn. Bản thu nguồn không có cùng nội dung với câu hỏi Lexora nên không thay nó làm audio của câu hỏi.
- Chưa nên dùng kết quả Lexora để quyết định mình đạt điểm TOEIC hoặc cấp HSK nào. A2–C2, các phần TOEIC khác và giáo trình HSK theo cấp vẫn còn thiếu như backlog.

## Những phần vẫn chưa được xác nhận

1. Phát âm và biến điệu của toàn bộ audio tổng hợp chưa được người bản ngữ/giáo viên nghe duyệt. Kiểm file hợp lệ hoặc G2P không đủ để chứng nhận âm chuẩn.
2. Hai đoạn đọc `zh-found-01-reading` và `zh-found-04-reading` có chữ Hán lẫn ký hiệu Latin/Pinyin, generator cố ý không đọc máy một cách mù quáng. Nội dung chữ/Pinyin/bản dịch vẫn học được, chưa có WAV cho hai đoạn này.
3. Ví dụ từ vựng Trung chưa có Pinyin đầy đủ từng câu trong UI; nhiều mục từ chỉ có giọng trình duyệt dự phòng. Có Pinyin ở đầu từ, bài đọc, lời thoại; người mới nên dùng các phần đó để tra. Cần bổ sung theo pack có phiên bản sau khi biên soạn/kiểm tra.
4. Bài phân biệt âm còn cần bài nghe cặp tối thiểu đủ mạnh. Một câu nghe hỏi địa điểm hoặc một quiz IPA không chứng minh người học nghe/nói phân biệt được mọi cặp âm.
5. Chưa có thử nghiệm học nhiều tuần, chấm nói/viết mở, nhiều thiết bị di động thật hoặc ngắt Internet vật lý toàn bộ. Không gắn `human-reviewed` vì tests pass; **0 bài có người duyệt độc lập**.

## Nguồn đã đối chiếu, không nhập tài sản mới có bản quyền

- [British Council — Sound discrimination](https://www.teachingenglish.org.uk/teaching-resources/teaching-adults/activities/pre-intermediate-a2/sound-discrimination?page=1): cặp ship/sheep và luyện âm trong câu; không sao chép hoạt động/bản thu.
- [MIT OCW — Pinyin](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/01af9a25b804b7d58a26fa580691df4f_MITRES_21G_003S11_pinyin.pdf): âm tiết, thanh điệu, thanh nhẹ, bật hơi; bản gốc CC-BY-NC-SA-4.0 đã có trong kho.
- [MIT OCW — Character lesson 1](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/5d7516aefe6bf45dfb045687830fe27f_MITRES_21G_003S11_char01.pdf): các cách phủ định, có mẫu 没课/没有上课; chỉ đối chiếu mẫu ngữ pháp, không chép bài vào pack.
- [Oxford CTCFL — Grammar database](https://www.ctcfl.ox.ac.uk/materials_lang-work_grammar-database_grammar-database/): 没(有), hoàn thành và câu hỏi; [phần so sánh](https://www.ctcfl.ox.ac.uk/materials_lang-work_grammar-database_grammar-database1/) phân biệt 不比 và 没有. Tham chiếu, không tải/đóng gói toàn văn vì chưa xác nhận giấy phép tái phân phối.
- [ETS — TOEIC L&R examinee handbook](https://www.ets.org/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf): đối chiếu cấu trúc Part5/30câu. Không dùng đề/mẫu ETS làm câu hỏi Lexora hoặc suy điểm thi thật từ số đúng.

## Theo từng bài mới

“Chữ/đáp án” là AI đã đọc nội dung và rà đáp án, không phải giáo viên chứng nhận. “Luồng” là mô phỏng kỹ thuật toàn bộ câu trong database bộ nhớ, khác học thử UI. WAV là file có thật và hợp lệ, chưa xác nhận chất lượng phát âm.

| Bài | Tên | Câu | Chữ/đáp án | Luồng | WAV nghe/đọc |
|---|---|---:|---|---|---|
| en-found-01 | Bảng chữ cái và cách hỏi đánh vần | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-02 | Nghe và đọc /ɪ/ – /iː/ | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-03 | Đại từ và động từ be | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-04 | Số 0–10 và số điện thoại | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-05 | Chào hỏi và giới thiệu bản thân | 9 | AI rà | Qua kiểm tra | Có/Có |
| en-found-06 | Số 11–100, tuổi và giá tiền | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-07 | A/an và danh từ số nhiều | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-08 | Sở hữu và gia đình | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-09 | This, that, these, those và đồ vật | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-10 | There is/are và vị trí trong phòng | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-11 | Hiện tại đơn: thói quen và sự thật | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-12 | Do/does: phủ định và câu hỏi | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-13 | Giờ, ngày và tần suất | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-14 | Can/cannot và lời đề nghị | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-15 | Đếm được, không đếm được và lượng | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-16 | Hiện tại tiếp diễn | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-17 | Quá khứ đơn nhập môn | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-18 | Kế hoạch với be going to | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-19 | Đọc thông báo và email ngắn | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-20 | Ôn tích lũy: một ngày học và lịch hẹn | 10 | AI rà | Qua kiểm tra | Có/Có |
| en-found-21 | A/an, the và khi không dùng mạo từ | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-22 | Me, mine: tân ngữ và sở hữu đứng riêng | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-23 | Hỏi đường, giới từ và lời chỉ dẫn | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-24 | So sánh hơn và chọn phương án phù hợp | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-25 | Sở thích, lời mời và buổi hẹn: ôn mở rộng | 10 | AI rà | Qua kiểm tra | Có/Có |
| en-found-26 | So sánh nhất: chọn trong một nhóm | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-27 | Hỏi đúng thông tin với who, where, when và how | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-28 | Đọc đuôi -ed và kể việc đã làm | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-29 | Tháng, số thứ tự và ngày tháng không mơ hồ | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-found-30 | Mượn đồ, đổi lịch và đọc thông báo: ôn A1 mở rộng | 10 | AI rà | Qua kiểm tra | Có/Có |
| en-phonetic-map | Bản đồ âm tiếng Anh: nguyên âm và phụ âm | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-toeic5-01 | Part 5 · Nhìn cấu trúc trước khi chọn từ loại | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-toeic5-02 | Part 5 · Chủ ngữ, thì và câu bị động | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-toeic5-03 | Part 5 · Giới từ, liên từ và ranh giới mệnh đề | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-toeic5-04 | Part 5 · Đại từ, lượng từ và mệnh đề quan hệ | 8 | AI rà | Qua kiểm tra | Có/Có |
| en-toeic5-05 | Part 5 · Bài ôn 30 câu trong tình huống mới | 30 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-01 | Âm tiết Pinyin và năm cách đọc ma | 8 | AI rà | Qua kiểm tra | Có/Thiếu |
| zh-found-02 | Bật hơi: b/p, d/t, g/k | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-03 | z/c/s, zh/ch/sh, j/q/x và ü | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-04 | Biến điệu: thanh 3, 一 và 不 | 8 | AI rà | Qua kiểm tra | Có/Thiếu |
| zh-found-05 | 我、你、他、她 và câu có 是 | 9 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-06 | Câu hỏi 吗 và từ hỏi 谁/什么/哪 | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-07 | Số 0–100 và 二/两 | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-08 | Ngày, giờ và thời gian trước động từ | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-09 | 有, 没有 và 的 chỉ sở hữu | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-10 | Lượng từ trong số lượng và chỉ định | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-11 | Ở đâu: 在 và phương hướng | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-12 | 想/要 và 会/能/可以 | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-13 | Không làm và chưa/không đã làm: 不/没 | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-14 | 了: việc hoàn tất và thay đổi tình huống | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-15 | Tính từ, 很 và so sánh với 比 | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-16 | Chữ, từ và bộ thủ | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-17 | Nét và thứ tự viết chữ cơ bản | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-18 | Gọi món và mua sắm | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-19 | Đọc tin nhắn, lịch hẹn và biển báo | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-20 | Ôn tích lũy: một cuộc hẹn học | 10 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-21 | Đã từng với 过: kinh nghiệm và lần cụ thể | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-22 | 正在 và 着: đang làm hay trạng thái duy trì | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-23 | Nghe hiểu, làm xong: bổ ngữ kết quả | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-24 | Giờ nào, bao lâu, mấy lần: thời lượng và số lượt | 8 | AI rà | Qua kiểm tra | Có/Có |
| zh-found-25 | Hỏi đường và hẹn gặp: ôn tiếng Trung mở rộng | 10 | AI rà | Qua kiểm tra | Có/Có |
| zh-pinyin-map | Bản đồ Pinyin: thanh mẫu, vận mẫu và chính tả | 8 | AI rà | Qua kiểm tra | Có/Có |
