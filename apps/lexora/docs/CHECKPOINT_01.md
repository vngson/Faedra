# Checkpoint Lexora — 2026-11-28

## Trạng thái bàn giao

Đã triển khai phần nền tảng phase 1 và bắt đầu phase 2/3 bằng **nội dung thật**. Chưa hoàn thành giáo trình nền tảng, các mức nâng cao, SRS/diagnostic hoặc audio offline. Không tiếp tục làm giao diện/track rỗng thay vì biên soạn phần còn thiếu.

Server đã được mở bằng Node 24.22.0 tại `http://127.0.0.1:5173`. Session terminal trong phiên này: 75769 (chỉ tham khảo nếu còn sống, không dùng để xác định process trong phiên khác). Không dừng tiến trình lạ nếu cổng bận; xác minh process hoặc dùng PORT khác. Database đang dùng: `D:\source\Lexora\runtime\lexora.sqlite`.

Snapshot đầy đủ đã tạo qua SQLite backup API: `D:\source\Lexora\backups\lexora-2026-11-28-checkpoint.sqlite`. Bản sao không ghi đè, `PRAGMA quick_check` của database hiện hành trả `ok`. SQLite backup đã được kiểm thử restore qua bản khác, không thay DB đang phục vụ. Không sao chép riêng file .sqlite khi WAL đang mở.

Có các hồ sơ `Gia đình`, `Hồ sơ từ Lexora cũ`, `Kiểm thử giáo trình`. Hồ sơ kiểm thử có một vài lượt làm từ browser smoke; giữ riêng, không coi là tiến độ học thật của người dùng. Dữ liệu cũ đã chuyển/đếm khớp trên trình duyệt được kiểm tra và key `lexora-v1` vẫn còn. Cùng snapshot được chuyển lại không tạo thêm profile/lượt làm.

## Nội dung đã nhập

- Pack `lexora-legacy` v1.0.0: 24 chủ đề + 4 nhóm câu lẻ, 232 câu giữ nguyên ID; chỉ luyện legacy.
- Pack `foundation-batch-01` v1.0.1: en-found-01…05 (Pre-A1) và zh-found-01…05 (Pinyin). 105 mục từ theo bài, 5 tên chữ, 95 nghĩa quy ước sau bỏ tên chữ/lượt ôn; 82 câu mới; 10 grammar, 20 passages. Chưa có human review.
- Bản v1.0.0 đầu được giữ ở `content/archive/foundation-batch-01-1.0.0.json`, checksum semantic `047f9b156073b09733a2e338900755fb42667ac28c0bb498fa7eb57460576006`. Database có thể có cả record pack 1.0.0 và 1.0.1, nhưng entity current được upsert theo version mới, không cộng hai phiên bản thành số bài/câu.
- v1.0.1 bổ sung canonicalSenseId/kind, gợi ý riêng 82 câu, bản dịch đúng cho dictation, Pinyin đầy đủ lời thoại/bài đọc và nguồn đối chiếu. Không chỉnh v1.0.1 đã nhập; sửa tiếp phải tăng version.
- CMUdict commit `74790861f652b15e4ac49015a90074ad62a27690`, 135166 mục; CC-CEDICT release `2026-11-27T09:10:36Z`, 125479 mục. Actual checksums/URL/license nằm ở manifest. Dữ liệu tra được ở cuối trang Tài liệu học, không cộng vào vốn từ đã dạy.

## Tệp cần đọc để tiếp tục

1. `LEXORA_CODEX_MASTER_PLAN.md`, `CONTENT_BACKLOG.md`, `COVERAGE_REPORT.md`.
2. `docs/CURRICULUM.md`, `content/curriculum.json` (40 objective nền tảng + 84 scope cần phân rã).
3. `docs/CONTENT_REVIEW_BATCH_01.md`, `CONTENT_SOURCES.md`, `content/sources.json`, `CONTENT_SCHEMA.md`.
4. Nội dung pack v1.0.1 và code liên quan trước khi sửa; không cần sinh lại legacy hoặc tải lại từ điển.

`scripts/author-foundation.py` chứa bản biên soạn cụ thể để tái tạo pack batch 01, không phải generator tạo giáo trình hàng loạt. Không chạy lại rồi sửa pack đã nhập cùng version; tăng version trước. Ưu tiên batch 02 riêng sau khi review, dùng cùng normalized schema.

## Các lệnh đã chạy và kết quả

Runtime: `C:\Users\sonvo\AppData\Local\Author Software\nvm\installs\v24.22.0\node.exe`. Node shim mặc định của máy chưa chọn active version, nên PATH được thêm runtime cho từng lệnh, không đổi cấu hình toàn hệ thống.

```powershell
$env:Path="$env:LOCALAPPDATA\Author Software\nvm\installs\v24.22.0;"+$env:Path
npm test
npm run content:report
node scripts/fetch-references.mjs
node scripts/import-references.mjs
node scripts/backup.mjs backup runtime/lexora.sqlite backups/lexora-2026-11-28-checkpoint.sqlite
```

- **npm test: 14/14 pass**, lần cuối sau khi bổ sung Pinyin/transcript/hints. Kiểm import transaction/idempotency/immutable version, refs/answers, migration raw/count/retry, profile isolation, completion, level selection/empty levels, Unicode/ü, backup/restore không ghi đè, legacy IDs, API phân trang/static deny/Origin và escape, checksum/file count/dictionary notation/import retry.
- `node --check app.js`, `node --check server.mjs`: pass. Không có dependencies mới phải tải từ npm.
- Fetch references: cả 3 file manifest đã có, checksum đúng; không tải mạng lại. Import: đúng 135166/125479, retry giữ nguyên số lượng.
- Coverage script đã chạy lại trên dữ liệu hiện tại. Không sửa report để tăng tỷ lệ bằng tay.
- Browser smoke trong in-app browser trên localhost: migration verified, tạo profile kiểm thử riêng, chọn Pre-A1, mở bài giảng alphabet, chấm MCQ và typed, chuyển sang Pinyin, chấm thanh 2 và typed `mǎ`, dropdown bằng keyboard và mouse sau khi sửa focus, tra `sheep` trả `SH IY1 P` kèm license. Console error log kiểm cuối: rỗng.
- Viewport 390×844: câu nhập Pinyin/feedback và mobile nav hiển thị không tràn ngang quan sát được; reset viewport sau kiểm tra. Chưa test trên điện thoại thật hoặc screen reader.
- **Không chạy/không pass kiểm thử audio offline:** chưa có file audio. Chưa kiểm chứng toàn bộ bài bằng người, chưa mở từng câu trong browser, không được diễn giải structural tests thành chứng nhận chất lượng ngôn ngữ.

## Batch tiếp theo và điều không được làm lại

Rà chất lượng batch 01; sau đó en/zh-found-06…10 theo bảng trong backlog. Đủ giảng giải tiếng Việt, ví dụ/bản dịch tự nhiên, IPA/Pinyin, lỗi/ngọai lệ, lời thoại/đọc, gợi ý riêng và bài tập có lý do sư phạm. Thêm mục bổ trợ Pinyin vận mẫu còn thiếu, đánh giá tích lũy ở batch sau. Chưa bắt đầu khóa nâng cao khi nền tảng còn thiếu.

Không dùng số mục từ điển làm số từ đã học; không nâng review status khi chưa có reviewer; không gán cấp HSK/GF tương đương nhau; không xóa localStorage gốc/DB hiện có; không restore đè; không khai báo offline toàn bộ khi font/audio còn phụ thuộc thiết bị/mạng.

Repo hiện có nhiều file untracked từ baseline, bao gồm ZIP và Master Plan của người dùng. Chưa tạo commit bao trùm các file đó để tránh đưa nhầm dữ liệu vào lịch sử. Checkpoint này và backup là điểm tiếp tục; không xóa ZIP/Brand Kit hoặc reset checkout.
