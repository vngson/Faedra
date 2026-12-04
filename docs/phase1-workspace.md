# Giai đoạn 1 — Gom source vào pnpm workspace

Ngày thực hiện: 04/12/2026.

Trạng thái: workspace đã cài, kiểm thử, build và chạy thử đạt. Chưa chuyển framework/database, gộp tài khoản hoặc thực hiện cutover ở giai đoạn 2.

## Phạm vi đã thực hiện

- Faedra: đưa server/lib/public/tests vào `apps/home`, tên package `faedra-home`.
- Copy 1.118 file Perlora và 752 file Lexora, gồm tài sản, nội dung và giấy phép cần thiết. `.env` Perlora chỉ nằm local, quyền `0600`, bị Git ignore. Không copy `node_modules`, `.next`, venv/cache hoặc runtime SQLite bằng cách chép file đang WAL.
- Không đọc/ghi Git của hai source gốc, không checkout/branch/commit/remote/history import, không copy `.git`, không tạo Git con. Không thay đổi file code tại hai nguồn.
- Root `pnpm-workspace.yaml` nhận ba app; một `pnpm-lock.yaml` và `packageManager: pnpm@12.16.1`. Bỏ hai file lock/workspace riêng chỉ trong bản Perlora được copy.
- Giữ nguyên 856 package entries, 857 dependency snapshots và dependency specifier/version của importer Perlora. pnpm 12 bổ sung document riêng khóa package manager trong cùng file lock; không nâng dependency app.
- Root chỉ cho phép build dependency `sharp` và `unrs-resolver`, kế thừa từ Perlora. Không thêm framework, ORM, auth, thư viện giao diện hoặc công cụ monorepo khác.
- Thêm `pretest` sinh Paraglide trong bản Perlora để checkout mới chạy test đúng. Giữ `predev`/`prebuild` hiện có.
- Root scripts chạy riêng/tất cả, tests, lint/build; launcher chỉ trỏ vào `apps/`. Các công cụ nội dung/backup tiếp tục dùng cwd của app qua pnpm filter/exec.
- Launcher nhận `FAEDRA_PORT`, `PERLORA_PORT`, `LEXORA_PORT` để thử song song; mặc định và URL danh mục app không thay đổi. Next.js nhận `PORT` từ launcher, tránh hai chỗ hardcode cổng.

## Dữ liệu và bản đang chạy

- Snapshot SQLite nguồn bằng SQLite backup API, lưu checkpoint ngoài repo rồi phục hồi vào `apps/home/runtime/faedra.sqlite` và `apps/lexora/runtime/lexora.sqlite` trước khi chạy.
- Nguồn Faedra `runtime/` ở root được giữ nguyên. Nguồn Lexora và database ở source cũ cũng được giữ nguyên; toàn bộ schema/count/hash bảng khớp trước và sau kiểm tra.
- Faedra hiện có 0 task, 2 app links; Lexora máy công ty có 1 profile, 0 account/attempt, 17 content packs, 125 bài và 1.160 câu. Dữ liệu máy nhà vẫn ngoài phạm vi đã thống nhất.
- Perlora vẫn dùng đúng Supabase/config trước đó, không export/import lại cloud trong giai đoạn 1, không seed/reset hoặc thay schema/RLS/tài khoản/số dư.
- Các cổng mặc định đang được tiến trình có sẵn sử dụng. Không dừng hoặc thay các tiến trình đó. Workspace được kiểm trên cổng riêng rồi tự dừng toàn bộ server thử.
- Giữ alias nội bộ `public → apps/home/public` để tiến trình Faedra cũ đang chạy tiếp tục tìm được assets sau khi tổ chức thư mục. Đã xác nhận cổng 4173 trả trang Faedra HTTP 200. Alias không trỏ sang source ngoài repo; sau cutover có thể bỏ.

## Xác minh

| Kiểm tra | Kết quả |
| --- | --- |
| Cài từ workspace mới, chưa có node_modules | `pnpm install --frozen-lockfile` đạt; cache thiếu đã được tải đúng versions khóa |
| Faedra | 3/3 tests đạt |
| Lexora | 57/57 tests đạt |
| Perlora | 209/209 tests đạt, có pretest Paraglide |
| Launcher | 2/2 tests đạt: từ chối cổng sai, giữ listener đang chạy |
| ESLint | `pnpm lint` đạt |
| Production | `pnpm build` đạt; chạy Perlora ở cổng thử, login EN/VI trả 200, dashboard chưa đăng nhập chuyển về login |
| Faedra/Lexora HTTP | Chạy từ `apps/` trên cổng thử với snapshot; state/backup và assets/audio/PDF/MP3 byte-range đạt |
| Launcher thực tế | Cả ba app trả 200 trên cổng override; cwd của mọi app nằm trong workspace; gửi signal dừng được toàn bộ server do test tạo |
| Source và assets | Đối chiếu hash 1.118 file nguồn Perlora và 752 file nguồn Lexora không đổi; code/tài sản target khớp ngoài thay đổi docs/config/generate đã kê |
| Dependency | Kiểm 33 symlink dependency, đều nằm trong Faedra; không dùng node_modules của source ngoài |
| Dữ liệu | Nguồn và hai SQLite workspace vẫn khớp schema/hash tất cả bảng sau kiểm tra |
| Riêng tư | `.env`, runtime, node_modules và build/cache được Git ignore; `.env.example` giữ làm mẫu |

Thay đổi target Perlora so với file copy gốc: README thêm hướng dẫn workspace, package thêm pretest, loại lock/workspace con, README Paraglide được compiler cập nhật theo vị trí mới. Lexora chỉ thay README thêm hướng dẫn workspace. Logic nghiệp vụ và giao diện không đổi.

## Checkpoint và quay lui

Bằng chứng riêng tư ngoài Git:

```text
/home/sonvn/Documents/Backups/Faedra/phase1-20261204T031907Z/
```

Có archive Faedra trước khi tổ chức thư mục, manifest/hash source copy, snapshot SQLite, đối chiếu nguồn/dữ liệu, logs test/lint/build và báo cáo smoke. Không lưu secrets hoặc record cá nhân trong tài liệu Git này.

Vì chưa cutover dữ liệu, hai source Perlora/Lexora cũ vẫn dùng nguyên trạng. Muốn quay lại Faedra trước workspace, dùng archive source và SQLite checkpoint, dừng writer trước khi phục hồi; không chép đè dữ liệu mới hơn. Khi sang giai đoạn 2 cần kiểm writer, lấy snapshot cuối và đối chiếu lần nữa.

## Giới hạn

- Chưa đăng nhập tài khoản thật hoặc ghi giao dịch thử lên Supabase; các phép ghi của tests dùng mock hoặc database thử. Kết quả phục hồi/Auth/RLS cloud ở giai đoạn 0 vẫn là bằng chứng nền, không bị thay thế bằng smoke UI này.
- Chưa thử lại UI thủ công trên điện thoại/LAN hoặc toàn bộ pipeline Python/audio; source/script/tài sản được giữ nguyên và bộ tests media/LAN đã đạt.
- Vẫn có cảnh báo Vite ESM/CommonJS đã ghi ở baseline, không đổi cấu hình chỉ để tắt cảnh báo.
- Dữ liệu Faedra/Lexora ở source cũ và workspace là hai snapshot độc lập; chỉ dùng một nơi ghi chính thức sau cutover. Git clone mới cần `.env` và phục hồi SQLite riêng, không tự có dữ liệu cá nhân.
