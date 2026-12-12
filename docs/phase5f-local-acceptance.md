# Đợt 5F — Nghiệm thu và phục hồi hệ sinh thái local

Phạm vi đã chốt với chủ dự án ngày 04/12/2026: **hoàn tất local trước**, chưa có VPS/hosting, tên miền hoặc Supabase đích. Không cấu hình/publish online, không chuyển dữ liệu thật, không thay source/Git Perlora và Aucora gốc.

## Trạng thái vận hành

| Môi trường | Home | Perlora | Aucora | Đăng nhập |
| --- | --- | --- | --- | --- |
| Bản chính hiện hành | `4173`, SQLite | `3456`, Supabase hiện hành | `5173`, SQLite | Giữ hành vi hiện tại |
| Bản thử local | `14173`, PostgreSQL `faedra` | `13456`, finance fixture local | `15173`, PostgreSQL `aucora_data` | Gateway `http://localhost:8080`, hai tài khoản fixture |

Supabase trial là Compose project `faedra-local-5a`, dữ liệu giả, API `127.0.0.1:55431`, DB `55432`, Mailpit `55434`. Cổng chỉ bind loopback; backend app từ chối truy cập bỏ qua gateway. Không mở LAN/Internet cho bản thử chung.

## Lệnh vận hành mới

```sh
pnpm ecosystem:local:health
pnpm ecosystem:local:acceptance
pnpm ecosystem:local:backup
pnpm ecosystem:local:verify-backup /absolute/path/to/.test-artifacts/phase5f/bundle-...
```

- `health`: chỉ đọc, kiểm PID/token/cwd, HTTP app thật/thử, backend không frozen, trạng thái 5 container, 8 migration checksum, loopback publish và role Aucora không BYPASSRLS. Không đăng nhập, tạo session hay ghi dữ liệu app. Kết quả trong `.test-artifacts/phase5f/health-latest.json`.
- `acceptance`: chạy tuần tự 13 test nền, 57 test Aucora, 4 test backup, ownership DB/HTTP, SSO/refresh/OTP/PKCE/recovery/media, rollback Home, rollback Aucora, import reference và backup/restore tổng thể. Chỉ Home/Aucora trial được khởi động lại trong test rollback; app thật và Perlora/gateway trial giữ tiến trình. Không chạy thêm test thay đổi auth/ownership hoặc CLI writer trong lúc nghiệm thu.
- `backup`: tạo checkpoint mới và kiểm tra phục hồi từ chính checkpoint, không reset volume hoặc ghi đè app/database đang chạy.
- `verify-backup`: xác minh checksum/tập file, phục hồi file vào thư mục mới rồi kiểm từng byte, phục hồi dump **đã lưu** vào PostgreSQL `--network none` không publish cổng và kiểm RLS. Không lấy dump mới để thay thế backup đang kiểm. Với archive đã lưu, không cần database nguồn còn chạy; Docker và image PostgreSQL đã ghim vẫn phải có trên máy.

Các lệnh yêu cầu quyền truy cập Docker local và đọc danh tính process. Nếu chạy trong sandbox thiếu quyền, xử lý quyền của lệnh; không tự sửa credential hoặc khởi động lại app khác để chữa lỗi healthcheck.

## Bộ backup gồm những gì

Một thư mục `.test-artifacts/phase5f/bundle-<UTC>-<id>/` chứa:

| Thành phần | Nội dung |
| --- | --- |
| `database/` | Custom dump, roles không password, catalog, hashes từng bảng và báo cáo restore đầu vào |
| `workspace/` | Source **đang chạy của trial**, gồm overlay/generator output, package/lockfile, assets/content/PDF/audio/fonts/license/provenance |
| `code/` | Scripts, infra, auth package và package/lockfile để tái tạo các bước kiểm tra/biên dịch |
| `private/` | Env Supabase local, env trial, credential role Aucora app/operator; chỉ fixture, file mode 600 và thư mục cha riêng |
| `manifest.json` | SHA256/kích thước của mọi file được sao lưu, định danh format và fixtures-only |
| Các JSON metadata | Build ID/Node version, migration ledger, PID tại thời điểm backup và giới hạn phạm vi |

Database dump và bảng hash dùng cùng exported MVCC snapshot. Source/config được kiểm không thay đổi trong lúc copy; ledger/env được kiểm trước và sau. JSON thô/checksum của content và import nằm trong bảng Aucora; file media được sao lưu theo bytes riêng.

Không copy `.git`, `.next`, `node_modules`, SQLite runtime cũ hoặc credential `.env` bất kỳ trong app. Credential local bắt buộc được copy riêng vào `private/`. Phục hồi source cần cài dependency/build lại; `build-identities.json` ghi rõ điều này. Không có Storage API hoặc `storage.objects` trên stack local hiện hành. Nếu sau này có Storage objects, backup sẽ dừng khi có object để tránh báo đủ trong khi thiếu bytes. Inbox Mailpit không thuộc dữ liệu cần giữ.

Đây là backup trên cùng máy, **chưa phải bản sao độc lập chống mất ổ đĩa**. Không tự sao chép ra ngoài hoặc upload. Giữ private directory và bản đang hoạt động; không commit bundle/env/dump. Chưa cài lịch backup hay tự xóa bản cũ. Trước khi đưa dữ liệu thật vào phải chốt nơi lưu độc lập, mã hóa/quyền truy cập, retention, RPO/RTO và diễn tập trên đích đó.

## Quy trình phục hồi và rollback

### Xác minh khả năng đọc lại checkpoint

1. Chọn đường dẫn bundle thành công từ `backup-latest.json`; kiểm `manifest.json` và báo cáo verify.
2. Chạy `ecosystem:local:verify-backup` với **đúng bundle đó**. Lệnh tạo container scratch tên ngẫu nhiên, mạng `none`, và file scratch trong 5F; chỉ xóa scratch do nó tạo khi xong.
3. Xem báo cáo `verify-*.json`: số file, SHA256 archive, 73 bảng, catalog và RLS hai user cho finance/Home/Aucora. Sai/mất/thêm file, path thoát thư mục hoặc symlink đều bị từ chối.
4. Lưu ý: phép thử này khôi phục DB/file, không tự thay thế runtime hoặc khởi động ứng dụng từ bộ backup. Không xem đây là chứng nhận deployment/cold-start trên máy khác.

### Quay lui riêng một app sau khi đã có ghi mới

```sh
pnpm home:trial:rollback
pnpm home:trial:start
# hoặc riêng Aucora
pnpm aucora:trial:rollback
pnpm aucora:trial:start
```

Các migrator xuất dữ liệu PostgreSQL hiện hành, gồm sửa/xóa, so sánh toàn bộ rồi mới đổi backend. Không chép SQLite checkpoint cũ đè lên dữ liệu mới. Chuyển lại: `home:trial:cutover`/`aucora:trial:cutover`, sau đó `...:start` tương ứng. Runbook chi tiết và trạng thái frozen ở [5D](phase5d-home-postgres.md) và [5E](phase5e-aucora-postgres.md).

Không dùng full Supabase restore để rollback riêng Home/Aucora; việc đó sẽ quay lui finance/Auth/các app khác. Nếu lỗi giữa chừng, giữ app đó dừng/frozen, đọc `last-operation.json`, sửa nguyên nhân rồi tiếp tục đúng hướng authoritative. Không tự mở cờ frozen để bỏ đối chiếu.

### Khôi phục toàn môi trường khi thật sự mất môi trường thử

Đây là thủ tục thao tác có giám sát, chưa chạy đè môi trường hiện hành:

1. Giữ nguyên bundle; khôi phục sang thư mục/Compose project/volume **mới**, kiểm cổng trống, không chạm app thật hoặc volume đang chạy.
2. Cài đúng runtime/driver/package theo lockfile và ghim image từ `code/infra`. Khôi phục roles/schema/data bằng quy trình scratch đã kiểm chứng. Role dump không chứa password: cấu hình lại password role app/operator/Auth theo secrets local tương ứng; không dùng credentials cloud.
3. Khôi phục Compose/env/templates và assets/content cùng manifest. Env/config trial hiện chứa đường dẫn tuyệt đối của máy này và guard fixture/cổng riêng; phải rà lại đường dẫn, package links và build lại trước khi chạy ở thư mục/máy khác. Không bỏ guard để trỏ production.
4. Chỉ sau khi compare DB/file/RLS đạt, chuẩn bị/build trial ở đích mới rồi smoke gateway/auth/media/CRUD. Không tái sử dụng PID trong metadata backup để signal process; chúng chỉ là bằng chứng lịch sử.
5. Giữ môi trường cũ và checkpoint đến khi nghiệm thu đích mới. Không tự đổi cổng chính hoặc nhập dữ liệu thật trong thủ tục local này.

## Job và xóa dữ liệu

Local hiện không cài `pg_cron`; không có purge job pending/running tại mốc kiểm tra. 5F không bật recurring/purge/SMTP ngoài, không cài cron/systemd/automation. Purge app vẫn là thao tác operator có checkpoint và điều kiện dừng trial theo 5C; global hard-delete identity vẫn chưa bật. Lịch backup/purge/retention tự động phải có yêu cầu riêng; không suy từ SQL/comment rằng job đang chạy.

## Kết quả nghiệm thu và giới hạn

Lượt nghiệm thu chung đạt **10/10 stage**, gồm 74 unit/API test (13 nền + 57 Aucora + 4 backup), các kiểm tra tích hợp, rollback hai app và backup/restore. Bộ backup cuối của đợt này có **2.017 file** (khoảng 234 MiB), gồm cả runbook/test; số lượng chính xác của mỗi bản ghi trong manifest và báo cáo verify. Phép thử từ archive cũng đạt khi wrapper chủ động chặn mọi truy cập Docker tới container database nguồn. PostgreSQL phục hồi 73 bảng và kiểm RLS hai user finance/Home/Aucora.

Báo cáo tổng ở `.test-artifacts/phase5f/acceptance.json`; health trước/sau, log từng stage, protected fingerprint trước/sau, `backup-latest.json`, `verify-*.json` và manifest bundle nằm cùng thư mục. Không có dữ liệu thật trong các báo cáo/bundle thử. Giao diện và luồng học desktop/mobile/SSO đã được kiểm bằng Chromium ở 5E; đây là giả lập viewport và hai session thử, **chưa nghiệm thu trên nhiều thiết bị vật lý hoặc nhiều máy qua Internet**.

5F local không đồng nghĩa đã hoàn tất 5F online. Chưa có domain/TLS/hosting/Supabase đích, SMTP/provider/storage cloud, off-machine backup, RPO/RTO vận hành hay cutover tài khoản thật. Theo quyết định hiện tại, các phần đó để sau; không thay cấu hình app thật để giả lập một đích chưa có.

Cập nhật sau nghiệm thu: [vòng đời phát triển local](local-development-lifecycle.md) bổ sung up/down idempotent, startup guard và rollback Aucora không cần SQLite cũ. Bundle mới có metadata overlay/prepared; bundle 5F cũ giữ nguyên, chưa có đầy đủ metadata này để rebuild.
