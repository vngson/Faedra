# Coverage report — 2026-12-02, nội dung hiện có

**Chưa hoàn thành toàn bộ Master Plan.** Đã đạt mốc nội dung nền tảng nội bộ; chưa chứng nhận chuẩn hoặc kiểm định độc lập. Sinh từ JSON packs, manifest và SQLite bằng npm run content:report.

## Nội dung có thật

- 97 bài mới: gồm nền tảng/mở rộng và nhánh luyện thi; chi tiết theo ngôn ngữ/mức ở bảng dưới; 370 mục giảng tiếng Việt.
- 1038 mục từ/nghĩa theo bài, gồm 5 tên chữ; 907 nghĩa theo canonicalSenseId sau bỏ tên chữ/lượt ôn. Cách phân rã nghĩa là quy ước biên soạn, chưa kiểm định từ vựng học độc lập.
- 97 điểm ngữ pháp; 97 bài nghe và 97 bài đọc có bản dịch; Mandarin có Pinyin đoạn nghe/đọc; 445/445 ví dụ Mandarin có Pinyin cả câu (không suy ra phát âm đã được người nghe duyệt).
- Câu mới: cloze: 113; mcq: 410; ordering: 85; typed: 314; dictation: 6; tổng 928. Có bài ôn tích lũy en/zh-found-20/25, zh-found-30, en-a2-05 và en-toeic5-05 gồm 30 câu bốn lựa chọn nguyên gốc.
- 0 bài có người duyệt độc lập; tất cả còn nhãn AI tự đối chiếu. Không dùng counts để đánh dấu chuẩn đã hoàn thành.
- Legacy: 24 chủ đề + 4 nhóm câu ban đầu, 232 câu giữ nguyên ID, chưa tính vào đạt chuẩn.

| Ngôn ngữ | Bài mới | Mục từ theo bài | Nghĩa không trùng | Mục tiêu có bài liên kết | Phạm vi chưa gắn bài/mapping |
|---|---:|---:|---:|---:|---:|
| en | 56 | 593 | 503 | 56 | 33 |
| zh | 41 | 445 | 404 | 41 | 51 |

Các mục chưa gắn bài gồm phạm vi rộng chưa phân rã/mapping, không phải danh sách mục tiêu đã kiểm chứng đầy đủ. Không lấy số mục có bài làm phần trăm hoàn thành CEFR/HSK.

## Độ bao phủ theo mức

Các bài tiếng Anh 6–30 được gắn A1 theo phạm vi nền tảng, không tuyên bố đã bao phủ trọn A1. Mandarin tách Pinyin và giao tiếp nền tảng nội bộ; không gán thành HSK/GF.

| Ngôn ngữ | Track/mức | Bài | Câu luyện | Chuẩn tham chiếu |
|---|---|---:|---:|---|
| en | pre-a1 | 6 | 49 | CEFR Companion Volume 2020 |
| en | a1 | 25 | 206 | CEFR Companion Volume 2020 |
| en | a2 | 15 | 172 | CEFR Companion Volume 2020 |
| en | b1 | 0 | 0 | CEFR Companion Volume 2020 |
| en | b2 | 0 | 0 | CEFR Companion Volume 2020 |
| en | c1 | 0 | 0 | CEFR Companion Volume 2020 |
| en | c2 | 0 | 0 | CEFR Companion Volume 2020 |
| en | toeic-part-1 | 0 | 0 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-2 | 0 | 0 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-3 | 0 | 0 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-4 | 0 | 0 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-5 | 5 | 62 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-6 | 5 | 68 | ETS TOEIC L&R; original non-official material |
| en | toeic-part-7 | 0 | 0 | ETS TOEIC L&R; original non-official material |
| en | it | 0 | 0 | Lexora internal track |
| en | everyday | 0 | 0 | Lexora internal track |
| zh | pinyin-foundation | 6 | 49 | Hanyu Pinyin; internal foundation |
| zh | gf2021-1 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | mandarin-foundation | 35 | 322 | Mục tiêu nền tảng nội bộ, chưa ánh xạ HSK |
| zh | gf2021-2 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-3 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-4 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-5 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-6 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-7 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-8 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | gf2021-9 | 0 | 0 | GF0025-2021; not an exam-level equivalence |
| zh | hsk2-1 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk2-2 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk2-3 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk2-4 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk2-5 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk2-6 | 0 | 0 | HSK legacy six-level exam track |
| zh | hsk3-2025-1 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-2 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-3 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-4 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-5 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-6 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-7 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-8 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| zh | hsk3-2025-9 | 0 | 0 | CTI syllabus 2025; mapping pending verified objective analysis |
| en | legacy-foundation | 7 | 58 | Legacy internal difficulty; no certified mapping |
| en | legacy-intermediate | 7 | 58 | Legacy internal difficulty; no certified mapping |
| zh | legacy-foundation | 7 | 58 | Legacy internal difficulty; no certified mapping |
| zh | legacy-intermediate | 7 | 58 | Legacy internal difficulty; no certified mapping |

## Inventory và đánh giá

97 mục tiêu đã biên soạn có bài, ID/tiên quyết/đánh giá/nguồn trong curriculum.json; 84 scope rộng vẫn cần phân rã/biên soạn tiếp (Part 5 đã có nội dung mở đầu). Không coi inventory này là toàn bộ kiến thức hai ngôn ngữ.

| ID | Mục tiêu | Bài/câu | Kiểm định |
|---|---|---|---|
| en-found-01 | Bảng chữ cái và đánh vần tên | en-found-01 (8) | Chờ người duyệt độc lập |
| en-found-02 | Phân biệt âm /ɪ/ và /iː/ | en-found-02 (8) | Chờ người duyệt độc lập |
| en-found-03 | Đại từ chủ ngữ và be | en-found-03 (8) | Chờ người duyệt độc lập |
| en-found-04 | Số 0–10 và số điện thoại | en-found-04 (8) | Chờ người duyệt độc lập |
| en-found-05 | Chào hỏi và hỏi thông tin cá nhân | en-found-05 (9) | Chờ người duyệt độc lập |
| en-found-06 | Số 11–100, tuổi và giá | en-found-06 (8) | Chờ người duyệt độc lập |
| en-found-07 | Danh từ số ít/số nhiều và a/an | en-found-07 (8) | Chờ người duyệt độc lập |
| en-found-08 | Sở hữu và gia đình | en-found-08 (8) | Chờ người duyệt độc lập |
| en-found-09 | Đồ vật và this/that | en-found-09 (8) | Chờ người duyệt độc lập |
| en-found-10 | There is/are và vị trí | en-found-10 (8) | Chờ người duyệt độc lập |
| en-found-11 | Hiện tại đơn khẳng định | en-found-11 (8) | Chờ người duyệt độc lập |
| en-found-12 | Hiện tại đơn phủ định/câu hỏi | en-found-12 (8) | Chờ người duyệt độc lập |
| en-found-13 | Giờ, ngày và tần suất | en-found-13 (8) | Chờ người duyệt độc lập |
| en-found-14 | Can/cannot và lời đề nghị | en-found-14 (8) | Chờ người duyệt độc lập |
| en-found-15 | Đếm được/không đếm được | en-found-15 (8) | Chờ người duyệt độc lập |
| en-found-16 | Hiện tại tiếp diễn | en-found-16 (8) | Chờ người duyệt độc lập |
| en-found-17 | Quá khứ đơn nhập môn | en-found-17 (8) | Chờ người duyệt độc lập |
| en-found-18 | Lên kế hoạch với going to | en-found-18 (8) | Chờ người duyệt độc lập |
| en-found-19 | Đọc thông báo và email ngắn | en-found-19 (8) | Chờ người duyệt độc lập |
| en-found-20 | Ôn tích lũy nền tảng tiếng Anh | en-found-20 (10) | Chờ người duyệt độc lập |
| zh-found-01 | Âm tiết, bốn thanh và thanh nhẹ | zh-found-01 (8) | Chờ người duyệt độc lập |
| zh-found-02 | Bật hơi và không bật hơi | zh-found-02 (8) | Chờ người duyệt độc lập |
| zh-found-03 | Nhóm âm đặc thù và ü | zh-found-03 (8) | Chờ người duyệt độc lập |
| zh-found-04 | Biến điệu thanh ba, 一 và 不 | zh-found-04 (8) | Chờ người duyệt độc lập |
| zh-found-05 | Đại từ và câu danh tính với 是 | zh-found-05 (9) | Chờ người duyệt độc lập |
| zh-found-06 | Hỏi với 吗 và từ nghi vấn | zh-found-06 (8) | Chờ người duyệt độc lập |
| zh-found-07 | Số 0–100 và tuổi | zh-found-07 (8) | Chờ người duyệt độc lập |
| zh-found-08 | Thời gian và trật tự câu | zh-found-08 (8) | Chờ người duyệt độc lập |
| zh-found-09 | Có và sở hữu | zh-found-09 (8) | Chờ người duyệt độc lập |
| zh-found-10 | Lượng từ cơ bản | zh-found-10 (8) | Chờ người duyệt độc lập |
| zh-found-11 | Vị trí với 在 và phương hướng | zh-found-11 (8) | Chờ người duyệt độc lập |
| zh-found-12 | Muốn và khả năng | zh-found-12 (8) | Chờ người duyệt độc lập |
| zh-found-13 | Phủ định 不 và 没 | zh-found-13 (8) | Chờ người duyệt độc lập |
| zh-found-14 | Hành động hoàn thành và 了 nhập môn | zh-found-14 (8) | Chờ người duyệt độc lập |
| zh-found-15 | Tính từ và so sánh cơ bản | zh-found-15 (8) | Chờ người duyệt độc lập |
| zh-found-16 | Cấu tạo chữ và bộ thủ | zh-found-16 (8) | Chờ người duyệt độc lập |
| zh-found-17 | Nét và thứ tự viết chữ cơ bản | zh-found-17 (8) | Chờ người duyệt độc lập |
| zh-found-18 | Gọi món và mua sắm | zh-found-18 (8) | Chờ người duyệt độc lập |
| zh-found-19 | Đọc tin nhắn, lịch và biển báo | zh-found-19 (8) | Chờ người duyệt độc lập |
| zh-found-20 | Ôn tích lũy nền tảng tiếng Trung | zh-found-20 (10) | Chờ người duyệt độc lập |
| en-phonetic-map | Bản đồ nguyên âm/phụ âm và IPA broad | en-phonetic-map (8) | Chờ người duyệt độc lập |
| zh-pinyin-map | Đủ nhóm thanh mẫu/vận mẫu và chính tả Pinyin | zh-pinyin-map (8) | Chờ người duyệt độc lập |
| en-found-21 | A/an, the và khi không dùng mạo từ | en-found-21 (8) | Chờ người duyệt độc lập |
| en-found-22 | Me, mine: tân ngữ và sở hữu đứng riêng | en-found-22 (8) | Chờ người duyệt độc lập |
| en-found-23 | Hỏi đường, giới từ và lời chỉ dẫn | en-found-23 (8) | Chờ người duyệt độc lập |
| en-found-24 | So sánh hơn và chọn phương án phù hợp | en-found-24 (8) | Chờ người duyệt độc lập |
| en-found-25 | Sở thích, lời mời và buổi hẹn: ôn mở rộng | en-found-25 (10) | Chờ người duyệt độc lập |
| zh-found-21 | Đã từng với 过: kinh nghiệm và lần cụ thể | zh-found-21 (8) | Chờ người duyệt độc lập |
| zh-found-22 | 正在 và 着: đang làm hay trạng thái duy trì | zh-found-22 (8) | Chờ người duyệt độc lập |
| zh-found-23 | Nghe hiểu, làm xong: bổ ngữ kết quả | zh-found-23 (8) | Chờ người duyệt độc lập |
| zh-found-24 | Giờ nào, bao lâu, mấy lần: thời lượng và số lượt | zh-found-24 (8) | Chờ người duyệt độc lập |
| zh-found-25 | Hỏi đường và hẹn gặp: ôn tiếng Trung mở rộng | zh-found-25 (10) | Chờ người duyệt độc lập |
| en-toeic5-01 | Part 5 · Nhìn cấu trúc trước khi chọn từ loại | en-toeic5-01 (8) | Chờ người duyệt độc lập |
| en-toeic5-02 | Part 5 · Chủ ngữ, thì và câu bị động | en-toeic5-02 (8) | Chờ người duyệt độc lập |
| en-toeic5-03 | Part 5 · Giới từ, liên từ và ranh giới mệnh đề | en-toeic5-03 (8) | Chờ người duyệt độc lập |
| en-toeic5-04 | Part 5 · Đại từ, lượng từ và mệnh đề quan hệ | en-toeic5-04 (8) | Chờ người duyệt độc lập |
| en-toeic5-05 | Part 5 · Bài ôn 30 câu trong tình huống mới | en-toeic5-05 (30) | Chờ người duyệt độc lập |
| en-found-26 | So sánh nhất: chọn trong một nhóm | en-found-26 (8) | Chờ người duyệt độc lập |
| en-found-27 | Hỏi đúng thông tin với who, where, when và how | en-found-27 (8) | Chờ người duyệt độc lập |
| en-found-28 | Đọc đuôi -ed và kể việc đã làm | en-found-28 (8) | Chờ người duyệt độc lập |
| en-found-29 | Tháng, số thứ tự và ngày tháng không mơ hồ | en-found-29 (8) | Chờ người duyệt độc lập |
| en-found-30 | Mượn đồ, đổi lịch và đọc thông báo: ôn A1 mở rộng | en-found-30 (10) | Chờ người duyệt độc lập |
| zh-found-26 | So sánh rõ tiêu chí: 比, 没有 và 一样 | zh-found-26 (10) | Chờ người duyệt độc lập |
| zh-found-27 | Nói rõ nguyên nhân, nhượng bộ và điều kiện | zh-found-27 (10) | Chờ người duyệt độc lập |
| zh-found-28 | Làm được đến đâu: 听得懂, 看不见 và 做不完 | zh-found-28 (10) | Chờ người duyệt độc lập |
| zh-found-29 | Mô tả cách làm với 得; phân biệt 的, 地, 得 | zh-found-29 (10) | Chờ người duyệt độc lập |
| zh-found-30 | Ôn tích lũy: đổi lịch, chọn phòng và nhờ hỗ trợ | zh-found-30 (12) | Chờ người duyệt độc lập |
| en-a2-01 | Một việc đang diễn ra trong quá khứ | en-a2-01 (10) | Chờ người duyệt độc lập |
| en-a2-02 | Quy định và lựa chọn: must, have to, don’t have to | en-a2-02 (10) | Chờ người duyệt độc lập |
| en-a2-03 | Đã từng: have/has + V3 và câu hỏi kinh nghiệm | en-a2-03 (10) | Chờ người duyệt độc lập |
| en-a2-04 | Việc đã xong và việc còn chờ: just, already, yet | en-a2-04 (10) | Chờ người duyệt độc lập |
| en-a2-05 | Ôn tích lũy: chuẩn bị một buổi gặp gia đình | en-a2-05 (12) | Chờ người duyệt độc lập |
| en-a2-06 | Nói về tương lai: quyết định, dự định và lịch hẹn | en-a2-06 (12) | Chờ người duyệt độc lập |
| en-a2-07 | Điều kiện thực: nếu xảy ra thì sẽ làm gì | en-a2-07 (12) | Chờ người duyệt độc lập |
| en-a2-08 | Bao nhiêu là đủ: a few, a little, too và enough | en-a2-08 (12) | Chờ người duyệt độc lập |
| en-a2-09 | Nối ý đúng: because, so, but và although | en-a2-09 (12) | Chờ người duyệt độc lập |
| en-a2-10 | Ôn tích lũy: tổ chức buổi đọc sách gia đình | en-a2-10 (12) | Chờ người duyệt độc lập |
| en-a2-11 | Động từ nối động từ: muốn làm, thích làm và dự định | en-a2-11 (12) | Chờ người duyệt độc lập |
| en-a2-12 | Nói rõ người nào, vật nào với who, which và that | en-a2-12 (12) | Chờ người duyệt độc lập |
| en-a2-13 | Bị động nhập môn: việc gì được làm và lúc nào | en-a2-13 (12) | Chờ người duyệt độc lập |
| en-a2-14 | Kể lại lời nói: ai nói, nói lúc nào và ý còn đúng không | en-a2-14 (12) | Chờ người duyệt độc lập |
| en-a2-15 | Ôn tích lũy: nhận đồ, phân việc và kiểm tin nhắn | en-a2-15 (12) | Chờ người duyệt độc lập |
| zh-found-31 | Từ đâu đến đâu: 从, 到 và khoảng cách với 离 | zh-found-31 (10) | Chờ người duyệt độc lập |
| zh-found-32 | Đưa cho ai: 给, 送给 và người nhận | zh-found-32 (10) | Chờ người duyệt độc lập |
| zh-found-33 | Mang vào hay mang ra: 来/去 theo điểm nhìn | zh-found-33 (10) | Chờ người duyệt độc lập |
| zh-found-34 | Làm gì với vật đã biết: 把 và kết quả cụ thể | zh-found-34 (11) | Chờ người duyệt độc lập |
| zh-found-35 | Ôn nhiệm vụ: đến đúng nơi, giao đúng người và cất đúng vật | zh-found-35 (12) | Chờ người duyệt độc lập |
| en-toeic6-01 | Part 6 · Từ cấu trúc câu đến mạch văn | en-toeic6-01 (12) | Chờ người duyệt độc lập |
| en-toeic6-02 | Part 6 · Chọn từ theo quan hệ ý và cụm từ | en-toeic6-02 (12) | Chờ người duyệt độc lập |
| en-toeic6-03 | Part 6 · Điền cả câu bằng liên kết trước–sau | en-toeic6-03 (12) | Chờ người duyệt độc lập |
| en-toeic6-04 | Part 6 · Mốc ngày, thay đổi lịch và đối tượng của đại từ | en-toeic6-04 (12) | Chờ người duyệt độc lập |
| en-toeic6-05 | Part 6 · Ôn bốn văn bản, mười sáu chỗ trống | en-toeic6-05 (20) | Chờ người duyệt độc lập |
| zh-found-36 | Ai làm, vật nào chịu tác động: 被 và 把 | zh-found-36 (10) | Chờ người duyệt độc lập |
| zh-found-37 | Ngày càng và càng…càng…: 越来越, 越…越… | zh-found-37 (10) | Chờ người duyệt độc lập |
| zh-found-38 | Lại làm lần nữa: 又 và 再 theo ngữ cảnh | zh-found-38 (10) | Chờ người duyệt độc lập |
| zh-found-39 | Sớm hay mãi mới: 就 và 才 so với kỳ vọng | zh-found-39 (11) | Chờ người duyệt độc lập |
| zh-found-40 | Ôn tích lũy: một buổi gặp, đồ thất lạc và kế hoạch làm lại | zh-found-40 (12) | Chờ người duyệt độc lập |

## Audio và offline

- 470 file WAV được ghi trong manifest (gồm đoạn/câu và bản nối hội thoại); 147 binding nội dung có audio. Không cộng segment/binding thành số bài.
- 141/189 bài nghe/đọc cần audio có file local; còn 48. 5 đoạn đọc có chỗ trống luyện thi được loại khỏi TTS có chủ đích; không đọc số ô trống thành lời thoại. Tạo bằng Kokoro ONNX, en v1.0/zh v1.1-zh, có hash text/voice/model/settings, cache và resume.
- Tất cả audio có status generated-unreviewed: **0 file được người duyệt phát âm**. WAV không im lặng/có checksum không chứng minh phát âm đúng.
- Generator chạy với --offline khóa socket kết nối; kiểm thử đọc RIFF/PCM/checksum và HTTP localhost; browser đã giải mã/phát một WAV local (readyState=4, currentTime tăng, URL localhost). Chưa kiểm tra bằng cách ngắt Internet vật lý hoặc nghe duyệt toàn bộ.
- Be Vietnam Pro 400/500/600/700 đã bundle với OFL, hash và commit; styles.css không gọi Google Fonts.
- Web Speech chỉ là fallback cho mục chưa có file, có thể cần mạng. Không gọi toàn bộ kho audio là đã hoàn thành offline.
- 465 WAV đang được binding hiện hành tham chiếu; 5 asset đánh dấu đã thay lựa chọn phát âm được giữ để audit, không đưa vào audio-map. Tổng số WAV/cache không phải số audio đang dùng.
- 6/6 câu nghe–chép có WAV local riêng.
- content/tts-pronunciation.json ghi sửa theo cụm cho 多长时间 (长 cháng), 过 kinh nghiệm nhẹ và 过马路/经过 thanh4. Đã kiểm7mẫu đầu ra G2P, không phải nghe duyệt âm học; fingerprint chỉ đổi ở văn bản chứa cụm liên quan.

| Ngôn ngữ | Hội thoại có audio / tổng | Bài đọc có audio / tổng |
|---|---:|---:|
| en | 41/56 | 40/51 |
| zh | 31/41 | 29/41 |
- Audio cần xử lý thủ công: zh-found-01-reading: mixed-script teaching passage: manual audio needed; zh-found-04-reading: mixed-script teaching passage: manual audio needed.

## Tài liệu mở tải nguyên bản

Tách khỏi số bài/mục tiêu/từ vựng Lexora. Có thể mở từ #open-courses, lọc phần/loại/tìm tên và phân trang; MP3 phát local có tốc độ và dừng. Tệp gốc giữ toàn bộ thông báo bản quyền; chưa dịch toàn bộ sang tiếng Việt.

| Nguồn | PDF | MP3 | Dung lượng | Giấy phép |
|---|---:|---:|---:|---|
| Learning Chinese: A Foundation Course in Mandarin (汉语基础教材) | 33 | 78 | 94.4 MiB | CC-BY-NC-SA-4.0 |
| Brehe’s Grammar Anatomy | 1 | 0 | 2.1 MiB | CC-BY-SA-4.0 except where otherwise noted inside the original |

MIT: đủ PDF Unit 1–12, 7 bài chữ và 7 bài thứ tự nét; 78 MP3 riêng được liên kết từ bốn phần. Mục 9.12 trên trang nguồn trùng URL với 9.11; không tuyên bố có bản thu 9.12 độc lập. UNG: sách ngữ pháp 21 chương có bài tập/đáp án; dành cho người đã có nền, không là khóa ESL nhập môn. SHA/URL/giấy phép tại content/open-course.json và content/open-english.json.

- 17 mục từ có nhãn dạng biến đổi và lemma; canonicalSenseId dùng dạng gốc để tránh cộng đuôi quá khứ/so sánh nhất thành nghĩa mới riêng. Các batch trước vẫn cần rà từ vựng học độc lập.

## Luồng học đã triển khai

- Lộ trình học lấy số bài hiện hành theo ngôn ngữ, gồm nhánh thi sau nền tảng, đọc bài trước, khóa kiểm tra cả bài theo tiên quyết; giữ luyện riêng/sổ tay.
- SRS theo profile/ngôn ngữ: sai đến hạn hôm nay, có gợi ý ngày mai, đúng 1/3 ngày rồi tăng; làm sớm không đẩy hạn.
- Kiểm tra đầu vào 10 câu lấy mẫu kiến thức/đọc, lưu riêng, không cộng luyện thường/completion và không chứng nhận nghe/nói hoặc điểm chuẩn. Cần hiệu chỉnh blueprint/độ khó bằng thử nghiệm thật.
- Thư viện từ/ngữ pháp/nghe–đọc theo mức, tìm kiếm/phân trang; mẫu câu kèm bản dịch.

## Dữ liệu tham chiếu

Từ điển là tra cứu, không cộng vào vốn từ đã được dạy.

| Nguồn | Mục nhập SQLite | Checksum nguồn |
|---|---:|---|
| cmudict | 135166 | 81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22 |
| cc-cedict | 125479 | 501f7858296b3d4f8a58aeeacf1dfdff05bb80713b3a2cc6d575b7029cad138c |

## Truy cập LAN

Server nghe0.0.0.0:5173 với npm run dev/lan; IP tự theo máy. Cho các peer IPv4private đi qua router, không liệt kê từng /24. Firewall chỉ Node/TCP5173/Wi-Fi, LocalAddressAny và remote10/8,172.16/12,192.168/16. Đăng nhập sonvn/aiky, session12giờ và kiểm quyền từngprofile; không còn mã giađình. Không mở routerWAN hoặc tắt firewall. Xem docs/LAN.md.

## Còn thiếu để hoàn thành Master Plan

- Người duyệt độc lập toàn bộ bài/phiên âm/dịch và audio; kiểm tra độ tự nhiên, biến thể và độ khó, không gắn human-reviewed chỉ vì tests pass.
- Xem bảng theo mức để biết số bài hiện có ở A2 và các Parts TOEIC. Các batch mở đầu chưa chứng minh đủ A2 hoặc đủ nhánh thi. B1–C2, TOEIC Parts còn trống, IT/đời sống nâng cao và các cấp GF/HSK vẫn cần nội dung thật; phần A1 còn cần kiểm phạm vi theo năng lực. Không quy đổi điểm thi hoặc hiệu chỉnh độ khó khi chưa có bằng chứng. Các nhãn rỗng còn là backlog, chưa là khóa hoàn chỉnh. Mapping HSK theo syllabus chính thức chưa được xác minh đầy đủ.
- Audio còn thiếu theo số đếm ở trên; từ vựng/nghe chép có thể còn fallback. Cần chạy tiếp batch, nghe duyệt, xác nhận mọi mục được dùng khi ngắt mạng.
- Cần hiệu chỉnh bài đầu vào và SRS bằng dữ liệu sử dụng thực tế, mở rộng đánh giá tích lũy/nghe phân biệt, kiểm thử screen reader/thiết bị thật.

Checkpoint/lệnh tiếp tục: docs/CHECKPOINT.md. Chi tiết công việc: CONTENT_BACKLOG.md.

## Rà soát toàn bộ nội dung hiện có

- Audit 2026-12-02T14:56:16.675Z: 125 nhóm bài / 1160 câu; 7038 phép kiểm chấm lựa chọn, biến thể Unicode/khoảng trắng; 0 lỗi kỹ thuật. Kiểm đáp án bằng chính answer key không là kiểm định ngôn ngữ độc lập.
- [Rà nội dung và cách bắt đầu học](docs/CURRICULUM_AUDIT_2026-11-30.md), [học thử trình duyệt](docs/LEARNER_TRIAL_2026-11-30.md). JSON từng bài tại content/audits/curriculum-audit.json; các bản rà chữ gắn checksum tại content/audits/. Đối chiếu checksum từng pack, không dùng ledger cũ như thể đã rà bản mới.
- Bản rà chữ ngày 2026-11-30 chỉ áp dụng 62 bài/530 câu ở checksum ghi trong ledger cũ; không tự bao gồm các batch mới hoặc các phiên bản sửa sau đó. Xem docs/CONTENT_REVIEW_BATCH_08_A2_01.md và content/audits/text-review-2026-12-02.json cho batch mở đầu; đợt25bài tiếp theo và295vídụPinyin xem docs/CURRICULUM_EXPANSION_2026-12-02.md và content/audits/text-review-2026-12-02-expansion-02.json. 232 câu cũ vẫn tách legacy. Chưa có người bản ngữ duyệt toàn bộ audio hoặc bằng chứng hiệu quả học.
