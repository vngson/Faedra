# Giáo trình Lexora — inventory 0.8.0

## Mở rộng lần 2 — 2026-12-02

Thêm25mục tiêu cóbàithật: en-a2-06…15,zh-found-31…40,en-toeic6-01…05. Inventory97objectiveauthored có97bài/928câumới; số mục tiêu nội bộ này không phải toàn bộ outcome chuẩn. Tấtcả445vídụMandarincurrent cóPinyin cảcâu sau khi sửa6packtheoversion/giữID. Part6 có32câu hoàn thành văn bản bốn lựa chọn và36câu hỗ trợ, chưa quy đổi điểm. Xem docs/CURRICULUM_EXPANSION_2026-12-02.md và COVERAGE_REPORT.md để biết phạmvi, nguồn, kiểmthử/audio thực tế. Phần phía dưới là lịch sử.

## Cập nhật inventory 0.7.0 — 2026-12-02

Thêm 10 mục tiêu có bài thật: zh-found-26…30 (52 câu, giao tiếp nền tảng nội bộ) và en-a2-01…05 (52 câu, mở đầu A2). Mỗi mục tiêu có nguồn, tiên quyết và đánh giá đóng trong content/curriculum.json. Tiếng Trung tiếp nối bài25; A2 tiếp nối en-found-30, order31…35 trước nhánh TOEIC. Nội dung mới gồm 40 mục giảng và 20 đoạn nghe/đọc; không gọi số bài là đủ cấp độ. Chi tiết tại docs/CONTENT_REVIEW_BATCH_08_A2_01.md; phần sau giữ lịch sử inventory cũ.


Mục tiêu: người Việt học tiếng Anh và Mandarin để giao tiếp và chuẩn bị TOEIC/HSK; local cá nhân/gia đình. Branding, logo, font và màu hiện có được giữ. Không video, không API trả phí.

## Kết quả audit baseline

Đã đọc app.js, components.js/css, data.js, materials.js, index.html, server.mjs, styles.css, package.json, README, tests và Master Plan. 24 chủ đề × 6 mục từ × 9 câu + 16 câu ban đầu = 232 câu. Các điểm thiếu: chỉ foundation/intermediate dùng chung hai ngôn ngữ; đếm 6/9 cố định; history cắt 3000; toàn bộ question bank nạp vào browser; chưa SQLite/profiles/migrations; nghe chỉ Web Speech; không IPA đầy đủ, không giáo trình âm/chữ cơ bản, không kiểm định mức học. Snapshot cũ vẫn ở source để bảo vệ IDs và migration.

Phiên này: chuẩn hóa JSON pack/SQLite và thay luồng UI bằng API phân trang; học từ bài giảng trước khi luyện. Bài cũ trở thành legacy-foundation/legacy-intermediate; 4 nhóm câu lẻ giữ riêng ngoài 24 chủ đề. Không ghi nhận hoàn thành chuẩn từ bài cũ.

## Phạm vi và cách ánh xạ

Tiếng Anh: Pre-A1, A1, A2, B1, B2, C1, C2 theo khung tham chiếu CEFR Companion Volume 2020. CEFR là mô tả năng lực, không phải danh sách từ/ngữ pháp chính thức dùng làm giáo trình tự động. Mỗi mức phải phân rã thành nghe, đọc, cấu trúc, từ vựng, phát âm, nhiệm vụ giao tiếp; nói/viết tùy chọn. Đã có 25 bài chính và một bài tra hệ âm; không coi là đã dạy hết Pre-A1/A1. Bài 1–5 và bổ trợ gắn Pre-A1; bài 6–25 gắn phạm vi A1, chưa bao phủ trọn A1. Chọn IPA broad en-GB trong bài; CMUdict tham chiếu giọng Mỹ dùng ARPAbet, không trộn hai hệ.

TOEIC Listening & Reading tách Parts 1–7: ảnh, hỏi–đáp, hội thoại, bài nói, câu chưa hoàn chỉnh, hoàn thành đoạn, đọc hiểu. Part5 đã có 5 bài mở đầu/62 câu tự biên soạn, gồm bài ôn 30 câu bốn lựa chọn. Các Parts khác chưa có bài mới; không dùng câu luyện nền tảng thay đề thi. Không quy đổi tỷ lệ đúng thành điểm TOEIC. IT/đời sống mở sau nền tảng.

Mandarin: track Pinyin riêng rồi chuyển sang GF0025-2021 cấp 1–9. Khung GF có ba bậc, chín cấp; không đồng nhất với HSK2 (6 cấp). HSK3-2025 là nhãn phiên bản syllabus riêng để đối chiếu sau, chưa khẳng định lịch áp dụng/độ tương đương hay toàn bộ list từ. Mọi mapping cần nguồn CTI chính thức theo phiên bản. Đã có 25 bài nền tảng/mở rộng và một bản đồ thanh/vận mẫu, gồm chữ/từ, bộ thủ và nét ở mức nhập môn. Pinyin 1–5 + bản đồ tách khỏi giao tiếp nền tảng 6–20. Chưa phủ hết chữ/bộ thủ/nét hoặc có audio được người duyệt.

## Quy trình mỗi batch

1. Chọn 5–10 objective đã có ID, xác định tiên quyết và đánh giá quan sát được.
2. Biên soạn mới tiếng Việt: cách dùng, ngoại lệ, lỗi người Việt, nhiều ví dụ/bản dịch, hội thoại/đọc và bài tập đóng đa dạng. Không kéo số lượng bằng biến thể đơn giản.
3. Đối chiếu nguồn sơ cấp, ghi review thực tế; kiểm tra cấu trúc không thay kiểm định ngôn ngữ. Chưa có giáo viên thì giữ ai-authored-checked.
4. Import transaction, test migration/đáp án/filter, mở thật trong UI, cập nhật coverage và backlog.
5. Chỉ chuyển giai đoạn nâng cao khi nền tảng đã đủ objective, được kiểm tra chất lượng và có đánh giá tích lũy; counts 20 bài/200–300 từ là mục tiêu nội bộ, không phải chuẩn chính thức.

## Inventory mục tiêu nền tảng, v0.2.0

42 mục tiêu có bài: 20 chính + 1 bổ trợ hệ âm mỗi ngôn ngữ. Authored-review-pending nghĩa đã có bài/câu hỏi, không phải được kiểm định độc lập. Lộ trình hiển thị các bài bổ trợ ở vị trí phù hợp; chúng không thay bài âm thanh chuẩn/người dạy.

| ID | Mức | Mục tiêu | Tiên quyết | Nguồn | Đánh giá | Trạng thái |
|---|---|---|---|---|---|---|
| en-found-01 | pre-a1 | Bảng chữ cái và đánh vần tên | — | cefr-2020 | Đọc tên chữ cái; phân biệt tên chữ với âm trong từ | authored-review-pending |
| en-found-02 | pre-a1 | Phân biệt âm /ɪ/ và /iː/ | en-found-01 | cefr-2020 | Nhận biết và dùng các cặp từ ship/sheep, sit/seat | authored-review-pending |
| en-found-03 | pre-a1 | Đại từ chủ ngữ và be | en-found-02 | cefr-2020 | Chọn am/is/are và giới thiệu danh tính | authored-review-pending |
| en-found-04 | pre-a1 | Số 0–10 và số điện thoại | en-found-03 | cefr-2020 | Đọc số rời; phân biệt chữ số và từ chỉ số | authored-review-pending |
| en-found-05 | pre-a1 | Chào hỏi và hỏi thông tin cá nhân | en-found-04 | cefr-2020 | Hỏi tên, nơi đến và yêu cầu nhắc lại | authored-review-pending |
| en-found-06 | a1 | Số 11–100, tuổi và giá | en-found-05 | cefr-2020 | Đọc tuổi, tiền và phân biệt teen/ty | authored-review-pending |
| en-found-07 | a1 | Danh từ số ít/số nhiều và a/an | en-found-06 | cefr-2020 | Chọn mạo từ theo âm, nhận biết số nhiều cơ bản | authored-review-pending |
| en-found-08 | a1 | Sở hữu và gia đình | en-found-07 | cefr-2020 | Dùng my/your/his/her và quan hệ gia đình | authored-review-pending |
| en-found-09 | a1 | Đồ vật và this/that | en-found-08 | cefr-2020 | Chỉ vật gần/xa, hỏi What is this? | authored-review-pending |
| en-found-10 | a1 | There is/are và vị trí | en-found-09 | cefr-2020 | Mô tả đồ vật với giới từ vị trí | authored-review-pending |
| en-found-11 | a1 | Hiện tại đơn khẳng định | en-found-10 | cefr-2020 | Nói thói quen; thêm -s cho ngôi ba | authored-review-pending |
| en-found-12 | a1 | Hiện tại đơn phủ định/câu hỏi | en-found-11 | cefr-2020 | Dùng do/does và động từ nguyên mẫu | authored-review-pending |
| en-found-13 | a1 | Giờ, ngày và tần suất | en-found-12 | cefr-2020 | Đọc giờ; dùng at/on/in trong tình huống cơ bản | authored-review-pending |
| en-found-14 | a1 | Can/cannot và lời đề nghị | en-found-13 | cefr-2020 | Nói khả năng, xin giúp đỡ lịch sự | authored-review-pending |
| en-found-15 | a1 | Đếm được/không đếm được | en-found-14 | cefr-2020 | Dùng some/any, much/many trong mua sắm | authored-review-pending |
| en-found-16 | a1 | Hiện tại tiếp diễn | en-found-15 | cefr-2020 | Nêu hành động đang xảy ra và phân biệt với thói quen | authored-review-pending |
| en-found-17 | a1 | Quá khứ đơn nhập môn | en-found-16 | cefr-2020 | Kể việc đã xong với was/were và động từ thường | authored-review-pending |
| en-found-18 | a1 | Lên kế hoạch với going to | en-found-17 | cefr-2020 | Diễn đạt dự định đơn giản | authored-review-pending |
| en-found-19 | a1 | Đọc thông báo và email ngắn | en-found-18 | cefr-2020 | Tìm người, thời gian, địa điểm và hành động yêu cầu | authored-review-pending |
| en-found-20 | a1 | Ôn tích lũy nền tảng tiếng Anh | en-found-19 | cefr-2020 | Vận dụng độc lập kiến thức của 19 mục tiêu trước | authored-review-pending |
| zh-found-01 | pinyin-foundation | Âm tiết, bốn thanh và thanh nhẹ | — | gf2021 | Phân tích thanh mẫu/vận mẫu/thanh điệu; đọc ma đúng dấu | authored-review-pending |
| zh-found-02 | pinyin-foundation | Bật hơi và không bật hơi | zh-found-01 | gf2021 | Phân biệt b/p, d/t, g/k mà không đồng nhất với âm hữu thanh tiếng Việt | authored-review-pending |
| zh-found-03 | pinyin-foundation | Nhóm âm đặc thù và ü | zh-found-02 | gf2021 | Phân biệt z/c/s, zh/ch/sh, j/q/x và quy tắc viết ü | authored-review-pending |
| zh-found-04 | pinyin-foundation | Biến điệu thanh ba, 一 và 不 | zh-found-03 | gf2021 | Phân biệt dấu viết chuẩn và cách đọc trong cụm | authored-review-pending |
| zh-found-05 | pinyin-foundation | Đại từ và câu danh tính với 是 | zh-found-04 | gf2021 | Giới thiệu bản thân; phủ định với 不是 | authored-review-pending |
| zh-found-06 | mandarin-foundation | Hỏi với 吗 và từ nghi vấn | zh-found-05 | gf2021 | Tạo câu hỏi có/không, 什么/谁/哪 | authored-review-pending |
| zh-found-07 | mandarin-foundation | Số 0–100 và tuổi | zh-found-06 | gf2021 | Dùng số, 几/多少 và cách hỏi tuổi phù hợp | authored-review-pending |
| zh-found-08 | mandarin-foundation | Thời gian và trật tự câu | zh-found-07 | gf2021 | Đặt từ chỉ thời gian trước động từ | authored-review-pending |
| zh-found-09 | mandarin-foundation | Có và sở hữu | zh-found-08 | gf2021 | Dùng 有/没有 và 的 | authored-review-pending |
| zh-found-10 | mandarin-foundation | Lượng từ cơ bản | zh-found-09 | gf2021 | Dùng 个/本/杯/口/件 đúng ngữ cảnh | authored-review-pending |
| zh-found-11 | mandarin-foundation | Vị trí với 在 và phương hướng | zh-found-10 | gf2021 | Nói ở đâu, gần/cạnh/trái/phải | authored-review-pending |
| zh-found-12 | mandarin-foundation | Muốn và khả năng | zh-found-11 | gf2021 | Dùng 想/要/会/能/可以 theo nghĩa | authored-review-pending |
| zh-found-13 | mandarin-foundation | Phủ định 不 và 没 | zh-found-12 | gf2021 | Phân biệt thói quen/phán đoán với chưa xảy ra | authored-review-pending |
| zh-found-14 | mandarin-foundation | Hành động hoàn thành và 了 nhập môn | zh-found-13 | gf2021 | Không đồng nhất 了 với thì quá khứ | authored-review-pending |
| zh-found-15 | mandarin-foundation | Tính từ và so sánh cơ bản | zh-found-14 | gf2021 | Dùng 很 và 比; tránh 是 + tính từ cơ bản | authored-review-pending |
| zh-found-16 | mandarin-foundation | Cấu tạo chữ và bộ thủ | zh-found-15 | gf2021 | Phân biệt chữ/từ/bộ thủ và ví dụ tra cứu | authored-review-pending |
| zh-found-17 | mandarin-foundation | Nét và thứ tự viết chữ cơ bản | zh-found-16 | gf2021 | Nhận biết nét, thứ tự viết có nguồn đồ họa được phép | authored-review-pending |
| zh-found-18 | mandarin-foundation | Gọi món và mua sắm | zh-found-17 | gf2021 | Hỏi giá, yêu cầu lượng và phản hồi lịch sự | authored-review-pending |
| zh-found-19 | mandarin-foundation | Đọc tin nhắn, lịch và biển báo | zh-found-18 | gf2021 | Tìm thông tin trực tiếp trong văn bản ngắn | authored-review-pending |
| zh-found-20 | mandarin-foundation | Ôn tích lũy nền tảng tiếng Trung | zh-found-19 | gf2021 | Vận dụng độc lập kiến thức của 19 mục tiêu trước | authored-review-pending |
| en-phonetic-map | pre-a1 | Bản đồ nguyên âm/phụ âm và IPA broad | en-found-02 | british-council-phonics | Phân biệt ký hiệu/nhóm âm, áp dụng chính tả và đọc dữ kiện có ngữ cảnh | authored-review-pending |
| zh-pinyin-map | pinyin-foundation | Đủ nhóm thanh mẫu/vận mẫu và chính tả Pinyin | zh-found-04 | mit-pinyin | Phân biệt ký hiệu/nhóm âm, áp dụng chính tả và đọc dữ kiện có ngữ cảnh | authored-review-pending |

## Đánh giá và ôn

- Bài chính 20 mỗi ngôn ngữ là bài ôn tích lũy trong tình huống mới; không sử dụng làm đề thi chính thức.
- Kiểm tra đầu vào lấy 10 câu từ các objective rải trong nền tảng; thiên về kiến thức/đọc, chưa đo nghe–nói, chưa được hiệu chỉnh độ khó. Dữ liệu lưu riêng, không cộng completion hoặc SRS.
- Completion bài là làm đúng toàn bộ câu không gợi ý theo lịch sử gần nhất khi đạt; không chứng minh nhớ bền. SRS là lịch thực hành đơn giản 1/3 ngày rồi tăng, sai ôn hôm nay, gợi ý ngày mai, làm sớm không đẩy hạn.
- Phải có người duyệt bài/phiên âm/dịch/audio và thử với người học thật trước khi kết luận chất lượng/độ đủ.

## Phạm vi cao hơn còn thiếu

Các scope khác trong curriculum.json chưa được phân rã đầy đủ hoặc có nội dung. Không coi tên CEFR/HSK/GF/TOEIC là khóa đã hoàn tất. Ngoài các bài nền tảng A1 đã gắn nhãn, nội dung A1 còn lại, A2–C2 và kỳ thi/cấp chuẩn vẫn là backlog.

| Ngôn ngữ | Track/mức | Chuẩn tham chiếu |
|---|---|---|
| en | pre-a1 | CEFR Companion Volume 2020 |
| en | a1 | CEFR Companion Volume 2020 |
| en | a2 | CEFR Companion Volume 2020 |
| en | b1 | CEFR Companion Volume 2020 |
| en | b2 | CEFR Companion Volume 2020 |
| en | c1 | CEFR Companion Volume 2020 |
| en | c2 | CEFR Companion Volume 2020 |
| en | toeic-part-1 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-2 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-3 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-4 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-5 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-6 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-7 | ETS TOEIC L&R; original non-official material |
| en | it | Lexora internal track |
| en | everyday | Lexora internal track |
| zh | pinyin-foundation | Hanyu Pinyin; internal foundation |
| zh | gf2021-1 | GF0025-2021; not an exam-level equivalence |
| zh | mandarin-foundation | Mục tiêu nền tảng nội bộ, chưa ánh xạ HSK |
| zh | gf2021-2 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-3 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-4 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-5 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-6 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-7 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-8 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-9 | GF0025-2021; not an exam-level equivalence |
| zh | hsk2-1 | HSK legacy six-level exam track |
| zh | hsk2-2 | HSK legacy six-level exam track |
| zh | hsk2-3 | HSK legacy six-level exam track |
| zh | hsk2-4 | HSK legacy six-level exam track |
| zh | hsk2-5 | HSK legacy six-level exam track |
| zh | hsk2-6 | HSK legacy six-level exam track |
| zh | hsk3-2025-1 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-2 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-3 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-4 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-5 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-6 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-7 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-8 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-9 | CTI syllabus 2025; mapping pending verified objective analysis |
| en | legacy-foundation | Legacy internal difficulty; no certified mapping |
| en | legacy-intermediate | Legacy internal difficulty; no certified mapping |
| zh | legacy-foundation | Legacy internal difficulty; no certified mapping |
| zh | legacy-intermediate | Legacy internal difficulty; no certified mapping |

## Bổ sung checkpoint 3

Batch05: en-found-21 mạo từ the/zero article; en-found-22 tân ngữ và sở hữu đứng riêng; en-found-23 chỉ đường/mệnh lệnh/giới từ; en-found-24 so sánh hơn; en-found-25 like/would like và bài ôn. Tiên quyết nối từ en-found-20; 5 objective tương ứng trong curriculum.json có đánh giá/nguồn/status. Có 20 mục giảng, 50 mục từ theo bài, 10 passages dịch tiếng Việt và 42 câu luyện. Chưa phủ trọn A1.

Tài liệu mở nguyên bản tách khỏi objective/completion: MIT Learning Chinese (33 PDF, 78 MP3, đủ PDF 12 Unit/7 bài chữ/7 thứ tự nét) và UNG Brehe’s Grammar Anatomy (1 PDF, 21 chương và đáp án). Trang #open-courses hiển thị theo ngôn ngữ; bản gốc bằng tiếng Anh/Trung, không giả định người mới Việt Nam đã học hết hoặc tài liệu đã dịch. Đủ nội dung nguồn để tra cứu không đồng nghĩa Lexora đã biên soạn A2–C2 hoặc HSK.

Batch06 v1.0.1: zh-found-21 kinh nghiệm 过; 22 diễn tiến/trạng thái 正在/着; 23 bổ ngữ kết quả; 24 thời lượng/số lượt; 25 chỉ đường/nguyên nhân và ôn tích lũy. Mức mandarin-foundation nội bộ, 52 mục từ và 42 câu.

TOEIC Part5 batch01 v1.0.0: en-toeic5-01 từ loại, 02 động từ/thì/bị động, 03 giới từ/liên từ, 04 đại từ/lượng từ/quan hệ, 05 ôn 30 câu. 46 mục từ theo bài/62 câu, mỗi câu bốn lựa chọn, bản dịch và lời giải tiếng Việt. Tiên quyết vào nhánh: en-found-25; các bài thi nối lần lượt. Order 101…105, không nhập thành A2 hoặc coi điểm là TOEIC. Hội thoại/đọc chỉ bổ trợ ngữ cảnh.

Curriculum v0.5.0: 57 objective đã có bài và 84 scope rộng chưa đủ; scope Part5 ghi scope-partial và childObjectiveIds trỏ năm bài đã có. Sửa alias nguồn cũ ets-toeic/cti-2025 về registry toeic-format/hsk-official để không còn tham chiếu rỗng. Bản gốc tài liệu và nhánh thi tách counts/progress rõ ràng.

Batch07 v1.0.0 bổ sung en-found-26…30: so sánh nhất, câu hỏi Wh, phát âm -ed, tháng/ngày và vận dụng mượn đồ/đổi lịch. Tiên quyết nối từ en-found-25, vẫn A1 nội bộ. Có5bài/42câu/50mục từ theo bài,17dạng biến đổi gắn lemma về gốc; chưa coi đầy đủA1. Curriculum0.6.0 có62objective có bài và84scope rộng cần tiếp tục.
