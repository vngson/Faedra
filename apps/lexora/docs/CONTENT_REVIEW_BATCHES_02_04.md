# Đối chiếu batch 02–04 và hệ âm — 2026-11-28

Nội dung thực tế: en/zh-found-06…20 và en-phonetic-map/zh-pinyin-map. Bản hiện hành batch02/03/04 v1.0.1, bổ trợ hệ âm v1.0.0. Tất cả vẫn **AI tự đối chiếu, chưa được người duyệt độc lập**.

## Các điểm đã tự soát

| Chủ đề | Kiểm tra/giới hạn được giảng |
|---|---|
| Số/tiền/tuổi | teen/ty có nhiều dấu hiệu, trọng âm trong câu thay đổi; 0 đầu mã giữ nguyên; đơn vị tiền rõ; không dùng I have ... years |
| Mạo từ/số nhiều | Chọn theo âm: a university/an hour; children/people; không đặt a trước my; không tự thêm s cho danh từ lượng |
| Sở hữu/chỉ định | His/her phụ thuộc người sở hữu; last name/tên Việt không theo vị trí chữ; this/that cần ngữ cảnh gần/xa; these/those dùng số nhiều |
| Tồn tại và thời gian | There is/are theo danh từ; next to không bỏ to; at/on/in có ngoại lệ; every/next thường không thêm giới từ |
| Động từ thường | does/did trả động từ chính về nguyên dạng; be/can không thêm do; bất quy tắc và động từ trạng thái được nêu |
| Lượng/yêu cầu | Some trong lời mời hợp lệ; cannot khác không cần; could trong yêu cầu không nhất thiết quá khứ; không chấm nói mở |
| Thể/thời | Tiếp diễn có be; going to theo dự định/dấu hiệu; không dạy going to chắc chắn tuyệt đối hơn will |
| Mandarin câu hỏi | Từ hỏi ở vị trí thông tin thiếu; không thêm 吗 máy móc; trả lời 有 bằng 有/没有; 哪 với lượng từ |
| 二/两 và giờ | 二 trong mã/chục/thứ tự; 两 trước lượng từ và đọc 两点; 几 không có giới hạn cứng dưới 10; thiếu buổi không tự đổi 24h |
| 有/在/的 | Vật đã biết 在 nơi; nơi 有 vật; 没有 phủ định sở hữu hiện tại; người sở hữu trước 的; quan hệ thân thuộc có thể lược 的 |
| Năng nguyện | 会 kỹ năng, 能 điều kiện, 可以 cho phép trong phạm vi; ghi nhận chồng lấn/đa nghĩa, không bảng dịch một-một |
| 不/没/了 | Không phân chia chỉ theo quá khứ/hiện tại; 没有 có thể hiện tại; 了 không là thì quá khứ bắt buộc; 不喝咖啡了 nói thay đổi |
| 比/很 | 很 không luôn nhấn “rất”; A比B贵 khác mô tả A很贵; 不比 không khẳng định chắc bằng nhau |
| Hanzi | Số chữ khác số từ; bộ thủ khác mọi bộ phận nhìn thấy; không gán chuyện nhớ thành lịch sử tạo chữ; 口 3 nét, 木 4 nét với thứ tự cụ thể |
| Pinyin/IPA | Bản đồ âm đầy đủ nhóm cơ bản, giới hạn biến thể giọng/hệ đếm; ü sau n/l; jun thuộc ün khác gun thuộc uen; iu/ui rút gọn; ng không thêm g tắc |
| Đọc nhiệm vụ | Phân biệt giờ cũ/mới, người A/B, mã/số lượng, hội thoại/bài đọc là tình huống riêng; 不用/không cần không đồng nghĩa bị cấm |

Nguồn để đối chiếu: [British Council A1–A2](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2), [Wheatley/MIT OCW](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/pages/online-textbook/part-i-introduction-units-1-4-character-lessons-1-3/), [MIT Pinyin](https://web.mit.edu/jinzhang/www/pinyin/tones/). Không nhập nguyên bài tập/bản thu của nguồn.

## Chỉnh sửa trong v1.0.1

- Batch02: đổi câu dẫn nhập water thành yêu cầu điền be rõ ràng; không bắt đổi một is đã đúng.
- Batch03: đáp án cấm ăn trong thư viện chỉ nói “ăn”, không mở rộng thành cấm uống khi văn bản không nêu; chấp nhận yòubian/yòubiān trong câu tương ứng.
- Batch04: hội thoại mua sách dùng bookshop, thêm từ/ví dụ; bài ôn dùng was cold đã giảng, tránh quá khứ tiếp diễn chưa dạy. Tách điểm nét chấm khỏi nghĩa 点 giờ trong canonicalSenseId, dạy 打电话 như một từ/cụm thay gộp nhiều nghĩa 打.
- Bản trước lưu archive; giữ toàn bộ ID câu hỏi để không phá lịch sử. Không sửa cùng version đã import.

## Cần duyệt tiếp

- IPA từng mục và biến thể vùng; Pinyin thanh nhẹ, phân từ, tên riêng, cách đọc trong ngữ lưu; độ tự nhiên ví dụ/nhịp hội thoại.
- Từ mới và cấu trúc trong đoạn đọc cần gloss đầy đủ hơn cho người mới hoàn toàn; tên nét/chữ không thay hướng dẫn viết trực tiếp.
- Audio Kokoro là giọng tổng hợp chưa được người nghe duyệt. Đặc biệt không dùng âm đọc Pinyin bằng chữ Latin/mixed script để chấm phát âm; các passage đó cần xử lý tay.
- Quiz đúng và đủ trường không phải kiểm định ngôn ngữ. Mốc 20 bài/200–300 từ đạt về số lượng biên soạn, chưa chứng minh trọn chuẩn Pre-A1/A1/HSK.
