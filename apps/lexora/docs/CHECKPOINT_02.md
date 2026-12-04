# Checkpoint 2 — Lexora, 2026-11-28

## Trạng thái chính xác

**Chưa hoàn thành toàn bộ Master Plan.** Đã có mốc nền tảng nội bộ và các luồng học chính; nội dung mức cao/cấp thi, hiệu chỉnh đánh giá, audio phủ hết và kiểm định độc lập còn thiếu. Xem CONTENT_BACKLOG.md/COVERAGE_REPORT.md, không coi số lượng là chứng nhận chuẩn.

- 42 bài mới: 20 bài chính + 1 bổ trợ hệ âm mỗi ngôn ngữ. 150 mục giảng tiếng Việt, 490 mục từ theo bài, 472 nghĩa quy ước không trùng (en240/zh232), 342 câu mới, 42 grammar, 84 passages có dịch. Mandarin có Pinyin.
- Legacy 24 chủ đề + 4 nhóm câu ban đầu/232 câu nguyên ID. SQLite hiện 70 lesson collections/574 questions, không cộng legacy thành hoàn thành chuẩn.
- Nội dung mới tất cả AI tự đối chiếu; **0 human-reviewed**. Review trace ở docs/CONTENT_REVIEW_BATCH_01.md và docs/CONTENT_REVIEW_BATCHES_02_04.md.
- Audio đã có **79 WAV / 18 binding passage / 18 trên 84 passages**: en-found-01…08 listening, zh-found-01…07 listening, en-found-01…03 reading. 79 bao gồm đoạn/câu và bản nối; không phải 79 bài.
- Audio status generated-unreviewed, **0 audio được người nghe duyệt**. Chưa tạo hết dictation/câu ví dụ; fallback vẫn ghi rõ có thể cần mạng.
- Font Be Vietnam Pro 400/500/600/700 đã bundle với OFL, SHA và commit, không gọi Google Fonts.

## Runtime/dữ liệu

Server đang chạy Node 24.22.0 tại http://127.0.0.1:5173, terminal session hiện tại 87697 (chỉ tham khảo trong phiên này; đừng dùng để xác định tiến trình ở phiên khác). Tab đã để ở lộ trình #path, hồ sơ Kiểm thử giáo trình. Không dừng process lạ nếu cổng bận; xác minh process hoặc dùng PORT khác.

Database: `D:\source\Lexora\runtime\lexora.sqlite`, schema migrations 1/2/3. `PRAGMA quick_check`: ok. Hash của mọi pack hiện hành khớp record đã import. Profiles Gia đình/Hồ sơ từ Lexora cũ/Kiểm thử giáo trình được giữ. Key lexora-v1 gốc vẫn còn, migration lại không nhân đôi.

Backup mới, không ghi đè: `D:\source\Lexora\backups\lexora-2026-11-28-checkpoint-2.sqlite`. Backup trước checkpoint1 vẫn giữ. SQLite backup gồm profiles/history/SRS/diagnostics/raw migration/từ điển/content trong DB. WAV/font/JSON source nằm ngoài DB, cần giữ repo/content/assets kèm theo khi chuyển máy. Không sao chép riêng .sqlite trong lúc WAL mở, không restore đè DB đang phục vụ.

Không có generator audio chạy ngầm sau batch: job --limit12 đã kết thúc. --verify-cache chạy xong, newBindings=0, giữ 18 bindings/79 assets; xác minh SHA và nâng metadata contentHash cho cache cũ.

## Các pack hiện hành và ID

- foundation-batch-01 v1.0.1: en/zh-found-01…05 (đã có từ checkpoint1).
- foundation-batch-02 v1.0.1: en/zh-found-06…10.
- foundation-batch-03 v1.0.1: en/zh-found-11…15.
- foundation-batch-04 v1.0.1: en/zh-found-16…20, thêm từ bookshop cuối danh sách để giữ lexical ID cũ.
- pronunciation-supplement v1.0.0: en-phonetic-map (order2.5, tiên quyết en02); zh-pinyin-map (order4.5, tiên quyết zh04).
- lexora-legacy v1.0.0 nguyên baseline. Bản pack trước giữ content/archive, không nằm trong danh sách import hiện hành. DB có record version cũ để audit; entity current được upsert, không cộng trùng phiên bản.

Không chạy author scripts rồi sửa pack cùng version đã nhập. Muốn sửa: tăng version, giữ bản trước/archive và ID. Tests có đối chiếu lexical ID qua archive, tránh thêm từ giữa danh sách làm ID cũ đổi nghĩa. Không reset database để né lỗi checksum.

Curriculum v0.2.0 có 42 objective nền tảng và 84 scope cao hơn cần phân rã. English01–05 + bản đồ âm: Pre-A1; 06–20: phạm vi A1 nội bộ, chưa bao phủ toàn A1. Mandarin01–05 + bản đồ âm: Pinyin; 06–20: mandarin-foundation. Không gán hai track này thành HSK/GF.

## Luồng học đã triển khai

- #path: 21 bài/ngôn ngữ, hiển thị missing prerequisites, đọc được trước; kiểm tra cả bài khóa theo completion. Luyện riêng/sổ tay còn hoạt động.
- #review: lịch SRS theo profile/ngôn ngữ, sai ôn hôm nay, gợi ý ngày mai, đúng1/3 ngày rồi tăng; làm sớm không đẩy hạn. Migration3 đưa lịch sử nền tảng cũ vào lịch ôn repetitions0, không bịa mastery.
- #library: từ/ngữ pháp/nghe–đọc, có ví dụ/dịch/ngoại lệ/lỗi Việt, tìm kiếm/phân trang. Sổ tay cũng phân trang, không tải tất cả câu đã lưu một lần.
- Đầu vào 10 câu lấy mẫu kiến thức/đọc, hint tắt, lưu riêng, không cộng attempts/completion/SRS; kết quả/khuyến nghị gần đây theo ngôn ngữ trong #progress. Chưa đo nghe/nói, chưa hiệu chỉnh như kỳ thi chuẩn.
- Audio player ưu tiên WAV local, tốc độ/lặp/segment hội thoại, trạng thái phát hiện rõ. Mục chưa có file mới dùng Web Speech.

## Bằng chứng kiểm thử

- **npm test: 26/26 pass**, lần cuối sau version sửa nội dung, SRS migration và pagination sổ tay. Bao gồm import/schema/answer/reference/Unicode, raw migration/idempotence/profiles, restore/backup, objective coverage/DAG, lexical IDs qua archive, SRS due/early/hint/error, khóa tiên quyết, library/diagnostic riêng, khôi phục dữ liệu học mới, font SHA/OFL/no external CSS, WAV SHA/RIFF/PCM/local HTTP, source dictionary hashes/import retry.
- `node --check app.js`, `node --check server.mjs`, `node --check lib/store.js`: pass; Python author/generator/fetch scripts py_compile pass.
- Browser: mở #path, đọc en06 thật/khóa kiểm tra khi thiếu en05, mở thư viện A1; chạy trọn bài đầu vào10 câu cho profile kiểm thử, kết quả10/10 hiện ở progress nhưng attempts vẫn2 (không cộng nhầm).
- Browser sau migration3: #review có2 câu nền tảng cũ; ôn hết MCQ/typed, quay lại còn0 due. Các lượt smoke nằm riêng trong profile kiểm thử, không coi tiến độ học thật.
- Browser audio: bấm Nghe bài en01, HTMLAudioElement URL localhost WAV, readyState4, currentTime~6.61s, duration~9.32s, paused=false, UI báo đang phát local. Chỉ chứng minh giải mã/phát kỹ thuật, không nghe duyệt chất lượng/phát âm.
- Mobile390×844: màn ôn không tràn ngang, document scrollWidth=clientWidth=390, reset viewport sau kiểm tra. Console errors kiểm cuối rỗng. Chưa screen reader/điện thoại thật.
- Generator đã chạy với --offline chặn socket kết nối; cache verify không tạo lại file. Kiểm thử media chỉ truy cập localhost. **Chưa thử ngắt Internet vật lý và chưa duyệt toàn bộ audio.**

## Lệnh tiếp tục, tránh làm lại

```powershell
$env:Path="$env:LOCALAPPDATA\Author Software\nvm\installs\v24.22.0;"+$env:Path
npm run dev
npm test
npm run content:report
```

Venv `.venv-audio` và toàn bộ model/voices/config đã có. Không cần pip install/tải lại. Nếu chuyển máy, đọc README và lock/manifest trước. Tải model chỉ qua script kiểm SHA:

```powershell
py scripts/fetch-audio-models.py
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --verify-cache
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --passages-only --limit 12
```

Lệnh batch tiếp theo bỏ qua binding/câu đúng text+voice+model/settings; chỉ sinh phần còn thiếu, ghi manifest atomic mỗi bước. Không chạy hai writer cùng lúc. Generator CPU hiện chậm, luôn giới hạn batch. Sau passages, bỏ --passages-only để làm dictation/câu ví dụ. Passages dạy Pinyin mixed-script cần audio xử lý tay, không để G2P bỏ chữ Latin rồi báo chuẩn.

Models: enKokoro1.0/zhKokoro1.1-zh int8, voice bf_emma/bm_george và zf_001/zf_002. Manifest SHA/source/version/license ở content/audio-models.json; font ở font-manifest.json; từ điển ở reference/manifest.json. Engine/model cards/license trong licenses/. Không paid API, video hoặc cloud learner data.

## Việc tiếp theo thật sự còn thiếu

1. Tiếp tục audio84 passages và audio khác; nghe duyệt, xử lý phát âm/từ đa âm/thanh, thử không Internet toàn luồng. Hiện18/84, không mark phase5 complete.
2. Giáo viên/người bản ngữ duyệt42 bài; thử với người mới, bổ sung gloss/bài nghe phân biệt. Không đổi human-reviewed chỉ vì tests pass.
3. A1 mở rộng 5–10 bài có objective thật (the, tân ngữ/đại từ sở hữu, chỉ đường/giới từ, nghe/phát âm/ngữ cảnh còn thiếu); kiểm blueprint/độ đủ trước A2 hoặc cấp chuẩn Mandarin.
4. Phân rã và biên soạn A2–C2/TOEIC từng Part/GF–HSK theo version nguồn chính thức. Còn84 scope, chưa là giáo trình có sẵn. Không scrape sách/đề hạn chế quyền.

Log checkpoint1 được giữ ở docs/CHECKPOINT_01.md để audit, nhưng trạng thái hiện hành là file này. README/backlog/schema/sources/coverage đã cập nhật. Repo vẫn nhiều baseline untracked; chưa gom commit chứa ZIP/tài nguyên của người dùng. Không xóa ZIP/Brand Kit hoặc reset checkout. Giao diện/branding/logo giữ nguyên; font cùng family đã chuyển về local.
