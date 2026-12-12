# Rà nội bộ phần đọc — 10/12/2026

Đợt rà ban đầu kiểm nội dung Aucora và bản danh mục đã lưu. Sau đó agent chính đã đọc **phần chữ hiển thị của hoạt động 6529** trên Study4 và gửi mô tả nội dung để agent Reading đối chiếu, biên soạn. Agent Reading không truy cập được IAB từ child session (inventory không có browser); không tự nhận đã xem tab nguồn. Chưa xem video/slides 6529, chưa đọc đề và lời giải các hoạt động khác. Không thay ID, đáp án cũ hoặc dữ liệu tiến độ.

## Hoạt động 6529 — phạm vi đã đọc và biên soạn

Nguồn: https://study4.com/courses/28/complete-toeic/learn/activities/6529/ — Tổng quan Part 5. Phần chữ do agent chính quan sát ngày 10/12/2026; video/slides chưa xác minh. Ví dụ và câu hỏi Aucora mới không dùng lại câu/nhãn hiệu nguồn.

| Tiểu mục chữ nguồn đã đọc | Aucora trước đợt này | Phần mới trong `study4-reading-source.ts` |
| --- | --- | --- |
| Thông tin chung: một chỗ trống, bốn lựa chọn, 30 câu 101–130, kiểm ngữ pháp và từ vựng | Có mô tả hoàn thiện câu; thiếu số câu, vị trí trong đề và cấu trúc đầy đủ | `reading-source-6529-format`: cấu trúc, mục tiêu và nhận diện bằng chứng |
| Từ loại: biến thể cùng gốc, chọn vai trò phù hợp; nguồn có một ví dụ trước danh từ | Có lý thuyết phân loại, ví dụ động từ nối | Phân tích cụm `a ___ response`, giải thích trung tâm danh từ và từng dạng nhiễu; bài mới về explanation/handled |
| Từ vựng: từ cùng loại khác nghĩa; nguồn có một ví dụ địa điểm | Có hướng đọc nghĩa/cụm; chưa diễn giải một ví dụ cùng loại đủ từng phương án | So sánh các địa điểm dựa chức năng trong câu; bài mới về nhận chìa khóa và phân biệt chứng từ |
| Ngữ pháp: thì, thể, dạng V/to V/V-ing; ví dụ nguồn would like + to V; có thể gồm đại từ, giới từ, liên từ, cấu trúc | Đã có các nhánh và câu luyện rải rác | Đối chiếu would like/enjoy/can, chỉ rõ vì sao cùng một hành động nhưng dạng thay đổi; luyện trắc nghiệm và tự gõ |
| Ôn tập: từ vựng hữu ích, ngữ pháp cơ bản, lặp quy tắc; ước lượng tỷ trọng từ vựng, Part 5–6 chiếm 46/100 câu Reading và lời khuyên nhắm 600 | Có lời khuyên chữa lỗi; thiếu giới hạn diễn giải tỷ lệ và điểm | `reading-source-6529-review`: sổ lỗi, học cụm, kiểm qua câu mới; 46 là số câu, không cam kết điểm; tỷ trọng từ vựng không cố định và không bỏ Listening/Part 7 |

Phần mới có 3 chặng, 14 câu (10 trắc nghiệm, 4 tự gõ), xuất qua `readingSourceSupplements['6529']` để agent chính nối sau các chặng cũ. Số câu chỉ mô tả lượng luyện, không chứng nhận đã xem video hoặc bao phủ bài nguồn chưa đọc. Chưa đổi catalog trong phần việc của agent Reading.

## Phạm vi có thể xác nhận

| Nhóm | Bài trong danh mục | Hoạt động nguồn | Key bổ trợ Aucora | Hoạt động chưa có key riêng |
| --- | ---: | ---: | ---: | ---: |
| Part 5 | 25 | 28 | 25 | 3 |
| Part 6 | 7 | 15 | 7 | 8 |
| Part 7 | 16 | 30 | 16 | 14 |
| Tổng | 48 | 73 | 48 | 25 |

48 key tạo 94 chặng, 576 câu. Các con số chỉ xác nhận cấu trúc hiện tại. Không chứng minh nội dung tương đương 73 hoạt động nguồn.

`lib/study4-catalog.ts` chọn nội dung theo `row.activities[0]`. Các hoạt động sau trong cùng bài được liên kết để mở trên Study4 nhưng chưa được ánh xạ riêng vào nội dung bổ trợ. Một bài Aucora có thể luyện kiến thức liên quan các hoạt động sau; mức độ đầy đủ vẫn chưa xác minh.

- Part 5: 7339, 7340, 7341.
- Part 6: 7342, 7343, 7344, 7345, 7347, 7348, 7349, 7350.
- Part 7: 7381, 7351, 7352, 7630, 7631, 7382, 7353, 7358, 7360, 7356, 7359, 7357, 7361, 7355.

## Vấn đề và thay đổi

1. **Đã sửa việc hiện bản dịch tiết lộ đáp án trước khi làm bài đọc.** `readingLesson()` dùng bản dịch đã hoàn thiện ý của cả văn bản, kể cả chỗ trống/câu chèn Part 6; UI trước đây luôn hiện bản dịch cùng ví dụ. Ví dụ `reading-6547-text-3` có câu dịch “Cần mang laptop”, chính là nội dung phương án đúng của câu [3]. UI nay chỉ hiện bản dịch của chặng bài đọc có `-text-` sau khi mọi câu của văn bản đã có đáp án lưu. API `study4View` trả chuỗi rỗng cho bản dịch chưa mở, kể cả chặng tương lai; chỉ mở sau đáp án cuối đã lưu, không tự ghi hoàn thành hoặc tiết lộ đáp án chấm của câu chưa làm. Ví dụ giảng lý thuyết và thẻ từ vẫn hiện bản dịch. Không thay đổi đáp án hoặc tiến độ.
2. **Part 6 đang gộp loại văn bản.** Chặng dưới key 7346 chứa ba văn bản hỗn hợp thay vì năm hoạt động riêng email/letter, article/review, advertisement, notice/information, memo. Cần đọc từng hoạt động nguồn 7346–7350 để lập bảng tiểu mục, rồi biên soạn đủ phần thiếu; không coi ba đoạn là năm bộ đã bao phủ.
3. **Part 7 nhiều văn bản chưa có luyện độc lập tương ứng key 7355.** Bài Aucora 7354 hiện có một bộ đơn, một bộ đôi và một bộ ba văn bản, mỗi bộ bốn câu. Cần kiểm nguồn để biết các dạng đối chiếu, độ dài, số câu và tình huống còn thiếu.
4. **Cần rà tính duy nhất của câu điền vị trí.** `reading-6557-text-1-2` chọn [C] cho câu yêu cầu trình employee ID khi nhận thẻ. [C] nằm giữa kiểm tên và báo lỗi, trong khi [B] nằm trước chỉ dẫn nhận thẻ; cần người biên soạn đánh giá lại mạch chỉ dẫn và tiền ngữ `it`. Đây là nghi vấn chất lượng đề, chưa đủ bằng chứng để sửa đáp án đã gắn tiến độ cũ. Tương tự các câu “lời cảm ơn/lời mở đầu” trong `reading-6557-text-3` cần xem liệu vị trí khác có chấp nhận được về diễn ngôn.
5. **Một số phương án nhiễu quá dễ loại bằng hình thức.** Ví dụ bài từ vựng trạng từ 9692 có `individually yesterday`, `already yesterday`, `remotely only tomorrow`; bài thì 7379 có `has open`, `has check`, `had operate`. Chúng giúp luyện cơ bản nhưng chưa thể đại diện độ khó/độ đa dạng của hoạt động nguồn. Bổ sung câu mới với phương án tự nhiên sau khi đối chiếu; giữ đáp án và ID cũ.

## Việc cần đọc trên nguồn khi đến phần Reading

- Part 5 6529, 6922, 6546, 6923: từng tiểu mục lý thuyết thực tế, ví dụ phân biệt, ngoại lệ và hướng giải; sau đó đọc riêng 7339–7341.
- Part 6 6547–6551: quy trình đọc liên câu, loại câu chèn, tín hiệu liên kết; đọc riêng 7342–7350 thay vì suy từ tên hoạt động.
- Part 7 6552–6559: phân biệt các loại câu hỏi bằng ví dụ thực tế, đặc biệt suy luận/hàm ý và điền câu; 6944–6950: đặc điểm từng thể loại, điều kiện và cấu trúc; 7354–7355: dạng một/nhiều văn bản.
- Với mỗi hoạt động, lưu bảng phạm vi theo ý đã diễn giải, không chép toàn văn bài/đề. Tách trạng thái “đã đọc nguồn”, “đã biên soạn” và “đã kiểm nội dung”.

## Kiểm tra

- `node --test apps/aucora/tests/study4-reading-expanded.test.js`: qua; chỉ kiểm cấu trúc, key, ID, lựa chọn, độ dài và sự hiện diện văn bản.
- `node apps/aucora/tests/study4-reading-translation-disclosure.test.js`: 3 test qua; render UI thật bằng React server, kiểm chưa làm/đã làm một phần/đã trả lời đủ và ví dụ lý thuyết; kiểm API với Store bộ nhớ, đáp án sai, reload và câu chưa làm.
- `node apps/aucora/tests/study4-reading-source.test.js`: 2 test qua; ID mới không trùng nội dung đọc cũ, đáp án đúng/sai được chấm đúng cho cả trắc nghiệm/tự gõ, giữ cấu trúc và các giới hạn lý thuyết trọng yếu của phần chữ 6529.
- Chưa kiểm trực tiếp trên trình duyệt bản đang chạy, chưa chạy typecheck/build trong phần việc này; agent chính tích hợp và kiểm chung.
- Bản dịch mới chỉ mở theo việc đã thử trả lời đủ câu, không đòi hoàn thành đúng hết; người học có thể dùng để tự chữa. Các trường đáp án chấm và lời giải từng câu vẫn chỉ trả về sau câu đó đã có phản hồi.
