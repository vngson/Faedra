# Giai đoạn 4 — Perlora và Aucora

Hoàn tất ngày 04/12/2026 trong `/home/sonvn/Documents/Source/Faedra`. Không sửa source hoặc Git gốc Perlora/Aucora. Không tạo commit/nhánh hoặc thay remote.

## Kết quả

Ba app cùng Node >=24.22.0, pnpm 12.16.1, Next.js 16.2.12, React 19.2.4, TypeScript 5.9.3. API, database và tài khoản vẫn độc lập; chưa thực hiện SSO/gộp PostgreSQL.

- Home giữ production tại 4173 và nguyên PID trong giai đoạn này.
- Perlora giữ 3456, Supabase hiện có, Paraglide/auth callback và nghiệp vụ tài chính. Chuẩn hóa engines/types/TypeScript và thêm typecheck; sửa kiểu của một mock test, không đổi hành vi. Lexend/Geist Mono dùng 9 WOFF2 nguyên byte từ font app đang chạy, kèm OFL và manifest hash. CSS giữ font face, unicode-range và fallback metrics; Next đóng gói thành `/_next/static/media`, không thay proxy. Tailwind chỉ quét `src` của app. Production build không tải Google font.
- Aucora production tại 5173 dùng React/JSX: đăng nhập, hồ sơ/tùy chọn, home/lộ trình/bài giảng, phiên học và các dạng đáp án, hỗ trợ nghe, SRS, sổ tay, thư viện/từ điển, tài nguyên, thống kê, backup/restore và legacy import. Không dùng iframe, `innerHTML` hoặc HTML nguyên khối cho app đang chạy. React combobox giữ native form values, keyboard/focus, typeahead, vị trí menu và giao diện cũ.
- Store/auth/content/chấm bài/SRS/LAN/media và HTTP core chuyển sang `.ts`. Giữ schema, ID, ngày, salt/hash tài khoản, token hash/session, giới hạn đăng nhập, SameSite/HttpOnly, JSON v1, raw legacy imports/receipts, import idempotent và công thức SRS. Các pack hiện có vẫn import idempotent lúc startup; không seed tài khoản/reset tiến độ.
- Route Handlers thực chạy trên Next Node runtime. `server.ts` kiểm peer thực, Host/Origin/cross-site trước Next, ghi đè header peer do client gửi. Đây là lý do không dùng `next start` trực tiếp cho Aucora. LAN giữ luật IP/host động của bản cũ. Có whitelist tài sản, WAV/font và PDF/MP3 byte ranges; file database/content nội bộ không phục vụ công khai. Metadata tracing loại SQLite runtime khỏi build.
- `server.mjs` chuyển tiếp CLI sang Next và giữ adapter `createApp` cho tests/công cụ offline; adapter dùng cùng HTTP core. HTML/JS cũ còn cho exporter mockup, không phải UI active và không được Next phục vụ qua `/app.js`. Các pipeline Python/audio/content và dữ liệu câu cũ vẫn giữ.

## Kiểm chứng

| Phạm vi | Kết quả |
| --- | --- |
| Perlora | 209 tests đạt trên copy độc lập bằng dependencies đúng lockfile; typecheck, ESLint và production build đạt; HTTP login 200, trình duyệt hiển thị form tiếng Việt và font Lexend đã load |
| Font Perlora | Cả 9 font qua `/_next/static/media` HTTP 200, SHA256 đúng font trước chuyển; không thay proxy i18n/auth |
| Aucora | 57 tests hiện có đạt với TS store/content/SRS/auth và cùng HTTP core; TypeScript và production build đạt |
| Next thật | 3 integration tests với tiến trình production/SQLite giả riêng: lesson/session, grading idempotent, SRS, bookmarks, diagnostic đủ 10 câu, legacy import không nhân đôi, backup/restore, quyền hồ sơ, cookies/logout/rate-limit, body/private files, media ranges và LAN/cross-site |
| Giáo trình | Audit chỉ đọc: 125 bài (97 mới), 1.160 câu (928 mới), 7.038 grading checks, không có lỗi audit |
| Giao diện Aucora | Đổi ngôn ngữ và lưu, bài giảng/Pinyin, MCQ/typed, feedback, sổ tay, tìm/xóa từ khóa, tra từ, ôn SRS, phát audio local (readyState 4/currentTime tăng), tốc độ/lặp/lời thoại, xuất/nhập tiến độ giữ hồ sơ cũ, login/logout bằng tài khoản giả; desktop/mobile không tràn ngang, console không có lỗi |
| Launcher | 3 tests đạt; một app thoát không làm dừng app khác; root scripts cập nhật Next cho Aucora |
| Assets | 653 CSS/content/assets Aucora so với archive trước chuyển: nguyên byte, không tải/sinh lại nội dung |
| SQLite | Backup lúc dừng writer cũ; mọi bảng/schema/hash trước/sau và bản phục hồi riêng khớp. Store JS gốc lấy từ archive và TS store mới đọc bản phục hồi ra cùng JSON progress |
| Supabase | Snapshot mới nhất lúc sao lưu: 47 bảng/1.239 record, 814 giao dịch/15 tài khoản tài chính/3 Auth users với password hash. Phục hồi PostgreSQL cô lập network-none; mọi bảng/hash, 28 policies, 37 functions, 17 triggers, roles/settings khớp; RLS ba identity không đọc dữ liệu người khác; ID/số dư/thu chi từng user/currency khớp |

Người dùng tiếp tục dùng Perlora trong lúc làm: snapshot đầu có 813 giao dịch, snapshot cuối có 814. Đây là hai thời điểm backup khác nhau; không chép dữ liệu cũ ngược lên Supabase. Một chênh lệch số dư vốn có được giữ nguyên, không tự sửa ngoài scope.

## Checkpoint và vận hành

Checkpoint riêng (không đưa vào Git):
`/home/sonvn/Documents/Backups/Faedra/phase4-20261204T041536Z`.

Có archive code/tài sản/cấu hình trước chuyển, SQLite trước và ngay lúc cutover, bản phục hồi riêng, hai snapshot Supabase đầy đủ, catalog/role/hash/RLS/financial reports, ảnh và log. `aucora-process.json` chỉ tới checkpoint SQLite mới nhất. `perlora/latest-postgres-attempt.txt` chỉ tới snapshot cloud cuối; bản đầu vẫn được giữ. SQLite chính vẫn `apps/aucora/runtime/aucora.sqlite`; không dùng DB thử cho bản chính.

PID/start token/cwd/command/log/quyền quản lý hiện hành ở `.test-artifacts/active-ecosystem.json`. Launcher hiện tại chỉ sở hữu Home; Perlora/Aucora là tiến trình riêng. Xác minh metadata với `/proc` trước khi gửi signal; không dùng PID trong báo cáo cũ mà không đối chiếu. Chỉ bind localhost trên ba cổng đang dùng. Root `pnpm dev:all` bỏ qua cổng đang bận và chỉ dừng app nó tạo.

```bash
pnpm install --frozen-lockfile
pnpm dev:aucora                  # Next dev local
pnpm --filter aucora build       # Dừng production Aucora trước nếu dùng cùng .next
pnpm --filter aucora start:local
pnpm --filter aucora start:lan   # LAN production riêng khi cần
pnpm typecheck
pnpm test:aucora
pnpm test:aucora:next            # Cần build Aucora trước; database/tài khoản giả
```

`dev`/`start` trực tiếp trong Aucora vẫn mặc định LAN như CLI cũ; scripts local và launcher giới hạn 127.0.0.1. Không build vào `.next` đang phục vụ production của Home/Aucora; Perlora dev cũng nên build trên copy riêng. Không chạy pnpm install trong copy có node_modules symlink dùng chung; gọi binary workspace đã ghim hoặc dùng bản cài độc lập đúng lockfile.

## Sự cố đã xử lý

Trong bước xác minh Perlora, pnpm ở copy nhận nó như project riêng và tự cài dependency qua node_modules dùng chung. Đã đưa dependency links về đúng lockfile workspace, nhưng dev cache còn trỏ local virtual store tạm và gây HTTP 500 ở trang đăng nhập. Đã giữ bản cache cũ riêng, bỏ cache lỗi khỏi app, áp dụng source đã build đạt và restart riêng Perlora. Trang đăng nhập đã HTTP 200; trình duyệt load đúng font và 9 hash font được kiểm lại. Supabase không reset/restore/ghi bởi công cụ migration. Home và Aucora không bị dừng trong lần sửa Perlora.

Build tách riêng còn gặp tải Google font và phạm vi quét Tailwind rộng; đã chuyển font nguyên byte sang local, giới hạn nguồn Tailwind trong app và build lại thành công. Hai kiểm thử HTTP từng gửi header bằng fetch bị fetch tự thay (Host và Sec-Fetch-Mode); dùng raw HTTP để kiểm đúng header, các guard vẫn hoạt động. Hai lỗi React ở sổ tay/composition và fallback danh sách rỗng được sửa trước cutover. Cổng thử/inspector đã đóng sau nghiệm thu.

## Phạm vi TypeScript và phần chưa kiểm

Aucora dùng `strict: true` nhưng còn `noImplicitAny: false`, `strictNullChecks: false`, `useUnknownInCatchVariables: false` để chuyển dần JSON/entity và controller cũ; `ContentEntity` còn kiểu động. Không dùng `@ts-nocheck`/`@ts-ignore` để che lỗi. Kiểm runtime tại trust boundaries vẫn giữ và có tests. Home/Perlora giữ strict đầy đủ. Đây là chuyển runtime/UI sang TS, chưa phải hoàn tất hardening mọi kiểu JSON.

Chưa thao tác thủ công mọi bài/câu/audio, chưa kiểm âm độc lập, chưa thử LAN trên thiết bị thứ hai hoặc dữ liệu Aucora ở máy nhà. Nhãn nội dung chưa có người duyệt và các giới hạn sẵn có vẫn giữ. Không đăng nhập/tạo/xóa giao dịch thật để test; ghi thử chỉ trên fixture/DB phục hồi cô lập. Không triển khai tài khoản/database chung ở giai đoạn này.

## Rollback

1. Xác minh PID/cwd/start token và dừng riêng app cần quay lui, giữ hai app còn lại. Backup SQLite mới nhất bằng SQLite backup API; không chép riêng `.sqlite` khi WAL đang ghi.
2. Aucora: giải nén `workspace-before.tar.gz` vào thư mục phục hồi riêng, dùng `apps/aucora` trong archive (không chạy source/Git gốc). Đặt bản SQLite mới nhất vào `runtime/aucora.sqlite` của bản phục hồi; schema/store cũ đã được kiểm tương thích. Chạy Node >=24.22 `PORT=5173 node server.mjs --local`. Kiểm API/progress/media/auth và cập nhật metadata. Không copy DB thử hoặc checkpoint cũ đè các ghi mới.
3. Perlora: giữ cùng Supabase; khôi phục code/package/lock đồng bộ trên bản phục hồi riêng, cài theo lockfile, build cache mới và kiểm i18n/font/auth trước chuyển cổng 3456. Không tái dùng dev cache có đường dẫn dependency tạm. Code cũ dùng Google font có thể cần mạng/cache font; font local hiện tại không phụ thuộc bước đó.
4. Không restore dump cloud cũ vào Supabase đang nhận ghi để rollback code. Dump chỉ dùng phục hồi cô lập hoặc quy trình khôi phục dữ liệu được chốt riêng; cần tính các ghi mới sau backup.
