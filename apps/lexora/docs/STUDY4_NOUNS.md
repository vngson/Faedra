# Khóa TOEIC bổ trợ cùng Study4 cho Sơn

Đối chiếu ngày 08/12/2026: danh mục đã kiểm kê gồm **145 mục bài học, 10 phần và 463 liên kết hoạt động**, lưu ở `content/study4-index.json`. Chỉ lấy tên và URL, không lấy câu hỏi, đáp án, thẻ từ, slides hoặc bản thu gốc.

Khóa riêng có **70 mục kèm câu luyện bổ trợ, 164 câu khác nhau**; **75 mục còn lại là hướng dẫn dùng bài gốc**, không có bài chấm điểm riêng trong Lexora. Toàn bộ 18 mục ngữ pháp có phần giảng nhập môn và câu luyện; Danh từ/Đại từ giữ nội dung và ID cũ. Các phần giảng mới là bổ trợ nhập môn, chưa bao phủ toàn bộ lý thuyết, ngoại lệ hay ngân hàng luyện của Study4. Ví dụ Listening/Photographs trong Lexora bằng chữ; điểm câu luyện không đo kỹ năng nghe hoặc nhận diện ảnh.

Danh mục có tìm kiếm không dấu theo tên bài/phần, phân nhóm đúng thứ tự nguồn. Chọn bài sẽ thu danh mục và đưa focus về tiêu đề. Nguồn gốc nằm trong từng mục, gồm cả hoạt động lý thuyết/luyện; liên kết mở Study4 bằng phiên đăng nhập của người học. Mục hướng dẫn không được tính hoàn thành chỉ vì đã đọc hoặc đã có liên kết.

Chặng có câu luyện được chấm trên server và phải làm đúng toàn bộ câu để mở chặng luyện kế tiếp. Số câu tùy bài; chặng hướng dẫn không có câu luyện được ghi rõ. Kết quả lưu tại bảng SQLite `study_tutor` theo profile; backup JSON và SQLite đều giữ tiến độ. Hoàn thành không đồng bộ hay xác nhận hoàn thành khóa Study4. Chưa khóa toàn bộ các khóa Lexora khác: yêu cầu hoàn thành cả khóa Study4 cần dữ liệu xác nhận riêng, không suy ra từ bài Danh từ.

Ngày 08/12/2026 người học báo đã xong Danh từ trên Study4. Trường `nounStudy4CompletionReportedAt` ghi nhận lời báo, không tạo điểm hay completion các chặng Danh từ trong Lexora. Đại từ là bài ưu tiên; người học vẫn có thể mở Danh từ để ôn, tiến độ hai bài độc lập.

Quyền truy cập: API yêu cầu account đã xác thực, đúng profile và có enrollment; không mở bài riêng ở chế độ không tài khoản. Nội dung/đáp án được phục vụ từ backend, không nằm trong bundle client; lời giải chỉ trả cho câu đã nộp. Không chuyển ownership theo tên hiển thị.

Gắn với tài khoản Faedra đã chọn:

```sh
node apps/lexora/scripts/enroll-study4.mjs
# Chỉ khi chưa có mapping: tạo hồ sơ mới, giữ nguyên hồ sơ khác.
node apps/lexora/scripts/enroll-study4.mjs --create-profile
# Chỉ khi người học báo đã xong Danh từ trên Study4:
node apps/lexora/scripts/enroll-study4.mjs --start-pronouns
```

Script kiểm tra lại UUID chủ và email chính xác `sonvo1611@gmail.com` qua backend đăng nhập hiện có. Hồ sơ mới dùng đăng nhập chung Faedra; password ngẫu nhiên của adapter legacy bị bỏ, không thay mật khẩu Supabase. Mapping có sẵn phải khớp tài khoản/profile, không tự nhận hồ sơ cũ theo email. Chạy trong workspace chính; chưa đưa feature vào bản trial PostgreSQL. Hai máy local độc lập chưa tự đồng bộ; dùng backup/restore khi chuyển máy hoặc cùng truy cập một máy chủ đã cấu hình.

## Direction contract

THESIS: Tìm bài trong danh mục theo phần hoặc tên không dấu, rồi tập trung vào một ý và một câu luyện trong bài đã chọn. Mục chỉ có hướng dẫn đưa người học về nội dung gốc, không giả lập bài luyện hay hoàn thành.

OWN-WORLD: Giữ font Be Vietnam Pro, nền, màu đỏ, sidebar và các nút Lexora hiện có; không thêm hệ token hoặc thư viện.

STORY: Tìm và chọn bài; danh mục thu lại và focus chuyển về tiêu đề bài. Với mục có câu luyện: đọc giải thích ngắn, đối chiếu ví dụ, trả lời, đọc lý do, sửa sai rồi mở chặng sau. Với mục hướng dẫn: đọc chỉ dẫn và mở hoạt động gốc trên Study4.

FIRST VIEWPORT: Giữ tên bài và tiến độ đã lưu làm điểm định hướng; danh mục có tìm kiếm và nhóm theo nguồn. Sau khi chọn bài, hành động chính tùy nội dung: kiểm tra đáp án sau ví dụ hoặc mở bài gốc.

FORM: Mở rộng màn hình bài học hiện có; seed: none (unavailable). Giữ vùng đọc tối đa 76ch và bố cục một cột ở breakpoint điện thoại; chưa xác nhận giao diện mobile bằng ảnh chụp hợp lệ. Không tạo bản sắc mới.

FINISH: Ghi nhận kiểm thử và kết luận review bên dưới. Đây là phần mở rộng giao diện Lexora hiện có; giữ font, bảng màu và khung ứng dụng, không tạo hệ thiết kế mới. Không tạo ảnh raster cho sản phẩm; ảnh chụp kiểm chứng không phải tài nguyên phát hành.

## Kiểm chứng ngày 08/12/2026

- Đã đạt 60 test Lexora, 4 test rollback SQLite và 3 test Next production ở lượt kiểm thử trước. Lượt build gần nhất của cả bản tích hợp và standalone đều đạt.
- Review bản Danh từ/Đại từ ban đầu qua [ảnh desktop](../../../.impeccable/review/study4-desktop.jpg) kết luận **SHIP trong phạm vi desktop**. Review bản danh mục mở rộng được ghi riêng bên dưới. Ảnh mobile không hợp lệ do lỗi chụp/viewport của trình duyệt; cần chụp lại và chưa có kết luận duyệt mobile.
- Người học đã đăng nhập đúng tài khoản Faedra và thấy bài Đại từ tại `http://localhost:4173/lexora`. Không nộp đáp án trên hồ sơ thật.
- Kiểm thử trình duyệt dùng hồ sơ giả riêng tại cổng `5184` đã xác nhận phản hồi khi trả lời sai, sửa thành đáp án đúng, mở câu tiếp theo và lưu tiến độ.


## Mở rộng danh mục ngày 08/12/2026

- Đã đạt 62 test Lexora, gồm kiểm kê 145/10/463, duy nhất ID câu luyện, URL nguồn, chuyển qua tất cả mục, bảo toàn Danh từ/Đại từ, phân quyền, backup/restore và chống tự đánh dấu mục hướng dẫn.
- Đã đạt 3 test Next production; 5 test mục tiêu đạt sau khi sửa nội dung. Build tích hợp và standalone đều đạt. Bản sửa cuối chỉ thêm dấu hiệu thời gian `yesterday` để làm rõ câu điều kiện; đã khởi động lại backend TypeScript tùy biến và xác nhận API production đang chạy trả đúng đề có `yesterday` trên hồ sơ giả.
- Kiểm thử trình duyệt trên hồ sơ giả tại cổng `5184` xác nhận tìm kiếm không dấu, trạng thái không có kết quả, chọn bài/thu danh mục/chuyển focus và mục chỉ có hướng dẫn không tự hoàn thành.
- Reviewer độc lập đã xem [ảnh danh mục desktop rộng 1125px](../../../.impeccable/review/study4-course-desktop.jpg): **SHIP cho danh mục bổ trợ trên desktop**, không xác nhận tương đương giảng dạy từng bài nguồn. Review riêng về câu điều kiện kết luận **Resolved** sau khi thêm `yesterday`. Mobile vẫn chưa được xác minh.
- Đã sao lưu SQLite trước cập nhật trong `runtime/study4-backups/`; đối chiếu backup trước/sau xác nhận giữ nguyên câu trả lời và chặng đã hoàn thành. ID và kết quả Danh từ/Đại từ được bảo toàn; không tạo lại tài khoản hay mapping. Hồ sơ thật hiện ở Đại từ **1/6**; không có đáp án thật được chúng tôi chấm trong lượt này.
- Bản thu, flashcard và ngân hàng câu hỏi gốc không có trong Lexora. 75 mục hướng dẫn chưa tương đương bài giảng/luyện đầy đủ theo từng nội dung gốc; đây không phải bản sao hoàn chỉnh khóa Study4.
- Chưa tự đồng bộ hai máy local hoặc đồng bộ completion từ Study4; không tự khóa các khóa Lexora khác bằng tiến độ bổ trợ.


## Phản hồi đáp án đúng/sai

Phần luyện bổ trợ dùng lựa chọn A–D, phân biệt lựa chọn đang chọn, đáp án chọn sai và đáp án đúng bằng cả màu, SVG và chữ. Sau khi chấm, các lựa chọn khóa để đọc kết quả; “Thử lại câu này” xóa lựa chọn cục bộ, không sửa kết quả đã lưu cho đến lần kiểm tra tiếp. Có thể quay về kết quả đã lưu, làm lại câu đúng hoặc đi tiếp sau khi đúng. Giải thích tách riêng, lỗi lưu xuất hiện cạnh thao tác và giữ đáp án nháp. Focus được đưa đến kết quả, lựa chọn khi thử lại và tiêu đề câu kế tiếp.

Phạm vi thay đổi là UI luyện trong khóa Study4 riêng; không đổi đáp án, cách chấm, tiên quyết hay dữ liệu bài làm. Kiểm chứng trình duyệt dùng hồ sơ giả riêng ở cổng 5184; không nộp đáp án trên hồ sơ thật.

Kiểm chứng UI phản hồi ngày 08/12/2026: typecheck và cả hai build production đạt; 62 kiểm thử hồi quy đạt. Trình duyệt hồ sơ giả xác nhận sai → thử lại (bỏ lựa chọn cục bộ, focus radio) → đúng → câu mới (xóa màu cũ, focus tiêu đề), chọn bằng phím mũi tên, và nút hồi phục nằm trong viewport sau khi chấm. Đã chủ động dừng riêng server thử để kiểm tra lỗi mạng: giữ đáp án nháp, thông báo tiếng Việt; xem kết quả đã lưu xóa cảnh báo và focus kết quả cũ. Sau khi kết nối trở lại, lưu được đáp án đúng.

Reviewer độc lập chấm PASS trong phạm vi desktop sau khi hai lỗi nhỏ được sửa: cuộn đến thao tác bên dưới kết quả và xóa lỗi khi quay về kết quả cũ. Ảnh kiểm chứng: `.impeccable/review/feedback-wrong-desktop.jpg`, `feedback-correct-desktop.jpg`; ảnh bàn giao tài khoản thật: `feedback-ready.jpg`. Không nộp đáp án trên hồ sơ thật; mobile chưa được xác minh.

## Danh mục bài học phân trang

Danh mục mặc định lọc theo phần đang học, hiển thị 8 bài mỗi trang theo hai cột; dưới 520px chuyển thành một cột. Bộ chọn phần học dùng Select hiện có, tìm kiếm không dấu trong phần đã chọn, có xóa bộ lọc khi không có kết quả. Bài hiện tại có nhãn “Đang học”; chuyển trang đưa focus đến tiêu đề kết quả. Không đổi dữ liệu hay cách lưu tiến độ.

Kiểm chứng ngày 08/12/2026: typecheck, hai build production và 62 test đạt. Trình duyệt xác nhận đủ 145 ID duy nhất qua 19 trang, nút trang cuối khóa đúng, tìm `dai tu`, trạng thái rỗng/xóa lọc, chọn phần học bằng chuột và bàn phím, chuyển trang trước/sau và focus. Desktop hai cột không tràn ngang. Ảnh: `.impeccable/review/catalog-pagination-desktop.jpg`. Không nộp đáp án hoặc đổi bài trên hồ sơ thật; mobile chưa được kiểm chứng trực quan.

Danh mục hiện mở bằng nút “Danh sách bài học” dưới tiêu đề, thành sidebar bên phải có cuộn riêng. Màn hình rộng chia không gian với nội dung; dưới 1100px hiển thị ngăn nổi bên phải. Nút ẩn, nút đóng và Esc trả focus về nút mở; chọn bài thành công đóng sidebar và focus tiêu đề bài. Giữ bộ lọc, tìm kiếm và 8 mục/trang trong sidebar.

Kiểm chứng sidebar: typecheck và hai build production đạt. Trình duyệt desktop xác nhận mở → focus tìm kiếm, đóng bằng nút/Esc → focus nút mở, giữ bộ lọc sau ẩn/hiện, tìm không dấu và chuyển trang. Thao tác chuột thực tế trong sidebar xác nhận phân trang giữ `scrollY=0`, focus tiêu đề kết quả; nút đóng ghim khi cuộn. Kiểm tra màn nhỏ (viewport thực tế 330px) thấy ngăn nằm dưới thanh điều hướng, không tràn ngang, nút đóng dùng được; đã trả viewport về mặc định. Ảnh: `.impeccable/review/catalog-sidebar-desktop.jpg` và `catalog-sidebar-mobile.jpg`. Hai chỉnh sửa CSS cuối (box sizing/chiều cao và khoảng trên mobile) được server đọc trực tiếp khi tải stylesheet và đã kiểm chứng sau reload. Không nộp đáp án hoặc đổi bài trên tài khoản thật.

## Thiết kế do người dùng cung cấp

Đã áp dụng `Lexora-complete-redesign.html` vào UI thật qua `redesign.css` và các component Lexora: thanh chặng lấy dữ liệu thật, nhãn chặng thay đổi theo bài, danh mục nổi đóng bằng Esc/nút/nhấn ngoài, thẻ bài/kỹ năng và empty states. Giữ phương thức lưu/chấm điểm hiện có; không nhập số liệu mẫu từ mockup. Sổ tay tìm không dấu trên toàn bộ câu của đúng hồ sơ/ngôn ngữ trước khi phân trang.

Kiểm chứng: typecheck, hai build production, 63 test hồi quy và 3 test Next production đạt. HTTP hồ sơ thử riêng xác nhận tài liệu app nạp CSS mới, API dữ liệu các tab và tìm kiếm bookmark hoạt động; không nộp đáp án trên hồ sơ thật. Đã đối chiếu bản HTML nguồn bằng trình duyệt trước khi chỉnh. Trình duyệt của chat mất kết nối sau build, nên chưa có ảnh hoặc đối chiếu trực quan bản production cuối trên desktop/mobile. Không coi các ảnh mockup cũ là bằng chứng của bản chạy mới.

## Giữ câu đang học khi tải lại trang

Vị trí chặng/câu hiện tại lưu trong `study_tutor.data.position` theo hồ sơ. Chấm đáp án lưu chính câu vừa làm; bấm câu trước/tiếp theo hoặc đổi chặng lưu vị trí đích mà không chấm đáp án. UI đọc vị trí này khi mở bài, nên hoàn thành câu 2/4 rồi reload vẫn xem câu 2/4 và phản hồi đã lưu. Hoàn thành câu cuối chưa tự chuyển chặng cho đến khi người học chọn tiếp. Chuyển bài bỏ vị trí thuộc bài trước, rồi khôi phục từ câu trả lời đã có của bài được chọn. Dữ liệu cũ chưa có vị trí dùng câu trả lời ghi nhận cuối của bài làm điểm mở ban đầu; không thể suy ngược chính xác các thao tác chỉ xem trước bản sửa.

Vị trí được kiểm tra đúng bài/chặng/câu và khóa tiên quyết, sao lưu/khôi phục cùng tiến độ. Khi lưu vị trí lỗi, UI giữ nguyên câu đang xem và báo thử lại. Không ghi đáp án hoặc sửa tiến độ hồ sơ thật để kiểm chứng.

Kiểm chứng sửa vị trí: typecheck, hai build production, 64 test hồi quy và 3 test Next production đạt. Hồ sơ thử ở cổng 5184 xác nhận chấm câu 2 → GET mới vẫn câu 2 và kết quả đúng → lưu chuyển câu 3 → GET mới vẫn câu 3. Đã dừng server thử; giữ bản tích hợp 4173 và standalone 5173 chạy. Trình duyệt chat vẫn không truy cập được, nên chưa xác minh thao tác reload trực quan trên UI cuối.

Sidebar danh mục hiện tách hai vùng: header (tiêu đề, tổng số bài/phần và nút đóng) nằm ngoài vùng cuộn; `.study4-sidebar-body` chứa tìm kiếm, bộ lọc, kết quả và phân trang, cuộn độc lập. Chuyển trang chỉ đưa vùng nội dung này lên đầu. Không đổi dữ liệu hoặc vị trí câu học đã lưu.
