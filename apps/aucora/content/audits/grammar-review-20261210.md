# Rà ngữ pháp Aucora — 10/12/2026

Phạm vi: đọc mã nội dung hiện có và danh mục nguồn đã lưu ngày 09/12. **Chưa đọc/xem nội dung bài giảng hoặc bài tập Study4 trong đợt rà này.** Các URL dưới đây là nơi cần đối chiếu tiếp, không phải bằng chứng nội dung đã được xác minh. Không thay curriculum, ID, đáp án hay DB.

## Kết quả có thể xác nhận từ repo

- Danh mục ngữ pháp: 18 bài, 108 hoạt động.
- `study4-grammar-expanded.ts` có 42 chặng, 336 câu. Cả 336 câu đều là trắc nghiệm bốn lựa chọn do helper `add` tạo; chưa có tự viết, sửa lỗi trực tiếp hoặc biến đổi câu trong phần mở rộng này.
- `study4-catalog.ts:25–35` ghép nội dung theo hoạt động đầu của bài và lưu danh sách hoạt động nguồn trong metadata. Một bài có nhiều hoạt động nguồn không tự có một chặng riêng ứng với từng hoạt động.
- Test `study4-grammar-expanded.test.js` kiểm tra 18 khóa hoạt động, ID không trùng, thông tin bắt buộc, độ dài giải thích, số câu, dạng đáp án và từ khóa 12 thì. Các kiểm tra này chưa xác nhận lý thuyết và dạng bài của từng hoạt động nguồn.

## Bảng dẫn đường đối chiếu từng bài

Cột “cần xác minh” là công việc còn mở; không kết luận nguồn thiếu/thừa chỉ từ tiêu đề.

| Bài theo thứ tự nguồn | Hoạt động nguồn | Aucora đã có (đọc mã) | Cần xác minh từ nội dung nguồn |
|---|---:|---|---|
| Kiến thức cơ bản 1 | 1; 6473 | Từ loại, cụm từ, từ trung tâm | Từng tiểu mục video và cách phân tích cụm |
| Kiến thức cơ bản 2 | 1; 6474 | S/V/O/C/A, loại câu, câu hỏi và mệnh lệnh | Các mẫu câu, loại mệnh đề, bài phân tích thực tế |
| Danh từ | 12; 6475 đầu tiên | Bài danh từ cũ; đếm được/số, mạo từ, hạn định/lượng/sở hữu | 12 hoạt động: quy tắc chính tả, ngoại lệ và dạng bài riêng |
| Đại từ | 10; 6477 đầu tiên | Bài đại từ cũ; nhân xưng/sở hữu/phản thân, bất định/chỉ định, all/both/other | Nội dung và dạng bài từng nhóm đại từ |
| Tính từ | 3; 6479 đầu tiên | Phân loại, vị trí, too/enough/so/such | Toàn bộ tiểu mục video và bài too/enough |
| Thì | 38; 6480 đầu tiên | 11 chặng: nhóm 12 thì, tương lai, used to, be/have/do, modals | 38 hoạt động; đặc biệt 9752 (phụ âm đôi), 7711 (ảnh quá khứ), các bài be/have/do |
| Thể | 4; 6481 đầu tiên | Bị động và have/get something done | Đầy đủ mẫu bị động, biến đổi câu và sai khiến |
| Động từ nguyên mẫu | 2; 7400 đầu tiên | Bare infinitive, make/let/help, giác quan, had better/would rather | Video và bài make/let, các sắc thái dùng |
| Động từ nguyên mẫu có to | 3; 6485 đầu tiên | To V sau động từ/danh từ/tính từ; mục đích; chủ thể khác nhau | Đầy đủ mẫu verb + object + to V và tiểu mục video |
| Danh động từ | 4; 6486 đầu tiên | V-ing, cặp đổi nghĩa, giới từ | Phạm vi các động từ, ngoại lệ và bài tổng hợp |
| Phân từ và cấu trúc phân từ | 2; 6487 đầu tiên | V-ing/V3, dạng đã chia, bổ nghĩa danh từ | Phân loại/ứng dụng trong bài giảng và bài TOEIC |
| Trạng từ | 5; 6488 đầu tiên | Chức năng/vị trí, adj vs adv, ngoại lệ từ vựng | Nội dung thực tế của cả ba bài tập chuyên đề |
| Giới từ | 7; 6489 đầu tiên | Thời gian/nơi chốn; chuyển động/cụm kết hợp | Các giới từ và ngoại lệ thực sự xuất hiện trong 7 hoạt động |
| Liên từ | 2; 6492 đầu tiên | Kết hợp/song song; phụ thuộc/mạch ý | Các tiểu mục video và quan hệ logic được luyện |
| Mệnh đề quan hệ | 2; 6494 đầu tiên | Xác định/không xác định, đại từ/chức năng, where/when | Toàn bộ cấu trúc/ngoại lệ và dạng đề |
| Câu điều kiện | 6; 6495 đầu tiên | 0–3/hỗn hợp, wish/unless, đảo ngữ | Bốn hoạt động luyện riêng và nội dung video |
| Cấu trúc phân từ | 1; 7398 | Rút gọn quan hệ, chủ thể chung, having/having been | Dạng câu TOEIC gốc và phạm vi rút gọn |
| Cấu trúc so sánh | 5; 6497 đầu tiên | Hơn/nhất/ngang bằng; kép/tỉ lệ/than-then | Các hoạt động adj/adv và bài than/then |

## Thiếu sót giảng giải xác định được trong bản hiện có

1. **Quy tắc nhân đôi phụ âm chỉ được nhắc tên, chưa được dạy đủ.** Chặng `grammar-expanded-6480-present-continuous` tại dòng 112 ghi “khi quy tắc trọng âm/phụ âm phù hợp”, nhưng chưa giải thích điều kiện một nguyên âm + một phụ âm cuối, trọng âm âm tiết cuối ở từ nhiều âm tiết và các chữ cuối không nhân đôi. Hai câu `writing`/`stopping` tại dòng 117–118 không giúp người học suy ra vì sao `opening` khác `beginning`. Cần đọc [hoạt động 9752](https://study4.com/courses/28/complete-toeic/learn/activities/9752/) trước khi đánh dấu tương đương nguồn. Bổ sung tối thiểu nên là giải thích quy tắc có ví dụ đối chiếu và bài tự tạo theo nhóm lỗi, không chỉ thêm vài câu chọn đáp án.
2. **Phần -ed chưa có quy tắc biến đổi đầy đủ trong chặng quá khứ đơn.** Dòng 148 nêu V2/-ed và động từ bất quy tắc, nhưng không hướng dẫn e→d, phụ âm+y→ied, nguyên âm+y giữ y hoặc nhân đôi phụ âm. Đây là thiếu sót giúp tự tạo hình thức động từ trong bài Aucora hiện có; chưa xác nhận nội dung nguồn yêu cầu tới đâu.
3. **Dạng bài chưa đa dạng trong phần mở rộng.** MCQ có câu phân tích và tình huống, nhưng không buộc người học tự tạo trợ động từ, trật tự câu hỏi, câu phủ định hay sửa lỗi. Nên nối chặng mới sau các chặng cũ khi có đối chiếu, giữ nguyên ID/options/answer hiện có. Không đổi loại câu cũ để tránh làm sai kết quả đã lưu.
4. **Một ví dụ từ vựng nên chỉnh ở phần giải thích mới hoặc chặng nối thêm:** câu “The maintenance costs are becoming more and more expensive” tại dòng 441 dùng `expensive` với `costs`; “The maintenance costs are becoming higher and higher” hoặc “Maintenance is becoming more and more expensive” rõ và tự nhiên hơn cho người mới. Vì câu hiện có mang ID/đáp án đã lưu, không sửa trực tiếp nếu chưa có kế hoạch bảo toàn bản câu hỏi cũ.

Không phát hiện bằng chứng chắc chắn đáp án lưu hiện có bị đảo sai trong những chặng đã đọc. Đây không phải chứng nhận toàn bộ đáp án hoặc toàn bộ kiến thức chính xác/đầy đủ.

## Kiểm tra

Chạy `node --test tests/study4-grammar-expanded.test.js` trong `apps/aucora`: exit 0, file test pass. Môi trường in cảnh báo `Failed to create stream fd: Operation not permitted`; kết quả này chỉ xác nhận test hiện có chạy thành công.

Chưa chạy typecheck/build vì chỉ thêm báo cáo Markdown. Chưa kiểm âm, xem ảnh/video, làm bài nguồn hay xác minh DB/progress; agent chính phụ trách các bước tích hợp đó.

## Hạn chế kết nối riêng agent

Agent chính xác nhận IAB của phiên chính đã kết nối và Study4 đăng nhập sẵn. Agent ngữ pháp thử mở tab riêng ngày 10/12 nhưng nhận `Browser is not available: iab`; inventory của agent này trả `apps: [], browsers: []`. Đây là giới hạn công cụ trong child context, không phải bằng chứng người dùng chưa đăng nhập hay trình duyệt phiên chính không dùng được. Chưa đưa nội dung nào vào file bổ sung mang nhãn đã đối chiếu nguồn; cần snapshot do agent chính đọc trước.

## Bổ sung sau đối chiếu phần chữ 6473 và 6474

Agent chính đã đọc toàn bộ phần chữ của hai hoạt động trong trình duyệt đăng nhập, gửi phạm vi chi tiết để agent ngữ pháp biên soạn. Phần này cập nhật trạng thái ban đầu ở trên: **hai bài 6473/6474 đã đối chiếu phần chữ; chưa xem video/slides, chưa xác minh 16 bài ngữ pháp còn lại**. Không coi nội dung liệt kê trong inventory là bằng chứng thay cho nội dung chữ.

File mới `lib/study4-grammar-source.ts` xuất `grammarSourceSupplements` để agent chính nối sau nội dung cũ; không sửa catalog hay các module curriculum cũ. Toàn bộ ví dụ/câu luyện/lời giải mới do Aucora tự biên soạn, không sao chép ví dụ hoặc câu hỏi nguồn. Chưa sửa dữ liệu tiến độ hay DB.

| Phần chữ đã đọc bởi agent chính | Phạm vi thực tế | Nội dung mới Aucora | Giới hạn |
|---|---|---|---|
| [6473](https://study4.com/courses/28/complete-toeic/learn/activities/6473/) | Tám từ loại; countability theo nghĩa và từ hạn định; các nhóm pronoun; động từ/dạng/trợ động từ/modal, giới thiệu conditional/subjunctive; adj; bốn phạm vi adv; prep và bổ sung; conjunction nối từ/cụm/mệnh đề; interjection; head và NP/AdjP/AdvP/PP; giới thiệu VP | 5 chặng, 42 câu gồm phân tích, MC và tự gõ/sửa dạng từ; đầy đủ giải thích Việt, ví dụ dịch và lỗi nhầm theo phạm vi chữ | Video/slides chưa xem; tense/conditional/subjunctive là giới thiệu như phạm vi chữ, không coi đã dạy xong chuyên đề |
| [6474](https://study4.com/courses/28/complete-toeic/learn/activities/6474/) | S/V/O/C/A; chủ ngữ NP/pronoun/gerund/clause; transitive/intransitive, hai O; linking verbs và object complement, vị trí bắt buộc của put vs A; bốn mục đích câu, phủ định/câu hỏi/mệnh lệnh/let/cảm thán/đảo cảm thán; independent/dependent, finite/nonfinite; câu đơn/ghép/phức, viết hoa/dấu câu | 4 chặng, 35 câu gồm phân tích, MC và tự gõ/sửa lỗi; giải thích riêng phần bắt buộc/theo động từ và khác biệt mục đích/cấu trúc; có note subject-Who để tránh tuyệt đối hóa phép đảo | Video/slides chưa xem; nonfinite chỉ nhập môn, bài phân từ/nguyên mẫu chuyên đề chưa đối chiếu |

Test mới kiểm tra ID không đụng các chặng/câu cũ, grading đúng/sai cho mọi câu, chuẩn hóa câu tự gõ và các lỗi từ loại/biến tố phổ biến. Test không thay việc kiểm nội dung nguồn. `study4-grammar-source.test.js` và `study4-grammar-expanded.test.js` chạy exit 0. Agent chính phụ trách kiểm tích hợp catalog, bảo toàn progress, media và cập nhật bản chạy.
