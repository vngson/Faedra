# Rà nội dung Mandarin batch09 — 2026-12-02

Pack `foundation-batch-09` v1.0.0 bổ sung **5 bài thật, 50 mục từ theo bài/50 ví dụ, 20 mục giảng, 10 đoạn nghe–đọc và 53 câu luyện**. Toàn bộ ví dụ và đoạn nghe/đọc có Pinyin và bản dịch tiếng Việt. Không coi các từ ôn lại hoặc các tổ hợp 来/去 là vốn từ mới độc lập. Không gán một cấp HSK.

| ID | Mục tiêu, nối tiếp bài trước |
|---|---|
| zh-found-31 | 从…到… nêu tuyến; 离 nêu khoảng cách; đơn vị mét/ki-lô-mét khác thời gian. Giữ giới hạn số ước lượng và thời gian chờ chưa biết. |
| zh-found-32 | Xác định người cho, người nhận và vật; 给 trước hành động; 送给/借给/还给 và cách đọc 还 huán khác hái. |
| zh-found-33 | Hướng vào/ra/lên/xuống và điểm nhìn 来/去. Bối cảnh nêu rõ người nói ở đâu; không ép một đáp án khi thiếu điểm nhìn. |
| zh-found-34 | 把 với vật cụ thể và cách xử lý/kết quả; 没/没有/别, 能 đứng trước 把 trong các mẫu được giảng; không biến “vật thường xác định” thành luật tuyệt đối. |
| zh-found-35 | Nhiệm vụ nhiều bước: tuyến, tầng đã sửa, người nhận, vật cuối cùng ở đâu; phân biệt yêu cầu với việc đã hoàn tất. |

Tiên quyết đầu là zh-found-30; tiếp nối tuần tự đến35, order31…35. Có 4 bài10–11 câu và bài ôn12 câu. Lời thoại và bài đọc mỗi bài là hai bối cảnh riêng, đề không yêu cầu suy dữ kiện từ văn bản khác.

## Nguồn và quyền dùng

- [Oxford CTCFL grammar database](https://www.ctcfl.ox.ac.uk/materials_lang-work_grammar-database_grammar-database1/): đã đọc mục 离, bổ ngữ hướng và 把 ngày2026-12-02 để đối chiếu chức năng cấu trúc. Dùng alias có sẵn `oxford-grammar-advanced`. Chưa xác minh giấy phép mở; **reference-only**, không tải/copy tài sản/bài tập hoặc dịch toàn trang.
- [MIT OCW Unit4 resource](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/resources/mitres_21g_003s11_unit04/) và khóa Learning Chinese sẵn trong registry. Tài sản gốc đã nhập từ các phiên trước có attribution/CC-BY-NC-SA-4.0. Batch này không tải lại, không sửa bản gốc, không dịch nguyên chương; chỉ giữ định hướng nền tảng và tham chiếu khóa. Không tuyên bố đã đọc lại toàn bộ PDF trong phiên này.

Ví dụ, tình huống, giảng giải tiếng Việt và câu hỏi tự viết. Không có tài sản mới bên ngoài được tải/import, nên không có checksum nguồn mới để giả định. `content/audits/batch09-sources.json` ghi việc tái dùng nguồn đã đăng ký; root cần hợp nhất inventory mục tiêu nhưng không cần tạo alias nguồn trùng.

## Kiểm đã chạy

- `py -X utf8 scripts/author-mandarin-batch09.py` tạo JSON; helper cũ chỉ được nạp hàm, không chạy phần ghi pack cũ. Script giữ bất biến cùng version khác nội dung.
- Node `validatePack` với các objective hiện hành và objective trong pack: đạt; IDs/tham chiếu/section đủ nội dung/câu hỏi hợp lệ.
- 144 phép chấm lựa chọn/biến thể đáp án/NFD; ordering ghép được từ token; mọi ví dụ và đoạn Mandarin có Pinyin: đạt.
- AI tự đọc lại dữ kiện, đáp án/phương án nhiễu, bản dịch và Pinyin. Đã sửa lời B ở tầng một thành `我拿水上去` theo điểm nhìn của B; A ở tầng hai vẫn dùng `你上来`. Không coi đối chiếu AI này là human review.
- Chấp nhận cả trật tự `我给她发消息` và `我发消息给她` trong bài sắp xếp; không từ chối biến thể đã được giảng. Các câu Hanzi ordering có đáp án cả liền và có khoảng trắng để tương thích token UI.

Không chạy import DB thật, không sửa profile/tiến độ, không khởi động audio writer và không điều khiển UI. Root cần chạy audit toàn kho, test hồi quy và browser smoke trước khi công bố batch. Audio trong pack vẫn `browser-fallback-unverified`; chưa có file local hoặc kiểm âm học được xác nhận cho batch này. Trạng thái vẫn `ai-authored-checked`, không phải chứng nhận năng lực, độ khó hoặc phát âm.
