# Content backlog — checkpoint 4, 2026-11-28

**Chưa hoàn thành toàn bộ Master Plan.** Mốc nền tảng nội bộ đã có nội dung thật; các mức cao và kiểm định độc lập chưa xong. Tiếp tục từ checkpoint, không tạo thêm nhãn mức/dữ liệu rỗng để thay bài giảng.

## Mở rộng lần 2 — 2026-12-02 (mốc hiện hành)

- [x] A2 batch02/03: en-a2-06…15, 10 bài/120 câu, bổ sung tương lai, điều kiện thực, lượng từ/từ nối, mẫu động từ, mệnh đề quan hệ, bị động, tường thuật và hai bài ôn. A2 hiện có15bài, chưa đủ cấp độ theo chuẩn.
- [x] Mandarin batch09/10: zh-found-31…40, 10 bài/106 câu; tuyến/độ xa, người nhận, bổ ngữ hướng, 把/被, xu hướng, 又/再, 就/才 và hai bài ôn.
- [x] Part6 batch01: 5 bài/68 câu (32 câu đúng dạng text completion bốn lựa chọn,36câu hỗ trợ); bài ôn4văn bản/16chỗ. Nghe bổ trợ có nội dung nhiệm vụ, không giả là phần nghe của Part6.
- [x] Biên soạn/rá chéo AI295vídụMandarin cũ;445/445vídụ hiện hành cóPinyin cảcâu. Sáu pack tăngversion, bảntrướcarchive nguyênvẹn; không thaynguyênvăn/đápán/ID.
- [x] Thêm tổng25bài/294câu,250vídụ/dịch,100mụcgiảng,50đoạn; khohiện97bàimới/928câumới+232legacy=1160câu. Audit7038phépchấm/errors0;56/56testspass. BrowserPart6/zh01/zh40 vàHTTP6bàiquahaitàikhoảnđãkiểm.
- [x] Backup trước import expansion02, sáu bảng người học bằng backup; không reset credentials/prefs/lượt học. Server giađình nạp lại ở session7469; servertest5180 dừng.
- [x] Năm đoạn đọc có ô trống Part6 là audio N/A; generator bỏ qua thay vì đọc số ô. Thống kê audio tách đoạn N/A khỏi phần còn thiếu; không nâng thành human-reviewed.
- [ ] Hoàn thiện audio theo manifest; giữ một writer. Job cũsession56743 còncóthểđangchạy; phải kiểmtratrướckhirunlại. Không tính job chưa xong là đã có.

Báo cáo: [mở rộng lần2](docs/CURRICULUM_EXPANSION_2026-12-02.md); ledger `content/audits/text-review-2026-12-02-expansion-02.json` và `pinyin-example-review-2026-12-02.json`. Các mục “batch kế tiếp en06…10/zh31…35” ở phần cũ bên dưới đã làm xong, không biên soạn lại.

### Phần tiếp theo chưa có nội dung

1. en-a2-16…20, order46…50, nối en-a2-15: sức khỏe/đặt lịch (ngôn ngữ, không kê lời khuyên y khoa), dịch vụ/du lịch với yêu cầu lịch sự, công việc/kỹ năng và kinh nghiệm, đọc thông tin nhiều nguồn đơn giản, bài ôn tích lũy mới. Cần đa dạng tình huống ngoài câu lạc bộ gia đình và đối chiếu outcomeA2, không chỉ thêm ngữ pháp.
2. zh-found-41…45, nối zh-found-40: mô tả danh từ bằng的, 一边…一边, mốc thời gian以前/以后/的时候, phạm vi除了/都/也 và một bài ôn trong bối cảnh mới. Chưa gán HSK khi chưa đọc/mapping đủ syllabus/version.
3. TOEIC Part7 batch01 (en-toeic7-01…05, order121…125, prereqen-toeic6-05): đọc email/thông báo/lịch, từ trong ngữ cảnh, inference có bằng chứng và đối chiếu văn bản. Kiểm nguồn ETS/IIBC mới nhất; viết câu nguyên gốc, không chép sample tests. Parts1–4 vẫn thiếu, Part5/6 chưa được chứng minh đủ phạm vi.
4. B1–C2, IT/đời sống nâng cao và HSK theo cấp vẫn chưa có khóa đầy đủ; cần phân rã outcome/task, nội dung nghe/đọc/giảng và đánh giá thật. Không tự đánh dấu fullA2/HSK từ số lượng. TTS vẫn cần kiểm âm học; UI/máy thật/screenreader và hiệu quả học cần kiểm chứng.

## Tiếp nối đã nhập ngày 2026-12-02

- [x] foundation-batch-08 v1.0.0: zh-found-26…30, 5 bài/52 câu; so sánh, nguyên nhân–nhượng bộ–điều kiện, bổ ngữ khả năng, 得/的/地 và ôn tích lũy. Pinyin cho cả 50 ví dụ và 10 đoạn nghe/đọc.
- [x] a2-batch-01 v1.0.0: en-a2-01…05, 5 bài/52 câu; quá khứ tiếp diễn, nghĩa vụ/cấm/tùy chọn, kinh nghiệm hiện tại hoàn thành, just/already/yet và for/since, bài ôn trong tình huống mới. Đây mới là mở đầu A2.
- [x] Hai batch có 40 mục giảng, 100 mục từ theo bài, 100 ví dụ/dịch, 20 đoạn và 104 câu thật. Tổng 72 bài mới/634 câu mới; cùng legacy là 866 câu. Không gọi các từ ôn lại là từ mới độc lập.
- [x] Đăng ký nguồn tham chiếu và quyền dùng; tự viết nội dung, không nhập bài tập British Council/Cambridge/Oxford. Giữ MIT bản gốc và attribution hiện có.
- [x] Nhập DB sau backup `backups/lexora-2026-12-02-before-curriculum.sqlite`; sáu bảng người học giữ nguyên. Audit 5.293 phép chấm, 0 lỗi kỹ thuật; 53/53 tests. Hai bài đại diện mở trên UI thử, một câu trả lời được chấm; không làm giả lượt học gia đình.
- [x] Hiển thị Pinyin câu ví dụ khi có trong pack; không tự suy hoặc thay dấu. Audit đi theo thứ tự lộ trình để thử cả A1→A2.
- [ ] Audio batch mới: xem số binding thực tế trong COVERAGE_REPORT.md và manifest; không coi tiến trình đang chạy là đã hoàn tất. Tất cả vẫn generated-unreviewed.

Kiểm định chi tiết: [batch08/A2-01](docs/CONTENT_REVIEW_BATCH_08_A2_01.md). Ledger gắn checksum: `content/audits/text-review-2026-12-02.json`. Ledger 2026-11-30 chỉ giữ phạm vi cũ, không tự áp sang bài mới.

### Batch kế tiếp, không làm lại batch vừa nhập

1. `en-a2-06…10`: tương lai (will/going to/hiện tại tiếp diễn có lịch); điều kiện thực if+present/will; lượng từ much/many/a little/a few/enough/too; because/so/although/but và đọc liên kết ý; một bài ôn tích lũy mới. Mỗi mục cần giảng nghĩa/ngoại lệ, tình huống nghe/đọc khác nhau và câu luyện đa dạng. Tiên quyết bắt đầu en-a2-05, order 36…40.
2. `zh-found-31…35`: vị trí/đường đi với 从/到/离, 给 và người nhận, bổ ngữ hướng 来/去 theo điểm nhìn, câu 把 nhập môn với vật xác định/kết quả, bài ôn có nhiệm vụ liên kết. Tự đối chiếu nguồn, không gán HSK khi chưa mapping. Tránh đưa 把 vào đoạn nhập môn trước khi được giảng.
3. Bổ sung Pinyin thủ công cho ví dụ 26 bài cũ; giữ bất biến ID/version/checksum đã nhập, không chạy lại script tác giả cũ để ghi đè bản hiện hành.
4. Tiếp tục A2 đến blueprint năng lực đủ rõ rồi mới B1–C2; TOEIC Parts1–4/6–7, phần Part5 còn lại và HSK theo syllabus/version chính thức vẫn chưa có khóa đầy đủ. Kiểm định âm thanh độc lập và hiệu quả học chưa có bằng chứng.

Các mục phía dưới là checkpoint lịch sử; các số 62 bài/530 câu/124 đoạn là số trước ngày 2026-12-02.

## Rà toàn bộ nội dung hiện có — 2026-11-30

- [x] AI đọc/rà62bài mới,230mụcgiảng,688cặpvídụ/dịch,124đoạnnghe/đọc,530câumới; rà232câulegacy riêng. Không gánhuman-reviewed.
- [x] `npm run content:audit`:90nhómbài/762câu,4721phépkiểm,0lỗikỹthuật; hai hồ sơ giả lập đi hết lộ trình/tiênquyết trongDBbộnhớ, không ghiDBgiađình.
- [x] Sửa4câuphủđịnhchấpnhận没/没有, giải thíchrútgọntrongbài9/13; thêmPinyin2đoạn vàcâunghezh-pinyin-map; versionpack/archivesgiữID.
- [x] Kiểm406WAV/128bindings:62/62bàinghe và60/62bàiđọccófilelocal,6/6dictation. Chưa duyệtchấtlượngâmhọc;2bàiđọctrộnHanzi/Pinyincầnxửlýtay.
- [x] MởLAN0.0.0.0:5173, choRF1918quađịnhtuyến, khôngliệtkêtừng/24; firewallxácminh,accountvẫntáchquyền.
- [ ] Người/bảnthuđốichiếuphátâm, PinyinvídụTrung/mobilenhậpdấu, nghecặptốithiểu và độkhó/hiệuquảhọccònthiếu. ChưacógiáotrìnhA2–C2/TOEICđầyđủ/HSKtheocấp.

Chi tiếtvàbảng62bài: [Báocáoràgiáotrình](docs/CURRICULUM_AUDIT_2026-11-30.md). Cácmụcphíasaugiữlịchsửcôngviệc,khôngthayphạmviauditthànhchứngnhậnchuẩn.

## Học thử 2026-11-30

Đã thửUI thật4bài en-found-01/02, zh-found-01/02:32câu khác nhau/49lượt trongDB sao chép, không thaytiếnđộ giađình. Đã sửa transcript tínhhỗtrợ, nútôncâusai/cóhỗtrợ và hướngdẫnnhậpTrung;50/50tests. [Báo cáo đầy đủ](docs/LEARNER_TRIAL_2026-11-30.md). Không coi là human-review hoặc xácnhậnTTSchuẩn.

- [ ] Bổ sung nghe phân biệt cặp tối thiểu/audio đối chiếu, nhất làship/sheep; câu nghe hiểu thông tin chưa chứng minh nhậnbiếtâm.
- [ ] Pinyin từngvídụ từvựngTrung nhập môn, kèmversionpack/kiểmthanh; côngcụgõPinyin trên mobile.
- [ ] Đối chiếu phát âmTTS bằng bảnthu nguồn/người bảnngữ, giữnhãnchưaduyệt chođếncóbằngchứng.
- [ ] Ôn mẫu câu sát lỗi và tiếp tục học thử A1/TOEIC/HSK/thiếtbị thật.

## Phase 1 — nền tảng kỹ thuật

- [x] JSON packs version/checksum bất biến, SQLite, giữ nguyên 232 ID cũ và raw lexora-v1/biên nhận; profiles/sao lưu/restore không ghi đè.
- [x] API phân trang, escape nội dung, loopback/Host/Origin, level riêng hai ngôn ngữ; không gửi toàn question bank vào browser.
- [x] Schema migrations 1–3. Migration 2 thêm SRS/diagnostics; migration 3 đưa lịch sử nền tảng có sẵn vào lịch ôn với repetitions=0, không bịa mức thành thạo; legacy không tính.
- [x] JSON backup/restore kèm SRS và diagnostics; SQLite backup giữ toàn bộ.
- [ ] Đánh giá screen reader, nhiều browser/thiết bị thật, thử nguồn điện/ngắt tiến trình khi ghi dữ liệu. Không có bằng chứng cho các môi trường này.

## Phase 2 — nguồn và inventory

- [x] 50 objective nền tảng/mở rộng + 2 bổ trợ âm và 5 objective Part5 có ID, nguồn, tiên quyết, đánh giá và bài thật. CEFR, TOEIC Parts 1–7, GF2021, HSK2, HSK3-2025 vẫn tách nhãn.
- [x] CMUdict 135166 mục, CC-CEDICT 125479 mục đã tải/nhập kèm checksum/license; tra được trong UI. Không cộng từ điển vào vốn từ đã dạy.
- [x] Nghiên cứu nguồn chuẩn và Tatoeba/Wiktionary/Make Me a Hanzi; không nhập tài sản chưa xác định đủ quyền.
- [x] Chọn model/voice Kokoro dựa nguồn chính thức và license; bundle Be Vietnam Pro kèm OFL.
- [ ] Phân rã 84 scope A1 còn lại/A2–C2/thi thành objective chi tiết và blueprint có thứ tự; kiểm tra mapping HSK theo syllabus chính thức/version cụ thể. Chưa có nội dung mới cho các cấp GF/HSK; Part5 có batch mở đầu, các Parts khác vẫn thiếu.
- [x] Tải/import thư viện bổ trợ MIT 33 PDF/78 MP3 và UNG 1 PDF; lưu bản gốc/giấy phép/checksum, mở trong #open-courses. Kiểm kê đủ 12 Unit MIT, không tính vào bài Lexora/HSK.
- [ ] Nếu cần dữ liệu Tatoeba/Wiktionary/nét chữ: pin bản ghi/revision/license/attribution; chữ và audio có giấy phép riêng. Đây chưa là dữ liệu đã import.

## Phase 3 — mốc nền tảng đã biên soạn, chưa được người duyệt

- [x] Batch01 v1.0.1: en/zh-found-01…05.
- [x] Batch02 v1.0.1: en/zh-found-06…10, 10 bài/80 câu.
- [x] Batch03 v1.0.1: en/zh-found-11…15, 10 bài/80 câu.
- [x] Batch04 v1.0.1: en/zh-found-16…20, 10 bài/84 câu, có hai bài ôn tích lũy trong tình huống mới.
- [x] Pronunciation supplement v1.0.0: bản đồ IPA broad và hệ Pinyin, 2 bài/16 câu; vị trí gợi ý trong lộ trình.
- [x] Mỗi bài có giảng tiếng Việt, IPA/Pinyin, ví dụ và dịch, cấu trúc/cách dùng/ngoại lệ/lỗi Việt, nghe/đọc và câu luyện có gợi ý riêng. Mục từ mỗi ngôn ngữ đã đạt khoảng 200–300 nghĩa quy ước không trùng, không lấy số từ điển làm số đã dạy. Số chính xác sinh từ report.
- [x] Chỉnh câu dẫn không rõ, đáp án mở rộng quá văn bản, đoạn đọc có thì chưa giảng và tách một số nghĩa; bản trước giữ archive, không phá ID/tiến độ.
- [x] Batch05 v1.0.0: en-found-21…25, 5 bài A1 mở rộng, 20 mục giảng/50 mục từ/42 câu, chưa xác nhận toàn A1.
- [x] Batch06 v1.0.1: zh-found-21…25, 5 bài giao tiếp mở rộng, 20 mục giảng/52 mục từ/42 câu; có Pinyin, không gán HSK. Bản 1.0.0 giữ archive; sửa gloss hai trang khác hai tờ.
- [x] TOEIC Part5 batch01 v1.0.0: 5 bài/46 mục từ/62 câu, 20 mục giảng; bài ôn 30 câu, bốn lựa chọn và bản dịch/giải thích tiếng Việt. Chưa hiệu chỉnh độ khó hoặc quy đổi điểm; chưa phủ trọn Part5.
- [ ] Người dạy/người bản ngữ kiểm định từng IPA/Pinyin, dịch và độ tự nhiên. Hiện **0 bài human-reviewed**; xem các file CONTENT_REVIEW.
- [ ] Thử người Việt mới học để phát hiện quá tải; bổ sung gloss/trình tự đầu vào, thêm bài nghe phân biệt dựa bản thu được duyệt.
- [ ] Nền tảng là phạm vi nội bộ, chưa chứng minh bao phủ trọn Pre-A1/A1/HSK. Không chuyển nhãn thành hoàn thành chuẩn từ số lượng.

## Phase 4 — đã có các luồng chính

- [x] Lộ trình thứ tự xuyên mức; đọc trước; kiểm tra cả bài khóa theo tiên quyết; luyện riêng/sổ tay giữ hoạt động.
- [x] SRS theo profile/ngôn ngữ, due date/interval/repetitions, sai ôn hôm nay, gợi ý ngày mai, đúng 1/3 ngày rồi tăng; làm sớm không đẩy hạn.
- [x] Kiểm tra đầu vào 10 câu lấy mẫu, lưu riêng và gợi ý bài ôn; không cộng completion/SRS/lượt luyện thường, không chứng nhận chuẩn. Hiện thiên kiến thức/đọc, chưa đo nghe/nói.
- [x] Thư viện từ/ngữ pháp/nghe–đọc có nội dung thật, lọc theo mức, tìm kiếm và phân trang; audio local xuất hiện khi đã tạo.
- [x] Kết quả theo profile/ngôn ngữ, kết quả đầu vào gần đây, bài ôn tích lũy en/zh-found-20.
- [ ] Hiệu chỉnh blueprint/độ khó và ngưỡng khuyến nghị với dữ liệu thật; mở rộng nghe khi audio đã được người duyệt. Không gọi heuristic hiện tại là đo thành thạo được kiểm định.

## Phase 5 — có engine và file thật, chưa phủ hết

- [x] Kokoro ONNX en v1.0/zh v1.1-zh, giọng/weights/config và SHA256 được ghi ở audio-models.json; license/model cards có trong licenses. Venv riêng, không paid API.
- [x] Generator batch có cache text+voice+model/settings và content hash binding, ghi manifest atomic, resume và danh sách lỗi; --offline khóa socket khi tạo.
- [x] WAV local có SHA/PCM/frame/giây, hội thoại nối hai giọng và segment theo lượt nói. Player ưu tiên local, đổi tốc độ/lặp/nghe đoạn; fallback ghi rõ.
- [x] Font Be Vietnam Pro 4 trọng lượng đã bundle/OFL/commit/checksum; không gọi Google Fonts.
- [x] Test kỹ thuật WAV/font/HTTP localhost; browser thực sự giải mã/phát một WAV local (readyState=4/currentTime tăng). Không coi kiểm tra kỹ thuật là duyệt phát âm.
- [ ] Tạo hết **124 passages** và audio câu ví dụ; xem COVERAGE_REPORT.md/manifest để biết số thực tế. Các file có thật gồm đoạn/câu/bản nối, không tính job đang chạy là đã có.
- [x] Cả 6 câu dictation hiện hành đã có binding/WAV local, generated-unreviewed; không còn phụ thuộc Web Speech cho sáu câu này khi dùng file.
- [ ] Xử lý tay passage dạy Pinyin/mixed-script; không để G2P tự bỏ chữ Latin rồi gọi là bài nghe chính xác.
- [ ] Nghe duyệt phát âm, thanh nhẹ/biến điệu/từ đa âm, sai chữ/số, tốc độ/độ tự nhiên. Hiện **0 audio human-reviewed**.
- [ ] Kiểm thử khi ngắt Internet vật lý cho toàn luồng đã chọn, xác nhận không rơi vào Web Speech fallback; hiện chỉ có bằng chứng generator khóa socket, HTTP local và browser phát WAV local.

## Batch tiếp theo chính xác

1. Tiếp tục TTS từ số thực tế trong COVERAGE_REPORT.md/manifest, dùng --offline --passages-only --limit 12; không tạo lại model/audio đúng hash, không chạy hai writer. Cần 124 passages sau batch06/Part5, không còn 84/94/114. Audio chữ Latin/Pinyin mixed-script vẫn cần xử lý tay. Xem checkpoint để biết đã dừng writer hay còn chạy.
2. Duyệt ngôn ngữ/âm thanh cho 62 bài mới; chưa có người duyệt độc lập. Không đổi human-reviewed theo kết quả test.
3. Kiểm kê A1 còn thiếu sau batch05: superlative chưa có bài riêng, hỏi Wh đầy đủ, giới từ/miêu tả/thói quen đa ngữ cảnh và nghe phân biệt. Lập blueprint cụ thể rồi bổ sung 5–10 bài; không coi PDF UNG là đã dạy toàn A1.
4. Phân rã A2 và Mandarin theo chuẩn/version nguồn chính thức; biên soạn nội dung tiếng Việt và bài luyện. Kho MIT có bài gốc rộng hơn nhưng chưa được chuyển thành khóa Việt/HSK. Các track A2–C2, TOEIC Parts 1–7, GF/HSK vẫn chưa hoàn thành; Part5 có 5 bài đầu và cần mở rộng/hiệu chỉnh trước khi nói đủ phạm vi.
5. Tài liệu MIT phần III có liên kết nguồn 9.12 trùng 9.11; không tạo/đổi tên thành bản thu 9.12. Nếu tìm được bản khác phải kiểm nguồn và giấy phép trước. Có thể tải lại/cached-check bằng fetch-open-course.py; không cần tải 111 tệp lại khi SHA còn đúng.

Mỗi batch phải mở/luyện được, kiểm đáp án và cập nhật coverage/checkpoint. Đã có docs/CONTENT_REVIEW_BATCH_05.md và docs/CONTENT_REVIEW_BATCH_06_TOEIC_01.md; kiểm file/chấm đúng không thay kiểm định người dạy. Giữ bản gốc PDF/MP3 và attribution của MIT/UNG khi sao lưu/chuyển máy.

Cập nhật audio checkpoint3: phát hiện G2P đọc sai 多长时间; đã thêm quy tắc theo cụm và kiểm7mẫu đầu ra Misaki, fingerprint cho câu bị ảnh hưởng, thu hồi binding cũ/giữ biên nhận, API không trả asset thu hồi. Không coi kiểm âm vị là người nghe duyệt. Writer passages hiện chạy có resume; xem docs/CHECKPOINT.md trước khi khởi động job mới để tránh hai writer.

## Cập nhật checkpoint4

- [x] LAN có mã gia đình, cookie ký/giới hạn thử, Host/Origin/peer guard; firewall chỉ Node TCP5173/Wi-Fi/34.102 cho34/24 và0/24, được user duyệt UAC và xác minh. Không mởWAN hoặc tắt firewall.
- [x] ID lượt học tương thích HTTP LAN bằng getRandomValues;40tests pass.
- [x] Batch07 v1.0.0 en-found-26…30:5bài/50mục từ theo bài/42câu/20mục giảng/10passages.17dạng biến đổi cólemma/canonical theo gốc. Nội dung chưa human-reviewed.
- [ ] Thử thực tế điện thoại/máy thứ hai; router phải có đường giữa0/24 và34/24 nếu dùng hai subnet.
- [ ] Rà lại lemma/nghĩa cho batch cũ; không quy đổi số từ biến đổi thành vốn từ mới độc lập.

Kho hiện62bài/530câu mới và124passages. Writer93539 đã khởi động lại với inventory124, bỏ qua cache đúng; không start writer thứ hai. Xem checkpoint hiện hành để tiếp tục audio và các cấp học còn thiếu.
