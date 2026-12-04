# TOEIC Part 6 · batch đầu — 2026-12-02

Pack: `content/packs/toeic-part6-batch-01-1.0.0.json`. Mới có phần mở đầu, **chưa phủ toàn bộ Part 6**, chưa được hiệu chỉnh độ khó/điểm và không phải đề ETS.

| Bài | Nội dung được dạy và đánh giá |
|---|---|
| en-toeic6-01 | Email tập huấn: V3 sau has, cụm danh từ a short briefing, câu nối danh tính/thẻ nhân viên, reply to an email. Phân biệt giờ tới với giờ bắt đầu. |
| en-toeic6-02 | Dịch vụ khách hàng: available, bị động will be issued, lựa chọn thay thế/hoàn tiền, quan hệ hệ quả. Điều kiện nhận lại đèn trước hoàn tiền. |
| en-toeic6-03 | Văn phòng sửa sang: chọn câu giới thiệu bố trí thay thế để nối This temporary arrangement; your documents, mệnh lệnh bring, until với trạng thái mở cửa. |
| en-toeic6-04 | Đổi lịch: from…to…, them chỉ diễn giả, not…yet, câu yêu cầu xác nhận số người; tách ngày cũ, ngày mới, giờ và hạn trả lời. |
| en-toeic6-05 | Ôn bốn văn bản mới: mượn thiết bị, quán đóng sửa sàn, giao đèn, họp tình nguyện viên. Có 16 chỗ trống, bốn mỗi văn bản; tất cả bốn lựa chọn. |

5 bài có 20 mục giảng tiếng Việt, 50 mục từ/nghĩa theo bài với IPA broad en-GB và 50 ví dụ/bản dịch; năm mục ngữ pháp có cấu trúc/cách dùng/ngoại lệ/lỗi Việt; năm hội thoại hỗ trợ và năm bài đọc có bản dịch. Tổng 68 câu: **32 câu đúng kiểu text completion** có trường `examFormat: original-part6-four-options`, 36 câu hỗ trợ ngữ pháp/từ/nghe/đọc. Không tính các câu bổ trợ vào số chỗ trống của đề ôn16câu.

Mọi câu Part6 thực sự có type reading và toàn văn bài đọc tương ứng ở trường passage; người học luôn nhìn được ngữ cảnh, không biến Part6 thành điền một câu rời. Các hội thoại nghe chỉ hỗ trợ từ và tình huống, không mô tả chúng là bài thi nghe Part6. Cả năm bài đọc có `audioStatus: not-applicable-gapped-exam-reading`; không đưa văn bản có ký hiệu [1]… vào TTS rồi gọi là audio đề thi. Hội thoại bài ôn là mượn laptop, thời hạn trả và ngoại lệ phí; hai câu nghe kiểm thông tin thật trong hội thoại, không dùng câu hỏi về disclaimer để tăng số bài tập.

## Đối chiếu nguồn và quyền sử dụng

Đã đọc [IIBC official format](https://www.iibc-global.org/english/toeic/test/lr/about/format.html), [ETS test content](https://www.ets.org/toeic/about/listening-reading.html). IIBC nêu Part6 gồm16câu, bốn câu mỗi văn bản, lựa chọn có thể là từ/cụm/câu. IIBC cũng nêu bản quyền ETS và việc sao chép directions/sample tests cần được cho phép. Vì vậy pack chỉ đối chiếu sự thật về định dạng; không sao chép đề, hướng dẫn nguyên văn, audio hoặc asset chính thức. Mọi tình huống, ví dụ, phương án và diễn giải tiếng Việt tự viết. Hồ sơ đề xuất để root nhập registry ở `content/audits/toeic6-sources.json`; checksum nguồn null vì không có tài sản nào được nhập.

## Tự rà và kiểm kỹ thuật

- AI đã đọc lại 20 mục giảng, 50 ví dụ/phiên âm/dịch,10đoạn,68câu và tất cả phương án. Giữ trạng thái `ai-authored-checked`; **không có người duyệt độc lập**.
- Đã sửa độ mơ hồ: văn bản quán cà phê ghi rõ không thể đặt đơn mới khi đóng cửa, để before/during có dữ kiện phân biệt; câu request gắn với for a replacement để không lấy một danh từ số nhiều khác làm đáp án cũng hợp lệ.
- `validatePack` với objective hiện hành đạt;202phép kiểm lựa chọn/đáp án chấp nhận đạt; mọi câu đọc khớp chính xác passage của lesson,32câu thật đều có bốn phương án. Các câu sắp xếp có please chấp nhận vị trí lịch sự đầu/cuối khi giữ nguyên token.
- Root rà độc lập AI: sửa phương án nhiễu brief (có nghĩa danh từ hợp lệ) thành briefings; nêu rõ Friday morning cho giờ nghe; thay ba drill lặp đáp án chỗ trống bằng hạn by/until, mệnh đề once ở tương lai và hòa hợp chủ ngữ số nhiều. Rà này vẫn là AI, không phải human review.
- Các canonical sense cho issue động từ hoàn tiền, request danh từ và register động từ được tách để tránh gộp sai nghĩa thông dụng khác. Các từ lặp giữa bài là ôn, không phải từ mới độc lập.
- Root sẽ tích hợp inventory/source, chạy audit toàn kho, tests và browser smoke trước khi báo nội dung đã sẵn sàng. Subagent không nhập runtime DB, không tạo attempts gia đình, không chạy audio writer.

## Còn thiếu

Chưa có nghe duyệt audio, thử người Việt mới học, hiệu chỉnh độ khó, phạm vi từ vựng/toàn bộ tình huống Part6 hoặc quy đổi điểm. Cần thêm thông báo, memo, thư dịch vụ, bài giới thiệu sản phẩm, nhiều liên kết tham chiếu xa và cumulative review khác trước khi đánh giá đủ blueprint.
