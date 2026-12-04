# Faedra

Không gian gia đình chạy local: quản lý việc cần làm, mở Perlora/Lexora và thêm các ứng dụng con. Giao diện lấy trực tiếp từ `feadra-v5.html`: giữ nguyên hai khối CSS gốc, font serif/Segoe UI, sidebar son, hình nhận diện rồng–tiên, họa tiết trống đồng và thứ tự các khối nội dung. Hình nhúng được tách thành WebP local, giữ nguyên byte. `apps/home/public/enhancements.css` chỉ bổ sung giao diện thao tác, không thay hệ thiết kế gốc. Tiêu đề dùng Times New Roman thay Georgia để có đủ glyph tiếng Việt trên Windows, tránh tách dấu do fallback.

## Cấu trúc và chạy

Faedra là pnpm workspace. Cả ba app dùng Next.js/React/TypeScript, giữ API và dữ liệu riêng:

```text
apps/home/       Next.js + React + TypeScript + SQLite
apps/perlora/    Next.js + React + TypeScript + Supabase
apps/lexora/     Next.js + React + TypeScript + SQLite
scripts/        launcher chung
docs/           kế hoạch và biên bản chuyển đổi
```

Hướng tiếp theo: phát triển local trước, triển khai online nhiều thiết bị về sau. Xem [phương án tài khoản, đăng nhập và database chung — giai đoạn 5](docs/phase5-identity-and-data-plan.md). Bản chính ở các cổng cũ vẫn dùng tài khoản/backend hiện tại; bản local chung bên dưới đã có SSO và PostgreSQL.

Đã có [Supabase local riêng và baseline schema — đợt 5A](docs/phase5a-local-baseline.md): `pnpm db:local:up`, `pnpm db:local:check`, `pnpm db:local:restore-test`, `pnpm db:local:stop`. Chỉ dùng dữ liệu giả, chưa kết nối ba app hiện tại vào stack này.

[Bản thử đăng nhập chung — đợt 5B](docs/phase5b-shared-auth-trial.md) chạy tại **http://localhost:8080/auth/login** với ba bản sao riêng và hai tài khoản giả. Xem `pnpm auth:trial:status`; dừng riêng bằng `pnpm auth:trial:stop`. Ba app tại cổng cũ giữ backend và đăng nhập hiện tại.

[Ownership và quyền — đợt 5C](docs/phase5c-ownership-and-access.md) đã chạy trên bản thử tại **http://localhost:8080/auth/access**. Dùng `pnpm ownership:local:check` để kiểm quyền hiện hành. Xóa dữ liệu app và yêu cầu xóa tài khoản Faedra là hai luồng riêng; chưa bật hard-delete identity hoặc chuyển dữ liệu thật.

[Home PostgreSQL — đợt 5D](docs/phase5d-home-postgres.md) đã nghiệm thu trên bản thử local; rollback sau ghi giữ dữ liệu mới. Dùng `pnpm home:trial:status`, `pnpm home:trial:check`; bản chính vẫn SQLite.

[Lexora PostgreSQL — đợt 5E](docs/phase5e-lexora-postgres.md) đã nghiệm thu trên bản thử local: nội dung, SRS, chẩn đoán, import và rollback sau ghi khớp SQLite. Dùng `pnpm lexora:trial:status` hoặc `pnpm lexora:trial:check`; Lexora bản chính vẫn SQLite.

[5F — Nghiệm thu và backup local](docs/phase5f-local-acceptance.md) đã đạt: kiểm tra chung ba app, rollback sau ghi và phục hồi database/file. Dùng `pnpm ecosystem:local:health`, `pnpm ecosystem:local:backup` hoặc `pnpm ecosystem:local:acceptance`. Chưa triển khai online hoặc chuyển dữ liệu thật.

Vận hành bản local chung đã chuẩn bị: `pnpm local:up`, `pnpm local:status`, `pnpm local:down`. Xem [vòng đời phát triển local sau 5F](docs/local-development-lifecycle.md); giữ `.test-artifacts` vì còn chứa workspace/dữ liệu trial, không xem toàn bộ là cache.

Cần **Node >=24.22.0** và **pnpm 12.16.1** (đã ghim trong `package.json`). Cài từ thư mục gốc:

```bash
pnpm install --frozen-lockfile
```

Perlora dùng `apps/perlora/.env`. Trên máy hiện tại đã copy file cấu hình local, không đưa secrets vào Git. Với checkout mới, copy `apps/perlora/.env.example` thành `.env` rồi điền cấu hình Supabase. Không chạy seed/reset hoặc áp migration lên database đang dùng chỉ để khởi chạy workspace.

```bash
pnpm dev:all       # Chạy cả ba ứng dụng
pnpm dev:home      # Chỉ Faedra; pnpm dev cũng chạy Faedra
pnpm --filter faedra-home build
pnpm start         # Faedra production, cần build Home trước
pnpm dev:perlora   # Chỉ Perlora
pnpm dev:lexora    # Chỉ Lexora, giới hạn localhost
```

| Ứng dụng | Địa chỉ mặc định | Mã nguồn |
| --- | --- | --- |
| Faedra | http://localhost:4173 | apps/home |
| Perlora | http://localhost:3456 | apps/perlora |
| Lexora | http://localhost:5173 | apps/lexora |

Máy hiện tại chạy Faedra production tại 4173, Perlora dev tại 3456 và Lexora Next.js production tại 5173. PID/start token, cwd, log và quyền quản lý nằm trong `.test-artifacts/active-ecosystem.json`. Launcher hiện tại chỉ quản lý Faedra; Perlora/Lexora được chạy riêng và cần dừng riêng khi khởi động lại. Luôn xác minh PID/cwd/start token trước khi gửi signal. Không chạy từ source gốc. Xem [biên bản giai đoạn 4, backup và rollback](docs/phase4-next-ecosystem.md).

`pnpm dev:all` sinh Paraglide trước khi chạy `scripts/ecosystem.mjs`. Launcher dùng `ecosystem.json` với đường dẫn nội bộ workspace, không chạy từ hai source cũ. Nếu cổng đã được dùng, launcher giữ tiến trình hiện có và in thông báo để bạn kiểm tra đúng app. Ctrl+C dừng các tiến trình do launcher tạo. Một app thoát không kéo theo các app còn lại. Thêm `--home-production` khi chạy launcher trực tiếp để dùng bản build Home; các app khác vẫn theo `ecosystem.json`. Muốn chạy trực tiếp bằng `node scripts/ecosystem.mjs`, hãy chạy `pnpm --filter perlora paraglide:compile` trước khi dùng source mới.

Để thử bản workspace song song trên Linux, dùng `FAEDRA_PORT=14173 PERLORA_PORT=13456 LEXORA_PORT=15173 pnpm dev:all`. Chỉ cổng server thay đổi; URL trong danh mục ứng dụng vẫn giữ nguyên để không sửa dữ liệu đang dùng. Các biến này áp dụng cho launcher chung; `PORT` cũ vẫn dùng được cho Faedra.

Có thể chạy từng app bằng `pnpm --filter faedra-home <script>`, `pnpm --filter perlora <script>` hoặc `pnpm --filter lexora <script>`; pnpm đặt đúng thư mục làm việc cho các script import/backup/content/audio hiện có. Lexora vẫn có chế độ LAN riêng: `pnpm --filter lexora lan`. Launcher chung và `dev:lexora` dùng `--local` như trước.

Với công cụ Node/Python không có tên trong `package.json`, dùng `exec`, ví dụ `pnpm --filter lexora exec node scripts/backup.mjs backup runtime/lexora.sqlite backups/lexora-new.sqlite` (đích mới, không ghi đè).

Chỉ có một `pnpm-lock.yaml` ở root; không chạy `npm install` hoặc tạo lockfile riêng trong app. Dependencies không trỏ về thư mục nguồn Perlora/Lexora bên ngoài workspace.

## Sử dụng

- **Tổng quan:** khối nhận diện và gia đình, hai ứng dụng, công việc và lịch theo đúng bố cục mẫu. Thanh tiến độ tính từ dữ liệu thật; không tự thêm công việc mẫu vào database.
- **Việc cần làm:** thêm/sửa tiêu đề, hạn và ghi chú; hoàn thành, tìm kiếm, lọc; xóa có hoàn tác trong 15 giây. Việc quá hạn có nhãn rõ.
- **Ứng dụng:** thêm/sửa/gỡ liên kết HTTP/HTTPS. App mở trong tab mới, giữ đăng nhập và dữ liệu riêng. Gỡ liên kết không gỡ phần mềm hoặc xóa dữ liệu app đó.
- **Lịch gia đình:** hiển thị hạn làm của công việc, chọn ngày/tháng để xem việc sắp tới. Nút thêm lịch tạo một công việc có hạn; chưa có bộ lưu sự kiện lịch độc lập.
- **Cài đặt:** xuất JSON, nhập có xác nhận thay thế; trước khi nhập trình duyệt tải bản sao dữ liệu hiện tại. Hãy giữ tệp tải xuống. Tệp nhập tối đa 2 MB, phiên bản 1; server kiểm tra toàn bộ trước khi thay thế bằng transaction.
- **Tìm kiếm:** Ctrl+K tìm các mục điều hướng và ứng dụng. Thông báo hiển thị công việc đến hạn, không dùng thông báo giả trong mẫu.
- **Thành viên và tiện ích khác:** giữ vị trí, biểu tượng và phong cách gốc. Bố/Mẹ/Bạn/Em và lời nhắn gia đình là minh họa có ghi nhãn; sức khỏe, bếp, nhà cửa và các tiện ích chưa triển khai sẽ hiện trạng thái sắp bổ sung.

Không có dữ liệu gia đình giả. Hai liên kết Perlora/Lexora được tạo khi database khởi tạo lần đầu; xóa chúng sẽ không tự tạo lại.

## Thêm ứng dụng con

1. Khởi động app mới ở cổng riêng.
2. Vào **Ứng dụng → Thêm ứng dụng**, nhập tên, mô tả và URL. Không cần sửa giao diện Faedra.
3. Muốn chạy cùng `dev:all`, thêm mục vào `ecosystem.json` với `id`, `name`, `directory`, `port`, `command` (mảng chương trình và đối số, không phải chuỗi shell). Tệp này do người phát triển chỉnh; không có API cho trang web thực thi lệnh tùy ý.

Danh mục hiển thị lưu trong SQLite, còn `ecosystem.json` chỉ điều khiển khởi chạy. Khi đổi cổng, cập nhật cả lệnh chạy và URL trong Faedra.

## Dữ liệu và ranh giới hiện tại

`apps/home/runtime/faedra.sqlite` chứa việc và danh mục app; SQLite WAL có thể tạo thêm `.sqlite-wal`/`.sqlite-shm`. Lexora dùng `apps/lexora/runtime/lexora.sqlite`; Perlora tiếp tục dùng Supabase hiện tại. Không đưa runtime vào Git. Vào **Cài đặt → Tải bản sao lưu** khi server đang chạy; nếu chép database thủ công, dừng Faedra trước. Sao lưu Faedra không bao gồm dữ liệu Perlora/Lexora.

Faedra lắng nghe `127.0.0.1`, chỉ nhận Host localhost/127.0.0.1 và chặn yêu cầu khác origin. Chưa có đăng nhập, phân quyền hoặc đồng bộ trực tiếp giữa các tab: tải lại hoặc quay về tab để cập nhật. Mọi trình duyệt truy cập server local dùng chung dữ liệu Faedra. Không mở cổng ra Internet/LAN khi chưa có xác thực.

## Sau bản local

Giữ các app độc lập. Trước khi deploy: chọn môi trường hỗ trợ Node/SQLite bền vững hoặc thay adapter lưu trữ; thêm tài khoản, gia đình và phân quyền; cấu hình HTTPS và URL app thật. Khi cần tổng hợp tiến độ học/thu chi, thêm API riêng có quyền truy cập rõ ràng; không đọc trực tiếp database của các app con. Chưa triển khai SSO, nhúng iframe, dashboard tài chính hoặc đồng bộ học tập.

## Kiểm tra

```bash
pnpm test          # Toàn bộ test của ba app; Perlora tự sinh Paraglide trước test
pnpm test:home
pnpm test:perlora
pnpm test:lexora
pnpm lint          # ESLint Perlora
pnpm typecheck     # TypeScript của cả ba app
pnpm test:lexora:next # Regression qua Next production; cần build Lexora trước
pnpm build         # Production build lần lượt Home, Perlora, Lexora
```

Kiểm tra SQLite lưu qua lần mở lại, phục hồi nguyên tử, validation ngày/URL, CRUD HTTP, sao lưu, chặn origin/host, giới hạn request và không lộ tệp nội bộ.

Hai test ở root kiểm tra launcher từ chối cổng không hợp lệ và giữ nguyên tiến trình đang dùng cổng. Alias assets tạm ở root đã được bỏ sau khi dừng Faedra cũ; app hiện tại đọc trực tiếp `apps/home/public`.

## Dữ liệu khi đổi checkout hoặc máy

Source Git không chứa SQLite, `.env`, cache hoặc bản backup. Trên máy hiện tại, SQLite đã được snapshot bằng SQLite backup API rồi phục hồi vào từng app; dữ liệu nguồn cũ được giữ nguyên. Thư mục `runtime/` cũ ở root chỉ còn là bản nguồn trước khi gom, app mới không đọc nó.

Với checkout mới, phục hồi SQLite vào `apps/home/runtime/` và `apps/lexora/runtime/` từ backup đã kiểm chứng trước khi sử dụng dữ liệu thật. Khởi động khi chưa có database sẽ khởi tạo dữ liệu mới theo hành vi vốn có của app; không tự tìm hay nhập dữ liệu từ repo nguồn cũ. Backup tiến độ JSON Lexora không thay full SQLite backup khi cần giữ cả tài khoản, nội dung và dictionary.

Hostname/cổng sử dụng đã được giữ nguyên khi chuyển bản chính thức; không để hai bản SQLite độc lập cùng nhận ghi rồi xem chúng là đồng bộ. Chỉ dùng runtime trong `apps/` cho dữ liệu đang hoạt động; thư mục nguồn cũ là bản tham chiếu, không tự cập nhật theo monorepo. Chưa thay Supabase, gộp tài khoản hoặc tự chuyển dữ liệu máy nhà. Xem [baseline](docs/phase0-baseline.md), [biên bản chuyển bản sử dụng](docs/phase2-cutover.md) và [kế hoạch](docs/technology-migration.md).

Không build vào `.next` của Home/Lexora production đang phục vụ: dừng app đó hoặc dùng bản copy kiểm chứng riêng. Lexora production local: `pnpm --filter lexora build`, rồi `pnpm --filter lexora start:local`. Phải dùng entrypoint `server.ts` qua scripts; `next start` trực tiếp không cung cấp kiểm tra peer/LAN của Lexora.
