# Kiểm thử trải nghiệm Lexora — 28/11/2026

Kiểm thử bằng thao tác người dùng trên web thật; luồng có ghi dữ liệu được kiểm tra ở server riêng dùng SQLite trong bộ nhớ. Không xóa/gộp hồ sơ hiện có.

## Ghi nhận trước khi sửa

| Vấn đề | Tái hiện / tác động | Trạng thái |
| --- | --- | --- |
| Hồ sơ trùng tên không phân biệt được | Hai ID khác nhau cùng hiện “Hồ sơ từ Lexora cũ”; chọn nhầm tiến độ | Đã sửa: hậu tố 1/2, thêm ngôn ngữ/mức; không xóa hồ sơ |
| Quá nhiều mức học chưa dùng được | Dropdown cho chọn A2–C2 và các Part chưa có bài, dẫn tới màn hình 0 bài | Đã sửa: chỉ cho chọn mức có câu luyện; hồ sơ cũ ở mức trống được gợi ý mức có bài, cần nhấn lưu để áp dụng |
| Hộp thiết lập cuộn trên cả viền | Scrollbar nằm sát góc bo; tiêu đề và nút lưu trôi khỏi màn hình | Đã sửa: khung ngoài không cuộn, nội dung cuộn bên trong, đầu/cuối cố định |
| Thiết lập dàn trải | Tạo hồ sơ, mục tiêu và công cụ dữ liệu cùng hiển thị dù chỉ muốn đổi ngôn ngữ/mức | Đã sửa: ba lựa chọn chính; tạo người học và mục tiêu/sao lưu trong phần mở rộng; ẩn chọn hồ sơ nếu chỉ có một |
| Thông báo tìm kiếm sai nguyên nhân | Tìm từ không tồn tại báo “Mức này chưa có bài” dù mức có 206 câu | Đã sửa: phân biệt không khớp tìm kiếm và mức thực sự trống; nhãn tìm kiếm theo thư viện/sách |
| Nút trạng thái trống khó thấy | Nút secondary trong khối tím có chữ trắng trên nền trắng | Đã sửa: chữ tím trên nền trắng; mở thiết lập chọn mức có bài; vô hiệu hóa kỹ năng 0 câu |
| Tiến độ tuần dùng số ngày toàn thời gian | Nhãn “tuần này” nhưng lấy `stats.days` | Đã sửa: đếm thứ Hai đến hôm nay; trang tiến độ vẫn giữ số ngày toàn thời gian |
| Thẻ tài liệu sát mép | Thêm nền/viền theo thiết kế nhưng vẫn giữ padding 0 của kiểu danh sách cũ | Đã sửa: padding 20px, khoảng cách 16px |
| Điều hướng phụ không có mục đang chọn | Lộ trình, ôn tập, thư viện không thuộc giá trị `data-nav` | Đã sửa: liên kết về mục Học/Luyện/Tài liệu tương ứng |
| Phản hồi lỗi trong hộp thiết lập khó thấy | Toast nằm ngoài modal; lỗi tạo hồ sơ không gắn với vùng đang thao tác | Đã sửa: vùng thông báo ngay trên nút lưu; kiểm tra tên rỗng/trùng trước khi tạo |
| Enter trong ô tên thực hiện sai việc | Gõ tên mới rồi Enter lại lưu mục tiêu và đóng hộp, không tạo người học | Đã sửa: Enter thực hiện Tạo hồ sơ riêng; xóa ô tên sau khi tạo thành công |

## Kết quả sau khi sửa

- 43 kiểm thử Node đã qua, gồm kiểm tra mới cho nhãn hồ sơ trùng, mức khả dụng và số ngày trong tuần.
- Thao tác trình duyệt thật ở 390×844 và 1440×900: mở/đóng modal, dropdown dài và bàn phím End/Escape, cuộn phần mở rộng, tiêu đề/nút lưu vẫn ở trong khung, không tràn ngang.
- Kiểm tra tên trùng có khoảng trắng: giữ nguyên số hồ sơ, báo ngay trong modal. Tạo hồ sơ hợp lệ: chuyển sang hồ sơ mới và đóng phần tạo người học.
- Luồng tìm không có kết quả → xóa từ khóa → luyện một câu → kiểm tra đúng → lưu câu → kết quả → sổ tay (1 câu) → tiến độ (1 lượt, 100%) hoạt động.
- Đổi sang Mandarin: chỉ thấy mức tiếng Trung có nội dung; thư viện và sách dùng đúng nhãn tìm kiếm, mục Tài liệu được đánh dấu đang chọn.
- Nghe MP3 local → đổi tốc độ → dừng: player báo trạng thái đúng. Không đổi tệp audio/PDF hoặc backend lưu trữ.
- Hồ sơ ở A2 trống → nút Chọn mức có bài học → gợi ý Pre-A1 → lưu → mở được bài học. Đóng hộp mà không lưu vẫn giữ thiết lập cũ.
- Luồng tiên quyết đã kiểm tra riêng: sau khi đạt bài 01, UI mở được Luyện bài này của bài 02. Không tái hiện lỗi, không sửa phần này.
- Enter trong ô tên sau sửa: tạo đúng hồ sơ mới, giữ modal mở và xóa giá trị ô tên.
- Sao lưu/khôi phục bằng nút UI và hộp chọn tệp: 14 hồ sơ giả được giữ nguyên, tạo thêm 14 hồ sơ khôi phục, chuyển vào hồ sơ khôi phục mới. Toàn bộ dữ liệu này chỉ nằm ở server kiểm thử trong bộ nhớ.

## Rà lại tên gọi sau phản hồi

Người dùng làm rõ rằng cách đặt tên khó hiểu. Đã đổi tên hiển thị, không đổi ID, ngôn ngữ, trình độ đã lưu hay tiến độ:

| Trước | Sau |
| --- | --- |
| Hồ sơ gia đình | Ai đang học? |
| Hồ sơ từ Lexora cũ · 1/2 | Tên theo nội dung đang học, ví dụ Ôn tiếng Anh cơ bản / Tiếng Anh A2 |
| Mức độ bài học | Bạn muốn học từ đâu? |
| Pre-A1 · Nhập môn | Mới bắt đầu (Pre-A1) |
| A1 | Cơ bản (A1) |
| Pinyin · Nhập môn | Học phát âm tiếng Trung (Pinyin) |
| Mandarin · Giao tiếp nền tảng | Giao tiếp tiếng Trung cơ bản |
| TOEIC · Part 5 | Ngữ pháp TOEIC (Part 5) |
| Luyện riêng | Luyện tập |
| Tài liệu học | Bài học |
| Ôn đến hạn | Ôn tập hôm nay |
| Thư viện kiến thức | Tra cứu và ôn bài |
| Sách và bản thu offline | Sách và bài nghe |
| Mục tiêu học tập / Thiết lập việc học | Cài đặt học tập |
| Khôi phục vào hồ sơ mới | Lấy lại tiến độ từ file |
| Lưu mục tiêu | Lưu thay đổi |

Tên người học do người dùng tự đặt vẫn giữ nguyên; tên mặc định do phiên bản cũ tạo được diễn đạt lại trên giao diện.

Phản hồi tiếp theo: bỏ cách gọi “Người học cũ (1)/(2)”; các bản lưu khác nội dung được đặt tên khác nhau theo ngôn ngữ/mức. “Kiểm thử giáo trình” hiển thị thành “Học thử giáo trình”.

## Giới hạn kiểm thử

Chưa thử trên điện thoại vật lý hoặc bằng screen reader. Không xóa/gộp hồ sơ có tên giống nhau vì đây là các ID và tiến độ riêng. Chặn trùng tên ở luồng tạo hồ sơ trên UI; khôi phục/migration vẫn giữ nguyên dữ liệu gốc. Kho bài cũ có nội dung vẫn truy cập được.
