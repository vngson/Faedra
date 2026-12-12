# Đợt 5E — Aucora PostgreSQL trên bản thử local

Ngày 04/12/2026. Aucora của bản thử chung `http://localhost:8080/aucora` chuyển sang PostgreSQL local. Backend vẫn cổng riêng `15173`; Home trial vẫn PostgreSQL `14173`, Perlora trial `13456`, gateway `8080`. Bản chính Home `4173`, Perlora `3456`, Aucora `5173`, source và Git gốc không thay đổi. Không nhập dữ liệu người dùng thật hoặc dữ liệu từ máy nhà.

## Cách triển khai

- Schema `aucora_data` chứa riêng từng bảng từ SQLite: content, pack/version/checksum/provenance, tham chiếu, profile, attempt, bookmark, completion, review card, diagnostic, raw legacy import/report và tài khoản/session cũ. Giữ nguyên ID, chuỗi JSON thô, timestamp, giá trị null và thứ tự rowid qua cột `_order`; không gói cả database vào một JSON blob.
- Metadata ownership/claim vẫn ở `core` và `aucora` của 5C. Runtime dùng role `faedra_aucora_app` không có superuser/BYPASSRLS. Mỗi request dùng connection/transaction riêng, nhận UID từ context đã xác thực và áp RLS qua `core.can_learner`. Viewer đọc, guardian ghi khi được cấp; không dựa vào ID gửi từ trình duyệt để chọn chủ sở hữu.
- Client không có service-role/admin key hoặc quyền vào schema trực tiếp. Role app không đọc bảng credentials/session/legacy raw, không sửa content. Role maintenance riêng chỉ dùng CLI local có kiểm tra stack/fixture và target cố định `127.0.0.1:55432`.
- `pg` 8.16.3 và lockfile đặt ở `infra/auth-trial/aucora/postgres/`; dependency được cài riêng trong `.test-artifacts/phase5e/driver`. Không thay `node_modules` hay lockfile của app đang chạy.
- Generator dùng TypeScript AST chuyển các hàm store/learning hiện có sang async và cập nhật caller, callback tuần tự, transaction. SQL adapter chỉ đổi các mẫu dialect đang dùng sang truy vấn có tham số PostgreSQL. Không nhân bản quy tắc chấm bài/SRS; parity test so với engine SQLite gốc là điều kiện bắt buộc nếu sửa generator hoặc nghiệp vụ.
- Store PostgreSQL không khởi tạo hoặc ghi SQLite. Nhãn nơi lưu dữ liệu đổi đúng thành PostgreSQL local; bố cục/CSS/media và tương tác giữ nguyên. Các chức năng quản lý profile/import/restore qua HTTP vẫn bị chặn như bản thử 5C; CLI maintenance thay thế đường thao tác server, không tự mở thêm quyền cho người học.

## Đối chiếu đã thực hiện

- Chuyển từng bảng và so sánh toàn bộ giá trị/ID/row order/JSON/checksum trước khi đổi backend; SQLite quick-check và foreign-key check. Cutover lặp lại không nhập snapshot cũ.
- Chấm bài, tìm câu hỏi/thư viện, bài giảng tiếng Anh/Trung, session, điều kiện mở khóa, completion, SRS (ngày đến hạn, hint, sai, luyện sớm, retry), bookmark/pagination và chẩn đoán 10 câu khớp SQLite. Export giữ review card và diagnostic.
- Viewer/guardian, thu hồi quyền, cross-learner và backup theo profile; sai backend/frozen trả lỗi và không fallback. Ghi PostgreSQL không thay file SQLite nguồn.
- Legacy import giữ raw JSON, checksum, report và tính idempotent; restore tạo profile mới theo hành vi cũ. CLI bắt buộc chỉ định fixture owner và ghi mapping `operator_snapshot`; không tự liên kết người khác theo tên/email. Content import không thay pack cùng phiên bản/checksum.
- Import 20.002 mục từ điển giả lập: dữ liệu/thứ tự/notation/checksum khớp SQLite, chạy lại no-op, checksum lỗi không thay dữ liệu; transaction kiểm thử rollback, giữ nguyên bảng tham chiếu trước đó.
- Rollback sau phát sinh tiến độ, diagnostic, import/profile mới và thao tác xóa: PostgreSQL → SQLite khớp từng bảng; app chạy được. Ghi tiếp trên SQLite rồi chuyển lại PostgreSQL vẫn giữ thay đổi.
- Purge riêng Aucora được diễn tập trong transaction rồi rollback: chỉ xóa tiến độ/profile/credentials cũ do chủ đó sở hữu, giữ hồ sơ người khác và Auth. Purge worker thực tế vẫn cần dừng toàn bộ bản thử theo runbook 5C.
- Build Next.js/TypeScript đạt; 57 test Aucora và 13 test nền/Home/auth/launcher đạt. Hồi quy SSO/refresh/PKCE/recovery, media range và ownership ba app đạt khi Home/Aucora trial cùng dùng PostgreSQL.
- Chromium desktop 1365×900 và mobile 390×844: tạo lượt học, chấm đúng, lưu sổ tay, kết quả, tiến độ/lộ trình/ôn tập/thư viện/tài liệu đạt; không tràn ngang, lỗi JS/HTTP hoặc request ngoài gateway. Cookie vẫn HttpOnly; SSO và locale ba app hoạt động.
- Full dump local phục hồi vào container PostgreSQL `--network none`: **73 bảng** khớp count/hash; schema/policy/function/trigger/index/constraint/extension khớp. Nguồn dùng exported MVCC snapshot nhất quán. Catalog sắp xếp theo cả schema để không báo sai khi các schema có bảng trùng tên.

Báo cáo local: `.test-artifacts/phase5e/check.json`, `domain-check.json`, `reference-check.json`, `browser.json`, ảnh desktop/mobile, `protected-after.json`; restore ở `.test-artifacts/phase5a/restore-*/report.json`. Artifact và credentials bị ignore; không commit dump/env/driver đã cài.

## Chạy và rollback riêng Aucora trial

Sau khi 5A–5D và workspace trial đã tồn tại:

```sh
pnpm aucora:trial:prepare
pnpm aucora:trial:build
pnpm aucora:trial:cutover
pnpm aucora:trial:start
pnpm aucora:trial:status
```

`prepare` chỉ dừng Aucora trial, backup trước thay đổi, áp migration checksum và overlay. Khi chưa có driver, cài dependency từ lockfile vào thư mục 5E riêng. Không reset Supabase volume hoặc tạo lại workspace trial đang sử dụng.

Rollback **kèm dữ liệu mới**:

```sh
pnpm aucora:trial:rollback
pnpm aucora:trial:start
```

Chuyển lại sau khi đã ghi SQLite: `pnpm aucora:trial:cutover` rồi `pnpm aucora:trial:start`. Test tổng hợp: `pnpm aucora:trial:check`; test tham chiếu riêng: `node scripts/aucora-postgres-reference-check.mjs`. Không chạy test thay đổi auth/ownership đồng thời với phép thử tương tác browser.

Mỗi lần chuyển: kiểm stack/PID → dừng riêng Aucora → checkpoint → khóa backend → copy toàn bộ miền Aucora → đối chiếu → đổi cờ backend/env → khởi động riêng Aucora. Transaction runtime giữ shared lock cờ backend; migrator đợi writer hiện tại hoàn tất. Home, Perlora và gateway trial giữ PID. Không signal các process thật.

Rollback dựng file SQLite mới bằng schema/index/constraint cũ nếu còn file nguồn; nếu mất file, dùng schema-only template đã quản lý trong source. Nó chèn cả sửa/xóa và rowid hiện hành rồi đối chiếu; lưu file cũ vào checkpoint mới thay. Không lấy SQLite cũ đè lên dữ liệu PostgreSQL mới, không restore cả Supabase để rollback riêng Aucora.

Nếu lỗi khi đang frozen: giữ Aucora trial dừng, xem `.test-artifacts/phase5e/last-operation.json` và checkpoint. Sửa nguyên nhân rồi chạy lại hướng chuyển đang dang dở, dựa backend authoritative: nguồn SQLite thì `cutover`, nguồn PostgreSQL thì `rollback`. Không tự xóa frozen để bỏ qua đối chiếu. Nếu đã đổi backend mà env chưa cập nhật, chạy lại cùng lệnh sẽ đồng bộ env, không nhập lại snapshot cũ.

## CLI maintenance và backup

Các CLI gốc vẫn phục vụ SQLite gốc; không chạy chúng như writer cho PostgreSQL trial. Dùng:

```sh
pnpm aucora:trial:backup
pnpm aucora:trial:operator import-content
pnpm aucora:trial:operator import-references
pnpm aucora:trial:operator export-progress /absolute/path/to/.test-artifacts/phase5e/export.json
pnpm aucora:trial:operator legacy-import /absolute/path/to/.test-artifacts/phase5e/synthetic-legacy.json FIXTURE_OWNER_UUID
pnpm aucora:trial:operator restore-progress /absolute/path/to/.test-artifacts/phase5e/synthetic-progress.json FIXTURE_OWNER_UUID
```

CLI kiểm owner thuộc hai fixture, target local, backend PostgreSQL và checkpoint trước ghi. Import/restore chỉ nhận file trong thư mục riêng 5E; source snapshot/checksum và mapping được ghi cùng transaction. Backup đầy đủ là dump/checkpoint và diễn tập restore; JSON export tiến độ theo hợp đồng cũ không chứa toàn bộ raw import hoặc credentials.

Checkpoint ban đầu và mọi lần chuyển nằm trong `.test-artifacts/phase5e/before-prepare-*`, `cutover-*`, `rollback-*`, mỗi thư mục có dump local, env, SQLite và báo cáo đối chiếu. `prepared.json` trỏ checkpoint chuẩn bị gần nhất. Không dùng whole-database restore trên stack đang có các app khác ghi dữ liệu.

## Giới hạn

5E chỉ nghiệm thu **bản thử local**. Aucora bản chính vẫn SQLite và đăng nhập hiện hành; chưa chuyển dữ liệu thật, triển khai online hoặc bật SSO cho bản chính. Driver/overlay hiện dành cho môi trường thử; đóng gói deployment, TLS/domain, backup vận hành và chuyển dữ liệu thật thuộc đợt riêng 5F. Dữ liệu Aucora trên máy nhà vẫn chưa được thu thập theo quyết định trước đây.

Cập nhật vận hành sau 5F: [lệnh local:up/down và rollback thiếu SQLite cũ](local-development-lifecycle.md).
