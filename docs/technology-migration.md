# Thống nhất công nghệ hệ sinh thái Faedra

Trạng thái: đã khảo sát mã nguồn; chưa thực hiện migration hoặc thay database. Lựa chọn database đang chờ chủ dự án chốt.

## Nền chung đề xuất

- Một repository, ba ứng dụng: `apps/home`, `apps/perlora`, `apps/lexora`.
- Next.js App Router, React và TypeScript cho cả ba ứng dụng; chọn cùng phiên bản sau khi kiểm tra tương thích với Perlora hiện tại. Không gộp nâng cấp framework vào migration ban đầu.
- Node.js 24 và pnpm workspace; chưa thêm công cụ điều phối build khác.
- Giữ CSS, logo, tài sản và bố cục hiện có của từng app. Faedra giữ mẫu HTML đã được duyệt; chuyển framework không phải thiết kế lại.
- Chỉ tách thành package dùng chung khi có người dùng thực tế ở ít nhất hai app: tài khoản, phân quyền hoặc thành phần giao diện cụ thể. Không tạo sẵn bộ abstraction.
- Mỗi app chịu trách nhiệm nghiệp vụ và dữ liệu của mình. Faedra gọi API có quyền truy cập rõ ràng khi cần tổng hợp; không đọc tùy ý bảng nội bộ của app khác.

## Quyết định dữ liệu cần chốt

**PostgreSQL local** là đề xuất cho nền chung lâu dài: giữ được hướng SQL của Perlora, sau này có thể dùng cùng engine trên máy chủ. Cần thiết lập dịch vụ PostgreSQL, phương án tài khoản chung và chuyển dữ liệu SQLite của Faedra/Lexora. PostgreSQL thuần không thay thế tự động Supabase Auth, `auth.uid()`, RLS hoặc RPC.

**SQLite local** là lựa chọn nếu ưu tiên chạy nhẹ và ít cài đặt: tái sử dụng dữ liệu Faedra/Lexora nhưng phải chuyển schema, trigger/RPC, phân quyền và tài khoản của Perlora. Không coi đây là lựa chọn ít công chuyển đổi nhất chỉ vì không cần server database.

Không tạo database hoặc cấu hình migration phụ thuộc engine trước khi quyết định này được chốt. Không tự xuất dữ liệu tài chính từ Supabase, đổi tài khoản hay ghi đè database nguồn.

## Hiện trạng đã kiểm tra

| Ứng dụng | Frontend / server | Dữ liệu và tài khoản |
| --- | --- | --- |
| Faedra | HTML/CSS/JS, Node HTTP | SQLite, chưa có tài khoản |
| Perlora | Next.js 16.2.12, React 19.2.4, TypeScript | Supabase/PostgreSQL, Supabase Auth, RLS, trigger/RPC; 10 migration |
| Lexora | HTML/CSS/JS, Node HTTP | SQLite, tài khoản/session local; tiến độ, lịch ôn và nội dung học |

Lexora còn có content packs, từ điển, âm thanh, sách mở và giấy phép trong các thư mục riêng. Không đưa audio/PDF/model vào PostgreSQL hoặc coi sao lưu tiến độ là sao lưu đầy đủ các tài sản này. Không chuyển toàn bộ cache, venv, node_modules hoặc runtime vào repository.

## Thứ tự thực hiện

1. **Ghi nhận bản nguồn và khả năng phục hồi.** Kiểm tra thay đổi chưa commit; ghi nhận cấu trúc dữ liệu, chạy test nền và tạo bản sao lưu được kiểm tra phục hồi. Giữ nguyên hai thư mục nguồn PFM/Lexora trong lúc chuyển. Không di chuyển hoặc xóa project nguồn để tạo cấu trúc mới.
2. **Dựng workspace và chuyển Faedra.** Tạo cấu hình chung; chuyển UI Faedra sang React/TypeScript, giữ CSS/tài sản và toàn bộ thao tác công việc/app/sao lưu. Chạy bản mới ở cổng khác cho đến khi đối chiếu đạt.
3. **Chốt tài khoản và database chung.** Thiết kế định danh người dùng/gia đình, quyền cá nhân và quyền chia sẻ; chọn thư viện auth sau khi database đã được chốt. Không mặc định mọi dữ liệu tài chính được chia sẻ trong gia đình. Với dữ liệu cũ, có bảng ánh xạ ID và xử lý xung đột; không gộp tài khoản chỉ vì trùng tên.
4. **Đưa Perlora vào workspace.** Tái sử dụng React/TypeScript hiện có; tách thay đổi đường dẫn/build khỏi thay đổi backend. Sau đó mới chuyển phụ thuộc Supabase theo hướng đã chốt, giữ ngữ nghĩa số tiền, phân quyền, trigger số dư và nghiệp vụ chuyển/rút tiền.
5. **Chuyển Lexora.** Tách giao diện thành component React, chuyển logic có kiểm thử sang TypeScript; chuyển lớp lưu trữ và tài khoản. Giữ ID bài/câu hỏi, lịch sử làm bài, thời điểm ôn, tiên quyết bài học và đường dẫn tài sản. Không tính lại tiến độ theo cách làm mất ý nghĩa dữ liệu cũ.
6. **Kết nối và chuyển bản sử dụng.** Kiểm tra đăng nhập/quyền giữa app, liên kết điều hướng và lệnh chạy chung. Chỉ đổi URL mặc định sau khi các phép đối chiếu đạt; vẫn giữ đường quay lại bản cũ.

## Điều kiện nghiệm thu

- Build và chạy từng app bằng nền chung; không có bridge iframe hoặc chỉ bọc nguyên HTML rồi gọi đó là đã chuyển React.
- Faedra: giao diện desktop/mobile theo mẫu, thao tác công việc và sao lưu/khôi phục giữ đúng.
- Perlora: đối chiếu số tài khoản/giao dịch, tổng thu/chi và số dư từng tài khoản/từng loại tiền; thử thêm/sửa/xóa/chuyển/rút tiền; kiểm tra quyền truy cập chéo người dùng.
- Lexora: đối chiếu hồ sơ, lượt làm, hoàn thành bài, sổ tay và lịch ôn; mở được nội dung/âm thanh/sách; kiểm tra quyền giữa tài khoản.
- Thử phục hồi bản sao lưu vào database mới và xác minh dữ liệu, không chỉ kiểm tra rằng có tệp backup.
- Khi chọn local hoàn toàn, thử các chức năng cốt lõi với mạng ngoài bị ngắt; nêu rõ tài nguyên hoặc chức năng cần mạng còn lại.
- Không tuyên bố migration hoàn thành khi mới dựng được cấu trúc workspace.
