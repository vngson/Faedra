# Rà nội dung nghe và chính tả Aucora — 10/12/2026

Phạm vi ban đầu: đọc mã nội dung, danh mục cục bộ và chạy kiểm tra tự động. Sau đó agent chính đã đọc trực tiếp toàn bộ phần chữ của hoạt động **6498 — Part 1 Tổng quan**, cung cấp tóm tắt nội dung để biên soạn. Agent con không có browser surface (`browsers: []`), nên không tự mở được tab; đây không phải bằng chứng tài khoản chưa đăng nhập. **Chưa nghe bản thu nguồn, chưa xem kỹ ba ảnh nguồn, chưa xác minh video/slides và chưa kiểm âm thủ công.** Danh mục không chứng minh phạm vi lý thuyết hay bài tập nguồn đã được bao phủ. Giữ nguyên code nội dung cũ, ID, đáp án và DB; chỉ thêm module bổ trợ và test mới.

## Phần đã đối chiếu chữ nguồn và đã biên soạn

| Bài / tiểu mục nguồn | Aucora trước lượt này | Bổ sung nguyên gốc trong `study4-listening-source.ts` | Trạng thái |
| --- | --- | --- | --- |
| 6498 / thông tin chung | Có giới thiệu ảnh và bốn câu mô tả nhưng chưa giải thích đầy đủ điều kiện thi | Chặng `listen-source-6498-format`: sáu câu 1–6, bốn mô tả nghe không in, một lượt nghe trong thi, yêu cầu chọn câu khớp toàn bộ; phân biệt lượt kiểm tra/lượt chữa | Đã đọc phần chữ qua agent chính; không chứng nhận đã xem/nghe media |
| 6498 / ba dạng ảnh | Có bài minh họa người/vật nhưng chưa dạy đủ cách phân loại tại Tổng quan | Chặng `listen-source-6498-picture-types`: ảnh người, vật/cảnh, kết hợp; kiểm hành động/tân ngữ/trạng thái/vị trí; không ép đáp án tả người khi ảnh có người | Đã đọc phần chữ và các bản chép ví dụ nguồn qua agent chính; ví dụ mới dùng cảnh khác, không chép câu đề |
| 6498 / quy trình làm bài | Có hướng dẫn nghe tổng quát | Chặng `listen-source-6498-process`: nhận dạng, quan sát, dự đoán từ linh hoạt, nghe hết câu và đủ A–D, loại trừ theo chi tiết, ghi nguyên nhân khi chữa | Đã đối chiếu phần chữ; 12 câu mới của ba chặng là bài phân tích kiến thức bằng chữ, không tính thành 12 bài nghe |
| 6499–6501 và bài luyện 7313–7315, 9832 | Nội dung bổ trợ cũ | Chưa thay đổi | Chưa đọc nội dung nguồn trong lượt này |

Agent chính chịu trách nhiệm nối `listeningSourceSupplements['6498']` sau các chặng cũ của bài `s4-6498`, không thay đổi đáp án/ID/chặng cũ hoặc chèn chặng bắt buộc trước vị trí học đã lưu.

## Kết quả cần xử lý

| Nội dung | Bằng chứng trong Aucora | Khoảng thiếu / bước đối chiếu tiếp |
| --- | --- | --- |
| Chủ đề hội thoại Part 3 | `study4-listening-expanded.ts:404` gom vào một mục `6927`, một đoạn lý thuyết và 12 câu nhận diện chủ đề. Inventory của bài “Chủ đề các cuộc đối thoại” có tám hoạt động lý thuyết: 6927–6934, gồm General Office Work, Personnel, Business/Marketing, Event/Project, Facility, Shopping/Service, Order/Delivery, Housing, rồi bài tập 7626. Catalog chỉ lấy hoạt động đầu để chọn phần bổ trợ. | Chưa có tám phần dạy riêng tương ứng tám tiểu mục. Đặc biệt không có mục dạy riêng Housing hoặc Business/Marketing. Cần đọc từng hoạt động nguồn, lập mục tiêu và biên soạn đủ nhóm ngôn ngữ/tình huống trước khi đánh dấu bao phủ. |
| 95 bộ chính tả | `study4-dictation-expanded.ts:18–19` lấy `row.activities[0]`, gán một tình huống mới ba câu. Inventory có 380 hoạt động: mỗi bộ đủ Part 1, 2, 3, 4. Mỗi bộ Aucora hiện có ba chặng, 7 nhiệm vụ trên cùng ba câu. | Mới có nội dung bổ trợ cấp bộ, chưa có nội dung tương đương từng Part nguồn. Không được suy 665 nhiệm vụ là đã bao phủ 380 hoạt động hoặc 95 bộ đề. Cần đọc từng Part, thống kê số đoạn/câu và mục tiêu, rồi biên soạn nguyên gốc theo phạm vi đó. Giữ nguyên ID/đáp án cũ, thêm chặng/ID mới. |
| Ngôn ngữ lời giải nghe | Nhiều dòng evidence của Part 1, Part 3 và Part 4 viết bằng tiếng Anh. Kiểm tra đầu dòng lời giải trong runtime tìm được ít nhất 334/528 câu hoàn toàn ASCII ở dòng đầu; đây là chỉ báo, không phải bộ phân loại ngôn ngữ. Ví dụ `listen-6925-*` giải thích vai trò bằng tiếng Anh; Part 3 thêm cùng một câu phủ định chung cho mọi nhiễu ở dòng 413. | Chưa đáp ứng nhất quán yêu cầu giải thích tiếng Việt dễ hiểu. Cần dịch/viết lại lời giải có bằng chứng cụ thể, giải thích từng nhiễu theo lý do thật. Giữ nguyên prompt, options, answer, ID và văn bản audio để bảo toàn tiến độ/media. |
| Độ đa dạng Part 3/4 | Runtime có 12 bản hội thoại và 12 bài nói. Part 3 dùng lại 12 hội thoại cho 11 bài (132 câu); Part 4 dùng 12 bài nói cho 15 bài (180 câu). `study4-listening-expanded.ts:407–415,635–652` thể hiện việc dùng lại. | Dùng lại để luyện từng kỹ năng có giá trị, nhưng người học đã nghe/đọc lời giải ở bài trước có thể nhớ nội dung. Chưa có tập hội thoại/bài nói mới dành riêng cho kiểm tra tổng hợp. Chưa có hội thoại ba người trong dữ liệu hiện tại; cần kiểm nguồn trước khi xác định phạm vi cần bổ sung. |
| Ảnh Part 1 | Có 12 SVG nguyên gốc dùng lại trên năm bài. Mã và test xác nhận rõ là hình minh họa, không phải ảnh chụp. | Chưa thay thế luyện quan sát ảnh thật; chưa đối chiếu chi tiết bài giảng và ảnh nguồn. Nhiều nhiễu rất dễ loại (vật nằm trong vật khác, vật bay trên mái), nên chưa đại diện độ gần nghĩa của đề thực tế. |
| Lý thuyết từng bài | Hàm `install` tạo hai chặng; chặng đầu có đoạn lý thuyết riêng, chặng sau dùng chung hướng dẫn chữa lỗi. Ví dụ chung của nhiều bài Part 3/4 không đổi theo kỹ năng. | Độ dài đoạn và số câu không chứng minh có đủ tiểu mục. Phải đọc nguồn để kiểm các cấu trúc, trường hợp đặc biệt, bẫy ngôn ngữ và ví dụ mà mỗi bài cần dạy. |

## Kiểm tra đã thực hiện

Chạy tại `apps/aucora`:

```sh
node --test tests/study4-listening-expanded.test.js tests/study4-dictation.test.js tests/study4-media.test.js
```

Ba file kiểm tra đều qua, exit code 0. Kiểm tra bao gồm liên kết câu hỏi/audio, số lượng và tính duy nhất của ID, đáp án hợp lệ, chấm chính tả mẫu, file WAV/checksum và 1.877 bản thu theo manifest. Có cảnh báo môi trường `Failed to create stream fd: Operation not permitted`; không làm các kiểm tra thất bại.

Sau bổ sung chữ nguồn 6498, `node --test tests/study4-listening-source.test.js` và `pnpm typecheck` đều qua, exit code 0. Test mới kiểm các mục tiêu nội dung then chốt, không trùng ID cũ, mọi đáp án đúng/sai qua bộ chấm hiện có và bảo đảm bài phân tích chữ không mang `audioId` giả. Chưa chạy production build riêng ở agent con; agent chính thực hiện sau tích hợp.

Đếm trực tiếp từ module: 44 bài nghe, 88 chặng, 528 câu, 240 audio jobs nghe; 95 bộ chính tả. Các bản thu vẫn mang trạng thái `generated-unreviewed` đúng với giới hạn hiện tại. Chưa xác nhận phát âm, nhịp nói, âm lượng, độ dễ hiểu hay sự khớp nghe thực tế của từng file.

## Thứ tự kiểm nguồn khi tới phần nghe

1. Part 1 từ Tổng quan đến Practice Zone: đọc lý thuyết, ghi toàn bộ tiểu mục và cấu trúc mô tả; ghi riêng phạm vi luyện ảnh thật.
2. Part 2: kiểm từng loại câu, kiểu phản hồi gián tiếp và bẫy; không chỉ so khớp tiêu đề.
3. Part 3: kiểm từng kỹ năng rồi đọc đủ tám tiểu mục chủ đề 6927–6934, không gộp thành một dòng.
4. Part 4: kiểm từng kỹ năng và sáu dạng bài nói; tách yêu cầu lý thuyết khỏi số lượng luyện tập.
5. Chính tả: mỗi bộ có bốn hàng Part 1–4 trong bảng phạm vi; chỉ đánh dấu đã đối chiếu khi đọc/nghe nội dung thực tế của đúng Part đó.

Chỉ phần chữ 6498 ở bảng đầu được nâng trạng thái đã đối chiếu, dựa trên việc agent chính đọc nguồn trực tiếp. Các phát hiện rà mã còn lại không được nâng thành đã đối chiếu nguồn. Không sửa DB hoặc khôi phục đè DB đang chạy để kiểm tiến độ; kiểm phục hồi trên bản sao riêng sau khi agent chính tạo checkpoint.
