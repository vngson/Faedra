# Kế hoạch monorepo và thống nhất công nghệ Faedra

Cập nhật: 04/12/2026.

Trạng thái: đã hoàn tất giai đoạn 0–4; ba app trong pnpm workspace cùng Next.js/React/TypeScript, chạy bản monorepo trên các cổng cũ. Home/Lexora giữ SQLite, Perlora giữ Supabase; chưa gộp tài khoản hoặc chuyển database. Giai đoạn 5 đã lập phương án theo hướng phát triển local, vận hành online về sau; [đợt 5A đã có stack local cô lập và baseline schema](phase5a-local-baseline.md), chưa chuyển backend app. Mỗi giai đoạn chỉ hoàn thành khi có bằng chứng nghiệm thu.

Giai đoạn 0 đã hoàn tất kiểm kê, kiểm thử và kiểm chứng phục hồi dữ liệu trong phạm vi máy công ty và database Perlora tại thời điểm backup. Xem [biên bản baseline](phase0-baseline.md), [biên bản workspace](phase1-workspace.md), [biên bản cutover](phase2-cutover.md) và [nghiệm thu giai đoạn 4](phase4-next-ecosystem.md).

## 1. Đích đến và nguyên tắc

- Một repository Faedra chứa ba project độc lập: trang chính, Perlora, Lexora. Mỗi project có package.json, tests, cấu hình và nghiệp vụ riêng; chạy/build riêng hoặc từ root.
- Nền đích: Next.js App Router, React, TypeScript, Node.js 24 và pnpm workspace. Dùng phiên bản tương thích với Perlora hiện có, cố định trong cấu hình/lockfile; không nâng framework đồng thời với chuyển thư mục.
- Chưa cần micro frontend, microservice, Turborepo/Nx hoặc thư viện auth/ORM mới.
- Giữ branding, CSS, logo, font, bố cục, khả năng truy cập và các hành vi hiện có. Chuyển framework không phải thiết kế lại.
- Tách phần dùng chung khi có nhu cầu thực tế ở ít nhất hai app. App không import mã nội bộ của app khác. Package không phụ thuộc ngược vào app.
- Gom repo, chuyển framework và chuyển database là ba đợt độc lập. Backend và dữ liệu hiện tại tiếp tục hoạt động trong giai đoạn gom repo.
- Giữ nguyên hai thư mục nguồn trong quá trình chuyển; không xóa hoặc ghi đè để tạo monorepo. Có điểm phục hồi sau mỗi giai đoạn đạt.

## 2. Hiện trạng và phạm vi phải bảo toàn

| App | Công nghệ hiện tại | Dữ liệu và phụ thuộc cần giữ |
| --- | --- | --- |
| Faedra | HTML/CSS/JS, Node HTTP | runtime/faedra.sqlite; tasks, app links; JSON backup/restore; Host/Origin guard; chưa có tài khoản |
| Perlora | Next.js 16.2.12, React 19.2.4, TypeScript | Supabase/PostgreSQL, Supabase Auth, RLS, trigger/RPC; 12 file migration trong repo, cần kiểm tra lịch sử thực tế trên database |
| Lexora | HTML/CSS/JS, Node HTTP | runtime/lexora.sqlite; accounts/sessions, profiles, attempts, bookmarks, completion, SRS, diagnostics, legacy imports, dictionaries/content packs |

Nguồn:

- Faedra: /home/sonvn/Documents/Source/Faedra.
- Perlora: /run/media/sonvn/DATA2/Source/personal-finance-manager.
- Lexora: /home/sonvn/Documents/Source/Lexora.

Dung lượng quan sát tại thời điểm khảo sát: Lexora runtime khoảng 7,1 MB, assets khoảng 201 MB, content khoảng 20 MB. Đây là số đo thư mục, không phải chứng nhận mọi tài sản hoặc model đã được kiểm kê. Cần kiểm kê thêm file bị Git ignore, audio models/cache và môi trường Python.

Lexora có dữ liệu cũ trong localStorage (lexora-v1, hồ sơ đang chọn). Hostname/port khác tạo origin khác và không mang localStorage sang tự động. Cookie không phân tách theo port: phải giữ tên/path phù hợp và kiểm tra va chạm khi chạy song song.

Các đường dẫn trên ghi nhận nguồn trước khi copy. Launcher hiện dùng `apps/home`, `apps/perlora`, `apps/lexora` trong Faedra và đã kiểm trên cổng thử. Theo yêu cầu bổ sung của chủ dự án, giai đoạn 1 chỉ copy source, không đọc/ghi Git ở hai source Perlora/Lexora và không nhập lịch sử; đối chiếu nguồn bằng manifest/hash file.

## 3. Cấu trúc đích

```text
Faedra/
  apps/
    home/                 # Trang chính Faedra
    perlora/              # Giữ cấu trúc Next.js hiện có
    lexora/               # Ban đầu giữ Node HTTP + JS
  packages/               # Chỉ tạo package khi có nhu cầu dùng chung
  scripts/                # Điều phối dev, kiểm tra và migration cần thiết
  docs/                   # Kiến trúc, checkpoint, đối chiếu, hướng dẫn phục hồi
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
```

Runtime và secrets là dữ liệu vận hành, không phải source. Giai đoạn đầu giữ runtime theo đường dẫn app hiện có sau khi chép bản sao nhất quán. Không thêm tầng data root chung nếu chưa cần. Backup đặt ngoài Git và ngoài các thư mục sẽ bị thay thế khi triển khai.

Audio/PDF/model giữ dưới dạng file với manifest/hash/license, không nhét vào database. Phân loại tài sản cần version trong Git và tài sản cần cơ chế lưu/phục hồi riêng trước khi nhập lịch sử có file lớn.

## 4. Giai đoạn 0 — Chốt baseline và chứng minh phục hồi

### Công việc

1. Đọc hướng dẫn áp dụng của từng repo; ghi branch, commit, staged/unstaged/untracked và file ignored có giá trị. Không chỉ chép file đã commit; không tự stage secrets hoặc commit thay đổi của người dùng.
2. Ghi danh sách chức năng hiện có, URL/cổng, API, scripts, biến môi trường theo tên, đường dẫn tương đối và nguồn lưu trữ. Không ghi giá trị bí mật vào tài liệu/log.
3. Chạy bộ test hiện có trên môi trường phù hợp: Faedra node:test, Lexora node:test, Perlora Vitest; Perlora thêm lint/build và bước tạo Paraglide theo scripts hiện có. Ghi rõ lỗi tồn tại từ trước, không tự quy chúng thành lỗi migration.
4. Ghi bộ số liệu đối chiếu và danh sách record ID; dùng checksum bản export đã chuẩn hóa khi phù hợp. Bản chi tiết chứa dữ liệu cá nhân được giữ ngoài Git.
5. Faedra: xuất JSON qua API hiện có; sao lưu SQLite đầy đủ bằng cơ chế backup hoặc dừng writer trước khi chép. Không chép riêng file .sqlite đang WAL rồi coi đó là backup nhất quán.
6. Lexora: dùng scripts/backup.mjs cho SQLite; sao lưu content/assets/manifests/licenses, raw imports và tài nguyên ngoài database. Kiểm kê localStorage trên trình duyệt đang sử dụng; giữ bản gốc trước mọi import.
7. Perlora: xác nhận khả năng backup/restore của Supabase đang dùng, gồm schema, dữ liệu ứng dụng, Auth, policies/functions/triggers và Storage nếu có. JSON/Excel xuất từ UI không thay thế bản backup đầy đủ. Không tự chạy seed/reset, xuất dữ liệu tài chính ra repo hoặc đổi cấu hình dự án nguồn.
8. Phục hồi SQLite vào đường dẫn mới; xác minh integrity, record counts và mở app bằng bản phục hồi. Phục hồi Supabase vào môi trường riêng khi có quyền truy cập cần thiết; ghi rõ phần chưa thử được, không đánh dấu đạt thay cho bằng chứng.
9. Ghi cách dừng, khởi động lại và quay về bản nguồn; kiểm tra ổ DATA2 được mount trước khi chạy Perlora.

### Điều kiện qua giai đoạn

Có baseline, danh mục dữ liệu/tài sản, backup có thời điểm và checksum, và bằng chứng phục hồi. Nếu thiếu quyền backup/restore Supabase, ghi blocker cụ thể; chưa đổi backend hoặc database Perlora. Có thể tiếp tục chuẩn bị source/workspace độc lập với phần bị chặn.

## 5. Giai đoạn 1 — Gom source vào pnpm workspace, giữ nguyên hành vi

### Công việc

1. Theo chốt bổ sung ngày 04/12/2026: chỉ copy code/tài sản và cấu hình local cần thiết, bỏ toàn bộ `.git`; không checkout, tạo nhánh, commit, sửa remote hoặc nhập lịch sử của các source. Giữ nguyên thay đổi sẵn có trong Faedra và đối chiếu bằng hash file. Không đặt nested `.git` trong `apps/`.
2. Đưa Faedra hiện tại vào apps/home, chép Perlora và Lexora vào apps tương ứng. Không dùng symlink trỏ về hai repo nguồn làm trạng thái cuối.
3. Loại dependencies/build/cache khỏi source nhập: node_modules, .next, venv, tmp và artifacts. Giữ file ignored có giá trị qua kiểm kê riêng; không loại tài sản chỉ vì đang ignored.
4. Tạo pnpm-workspace.yaml và một lockfile ở root. Giữ versions đã giải quyết của Perlora nhiều nhất có thể; kiểm tra diff dependencies trước khi chấp nhận lockfile mới. Hợp nhất allowBuilds/onlyBuiltDependencies hiện có theo đúng phiên bản pnpm được chọn; không bật mọi lifecycle script tùy tiện.
5. Thêm scripts root cho chạy từng app, chạy cả ba, test từng app và toàn workspace; build/lint chỉ gọi app có script tương ứng. Faedra/Lexora chưa có build thì giữ đúng thực tế.
6. Cập nhật launcher, cwd, static assets, tests, scripts import/backup/content/audio, đường dẫn docs và config bị ảnh hưởng. Bỏ đường dẫn tuyệt đối theo máy khỏi cấu hình chạy chung.
7. Chuyển .env Perlora riêng vào local app qua phương thức không lộ bí mật; chỉ commit template. Chưa đổi Supabase project, keys, Auth redirect URL, schema hoặc dữ liệu cloud.
8. Tạo bản runtime nhất quán trong app mới trước lần khởi động đầu để tránh tạo database rỗng. Chỉ một bộ app là nơi ghi dữ liệu sử dụng thật tại một thời điểm.
9. Chạy thử bản mới trên cổng khác với dữ liệu sao chép; Perlora dùng môi trường dữ liệu thử cho thao tác ghi. Giữ chế độ local của launcher và chế độ LAN chủ động của Lexora.
10. Cập nhật .gitignore theo phạm vi monorepo, loại secrets/runtime ở mọi app; kiểm tra file staged trước checkpoint.

### Điều kiện qua giai đoạn

Từ một checkout mới, có thể cài dependencies bằng lockfile và chạy từng app/toàn bộ bằng tài liệu root. Test không có regression so với baseline; các file tài sản được đối chiếu hash; config không còn phụ thuộc hai đường dẫn source cũ. URL và tài khoản đang dùng chưa thay đổi ở bước thử.

### Quay lui

Dừng launcher workspace và mở lại bản nguồn. Bản thử chưa được dùng để ghi dữ liệu thật nên không cần hợp nhất dữ liệu.

## 6. Giai đoạn 2 — Chuyển sang dùng monorepo với stack hiện tại

1. Chọn khoảng dừng ghi ngắn; dừng các server/writer nguồn liên quan, gồm job sinh audio nếu đang chạy. Chụp backup cuối và nhập mọi thay đổi sau lần chép thử.
2. Đối chiếu dữ liệu lần cuối, kiểm tra không còn writer nguồn. Khởi chạy workspace ở cổng cũ: home 4173, Perlora 3456, Lexora 5173; giữ hostname người dùng đang sử dụng.
3. Kiểm tra đăng nhập, dữ liệu hiện tại, browser storage, audio/PDF và LAN Lexora. Không dùng riêng hai cổng để giả định cookie/session được cách ly.
4. Chạy ma trận nghiệm thu ở mục 10. Ghi checkpoint nguồn, backup và phiên bản đang dùng; đánh dấu hai repo cũ là bản tham chiếu, chưa xóa.

Quay lui: dừng app mới trước. Nếu đã có ghi dữ liệu trong workspace, sao lưu rồi chuyển database/tài sản mới nhất tương thích về bản nguồn trước khi mở lại. Không khôi phục backup cũ rồi bỏ mất dữ liệu vừa phát sinh. Supabase vẫn cùng backend nên không restore cloud chỉ để đổi thư mục code.

Kết quả giai đoạn này: monorepo đã vận hành, chức năng và dữ liệu giữ nguyên; chưa tuyên bố thống nhất framework.

## 7. Giai đoạn 3 — Thống nhất nền TypeScript và chuyển Faedra

Đã thực hiện ngày 04/12/2026: Home dùng Next.js 16.2.12, React 19.2.4, TypeScript 5.9.3, SQLite và API/JSON v1 giữ nguyên. Đã build/start production tại 4173; xem [nghiệm thu, backup và rollback](phase3-home-next.md). Source và Git gốc không thay đổi. Lexora giữ nguyên PID; Perlora được restart riêng theo phê duyệt sau sự cố launcher và đã phục hồi trang đăng nhập. Chi tiết ngoại lệ trong biên bản.

1. Thống nhất Node/pnpm, scripts và quy ước TypeScript/lint theo khả năng tương thích. Giữ test runners hiện tại; không viết lại tests chỉ để đồng nhất công cụ.
2. Chuyển apps/home sang Next.js/React/TypeScript trước vì phạm vi nhỏ hơn Lexora. Giữ nguyên CSS, font, assets và bố cục đã duyệt; không bọc nguyên HTML/iframe rồi coi đã chuyển React.
3. Chuyển store/validation sang TypeScript với thay đổi nhỏ; giữ schema SQLite, ID, định dạng ngày, thứ tự hiển thị, JSON backup phiên bản 1 và API contract.
4. Đưa HTTP handlers sang Route Handlers; database và module Node chạy phía server trong Node runtime. Bảo toàn Host/Origin, giới hạn body, validation, chống lộ file và CSP; không làm yếu bảo vệ chỉ để hết lỗi framework.
5. Chuyển tương tác theo lát nhỏ: điều hướng, tasks, app links, lịch dựa trên due date, search, settings/import/export. Giữ trạng thái sắp bổ sung đúng thực tế.
6. Giữ repository-level tests có ích; bổ sung kiểm thử hành vi cho phần framework làm thay đổi API/lifecycle và kiểm giao diện desktop/mobile.
7. Chạy bản Next ở cổng thử với DB sao chép; đối chiếu, sau đó đổi bản dùng theo quy trình dừng ghi và sao lưu ở giai đoạn 2.

Điều kiện đạt: production build/start hoạt động, CRUD và backup/restore giữ đúng, schema/data không bị đổi ngầm, UI và điều hướng không regression. Nếu quay lui sau khi có ghi mới, dùng DB mới nhất tương thích thay vì backup lỗi thời.

## 8. Giai đoạn 4 — Chuẩn hóa Perlora và chuyển Lexora từng phần

Đã thực hiện ngày 04/12/2026: cả ba app dùng Next.js/React/TypeScript; Lexora production tại 5173 giữ SQLite, Perlora giữ Supabase và đã chuẩn hóa dependencies/font/build. Xem [nghiệm thu, sự cố xử lý, phạm vi TypeScript và rollback](phase4-next-ecosystem.md). Không thay source hoặc Git gốc.

### Perlora

- Giữ Next.js/React/TypeScript hiện có; chỉ đồng bộ cấu hình có lợi và tương thích sau khi build/test đạt. Giữ i18n/Paraglide, auth callback, biến môi trường và lifecycle scripts.
- Không đồng thời sửa mô hình số tiền, trigger số dư, RPC, RLS hoặc đổi Supabase.
- So sánh đầy đủ baseline tài chính trước/sau; thao tác ghi thử dùng dữ liệu thử, không tạo/xóa giao dịch thử trong tài khoản thật.

### Lexora

1. Chuyển logic thuần sang TypeScript theo module nhỏ, ưu tiên giữ công thức chấm bài, IDs, tiền đề bài học, SRS và import idempotent; chạy tests tương ứng mỗi bước.
2. Chuyển auth/store/API sang Route Handlers trên Node runtime, giữ SQLite schema, account/password hash, session contract và kiểm tra quyền. Giữ hạn mức đăng nhập, SameSite/HttpOnly, Host/Origin và chính sách LAN.
3. Chuyển UI theo nhóm: đăng nhập/hồ sơ → lộ trình/bài học → luyện tập → ôn SRS → thư viện/sổ tay → tài nguyên/backup. Có thể dùng trạng thái chuyển tiếp nội bộ trong khi phát triển; nghiệm thu cuối không dựa vào iframe hoặc trang HTML nguyên khối.
4. Đảm bảo static routing không lộ file nội bộ; giữ phát âm thanh, byte-range nếu đang dùng, tốc độ/lặp, PDF, font và license. Không đổi đường dẫn tài sản chỉ để khớp cấu trúc framework.
5. Giữ raw legacy imports, receipts và key localStorage gốc; không chạy lại seed tài khoản, tính lại tiến độ hoặc reset SRS.
6. Chạy tests/content audit ở chế độ không sửa dữ liệu, kiểm hash tài sản và thử người dùng/LAN theo baseline. Không chạy job tải/sinh nội dung như một phần mặc định của migration.
7. Chỉ chuyển cổng sử dụng khi bản mới đạt; lưu checkpoint có thể quay lại.

Điều kiện đạt: cả ba app dùng nền framework đích, chạy/build riêng được; Lexora giữ dữ liệu, tài khoản và nội dung. Công cụ Python/audio là pipeline hỗ trợ riêng, không bắt buộc viết lại sang TypeScript.

## 9. Giai đoạn 5 — Tài khoản, database và phần dùng chung

Đã nghiệm thu [5C trên local](phase5c-ownership-and-access.md): ownership, RLS, mapping có proof và tách xóa app khỏi identity; không chuyển dữ liệu hoặc thay backend bản chính.

Đã lập [phương án chi tiết giai đoạn 5](phase5-identity-and-data-plan.md) ngày 04/12/2026; chưa bật SSO/migration trên app thật. [5A đã có backend local](phase5a-local-baseline.md), [5B đã nghiệm thu bản thử đăng nhập chung](phase5b-shared-auth-trial.md), chỉ fixture và cổng riêng. Người dùng chốt code local trước, sau này vận hành online nhiều thiết bị. Đề xuất giữ Supabase Auth/PostgreSQL production hiện có của Perlora; một origin, identity chung và schema/quyền riêng cho mỗi app. Chuyển Home rồi Lexora từng đợt, có xác minh ownership và rollback sau ghi. Đây là mốc riêng sau khi ba app ổn định.

- Hướng vận hành đã chốt: local để phát triển, online về sau. Kiến trúc Supabase chung là đề xuất thiết kế; triển khai theo các cổng nghiệm thu 5A–5F trong phương án, không tự đổi backend đang dùng. Local development không đồng nghĩa đã có offline sync.
- PostgreSQL thuần không tự thay Supabase Auth, auth.uid(), policies/RLS, RPC hoặc Storage. Mọi phương án thay phải có thiết kế tương đương và kiểm thử quyền.
- Thiết kế user/family/membership và ánh xạ tài khoản cũ. Không gộp chỉ vì trùng tên/email; có bước xác minh quyền sở hữu. Giữ cách truy hồi dữ liệu theo ID cũ.
- Một tài khoản không mặc định chia sẻ mọi dữ liệu gia đình. Perlora giữ dữ liệu cá nhân, Lexora giữ tiến độ riêng, chia sẻ theo quyền rõ ràng.
- Đăng nhập chung cần thiết kế origin/domain/cookie/token và logout; đưa vào cùng repo không tự tạo SSO. Chỉ chọn thư viện auth sau quyết định vận hành/dữ liệu.
- Nếu đổi engine: migration có version, transaction theo phạm vi phù hợp, chạy lại an toàn, mapping ID, checkpoint và báo cáo đối chiếu. SQLite backup/restore hiện tại vẫn cần đường tương thích hoặc công cụ import rõ ràng.
- Chỉ tách package dùng chung có ít nhất hai nơi dùng: ví dụ UI primitives, cấu hình hoặc định danh. Không tạo package database toàn quyền để app đọc tùy ý dữ liệu nội bộ của nhau.
- Nếu database đã đổi và nhận ghi mới, quay lui cần phép chuyển ngược/delta được kiểm chứng hoặc tạm dừng ghi cho đến khi nghiệm thu; không hứa rollback bằng cách chạy lại code cũ.

## 10. Ma trận nghiệm thu bắt buộc

| Phạm vi | Cần kiểm tra | Bằng chứng |
| --- | --- | --- |
| Workspace | Cài theo lockfile, chạy riêng/chung, stop/restart, build app đã chuyển | Kết quả lệnh và hướng dẫn từ checkout mới |
| Faedra | Thêm/sửa/hoàn thành/xóa/hoàn tác, filter/search, due date/lịch, app links, export/import lỗi và đúng | Test và so snapshot chuẩn hóa trước/sau |
| Perlora dữ liệu | Record IDs/counts theo user, account, currency; thu/chi, opening/current balance; chuyển/rút/phí, recurring, categories/budgets | Báo cáo đối chiếu theo đúng quy tắc tiền hiện có, không gộp nhiều tiền tệ thành một tổng |
| Perlora chức năng | Auth/i18n, thêm/sửa/xóa và RPC tài chính, tìm/lọc/phân trang, báo cáo/xuất file và chức năng hiện có trong inventory | Tests hiện tại, build/lint và smoke trên môi trường thử |
| Lexora dữ liệu | Account/profile mapping, attempts, lesson completion, bookmarks, diagnostics, SRS due/interval/repetitions, raw import receipts, reference/content versions | Counts/IDs và checksum chuẩn hóa, không chỉ đếm tổng hồ sơ |
| Lexora chức năng | Login/logout, cách ly hồ sơ, prerequisites, chấm bài, ôn/sổ tay, tra cứu, backup/restore và legacy import không nhân đôi | Tests và smoke trên bản dữ liệu phục hồi |
| Assets/UI | Logo/font/CSS, desktop/mobile, keyboard/focus, audio/PDF và đường dẫn deep link | Hash manifests, ảnh đối chiếu và kiểm thao tác thực tế |
| Quyền/bảo mật | Cross-user access, Host/Origin, private files, login limit, cookies/session và secrets | Tests âm tính, kiểm file staged và kiểm các origin sử dụng thực tế |
| Backup/rollback | Khôi phục vào nơi mới; quay lui cả trước và sau khi có ghi | Biên bản diễn tập không ghi đè nguồn |
| Mạng | Giữ local-only/LAN đúng cấu hình; hành vi khi mất Internet đúng baseline | Kiểm localhost/LAN và ghi rõ phần cloud/Web Speech cần mạng |

Không dùng tài khoản thật để thực hiện bộ kiểm thử phá hủy. Mỗi app cần một smoke checklist riêng; chức năng chưa có hoặc lỗi có từ baseline được ghi đúng trạng thái, không tuyên bố đã sửa do migration.

## 11. Chia đợt triển khai và báo cáo

Mỗi đợt là một thay đổi có thể review và phục hồi:

1. Baseline, inventory và diễn tập backup/restore.
2. Workspace + đưa home vào apps/home.
3. Nhập Perlora + lockfile/cấu hình, giữ Supabase.
4. Nhập Lexora + assets/runtime workflow, giữ Node/SQLite.
5. Launcher/docs/kiểm tra toàn workspace và cutover sang monorepo.
6. Chuyển home sang Next.js/TypeScript.
7. Chuẩn hóa Perlora không đổi dữ liệu.
8. Chuyển Lexora theo các lát nhỏ và nghiệm thu cuối.
9. Thiết kế riêng cho tài khoản/database, sau đó mới thực hiện nếu chốt.

Mỗi checkpoint ghi: commit nguồn/đích, phạm vi thay đổi, bản dữ liệu dùng thử, tests đã chạy/kết quả, đối chiếu dữ liệu, phần chưa kiểm và cách rollback. Không commit bản backup, tài khoản, password hash hay record cá nhân vào báo cáo Git.

Không ấn định ngày hoàn tất trước khi baseline và quyền truy cập backup được xác minh. Các giai đoạn source/workspace ít rủi ro hơn; chuyển UI Lexora và thiết kế auth/database cần ước lượng lại sau inventory. Không gộp chúng thành một lần rewrite.

## 12. Định nghĩa hoàn thành

- Monorepo hoàn thành: một checkout có đủ source/tài sản cần thiết hoặc hướng dẫn phục hồi chúng; cả ba app vận hành độc lập và qua launcher; không phụ thuộc repo nguồn cũ.
- Thống nhất công nghệ hoàn thành: cả ba app chạy Next.js/React/TypeScript với baseline chức năng, dữ liệu, UI, quyền và backup được nghiệm thu.
- Tài khoản/database chung là mốc riêng. Không coi chưa chuyển database là chưa hoàn thành monorepo; không coi đã gom repo là đã bảo đảm SSO.
- Chỉ dọn repo nguồn sau thời gian sử dụng ổn định do chủ dự án chốt và sau khi xác minh backup phục hồi. Việc xóa nguồn không thuộc kế hoạch triển khai mặc định.

Đợt [5D — Home PostgreSQL](phase5d-home-postgres.md) đã nghiệm thu trên bản thử local: đối chiếu và rollback sau ghi đạt. Bản chính Home vẫn SQLite; chưa chuyển dữ liệu thật.

Đợt [5E — Lexora PostgreSQL](phase5e-lexora-postgres.md) đã nghiệm thu trên local: đối chiếu nghiệp vụ, raw import, SRS, rollback sau ghi và full restore 73 bảng đạt. Lexora bản chính vẫn SQLite; 5F online và dữ liệu thật chưa triển khai.

[5F local](phase5f-local-acceptance.md) đã đạt nghiệm thu chung, backup database/config/media và thử phục hồi từ bộ đã lưu. Giữ nguyên bản chính và source/Git gốc. Theo lựa chọn chủ dự án, hosting/domain/Supabase đích, TLS, nhiều thiết bị vật lý và dữ liệu thật để sau.
