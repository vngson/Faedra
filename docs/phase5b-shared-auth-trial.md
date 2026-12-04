# Đợt 5B — Bản thử đăng nhập chung

Cập nhật: [5C đã bổ sung ownership/RLS và vòng đời dữ liệu riêng app](phase5c-ownership-and-access.md) trên cùng bản thử. Mapping tạm 5B đã được thay bằng PostgreSQL local; `auth:trial:check` vẫn dùng để hồi quy SSO, còn kiểm quyền dùng `ownership:local:check`.

Ngày triển khai: 04/12/2026. Trạng thái: **đã nghiệm thu bản thử local bằng dữ liệu giả**. Không chuyển tài khoản/dữ liệu thật, không đổi backend hoặc source của các app hiện đang phục vụ người dùng.

## Cấu trúc bản thử

| Địa chỉ | Nội dung |
| --- | --- |
| `http://localhost:8080/auth/login` | Form đăng nhập chung trong Home |
| `http://localhost:8080/` | Home, SQLite giả riêng cho từng identity |
| `http://localhost:8080/perlora/vi/dashboard` | Perlora tiếng Việt, Supabase local với RLS hiện có |
| `http://localhost:8080/perlora/en/dashboard` | Perlora tiếng Anh |
| `http://localhost:8080/lexora` | Lexora, SQLite giả với mapping hai learner |
| `http://localhost:8080/auth/forgot` | Khôi phục mật khẩu bằng thư/OTP local |

Dùng đúng hostname **localhost**, không đổi sang IP cho gateway: guard kiểm origin chính xác. Home/Perlora/Lexora thử chạy production riêng trên 14173/13456/15173, bind loopback; gateway tại 8080. Các backend từ chối truy cập nghiệp vụ trực tiếp thiếu bằng chứng gateway. Ba cổng đang dùng 4173/3456/5173 giữ nguyên.

Hai người dùng thử là `fixture-alice@faedra.test`, `fixture-bob@faedra.test`. Mật khẩu xem tại biến `LOCAL_FIXTURE_PASSWORD` trong `infra/supabase/.env` trên máy này; không đưa vào chat/Git. Form Lexora cũ trong bản thử cũng nhận alias `alice`/`bob`. Chưa có liên kết bất kỳ tài khoản thật nào.

`scripts/auth-trial-prepare.mjs` tạo workspace riêng tại `.test-artifacts/phase5b/workspace`, bỏ qua `.env*`, `.git`, node_modules, `.next`, runtime, backups và database. Chỉ sao chép code/tài sản giáo trình, tạo SQLite mới, import content packs như workflow cũ, rồi tạo hai learner giả. Không lấy dữ liệu từ SQLite đang dùng. Perlora chỉ nhận URL/API key Supabase local; trial process không có service-role key, SMTP hoặc credential cloud.

Các thay đổi thử cho app được lưu dưới dạng recipe/overlay trong `scripts/auth-trial-prepare.mjs`, `infra/auth-trial/`; không áp chúng vào `apps/*` đang chạy. Các CSS, logo/font và assets cũ được tái sử dụng; chỉ đổi prefix đường dẫn cần thiết. Form auth mới dùng CSS/tài sản Home, giữ UI nghiệp vụ của ba app. Next `basePath` đóng vào từng build, không dựa vào sửa chuỗi HTML ở gateway.

Perlora trong bản thử compile Paraglide với `urlPatterns` có `/perlora/vi` và `/perlora/en`, cùng `cookieName` riêng. Chỉ sửa URL trong output generated là chưa đủ vì compiler có nhánh tối ưu cho URL root; recipe dùng options của compiler và chạy lại script patch shared state hiện có ngay trên bản sao. Không sửa file generated của Perlora đang chạy.

## Vận hành và tái tạo

```bash
pnpm db:local:up
pnpm db:local:check
pnpm auth:trial:prepare
pnpm auth:trial:build
pnpm auth:trial:up
pnpm auth:trial:status
pnpm auth:trial:check
pnpm auth:trial:stop
```

`prepare` chỉ dùng cho workspace chưa được chuẩn bị; không ghi đè một bản thử đã có `prepared.json`. Muốn dựng lại, dừng thử, giữ workspace cũ ở checkpoint riêng rồi mới prepare. `build` phải chạy khi bản thử đã dừng; build tuần tự, một worker/app, Node heap tối đa 1.536 MiB. Không chạy lệnh build trong `apps/*` thật để thử auth.

Dependencies bản thử cài với lockfile frozen và ignore-scripts, ưu tiên offline. Khi cache thiếu metadata để pnpm xét chính sách, fallback lấy metadata registry bằng frozen lockfile; không tắt policy, không nâng phiên bản. Root lock chỉ thêm importer cho `packages/auth`, không đổi resolution/snapshot/dependency importer của ba app hiện hành. Không chạy install vào node_modules đang dùng. Các symlink validation của package mới trong máy này chỉ phục vụ kiểm tra package, không đổi dependencies app thật.

`up` kiểm bốn cổng còn trống, không tự giết tiến trình chiếm cổng. Metadata PID/start token/cwd lưu riêng tại `.test-artifacts/phase5b/processes.json`; `stop` đối chiếu cả ba trước khi chỉ gửi SIGTERM tới bốn tiến trình thử. Giữ data và Supabase local; không dùng metadata `active-ecosystem.json` để dừng bản thật. Dừng bản thử là rollback của 5B, không có chuyển ngược dữ liệu thật.

## Hợp đồng auth dùng chung

Package `packages/auth` dùng phiên bản SDK đã có: `@supabase/ssr` 0.12.4, `@supabase/supabase-js` 2.111.0. Package này hiện **chỉ cho bản thử**: từ chối bật khi flag/origin/Auth URL/issuer/key hết hạn hoặc mapping không đúng hai fixture. Chưa phải auth package production.

- Một session cookie namespace `faedra-5b-auth`, host-only, `Path=/`, HttpOnly, SameSite=Lax. Local HTTP chưa dùng Secure; production HTTPS bắt buộc xem lại flag đó. SDK tự chia/gộp cookie chunks và refresh; không tự viết token vault.
- Dùng SDK phía server. `getUser()` xác minh với Auth local, không tin `user` đọc từ cookie. Cookie không cách ly theo cổng: gateway chỉ forward cookie namespace trial và `FAEDRA_5B_LOCALE`, không forward hoặc xóa `sb-*`, `lexora-session` hay `PARAGLIDE_LOCALE` cũ.
- Gateway giữ Host/origin chuẩn, ghi đè các header identity/peer do client gửi, không chấp nhận cross-site hoặc POST thiếu/sai Origin. Một secret local riêng chứng minh hop gateway → backend. Server Lexora xác minh Auth rồi ký identity theo cookie/path/thời gian cho adapter; header giả hoặc chữ ký cũ không thay thế xác minh Auth.
- Giới hạn đăng nhập tại gateway và handler local, lấy peer từ socket tin cậy; không lấy IP từ X-Forwarded-For do client tự khai. Supabase local cũng có giới hạn riêng.
- Trang trả session/cookie và proxy response đặt no-store; không cache RSC hoặc phản hồi cá nhân. `returnTo` chỉ tới các path nội bộ được cho phép; callback lỗi dùng thông báo chung, không đưa code/token vào log hoặc URL đích.
- Native form đăng nhập cần Origin hợp lệ. Trang form trung tâm dùng Referrer-Policy `same-origin` để browser không serialize Origin thành `null`; callback và phản hồi khác dùng `no-referrer`. Không nới guard để chấp nhận `Origin: null`.
- Khôi phục qua PKCE email link hoặc OTP recovery 8 số, thư chỉ vào Mailpit. Reset mật khẩu yêu cầu proof recovery có chữ ký, gắn user và hạn 10 phút; chỉ có session đăng nhập thường chưa đủ để dùng endpoint reset. Template recovery được gắn riêng trong Supabase local.
- Logout xóa session cookie chung và gọi Supabase signOut. Access JWT đã phát có thể còn hiệu lực đến hạn; không tuyên bố thu hồi JWT lập tức trên mọi thiết bị. Kiểm trạng thái phiên nhạy cảm và ngữ nghĩa thiết bị/global là phần phải hoàn thiện trước production.

[Supabase SSR](https://supabase.com/docs/guides/auth/server-side/advanced-guide) mô tả cookie chunks/PKCE/refresh; [Next basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath) yêu cầu prefix từ build. Bản thử kiểm trên Next 16.2.12 đã cài, không nâng framework.

## Phạm vi dữ liệu và quyền thử

Perlora dùng RLS tài chính local nguyên baseline 5A. Home dùng **mỗi fixture một file SQLite mới**. Lexora dùng một SQLite giả với hai learner, ánh xạ Auth UUID → learner ID được khai báo rõ; guard scope và đường backup/restore giữ giới hạn hiện hành. Không gộp tên/email tự động, không cấp dữ liệu cho người đăng nhập đầu tiên.

Các mapping/file riêng chỉ để thử auth trước 5C. Chưa tạo `core.users`, families/memberships, workspace hoặc claim workflow; chưa có migrator tài khoản cũ. Chưa đưa Home/Lexora thật vào SSO. Không dùng recipe này như đường triển khai production hoặc nhập dữ liệu thật vào thư mục trial.

5B chưa mở Storage API, Realtime, OAuth mới, signup thật hoặc offline sync. Form/signup/settings cũ không đồng nghĩa mọi luồng đã có quyền/migration chung; việc xóa tài khoản toàn hệ sinh thái, trạng thái app, session inventory và account linking vẫn phải qua 5C/5F.

## Bằng chứng nghiệm thu

Bằng chứng riêng, không commit credential/data: `.test-artifacts/phase5b/`.

Kết quả cuối: ba production build/TypeScript đạt; package auth strict typecheck đạt; 8 guard/local/launcher tests đạt; HTTP integration và browser desktop/mobile đều đạt. Browser xác nhận font Segoe UI/Lexend/Be Vietnam Pro, không tràn ngang, không HTTP lỗi/JavaScript exception và không request ra ngoài gateway local. Đã xem ảnh đối chiếu trực tiếp. Đăng nhập bằng form Home, logout Lexora và đăng nhập bằng Server Action Perlora thực đều hoạt động; điều hướng client Next và locale en/vi không còn hydration mismatch.

| Kiểm tra | Báo cáo/bằng chứng |
| --- | --- |
| Bản dựng từ recipe sạch | install.log, build-home/perlora/lexora.log và build.json; không ignore TypeScript errors |
| Guard/callback/config/header/cookie | tests/auth-trial.test.mjs; test local 5A và launcher test hiện có |
| Đăng nhập một lần nhận cùng Auth UUID ở cả ba app | check.json, endpoints `/auth/me`, `/perlora/api/trial-session`, `/lexora/api/auth/me` |
| Quyền fixture | Hai user không đọc/ghi Home của nhau; Perlora chỉ trả ví đúng user; Lexora chỉ đúng learner, chặn cross-profile/restore |
| Refresh/cookies | Ba request song song với expiry cũ; không tin cached cookie user; session lớn chia chunks, HttpOnly và logout dọn đủ chunks |
| Recovery/callback | Email thật trong Mailpit, PKCE đúng browser, sai browser/OTP sai/replay bị chặn; đổi mật khẩu rồi trả credential fixture về baseline |
| Trình duyệt | browser.json; ảnh desktop/mobile ba app; giữ font/branding, link/media/locale và các form Server Actions thực |
| App thật/source gốc | protected-before/after.json; PID/start token/cwd và hash file app/Git gốc, health cổng cũ |

Check HTTP cố định origin local, không nhận URL Supabase từ người chạy. Recovery tests chỉ tác động Alice giả và dọn bằng Admin API local; không dùng service role trong code app. Bộ này không thay thế regression toàn bộ nghiệp vụ hay nghiệm thu phân quyền production.

Health check ban đầu đi qua root Perlora dev bị timeout lúc route lạnh đang compile. Không sửa cache/restart/PID: trang `/vi/login` sau đó trả 200, Home/Lexora trả 200 và mọi fingerprint được bảo vệ vẫn khớp. Không tuyên bố bộ regression ứng dụng thật đã chạy; không kiểm HMR vì bản thử dùng production build. Chưa nghiệm thu signup mới, account deletion hay session nhiều thiết bị production.

Sau khi 5B đạt, bước tiếp theo là 5C: ownership/RLS/mapping và phân biệt xóa app với xóa identity. Chưa đổi bản chính hoặc nhập dữ liệu máy nhà ở đợt này.
