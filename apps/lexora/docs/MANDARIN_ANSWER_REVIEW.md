# Đối chiếu đáp án tiếng Trung — 28/11/2026

Người học phản ánh trường hợp âm “ma có gạch ngang” nhưng đáp án hiển thị “má”. Đã đối chiếu câu `zh-found-01-q01` trong dữ liệu và các lượt làm gần đây.

- Câu gốc hỏi **thanh 2**. Đáp án `má` đúng; `mā` là thanh 1. Không đổi đáp án để chấp nhận sai thanh.
- Chữ `马` (ngựa) ở câu kế tiếp cần `mǎ`, thanh 3; không đồng nhất với `mā` hoặc `má`.
- Câu về vận mẫu hỏi phần vần của âm `mā`: đáp án `a`; `m` là phụ âm đầu.

Đối chiếu ký hiệu thanh: [MIT — Mandarin Tones](https://web.mit.edu/jinzhang/www/pinyin/tones/) trình bày thứ tự `mā má mǎ mà` cho bốn thanh.

## Đã chỉnh

`foundation-batch-01` v1.0.2, bài `zh-found-01` v1.0.2:

- Viết rõ thanh 2 là giọng đi lên ngay trong câu hỏi.
- Giải thích đối chiếu gạch ngang/dấu sắc/dấu hình v/dấu huyền và số thanh.
- Câu nhập chữ 马 có thêm nghĩa “ngựa”; giải thích phân biệt `mǎ`, `mā`, `má`.
- Giải thích “phần vần (vận mẫu)” bằng từ dễ hiểu.
- Giữ nguyên ID, thứ tự lựa chọn, đáp án, tiến độ và lịch sử. Lưu bản v1.0.1 trong `content/archive`; cập nhật script biên soạn để không sinh lại câu cũ.

## Kiểm tra và giới hạn

Có kiểm thử đáp án thanh 2, âm 马, Unicode tổ hợp và vận mẫu. Đây là đối chiếu các câu được nêu, không phải xác nhận toàn bộ 329 câu tiếng Trung đã được giáo viên hoặc người bản ngữ duyệt. Các khác biệt về cách trả lời ở bài khác cần kiểm tra riêng theo đúng câu và ngữ cảnh.
