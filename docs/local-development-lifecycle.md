# Vận hành bản local chung sau 5F

Cập nhật 04/12/2026. Dùng cho bản local đã chuẩn bị và nghiệm thu 5A–5F, tại `http://localhost:8080`. Home và Aucora dùng PostgreSQL; Perlora dùng fixture finance của cùng Supabase local. Chưa chuyển app ở các cổng 4173/3456/5173, dữ liệu thật hoặc source/Git gốc.

## Các lệnh dùng hằng ngày

```sh
pnpm local:up
pnpm local:status
pnpm local:down
```

- `local:up` tiếp tục môi trường **đã có**. Nếu cả bốn process còn chạy thì kiểm tra bản thử rồi giữ PID. Nếu đã dừng, kiểm volume local có sẵn, khởi động container, xác minh backend/frozen và mở lại các app qua gateway. Không chạy seed, prepare, reset hay migration; không sinh lại tài khoản, mapping hoặc gateway key.
- `local:down` dừng các process trial đúng PID/start-token/cwd đã ghi và container thuộc Compose project local. Giữ volume database, env, code và backup. Không signal app thật.
- `local:status` chỉ đọc process/container. `pnpm ecosystem:local:health` kiểm thêm cả app thật; `node scripts/ecosystem-local-check.mjs health --trial-only` chỉ kiểm bản local, phù hợp sau reboot khi chưa chạy các app cũ.

Nếu chỉ một phần trial đang chạy, `local:up` dừng với hướng dẫn `local:down` rồi `local:up`, không tự đoán và kill process khác. Nếu volume mất, khôi phục backup; không tạo database trống dưới tên volume cũ để làm healthcheck xanh. Nếu schema/backend đang frozen, xử lý theo [runbook 5D](phase5d-home-postgres.md) hoặc [5E](phase5e-aucora-postgres.md); không mở ghi bằng cách chỉnh cờ tùy ý.

Cần Docker, Node và dependencies đã cài/build; đây không phải lệnh dựng mới từ checkout trống. `auth:trial:prepare` chỉ dùng lần đầu với thư mục đích rỗng. Workspace dở dang hoặc đã có code/data/secrets đều bị từ chối, kể cả thiếu `prepared.json`, để không ghi đè môi trường đang dùng.

## Khi đổi code bản local

```sh
pnpm auth:trial:stop
pnpm auth:trial:build
pnpm local:up
```

Build ở workspace riêng; guard Aucora được áp lại idempotent để không import content vào SQLite khi backend là PostgreSQL. Các file store/auth/learning và marker overlay phải đi cùng nhau. `status`/`stop` không tải TypeScript generator; khi thiếu build dependencies vẫn có thể đọc trạng thái hoặc dừng process đã ghi nhận. Không build `.next` của bản chính đang chạy chỉ để cập nhật bản thử.

Source nền được quản lý trong `apps/`, adapter/auth/generator trong `infra/auth-trial`, `packages/auth`, `scripts`. Workspace đang chạy ở `.test-artifacts/phase5b/workspace` vẫn chứa cấu hình và dữ liệu local cần giữ. **Không xóa `.test-artifacts` như cache build.** Việc gom adapter vào entrypoint phát triển chính hoặc chuyển dữ liệu thật là bước riêng, chưa triển khai ngầm trong đợt này.

## Phục hồi và rollback không cần SQLite cũ

Rollback Aucora nay có schema-only template `infra/auth-trial/aucora/rollback-schema.sql`, được kiểm bằng test so đúng schema/index/FK của Store hiện hành. Khi còn SQLite cũ thì giữ schema/index tùy chỉnh của file đó; khi mất file thì dùng template để xuất toàn bộ dữ liệu PostgreSQL hiện tại sang file mới. Luôn đối chiếu bảng/cột/rowid/hash/FK trước đổi backend. Không seed lại lịch sử hoặc chấm lại bài làm.

```sh
pnpm aucora:trial:rollback
pnpm aucora:trial:start
# quay về PostgreSQL sau khi ghi tiếp
pnpm aucora:trial:cutover
pnpm aucora:trial:start
```

Mất SQLite kèm schema riêng chưa quản lý trong source thì template không thể tái tạo index tùy chỉnh đó. Nếu schema/cột khác snapshot, migrator sẽ dừng đối chiếu; không bỏ qua dữ liệu để hoàn tất.

Backup mới giữ `prepared.json` và cả ba marker ownership/Home/Aucora để source đã overlay có thể build lại đúng. Thiếu thư mục source bắt buộc, thiếu marker hoặc SQL migration lệch ledger sẽ làm backup dừng. Metadata PID lịch sử trong bundle không được dùng làm quyền signal process sau phục hồi.

Các bundle 5F cũ vẫn là checkpoint đã kiểm DB/file, nhưng có thể thiếu marker overlay hoặc schema rollback mới; không xem chúng là bộ có thể build lại nguyên trạng chỉ bằng cách chép source. Giữ nguyên các bundle cũ, dùng bản backup mới nhất đã verify cho thủ tục phục hồi tiếp theo. [5F](phase5f-local-acceptance.md) mô tả giới hạn cold-start trên máy khác và backup cùng máy.

## Kiểm chứng đợt củng cố local

Báo cáo trong `.test-artifacts/local-lifecycle/`: baseline hiện tại, chênh lệch lịch sử nếu có, kiểm startup frozen/mismatch, kết quả rebuild, restart, rollback không có SQLite và đối chiếu trước/sau. Kiểm protected source/Git theo **đầu/cuối mỗi lượt**; không sửa index gốc để ép khớp fingerprint của một lượt cũ. Process thật vẫn kiểm PID/start-token/cwd đã ghi nhận; nếu chúng đã thay đổi hợp lệ sau reboot cần lập lại baseline đúng trước chạy nghiệm thu có bảo vệ process.

Chưa chạy online hoặc chuyển dữ liệu thật. Backup chứa credential fixture trong thư mục riêng; không commit hoặc đưa lên nơi công cộng. Chưa cài lịch tự động hoặc xóa checkpoint cũ.
