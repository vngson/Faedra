# Content schema v2

Ghi chú hiện hành 2026-12-02: phần mô tả loopback/mã gia đình ở cuối là lịch sử. Server gia đình hiện dùng tài khoản riêng, session và kiểm quyền theo profile; --lan nghe0.0.0.0:5173 với guard LAN riêng/Host/Origin. Quy tắc mạng hiện hành tại docs/LAN.md; không dùng mô tả lịch sử để bỏ authentication.

Nội dung chạy thật nằm trong `content/packs/*.json`, không nhúng vào UI. `lib/content.js` kiểm tra trước khi `lib/store.js` nhập transaction. Bản cũ `data.js`/`materials.js` chỉ giữ làm nguồn fixture migration, không được server cấp cho trình duyệt.

| Thực thể | Trường chính và ràng buộc |
|---|---|
| Pack | schemaVersion=2; id; semver version; provenance.author/license/sources; các collection bên dưới |
| Objective | id ổn định; language; level; title; prerequisites[]; assessment; sources[]; status; mappingStatus. Inventory gốc ở curriculum.json |
| Lexeme | id; headword; sense cụ thể; meaningVi; pronunciation; pronunciationSystem; exampleIds; canonicalSenseId (không tính lượt ôn thành từ mới); kind=letter/lexical |
| Example | id; text nguyên văn; translationVi |
| Grammar | id; title; form; usage; exceptions; commonErrorsVi; examples |
| Passage | id; language; kind; text; translationVi; audioStatus; audioId=null khi chưa có audio |
| Lesson | id; language; level; track; title/summary; objectives/prerequisites; sections chứa giảng giải thật; lexemeIds/grammarIds/listeningIds/readingIds/exerciseIds; contentVersion; sources; reviewStatus/reviewNotes |
| Exercise | id; lessonId; type=listen/vocab/grammar/reading; format; prompt/hint/explanation; mcq có options/answer; dạng đóng khác có acceptedAnswers/normalization; ordering thêm tokens; nghe có audio (text, chưa phải file), đọc có passage |

ID dùng ASCII chữ/số/`.`/`_`/`-`, tối đa 120 ký tự. Không đổi ID câu cũ. Không có HTML thực thi trong pack: toàn bộ văn bản được escape bằng `escapeText` trước khi render. Chỉ thêm `<br>` từ newline sau escape. Không dùng đường dẫn do pack cung cấp để đọc file server.

Review status: `legacy` (chưa kiểm định), `needs-review`, `ai-authored-checked` (AI tự đối chiếu, không phải độc lập), `human-reviewed` (chỉ khi có reviewer và bằng chứng). Bài mới đang ở ai-authored-checked. Counts không tự nâng trạng thái hoặc chứng nhận mức học.

Ví dụ Mandarin có thể thêm `pinyin` đã biên soạn; lessonView trả `examplePinyin` và UI escape/hiển thị khi có. Trường này không tự sinh từ Hanzi; các pack cũ không có vẫn mở bình thường. Ngày 2026-12-02 có 50 câu ví dụ trong batch08 đã điền trường này.

Mở rộng lần2 cùng ngày: đã điền tất cả445vídụMandarin hiện hành; trường vẫn optional để tương thích legacy, nhưng nếu có phải là chuỗi không rỗng. Test giáo trình hiện hành yêu cầu Pinyin mỗi ví dụ; không suy phiên âm từ TTS. Part6 dùng `examFormat: original-part6-four-options` cho câu đúng dạng; nghe và drill hỗ trợ không cộng thành số câu thi. Passage đọc có ô trống đặt `audioStatus: not-applicable-gapped-exam-reading`, được loại khỏi generator/denominator audio thay vì gọi là transcript nghe. Không thay yêu cầu có đoạn nghe hỗ trợ riêng cho mỗi bài.

Đáp án: NFC Unicode, thống nhất apostrophe cong/thẳng, gộp khoảng trắng, có thể bỏ dấu câu và không phân biệt hoa thường. **Không bỏ dấu thanh, dấu ü hoặc dấu tiếng Việt.** Chỉ chấm tập đáp án đóng đã biên soạn. Không dùng so khớp chuỗi này để tuyên bố chấm nói/viết tự do.

SQLite dùng schema migrations 1–3; PRAGMA foreign_keys, WAL. Import pack cùng id/version/checksum là no-op; cùng version khác checksum bị từ chối. Checksum pack = SHA256 của JSON.stringify đối tượng đã parse, khác checksum bytes của file nguồn tham chiếu. Tăng version khi sửa; lưu bản trước ở content/archive. Import không xóa ID cũ để tránh phá lịch sử; các câu bị rút khỏi bài cần quy trình retire có kiểm thử trước khi có dữ liệu loại đó.

Đợt đổi thương hiệu Aucora tăng patch version của cả 17 pack; bản cũ trong `content/archive` giữ nguyên để đối chiếu checksum. Khi nhập `aucora-legacy`, store chuyển `pack_id` nội dung từ mã thương hiệu cũ trong cùng transaction, giữ lịch sử pack và mọi ID bài/câu/hồ sơ/tiến độ. Không xóa bảng `packs` hoặc bỏ kiểm tra checksum để khởi động.

Mỗi profile có preferences, attempts (ID idempotent), bookmarks và lesson_completion riêng. attempts mới được chấm ở server. lesson_completion hiện là đã làm đúng tất cả câu của bài, không dùng gợi ý ở lượt gần nhất khi đạt; không phải năng lực bền vững hoặc hoàn thành chuẩn. Legacy không tạo completion chuẩn.

Migration aucora-v1: giữ nguyên key trình duyệt; tạo profile mới, giữ JSON gốc và biên nhận SHA256 trong SQLite; đếm số lượt/câu lưu, báo index bị từ chối, nhập lại cùng snapshot không nhân đôi. Không cắt lịch sử mới ở 3.000 lượt. JSON backup tiến độ tạo profile mới khi restore; SQLite backup lưu toàn bộ dữ liệu gồm raw migration/dictionary. Không restore ghi đè database đang dùng.

API ngân hàng câu hỏi phân trang 1–100 (UI 12), session tối đa 4 câu hoặc một bài; không gửi toàn bộ question bank/đáp án trước khi chấm. API chỉ loopback, kiểm Host/Origin và JSON. Đây là máy gia đình tin cậy, không có authentication/LAN/cloud.

## Bổ sung schema migrations 2–3

`review_cards(profile_id,question_id,due,interval_days,repetitions)` có PK theo profile/câu. Sai: interval0 hôm nay; gợi ý:1 ngày; đúng không gợi ý:1/3 ngày rồi tăng 2.2, tối đa180. Lượt làm sớm không đẩy hạn xa hơn. Retry cùng attempt ID không lập lịch hai lần. Migration3 đưa lượt nền tảng trước đây vào hàng ôn với repetitions=0 và due là ngày lượt cuối, không suy ra mastery; legacy không được nâng thành hoàn thành chuẩn.

`diagnostics(id,profile_id,data)` giữ blueprint/questions/answers và khuyến nghị riêng. Không ghi vào attempts/review_cards/completion; 10 câu thiên kiến thức/đọc, không chứng nhận nghe/nói hay chuẩn. JSON backup thêm reviewCards/diagnostics tùy chọn, restore bản cũ vẫn được.

Lộ trình lấy bài hiện hành theo ngôn ngữ, theo order hoặc số ID, tính missingPrerequisites từ các objective của bài đã đạt. Đọc bài mở; session kiểm tra cả bài bị khóa nếu thiếu tiên quyết; luyện riêng vẫn cho ôn từng điểm.

`content/audio-manifest.json` tách assets theo hash và bindings theo entity ID. Asset gồm đường dẫn SHA-only, checksum bytes, text/voice/model/settings, PCM/frame/seconds và review status; binding có full asset/segments/contentHash. Server cấp audio-map nhẹ và WAV theo regex an toàn; không nhận đường dẫn tùy ý. Sửa nội dung/voice/model phải đổi fingerprint, không giữ audio cũ theo ID đơn thuần. Font manifest cũng ghi nguồn/version/hash/OFL.

Các nhãn audioStatus trong passage pack là trạng thái lúc biên soạn; khả năng phát local hiện hành lấy từ audio manifest/API map. Không sửa version pack chỉ để đánh dấu job audio đã chạy.

## Tài liệu mở và nhánh thi

`content/open-course.json` và `open-english.json` giữ tác giả/nguồn/version/giấy phép và từng file gốc với SHA256/size/status. Chỉ tài sản đã tải, khớp đường dẫn `assets/open/[a-z0-9_-]+.(pdf|mp3)` mới được đưa vào API và whitelist phục vụ. Không mở cả thư mục content hoặc đường dẫn tùy ý. PDF/MP3 có Content-Type/nosniff/HEAD và byte ranges cho mở/seek local; Range sai trả 416. Tài liệu bổ trợ không nhập thành lesson/attempt/completion hoặc vốn từ đã dạy.

`lesson-references.json` gắn ID bài với ID tài sản đã tải và số chương/mục. Server kiểm tài sản có thật, API lesson trả tham chiếu có attribution/license; giao diện ghi rõ bản nguồn khác nội dung câu luyện Aucora. Không sao chép audio nguồn vào câu nghe không khớp lời thoại.

Nhánh `track: exam`, mức `toeic-part-5`, dùng order 101…105 sau nền tảng. MCQ Part5 nguyên gốc có `examFormat: original-part5-four-options`, bốn lựa chọn, `translationVi` và `meaning` tiếng Việt; lời giải đóng chấm ở server. Bài ôn en-toeic5-05 có 30 ID câu riêng; không quy đổi điểm TOEIC. Hội thoại/bài đọc trong các bài này ghi là ngữ cảnh bổ trợ, không gọi là dạng đề Part5.

Quy tắc phát âm theo cụm ở tts-pronunciation.json có version và Pinyin/tag; settings chỉ thêm pronunciationOverrides khi khớp văn bản. Binding/segment key đổi theo quy tắc đó, không làm mất cache không liên quan. Asset mới Chinese có g2pPhonemes; pronunciationRevisionSuperseded giữ tài sản cũ để audit nhưng API audio-map từ chối binding có full/segment bị thu hồi. Biên nhận audio tách content/audio-archive khỏi archive của pack.

Chế độ LAN: runtime/lan-access.json giữ accessCode/sessionSecret/allowedSubnets, không công khai qua API hoặc Git. Cookie HMAC HttpOnly/SameSiteStrict12giờ, giới hạn thử10/10phút. API và assets học yêu cầu mã từ LAN; máy chủ loopback giữ truy cập trực tiếp. Host/Origin/peerCIDR đều được kiểm, không tin X-Forwarded-For. Danh sách subnet thêm được giới hạn trong RFC1918; credential gate không biến profile gia đình thành account riêng tư.
