# Rà A2 batch02 — 2026-12-02

Pack `a2-batch-02-1.0.0.json` có 5 bài en-a2-06…10, order36…40, nối en-a2-05; 20 mục giảng tiếng Việt, 50 mục từ/ví dụ có IPA broad en-GB và dịch, 5 mục ngữ pháp có ngoại lệ/lỗi Việt, 10 đoạn nghe/đọc có dịch và 60 câu đóng. Nội dung mới, không chép bài tập nguồn. Chưa chứng nhận phủ toàn A2 hoặc được người dạy duyệt.

| Bài | Đánh giá thực tế |
|---|---|
| 06 | Phân biệt lịch hẹn, dự định và lời sẽ làm; cấu trúc will/going to/tiếp diễn; không chấm sai biến thể tương lai chỉ dựa từ khóa. |
| 07 | Điều kiện có thể xảy ra, hiện tại đơn trong if, đảo hai vế, can/mệnh lệnh và unless; không biến phương án thành sự thật. |
| 08 | Loại danh từ, a few/a little, few/little, vị trí too/enough; tính lượng thiếu từ công thức và số người. |
| 09 | Because/so và although/but; chống chuyển nguyên cặp tiếng Việt/Trung sang tiếng Anh; phân biệt chậm với hủy. |
| 10 | Ôn hai tình huống độc lập về giờ, thời tiết, đồ cần/đã có, lời sẽ giúp, lý do và việc chưa hoàn tất. |

AI đã tự rà toàn bộ câu giảng, IPA, ví dụ/dịch, thông tin hai đoạn và đáp án/phương án nhiễu. Đã kiểm số học nước/ghế/đường, mốc sáng–chiều và trật tự ghép từ. Giữ ai-authored-checked; không có independent/human review hoặc kiểm định hiệu quả học.

Kiểm đã chạy riêng batch: validatePack với inventory hiện có; chấm mọi phương án MCQ; mọi đáp án chuỗi ở NFC/NFD; kiểm đáp án ordering dùng đúng đa tập token. Đạt 5 bài/60 câu. Parent sẽ thực hiện import toàn kho, kiểm lộ trình, browser và cập nhật coverage; không báo các bước đó như đã làm tại đây. Không ghi DB gia đình, không thay ID cũ hoặc audio manifest.

Nguồn sơ cấp tham chiếu (registry đề xuất ở `content/audits/a2-batch02-sources.json`): [British Council future forms](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous), [conditionals](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/conditionals-zero-first-second), [quantifiers](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/quantifiers-few-a-few-little-a-bit), [conjunctions](https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/conjunctions-or-so-because-although), [Cambridge adjective position](https://dictionary.cambridge.org/grammar/british-grammar/adjectives-before-nouns) và [too](https://dictionary.cambridge.org/grammar/british-grammar/too). Không giả định giấy phép tái phân phối; chỉ diễn giải kiến thức bằng nội dung mới. Hai trang Cambridge chỉ đọc được trích giải thích qua kết quả tìm kiếm chính thức; full fetch không thành công. Không nhập tài sản nguồn nên checksum nguồn null, không bịa checksum. Nhãn A2 là phạm vi nội bộ Lexora; nhóm B1–B2 trên một trang tham khảo không tự chuyển thành mapping chuẩn cho bài.

Audio lúc biên soạn còn browser-fallback-unverified. Không có nghe duyệt phát âm. Các từ ôn lại vẫn là lượt dùng trong ngữ cảnh, không quảng cáo 50 từ hoàn toàn mới. Sense đã tách khi headword trùng nhưng chức năng khác (so kết quả, too quá mức, pack động từ, space chỗ trống…).
