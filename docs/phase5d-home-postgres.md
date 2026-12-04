# Đợt 5D — Home PostgreSQL trên bản thử local

Ngày 04/12/2026. Phạm vi: Home của bản thử `http://localhost:8080`, backend trực tiếp `127.0.0.1:14173`; chỉ fixture của Supabase local `127.0.0.1:55431`. Bản chính Home `4173`, Perlora `3456`, Lexora `5173` giữ nguyên. Không chuyển dữ liệu thật, không sửa source/Git Perlora và Lexora gốc.

## Thay đổi

- Migration `infra/supabase/migrations/20261204020000_home_postgres.sql` thêm schema `faedra`: marker khởi tạo `stores`, `tasks`, `app_links`, trạng thái backend. Khóa dữ liệu gồm workspace UUID và ID logic cũ; giữ JSON backup phiên bản 1, boolean, ngày, timestamp dạng chuỗi và thứ tự sắp xếp cũ.
- Adapter và validation trong `infra/auth-trial/home/`; overlay chỉ áp dụng vào Home trong `.test-artifacts/phase5b/workspace`. Không sửa app Home bản chính hoặc thêm dependency.
- CRUD/restore qua RPC dùng JWT người dùng và `core.can_workspace` từ 5C. RLS chặn đọc workspace khác; không cấp DML bảng cho client. Restore là một transaction; snapshot JSON không bị giới hạn phân trang 1.000 dòng của REST.
- Marker ngăn gieo lại liên kết mặc định khi người dùng đã xóa hết app. Backend PostgreSQL không đọc/ghi SQLite; trạng thái đóng băng, lệch backend hay lỗi database trả lỗi, không tự chuyển ngầm sang SQLite.
- Giữ bố cục, CSS, tài nguyên và tương tác. Nội dung cài đặt mô tả đúng backend đang chạy. Link tải backup mang workspace đang chọn.
- Purge riêng Home xóa PostgreSQL store cá nhân; giữ store gia đình, Auth và dữ liệu các app khác. Worker 5C vẫn yêu cầu dừng toàn bộ bản thử khi thực hiện purge thật; 5D kiểm thử nhánh mới trong transaction rồi rollback.

## Đối chiếu và nghiệm thu

`pnpm home:trial:check` tự tạo và dọn fixture, có dừng/khởi động lại **riêng Home bản thử**. Không chạy đồng thời với test thay đổi ownership hoặc app deletion.

- 1.005 công việc, Unicode/emoji, ID, ngày nhuận và năm `0000`, timestamp, thứ tự, URL và app tùy chỉnh khớp chính xác giữa hai engine.
- Thêm/sửa/xóa, thiếu ID, JSON backup v1, restore hợp lệ và restore lỗi/ID trùng giữ nguyên dữ liệu; kiểm tra cả transaction qua RPC trực tiếp.
- Hai user và workspace gia đình: đọc chung có quyền, từ chối đọc/restore workspace riêng của người khác; thu hồi membership có hiệu lực ngay. Anonymous và DML trực tiếp bị chặn.
- Đóng băng/lệch backend trả 503; file SQLite không đổi khi ghi PostgreSQL.
- Rollback sau ghi giữ task/app mới, chỉnh sửa, mục đã xóa, workspace mở mới và danh sách app cố ý để trống. Ghi thêm sau rollback rồi chuyển lại PostgreSQL vẫn khớp. Chạy cutover lặp lại không nạp lại SQLite cũ.
- Purge Home theo workspace cá nhân, giữ workspace chung và identity; transaction kiểm thử được rollback.
- Build Next.js và TypeScript riêng Home đạt. 13 test hiện có đạt; hồi quy SSO, refresh/PKCE/recovery, media và ownership của ba app đạt.
- Chromium: tạo/sửa/toggle/tìm task, lịch, xóa/hoàn tác, cài đặt và backup có workspace; desktop 1365×900, mobile 390×844 không tràn ngang; không lỗi JS/HTTP. Điều hướng Perlora và Lexora, đăng nhập/đăng xuất chung đạt.
- Dump Supabase local phục hồi vào container PostgreSQL `--network none`: 52 bảng khớp count/hash, schema, policy, function, trigger, extension, constraint và index. Kiểm tra RLS sau phục hồi. Dump và hash nguồn dùng cùng exported MVCC snapshot, tránh lệch khi app/test còn ghi.

Báo cáo riêng tại `.test-artifacts/phase5d/check.json`, `browser.json`, ảnh desktop/mobile, `protected-after.json`; báo cáo phục hồi trong `.test-artifacts/phase5a/restore-*/report.json`. Đây là artifact local bị ignore, không chứa trong source commit. Test không tự chạy migration lên dịch vụ online.

## Vận hành và rollback

Chỉ dùng sau khi hoàn thành 5A–5C và đã chuẩn bị/build bản thử:

```sh
pnpm home:trial:prepare
pnpm home:trial:build
pnpm home:trial:cutover
pnpm home:trial:start
pnpm home:trial:status
```

`prepare` dừng riêng Home trial, tạo checkpoint rồi áp dụng migration theo checksum và overlay. REST local cần expose `faedra` như compose hiện hành; nếu cập nhật stack cũ, dùng helper Compose của `scripts/supabase-local.mjs` để recreate riêng service `rest`, không reset volume. Không gọi `auth:trial:prepare` để tạo lại workspace đang sử dụng.

Quay về SQLite **kèm mọi thay đổi mới trên PostgreSQL**:

```sh
pnpm home:trial:rollback
pnpm home:trial:start
```

Chuyển lại sau khi đã ghi trên SQLite:

```sh
pnpm home:trial:cutover
pnpm home:trial:start
```

Mỗi lần chuyển: xác minh stack/fixture và token PID → dừng Home trial → checkpoint → đóng băng backend → xuất/nhập → so sánh toàn bộ snapshot → đổi trạng thái và env → khởi động Home bằng lệnh riêng. Perlora, Lexora và gateway trial không bị đổi PID. Các tiến trình thật không bị gửi signal.

Rollback ghi ra bộ SQLite mới rồi so sánh, lưu bộ cũ vào checkpoint, mới thay thư mục hoạt động. Không chép ngược file SQLite cũ đè lên dữ liệu mới; không dùng whole-database restore để rollback riêng Home vì sẽ quay lui dữ liệu các app khác.

Checkpoint trước khi chuẩn bị: `.test-artifacts/phase5d/before-prepare-2026-12-04T082242862Z-26214c50/`, gồm dump local, env, SQLite và source Home trial trước thay đổi. Mỗi cutover/rollback có thư mục riêng; `last-operation.json` ghi checkpoint và bước cuối. Chỉ lưu dump/env trong thư mục riêng, không commit.

Nếu lỗi trước đối chiếu xong: backend giữ trạng thái frozen và Home trial dừng. Sửa nguyên nhân rồi chạy lại đúng hướng chuyển đang dang dở (`cutover` khi nguồn authoritative là SQLite, `rollback` khi nguồn authoritative là PostgreSQL); không tự chỉnh cờ frozen hoặc dùng hướng ngược để bỏ qua kiểm tra. Nếu database đã đổi backend nhưng ghi env bị gián đoạn, gọi lại cùng lệnh sẽ đồng bộ env, không nhập lại snapshot cũ.

## Giới hạn

5D hoàn tất trong phạm vi **bản thử local**. Bản chính Home vẫn SQLite. Chưa chạy chuyển dữ liệu thật, triển khai online hoặc migration Lexora PostgreSQL. Các hồ sơ gia đình minh họa trong thiết kế vẫn là minh họa; quyền thực dựa trên workspace/ownership 5C. Không coi checkpoint toàn Supabase là bản sao lưu dữ liệu thật hoặc cam kết phục hồi môi trường online.
