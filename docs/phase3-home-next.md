# Giai đoạn 3 — Home Next.js

Home đã chuyển ngày 04/12/2026 tại `/home/sonvn/Documents/Source/Faedra`. Chỉ chuyển `apps/home`; không thay source, Git, schema hoặc dữ liệu Perlora/Aucora.

## Thay đổi

- Home dùng Next.js 16.2.12, React 19.2.4, TypeScript 5.9.3 strict; cùng phiên bản framework của Perlora. Không thêm UI framework hoặc ORM.
- JSX và React state thay HTML/DOM scripting: điều hướng hash, task CRUD/filter/search/undo, lịch, liên kết app, thông báo, dialog, tìm kiếm Ctrl+K, backup/import. CSS, font, hình và bố cục gốc giữ nguyên byte. `/index.html` chuyển hướng về `/` để giữ đường dẫn cũ.
- `lib/store.ts` giữ nguyên SQLite schema, transaction, ID/ngày và JSON v1. Route Handler Node runtime giữ các endpoint/status/validation và giới hạn 2 MB. Không migrate engine, seed lại hoặc đưa SQLite lên cloud.
- Proxy kiểm Host/Origin/cross-site, dùng CSP nonce cho script React/Next và no-sniff/no-referrer. Production không cho script inline không nonce hoặc eval. Inline style thuộc tính chỉ phục vụ giá trị CSS do React tạo; development cho eval/WebSocket để framework reload.
- `FAEDRA_DATABASE_PATH` dành cho kiểm thử bằng SQLite riêng; mặc định vẫn `apps/home/runtime/faedra.sqlite`, dựa trên cwd Home của pnpm/launcher.
- Root build gọi Home rồi Perlora; không chạy root build khi Perlora dev đang dùng `.next`. Chỉ build Home trong giai đoạn này. Launcher chạy Next cho Home; một app dừng không kéo theo các app khác. Legacy server/UI/store MJS đã bỏ sau cutover, có trong archive rollback.

## Bằng chứng

Checkpoint riêng, không đưa dữ liệu vào Git:
`/home/sonvn/Documents/Backups/Faedra/phase3-20261204T035222Z`.

Có source trước chuyển đổi, package/lock/config, PID/start token trước chuyển; SQLite trước, ngay lúc cutover và sau chuyển; bản phục hồi riêng, JSON snapshot, log và `verification.json`. SQLite chính vẫn ở nguyên vị trí; không chép DB thử ngược vào DB chính.

- Production build Home sạch, gồm TypeScript check; tests Home và launcher: 6/6 đạt. Test launcher dùng app giả xác minh Home thoát không dừng sibling và SIGTERM vẫn dừng child do launcher sở hữu.
- HTTP production tại cổng thử 14173 và cổng chính 4173: state/backup, malformed JSON, content type, body limit, unknown/private files, Host/Origin/cross-site, CSP nonce và static assets đạt. CRUD/restore thành công, restore lỗi và duplicate ID không thay dữ liệu được kiểm bằng test route/store.
- Trình duyệt: tạo/sửa/hoàn thành/xóa/hoàn tác task; tìm task và điều hướng không dấu; thêm/gỡ app có xác nhận; tải backup và nhập JSON có backup trước khi nhập; tải lại còn dữ liệu. Đã xem desktop và viewport di động, không tràn ngang. Console không có lỗi/cảnh báo.
- Dữ liệu chính không ghi thử: trước/sau vẫn 0 task, 2 app; so toàn bộ schema/meta/record và integrity check của các SQLite backup/phục hồi. Store TypeScript và store cũ cùng đọc được bản SQLite đã phục hồi, snapshot giống nhau.
- CSS và assets byte-identical. Lockfile importer Perlora/Aucora không đổi. PID/start token Perlora 3328182 và Aucora 3328160 không đổi; Aucora HTTP 200, Perlora root HTTP 307. Trang đăng nhập Perlora từng timeout/408 sau sự cố launcher; đã phục hồi bằng restart riêng được người dùng duyệt, HTTP 200 và trình duyệt hiển thị form đăng nhập. Không chạy lại bộ test nghiệp vụ đầy đủ hoặc ghi thử vào hai app này.

## Tiến trình hiện tại và sự cố launcher

Faedra production: `http://localhost:4173`, Next PID 3356389; launcher PID 3356378, lệnh `node scripts/ecosystem.mjs --home-production`. Log ở `logs/monorepo-runtime.log` trong checkpoint giai đoạn 3.

Launcher giai đoạn 2 có callback dừng toàn bộ khi Home thoát. Trong lúc chuẩn bị tách callback qua Node inspector loopback, dynamic import không được inspector hỗ trợ; một callback đóng inspector gây launcher cũ thoát. Các child không bị signal và tiếp tục phục vụ với nguyên PID. Sau khi xác nhận cả ba app còn chạy, đã dừng riêng Home cũ, backup SQLite, rồi chạy launcher mới: chỉ sở hữu Home, bỏ qua cổng Perlora/Aucora đang dùng; Perlora sau đó được restart riêng như ghi nhận dưới đây. Inspector 9229 và cổng thử 14173 đã đóng.

Kiểm tra tiếp cho thấy trang đăng nhập Perlora timeout dù PID/cổng vẫn còn. CPU profile cho thấy Next xử lý source map nhiều; luồng log của child vẫn trỏ socket của launcher đã thoát. Đây là nguyên nhân nghi ngờ, chưa xác nhận. Phương án sửa runtime stdout/stderr bị tự động xét duyệt từ chối vì có thể ảnh hưởng Perlora; không thực hiện phương án đó. Người dùng đã duyệt restart riêng Perlora. Đã dừng CLI/server Perlora cũ, khởi động CLI PID 3359827/server PID 3359871 ở cổng 3456, log `logs/perlora-runtime.log`. HTTP theo redirect tới `/en/login` trả 200 và trình duyệt hiển thị form đăng nhập. Không thay source/Git hoặc ghi dữ liệu Supabase. Home/Aucora giữ nguyên PID trong lần restart này. Đây là ngoại lệ so với mục tiêu ban đầu giữ nguyên tiến trình Perlora.

Metadata hiện hành: `.test-artifacts/active-ecosystem.json`, gồm PID/start token và `managed_apps`/`existing_unmanaged_apps`. Dừng launcher hiện tại chỉ dừng Home; Perlora/Aucora vẫn chạy. Không dùng PID trong tài liệu mà không đối chiếu metadata và `/proc` vì PID có thể được tái sử dụng. Các log/checkpoint giai đoạn trước không phải metadata tiến trình hiện hành.

## Chạy và rollback

```bash
pnpm dev:home
pnpm --filter faedra-home build
pnpm start
pnpm typecheck:home
pnpm test:home
```

Dừng Home hiện tại trước khi chạy lại cùng cổng. Chỉ build Home khi server Home production đã dừng hoặc dùng checkout/build riêng, tránh thay `.next` của tiến trình đang phục vụ. `pnpm dev:all` vẫn giữ app đã chiếm cổng và chỉ quản lý các child nó tạo. Không khởi động hai Home cùng ghi SQLite chính.

Rollback chỉ Home, không dừng Perlora/Aucora:

1. Xác minh metadata/PID/cwd rồi dừng launcher đang quản lý Home; lưu backup SQLite mới nhất bằng SQLite backup API. Không dùng file `.sqlite` rời khi còn WAL và writer.
2. Giải nén `home-source-before.tar.gz` vào thư mục phục hồi riêng, không ghi đè workspace/Git. Archive có `server.mjs`, `lib/store.mjs`, `public/` trực tiếp ở thư mục giải nén.
3. Đặt SQLite mới nhất đã backup vào `runtime/faedra.sqlite` của bản phục hồi. Schema tương thích đã được kiểm bằng store cũ. Không quay về bản cũ làm mất các ghi mới sau cutover.
4. Chạy `PORT=4173 node server.mjs` từ thư mục giải nén, vẫn bind loopback. So `/api/state` với snapshot mới nhất, kiểm UI và cập nhật metadata tiến trình. Chưa đổi schema nên không cần reverse migration.

Giới hạn giữ nguyên: local-only, chưa có tài khoản/SSO; các tiện ích chưa triển khai vẫn là placeholder. Dữ liệu Aucora trên máy nhà và nghiệp vụ cloud Perlora nằm ngoài giai đoạn này.
