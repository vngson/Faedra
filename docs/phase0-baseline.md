# Giai đoạn 0 — Baseline, kiểm thử và sao lưu

Ngày thực hiện: 04/12/2026, múi giờ Việt Nam.

**Trạng thái: đã hoàn tất kiểm kê, kiểm thử, sao lưu và diễn tập phục hồi dữ liệu của ba dự án trong phạm vi máy công ty và database Perlora hiện tại. Full dump Perlora đã phục hồi và đối chiếu đạt. Chưa chuyển sang monorepo.**

Kế hoạch gốc: [technology-migration.md](technology-migration.md).

## Phạm vi và nơi lưu bằng chứng

Backup ngoài Git, quyền thư mục gốc `0700`:

```text
/home/sonvn/Documents/Backups/Faedra/phase0-20261204T023831Z/
```

Các tệp source backup có chứa `.env`, dữ liệu người dùng hoặc thông tin tài khoản được giữ trong thư mục riêng tư này, không đưa vào repo. Báo cáo trong Git chỉ ghi số lượng, kết quả và đường dẫn bằng chứng.

Theo xác nhận của chủ dự án: máy hiện tại là máy công ty; dữ liệu Lexora trên máy nhà nằm ngoài phạm vi đợt này và sẽ xử lý sau. Không diễn giải database máy công ty thành bản sao dữ liệu máy nhà. Chưa kiểm kê localStorage/trình duyệt hoặc sao lưu thiết bị ở nhà.

## Kiểm kê source và Git

| App | Branch | Commit ban đầu | Trạng thái đầu đợt | Tệp source đã đóng gói/đối chiếu |
| --- | --- | --- | --- | --- |
| Faedra | `dev` | `31317bb14329e2b85be73a330e660b0dcd20a03d` | Hai file đã sửa: kế hoạch công nghệ và ecosystem.json | 22 |
| Perlora | `feat/perlora-red-gold` | `d10ef8b61790df8e215210977fd78133eebbe219` | Sạch | 1.116 |
| Lexora | `dev` | `7408320731a4fde261a055ea7bda15ca315e6523` | Sạch | 752 |

- Mỗi app có `history.bundle`, kiểm tra bundle, clone thành bare repo độc lập và `git fsck --full` đạt; commit nguồn truy cập được trong bản clone.
- `source.tar.gz` chứa working tree thực tế, gồm file ignored có giá trị như `.env` và tài liệu. Có manifest SHA-256 từng tệp, bản patch staged/unstaged và danh mục ignored/untracked.
- Đã giải nén vào `restored/<app>` và đối chiếu hash toàn bộ source. Không có symlink trong source snapshot.
- Không đưa `node_modules`, `.next`, runtime SQLite hoặc cache sinh ra vào source archive; SQLite có backup riêng. Thư mục bị loại ghi trong manifest, không bị xóa ở nguồn.
- Quan sát cuối đợt: Faedra/Lexora giữ nguyên các tệp nguồn đã kiểm kê. Perlora có thay đổi đồng thời ở `package.json` (thêm `predev: pnpm paraglide:compile`) và file sinh `src/paraglide/messages/_index.js`; giữ nguyên, lưu thêm checkpoint trong `perlora/source-current-checkpoint/`. Không ghi đè các thay đổi này.
- Bản dependency phục hồi của Perlora dùng để chạy kiểm tra, không phải một phần source archive. Lockfile và cấu hình package được giữ trong backup source.

Bằng chứng: `inventory-summary.json`, `<app>/git-inventory.json`, `<app>/source-manifest.json`, `<app>/source-restoration.json`, `source-final-verification.json`.

## Kiểm thử baseline

Chạy trên source giải nén trong thư mục backup; không dùng dữ liệu thật để chạy các phép thử ghi/xóa. Perlora dùng dependency độc lập; bộ SQL dùng PostgreSQL 18 trong Docker riêng, không mở port và tự dọn container.

| Phạm vi | Kết quả |
| --- | --- |
| Faedra `node --test tests/faedra.test.mjs` | 3/3 đạt |
| Lexora `node --test tests/*.test.js` | 57/57 đạt |
| Lexora content audit | 125 bài, 1.160 câu, 7.038 phép kiểm chấm bài; 0 lỗi tự động |
| Perlora Vitest | 50 test files, 209/209 tests đạt sau sinh Paraglide |
| Perlora ESLint | Đạt |
| Perlora production build | Đạt sau sinh Paraglide và dùng dependency trong bản thử |
| Perlora SQL operations | Số dư, tính nguyên tử, lịch sử, báo cáo và RLS đạt trên dữ liệu thử |

Các điều kiện môi trường đã phát hiện:

1. Lượt test Perlora đầu tiên: 208 đạt, 1 lỗi `dashboard_heritage_context is not a function`. Source sinh i18n chưa khớp messages. Sau chạy `paraglide:compile` theo script hiện có, 209/209 đạt. Không sửa logic ứng dụng để làm test qua. Một checkout/backup cần bước sinh Paraglide trước test/build.
2. Lượt build đầu tiên bị Turbopack từ chối symlink `node_modules` ra ngoài root. Sau thay bằng dependency độc lập trong bản phục hồi, build đạt. Đây là lỗi cách dựng môi trường thử, không phải lỗi tài chính/backend.
3. Có cảnh báo Vite về cấu hình ESM/CommonJS tương lai; chưa đổi cấu hình trong đợt baseline.

Giữ cả log lần lỗi và lần đạt tại `logs/`; lệnh, thời điểm, exit code tại `<app>/checks.json`. Content audit là kiểm tự động, không thay việc duyệt ngôn ngữ/phát âm.

## Faedra — Backup và phục hồi đạt

- Nguồn: `runtime/faedra.sqlite` của repo Faedra.
- Dùng SQLite backup API để tạo bản nhất quán, không chép riêng file `.sqlite` khi WAL đang hoạt động.
- Database hiện tại: 0 công việc, 2 liên kết ứng dụng, 1 bản ghi meta.
- Đã chạy `integrity_check`, `foreign_key_check`; so schema và hash toàn bộ hàng ở mọi bảng giữa nguồn, backup và bản phục hồi; nguồn ổn định trong lúc backup.
- Khởi động HTTP bằng DB phục hồi trên cổng localhost tạm: trang chính, state và API backup đạt.
- Lưu thêm JSON qua API backup; khôi phục JSON vào database mới và đối chiếu snapshot bằng nhau.

Bằng chứng: `faedra/data/faedra.sqlite`, `faedra/data/api-backup.json`, `faedra/data/database-verification.json`, `restoration-smoke.json`.

## Lexora — Backup và phục hồi máy công ty đạt

- Nguồn: `runtime/lexora.sqlite` tại `/home/sonvn/Documents/Source/Lexora`.
- Dùng `scripts/backup.mjs` có sẵn để backup và restore vào đường dẫn mới.
- `integrity_check`, `foreign_key_check`, schema và hash mọi bảng khớp giữa nguồn/backup/phục hồi; không đổi database nguồn.
- Hiện có 1 hồ sơ, 0 tài khoản, 0 session, 0 lượt học, 0 completion, 0 thẻ SRS; 17 content packs, 125 bài, 1.160 câu, 1.182 lexemes, 242 passages. Bảng dictionary/reference hiện chưa có dữ liệu nhập.
- Assets/content/licenses và raw nguồn được bảo toàn trong source archive, khoảng 232,6 MB source tổng cộng. Không có runtime phụ ngoài SQLite/WAL cần chép trong lần kiểm kê này.
- Mở HTTP bằng DB phục hồi với `seed:false`: hồ sơ, state, danh sách bài và API backup đạt; phát bytes WAV đúng header, PDF/MP3 byte-range trả 206 đúng.
- Test suite kiểm thêm nhập dữ liệu/từ điển, auth, phân quyền hồ sơ, LAN, backup không ghi đè, SRS và idempotency trên dữ liệu thử.

Bằng chứng: `lexora/data/lexora.sqlite`, `lexora/data/api-backup.json`, `lexora/data/database-verification.json`, source manifests và `restoration-smoke.json`.

Chưa xác minh tiến độ hoặc tài khoản trên máy nhà; đó là phạm vi đã được chủ dự án để lại sau.

## Perlora — Source, full database backup và phục hồi đạt

### Đã thực hiện

- Sao lưu source, `.env`, Git history và 12 file migration. Database live có bảng migration của Auth/Storage/Realtime, không có schema `supabase_migrations` để chứng minh lịch sử 12 migration ứng dụng; full dump giữ schema thực tế.
- Dùng service key hiện có để đọc API, không chạy seed/reset, ghi giao dịch hoặc sửa cấu hình Supabase.
- Xuất raw JSON có phân trang, exact count và kiểm lại hash ở lượt đọc thứ hai cho 6 bảng API công bố:

| Bảng | Số hàng |
| --- | ---: |
| accounts | 15 |
| budgets | 5 |
| categories | 72 |
| profiles | 3 |
| recurring_transactions | 8 |
| transactions | 809 |

- Xuất danh mục 3 tài khoản qua Auth Admin API; đây là dữ liệu tài khoản API công bố, **không chứa password hash hay toàn bộ Auth/session schema**.
- Kiểm kê Storage: 1 bucket, 0 objects tại thời điểm xuất; đã lưu metadata bucket.
- Lập baseline riêng tư theo user/account/currency bằng Decimal: current/initial balance, ledger, thu/chi đúng cách loại movement và legacy transfer, ID của các operation. Không ghi số tiền/định danh vào tài liệu Git.
- Toàn bộ transaction tham chiếu account có tồn tại và khớp owner.
- Thử chạy production bằng source phục hồi: `/en/login`, `/vi/login` trả 200; dashboard chưa đăng nhập chuyển về login. Chưa đăng nhập tài khoản thật hoặc kiểm thao tác tài chính bằng UI.

### Quan sát cần giữ nguyên để điều tra

1. Một account có `current_balance` không khớp phép đối chiếu `initial_balance + ledger` theo quy tắc trigger trong source. Đây là quan sát baseline trước migration; chưa kết luận nguyên nhân hoặc tự cân chỉnh số dư. Chi tiết ở `perlora/cloud-api-export/financial-baseline.json` ngoài Git.
2. API trả HTTP 404 / `PGRST205` cho `consent_records` và `data_export_requests`, dù có file migration tương ứng. Kiểm kê trực tiếp PostgreSQL sau đó xác nhận schema `public` chỉ có sáu bảng liệt kê trên, không có hai bảng audit này. Không tự áp dụng migration để thay baseline; full dump giữ nguyên trạng thái thực tế.
3. Hai lượt đọc API có hash ổn định nhưng không tạo một snapshot transaction xuyên tất cả bảng. Full dump bổ sung bên dưới đã khắc phục giới hạn snapshot của bản API.

### Full dump và diễn tập phục hồi bổ sung

Sau khi chủ dự án reset mật khẩu và cập nhật URI, kết nối PostgreSQL 17.12 qua session pooler thành công. Client dùng TLS `verify-full` và CA Supabase tải qua HTTPS; các truy vấn kiểm kê dùng transaction `READ ONLY` tường minh vì pooler không giữ startup `PGOPTIONS`.

Thư mục bằng chứng mới dưới backup gốc:

```text
perlora/postgres-20261204T030226Z/
```

- `database.dump`: custom-format dump toàn database, 495.815 byte, SHA-256 `2734c8473006874a81759ec382374f0a557ebe2b4c1cd38c0bcfecfe20cb48fa`.
- `schema.sql`, `roles.sql`, archive TOC và catalog: giữ schema, role attributes/memberships/settings, ownership, grants, RLS, triggers/functions và các bảng migration thực tế. Không xuất mật khẩu đăng nhập PostgreSQL của role; mật khẩu băm người dùng Auth có trong dump.
- Dump, raw public rows và baseline dữ liệu của mọi bảng dùng cùng exported snapshot `REPEATABLE READ READ ONLY`; 47 bảng, 1.232 hàng. `auth.users` có ba người dùng và đủ ba password hash. Auth/session/identities và các bảng còn lại được kiểm hash như mọi bảng.
- Phục hồi vào PostgreSQL **17.12** trong image chính thức `supabase/postgres:17.12.0.006`, pin digest `sha256:1fe65f6411963e7aee04b9bbf4dbec784879cf179e447ca54b040454bb01e6a7`. Khớp versions `pg_stat_statements 1.11`, `pgcrypto 1.3`, `supabase_vault 0.3.2`, `uuid-ossp 1.1`, `plpgsql 1.0`.
- Container dùng RAM/tmpfs, `network none`, không publish port, không mount source hoặc database nguồn. Bootstrap bằng role `supabase_admin` để giữ semantics `GRANTED BY`; bản `roles-restore.sql` chỉ bỏ lệnh tạo trùng bootstrap và chọn đúng session role. Giữ nguyên `roles.sql` gốc.
- Roles và database restore thành công, không có lỗi SQL. Toàn bộ 47 bảng khớp count/hash với snapshot, trước khi tạo tài khoản thử.
- 28 policy RLS, 17 trigger, 37 function, 14 role, table ownership/effective ACL và các versions extension khớp. Đối chiếu thêm role memberships/settings khớp. Dùng `search_path=pg_catalog`, effective ACL và so object không phụ thuộc thứ tự để tránh nhầm khác biệt cách biểu diễn/collation với khác biệt quyền.
- Đối chiếu riêng 15 account và 809 transaction bằng Decimal: ID, initial/current balance, ledger và thu/chi theo user/account/currency khớp; giữ nguyên một chênh lệch số dư đã thấy ở baseline, không tự sửa.
- Kiểm RLS với ba identity phục hồi: mỗi người chỉ thấy số account/transaction của mình; không thấy account/transaction của người khác.
- Chạy GoTrue `v2.199.0` trong cùng namespace mạng cô lập. Sau khi đối chiếu bản phục hồi nguyên trạng, tạo một tài khoản tổng hợp local: login đúng trả 200, mật khẩu sai trả 400, JWT subject đúng người dùng thử. Không dùng mật khẩu người dùng thật và không gọi login vào cloud.
- Lưu settings Auth có thể đọc qua API: hiện chỉ bật provider email. Storage metadata giữ trong dump; snapshot xác nhận một bucket, không có object hoặc Vault secret cần file/key giải mã ngoài dump trong lần này.
- Đã dừng và xóa container thử sau khi lưu bằng chứng; dump và báo cáo kiểm tra vẫn giữ ngoài Git. Trước khi kết thúc, kiểm lại SHA-256 toàn bộ artifact backup bền vững.

Bằng chứng chính: `dump-status.json`, `restore-status.json`, `table-baseline.json`, `restored-table-baseline.json`, catalog chuẩn hóa, `auth-rls-test.json`, `financial-restoration-summary.json`, `financial-restoration-comparison.json` và `RESTORE.md` trong thư mục dump mới.

File nhận kết nối đã tạo, quyền `0600`:

```text
/home/sonvn/Documents/Backups/Faedra/perlora-database-url.txt
```

Các lần thử trước khi reset mật khẩu đã thất bại và được giữ làm lịch sử trong các thư mục `postgres-20261204T025818Z/`, `postgres-20261204T025919Z/`, `postgres-20261204T025954Z/`. Lần kiểm tra mới đã thành công như mô tả trên. Không ghi URI, mật khẩu hoặc API key vào log/Git. CA dùng riêng cho backup, không thay trust store hoặc cấu hình database toàn máy.

### Giới hạn đã ghi nhận

- Chưa đăng nhập bằng mật khẩu thật của ba tài khoản hoặc chạy toàn bộ UI nghiệp vụ tài chính trên backend phục hồi; đã kiểm nguyên vẹn password hash, login bằng người dùng tổng hợp và quyền SQL của ba identity thật.
- Dump không tự tạo lại cấu hình cấp nền tảng Supabase như SMTP, redirect URLs, private signing keys hay secrets của dịch vụ ngoài. Đã giữ source `.env` và settings Auth đọc được; cần cấu hình các mục cấp nền tảng nếu phục hồi sang project/host mới. Đổi nơi chạy hoặc signing key có thể yêu cầu đăng nhập lại.
- Chưa xử lý hai bảng audit thiếu và chênh lệch số dư có từ trước; đó là việc riêng sau baseline, không phải lý do tự sửa dữ liệu khi sao lưu.

Nguồn chính thức: [kết nối PostgreSQL](https://supabase.com/docs/guides/database/connecting-to-postgres), [backup và restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), [phạm vi database backup/Storage](https://supabase.com/docs/guides/platform/backups).

## Điểm dừng trước giai đoạn 1

- Không di chuyển source, đổi schema/engine, gộp tài khoản hoặc đổi URL sử dụng trong đợt này.
- Đã có bằng chứng phục hồi dữ liệu cả ba app trong phạm vi được thống nhất. Bước tiếp theo có thể là gom source vào workspace, giữ backend/database hiện tại; chưa tự thực hiện bước đó trong đợt này.
- Dùng full dump mới để phục hồi dữ liệu Perlora; bản API chỉ là phương án đối chiếu bổ sung. Thiết kế thay Supabase/Auth hoặc đổi database vẫn là giai đoạn riêng và cần kiểm cấu hình dịch vụ tương ứng.
- Backup là snapshot theo thời điểm. Trước cutover cần dừng writer, chụp bản cuối và đối chiếu lại; không dùng snapshot này để ghi đè dữ liệu mới phát sinh.
- Backup hiện nằm trên cùng máy; chưa có bản sao được kiểm chứng ở thiết bị khác.
