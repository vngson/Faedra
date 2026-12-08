# Faedra

Không gian gia đình chạy local: quản lý việc cần làm, mở Perlora/Lexora và thêm các ứng dụng con. Giao diện lấy trực tiếp từ `feadra-v5.html`: giữ nguyên hai khối CSS gốc, font serif/Segoe UI, sidebar son, hình nhận diện rồng–tiên, họa tiết trống đồng và thứ tự các khối nội dung. Hình nhúng được tách thành WebP local, giữ nguyên byte. `apps/home/public/enhancements.css` chỉ bổ sung giao diện thao tác, không thay hệ thiết kế gốc. Tiêu đề dùng Times New Roman thay Georgia để có đủ glyph tiếng Việt trên Windows, tránh tách dấu do fallback.

## Faedra tích hợp — một đăng nhập, một địa chỉ LAN

Các lệnh `family:*` chạy Home, Perlora, Lexora và Nodora trong cùng một origin: `/`, `/perlora`, `/lexora` và `/nodora`. Các app con mở cùng tab, có điều hướng về Faedra và giữ giao diện nghiệp vụ riêng; không dùng iframe. Các tiến trình app phía sau chỉ nghe loopback, gateway Faedra phục vụ tại **http://localhost:4173** và địa chỉ LAN được in khi khởi động.

Chế độ này dùng **tài khoản Supabase/Perlora hiện tại** làm đăng nhập chung. Chỉ tài khoản chủ được người vận hành chọn rõ ràng có quyền vào; không tự nhận người đăng nhập đầu tiên làm chủ, không tự gộp tài khoản theo email/tên. Đây là bản dùng cá nhân trước, chưa có luồng mời thêm thành viên.

### Cài đặt và chọn chủ sở hữu

Cần Node >=24.22.0, pnpm 12.16.1 và cấu hình Supabase hiện có trong `apps/perlora/.env`. Không nhập mật khẩu vào command line hoặc Git:

```sh
pnpm install --frozen-lockfile
pnpm family:configure --owner-email <email-Perlora-cua-ban>
```

`configure` chỉ đọc danh sách tài khoản hiện tại để chọn đúng UUID, không tạo user, đổi mật khẩu hoặc sửa dữ liệu Supabase. Nó lưu UUID chủ và khóa gateway trong `.test-artifacts/integration/config.json`, được ignore khỏi Git. Chạy lại cùng chủ giữ khóa; khác chủ sẽ bị từ chối để tránh chuyển quyền dữ liệu âm thầm.

Với checkout mới, giữ nguyên SQLite đã có trong `apps/home/runtime/faedra.sqlite` và `apps/lexora/runtime/lexora.sqlite`. Lệnh family từ chối database bị thiếu/rỗng; phục hồi từ bản sao đã kiểm chứng trước khi dùng dữ liệu thật, không chạy seed/reset để thay cho khôi phục. Helper sao lưu dùng SQLite backup API, không chép riêng file đang WAL:

```sh
node scripts/integration-backup.mjs sqlite
```

Checkpoint nằm trong `.test-artifacts/integration/checkpoints/<thoi-diem>`, có SQLite, manifest số dòng/SHA256 từng bảng và bản cấu hình riêng tư. Không commit, chia sẻ công khai hoặc xóa `.test-artifacts` như cache.

### Build và chạy

Dừng bản đang chiếm cổng 4173 cùng các process nội bộ 14173/13456/15173/16173 trước khi đổi chế độ; launcher từ chối cổng bận thay vì tự kill tiến trình khác.

```sh
pnpm family:build
pnpm family:start
```

Build tích hợp dùng `.next-faedra`, tách khỏi `.next` của bản standalone. Khi phát triển có thể dùng `pnpm family:dev` thay `family:start`; không chạy hai lệnh cùng lúc. `pnpm family:status` kiểm tra các cổng. **Ctrl+C tại terminal khởi chạy** dừng gateway và đúng bốn tiến trình app mà launcher đó tạo.

Mở **http://localhost:4173/auth/login** trên máy chủ. Thiết bị khác cùng mạng mở **http://<IP-LAN-may-chu>:4173**; xem dòng `LAN:` trong terminal. IP có thể đổi theo mạng, không dùng `localhost` trên điện thoại để chỉ máy tính. Máy chủ cần bật và server cần đang chạy.

Trên Windows, nếu firewall chưa cho thiết bị khác truy cập, chạy PowerShell Administrator tại root:

```powershell
pnpm family:firewall
# Nếu dùng Ethernet hoặc binary Node khác:
powershell -NoProfile -File scripts/enable-family-lan.ps1 -InterfaceAlias 'Ethernet' -NodePath 'C:\duong-dan\node.exe'
```

Rule chỉ cho Node/cổng Faedra trên interface đã chọn từ `LocalSubnet`, không tắt firewall hoặc mở cổng router ra Internet. HTTP LAN hiện chưa mã hóa đường truyền; chỉ dùng mạng gia đình tin cậy. Không cấu hình port forwarding/public tunnel cho bản này.

### Liên kết Lexora một lần

Sau khi đăng nhập Faedra, lần đầu vào `/lexora` sẽ yêu cầu **tên đăng nhập và mật khẩu Lexora cũ** tại `/auth/link-lexora`. Nhập thông tin trực tiếp trên trang; xác minh thành công sẽ ánh xạ UUID chủ sang đúng hồ sơ/tiến độ đã có. Không lưu mật khẩu rõ, không đổi salt/hash cũ hoặc tạo lại lịch sử học. Mapping riêng nằm trong `apps/lexora/runtime/faedra-links.sqlite`; helper checkpoint ở trên sao lưu thêm file này khi đã tồn tại và cấu hình tích hợp. Hồ sơ đã liên kết không tự đổi sang hồ sơ khác khi nhập một username mới.

Những lần sau, session chung dùng cho cả bốn app. Đăng xuất Faedra xóa phiên của trình duyệt hiện tại trên cả bốn đường dẫn; đăng nhập trên từng thiết bị LAN tạo phiên riêng, không sao chép cookie qua thiết bị.

### Dữ liệu, phụ thuộc mạng và quay lại bản cũ

- Home và Lexora tiếp tục dùng SQLite hiện tại trong `apps/`; dữ liệu tài chính tiếp tục nằm trong Supabase hiện có. Chế độ này không chuyển dữ liệu thật sang PostgreSQL local, không phụ thuộc Docker/WSL và không dùng tài khoản fixture của bản thử 8080.
- **Web chạy local không đồng nghĩa hoàn toàn offline:** đăng nhập chung và nghiệp vụ tài chính vẫn cần máy chủ kết nối tới Supabase qua Internet. Mất Auth không được tự hạ xuống quyền guest.
- Link builtin Perlora/Lexora được phân giải thành đường dẫn nội bộ khi tích hợp; URL tùy chỉnh vẫn được giữ. Không đổi URL trong database chỉ để chuyển chế độ.
- Để quay lại standalone: dừng `family:*` bằng Ctrl+C, sau đó chạy `pnpm dev:all`. Không restore snapshot cũ lên database đang có ghi mới. Các app dùng lại dữ liệu hiện tại; Lexora standalone vẫn đăng nhập bằng tài khoản cũ.
- Bản thử PostgreSQL/SSO bằng fixture tại 8080 vẫn có runbook và lifecycle riêng ở phần bên dưới; không dùng các lệnh `auth:trial:*`, `local:up` hoặc reset trial để vận hành bản family này.

## Cấu trúc và chạy

Faedra là pnpm workspace. Cả bốn app dùng Next.js/React/TypeScript, giữ API và dữ liệu riêng:

```text
apps/home/       Next.js + React + TypeScript + SQLite
apps/perlora/    Next.js + React + TypeScript + Supabase
apps/lexora/     Next.js + React + TypeScript + SQLite
apps/nodora/     Next.js + React + TypeScript + SQLite
scripts/        launcher chung
docs/           kế hoạch và biên bản chuyển đổi
```

Phát triển local trước, triển khai online nhiều thiết bị về sau. Phần `family:*` ở trên là chế độ tích hợp dùng dữ liệu hiện tại. Các lệnh standalone bên dưới giữ backend/tài khoản riêng khi không bật chế độ tích hợp. Xem [phương án tài khoản/database và lịch sử bản thử giai đoạn 5](docs/phase5-identity-and-data-plan.md).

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
pnpm dev:all       # Chạy cả bốn ứng dụng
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
| Nodora | http://localhost:6173 | apps/nodora |

Các cổng trong bảng dành cho chế độ standalone. Bản tích hợp dùng `pnpm family:start` và các cổng nội bộ như đầu trang; không dùng metadata tiến trình cũ để dừng bản family. Thông tin vận hành và backup của giai đoạn standalone được lưu tại [biên bản giai đoạn 4](docs/phase4-next-ecosystem.md).

`pnpm dev:all` sinh Paraglide trước khi chạy `scripts/ecosystem.mjs`. Launcher dùng `ecosystem.json` với đường dẫn nội bộ workspace, không chạy từ hai source cũ. Nếu cổng đã được dùng, launcher giữ tiến trình hiện có và in thông báo để bạn kiểm tra đúng app. Ctrl+C dừng các tiến trình do launcher tạo. Một app thoát không kéo theo các app còn lại. Thêm `--home-production` khi chạy launcher trực tiếp để dùng bản build Home; các app khác vẫn theo `ecosystem.json`. Muốn chạy trực tiếp bằng `node scripts/ecosystem.mjs`, hãy chạy `pnpm --filter perlora paraglide:compile` trước khi dùng source mới.

Để thử bản workspace song song trên Linux, dùng `FAEDRA_PORT=14173 PERLORA_PORT=13456 LEXORA_PORT=15173 pnpm dev:all`. Chỉ cổng server thay đổi; URL trong danh mục ứng dụng vẫn giữ nguyên để không sửa dữ liệu đang dùng. Các biến này áp dụng cho launcher chung; `PORT` cũ vẫn dùng được cho Faedra.

Có thể chạy từng app bằng `pnpm --filter faedra-home <script>`, `pnpm --filter perlora <script>` hoặc `pnpm --filter lexora <script>`; pnpm đặt đúng thư mục làm việc cho các script import/backup/content/audio hiện có. Lexora vẫn có chế độ LAN riêng: `pnpm --filter lexora lan`. Launcher chung và `dev:lexora` dùng `--local` như trước.

Với công cụ Node/Python không có tên trong `package.json`, dùng `exec`, ví dụ `pnpm --filter lexora exec node scripts/backup.mjs backup runtime/lexora.sqlite backups/lexora-new.sqlite` (đích mới, không ghi đè).

Chỉ có một `pnpm-lock.yaml` ở root; không chạy `npm install` hoặc tạo lockfile riêng trong app. Dependencies không trỏ về thư mục nguồn Perlora/Lexora bên ngoài workspace.

## Sử dụng

- **Tổng quan:** khối nhận diện và gia đình, hai ứng dụng, công việc và lịch theo đúng bố cục mẫu. Thanh tiến độ tính từ dữ liệu thật; không tự thêm công việc mẫu vào database.
- **Việc cần làm:** thêm/sửa tiêu đề, hạn và ghi chú; hoàn thành, tìm kiếm, lọc; xóa có hoàn tác trong 15 giây. Việc quá hạn có nhãn rõ.
- **Ứng dụng:** thêm/sửa/gỡ liên kết HTTP/HTTPS. Trong chế độ family, Perlora/Lexora builtin mở bên trong Faedra cùng tab và dùng session chung. Link tùy chỉnh vẫn giữ đích người dùng chọn; gỡ liên kết không gỡ phần mềm hoặc xóa dữ liệu app đó.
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

Ở chế độ standalone, Faedra lắng nghe `127.0.0.1`, chỉ nhận Host localhost/127.0.0.1 và chặn yêu cầu khác origin; không có đăng nhập chung. Chế độ family thêm xác thực chủ, session chung và gateway LAN như phần hướng dẫn đầu trang. Chưa có đồng bộ trực tiếp giữa các tab: tải lại hoặc quay về tab để cập nhật. Không mở bản standalone ra LAN/Internet khi chưa có xác thực.

## Sau bản local

Giữ các app độc lập trong workspace. Trước khi deploy: chọn môi trường hỗ trợ Node/SQLite bền vững hoặc thay adapter lưu trữ; mở rộng mô hình tài khoản, gia đình và phân quyền; cấu hình HTTPS và URL app thật. Khi cần tổng hợp tiến độ học/thu chi, thêm API riêng có quyền truy cập rõ ràng; không đọc trực tiếp database của các app con. Đăng nhập chung hiện giới hạn một chủ trong chế độ family; chưa có dashboard tài chính hoặc đồng bộ học tập.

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

Các test ở root kiểm tra lifecycle, gateway LAN, đăng nhập/refresh/đăng xuất chung, quyền hồ sơ và khôi phục dữ liệu. App Home đọc assets trực tiếp từ `apps/home/public`.

## Dữ liệu khi đổi checkout hoặc máy

Source Git không chứa SQLite, `.env`, cache hoặc bản backup. Trên máy hiện tại, SQLite đã được snapshot bằng SQLite backup API rồi phục hồi vào từng app; dữ liệu nguồn cũ được giữ nguyên. Thư mục `runtime/` cũ ở root chỉ còn là bản nguồn trước khi gom, app mới không đọc nó.

Với checkout mới, phục hồi SQLite vào `apps/home/runtime/` và `apps/lexora/runtime/` từ backup đã kiểm chứng trước khi sử dụng dữ liệu thật. Khởi động khi chưa có database sẽ khởi tạo dữ liệu mới theo hành vi vốn có của app; không tự tìm hay nhập dữ liệu từ repo nguồn cũ. Backup tiến độ JSON Lexora không thay full SQLite backup khi cần giữ cả tài khoản, nội dung và dictionary.

Hostname/cổng sử dụng đã được giữ nguyên khi chuyển bản chính thức; không để hai bản SQLite độc lập cùng nhận ghi rồi xem chúng là đồng bộ. Chỉ dùng runtime trong `apps/` cho dữ liệu đang hoạt động; thư mục nguồn cũ là bản tham chiếu, không tự cập nhật theo monorepo. Chưa thay Supabase, gộp tài khoản hoặc tự chuyển dữ liệu máy nhà. Xem [baseline](docs/phase0-baseline.md), [biên bản chuyển bản sử dụng](docs/phase2-cutover.md) và [kế hoạch](docs/technology-migration.md).

Không build vào `.next` của Home/Lexora production đang phục vụ: dừng app đó hoặc dùng bản copy kiểm chứng riêng. Lexora production local: `pnpm --filter lexora build`, rồi `pnpm --filter lexora start:local`. Phải dùng entrypoint `server.ts` qua scripts; `next start` trực tiếp không cung cấp kiểm tra peer/LAN của Lexora.

## URL và nhận diện trình duyệt

Các app dùng chung danh mục route, tên tab và favicon. Xem [quy ước và cách tích hợp app mới](docs/browser-identity.md).

## Nodora — công việc và dự án

App mới theo thiết kế Nodora, truy cập `/nodora` trong chế độ `family:*` hoặc `pnpm dev:nodora` tại cổng 6173. Dùng đăng nhập chung Faedra, theme chung, lưu SQLite riêng và checkpoint chung. Hỗ trợ danh sách, bảng kéo thả, lịch, dự án, tìm kiếm và hoàn tác xóa. Dữ liệu công việc Home hiện có giữ riêng, không tự chuyển hay gộp vào Nodora. Xem [hướng dẫn Nodora](apps/nodora/README.md).
