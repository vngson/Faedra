# Giai đoạn 5 — Phương án tài khoản, đăng nhập và database chung

Ngày thiết kế: 04/12/2026. Trạng thái hiện tại: **5A–5E và 5F local đã nghiệm thu trên bản thử; bản chính/dữ liệu thật và online chưa chuyển**.

Đợt 5A đã dựng môi trường Supabase local riêng và chốt baseline schema, chỉ dùng fixture. Xem [biên bản 5A và cách chạy](phase5a-local-baseline.md). [Đợt 5B đã nghiệm thu bản thử đăng nhập chung](phase5b-shared-auth-trial.md) trên cổng riêng bằng fixture; chưa bật SSO trên app thật. Tại thời điểm 5B chưa chuyển backend app; xem cập nhật 5C bên dưới.

Cập nhật: [5C đã nghiệm thu ownership, quyền, mapping và vòng đời xóa riêng app](phase5c-ownership-and-access.md) trên local. Chưa chuyển backend/dữ liệu thật; [5D đã nghiệm thu Home PostgreSQL trên bản thử local](phase5d-home-postgres.md); [5E đã nghiệm thu Lexora PostgreSQL trên bản thử local](phase5e-lexora-postgres.md); [5F local đã nghiệm thu](phase5f-local-acceptance.md), phần online/chuyển dữ liệu thật chưa triển khai.

Người dùng đã chốt: phát triển trên máy local trước, sau này chạy online để dùng nhiều thiết bị. Phương án dưới đây giữ giao diện, nghiệp vụ, dữ liệu và khả năng truy hồi dữ liệu cũ. Chỉ làm trong monorepo Faedra; không sửa source/Git Perlora hoặc Lexora gốc.

## 1. Hướng đề xuất

- Dùng **Supabase Auth và PostgreSQL** làm nền chung. Production tiếp tục dùng project Supabase hiện tại của Perlora để giữ nguyên Auth UUID, mật khẩu, khóa ngoại, RLS, RPC và dữ liệu tài chính.
- Phát triển tính năng mới bằng một bộ Supabase local riêng với dữ liệu giả. Không coi chạy giao diện localhost nhưng ghi vào Supabase thật là môi trường kiểm thử cô lập. Ba app đang dùng hiện tại giữ backend cũ cho đến từng đợt chuyển có nghiệm thu.
- Một tên miền HTTPS, ba ứng dụng Next.js độc lập: `/` cho Home, `/perlora` và `/lexora`. Một điểm đăng nhập chung `/auth/*` trong Home, tái sử dụng SDK Supabase; không cần thêm auth microservice hoặc tự viết OAuth server.
- Một PostgreSQL vật lý, phân chia schema và quyền theo nghiệp vụ. Giữ tài chính trong `public` như hiện nay; thêm `core`, `faedra`, `lexora`. Không dời bảng tài chính đồng thời với việc thêm tài khoản chung.
- Chuyển Home rồi Lexora từ SQLite sang PostgreSQL theo từng đợt. Không triển khai ghi đồng thời hai database. Mỗi miền dữ liệu chỉ có một nguồn nhận ghi chính.
- Không thêm ORM, Redis, hệ thống hàng đợi hoặc package UI chỉ để hoàn tất giai đoạn này. Chỉ trích package auth khi có ít nhất hai app dùng.

Supabase có môi trường local qua CLI và container; phiên bản PostgreSQL, extensions và cấu hình Auth phải khớp baseline thực tế, không lấy mặc định mới nhất rồi giả định tương thích. [Tài liệu local development](https://supabase.com/docs/guides/local-development).

```mermaid
flowchart TD
  Browser["Trình duyệt / điện thoại"] --> Entry["Một origin HTTPS • gateway"]
  Entry --> Home["Home / • Auth /auth/*"]
  Entry --> Perlora["Perlora /perlora"]
  Entry --> Lexora["Lexora /lexora"]
  Home --> Auth["Supabase Auth • một định danh"]
  Perlora --> Auth
  Lexora --> Auth
  Home --> DB["PostgreSQL • quyền theo người dùng"]
  Perlora --> DB
  Lexora --> DB
  DB --> Core["core • người dùng / quyền"]
  DB --> Finance["public • tài chính giữ nguyên"]
  DB --> Family["faedra • công việc / app links"]
  DB --> Learning["lexora • hồ sơ học / tiến độ / nội dung"]
```

Đây là kiến trúc đích, chưa phải cấu hình đang chạy. Giai đoạn đầu online có thể dùng một máy chủ chạy ba tiến trình/container Node và gateway, kết nối Supabase hiện có. Lexora có custom server nên phải chọn hosting hỗ trợ tiến trình Node; không mặc định đưa lên edge/serverless. Domain, nhà cung cấp hosting, dung lượng và chi phí sẽ chốt trước khi triển khai online.

## 2. Hiện trạng đã đối chiếu

| App | Định danh và dữ liệu hiện tại | Điều phải giữ |
| --- | --- | --- |
| Home | SQLite `meta`, `tasks`, `apps`; chưa có user/owner | ID, ngày, dữ liệu công việc và đường dẫn app; dữ liệu chung hiện tại phải có bước xác nhận chủ sở hữu |
| Perlora | Supabase Auth; `public.profiles`, `accounts`, `transactions`, `categories`, `budgets`, `recurring_transactions` | UUID Auth và record, mật khẩu, số tiền, soft delete, RLS, RPC, trigger, Storage và thao tác tài chính |
| Lexora | SQLite; tài khoản username/scrypt và session riêng; learner profile, attempts, SRS, bookmarks, diagnostics, packs, reference và raw imports | Phân biệt tài khoản với hồ sơ học; giữ ID, liên kết câu hỏi, ngày ôn, phiên bản/checksum và dữ liệu nhập gốc |

Kiểm kê chỉ đọc ngày 04/12: Home có 0 task, 2 app links; Lexora trên **máy công ty** có 1 profile, 0 tài khoản/lượt học, 17 packs, 125 lessons và 1.160 exercises. Đây không phải kết luận về dữ liệu máy nhà. Người dùng đã hoãn xử lý dữ liệu Lexora ở máy nhà; phải bổ sung một đợt nhập có xác minh khi có bản xuất đó.

Snapshot Perlora ở giai đoạn 4 có 3 Auth users, 15 tài khoản tài chính và 814 giao dịch; đã diễn tập phục hồi cô lập. Đây là số liệu snapshot, không phải khẳng định dữ liệu cloud hiện tại chưa thay đổi. Bản inventory không chứa record cá nhân ở `.test-artifacts/phase5-readonly-inventory.json`; biên bản và vị trí backup ở [giai đoạn 4](phase4-next-ecosystem.md).

Hai điểm cần xử lý trước migration:

1. Catalog backup Perlora không có `consent_records` và `data_export_requests` trong khi source có migration tạo chúng. Phải giải thích chênh lệch và lập baseline từ database thật; không chạy toàn bộ SQL trong source lên production để “đồng bộ”.
2. SQL soft-delete Perlora có hướng dẫn cron xóa `auth.users` sau thời gian chờ, cùng trigger dọn Storage khi xóa Auth user. Cần kiểm kê **job thực đang bật** và sửa phạm vi xóa trước khi dùng chung identity. Chưa xác nhận cron này đang chạy; không suy từ comment thành trạng thái vận hành.

## 3. Mô hình tài khoản và quyền

Các bảng dưới đây là thiết kế logic; chưa tạo SQL hay schema mới.

| Miền | Bảng/khái niệm đề xuất | Quy tắc |
| --- | --- | --- |
| Định danh | `core.users` | `id` bằng `auth.users.id`; không tạo một UUID người dùng thứ hai |
| Quyền app | `core.user_app_access` | Trạng thái/quyền từng app tách khỏi trạng thái toàn tài khoản |
| Gia đình | `core.families`, `memberships`, `invites` | Owner/admin/member và trạng thái; lời mời có token hash, hạn dùng, xác minh người nhận |
| Không gian Home | `core.workspaces` | Cá nhân hoặc gia đình, có ràng buộc đúng một loại chủ sở hữu |
| Home | `faedra.tasks`, `faedra.app_links` | Gắn workspace; khóa `(workspace_id, id)` giữ ID logic cũ, kể cả `perlora`, `lexora` |
| Hồ sơ học | `lexora.learners`, `learner_access` | Giữ profile ID cũ nếu không xung đột; một người có thể quản lý nhiều hồ sơ học, trẻ em không buộc có email/tài khoản |
| Tài chính | Các bảng `public` hiện tại | Giữ `user_id` và policy hiện hành; `public.accounts` là tài khoản tiền, không phải tài khoản đăng nhập |
| Đối chiếu migration | Source instance, migration run, entity mapping | Mapping theo app + bản cài nguồn + loại entity + ID cũ; có checksum, checkpoint và báo cáo lỗi |

`public.profiles` tiếp tục là thiết lập người dùng của Perlora; không dùng làm bảng hồ sơ học hay di chuyển nó chỉ để đặt tên đẹp. Core chỉ chứa định danh/quyền chung; thiết lập tiền tệ vẫn thuộc Perlora, tùy chọn học vẫn thuộc Lexora.

Quyền mặc định:

- Tài chính là riêng tư. Chủ gia đình hoặc phụ huynh không tự có quyền xem ví/giao dịch của thành viên.
- Tiến độ học chỉ cho learner/chủ quản lý được cấp quyền; chia sẻ với người giám hộ là thao tác rõ ràng và thu hồi được.
- Công việc Home thuộc workspace cá nhân hoặc gia đình được chọn. Avatar Bố/Mẹ/Bạn/Em hiện tại chỉ là giao diện, không phải bốn tài khoản thật.
- Mọi API đọc/ghi/backup/restore kiểm tra user + workspace/learner/app status ở server; kiểm tra giao diện không thay thế phân quyền database.
- Dùng JWT người dùng và RLS cho truy vấn nghiệp vụ. Không dùng service role để bỏ qua RLS trong đường đọc/ghi thường ngày. Chỉ mở schema/bảng cần thiết, cấp quyền tối thiểu; helper có đặc quyền phải có `search_path` cố định và quyền execute giới hạn.

Schema là cách tổ chức, không tự tạo ranh giới quyền. Cần cả grants và RLS, kể cả trường hợp truy vấn trực tiếp qua Data API. [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [custom schemas](https://supabase.com/docs/guides/api/using-custom-schemas).

## 4. Ánh xạ và liên kết tài khoản cũ

### Perlora

Giữ nguyên project production, Auth users, password hash và UUID. Người dùng đăng nhập như cũ; không yêu cầu reset hàng loạt. Khi đổi origin có thể cần đăng nhập lại một lần; không hứa cookie localhost chuyển được sang domain online.

Tạo core identity theo Auth UUID đã xác minh, không dò theo tên hiển thị. Không tự tạo/khôi phục profile Perlora đã soft-delete khi người dùng đăng nhập Home hoặc Lexora. Trước khi thêm user toàn hệ sinh thái, kiểm tra trigger/profile bootstrap thực tế và không tự tạo dữ liệu tài chính cho mọi learner.

### Lexora

Username Lexora không phải email; scrypt cũ không được giả định có thể nạp thẳng thành mật khẩu Supabase. Không dùng email giả cho hồ sơ trẻ em.

Luồng liên kết đề xuất: người dùng chứng minh quyền tài khoản Lexora cũ bằng mật khẩu cũ trên bản nguồn được xác thực, rồi đăng nhập/xác minh tài khoản Supabase đích; server ghi mapping và chuyển quyền đúng các learner đó. Nếu chưa có identity đích thì tạo qua luồng xác minh của Auth. Giữ username cũ làm alias đăng nhập khi cần, có quy tắc chống trùng và lỗi trả về không tiết lộ email.

Hai tài khoản có hai mật khẩu không thể được hứa sẽ dùng cả hai mật khẩu mãi sau khi hợp nhất. Chủ tài khoản chọn credential chung sau bước chứng minh cả hai phía. Bridge đăng nhập cũ chỉ tồn tại trong thời gian chuyển đã xác định; chưa xóa salt/hash nguồn trước nghiệm thu và checkpoint phục hồi. Lưu bản credential cũ trong backup riêng có kiểm soát truy cập, không trong Git/log/báo cáo.

### Dữ liệu chưa có chủ sở hữu

Home hiện không có user; Lexora có thể có profile không có account. Không cấp toàn bộ cho người đăng nhập đầu tiên, không coi “đến từ localhost” là bằng chứng sở hữu. Dùng thao tác claim có xác nhận chủ dữ liệu bởi người vận hành đáng tin cậy, kèm source snapshot và Auth identity đã xác minh; ghi biên nhận mapping riêng.

Không tự gộp theo email, username hay tên giống nhau. Khi nhập thêm dữ liệu máy nhà, ID trùng từ hai bản cài cần so provenance/checksum: cùng bản ghi thì nhận diện idempotent; khác nội dung thì dừng để quyết định hoặc cấp ID đích mới có mapping đầy đủ. Không ghi đè tiến độ. Nếu sau này bật OAuth provider mới, phải kiểm tra thêm hành vi identity linking của Supabase; mapping dữ liệu legacy vẫn cần chứng minh độc lập.

## 5. Đăng nhập chung, origin và session

Mục tiêu là dùng chung session Supabase cho ba app tin cậy trên một origin. Package dự kiến `packages/auth` chỉ chứa client server, kiểm identity, cookie options và contract lỗi/logout; UI đăng nhập đặt trong Home, adapter nghiệp vụ giữ ở từng app.

- Local thử nghiệm dùng gateway trên cổng riêng đã kiểm tra trống, ví dụ `localhost:8080`; không chiếm 4173/3456/5173 đang dùng. Dùng cookie/storage key riêng theo project và môi trường. Cookie không cách ly theo cổng, nên đổi cổng đơn thuần không tạo môi trường session độc lập. [RFC 6265, mục 8.5](https://httpwg.org/specs/rfc6265.html#section-8.5).
- Production dùng host-only cookie, `Secure`, `Path=/`, SameSite phù hợp luồng callback đã kiểm thử. Không mở cookie cho toàn bộ domain cha. Cùng origin đồng nghĩa ba app cùng ranh giới tin cậy; app con không đáng tin trong tương lai phải tách origin và có thiết kế federation riêng.
- Ưu tiên auth ở server và cookie HttpOnly nếu kiểm kê xác nhận không có browser SDK cần đọc token. Perlora có factory browser client nhưng chưa thấy caller trong source đã tìm; phải kiểm chứng runtime trước khi chốt. Supabase SSR có trường hợp browser tham gia refresh, nên không bật HttpOnly một cách máy móc. [Hướng dẫn SSR nâng cao](https://supabase.com/docs/guides/auth/server-side/advanced-guide).
- Tái sử dụng cơ chế refresh/chunked cookies của SDK, kiểm tra refresh đồng thời từ ba app. Xác minh user/claims ở server bằng phương thức phù hợp; không tin `getSession()` đọc cookie đơn thuần, không tin header user do client gửi. Giữ hoặc thay có kiểm chứng cơ chế header ký hiện có của Perlora.
- Callback dùng PKCE và allowlist `returnTo` nội bộ; chặn URL ngoài, `//host`, URL mã hóa lách kiểm tra. Rà lại callback `next` hiện tại của Perlora trước khi tái sử dụng. Không đưa token vào URL/log hoặc thêm token vault tự viết trong localStorage.
- Giữ OTP, quên/đổi mật khẩu, xác minh email, locale và giới hạn đăng nhập hiện có. Tách lỗi xác thực với mất mạng; không fallback sang quyền guest khi Auth lỗi. Không cache phản hồi cá nhân/Set-Cookie qua CDN dùng chung.
- Logout hiện tại, logout thiết bị khác và logout toàn hệ sinh thái phải có ngữ nghĩa rõ. JWT đã phát có thể còn hợp lệ đến hạn dù refresh session đã bị thu hồi; không hứa logout thu hồi access token ngay. Thao tác nhạy cảm cần xác minh trạng thái phiên/người dùng mới và chính sách thu hồi được kiểm thử. [Sessions](https://supabase.com/docs/guides/auth/sessions).
- Đăng nhập giới hạn theo peer thực tại gateway/auth entry. Không tin `X-Forwarded-For` tùy ý. Gateway không được khiến toàn bộ người dùng Lexora thành một IP localhost rồi phá giới hạn/thông tin audit.

Một gateway không tự sửa đường dẫn nội bộ: `basePath` Next được đóng vào build. Cần kiểm Link, fetch/form/Server Actions, redirects i18n, callback, `/_next`, HMR, font/image, audio/PDF ranges và deep links trên đúng Next 16.2.12 đang cài. Không nâng framework cùng đợt. [Next.js basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath).

Giữ route tương thích trong thời gian chuyển; không redirect mù POST/Server Actions từ cổng cũ sang origin mới. Home dùng resolver cho link builtin theo môi trường, giữ nguyên URL tùy chỉnh do người dùng nhập. Giữ Host/Origin và cross-site protection của Lexora qua gateway; healthcheck không được tạo session hoặc ghi dữ liệu.

## 6. Chuyển dữ liệu và hợp đồng tương thích

### Home → schema faedra

Giữ API/UI và JSON backup version 1, thêm ngữ cảnh workspace ở server. Dữ liệu cũ claim vào workspace được xác nhận. Restore hiện tại xóa/thay toàn bộ tasks/apps: bản multiuser phải giới hạn trong workspace được phép, chạy transaction và không xóa workspace khác. Task ID và builtin app ID được giữ trong phạm vi workspace.

### Lexora → schema lexora

Chuyển row-wise với manifest từng bảng và mapping ID. Không dùng `restoreProgress` làm migrator vật lý vì luồng đó sinh lại UUID profile/attempt/diagnostic. Bảo toàn accounts/profiles mapping, attempts, bookmarks, completion, review cards, diagnostics, packs/reference imports và metadata/migration history liên quan.

- `YYYY-MM-DD` giữ nguyên ngày học/ngày ôn, không đổi múi giờ hoặc tính lại SRS. Question/lesson ID là text, không ép thành UUID. Không chấm lại lịch sử bài làm.
- Giữ nguyên raw JSON nhập cũ và checksum gốc; không đổi sang JSONB rồi serialize để tính lại checksum. JSON cần truy vấn có thể có projection riêng nhưng không thay bản gốc.
- Giữ pack ID/version/checksum; khác checksum cùng phiên bản phải dừng hoặc cách ly, không âm thầm chọn bản mới. Kiểm cả liên kết ID nằm bên trong JSON.
- Adapter PostgreSQL phải giữ kiểu dữ liệu API/export, thứ tự có ý nghĩa, ngày trả về dạng chuỗi và boolean/0–1 theo hợp đồng hiện hành. Thay SQLite JSON1 và `fold_text` bằng truy vấn được kiểm tương đương với tiếng Việt/đ, Pinyin/ü/dấu thanh và CJK.
- Giữ assets, PDF/audio, license và provenance theo file/checksum. Triển khai online phải mang theo file hoặc chuyển object storage có manifest; không chỉ dump database rồi coi đủ dữ liệu.
- Giữ workflow CLI/import/content/audio/backup và chế độ local/LAN hiện có đến khi có thay thế đã nghiệm thu. Database online không tự cung cấp offline sync; offline-first là phạm vi riêng nếu cần sau này.

### Perlora giữ database hiện tại

Không copy ngược snapshot lên project production, không đổi engine hay schema tài chính. Giữ `numeric(18,2)`, transaction/RPC/trigger, idempotency, recurring và số dư hiện có; không dùng số thực hoặc tự tính lại để “sửa” lệch baseline. Đối chiếu tiền theo từng user/account/currency, không cộng nhiều tiền tệ thành một tổng.

Tách “xóa dữ liệu Perlora” khỏi “xóa tài khoản Faedra”. Trước khi mở identity chung, kiểm kê và thay cơ chế purge/cron/trigger đang có để xóa app không xóa `auth.users` và cascade dữ liệu app khác. Xóa toàn hệ sinh thái cần luồng xác nhận riêng, hạn chờ, khả năng khôi phục và chính sách file/backup rõ ràng; không kích hoạt trong lúc chuyển thử.

## 7. Backup, chuyển bản chính và rollback

Mỗi đợt tạo checkpoint mới; backup giai đoạn 4 chỉ là bằng chứng phục hồi cũ. Manifest ghi phiên bản code/schema, source instance, thời điểm, file SHA256, counts/IDs/hash theo bảng và đường dẫn backup riêng. Không ghi credential hoặc record cá nhân vào Git.

1. Tạo snapshot nhất quán và phục hồi vào đích cô lập. Với SQLite dùng backup API hoặc dừng toàn bộ writer đúng cách; không copy riêng file khi WAL đang ghi. Với Supabase lấy schema/data/roles phù hợp rồi kiểm tra phục hồi, không reset production.
2. Lưu riêng cấu hình Auth (redirect/Site URL, provider, SMTP/template, references tới secrets), job đang bật, Storage objects và tài sản ngoài DB. PostgreSQL dump không bao gồm đầy đủ cấu hình dịch vụ hoặc bytes của file Storage.
3. Tạo migrator có transaction/checkpoint và idempotency; chạy trên bản phục hồi. Fixture không gửi email thật, không chạy recurring hoặc jobs trùng với production.
4. Đối chiếu toàn bộ bảng/quan hệ và trường quan trọng; báo cáo riêng record lỗi, xung đột, record chưa claim. Không tự bỏ qua dữ liệu lỗi để đủ số lượng tổng.
5. Trước chuyển một app: đóng băng mọi writer của app đó, gồm CLI/import/job, lấy snapshot cuối và chuyển toàn bộ thay đổi. Chỉ dựa `created_at` sẽ bỏ sót sửa/xóa; ưu tiên nhập lại toàn bộ snapshot đã đóng băng vào staging rồi đối chiếu.
6. Chuyển cấu hình backend/auth của app theo checkpoint đã nghiệm thu, smoke trước khi mở ghi. Một bảng/miền không cùng lúc ghi ở SQLite và PostgreSQL. Không đổi backend app khác ngoài phạm vi đợt.
7. Sau mở ghi, theo dõi lỗi/quyền/đối chiếu; giữ nguồn cũ và backup ở chế độ không nhận ghi. Chỉ hết thời gian quan sát đã chốt mới dọn bridge hoặc credential cũ.

**Rollback trước khi có ghi mới:** chuyển về code/backend checkpoint và xác minh lại dữ liệu. **Rollback sau khi đã ghi PostgreSQL:** đóng băng ghi, xuất đầy đủ thay đổi gồm sửa/xóa hoặc xuất ngược toàn miền có scope, chạy adapter PostgreSQL → SQLite đã diễn tập, đối chiếu rồi mới trỏ lại. Không phục hồi snapshot SQLite cũ làm mất các ghi mới. Chưa có đường chuyển ngược đạt thì chưa cho mở ghi production.

Không restore toàn project Supabase để rollback riêng Home/Lexora vì có thể mất giao dịch Perlora mới. Thay đổi credential/liên kết Auth có checkpoint riêng; không khôi phục hàng loạt mật khẩu cũ lên tài khoản đang hoạt động. Sự cố phân quyền phải đóng quyền/ghi ngay, không fallback sang SQLite không có owner.

## 8. Các đợt triển khai và điều kiện hoàn thành

Đợt **5A đã hoàn tất trong phạm vi local/schema** theo [biên bản nghiệm thu](phase5a-local-baseline.md); **5B đã đạt trên bản thử cô lập** theo [biên bản auth trial](phase5b-shared-auth-trial.md); **5C đã đạt phân quyền/mapping và xóa riêng app trên fixture** theo [biên bản ownership](phase5c-ownership-and-access.md). [5D đã nghiệm thu bản thử Home PostgreSQL và rollback sau ghi](phase5d-home-postgres.md); [5E đã nghiệm thu Lexora PostgreSQL trên bản thử local](phase5e-lexora-postgres.md); [5F local đã nghiệm thu](phase5f-local-acceptance.md), phần online/chuyển dữ liệu thật chưa triển khai. Mỗi đợt có diff, báo cáo và checkpoint riêng; không gộp thành một lần chuyển cả ba app.

| Đợt | Việc làm / phạm vi file dự kiến | Điều kiện được chuyển tiếp |
| --- | --- | --- |
| 5A — Baseline và local | Cấu hình Supabase local ở root, fixture, scripts kiểm endpoint/môi trường; kiểm catalog drift, Auth triggers, cron, Storage và nguồn máy nhà còn thiếu | Restore cô lập đạt, fixture không có dữ liệu thật, nhầm production endpoint bị chặn; có manifest và baseline rõ |
| 5B — Thử đăng nhập chung | `packages/auth`, Home `/auth/*`, adapter auth Perlora/Lexora, gateway và cấu hình đường dẫn; chỉ chạy trên cổng thử | Ba app dùng một identity, refresh/logout/callback/OTP/reset và đường dẫn hoạt động; không đổi phiên hoặc process đang dùng |
| 5C — Ownership và quyền | Migrations `core`, bảng mapping, claim/link có chứng minh; RLS và test âm tính; tách app deletion khỏi global deletion | Hai user không đọc/ghi/restore lẫn nhau; family admin không đọc tiền; learner access thu hồi có hiệu lực; purge không xóa nhầm Auth |
| 5D — Chuyển Home | Adapter store PostgreSQL và backup v1 có workspace; migrator hai chiều; giữ UI | Đã đạt trên local: counts/IDs/ngày/link và CRUD/export/restore khớp; rollback sau ghi đạt. Chuyển bản chính Home chưa triển khai |
| 5E — Chuyển Lexora | Adapter store/auth/content và các CLI liên quan; migrator row-wise hai chiều | Đã đạt trên local: mapping, raw imports/checksum, SRS/content/media/backup/legacy import và rollback sau ghi khớp. Chuyển bản chính Lexora chưa triển khai |
| 5F — Nghiệm thu chung/online | Local đã đạt nghiệm thu chung, backup DB/file và runbook; chưa bật SSO trên bản chính | Local: rollback sau ghi, restore 73 bảng + file đạt. Online/chủ dữ liệu thật/nhiều thiết bị vật lý/domain/TLS/retention/RPO/RTO để sau theo quyết định chủ dự án |

5B là bản thử, không tự bật đăng nhập chung trên database SQLite chưa phân quyền. Home/Lexora chỉ nhận user chung khi 5C và kiểm thử scope của app đó đạt. Nếu đưa từng app vào trước, quyền truy cập chuyển tiếp phải được thiết kế và kiểm thử, không để một session chung mở mọi hồ sơ cũ.

Không ấn định số ngày trước khi xác minh phạm vi từng đợt. **5A–5E và phần local của 5F đã nghiệm thu**, bao gồm Home/Lexora PostgreSQL, rollback sau ghi và phục hồi backup DB/file. Chủ dự án chọn hoàn tất local trước vì chưa có đích hosting/domain/Supabase; online và dữ liệu thật để đợt riêng. Chuyển dữ liệu/bản chính vẫn cần đợt riêng. Người dùng không cần cung cấp thêm mật khẩu vào chat; secrets tiếp tục ở file riêng không commit.

## 9. Ma trận kiểm chứng bắt buộc khi triển khai

| Nhóm | Bằng chứng cần có |
| --- | --- |
| Auth | Login/OTP/reset/locale, PKCE/returnTo sai, cookie chunking, ba tab refresh đồng thời, hết hạn, logout current/others/all, đổi mật khẩu, user bị khóa/soft-delete; không lộ token |
| Ownership/RLS | User A/B, workspace cá nhân/gia đình, guardian/learner, thu hồi membership; chặn cả API và truy vấn trực tiếp; restore/import không ghi sang scope khác |
| Tài chính | Giữ UUID/hash/schema đang dùng, RPC/RLS/trigger, số dư theo currency, recurring chỉ một writer; xóa Perlora không xóa Home/Lexora |
| Học tập | ID/FK và JSON refs, attempts/completion/SRS không tính lại, ngày/Unicode/thứ tự/kiểu JSON, pack conflict, legacy import idempotent, máy nhà nhập sau không ghi đè |
| Giao diện/chức năng | CRUD Home; nghiệp vụ Perlora; toàn bộ flow học/tra cứu/audio/PDF/export Lexora; desktop/mobile/keyboard và deep links như baseline |
| Mạng/origin | Local/LAN hiện tại, gateway peer/Host/Origin/CSRF, callback và assets dưới basePath, dev JWT bị production từ chối, mất mạng không cấp quyền sai |
| Migration/rollback | Chạy lại không nhân đôi; ngắt giữa chừng phục hồi được; counts/IDs/hashes và đối chiếu nghiệp vụ; diễn tập rollback sau thêm/sửa/xóa ở đích |
| Vận hành | Log không có bí mật, backup cả DB/config/files, restore trên nơi mới; không gửi mail/chạy job thật từ fixture; giám sát và người chịu trách nhiệm chuyển bản |

Bộ giai đoạn 4 (Perlora 209 tests, Lexora 57 tests và 3 Next integration tests, launcher 3 tests, typecheck/lint/build) là baseline tham chiếu, không phải bằng chứng tính năng giai đoạn 5 đã đạt. Khi sửa code phải chạy lại phần liên quan và thêm kiểm thử thực cho Auth/RLS/migrator; không thay tất cả bằng mock.

## 10. Kết quả của lượt lập phương án này

Đã đối chiếu source/schema và counts SQLite bằng truy vấn chỉ đọc; dùng catalog/biên bản phục hồi giai đoạn 4 làm đầu vào và tra tài liệu chính thức về Auth, RLS, local development và basePath. Đã ghi hướng vận hành local → online theo trả lời của người dùng.

Ở lượt lập phương án ban đầu, chưa tạo database/local stack, package, migration hoặc gateway và chưa chạy thử SSO. Sau đó 5A đã dựng stack riêng bằng fixture và đọc lại catalog cloud, như biên bản liên kết ở đầu tài liệu; không chuyển backend hoặc dữ liệu thật của app. Triển khai và nghiệm thu tài khoản/database chung vẫn còn phía trước.
