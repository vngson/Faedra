# Faedra

Không gian gia đình chạy local: quản lý việc cần làm, mở Perlora/Lexora và thêm các ứng dụng con. Giao diện lấy trực tiếp từ `feadra-v5.html`: giữ nguyên hai khối CSS gốc, font serif/Segoe UI, sidebar son, hình nhận diện rồng–tiên, họa tiết trống đồng và thứ tự các khối nội dung. Hình nhúng được tách thành WebP local, giữ nguyên byte. `public/enhancements.css` chỉ bổ sung giao diện thao tác, không thay hệ thiết kế gốc. Tiêu đề dùng Times New Roman thay Georgia để có đủ glyph tiếng Việt trên Windows, tránh tách dấu do fallback.

## Chạy

Cần Node **24.22 trở lên** (có `node:sqlite`), không cần cài thư viện. Có thể dùng trực tiếp `node server.mjs` và `node scripts/ecosystem.mjs` nếu máy chưa có npm trong PATH.

```powershell
cd D:\source\Faedra
npm run dev
```

Mở **http://localhost:4173**. Chạy cùng hệ sinh thái:

```powershell
npm run dev:all
```

| Ứng dụng | Địa chỉ | Mã nguồn mặc định |
| --- | --- | --- |
| Faedra | http://localhost:4173 | thư mục này |
| Perlora | http://localhost:3456 | ../PFM |
| Lexora | http://localhost:5173 | ../Lexora |

Lệnh chạy chung dùng `ecosystem.json`, không sửa mã hoặc dữ liệu hai dự án. Nếu một cổng đã được dùng, lệnh giữ tiến trình hiện có và in thông báo để bạn kiểm tra đúng ứng dụng. Ctrl+C dừng những tiến trình do lệnh này tạo. Perlora cần dependencies và `.env` riêng đã thiết lập trong PFM; chạy local vẫn giữ cơ chế Supabase của Perlora, không chuyển database tài chính thành SQLite. Lexora dùng `--local` để chỉ phục vụ trên máy này.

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

`runtime/faedra.sqlite` chứa việc và danh mục app; SQLite WAL có thể tạo thêm `.sqlite-wal`/`.sqlite-shm`. Không đưa runtime vào Git. Vào **Cài đặt → Tải bản sao lưu** khi server đang chạy; nếu chép database thủ công, dừng Faedra trước. Sao lưu Faedra không bao gồm dữ liệu Perlora/Lexora.

Faedra lắng nghe `127.0.0.1`, chỉ nhận Host localhost/127.0.0.1 và chặn yêu cầu khác origin. Chưa có đăng nhập, phân quyền hoặc đồng bộ trực tiếp giữa các tab: tải lại hoặc quay về tab để cập nhật. Mọi trình duyệt truy cập server local dùng chung dữ liệu Faedra. Không mở cổng ra Internet/LAN khi chưa có xác thực.

## Sau bản local

Giữ các app độc lập. Trước khi deploy: chọn môi trường hỗ trợ Node/SQLite bền vững hoặc thay adapter lưu trữ; thêm tài khoản, gia đình và phân quyền; cấu hình HTTPS và URL app thật. Khi cần tổng hợp tiến độ học/thu chi, thêm API riêng có quyền truy cập rõ ràng; không đọc trực tiếp database của các app con. Chưa triển khai SSO, nhúng iframe, dashboard tài chính hoặc đồng bộ học tập.

## Kiểm tra

```powershell
npm test
```

Kiểm tra SQLite lưu qua lần mở lại, phục hồi nguyên tử, validation ngày/URL, CRUD HTTP, sao lưu, chặn origin/host, giới hạn request và không lộ tệp nội bộ.
