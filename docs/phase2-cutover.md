# Giai đoạn 2 — Chuyển sang chạy monorepo

Ngày thực hiện: 04/12/2026, giờ Việt Nam.

Trạng thái: đã chuyển ba cổng cũ sang monorepo, đang để server chạy phục vụ người dùng. Giữ nguyên framework, backend, cấu hình Supabase, tài khoản và URL sử dụng. Chưa bắt đầu chuyển framework ở giai đoạn 3.

## Bản đang hoạt động

| App | URL | Cwd và dữ liệu |
| --- | --- | --- |
| Faedra | http://localhost:4173 | `apps/home`; SQLite `apps/home/runtime/faedra.sqlite` |
| Perlora | http://localhost:3456 | `apps/perlora`; cùng Supabase như source gốc |
| Lexora | http://localhost:5173 | `apps/lexora`; SQLite `apps/lexora/runtime/lexora.sqlite` |

Launcher khởi động lúc 10:37:56 ngày 04/12/2026, PID tại thời điểm chuyển là `3328137`. Record hoạt động nằm trong `.test-artifacts/active-ecosystem.json`, có PID/cwd/lệnh/đường dẫn log. Khi thao tác dừng sau này cần xác minh PID còn đúng launcher của Faedra, không dùng PID cũ mà không kiểm tra.

- Ba listener đều là child của launcher mới, cwd nằm trong `apps/`, bind `127.0.0.1` trên đúng cổng. File SQLite đang mở được xác nhận thuộc runtime trong workspace.
- Các origin `localhost` và `127.0.0.1` cùng cổng vẫn dùng được; không đổi danh mục liên kết app, cookie names hoặc callback cấu hình.
- Giữ chế độ Lexora local như launcher trước; chế độ LAN vẫn có thể chạy chủ động bằng script riêng, chưa bật trong lần chuyển này.

## Trước khi chuyển

1. Đối chiếu hash 1.118 file nguồn Perlora và 752 file nguồn Lexora với manifest giai đoạn 1; không có drift. `.env` Perlora workspace khớp source gốc. Không đọc/ghi `.git` ở hai nguồn.
2. Kiểm cả SQLite nguồn và workspace so với baseline. Hai bên chưa có thay đổi khác nhau; không có dữ liệu workspace mới bị bỏ qua khi chọn nguồn.
3. Chuẩn bị Paraglide trong workspace trước khoảng dừng để giảm gián đoạn.
4. Xác minh PID/cwd/start-time và file DB đang mở. Dừng đúng launcher Faedra/Lexora cũ và Next CLI Perlora; không dừng terminal, Codex hoặc tiến trình không thuộc ba app.
5. Lúc 10:36:33, xác nhận ba cổng đã trống và không còn process giữ bốn SQLite nguồn/workspace.

## Dữ liệu và backup cuối

Checkpoint riêng tư ngoài Git:

```text
/home/sonvn/Documents/Backups/Faedra/phase2-20261204T033448Z/
```

### SQLite

- Dùng SQLite backup API chụp cả bản nguồn và bản workspace trước khi thay; không chép riêng file `.sqlite` đang WAL.
- Chọn dữ liệu nguồn vì nguồn/workspace cùng baseline; backup vào thư mục mới, kiểm integrity/foreign keys và schema/hash toàn bộ bảng.
- Cập nhật target trong `apps/` bằng file SQLite đã kiểm chứng và đổi tên nguyên tử sau khi checkpoint WAL của target. Không thay file DB trong source Lexora gốc hoặc root runtime cũ.
- Sau khi bật monorepo, schema/hash dữ liệu target khớp snapshot đã chọn; nguồn vẫn khớp trạng thái trước chuyển.
- Faedra có 0 task/2 app links; Lexora máy công ty có 1 profile, 0 account/attempt, 17 packs, 125 bài/1.160 câu tại thời điểm chuyển. Dữ liệu Lexora máy nhà vẫn ngoài phạm vi đã thống nhất.

Bằng chứng: `data-preflight.json`, `sqlite-cutover.json`, `live-data-verification.json`, các file `data/<app>/*-before.sqlite`.

### Perlora/Supabase

- Tiếp tục dùng cùng Supabase/backend; không restore lên cloud, seed/reset, đổi số dư hoặc thay schema/quyền.
- Tạo full custom dump, schema, roles không chứa mật khẩu đăng nhập PostgreSQL, raw public rows và baseline trên cùng exported snapshot `REPEATABLE READ READ ONLY`. Kết nối TLS `verify-full` với CA Supabase.
- Snapshot mới lúc 10:37:19 có **47 bảng, 1.236 hàng**, gồm 15 account, **813 transaction** và 3 user Auth có đủ password hash. Có thêm 4 transaction so với checkpoint trước; chúng đã nằm trong backup mới.
- File `perlora/full/database.dump`: 496.001 byte, SHA-256 `a0228a0cb63ccf45eaa1737c23aad44a6ceb85e04cdf6812ffd9abba883c4e2a`.
- Phục hồi vào PostgreSQL 17.12 chính thức trong container tmpfs/network none, không publish port/mount source. 47 bảng khớp toàn bộ count/hash; 28 policy, 17 trigger, 37 function, 14 role và các phiên bản extension khớp sau chuẩn hóa metadata.
- Đối chiếu riêng toàn bộ ID/số dư/thu chi của 15 account và 813 transaction bằng Decimal theo user/currency đều khớp. Giữ nguyên một chênh lệch ledger có từ baseline; không tự sửa.
- Ba identity trên bản phục hồi chỉ thấy account/transaction của chính mình; role memberships/settings cũng khớp nguồn.
- Không ngăn người dùng ở thiết bị khác ghi Supabase trong thời gian này; snapshot là nhất quán tại thời điểm chụp. Vì bản monorepo dùng cùng backend và không nhập đè snapshot, dữ liệu cloud phát sinh sau snapshot vẫn được phục vụ bình thường.

Bằng chứng: `perlora/full/dump-status.json`, `restore-status.json`, các baseline/catalog, `financial-restoration-summary.json`, `rls-verification.json`.

## Bật bản mới và kiểm tra

- Bật đúng launcher trong Faedra, không kế thừa biến override cổng thử. Giữ server hoạt động sau khi kiểm tra, PID/log có record riêng.
- 18 kiểm tra HTTP/origin đạt: trang cả ba app qua `localhost`/`127.0.0.1`, login EN/VI, dashboard chưa đăng nhập chuyển về login, state/backup/static JS/CSS, chặn file runtime và origin khác.
- Backup API Faedra khớp dữ liệu snapshot; Lexora profile/state, WAV, PDF/MP3 byte-range hoạt động trên cổng 5173 thật.
- Hai test launcher về cổng sai và listener có sẵn chạy lại đạt. Không chạy lại toàn bộ build/test ứng dụng khi code/framework không thay; dùng kết quả giai đoạn 1 và các phép thử cutover ở trên.
- Đã gỡ alias `public` tạm ở root sau khi Faedra cũ dừng; trang monorepo tiếp tục trả 200 trực tiếp từ `apps/home/public`.
- Container phục hồi được dọn sau khi lưu bằng chứng; không dừng các server monorepo đang phục vụ.

## Sự cố metadata kiểm chứng đã xử lý

Lần chạy công cụ phục hồi thử đầu tiên dùng nhầm đường dẫn output giai đoạn 0. Chỉ `restore-container.json` và `restore-status.json` của checkpoint cũ lệch seal; dump/schema/roles/source và mọi artifact khác giữ nguyên SHA-256. Đã sửa đường dẫn, revalidate bản dump cũ, rồi phục hồi riêng bản dump mới đúng thư mục. Seal cũ và audit note được giữ trong checkpoint mới; checkpoint cũ đã được kiểm và seal lại. Sự cố không sửa dữ liệu nguồn/cloud hoặc app đang hoạt động.

## Quay lui và giới hạn

- Hai source Perlora/Lexora và Git của chúng giữ nguyên. Runtime nguồn cũ chỉ là snapshot trước chuyển, không tự nhận dữ liệu mới từ workspace.
- Nếu cần quay lui, trước hết dừng đúng launcher mới và tạo backup mới nhất của runtime đang hoạt động. Phục hồi vào nơi riêng, kiểm tra rồi mới dùng code cũ với dữ liệu mới nhất; không chép snapshot trước chuyển đè lên dữ liệu đã phát sinh sau chuyển. Không tự ghi vào source gốc.
- Perlora dùng cùng Supabase nên quay lui code không yêu cầu restore/reset database cloud. Chỉ dùng dump khôi phục cloud khi có tình huống phục hồi riêng và xác nhận target rõ ràng.
- Không yêu cầu mật khẩu người dùng thật, chưa thực hiện đầy đủ thao tác tài chính bằng UI đăng nhập thật. Không thử thủ công điện thoại/LAN hoặc chuyển dữ liệu máy nhà.
- Hai bảng audit thiếu và chênh lệch số dư có từ trước được ghi nhận, không sửa trong giai đoạn này. Cấu hình cấp nền tảng Supabase ngoài database vẫn có các giới hạn đã nêu ở baseline.
- Backup vẫn ở cùng máy; log runtime đang chạy là file thay đổi liên tục, được loại khỏi seal SHA-256. Có bản chụp log cố định và checksum cho các artifact bền vững.
