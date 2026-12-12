# Tiếp tục phiên sau

## Cập nhật Solora 09/12/2026

- App công việc dùng tên Solora, thư mục `apps/solora`, route `/solora`, DB `apps/solora/runtime/solora.sqlite`. Logo và favicon dùng hình Solora do chủ dự án cung cấp. Liên kết cũ tự chuyển sang route mới, giữ cả query string.
- Giữ nguyên dữ liệu công việc/dự án/recurring sau đổi tên và restart; đối chiếu toàn bộ bảng với `.test-artifacts/integration/solora-rename-backup/nodora.sqlite`. Home chuyển danh mục app mà không tái tạo thẻ đã bị người dùng xóa.
- `pnpm test`: 351/351; `pnpm typecheck` và `pnpm family:build` đạt. Web đã chạy lại; HTTP, logo, favicon, CSS/JS và redirect cũ kiểm tra đạt qua localhost và IP Tailscale. Chưa kiểm tra giao diện sau đăng nhập hoặc trực tiếp từ máy nhà. Chưa commit/push.

## Cập nhật 09/12/2026 — bản gia đình đang dùng

- Hoàn tất đổi thương hiệu Aucora và khởi động bằng `pnpm family:start` sau khi `pnpm family:build` đạt cả Home, Perlora, Aucora, Solora. Gateway: `http://localhost:4173`, Tailscale: `http://100.99.185.80:4173`.
- 17 pack giáo trình tăng patch version; bản gốc lưu nguyên trong `apps/aucora/content/archive`. Không xóa lịch sử pack hay bỏ guard checksum. Store chuyển quyền sở hữu nội dung legacy và danh mục Home sang Aucora, giữ ID học viên/bài/câu và tiến độ.
- Kiểm tra: `pnpm test` 350/350; `pnpm typecheck` đạt; Aucora kiểm tra lại 66/66 sau khi thêm archive gốc. HTTP trên localhost và IP Tailscale trả đúng redirect đăng nhập, logo/JavaScript 200; Host công cộng bị 403. Chưa kiểm tra giao diện sau đăng nhập hoặc kết nối trực tiếp từ máy nhà.
- Backup SQLite trước chuyển đổi: `.test-artifacts/integration/takeover-backup-20261209T081540Z/` (4 DB, manifest SHA256). Đối chiếu sau khởi động: 13 bảng ngoài nội dung Aucora cùng dữ liệu Home/tasks, links, Solora giữ nguyên. Tiến độ lúc kiểm tra: `s4-6479`, 6 completed, 26 responses.
- Các thay đổi chưa commit/push. Không xóa `.test-artifacts` hoặc runtime như cache; đây là dữ liệu thật.

## Mốc lịch sử 04/12/2026

Mốc lưu ngày 04/12/2026, nhánh `dev` của Faedra. Chia commit theo phạm vi source/workspace, từng app, local DB, auth/ownership, PostgreSQL, vận hành và tài liệu; không tái dựng lịch sử từng giai đoạn có thể build riêng lẻ.

## Trạng thái để lại

- Bản chính Home `4173`, Perlora `3456`, Aucora `5173` giữ nguyên backend/dữ liệu hiện tại. Không sửa Git hoặc source Perlora/Aucora gốc.
- Bản local chung tại `http://localhost:8080` đã khởi động lại; Home/Aucora dùng PostgreSQL, Perlora dùng finance fixture local. `pnpm local:up`, `local:status`, `local:down` là các lệnh tiếp tục/dừng môi trường đã chuẩn bị.
- Workspace/dữ liệu/secrets/backup còn trong `.test-artifacts`, không commit và không được xóa như cache. Env app thật cũng bị ignore.
- Guard startup kiểm backend/frozen trước spawn và ghim SQLite vào đường dẫn trial; prepare từ chối thư mục dở dang; status/stop không cần tải TypeScript generator.
- Rollback Aucora có schema-only template để không phụ thuộc SQLite cũ. Backup mới bao gồm marker overlay/prepared và kiểm source/migration ledger.
- Kiểm tra mới: 23 test Node nền/Home/lifecycle/rollback và 8 test backup đạt; build Home, Perlora và Aucora trong trial đã chạy, health sau khởi động đạt. Nghiệm thu 5F trước đó: 57 test Aucora và các phép thử tích hợp/restore theo biên bản.

## Việc còn lại khi quay lại

1. Chạy `pnpm local:status` và health; không gọi `auth:trial:prepare` đè lên workspace hiện tại.
2. Diễn tập trọn `local:down` → `local:up`, gọi `up` lần hai để kiểm idempotence, đối chiếu dữ liệu/env trước/sau. Đây là phần chưa nghiệm thu đầy đủ của sửa lifecycle mới.
3. Trên trial, cất riêng SQLite không hoạt động vào checkpoint rồi kiểm rollback Aucora không có file cũ, chuyển lại PostgreSQL và đối chiếu. Unit test đã đạt; diễn tập live thiếu-file còn chờ.
4. Chạy lại SSO/ownership/acceptance chung sau các phép thử trên. Báo cáo phiên này trong `.test-artifacts/local-lifecycle/`; có ghi nhận checksum Git index của các repo gốc thay đổi so với baseline lịch sử/đầu phiên. Không xác định tác nhân và không khôi phục file Git để ép khớp; các lệnh ghi Git của phiên này chỉ nhắm repo Faedra.
5. Giữ phạm vi local. Chưa có hosting/domain/Supabase đích; online, dữ liệu thật và chuyển các cổng chính để đợt riêng theo quyết định chủ dự án.

Xem [vòng đời local](local-development-lifecycle.md), [5F](phase5f-local-acceptance.md), [kế hoạch tài khoản/database](phase5-identity-and-data-plan.md). Bản mới vẫn là môi trường thử biệt lập; adapter chưa được đưa thành entrypoint mặc định của các app chính.
