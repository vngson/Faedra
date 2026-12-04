# Rà A2 batch03 — 2026-12-02

Đã biên soạn `a2-batch-03-1.0.0.json`: en-a2-11…15, order41…45, nối en-a2-10. Pack có 20 mục giảng tiếng Việt, 50 mục từ/ví dụ với IPA broad en-GB và dịch, 5 mục ngữ pháp có ngoại lệ/lỗi Việt, 10 đoạn nghe/đọc có dịch và 60 câu đóng. Đây là các bài cầu nối nội bộ, không tuyên bố hoàn thành A2 hoặc tương đương trọn mức B1 của nguồn tham chiếu.

| Bài | Phạm vi đã dạy và kiểm tra |
|---|---|
| 11 | Want/decide/hope/offer + to V; enjoy/avoid/finish/practise + V-ing; modal + V; cảnh báo like/love nhận hai dạng và stop thay nghĩa. |
| 12 | Mệnh đề quan hệ xác định cho người/vật; nhận who/that và which/that hợp lệ; phân biệt chủ ngữ/tân ngữ để không lược hoặc lặp sai. |
| 13 | Bị động hiện tại/quá khứ đơn, be và V3, tác nhân by; không đoán tác nhân hoặc hiện trạng ngoài văn bản. |
| 14 | Tường thuật khẳng định say/tell, ngôi và ngày thực; lùi thì theo bối cảnh, không ép lùi mọi ý còn đúng; lời dự định chưa chứng minh đã làm. |
| 15 | Hai tình huống độc lập về kiện đồ, nhãn, việc phân loại, người giúp, bản ghi giao và tin nhắn; đánh giá giới hạn bằng chứng. |

AI tự rà toàn bộ giảng giải, IPA, ví dụ/dịch, thông tin hai văn bản, câu hỏi và các phương án. Đã kiểm rõ mốc Monday→Tuesday khi kể Wednesday, không dùng tomorrow của ngày kể để thay ngày gốc. Bài13/15 không suy người gần nhất là người thực hiện hành động bị động. Các bài quan hệ nhận đủ who/that hoặc which/that khi đều hợp lệ; ordering nhận các vị trí trạng ngữ thời gian đã liệt kê. Câu pronoun chỉ rõ Lan là cô ấy để không bắt người học đoán giới theo tên.

Kiểm đã chạy riêng pack: validatePack với inventory hiện có và objective en-a2-10 của batch02; chấm mọi lựa chọn MCQ và mọi đáp án chuỗi NFC/NFD; kiểm **từng** accepted ordering dùng đúng đa tập token. Đạt cả 60 câu. Parent đảm nhiệm audit toàn kho, import DB và UI; không tuyên bố các bước đó đã được thực hiện ở đây. Không sửa shared inventory/sources/runtime/audio manifest. Không ghi lượt học gia đình.

Nguồn sơ cấp đọc trực tiếp: [British Council verb patterns](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/verbs-followed-ing-or-infinitive), [defining relatives](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/relative-clauses-defining-relative-clauses?page=1), [passives](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/passives), [reported statements](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/reported-speech-statements). Hồ sơ nguồn đề xuất tại `content/audits/a2-batch03-sources.json`. Chỉ tham khảo kiến thức, không sao chép câu luyện, đoạn văn hay tài sản; không giả định quyền tái phân phối vì trang được đọc miễn phí. Checksum nguồn null vì không nhập tài sản gốc. Giảng giải và tình huống Lexora viết mới.

Giữ `ai-authored-checked`; chưa có người dạy/người bản ngữ duyệt độc lập, chưa hiệu chỉnh độ khó/hiệu quả học. Audio vẫn `browser-fallback-unverified` lúc biên soạn và chưa nghe kiểm định. Không coi 50 mục từ theo bài là 50 từ hoàn toàn mới; có ôn nghĩa cũ, tách các nghĩa khác khi cần, không thêm các dạng chia động từ làm từ mới.
