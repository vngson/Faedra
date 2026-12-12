# Đợt 5C — Ownership, quyền và liên kết tài khoản trên local

Ngày: 04/12/2026. Phạm vi: **chỉ bản thử local và identity/dữ liệu giả**. Home/Aucora thật vẫn SQLite, Perlora thật vẫn Supabase cũ; chưa có chuyển dữ liệu thật hoặc liên kết tài khoản thật.

Trạng thái: **đã nghiệm thu 5C trên local**. Bốn migration đã áp đúng checksum; 10 unit/guard/launcher tests, strict typecheck, ba build và kiểm thử DB/API/browser đạt. Trial đang chạy; hai fixture đã trở về active, sáu quyền app active, không còn job pending/running hoặc grant chia sẻ thử đang bật.

## Mô hình đã triển khai

PostgreSQL local quyết định quyền; biến môi trường 5B chỉ còn allowlist hai identity giả được phép vào bản thử. Không dùng email/tên hiển thị để tự nhận dữ liệu cũ.

| Thành phần | Quy tắc |
| --- | --- |
| `core.users` | UUID giữ bằng Auth UUID; active/suspended/pending_deletion. FK ngăn xóa Auth user khi identity core còn tồn tại |
| `core.user_app_access` | Trạng thái riêng từng app: active → deletion_requested → purging → deleted; có hạn khôi phục |
| `core.families`, `memberships`, `invites` | Một owner đang hoạt động; admin/member có giới hạn; mời bằng token hash một lần, hạn 2 ngày, đúng email đã xác minh |
| `core.workspaces` | Đúng một owner cá nhân hoặc một family; Home chọn scope đã được RLS cấp quyền trước khi mở file |
| `aucora.learners`, `learner_access` | Owner là canonical user; learner không cần Auth/email. Guardian được cập nhật, viewer chỉ xem, cấp quyền/thu hồi bởi owner |
| `core.source_instances`, `entity_links`, `claim_tickets` | Mapping theo bản cài + loại entity + ID cũ, snapshot hash và proof; ticket do operator duyệt, user xác minh mới nhận |
| `core.deletion_jobs`, `lifecycle_events`, `schema_migrations` | Job có thời hạn/trạng thái, audit không chứa mật khẩu, migration có checksum |

Không có quyền ghi trực tiếp từ client vào các bảng metadata/quyền. Client chỉ đọc các hàng được RLS cho phép và gọi các RPC được cấp rõ ràng. Bảng source/ticket/invite và migration ledger không mở đọc cho client; token và mật khẩu cũ không được trả qua Data API.

Mọi function có đặc quyền dùng `search_path=''`, tham chiếu schema đầy đủ, quyền execute giới hạn. Helper đọc dữ liệu với owner phục vụ policy để tránh vòng lặp RLS; không có RPC nhận user ID tùy ý rồi trả quyền của người khác. Các bảng mới đều bật RLS; grants không dựa vào mặc định `GRANT ALL`.

Quyền gia đình chỉ áp cho workspace chung. **Owner/admin gia đình không tự đọc ví hay hồ sơ học**. Tiến độ chỉ được chia sẻ bởi owner learner. Thu hồi membership/grant có hiệu lực ở yêu cầu kế tiếp; không cache quyền qua các request. Dữ liệu learner do một user sở hữu cũng bị chặn khi app Aucora hoặc identity của owner bị khóa/chờ xóa.

Guardian không buộc có learner riêng: nếu không có hồ sơ owned, server chọn trong tập learner đã được cấp quyền; không chọn từ toàn bộ SQLite.

## Nối với ba app thử

- Home giữ SQLite giả, tách file theo workspace UUID. `/api/*?workspaceId=...` và trang `/?workspaceId=...` đều chọn trong tập workspace server đã xác minh bằng JWT/RLS. Backup/restore chỉ thao tác file của scope được phép, không xóa workspace khác. File giả từ 5B được ánh xạ có xác nhận sang workspace; không mở file theo ID tùy ý từ client.
- Aucora giữ SQLite giả và các learner ID của 5B. Custom server kiểm quyền từ PostgreSQL trước mỗi API/media request, ký context theo identity/cookie/path/thời gian cho Next adapter. Viewer không ghi được, guardian chỉ ghi learner được cấp; mất dịch vụ quyền trả lỗi, không chuyển về guest. Audio/PDF riêng vẫn qua scope và giữ byte ranges.
- Perlora giữ schema `public` local. Thêm policy restrictive cho trạng thái app/identity và kiểm ownership của FK khi ghi transactions/budgets/recurring. Không đổi ID, công thức số dư hoặc cách thống kê transfer. RPC seed danh mục kiểm cả app access và đúng Auth UUID; không thể tự phục hồi tài chính đã bị khóa bằng đường seed.
- Thu hồi các quyền ngoài CRUD như TRUNCATE/TRIGGER/REFERENCES/MAINTAIN từ role client của bảng tài chính local. RPC/query nghiệp vụ được cấp theo chữ ký cần thiết. Không sửa grants/policy của project cloud.

Màn quản lý mới: **http://localhost:8080/auth/access**. Có tạo/nhận lời mời gia đình, mở workspace chung, thu hồi thành viên, cấp/thu hồi guardian/viewer, nhận ticket liên kết và quản lý vòng đời dữ liệu. Các giao diện nghiệp vụ hiện có giữ nguyên; không thêm dữ liệu thật vào màn này.

`packages/auth/ownership` chứa contract kiểm quyền dùng chung. `scripts/ownership-overlay.mjs` chỉ gắn adapter/màn quản lý vào workspace thử tại `.test-artifacts/phase5b/workspace`. Các file trong `apps/*` đang phục vụ người dùng không bị sửa.

## Chứng minh quyền dữ liệu cũ

Bootstrap chỉ ánh xạ hai fixture Alice/Bob đã xác minh ở 5B; giữ Auth UUID và learner ID. Không có “người đăng nhập đầu tiên nhận toàn bộ dữ liệu”.

Đối với nguồn legacy chưa được ánh xạ:

1. Operator đáng tin xác nhận bản cài/snapshot và Auth UUID đích; có manifest SHA256 riêng. Với Aucora phải chứng minh username/mật khẩu cũ bằng scrypt trên credential của snapshot đã được operator xác nhận.
2. `ownership:local:approve` chỉ nhận private request file dưới `.test-artifacts/phase5c/`, yêu cầu `operator_confirmed:true` và target là fixture. Hash manifest phải khớp nguồn đã đăng ký. Mật khẩu dùng để kiểm rồi bỏ, không ghi vào database/ticket/audit.
3. Ticket ngẫu nhiên 32 byte, database chỉ giữ SHA256, hạn 10 phút. User đã đăng nhập canonical Auth nhận ticket qua RPC; SQL kiểm đúng user, source snapshot hiện tại và scope thuộc owner.
4. Mapping duy nhất theo source/kind/legacy ID. Trùng ID khác chủ/snapshot/scope phải dừng; token sai user, hết hạn, đã dùng hoặc snapshot thay đổi bị từ chối. Không gộp theo email/username giống nhau. Perlora không được đổi Auth UUID qua luồng claim.

Đây là hash **manifest phê duyệt**, không thay checksum/raw JSON import Aucora. Claim chỉ tạo biên nhận mapping, chưa nhập tiến độ, thay mật khẩu legacy, tự chuyển dữ liệu hoặc tạo email cho learner. Bridge tài khoản/tiến độ thật thuộc các đợt migration sau; dữ liệu máy nhà vẫn chưa thu thập.

## Xóa app và xóa identity là hai thao tác khác nhau

| Thao tác | Hành vi |
| --- | --- |
| Yêu cầu xóa một app | Xác minh mật khẩu gần đây + nhập `DELETE HOME`, `DELETE PERLORA` hoặc `DELETE AUCORA`; khóa quyền app đó, tạo job sau 30 ngày; giữ Auth và app khác |
| Khôi phục app | Xác minh mật khẩu; chỉ khi còn hạn và job chưa chạy. Hủy job pending, mở lại quyền; Perlora clear soft-delete đúng profile đó |
| Purge app | Operator chạy worker khi trial đã dừng, job đúng app và đến hạn. Backup trước, khóa trạng thái purging để không thể hủy giữa lúc xóa. Chỉ xóa dữ liệu owned scope, không xóa Auth |
| Yêu cầu xóa Faedra | Thao tác riêng, xác minh mật khẩu + `DELETE FAEDRA`; identity pending_deletion khiến JWT còn hạn cũng không còn quyền dữ liệu ở cả ba app; có 30 ngày hủy yêu cầu |
| Hard-delete identity toàn hệ sinh thái | **Chưa bật trong 5C**. Cần chốt chuyển ownership gia đình, retention/Storage và runbook ở đợt sau; không tái sử dụng cron xóa Auth từ Perlora |

Recent-password được kiểm cả ở RPC qua `amr` thời gian tối đa 5 phút. API quản lý dùng SDK session tạm để xác minh mật khẩu và gọi RPC, không thay/xóa cookie SSO, không trả token mới, không dùng service role trong app. Confirmation NULL/sai bị chặn. RPC worker không cấp execute cho client.

Purge Home chỉ xóa file cá nhân thuộc user, không xóa workspace family chung. Purge Aucora chỉ xóa learner/progress do user sở hữu và thu hồi grant liên quan, giữ giáo trình/audio/PDF và learner của người khác. Purge Perlora xóa đúng finance rows của user. Biên nhận mapping vẫn được giữ để tránh claim lại nhầm dữ liệu đã xóa. Chạy lại job completed không xóa thêm.

Worker là một quy trình có checkpoint vì PostgreSQL và SQLite không có transaction chung. App bị khóa trước, trial phải dừng; backup DB/SQLite riêng, xóa file/rows rồi kết thúc job. Nếu gián đoạn, giữ trạng thái purging/running và chạy lại cùng job, không tự mở app bằng dữ liệu còn dở. Không có scheduler tự purge hoặc sửa thời hạn trên dữ liệu thật.

Perlora account-actions trong **bản thử** gọi vòng đời app và chuyển tới trang quản lý Faedra, không gọi xóa Auth hoặc logout cả hệ sinh thái khi chỉ yêu cầu xóa Perlora. Các actions ở source đang chạy không đổi.

## Migration và vận hành

```bash
pnpm auth:trial:stop
pnpm ownership:local:apply
pnpm auth:trial:build
pnpm auth:trial:up
pnpm ownership:local:check
```

Chỉ chạy `apply` trên stack có marker `faedra-local-5a:fixtures-only` và bản thử đã chuẩn bị. Nó áp các SQL versioned trong `infra/supabase/migrations` bằng transaction, kiểm checksum bản đã áp; chạy lại không đổi mapping hoặc reset trạng thái. REST local expose thêm `core`, `aucora`; gọi `pnpm db:local:up` để áp cấu hình REST nếu dựng trên máy mới. Chưa link/push lên Supabase cloud.

Sau 5C, dùng **`pnpm ownership:local:check`** thay `db:local:check` của baseline 5A. Check 5A sẽ từ chối khi thấy ownership ledger, tránh báo sai drift hoặc tự seed lại profile đã xóa. `db:local:up` vẫn khởi chạy an toàn mà không reset.

```bash
# Chỉ private request giả, không đưa mật khẩu lên command line/chat.
pnpm ownership:local:approve .test-artifacts/phase5c/approval.json
# Job app hợp lệ, đến hạn; trial phải dừng.
pnpm ownership:local:purge <job-uuid>
# Diễn tập phá hủy chỉ tạo một user giả tạm rồi dọn, trial phải dừng.
pnpm ownership:local:purge-test
pnpm db:local:restore-test
```

Không chạy lại `auth:trial:prepare` vào workspace đã có metadata/data 5C. Khi đổi nguồn fixture hoặc learner ID, apply từ chối source hash khác thay vì đoán mapping; phục hồi checkpoint tương ứng hoặc dựng bộ thử mới được kiểm soát. Không xóa `.env`/volume để chữa lỗi.

## Bằng chứng và giới hạn

Checkpoint trước thay đổi: `.test-artifacts/phase5c/before.dump`, `sqlite-before/`, `trial-env-before.json`. Bằng chứng mới ở `.test-artifacts/phase5c/`; restore dump/report vẫn ở `.test-artifacts/phase5a/restore-*`. Chỉ chứa dữ liệu giả, vẫn bỏ qua Git và bảo vệ credential/ticket bằng file riêng.

Các kiểm tra phải đạt: unit guard/ownership, strict TypeScript package, ba build; JWT thật → REST/RLS và app API; viewer/guardian/revoke; family admin không đọc finance/learning; chống đổi owner/role trực tiếp; claim sai password/user/hash/replay/expiry/conflict; delete/restore app/account với JWT cũ; retention, purge thật ba app và retry; transfer/số dư/totals giữ baseline; full restore 48 bảng và RLS; browser desktop/mobile, locale, đăng nhập/OTP/callback/logout như 5B.

Đã đạt toàn bộ ma trận trên. Browser cũng tạo family qua form React thật rồi dọn family thử; không lỗi JavaScript/HTTP, không request ngoài origin trial, không tràn ngang trên desktop/mobile. Đã xem ảnh của màn quản lý. `protected-after.json` xác nhận PID/start token/cwd/config của app thật và fingerprint Git gốc khớp trước đợt; Home 4173, Perlora 3456 `/vi/login`, Aucora 5173 đều trả 200. Không dùng connection production trong 5C.

Chưa chuyển engine Home/Aucora, chưa liên kết tài khoản thật, chưa nghiệm thu production/global hard-delete/multi-device session inventory. Không hứa rollback bằng restore toàn bộ Supabase khi có ghi thật; backup tại đây chỉ là fixture. Nếu chỉ cần quay lại 5B, dừng trial và phục hồi cả DB, SQLite, env/code checkpoint riêng cùng thời điểm; không áp schema cũ lên DB ownership đang có dữ liệu mới.

Tham chiếu quyền nền tảng: [Supabase RLS/grants](https://supabase.com/docs/guides/database/postgres/row-level-security), [custom schemas](https://supabase.com/docs/guides/api/using-custom-schemas). Namespace tự nó không cấp quyền; các grant và policy được kiểm độc lập.
