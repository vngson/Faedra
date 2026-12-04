# Tiếp tục phiên sau

Mốc lưu ngày 04/12/2026, nhánh `dev` của Faedra. Chia commit theo phạm vi source/workspace, từng app, local DB, auth/ownership, PostgreSQL, vận hành và tài liệu; không tái dựng lịch sử từng giai đoạn có thể build riêng lẻ.

## Trạng thái để lại

- Bản chính Home `4173`, Perlora `3456`, Lexora `5173` giữ nguyên backend/dữ liệu hiện tại. Không sửa Git hoặc source Perlora/Lexora gốc.
- Bản local chung tại `http://localhost:8080` đã khởi động lại; Home/Lexora dùng PostgreSQL, Perlora dùng finance fixture local. `pnpm local:up`, `local:status`, `local:down` là các lệnh tiếp tục/dừng môi trường đã chuẩn bị.
- Workspace/dữ liệu/secrets/backup còn trong `.test-artifacts`, không commit và không được xóa như cache. Env app thật cũng bị ignore.
- Guard startup kiểm backend/frozen trước spawn và ghim SQLite vào đường dẫn trial; prepare từ chối thư mục dở dang; status/stop không cần tải TypeScript generator.
- Rollback Lexora có schema-only template để không phụ thuộc SQLite cũ. Backup mới bao gồm marker overlay/prepared và kiểm source/migration ledger.
- Kiểm tra mới: 23 test Node nền/Home/lifecycle/rollback và 8 test backup đạt; build Home, Perlora và Lexora trong trial đã chạy, health sau khởi động đạt. Nghiệm thu 5F trước đó: 57 test Lexora và các phép thử tích hợp/restore theo biên bản.

## Việc còn lại khi quay lại

1. Chạy `pnpm local:status` và health; không gọi `auth:trial:prepare` đè lên workspace hiện tại.
2. Diễn tập trọn `local:down` → `local:up`, gọi `up` lần hai để kiểm idempotence, đối chiếu dữ liệu/env trước/sau. Đây là phần chưa nghiệm thu đầy đủ của sửa lifecycle mới.
3. Trên trial, cất riêng SQLite không hoạt động vào checkpoint rồi kiểm rollback Lexora không có file cũ, chuyển lại PostgreSQL và đối chiếu. Unit test đã đạt; diễn tập live thiếu-file còn chờ.
4. Chạy lại SSO/ownership/acceptance chung sau các phép thử trên. Báo cáo phiên này trong `.test-artifacts/local-lifecycle/`; có ghi nhận checksum Git index của các repo gốc thay đổi so với baseline lịch sử/đầu phiên. Không xác định tác nhân và không khôi phục file Git để ép khớp; các lệnh ghi Git của phiên này chỉ nhắm repo Faedra.
5. Giữ phạm vi local. Chưa có hosting/domain/Supabase đích; online, dữ liệu thật và chuyển các cổng chính để đợt riêng theo quyết định chủ dự án.

Xem [vòng đời local](local-development-lifecycle.md), [5F](phase5f-local-acceptance.md), [kế hoạch tài khoản/database](phase5-identity-and-data-plan.md). Bản mới vẫn là môi trường thử biệt lập; adapter chưa được đưa thành entrypoint mặc định của các app chính.
