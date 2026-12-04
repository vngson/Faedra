# Giáo trình mở rộng lần 2 — 2026-12-02

Đã nhập **25 bài mới / 294 câu luyện**, bổ sung Pinyin cho **295 câu ví dụ cũ**. Kho hiện có **97 bài mới / 928 câu mới**, cộng 232 câu legacy thành 1.160 câu. Chưa hoàn thành toàn bộ Master Plan; không gọi số lượng này là chứng nhận một cấp CEFR, HSK hoặc điểm TOEIC.

## Nội dung thực tế

| Pack v1.0.0 | Bài | Câu | Nội dung |
|---|---|---:|---|
| a2-batch-02 | en-a2-06…10 | 60 | Tương lai và lịch hẹn; điều kiện thực; lượng từ, too/enough; nguyên nhân/nhượng bộ; ôn tích lũy |
| a2-batch-03 | en-a2-11…15 | 60 | Mẫu động từ to V/V-ing; mệnh đề quan hệ xác định; bị động; tường thuật và mốc thời gian; bài ôn |
| foundation-batch-09 | zh-found-31…35 | 53 | 从/到/离; 给/người nhận; bổ ngữ hướng theo điểm nhìn; 把 và kết quả; nhiệm vụ liên kết |
| foundation-batch-10 | zh-found-36…40 | 53 | 被 và vai tác nhân; 越来越/越…越; 又/再; 就/才; ôn theo dữ kiện và kế hoạch |
| toeic-part6-batch-01 | en-toeic6-01…05 | 68 | Hoàn thành văn bản, collocation, câu chèn, đại từ và lịch; bài ôn 4 văn bản/16 chỗ trống |

Mỗi pack có 50 mục từ/ví dụ, 20 mục giảng và 10 đoạn nghe/đọc. Tổng đợt này: 250 mục từ theo bài, 250 ví dụ/bản dịch, 100 mục giảng và 50 đoạn. Từ được ôn lại không được coi là từ mới độc lập. A2 hiện có 15 bài; các bài bị động/tường thuật là cầu nối nội bộ, không tự suy tương đương nhãn cấp trên trang nguồn.

Part 6 có **32 câu hoàn thành văn bản bốn lựa chọn**, 36 câu hỗ trợ khác; không cộng 68 thành 68 câu đúng dạng đề thi. Mỗi câu đúng dạng hiển thị toàn văn bản có chỗ trống. Năm đoạn đọc có ô trống được đánh dấu audio N/A và bỏ khỏi TTS, tránh đọc số ô như lời thoại; năm đoạn nghe là ngữ cảnh hỗ trợ, không phải phần nghe trong bài thi Part 6. Câu hỏi và tình huống viết mới, không sao chép ETS/IIBC.

## Hoàn thiện Pinyin câu ví dụ

Đã biên soạn 282 câu không trùng, gắn vào 295 ví dụ còn thiếu trong 26 bài cũ. Một agent khác đối chiếu lại toàn bộ Hanzi/Pinyin; đây là hai lượt rà AI, không phải người bản ngữ duyệt. Khi cộng batch08 và hai batch mới, **445/445 ví dụ Mandarin hiện hành có Pinyin cả câu**. Legacy vẫn tách riêng.

Quy ước: thanh từ điển cho 一/不 và chuỗi thanh ba; trợ từ và âm nhẹ theo ngữ cảnh. Cách viết không tự xác nhận TTS đã thực hiện đúng biến điệu trong lời nói. Đã kiểm các trường hợp 女/绿, 多长时间, nét 提/折, 过/着/了 và chữ 还 nhiều cách đọc theo nghĩa.

Sáu pack tăng phiên bản, bản trước giữ nguyên trong content/archive:

- foundation-batch-01: 1.0.2 → 1.0.3.
- foundation-batch-02 và 03: 1.0.3 → 1.0.4.
- foundation-batch-04: 1.0.2 → 1.0.3.
- foundation-batch-06: 1.0.1 → 1.0.2.
- pronunciation-supplement: 1.0.2 → 1.0.3.

Đã đối chiếu không thay nguyên văn, dịch, mục từ, đoạn nghe/đọc hoặc đáp án trong các bản sửa Pinyin. ID giữ nguyên. Ledger gồm từng ví dụ và checksum trước/sau tại content/audits/pinyin-example-review-2026-12-02.json. Ledger cũ không được tự mang sang phiên bản mới như thể đã duyệt checksum mới.

## Rà nội dung và kiểm thử

Mỗi pack mới được người biên soạn AI tự rà, agent khác hoặc root đọc lại nội dung/đáp án. Những sửa cụ thể gồm: thêm các trật tự câu hợp lệ; làm rõ giờ sáng/chiều; tách ga tàu hỏa và ga tàu điện ngầm; làm rõ việc tặng quà còn dự định; giới hạn nghĩa không gian của 回去; thay phương án có thể tranh luận trong Part 6; thay câu nghe về disclaimer bằng hội thoại nguyên gốc về mượn laptop; tránh câu bổ trợ chỉ hỏi lại đáp án đã hỏi ở ô trống.

- **56/56 tests đạt**, gồm tài khoản/migration/backup/đáp án/nguồn/media; thêm kiểm Pinyin đầu vào, độ phủ câu ví dụ và luồng Part 6. Log: .test-artifacts/expansion-02-tests.log.
- **Audit 1.160 câu / 7.038 phép chấm, 0 lỗi kỹ thuật**, đi hết lộ trình bằng hồ sơ giả trong SQLite bộ nhớ. Kiểm cấu trúc/chấm bằng answer key không chứng minh answer key luôn đúng về ngôn ngữ.
- Browser thật trên loopback5180/DB bộ nhớ: mở en-toeic6-01, thấy văn bản có ô và bốn phương án; trả lời q01=confirmed, nhận đúng và lời giải. Mở zh-found-01 thấy Pinyin từng câu; mở zh-found-40 thấy đủ nội dung/Pinyin/đọc. Không tuyên bố đã bấm toàn bộ 294 câu mới trong browser.
- Server gia đình5173: hai tài khoản đăng nhập/đăng xuất thành công, đọc được en-a2-10/15, en-toeic6-05 và zh-found-01/35/40; không ghi lượt học giả.
- Sao lưu trước: backups/lexora-2026-12-02-before-expansion-02.sqlite. Sau import 11 pack mới/phiên bản mới, sáu bảng profiles/accounts/attempts/bookmarks/review_cards/lesson_completion khớp backup; SQLite quick_check=ok.
- Tất cả năm script tác giả mới tái tạo đối tượng JSON đúng bằng pack đã rà; không ghi đè phiên bản khác checksum.

Chi tiết từng pack nằm trong CONTENT_REVIEW_A2_BATCH02.md, CONTENT_REVIEW_A2_BATCH03.md, CONTENT_REVIEW_BATCH09.md, CONTENT_REVIEW_BATCH10.md và CONTENT_REVIEW_TOEIC6_BATCH01.md. Các con số tự kiểm trong các file agent là lượt kiểm trước chỉnh sửa của root; audit toàn kho và ledger expansion-02 là mốc cuối.

## Nguồn và giới hạn còn lại

British Council, Cambridge, Oxford CTCFL và IIBC/ETS chỉ được dùng tham khảo kiến thức/định dạng; không giả định có giấy phép mở để sao chép bài tập, đề mẫu hoặc tài sản. Bản gốc MIT/UNG, từ điển và giấy phép đã nhập từ trước giữ nguyên. Registry và hồ sơ đọc nguồn nằm trong content/sources.json và content/audits/*-sources.json. Không thêm API trả phí, video, dependency hay thay branding.

Audio lấy số thực tế trong COVERAGE_REPORT.md/manifest. Job từ đợt trước còn chạy thì không mở writer thứ hai; việc tồn tại file/checksum/PCM không thay nghe duyệt phát âm. **0 bài/audio được người dạy hoặc người bản ngữ duyệt**; rà AI không được đổi nhãn này.

Chưa đủ toàn A2, B1–C2, TOEIC Parts1–4/7, phần Part5/6 còn lại, IT/đời sống nâng cao hoặc HSK theo syllabus có mapping được kiểm chứng. Chưa có bằng chứng hiệu chỉnh độ khó/hiệu quả học hoặc kiểm âm học đầy đủ. Những phần này vẫn là backlog, không đánh dấu hoàn thành bằng số bài. Báo cáo hiện giữ 84 phạm vi chưa gắn bài/mapping (33 Anh,51 Trung), gồm cả scope rộng chưa phân rã; không tính phần trăm hoàn thành chuẩn từ con số này.
