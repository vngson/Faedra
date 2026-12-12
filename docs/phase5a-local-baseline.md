# Đợt 5A — Supabase local cô lập và baseline schema

Cập nhật sau 5C: local đã có [ownership migrations](phase5c-ownership-and-access.md). Dùng `pnpm ownership:local:check` để kiểm phiên bản hiện hành; `db:local:check` bên dưới chỉ dành cho baseline 5A chưa nâng schema. Không reset để ép database quay về baseline.

Ngày: 04/12/2026. Phạm vi: môi trường phát triển riêng và schema; **chưa chuyển dữ liệu thật, chưa đổi backend hay đăng nhập của app**.

## Kết quả và cách dùng

Stack Compose `faedra-local-5a` nằm ở `infra/supabase`. Gồm Supabase PostgreSQL 17.12, GoTrue/Auth v2.199.0, PostgREST 16.6, Mailpit và nginx 1.28.3. Tất cả image ghim digest trong `compose.yaml`, không dùng tag `latest` để khởi chạy.

| Thành phần | Địa chỉ local | Dữ liệu |
| --- | --- | --- |
| Supabase API | `http://127.0.0.1:55431` | `/auth/v1`, `/rest/v1`, `/health` |
| PostgreSQL | `127.0.0.1:55432`, database `postgres` | Schema tài chính và fixture; không phải database Perlora thật |
| Mailpit | `http://127.0.0.1:55434` | Thư xác minh thử, không gửi ra email thật |

```bash
pnpm db:local:up
pnpm db:local:status
pnpm db:local:check
pnpm db:local:restore-test
pnpm db:local:stop
```

Cần Docker Engine + Compose, Node theo workspace; restore-test dùng Python 3 standard library. Không cần cài Supabase CLI hoặc thay lockfile. Dùng Compose tối thiểu thay CLI mặc định để ghim đúng PostgreSQL cloud và hạn chế tài nguyên trên máy đang chạy nhiều app. Lệnh trên chỉ thao tác project Docker cố định `faedra-local-5a`; không có lệnh link/push/reset remote hoặc tự dừng tiến trình đang chiếm cổng.

`up` sinh mật khẩu/JWT secret/API keys riêng trong **`infra/supabase/.env`**, quyền file 0600, đã được `.gitignore` hiện có bỏ qua. Tên biến đều có tiền tố `LOCAL_`. Không copy khóa cloud vào file này, không copy file này sang `.env` các app. Script không đọc `.env` Perlora và không nhận connection string từ đối số/environment. Guard từ chối biến thừa, key sai issuer/chữ ký/role/hết hạn và URL ra ngoài origin local, kể cả biến thể `//host` hoặc backslash.

`stop` giữ nguyên named volumes `faedra-local-5a_data`, `faedra-local-5a_config` và `.env`; `up` dùng lại, không seed/reset dữ liệu. Mất `.env` nhưng còn volume thì script từ chối tạo khóa mới để tránh lệch credentials. Không chạy `docker compose down -v` hoặc xóa `.env` để xử lý lỗi. Muốn mang bộ local sang máy khác cần backup cả volume và `.env` riêng; file dump không thay thế mọi cấu hình dịch vụ.

`check` tạo/tái sử dụng hai người dùng giả `fixture-alice@faedra.test`, `fixture-bob@faedra.test`, hai ví và hai giao dịch mẫu. Mật khẩu fixture cũng ở `.env` local. Chạy lại không nhân đôi các bản ghi này. Một account giả bổ sung được tạo để kiểm mail rồi xóa; thư thử có thể còn trong Mailpit. Lệnh từ chối khi thấy Auth user ngoài miền `@faedra.test` hoặc profile không thuộc hai fixture. Chạy check/restore tuần tự, không đồng thời chỉnh fixture từ ứng dụng khác.

## Cách ly và giới hạn tài nguyên

Database/Auth/REST/Mailpit chỉ tham gia network Docker `internal`. Gateway là dịch vụ duy nhất có thêm network nhận kết nối host; cả ba cổng publish của gateway bind **127.0.0.1**. Gateway chuyển tiếp tới các backend cố định, không nhận upstream URL tùy ý. API kiểm API key local, REST/Auth dùng JWT local; link xác minh Auth có route verify riêng. SMTP duy nhất là Mailpit trên network nội bộ; không cấu hình SMTP cloud, OAuth provider hay SMS thật.

Docker 29 trên máy này không publish cổng từ container chỉ nối internal network, nên gateway proxy cả HTTP và TCP PostgreSQL. Đặt `dns_search: .` để tên service không bị ảnh hưởng search domain của mạng công ty. Không sửa daemon Docker, firewall hay network của project khác.

Giới hạn memory tổng theo cấu hình là 960 MiB và CPU tổng 2,5; không dành trước toàn bộ mức này. Không bật restart tự động. Không bật Studio, Realtime, Storage API, Functions, analytics hoặc pooler ở 5A. Database vẫn có schema nền do image Supabase quản lý; việc không chạy các API đó không tương đương đã kiểm thử chức năng Storage/Realtime.

## Baseline đã chốt

Schema/cấu hình được đọc từ cloud qua TLS trong transaction read-only ngày 04/12/2026. Không xuất record người dùng, password hash, session thật hoặc giao dịch thật vào stack local. Catalog hiện tại khớp catalog snapshot giai đoạn 4 cho tables/policies/functions/triggers/extensions/roles/migration-table names.

| Hạng mục | Baseline |
| --- | --- |
| PostgreSQL cloud/local | 17.12 / 17.12 |
| Bảng tài chính `public` | 6: accounts, budgets, categories, profiles, recurring_transactions, transactions |
| Cột/ràng buộc/index/enum labels public | 66 / 29 / 21 / 17 |
| Policies/functions/triggers public | 24 / 9 / 5 |
| Extensions cloud cần tương thích | pg_stat_statements 1.11; pgcrypto 1.3; plpgsql 1.0; supabase_vault 0.3.2; uuid-ossp 1.1 |
| `pg_cron` / cron.job trên cloud | Chưa cài / không có bảng job |
| Trigger trên `auth.users` cloud | Không có tại thời điểm đọc |
| Storage cloud | Bucket receipts private, 0 object tại thời điểm đọc |
| Home/Aucora | Chỉ lưu schema SQLite hiện hành, không nhập vào PostgreSQL |

Artifact có thể review trong repo:

- `infra/supabase/baseline/20261204000000_perlora_public.sql`: schema public lấy từ archive đã phục hồi ở giai đoạn 4, sau khi đối chiếu catalog cloud hiện tại khớp; gồm owner/grants/RLS/RPC/trigger, **không có COPY/INSERT dữ liệu**. Không chạy file này lên project Perlora hiện tại.
- `infra/supabase/baseline/manifest.json`: thời điểm, SHA256 SQL, catalog public, columns/constraints/indexes/enums và quyết định xử lý drift.
- `infra/supabase/baseline/catalog.sql`: truy vấn metadata chỉ đọc để đối chiếu.
- `infra/supabase/baseline/sqlite-schemas.json`: sqlite_master/schema version Home và Aucora, không có record. Nguồn vẫn là SQLite chính trong monorepo.

Giữ nguyên CRLF bên trong function body của nguồn; `.gitattributes` riêng file baseline ngăn Git tự đổi byte. Thứ tự phần tử ACL được chuẩn hóa khi so restore, giữ đủ role/grantor/grant option. Column position là thứ tự **cột còn hiển thị**, không phải số attnum vật lý có khoảng trống do từng xóa cột; không tái tạo cột đã xóa.

## Quyết định xử lý drift

1. Source Perlora có migration `consent_records`, `data_export_requests`, nhưng cloud không có hai bảng này. Baseline 5A giữ đúng sáu bảng thực tế. Không áp lại toàn bộ thư mục migration app. Hai tính năng audit này cần migration bổ sung được review riêng khi triển khai, không được coi là đã có trên cloud.
2. Source có hướng dẫn cron purge và trigger xóa Storage khi xóa Auth user, nhưng cloud hiện chưa cài pg_cron và không có trigger Auth user. Không tạo chúng trên local chỉ để khớp source. Trước 5C phải thiết kế xóa app khác với xóa identity toàn hệ sinh thái; các đường gọi xóa trong code cũng cần rà lại.
3. GoTrue local tự quản lý schema Auth theo image ghim và có thể có bảng mới hơn cloud; Storage schema nền trong image cũng không phải bản tương đương Storage API production. Chốt tương đương schema nghiệp vụ public và danh sách phụ thuộc trước, không ghi đè schema do Supabase quản lý để ép toàn platform giống nhau.
4. Tài khoản/profiles/financial accounts là các khái niệm khác nhau. Không tạo `core`, workspace, family hoặc mapping user thật ở 5A; đó là đợt 5C. Aucora máy nhà vẫn chưa được thu thập, theo phạm vi đã hoãn của người dùng.

Không có Management API token/dashboard export trong phạm vi này nên chưa sao chép cấu hình SMTP/provider/templates/Site URL cloud hoặc toàn bộ cấu hình hạ tầng. Local dùng cấu hình riêng rõ ràng; đây là hạng mục phải kiểm kê trước cutover Auth/online, không được mặc định từ schema PostgreSQL.

## Kiểm chứng và phục hồi

Các kiểm tra 5A:

- Guard unit tests: từ chối endpoint remote, key khác project, biến cấu hình thừa, role sai và key hết hạn; baseline không có dữ liệu và đúng checksum; cấu hình chỉ publish loopback, backend internal.
- So catalog local với public baseline gồm owner/ACL, RLS, RPC, trigger, columns/default/type/not-null, constraints, indexes và enums; kiểm phiên bản extensions yêu cầu.
- Hai user giả đăng nhập qua Auth thật → JWT → PostgREST → RLS. Mỗi người chỉ đọc ví của mình; đọc/sửa ví người khác không có hiệu lực, insert cho user khác bị chặn. Số dư fixture giữ 1.125,25 sau giao dịch +125,25; chạy lại không cộng lần hai.
- Refresh token/logout đạt; JWT ký bằng secret khác bị từ chối, anonymous không thấy ví và API key sai bị gateway chặn. Không dùng JWT production để thử.
- Signup thử nhận thư trong Mailpit; user probe được dọn sau kiểm tra. Không gửi tới tài khoản thật.
- Stop/start local giữ user UUID và bản ghi ví/giao dịch fixture; các named volumes và keys được giữ.
- `restore-test` dump toàn database local và roles không password, phục hồi vào PostgreSQL mới trên `network=none`, không publish cổng. So counts/hash 34 bảng auth/public/storage/vault, catalog/policies/functions/triggers/extensions và cấu trúc public; kiểm RLS hai user trên bản đã phục hồi. Container scratch được xóa sau thử, stack chính giữ nguyên.

Bằng chứng riêng trong `.test-artifacts/phase5a/`: source-summary, live/local catalogs, check.json, persistence.json, restore-*/report.json và unaffected-before/after.json. Dump phục hồi chỉ chứa dữ liệu giả nhưng vẫn để ngoài Git; không đưa `.env` hay token vào báo cáo.

Không chạy lại app build/lint/bộ test phá hủy trên backend thật vì đợt này không đổi code/dependencies app. Đã kiểm tra guard mới, syntax scripts, restore thật trên fixture và hoạt động/PID cổng 4173/3456/5173. Không chạy pnpm install, không sửa lockfile hay `.env` app, không chạm source/Git hai dự án gốc.

## Bước tiếp theo

5A chỉ hoàn tất nền local và baseline. 5B sẽ dựng bản thử đăng nhập chung/gateway cho ba app trên cổng thử, kiểm cookie/callback/basePath; chưa bật trên SQLite chưa có ownership. 5C mới tạo mô hình quyền và xử lý app deletion. Chưa có chuyển dữ liệu thật hoặc thay backend production được thực hiện bởi các lệnh 5A ở trên.

Tham chiếu triển khai: [Supabase Docker Compose chính thức](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml), [hướng dẫn local](https://supabase.com/docs/guides/local-development). Đây là bản Compose tối thiểu có chủ đích, không phải toàn bộ bundle mặc định của Supabase CLI.
