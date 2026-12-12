# TOEIC Study4: phạm vi biên soạn trong Aucora

Danh mục đã đối chiếu đủ 228 bài, 786 hoạt động, 10 nhóm theo các trang phân trang của khóa Complete TOEIC. Từ vựng đã thu thập đủ 1.257 mục từ của 23 list (từ, từ loại, phiên âm). Bản chụp dữ liệu đối chiếu nằm ở `.test-artifacts/integration/study4-source-20261209/` trong workspace.

Nội dung mới do Aucora tự biên soạn: nghĩa theo ngữ cảnh, cụm từ, ví dụ và bản dịch, ghi chú cách dùng; lý thuyết ngữ pháp bổ sung; bài đọc, hội thoại, bài nói và tình huống chính tả mới. Không phải bản sao đề, bản thu, video hoặc toàn văn bài giảng Study4. Từ loại nguồn có thể chưa chính xác; các ghi chú giải thích những trường hợp như `criteria`, `born`, `wireless`, `the needy` thay vì coi nhãn nguồn là kết luận ngôn ngữ học.

Các phần mở rộng bám theo chủ đề trong danh mục. Chưa hoàn tất đối chiếu từng tiểu mục của toàn bộ bài giảng nguồn. Phiên ngày 10/12/2026 đã kết nối được trình duyệt và xác nhận Study4 vẫn đăng nhập. Không dùng số lượng câu hỏi để chứng nhận đã bao phủ toàn bộ lý thuyết hay đạt trình độ TOEIC.

## Đợt đối chiếu nội dung 10/12/2026

- Đọc nghĩa và ba ví dụ của mỗi từ trong List 1 và List 2: 110 mục từ. Với List 1 đã đọc các bài trắc nghiệm, dịch nghĩa/điền từ và 20 bảng tìm cặp; hai hoạt động nghe mới kiểm giao diện, chưa kiểm âm hay xác minh chấm nguồn. Không nộp đáp án hoặc bấm hoàn thành trên Study4.
- Đọc đầy đủ phần chữ của hoạt động 6473, 6474, 6498 và 6529: hai bài ngữ pháp đầu, tổng quan Part 1 và tổng quan Part 5. Video, slides, ảnh và audio chưa được xác minh đầy đủ.
- Nối 22 chặng mới với giải thích tiếng Việt, ví dụ nguyên gốc, phân tích lỗi và 205 câu luyện. List 1 bổ sung nghĩa thiếu, tự ghép đầy đủ các cặp và dịch nghĩa độc lập; List 2 bổ sung các nghĩa trừu tượng và vai trò từ loại chưa được minh họa đúng. Phần mới không thay ID, vị trí chặng hay hợp đồng chấm của các câu cũ.
- Bản dịch bài đọc ở các chặng văn bản chỉ mở sau khi trả lời đủ câu của văn bản; API cũng giấu bản dịch trước thời điểm đó.
- Bảng từng bài/hoạt động: `audits/STUDY4-SOURCE-COVERAGE-20261210.md` và `audits/study4-source-coverage-20261210.json`. Bảng từng từ: `audits/vocabulary-text-review-20261210.json`. Các trạng thái đọc chữ không chứng nhận đã phủ toàn bộ bài hoặc đã kiểm media.

Chưa hoàn tất khóa học: các bài còn lại vẫn cần đọc và đối chiếu thực tế. List 2 chưa đọc năm hoạt động luyện; mỗi thẻ hiện vẫn chỉ có một ví dụ mới, chưa tương đương ba ngữ cảnh ví dụ nguồn. Bài ghép mới dùng cách tự gõ ánh xạ, chưa có giao diện bấm ô như nguồn. Điểm tiếp tục từ vựng là hoạt động 6791.

## Luồng học

- 23 list từ vựng: thẻ học theo nhóm năm từ, nhận diện nghĩa, điền theo ngữ cảnh, ghép nghĩa, nghe nhận diện, tự viết theo câu và nghe chính tả. Mỗi mục từ có sáu nhiệm vụ.
- 18 bài ngữ pháp: giữ các bước và đáp án đã lưu, nối thêm 42 chặng với 336 câu mới; có quy tắc, ngoại lệ và phân biệt cách dùng.
- 44 bài Part 1–4: thêm 528 câu theo kỹ năng. Part 1 dùng hình minh họa nguyên gốc, chưa thay thế luyện ảnh thật. Part 2 chỉ có ba phương án nghe. Part 3–4 có hội thoại, bài nói và bảng thông tin; bản chép chỉ xuất hiện trong lời giải sau khi trả lời.
- 48 bài Part 5–7: bài đọc và câu hỏi nguyên gốc theo chủ đề, kèm bằng chứng và giải thích phương án nhiễu.
- 95 bộ chính tả: mỗi bộ gồm ba câu mới; điền từ có khung, chép ba câu riêng, rồi chép lại cả đoạn. Tên bộ nguồn chỉ xác định vị trí trong giáo trình; các đoạn luyện mới không phải bản thu của đề thi mang tên đó.

Chấm bài trên máy chủ. Câu tự viết chưa trả lời được lược các trường options, answer, explanation và acceptedAnswers của câu hỏi trong API; thẻ học vẫn có đủ nội dung để ôn lại. Chỉ mở chặng sau khi trả lời đúng đủ câu của chặng trước. Kết quả Aucora và Study4 lưu riêng. Các ID cũ được giữ; vị trí ở hướng dẫn trống cũ được chuyển sang bước đầu của bài bổ sung, không tạo kết quả hoàn thành.

## Âm thanh và kiểm tra

Kokoro ONNX chạy cục bộ; model/voice được kiểm tra SHA-256 theo `audio-models.json`. Bản thu đơn từ dùng giọng Anh; hội thoại dùng hai giọng. Bản thu từ dùng model INT8 đã có; phần bản thu câu bổ sung dùng model FP32 đầy đủ, giữ lại những bản INT8 hợp lệ đã tạo trước đó. Manifest ghi model thực tế của từng bản thu; bản ghép đoạn ghi các sourceAssets và sourceModelSha256. Cả đoạn chính tả ghép từ ba bản thu câu đã tạo. File WAV có địa chỉ theo hash cấu hình và checksum riêng. Trạng thái `generated-unreviewed` nghĩa là đã sinh và kiểm tra định dạng, chưa được người dạy kiểm âm độc lập; `queued` chỉ tồn tại trong quá trình chuẩn bị và không được coi là bản thu hoàn tất.

Lệnh kiểm tra tại `apps/aucora`: `node --test tests/study4*.test.js`. Kiểm tra media yêu cầu đủ file và checksum cho toàn bộ bài, không bỏ qua bản thu đang chờ. Các script tạo âm thanh hỗ trợ chạy tiếp từ manifest sau khi bị gián đoạn.
