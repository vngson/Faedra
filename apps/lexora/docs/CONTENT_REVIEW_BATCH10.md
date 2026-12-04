# Rà nội dung Mandarin batch10 — 2026-12-02

`foundation-batch-10` v1.0.0 có **5 bài, 50 mục từ theo bài/50 ví dụ có Pinyin và dịch, 20 mục giảng, 10 đoạn nghe–đọc có Pinyin/dịch, 53 câu luyện**. Các từ gặp lại là ôn trong tình huống mới, không cộng thành 50 từ hoàn toàn mới. Trạng thái AI tự đối chiếu, chưa ánh xạ một cấp HSK.

| Bài | Nội dung và điều cần phân biệt |
|---|---|
| zh-found-36 | 被 đổi góc nhìn sang vật/người chịu tác động; đối chiếu 把 mà giữ vai tác nhân. Có ví dụ tiêu cực, trung tính, tích cực; không bịa người làm khi tác nhân bị lược. |
| zh-found-37 | 越来越 nói xu hướng theo thời gian; 越…越… nối hai mức độ. Tốc độ tăng không bảo đảm lỗi giảm; không suy quan hệ nhân quả phổ quát từ một quan sát. |
| zh-found-38 | 又 kể lần tái diễn đã/đang được coi là thực; 再 dùng cho yêu cầu, kế hoạch hoặc trình tự. Nêu rõ ngoại lệ 又要… tương lai và 没再… quá khứ. |
| zh-found-39 | 就/才 đánh giá giờ/thời lượng theo kỳ vọng. Giữ đúng giờ thực tế và giờ hẹn; không dạy tám giờ luôn sớm hoặc 才 luôn cấm 了. |
| zh-found-40 | Ôn nhiệm vụ mới: tìm ô đã tự cất, buổi gặp gia đình, người làm vỡ cốc/người sửa đèn, giờ đến và kế hoạch chuẩn bị lần sau. |

Tiên quyết zh-found-35, nối tuần tự đến40; order36…40. Bốn bài10–11 câu, bài ôn12 câu. Mỗi bài có một đoạn nghe và một đoạn đọc riêng; không lấy dữ kiện xuyên văn bản. Câu sắp xếp Hanzi nhận cả viết liền và có khoảng trắng theo token. Bài39 nêu rõ cuộc hẹn buổi sáng để đáp án 09:00/09:30 không phụ thuộc phỏng đoán AM/PM.

## Nguồn đối chiếu và giấy phép

- [Oxford CTCFL](https://www.ctcfl.ox.ac.uk/materials_lang-work_grammar-database_grammar-database1/): mục bị động, 越…越…, 就/才. Alias `oxford-grammar-advanced` đã có. Chỉ tham khảo sự phân tích chức năng; không tải/copy bài tập. Chưa coi trang này có giấy phép mở để phân phối nội dung.
- [MIT Learning Chinese Unit8](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/3fb7ed18b72df30602aba28f4e94abe6_MITRES_21G_003S11_unit08.pdf): mục8.1 phân biệt 再 cho bước/lần được dự kiến và 又 cho sự việc đã hoặc được nhìn như sẽ tái diễn. Đối chiếu này hỗ trợ tránh mẹo “又 chỉ quá khứ”.
- [MIT Unit10](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/d8ba98f52de3d20fe7096e9f1fb74839_MITRES_21G_003S11_unit10.pdf): tham chiếu phần bị động; alias `mit-learning-chinese-2011` sẵn có. Không sao chép tình huống hoặc bài tập nguồn.

MIT bản gốc đã được phiên trước tải có attribution/CC-BY-NC-SA-4.0; batch này không thêm tài sản hoặc bản dịch nguyên chương. Ví dụ/bài giảng/câu hỏi Lexora mới do AI tự biên soạn. Khi một nguồn mô tả quy tắc nhập môn quá gọn, bài không nâng nó thành luật phổ quát: đặc biệt không suy 才 cấm mọi vị trí 了 hoặc 被 chỉ nêu sự việc xấu. Không dựa bản sao sách thương mại hay câu trả lời diễn đàn để tạo answer key.

## Kiểm đã chạy và phạm vi

- Script `py -X utf8 scripts/author-mandarin-batch10.py` xuất pack riêng, không import DB, không cập nhật registry/inventory chung hoặc chạy audio.
- Node `validatePack` với objective hiện hành và batch09: đạt. Kiểm ID, tham chiếu, nội dung giảng, câu hỏi, đáp án hợp lệ.
- 145 phép chấm mọi lựa chọn/đáp án được chấp nhận và biến thể NFD; kiểm token ordering ghép đúng; mọi ví dụ/đoạn có Pinyin: đạt.
- AI tự rà đầy đủ Pinyin, bản dịch, dữ kiện thời gian, đáp án/phương án nhiễu. Đã làm rõ “giờ hẹn sáng”, bỏ cách diễn đạt quá cứng về vị trí thời gian với 就, và giữ người được khen là Tiểu Lâm trong ví dụ bị động tích cực.
- Chưa chạy browser smoke hoặc audit toàn kho: root thực hiện sau tích hợp. Không tạo lượt học cho gia đình.

Chưa có kiểm âm học bằng tai/người bản ngữ; audio mới chưa được tạo trong nhiệm vụ này, pack vẫn `browser-fallback-unverified`. Chưa có bằng chứng hiệu chỉnh độ khó hoặc hiệu quả học, không gắn human-reviewed/certification.
