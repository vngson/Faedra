# Học thử Lexora như người dùng — 2026-11-30

Đã thử qua giao diện trình duyệt thật, không lấy answer bank để tự điền trước khi xem đề. Đây là kiểm tra mẫu của AI, không phải người học hoặc giáo viên duyệt độc lập. Không thay nhãn nội dung thành human-reviewed.

## Cách thử và bằng chứng

- Sao chép SQLite vào `.test-artifacts/learner-trial-2026-11-30.sqlite`, chạy localhost5180 và tạo hai hồ sơ thử riêng. Không học bằng sonvn/aiky trên database gia đình.
- Đọc bốn bài giảng, từ vựng/ví dụ/bản dịch, làm32 câu khác nhau, thử đáp án sai, chữ thường, dấu câu, xếp từ, chữ Hán có khoảng trắng và Pinyin dấu tổ hợp Unicode. Không đọc đáp án từ source trước khi trả lời.
- Tổng49 lượt gửi quaUI, trong đó có lượt làm lại và kiểm tra sau sửa. Database bản thử lưu49 lượt:48 đúng,1 sai có chủ ý. Điểm này phản ánh AI thử chương trình, không đo hiệu quả học của người mới.
- Trước/sau thử: cảsonvn/aiky ởDB thật vẫn0lượt, UUID/tùy chọn giữ nguyên, quick_check=ok. DB thử cũngquick_check=ok. Server gia đình5173 giữ nguyên; bản thử5180 được dừng khi kết thúc.

| Bài | Đọc bài giảng | Câu khác nhau | Lượt gửi | Quan sát |
|---|---|---:|---:|---|
| en-found-01 — Bảng chữ cái và cách hỏi đánh vần | Có | 8 | 16 | Lượt đầu7/8 do cố tình chọn sai tênE; lời giải phân biệtE/I/A. `j` và `Linh.` được chấp nhận; xếpAgain please đúng. Làm lại8/8 mở bài2. |
| en-found-02 — /ɪ/ và /iː/ | Có | 8 | 8 | 8/8 khi đọc lời thoại hỗ trợ ở các câu nghe. Đối chiếu ship/sheep, live/leave, sit/seat và nghĩa live theo ngữ cảnh. Không gọi đây là8/8 nghe độc lập. |
| zh-found-01 — Âm tiết và thanh điệu | Có | 8 | 17 | `ma`+U+030C được nhận nhưmǎ; 吗/ma/māma đúng. Làm lại sau sửa có1 câu xem lời thoại, summary ghi1hỗ trợ; ôn đúng1 câu đó độc lập. |
| zh-found-02 — Bật hơi | Có | 8 | 8 | b/p,d/t,g/k, bàba, bā, 不 và 哥哥; `我 不 怕` được chấp nhận theo đáp án cho phép. Câu nghe làm có lời thoại hỗ trợ. |

## Lỗi đã tìm và sửa

1. **Lời thoại không tính là hỗ trợ.** Trước sửa, mở transcript ở câu nghe rồi trả lời vẫn cóhinted=false, summary ghi0 gợi ý; có thể nhận hoàn thành bài không phản ánh nghe độc lập. Nay mở trước khi nộp tính hinted=true, kể cả ẩn trở lại; mở sau khi nộp không sửa lịch sử. Trong diagnostic, nút transcript bị vô hiệu như nút gợi ý. Dùng cơ chếhinted hiện có để không đổi schema/ID hoặc diễn giải lại lịch sử cũ không đủ bằng chứng.
2. **Tổng kết không dẫn đến câu cần ôn.** Thêm nút “Ôn câu sai hoặc có hỗ trợ”, chỉ lấy đúng các câu đó. Browser sau sửa:8/8 đúng / 1 hỗ trợ → ôn1 câu →1/1 đúng / 0 hỗ trợ; bỏ lời nhắc “làm lại câu sai” khi không có câu nào cần ôn. Mỗi lượt mới có attemptId riêng.
3. **Hướng dẫn nhập Trung gây nhầm.** Đề yêu cầu chữ Hán như吗/哥哥 vẫn hiện chỉ dẫnPinyin. Nay chỉ dẫn yêu cầu nhập chữ Hán hoặcPinyin đúng theo đề, giữdấuthanh/ü khi nhậpPinyin.

Regressiontest backend: làm cả bài đúng nhưng câu nghe có hỗ trợ không hoàn thành/mởkhóa bài sau; trả lời lại câu nghe độc lập thì hoàn thành/mởkhóa. Browser xác minhfrontend gửi/lưu1 hỗ trợ thật. Toàn bộ50/50 tests pass sau sửa; node --check app.jspass. Không tạo thêm bài hoặc sửa đáp án nội dung trong đợt này.

## Audio: điều đã kiểm và chưa kiểm

Browser đã tải/phát WAVlocal, readyState4 và currentTime tăng, không chỉ kiểm file tồn tại. EN01passage9.318giây; đổi tốc độ0.65× cóplaybackRate0.65/currentTime4.328. ZH01passage6.199giây/readyState4/currentTime4.024. Có thử nútNghe ở các câu nghe của cả hai ngôn ngữ.

**Chưa nghe duyệt chất lượng âm học bằng tai/người bản ngữ.** Không có bằng chứng xác nhận các âm riêng lẻ, ngữ điệu hay biến điệu TTS chính xác chỉ từ playbackmetadata. Không dùng ASR hoặcAI tự chấm để gọi audio đã chuẩn. Bài nghe trong lần thử được đối chiếu bằng transcript nên kết quả không chứng minh khả năng nhận biết âm bằng tai.

## Đối chiếu kiến thức với nguồn

- [British Council — Sound discrimination](https://www.teachingenglish.org.uk/teaching-resources/teaching-adults/activities/pre-intermediate-a2/sound-discrimination?page=1): đối chiếu phân biệtship/sheep, cặp nguyên âm và luyện trong câu; không sao chép hoạt động vào pack. Chưa tìm thấy mâu thuẫn đáp án trong hai bài EN đã thử.
- [MIT OCW — Sounds and symbols: An overview of pinyin](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/01af9a25b804b7d58a26fa580691df4f_MITRES_21G_003S11_pinyin.pdf): mục2: thanh điệu, thanh nhẹ và thanh 3 thấp; mục3.1–3.2: âm đầu không bật hơi / bật hơi. Đối chiếu kiến thức bốn thanh, thanh nhẹ theo ngữ cảnh và b/p, d/t, g/k; đã xem bảng phụ âm trang 23. Không thay việc đối chiếu chữ bằng xác nhậnTTS.

## Phần còn thiếu cần ưu tiên

- Nghe đúng và nói đúng chưa được đo: câu nghe bài EN02 hỏi nơi cư trú, chưa kiểm trực tiếp phân biệtship/sheep. Cần câu nghe chọn cặp tối thiểu với audio đã đối chiếu, không chỉ bài nhận diệnIPA/chính tả.
- Các ví dụ từ vựng tiếngTrung ở hai bài mới học chưa cóPinyin cho từng câu trênUI; headword/câu nghe/bài đọc cóPinyin nhưng người mới khó tự đọcvídụ. Cần bổ sungPinyin biên soạn, kiểm dấu/thanh và versionpack bất biến; không tự lấyG2P chưa duyệt làm bảnchuẩn.
- Cần công cụ nhập dấuPinyin thuận tiện trên điệnthoại; hiện phải cóbộgõ hoặc copyký tự. Chưa thử bộgõ Android/iOS thật.
- Mẫu câu mang theo lặp một câu chung cho nhiều câu hỏi khác mục tiêu; cần biên soạn theo kỹ năng/câu sai thay vì coi lưu câu chung là đã ôn lỗi.
- Chưa học thửA1mởrộng, TOEICPart5, các bàiMandarin sau bài2, diagnostic10câu trọnvẹn, ngắtmạng vật lý hoặc nhiều browser/điệnthoại. 32 câu chỉ là mẫu trong530 câu mới, không là duyệt toàn ngân hàng; higherlevels/MasterPlan còn thiếu nhưbacklog.

Không có giáo viên thì vẫn cần phân biệt “đã thửUI”, “đã đối chiếu nguồn” và “đã kiểm chứng phát âm/hiệu quả học”. Lần này đạt hai phần đầu trong phạm vi bốn bài; phần cuối vẫn chưa có bằng chứng.
