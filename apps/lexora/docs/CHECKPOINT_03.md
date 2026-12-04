# Checkpoint 3 — Lexora, 2026-11-28

**Chưa hoàn thành toàn bộ Master Plan.** Tiếp tục từ đây, không tải lại/biên soạn lại các batch đã có. Checkpoint2 giữ trong docs/CHECKPOINT_02.md, checkpoint1 trong CHECKPOINT_01.md.

## Kết quả có thật

- 57 bài mới: English 25 nền tảng/mở rộng + 1 hệ âm + 5 TOEIC Part5; Mandarin 25 + 1 Pinyin map. 210 mục giảng tiếng Việt, 638 mục từ theo bài / 597 canonical senses theo quy ước (en321/zh276), 57 điểm ngữ pháp, 114 passages nghe/đọc có dịch, Mandarin có Pinyin. 488 câu mới +232 legacy =720 câu trong85 lesson collections.
- 57 objective đã biên soạn, 84 scope rộng còn cần phân rã/biên soạn tiếp. Curriculum v0.5.0; Part5 scope-partial liên kết 5 childObjectiveIds, không được coi hoàn thành. Alias nguồn cũ đã sửa về toeic-format/hsk-official; test kiểm nguồn không rỗng.
- Tất cả bài mới ai-authored-checked; **0 human-reviewed**. Đọc docs/CONTENT_REVIEW_BATCH_05.md và CONTENT_REVIEW_BATCH_06_TOEIC_01.md. Chưa có hiệu chỉnh điểm, không quy đổi CEFR/HSK/TOEIC.

## Pack mới, không sửa cùng version đã nhập

- foundation-batch-05 v1.0.0: en-found-21…25, 5 bài/50 mục từ/42 câu. Mạo từ, tân ngữ/sở hữu đứng riêng, chỉ đường, so sánh, like/would like và ôn.
- foundation-batch-06 v1.0.1: zh-found-21…25, 5 bài/52 mục từ/42 câu. 过, 正在/着, kết quả, thời lượng và ôn/chỉ đường. Bản1.0.0 giữ archive: sửa gloss hai trang không phải hai tờ; giữ toàn bộ ID. Hội thoại không đổi, reading23 sửa text/Pinyin nên audio phải theo hash mới.
- toeic-part5-batch-01 v1.0.0: en-toeic5-01…05, 5 bài/46 mục từ/62 câu. Từ loại; động từ/thì/bị động; giới từ/liên từ; đại từ/lượng từ/quan hệ; ôn30 câu. Mỗi câu4lựa chọn, câu hoàn chỉnh/bản dịch/gợi ý/giải thích. Hội thoại/đọc chỉ bổ trợ, không gọi là đề Part5. Chưa đo độ khó đề thật.
- Các pack01–04 v1.0.1, pronunciation v1.0.0 và legacy v1.0.0 giữ nguyên. Không xóa hoặc reset DB. Đổi nội dung phải bump version và archive bản trước, giữ lexical/question IDs.

## Tài liệu thực sự đã tải

- MIT OCW Learning Chinese, course edition2011: **33PDF +78MP3**, đủ Unit1–12, Character Lessons1–7, StrokeOrder1–7, Pinyin/background/menu và mục lục/bổ trợ. 111 tài sản riêng, khoảng99MB sau bổ sung Unit8–10. CC BY-NC-SA4.0, attribution tác giả/4người thu ở UI, bản gốc giữ notice.
- UNG Brehe’s Grammar Anatomy, Steven Brehe/University System of Georgia/UNG Press2019: **1PDF**, 21chương/bài tập/đáp án; CC BY-SA4.0 với ngoại lệ nội bộ bản gốc. Tra cứu tiếng Anh cho người có nền, không là khóa ESL nhập môn.
- Tổng112tệp có SHA/size/source/version/license tại content/open-course.json và open-english.json. Không cộng PDF/MP3 thành bài Lexora hoặc completed objectives. Không tải bản thương mại Yale, đề ETS, video hoặc cloud learner data.
- MIT nguồn gắn mục9.12 vào cùng URL9.11; chỉ giữ một MP39.11, sourceNote và acquisitionNotes. Không gọi là bản thu9.12 đã xác minh. Script fetch-open-course.py đã sửa để nhận PDF có nhãn kèm dung lượng và kiểm đủ12Unit trong test.
- #open-courses lọc ngôn ngữ/phần/loại/tìm tên/phân trang, MP3 có nút nghe/tốc độ/dừng. PDF mở bằng trình đọc trình duyệt hoặc tải bản gốc. Giữ attribution/license/source trên màn hình. Model TTS/font/từ điển từ checkpoint2 không phải tải lại.
- lesson-references.json nối15bài với chương/bản thu nguồn có thật; server trả references trong API lesson. UI ghi rõ tiếng Anh/Trung và không trùng lời thoại câu luyện. Không gắn nhầm MP3 MIT vào câu nghe Lexora.

## Audio và writer hiện hành

- Ảnh chụp khi cập nhật: 242WAV / 54bindings; 48/114passages và6/6dictations. Đếm WAV gồm đoạn/bản nối/cache cũ, không là số bài. Lấy report/manifest mới nhất vì writer đang tăng số.
- **Writer duy nhất hiện tại: exec session91357**, lệnh --offline --passages-only không giới hạn nhỏ, xử lý toàn bộ114passages theo thứ tự rồi kết thúc. Hai reading mixed-script có thể cần xử lý tay. Shell sẽ tự chạy node scripts/report-content.mjs khi generator kết thúc thành công, để coverage theo số thực tế. Không coi job chưa xong là file đã có.
- Các writer42856,53513 và5702 đã dừng; job6dictations94385 đã hoàn tất. Không dùng những session cũ để resume. SessionID chỉ có ý nghĩa trong phiên hiện tại; nếu sang phiên mới, kiểm process commandline/manifest trước, không start hai writer cùng lúc. Generator dùng2threads ONNX, có thể chạy lâu trên CPU; mọi bước tự lưu manifest atomic và cache.
- **Đã phát hiện lỗi G2P thực tế**: 多长时间 bị đọc zhǎng thay vì cháng; G2P cũng có thể chọn 过 nhẹ trong 过马路. Quy tắc theo đúng cụm tại content/tts-pronunciation.json sửa cháng, chọn guo nhẹ cho trợ từ kinh nghiệm theo convention bài, giữ guò cho 过马路/经过. Không thay mọi chữ过 toàn cục.
- scripts/tts_pronunciation.py chạy7mẫu trên Misaki thật: pass. Đây là kiểm đầu ra âm vị, không nghe duyệt âm học. Quy tắc được đưa vào cache fingerprint **chỉ khi văn bản chứa cụm tương ứng**; không tạo lại toàn bộ tiếng Anh/Chinese không liên quan. Asset Chinese mới lưu g2pPhonemes để audit.
- Một binding zh-found-21-listening cũ đã thu hồi trước tạo lại,5asset liên quan đánh dấu pronunciationRevisionSuperseded; biên nhận ở content/audio-archive/audio-bindings-before-pronunciation-1.json. Binding mới đã được tạo lại bằng guo nhẹ. Không xóa file cache cũ; API bỏ file đầy đủ hoặc segment bị đánh dấu thu hồi khỏi audio-map. Tests kiểm cả trường hợp âm thanh đúng/thu hồi/thiếu asset.
- verify-cache bản mới đã kiểm234WAV (mọi asset, gồm bản nối), SHA/PCM16/24kHz/frames và full-binding: pass trước batch đang chạy. Sau khi writer kết thúc, chạy lại verify-cache để kiểm các file mới; **không chạy writer/verify-cache thứ hai lúc job91357 còn sống**.
- Script chặn socket connect/connect_ex khi --offline, giữ failures qua batch giới hạn và cập nhật atomic. Không có paid API. Hai reading zh-found-01/04 có Pinyin/Latin cần xử lý tay; không để G2P bỏ chữ Latin rồi gọi đúng. Audio câu ví dụ đa số chưa tạo; sau passages có thể chạy mặc định --limit12 (dictations đã cache nên bỏ qua).
- Mọi TTS vẫn generated-unreviewed,0human acoustic review; không tuyên bố toàn bộ offline đã hoàn thành hoặc đã ngắtInternet vật lý. Bản thu MIT là tài liệu riêng, không gắn vào câu nghe Lexora có lời thoại khác.

## Runtime và bảo toàn dữ liệu

Server http://127.0.0.1:5173, exec session80640, Node24.22.0. DB runtime/lexora.sqlite với migrations1/2/3, quick_check=ok, mọi pack hiện hành checksum khớp record đã nhập. 3profiles Gia đình/Hồ sơ từ Lexora cũ/Kiểm thử giáo trình giữ. Browser profile kiểm thử hiện English A1; smoke thêm một attempt en-found-21-q01, không coi là tiến độ học thật của gia đình. Key lexora-v1 và raw migration giữ nguyên.

Backups có checkpoint1/2, pre-batch06 và pre-toeic, không ghi đè. Đã tạo backups/lexora-2026-11-28-checkpoint-3.sqlite sau kiểm nội dung/DB; SQLite backup không chứa assets/content/venv/models ngoài DB nên phải giữ chúng kèm khi chuyển máy. Không copy riêng SQLite khi WAL đang mở, không restore đè server đang chạy.

Repo baseline vẫn untracked, không gom commit chứa ZIP/BrandKit của người dùng. Không xóa ZIP, không reset checkout. tmp/pdfs là text/render tạm được ignore; giữ license/source originals. Branding/logo/font/màu được giữ, không thêm dependency web.

## Kiểm thử thực tế

- Lần chạy toàn bộ gần nhất: **35/35pass**, gồm tiên quyết nhánh thi/đủ30câu mới completion, archive lexical ID, nguồn đầy đủ, file gốc112/SHA/ranges và audio thu hồi không xuất hiện trong API. Node --check app.js/server.mjs/report-content và Python py_compile các scripts mới pass. G2P7mẫu pass riêng. Chưa nghe duyệt.
- Kiểm HTTP trên server đang chạy: curriculum0.5.0,5bài Part5/30qreview, lesson zh21 có Pinyin+2references,112tệp gốc và6dictationaudio. ChecksumDB tất cả packs hiện hành khớp, migrations1–3/quick_check ok.
- Browser trước khi mất kết nối: #path English26bài, đọc en21 thật (10từ/8câu), wholelesson khóa khi thiếu en20; luyện riêng câu en21q01 nhập The được chấm đúng và giải thích. Console lỗi rỗng.
- Browser #open-courses: MIT lúc đầu108file, kiểm kê đã bổ sung thành111 bằng API/tests; UNG1PDF hiện đúng nguồn/giấy phép. Bấm MP3mit-0-2-3, readyState4/currentTime8.126/pausedfalse, src localhost, đổi0.8× được; nút dừng hoạt động. Mobile override390×844 đo clientWidth=scrollWidth375, không tràn ngang, đã reset viewport. Không chứng minh đã nghe duyệt nội dung.
- PDFplumber đã render/xem3mẫu: chương Pinyin, StrokeOrder1 và mục lục UNG; chữ/ảnh rõ. Chưa xem mọi trang của34PDF.
- Sau tool update, CUA báo Local browser access is unavailable for this chat. **Chưa browser-smoke batch06/Part5 và references UI mới**, chỉ HTTP/tests. Không thay bằng công cụ UI ngoài CUA hoặc báo giả đã kiểm.

## Lệnh tiếp tục

```powershell
$env:Path="$env:LOCALAPPDATA\Author Software\nvm\installs\v24.22.0;"+$env:Path
npm test
npm run content:report
# Chỉ khi không còn writer audio:
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --verify-cache
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --passages-only --limit 12
# Có sẵn111file MIT, chỉ verify/resume, không tải lại đúng SHA:
py scripts/fetch-open-course.py
```

Node binary tuyệt đối dùng được nếu shim lỗi: C:\Users\sonvo\AppData\Local\Author Software\nvm\installs\v24.22.0\node.exe. Các author scripts chỉ dùng biên soạn batch/version mới, không sửa pack đã nhập cùng version.

## Việc thực sự còn thiếu

Audio passages theo coverage, câu ví dụ và hai reading mixed-script; nghe duyệt/người dạy duyệt57bài; browser-smoke mới khi có kết nối; kiểm ngắt mạng/thử thiết bị thật; hiệu chỉnh đầu vào/độ khó/SRS. A1 chưa phủ trọn; A2–C2, TOEIC Parts1–4/6–7 và GF/HSK chưa có bài mới. Part5 mới5bài, cần mở rộng và kiểm độ khó. PDF mở không tự biến thành giáo trình tiếng Việt hoặc cấp thi hoàn chỉnh. Đọc CONTENT_BACKLOG.md/COVERAGE_REPORT.md trước batch sau, không đánh dấu MasterPlancomplete.
