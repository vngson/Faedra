# Aucora

Ứng dụng này nằm trong Faedra workspace tại `apps/aucora`. Cài dependencies từ root bằng `pnpm install --frozen-lockfile`; chạy riêng bằng `pnpm dev:aucora` ở root. Xem [hướng dẫn workspace](../../README.md). Các script nội dung/backup bên dưới vẫn chạy theo thư mục app qua `pnpm --filter aucora <script>`.

Nền tảng học tiếng Anh và Mandarin cho người Việt, chạy local cho gia đình. Giữ branding/logo/phong cách hiện có; không cần dịch vụ trả phí. **Master Plan chưa hoàn thành toàn bộ**: xem [coverage](COVERAGE_REPORT.md) và [backlog](CONTENT_BACKLOG.md).

## Chạy và học thử

Cần Node >=24.22.0 có `node:sqlite`, pnpm 12.16.1. Cài dependencies từ root bằng `pnpm install --frozen-lockfile`.

```bash
pnpm --filter aucora local        # Next dev, chỉ localhost
pnpm --filter aucora lan          # Next dev, LAN theo IP hiện tại
pnpm --filter aucora build
pnpm --filter aucora start:local  # Next production, chỉ localhost
pnpm --filter aucora start:lan    # Next production, LAN
pnpm --filter aucora test
pnpm --filter aucora test:next    # Cần build trước, dùng SQLite/tài khoản giả riêng
pnpm --filter aucora typecheck
```

`start`/`dev` trực tiếp trong app vẫn mặc định LAN như bản cũ; launcher Faedra và `dev:aucora` dùng local. Production cần build trước. Dừng server production trước khi build lại cùng `.next`. `node server.mjs` vẫn chuyển tiếp sang Next; entrypoint thực là `server.ts`. Không chạy `next start` trực tiếp: entrypoint Node phải kiểm socket peer/Host/Origin và ghi đè header peer trước khi vào Route Handlers. `AUCORA_DATABASE_PATH` chỉ dùng khi cần SQLite thử riêng; mặc định vẫn `runtime/aucora.sqlite`. Các pack được import bất biến/idempotent lúc khởi động, không seed lại tài khoản hoặc reset tiến độ.

UI đang chạy nằm trong `src/aucora.tsx`, `src/login.tsx`, `src/select.tsx`; store/auth/chấm bài/SRS trong `lib/*.ts`. Các file HTML/JS cũ còn phục vụ công cụ export mockup offline, không được Next dùng làm UI hoặc phục vụ qua `/app.js`. Adapter `createApp` được giữ cho tests/công cụ cũ và dùng cùng HTTP core TypeScript. CSS/content/assets gốc giữ nguyên byte. Xem [biên bản chuyển đổi](../../docs/phase4-next-ecosystem.md).

Mở [lộ trình local](http://127.0.0.1:5173/#path). Chọn ngôn ngữ trong mục tiêu học tập. Lộ trình đi xuyên mức có nội dung: tiếng Anh Pre-A1/A1 nền tảng, tiếng Trung Pinyin/giao tiếp nền tảng. Có thể đọc mọi bài; kiểm tra cả bài tiếp theo cần hoàn thành tiên quyết. Luyện riêng vẫn cho ôn từng điểm.

## Có nội dung thật

- **62 bài mới**: tiếng Anh 30 bài nền tảng/mở rộng + 1 bổ trợ hệ âm + 5 bài TOEIC Part 5; tiếng Trung25bài +1bổ trợ. Có230mục giảng tiếng Việt,688mục từ theo bài/634nghĩa theo quy ước biên soạn; dạng biến đổi mới có lemma để không đếm phồng. Số chính xác tự sinh trong coverage.
- 62 phần ngữ pháp, 62 bài nghe + 62 bài đọc có bản dịch; Mandarin có Pinyin. 530 câu mới gồm MCQ/typed/cloze/ordering/dictation, gợi ý riêng và giải thích; bài 20/25 ôn tích lũy trong tình huống mới.
- Giữ 24 chủ đề + 4 nhóm câu cũ/232 câu nguyên ID trong legacy, không tính thành đạt chuẩn.
- CMUdict 135166 và CC-CEDICT 125479 mục tra cứu local, attribution/giấy phép rõ; không cộng số từ điển vào số đã dạy.
- Lộ trình tiên quyết, SRS đến hạn, thư viện từ/ngữ pháp/nghe–đọc, sổ tay, tiến độ theo hồ sơ/ngôn ngữ, đầu vào 10 câu lấy mẫu lưu riêng.

Nội dung là AI biên soạn/tự đối chiếu, **chưa có người duyệt độc lập**. Kiểm tra đầu vào thiên kiến thức/đọc, chưa đo nghe/nói, chưa được hiệu chỉnh như đề chuẩn. Làm đúng bài không tương đương đạt CEFR/TOEIC/HSK. A1 còn lại/A2–C2 và các track thi/GF/HSK chưa có giáo trình mới đầy đủ. Part 5 đã có 5 bài/62 câu, gồm một bài ôn 30 câu bốn lựa chọn; nguyên gốc, chưa hiệu chỉnh độ khó và không quy đổi điểm TOEIC.

## Sách và bản thu đã tải về

Khóa riêng **Học cùng Study4** có danh mục 145 mục/10 phần, tìm kiếm theo tên và liên kết 463 hoạt động gốc. Có 70 mục với phần luyện bổ trợ (164 câu khác nhau); 75 mục chỉ có hướng dẫn dùng tài liệu Study4. Bản thu, flashcard, đề và đáp án gốc không được nhập vào Aucora. Danh từ đã học trên Study4 và kết quả luyện bổ trợ được ghi nhận riêng; Đại từ là bài đang học của hồ sơ đã đăng ký. Xem [phạm vi và vận hành khóa riêng](docs/STUDY4_NOUNS.md).

Mở [Sách và bản thu offline](http://127.0.0.1:5173/#open-courses), đổi ngôn ngữ để chọn kho tương ứng. Có tìm tên, lọc phần/loại và phân trang; MP3 dùng nút nghe/tốc độ/dừng riêng của Aucora.

- MIT OCW *Learning Chinese*, bản 2011 của Julian K. Wheatley: **33 PDF + 78 MP3**, đủ PDF Unit 1–12, Character Lessons 1–7 và Stroke Order 1–7. Giữ bản gốc và attribution theo CC BY-NC-SA 4.0. Mục 9.12 ở trang MIT trùng liên kết 9.11; chưa có file 9.12 độc lập được xác minh.
- *Brehe’s Grammar Anatomy* của Steven Brehe, University System of Georgia / UNG Press: **1 PDF**, 21 chương, bài tập và đáp án cuối sách, CC BY-SA 4.0 với ngoại lệ ghi trong bản gốc. Sách giải thích bằng tiếng Anh, dành cho người đã có nền; chưa phù hợp làm khóa ESL nhập môn.

Tổng 112 tệp gốc, khoảng 98 MB. Không tính PDF/MP3 bổ trợ thành bài Aucora đã hoàn thành hoặc nội dung đã dịch tiếng Việt. Manifest URL/version/license/size/SHA ở content/open-course.json và content/open-english.json; giữ cả assets/open khi chuyển máy. Sách mở bằng trình đọc PDF của trình duyệt; có thể tải bản gốc để đọc bằng ứng dụng riêng.

Tiếp tục tải/xác minh MIT: `py scripts/fetch-open-course.py`. Chỉ dùng `--discover` khi chủ động kiểm kê bổ sung từ bốn trang nguồn; không tự chấp nhận byte khác SHA đã pin. File UNG tải từ URL downloadUrl chính thức trong manifest; cần so SHA trước khi đăng ký, không tắt kiểm tra TLS.

## Gia đình và sao lưu

Mỗi hồ sơ có mục tiêu/lượt làm/sổ tay/SRS/đầu vào riêng, lưu runtime/aucora.sqlite. Mặc định server nghe `0.0.0.0:5173` cho mạng LAN, dùng tài khoản riêng và giữ kiểm Host/Origin; không dùng cloud. Xem [hướng dẫn LAN/firewall](docs/LAN.md).

Aucora tự chuyển key aucora-v1 sang hồ sơ mới và giữ key gốc/raw JSON/biên nhận. Nhập lại cùng snapshot không nhân đôi. Xem biên nhận trong mục tiêu học tập. Mức cũ thành legacy-foundation/intermediate. Migration SRS đưa lịch sử nền tảng cũ vào ôn với repetitions=0; không bịa lịch thành thạo.

Nút Sao lưu tiến độ tải JSON các hồ sơ, lịch sử, sổ tay/completion, SRS/diagnostic; restore tạo hồ sơ mới. SQLite backup giữ đầy đủ database gồm raw migration/từ điển:

```powershell
node scripts/backup.mjs backup runtime/aucora.sqlite backups/family-new.sqlite
node scripts/backup.mjs restore backups/family-new.sqlite runtime/restored-new.sqlite
```

Cả hai lệnh từ chối ghi đè. Không sao chép riêng .sqlite khi WAL đang mở, không thay database đang phục vụ. Giữ thêm source/content/assets/audio để có giáo trình/font/WAV đi kèm; WAV không nằm trong SQLite.

## Audio/font local

Be Vietnam Pro 400/500/600/700 đã bundle kèm OFL, giữ tên/font của branding, không gọi Google Fonts.

Một phần nội dung đã có WAV Kokoro local: player ưu tiên file có sẵn, hỗ trợ tốc độ/lặp/nghe đoạn hội thoại. Mỗi file/voice/model/settings có hash và manifest. Audio **generated-unreviewed**, chưa được người nghe duyệt phát âm. Mục chưa có file vẫn dùng Web Speech dự phòng và ghi rõ có thể cần mạng. Số file và độ bao phủ ở coverage, không gọi toàn bộ kho audio là đã hoàn thành offline.

Để tiếp tục tạo (chỉ cài thư viện khi venv chưa sẵn):

```powershell
py -m venv .venv-audio
.\.venv-audio\Scripts\python.exe -m pip install -r scripts/audio-requirements.lock.txt
py scripts/fetch-audio-models.py
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --passages-only --limit 12
```

Fetch model kiểm SHA đã ghi, dừng nếu file/release khác, không ghi đè âm thầm. Generator khóa socket với --offline, cache/resume và kiểm content hash; không chạy hai writer cùng lúc. CPU có thể tạo chậm, --limit giới hạn số binding mỗi batch. Generator mặc định ưu tiên câu nghe–chép trước passage; cả 6 câu dictation hiện có WAV local. Dùng --passages-only để chỉ làm nghe/đọc, không tự đếm job chờ là audio đã có. Tải lại trang để nhận audio-map mới sau khi sinh thêm file. Sau passage, bỏ --passages-only để tạo dictation/câu ví dụ. Đoạn dạy Pinyin/mixed-script cần xử lý tay, không lấy việc G2P bỏ chữ Latin làm audio đúng.

Đã có kiểm thử bytes/PCM/SHA/localhost và browser phát một WAV local; chưa nghe duyệt toàn bộ hoặc kiểm bằng cách ngắt Internet vật lý. Engine/weights/voice/dependencies giữ giấy phép riêng; xem CONTENT_SOURCES.md và licenses/.

## Kiểm tra và tiếp tục

```powershell
npm test
npm run content:report
node scripts/fetch-references.mjs
npm run content:import
```

Content packs tự import transaction/idempotent khi server khởi động. Sửa phải tăng version, giữ bản cũ archive và IDs; không sinh nội dung trùng để tăng counts. Không tải lại từ điển/model đã đúng SHA. MDBG release có thể đổi: script từ chối checksum mới cho đến khi audit/version manifest.

- [Checkpoint](docs/CHECKPOINT.md), [curriculum](docs/CURRICULUM.md), [schema](CONTENT_SCHEMA.md), [nguồn](CONTENT_SOURCES.md).
- [Review batch01](docs/CONTENT_REVIEW_BATCH_01.md), [review batch02–04](docs/CONTENT_REVIEW_BATCHES_02_04.md), [review batch05 và tài liệu bổ trợ](docs/CONTENT_REVIEW_BATCH_05.md), [review Mandarin mở rộng/Part5](docs/CONTENT_REVIEW_BATCH_06_TOEIC_01.md).

UI kế thừa [Unslop](https://github.com/heydamir/unslop) của [Damir Sokolovsky](https://heydamir.design/unslop), CC BY 4.0. Logo từ Brand Kit của chủ dự án. Dropdown Aucora giữ hỗ trợ keyboard/chuột; smoke desktop/390×844, chưa test screen reader/điện thoại thật. ZIP cũ của người dùng không bị thay thế; bản nâng cấp nằm trong codebase hiện tại.

Cập nhật audio checkpoint3: phát hiện G2P đọc sai 多长时间; đã thêm quy tắc theo cụm và kiểm7mẫu đầu ra Misaki, fingerprint cho câu bị ảnh hưởng, thu hồi binding cũ/giữ biên nhận, API không trả asset thu hồi. Không coi kiểm âm vị là người nghe duyệt. Writer passages hiện chạy có resume; xem docs/CHECKPOINT.md trước khi khởi động job mới để tránh hai writer.

## Học từ điện thoại/máy khác

Chạy `npm start` (hoặc `npm run dev`, `node server.mjs`), rồi trên thiết bị cùng mạng mở địa chỉ `LAN: http://<IPv4>:5173` được in trong terminal. Không cần thêm cờ bật LAN. Đăng nhập tài khoản cá nhân: sonvn học tiếng Anh, aiky (ái kỷ) học tiếng Trung; mỗi tài khoản giữ tiến độ riêng. IP tự theo mạng đang kết nối. Xem [hướng dẫn LAN/firewall](docs/LAN.md).

Batch07 thêm5bàiA1/42câu về superlative, Whquestions, phát âm-ed, tháng/ngày và ôn chức năng. Chi tiết [review](docs/CONTENT_REVIEW_BATCH_07.md), không coi là bao phủ trọnA1.
