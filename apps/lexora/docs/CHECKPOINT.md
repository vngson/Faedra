# Checkpoint 4 — Lexora, 2026-11-28

**Chưa hoàn thành toàn bộ Master Plan.** Đọc file này trước khi tiếp tục. Checkpoint1–3 giữ trong CHECKPOINT_01.md/CHECKPOINT_02.md/CHECKPOINT_03.md; không chạy lại từ đầu hoặc reset DB.

## Mở rộng lần 2 — 2026-12-02 — đọc trước

Đã nhập 25 bài / 294 câu: A2 batch02/03 (en-a2-06…15), Mandarin batch09/10 (zh-found-31…40), TOEIC Part6 batch01 (en-toeic6-01…05). Mỗi pack có 5 bài, 50 ví dụ, 20 mục giảng và 10 đoạn. Kho hiện có 97 bài mới / 928 câu mới; cùng legacy là 1.160 câu. Inventory v0.8.0. Nguồn mới đã hợp nhất vào content/sources.json; không sao chép đề thương mại. Báo cáo: docs/CURRICULUM_EXPANSION_2026-12-02.md.

Pinyin: đã biên soạn và rà chéo AI 295 ví dụ cũ (282 câu không trùng). Cả 445 ví dụ Mandarin hiện hành có Pinyin cả câu. Sáu phiên bản mới: batch01=1.0.3; batch02/03=1.0.4; batch04=1.0.3; batch06=1.0.2; pronunciation=1.0.3. Bản trước lưu nguyên byte trong archive; nguyên văn, bản dịch, câu hỏi và đáp án không đổi. Ledger từng câu và checksum trước/sau: content/audits/pinyin-example-review-2026-12-02.json. Không dùng ledger cũ như thể đã rà checksum mới.

Các pack mới đã được rà chéo AI. Root đã sửa điểm mơ hồ về ga, dự định tặng quà, giờ hẹn, tên thì và các thứ tự câu hợp lệ. Part6 có 32 câu đúng dạng bốn lựa chọn, 36 câu hỗ trợ; bài ôn có 4 văn bản/16 ô. Mọi câu đúng dạng hiển thị toàn đoạn. Năm reading gapped đặt audioStatus=not-applicable-gapped-exam-reading; generator và thống kê audio loại khỏi phạm vi cần đọc. Cả năm script tác giả mới tái tạo đúng đối tượng JSON đã rà.

Kiểm tra cuối: 56/56 tests đạt; log .test-artifacts/expansion-02-tests.log. Audit 125 nhóm/1.160 câu/7.038 phép chấm, errors0 (97 bài modern). Browser thật trên DB bộ nhớ5180 đã mở Part6-01, làm q01=confirmed nhận đúng/giải thích, mở zh01 thấy Pinyin và zh40 đầy đủ. Không tuyên bố đã bấm294câu trên browser; không human/acoustic review. Ledger: content/audits/text-review-2026-12-02-expansion-02.json.

Backup: backups/lexora-2026-12-02-before-expansion-02.sqlite. Import11pack mới/phiên bản mới; sáu bảng người học khớp backup, quick_check=ok. Hai tài khoản đã login/logout và đọc HTTP200 các bài A2-10/15,Part6-05,zh01/35/40. Không đổi prefs/mật khẩu/lượt học thật. Server gia đình cũ session28187 dừng đúng session; server mới --lan session7469 nghe0.0.0.0:5173, IP snapshot192.168.34.100. Server thử session78081/5180 đã dừng và xác nhận không truy cập được.

Audio: job cũ session56743 (launcher15120, Python con24292) vẫn có thể chạy --offline --passages-only --limit20, với inventory144 đoạn của phiên trước. Snapshot đã xong19/20 binding mới. 25 bài vừa nhập không nằm trong job đó. Không mở writer thứ hai. Kiểm tra session/process/manifest trước khi tiếp tục. Sau khi job cũ kết thúc, chạy --offline --verify-cache rồi --offline --passages-only --limit45 để tạo45đoạn mới cần audio; năm reading gapped N/A không tạo. Hai mixed-script zh01/04 reading vẫn cần xử lý tay. PCM/hash không chứng minh phát âm chuẩn.

Phần tiếp theo: CONTENT_BACKLOG.md mục mở rộng lần2, en-a2-16…20, zh-found-41…45, Part7 batch01. Chưa đủ toàn A2/B1–C2/TOEIC/HSK. Giữ branding/DB/ID; không làm lại batch01 hoặc ghi khác checksum cùng version. Các mục dưới là lịch sử.

## Tiếp nối giáo trình — 2026-12-02

Đã nhập foundation-batch-08 và a2-batch-01 v1.0.0 (mỗi pack 5 bài/52 câu). Có 100 mục từ theo bài, 100 ví dụ/dịch, 40 mục giảng, 20 đoạn nghe/đọc. Mandarin mới có Pinyin cả 50 ví dụ; lib/content.js trả examplePinyin và app.js escape/hiển thị bằng class cũ. Không thay branding, không thêm dependency. Canonical sense mới tách book/answer/return/rain động từ và for chỉ thời lượng.

Inventory content/curriculum.json v0.7.0 thêm 10 mục tiêu: zh-found-26…30 nối bài25, en-a2-01…05 nối en-found-30, order31…35 trước TOEIC. Đây là A2 mở đầu, không chứng nhận A1/A2 hay HSK hoàn chỉnh. Bốn nguồn mới tại content/sources.json chỉ reference-only; không tải/copy tài sản có bản quyền. Script tác giả scripts/author-continuation-2026-12.py không ghi đè cùng version khác nội dung.

Backup trước import: backups/lexora-2026-12-02-before-curriculum.sqlite. So sánh profiles/accounts/attempts/bookmarks/review_cards/lesson_completion sau import bằng backup, quick_check=ok. Không reset credentials, không seed lại. Tests53/53; audit100nhóm/866câu (72mới/634câu),5293phépchấm,errors0. Audit đã đổi thứ tự từ ID sang thứ tự lộ trình vì A2 cần chạy sau A1; vẫn kiểm DAG toàn cục.

Browser thử bằng createApp database :memory: trên loopback5180: mở en-a2-01 (whole-lesson locked đúng), luyện riêng q01=were nhận phản hồi đúng, đổi sang zh/mandarin-foundation và mở zh-found-26 có Pinyin ví dụ. Không ghi attempt vào tài khoản gia đình. Báo cáo docs/CONTENT_REVIEW_BATCH_08_A2_01.md; ledger content/audits/text-review-2026-12-02.json. Audio chưa được nghe duyệt. Ledger cũ chỉ có phạm vi cũ.

Đã khởi động server gia đình --lan ở session28187, 0.0.0.0:5173, IP snapshot192.168.34.100. Không dừng process20668: đó là cua_node ./server.mjs, không phải server Lexora 5173. Server thử session67225 chỉ database bộ nhớ; dừng sau QA. Job audio --offline --passages-only --limit20 session56743; phải kiểm trạng thái cuối bên dưới trước khi chạy writer khác. Generator đã nạp inventory144đoạn, cache giữ nguyên; hai mixed-script cũ vẫn cần xử lý tay.

Tiếp theo chính xác: xem mục 2026-12-02 trong CONTENT_BACKLOG.md, bắt đầu en-a2-06…10 và zh-found-31…35. Các phần A2–C2/TOEIC/HSK chưa hoàn tất; không reset hoặc biên soạn lại batch cũ. Số liệu audio hiện hành lấy từ manifest và COVERAGE_REPORT.md.

Xác minh cuối cùng phiên này: server thật 5173 trả HTTP200 cho en-a2-01 sau login sonvn và zh-found-26 sau login aiky; đã logout cả hai phiên, không tạo attempt thật. Không lưu mật khẩu rõ vào tài liệu. Server thử5180 đã dừng, xác nhận không truy cập được; server gia đình vẫn200. Generator audio session56743 là một writer có launcher15120 và Python con24292, cùng lệnh --offline --passages-only --limit20 (không phải hai job độc lập). Snapshot đã hoàn tất bốn binding nghe zh-found-26…29; job còn chạy khi ghi checkpoint, chưa gọi là xong20đoạn. Kiểm tra PID/lệnh/manifest trước lần tiếp tục; sau khi job kết thúc chạy content:audit/content:report để cập nhật số cuối. Không chạy thêm writer song song. Nếu job đã dừng giữa chừng, chạy lại cùng lệnh để dùng cache và tiếp tục.

## Rà toàn bộ giáo trình và LAN rộng — 2026-11-30

Xác minh cuối: đăng nhập hai tài khoản qua IP LAN thành công; mỗi tài khoản chỉ thấy hồ sơ của mình và đọc chéo bị chặn (403). Các bảng profiles, accounts, attempts, bookmarks, review_cards, lesson_completion giữ nguyên so với backup trước audit; SQLite quick_check trả về ok. Browser đã xác nhận phiên bản 1.0.2 của bài zh-pinyin-map hiển thị Pinyin cho cả bài đọc và lời thoại bài nghe, sau đó đăng xuất; không tạo lượt học trên tài khoản thật.

User yêu cầukiểmtoànbộđểbắtđầuhọc vàkhôngmởtừngsubnet. ĐãAIđọc62modernlessons/230sections/688examples/124passages/530q gồm distractors,232legacyq+passages riêng. Bằngchứng docs/CURRICULUM_AUDIT_2026-11-30.md, content/audits/curriculum-audit.json và text-review-2026-11-30.json gắn10packchecksums. ChỉAItext/sourcecrosscheck,khôngđổihumanreview0 hoặcchứngnhậnphátâm.

Scripts/audit-curriculum.mjs (npmruncontent:audit) dùng2profilesen/zh trongmemory đi hết90nhómbài/762q, mởsessiontheotiênquyết/kiểmDAGtoàncục, từnglựachọn/đápán/NFCNFD/feedback/completion,4721gradingchecks,errors0. KhôngghiDBthật. 51/51testspass saupatch. Verifyaudio--offline--verify-cache:406WAV/128bindings hợpchecksum/PCM/thamchiếu;62L+60R/124passages,2mixedreading1/4chưacóWAV,0acousticreview. Khôngcònaudiowriterkhikiểm.

Sửa4qzh09q01,13q01,14q02,20q02accept没/没有,giảithíchlesson9/13và2typoVI;thêmPinyinzh-pinyin-mapL/R+q06. Finalpacksbatch02=1.0.3,batch03=1.0.3,batch04=1.0.2,pronunciation=1.0.2. Đãarchivecácversiontrunggiankhôngsửacùngchecksum,giữIDs. Backuptrướcbackups/lexora-2026-11-30-before-full-audit.sqlite;đãimportfinalDB. Khôngchạyauthseed/resetpassword.

LANlib.allowedPeer naychoIPv4RFC1918bấtkể/24 (khôngpublic/Tailscale/linklocal),HostvẫnIPmáyhiệntại/Origin/auth. FirewallUACthànhcôngreadbackAnyremote10/8+172.16/12+192.168/16,WiFiTCP5173Node. Restartserver session18570,URLsnapshot192.168.34.100. Chưađo2thiếtbịkhácsubnetthật;khôngđổirouterNAT. docs/LAN.mdviếtlạibỏLocalSubnetcũ. ReportgeneratorbổsungauditvàLANmới,tránhghiđèQAkhiregenerate.

Cònthiếu:acousticreviewPinyinTTS,tiệnnhậpPinyin/mobile,vocabexamplePinyin,cặpngheâm,giáotrìnhhigher/HSK/TOEICcònthiếutheobacklog. UsercóbắtđầunềntảngPreA1/Pinyin,sauđóA1/Mandarinfoundation;khôngtuyênbốMasterhoànthành.

## Học thử người dùng — 2026-11-30

Đã thử bằngIAB4bài/32câukhácnhau,49lượt trong bảncopy .test-artifacts/learner-trial-2026-11-30.sqlite, trial-en24lượt/trial-zh25lượt. Khôngsửdụngsonvn/aiky để học; productioncảhai0lượt trước/sau,UUID/prefsgiữ. Báocáo docs/LEARNER_TRIAL_2026-11-30.md chứa nguồnđốichiếuBC/MIT, bướcUI,lỗi,giớihạn.

Sửaapp.js: mởtranscripttrướckhinộp đánh hinted=true kểcảẩn, diagnosticdisabletranscript; summaryhỗtrợ và nútônchỉcâusai/hinted; hướngdẫnHanzi/Pinyintheođề. Backendregressiontest ngănhintđúng→hoànthành, cleanretry→unlock. Browserđãthử8/8+1hỗtrợ→ôn1câu→1/1+0hỗtrợ, reloadlịchôn giữ. 50/50testspass. Khôngđổischema/pack/đápán/phiênbảnnộidung hay gánhuman-reviewed. Mọirequestscripttrênserver5173 đọcapp.js từdisk nênuserchỉcầntảilạitrang,khôngcầnrestart. DBtestcònđểaudit,serverthử5180dừngsaukhihoànthành (session32260). ServergiađìnhPID10164 khôngdừng.

Audiođãplayready4/timeincreases/0.65rate;chưacókiểmâmhọc bằngtai/giáoviên,khôngtuyênbốchuẩnphátâm. Backlog/Coverageđãghiphạmvi4/62bài/32câu vànhữngthiếunghemimimalpairs/Pinyinvídụ/mobileinput/ônmẫucâusátlỗi. Khôngdùng49lượtthửđểđánhgiáhiệuquảhọcngườimới.

## Tài khoản/mật khẩu riêng — 2026-11-30

VisualQA cuối: login390×844 không tràn ngang (scrollWidth390), panel513.6px; desktop panel gọn sau min-height0. Đã reset viewport và logout cả hai phiên browser thử. URL hiện tại http://192.168.34.100:5173/login (IP động). Không thêm password rõ vào repo hoặc docs.

Yêu cầu mới thay thế việc bỏ login trước đây: đã tạo accounts sonvn→hồ sơsonvn, aiky→hồ sơái kỷ, giữ UUID/ngôn ngữ/tiến độ. scripts/seed-accounts.mjs idempotent, mật khẩu ngẫu nhiên chỉ bàn giao trong chat, KHÔNG ghi lại plaintext. lib/auth.js tạo accounts và account_sessions trongSQLite, salt+scrypt64byte, session32byte chỉ lưuSHA256, hết hạn12h, logoutrevoke, giới hạn10lần/10phút theopeer kể cả concurrent. Auth enabled khi cóaccount; không bypass localhost. Server chặn API/assets riêng khi chưalogin, Host/Origin/peer cũ giữ. Mỗiaccount chỉ thấy/ghi đúngprofileId, backup chỉ ownprofile, chặnprofilePOST/restore/migrate-v1, receipttrảrỗng. Hồ sơ cũ giữ trongDB và backup.

UIlogin.html/login.js dùng logo/font/màu hiện tại, label/autocomplete/passwordmask/showtoggle/errorstates; frontend401→/login, bỏ chọn người khác và thêmlogout trongCài đặt; skiplegacybrowsermigration khilogin. Backuptrước: backups/lexora-2026-11-30-before-accounts.sqlite. 49/49testspass gồm hash/loginexpiry/revoke/throttle/IDOR/ownbackup. Browserthực IAB đã đăng nhập sonvn→EN, logout, aiky→ZH đúngtên vàPinyin; logoutlạivềlogin. Đã phát hiện/sửa login-panel bịCSSmain min-height720px. Server session7427, LAN IPsnapshot192.168.34.100. Chưa testđiệnthoại thật. HTTP LAN chưaTLS; tài liệu nêu chỉ mạngtin cậy. Chưa có UIđổi/quênmật khẩu. Cácphần dưới là lịch sử.

## Hồ sơ gia đình và lệnh LAN mặc định — 2026-11-29

User yêu cầu mở0.0.0.0 và seed2người học. Đã thêm scripts/seed-family.mjs, npm run seed:family, idempotent theo tên NFC/vi lowercase và không reset tùy chọn đã đổi. Đã seed DB thật: sonvn (en/pre-a1/both), ái kỷ (zh/pinyin-foundation/both). Giữ4hồ sơ cũ. Hồ sơ không mật khẩu theo yêu cầu trước, dùng chọn trong Mục tiêu học tập; localStorage nhớ riêng từng thiết bị. package dev nay node server.mjs --lan, lan giữ nguyên, local là loopback. Kiểm thực tế đầu turn thấy serverPID33676 đang127.0.0.1 nên đã restart đúngprocess sang--lan. Toàn bộ tests47/47pass gồm seedkhôngtrùng/khôngghiđè; không chỉ47 nội dung mới (có tests khác sẵn từ phiên xen kẽ). docs/LAN.md cập nhật. Chưa thử điện thoại thật.

## LAN động — yêu cầu mới nhất 2026-11-28

Yêu cầu tiếp theo: user muốn bỏ mã gia đình. Đã xóa loginPage/lan-login/cookie/HMAC và việc đọc/tạo runtime/lan-access.json khỏi code, bỏ redirect401 ở frontend và CSS màn hình mã. Giữ Host/Origin/peer subnet động và firewall LocalSubnet. Hồ sơ/DB không thay đổi; file credentials cũ để nguyên, không dùng nữa. Toàn bộ tests40/40pass (bỏ test đăng nhập, thay bằng truy cập trang/API/backup không cookie và giữ kiểm Origin/Host/cross-site). Server restart session76710, IP snapshot34.102; docs/LAN.md và README đã cập nhật. Các ghi chú mã bên dưới là lịch sử, không còn áp dụng.

Đã áp dụng và đọc lại firewall thành công: LocalAddress Any / RemoteAddress LocalSubnet / Wi-Fi / TCP5173 Enabled Allow. ServerPID7020, session12489. Smoke IP hiện tại34.102: gate200, API trước login401, login303, catalog sau login200; runtime allowedSubnets đã rỗng. Toàn bộ tests41/41pass. Không cần set IP khi đổi Wi-Fi; chỉ xem IP mới rồi truy cập. Chưa thử đổi Wi-Fi thật/điện thoại sau bản sửa.

User yêu cầu bỏ IP cố định, tự xem IP khi đổi Wi-Fi và truy cập từ thiết bị cùng mạng. lib/lan.js nay đọc networkInterfaces ở mỗi request, Host chỉ IP máy hiện tại/localhost, peer cùng subnet hiện tại. Bỏ LEXORA_LAN_IP/SUBNETS và xóa allowedSubnets lịch sử khi khởi động, giữ mã/secret. server vẫn0.0.0.0:5173; log IP chỉ snapshot. Firewall script chuyển LocalAddress Any + RemoteAddress LocalSubnet, chỉ Wi-Fi/Node/TCP5173. Đã gọi UAC cập nhật và restart server trong exec session12489; kiểm trạng thái thực bằng cmdlets trước khi báo hoàn thành. LAN tests5/5pass trước restart, gồm đổi IP/subnet không restart access controller. docs/LAN.md đã viết lại theo hành vi mới; các mục dưới là lịch sử có IP cố định, không dùng lệnh set LEXORA_LAN_IP cũ. Không sửa router/DNS/Windows IP. Chưa đổi Wi-Fi vật lý/kiểm điện thoại sau sửa.

## Cảnh báo sau chuyển Wi-Fi 2026-11-28

Kiểm tra theo báo cáo SonVN giới hạn kết nối: máy đã quay lại SSID Son VN (BSSID30:fc:68:1a:a7:de), IP192.168.34.102/24 gateway34.1. Không do agent chuyển. Internet host hoạt động: ping34.1/1.1/1.1.1.1 không mất gói, DNS example.com thành công, HTTPS example.com200, msftconnecttest/connecttest.txt200 đúng Microsoft Connect Test; Windows IPv4Connectivity=Internet. Hỏi user cảnh báo ở thiết bị nào/có mở web bình thường không, chưa có câu trả lời tại lúc ghi. Không reset router/DNS/Wi-Fi. **ServerPID10840 và firewall vẫn cấu hình1.14 từ bước dưới nên URL1.14 không dùng được khi host đang34.102; cần chốt mạng muốn giữ trước khi restart/cập nhật lại.**

## LAN mới nhất: đã chuyển Wi-Fi chính 2026-11-28

User đã chuyển máy chủ sang Wi-Fi chính. IP192.168.1.14/24, gateway192.168.1.1. Đã xác minh và dừng đúng process Node25980 server.mjs --lan rồi restart LEXORA_LAN_IP=192.168.1.14: exec session21476, PID10840, listener0.0.0.0:5173. Cập nhật firewall script qua UAC thành công, đọc lại LocalAddress1.14, Remote1/24+0/24, TCP5173 Enabled/Allow. Không còn chặn approval trước đó cho cấu hình này. Giữ nguyên DB/code/secret. HTTP IP mới200 gate, unauthenticated API401; chưa kiểm thiết bị thứ hai. URL hiện tại http://192.168.1.14:5173; không dùng34.102. Các mục phía dưới là lịch sử checkpoint cũ. Không đổi router/mở /16.

## Cập nhật LAN 2026-11-28: chờ xác nhận subnet Wi-Fi chính (lịch sử)

User cho biết máy34.x đã vào được, máy Wi-Fi chính có thể1.x không vào được. NIC vẫn192.168.34.102/24 gateway34.1, listener0.0.0.0:5173 PID25980; HTTP LAN từ host200. Firewall hiện vẫn chỉ34/24+0/24. Đã thêm1/24 vào runtime/lan-access.json (giữ code/secret), script enable-lan.ps1 và fixture LAN. **Chưa restart server, chưa cập nhật firewall** vì auto-review từ chối mở thêm1/24 khi chưa có xác nhận rõ của user. Cần hỏi duyệt đúng192.168.1.0/24; không bypass. Sau duyệt, chạy script admin, restart đúngserver, xác minh rule và runtime. Nếu router phụ NAT còn cần route/AP/forward hoặc máy chủ nối Wi-Fi chính; chưa biết router model/WAN IP. Xem docs/LAN.md phần chẩn đoán mới, các mục phía dưới là trạng thái checkpoint4 trước đó.

## LAN đã mở theo yêu cầu mới

- Địa chỉ máy chủ: http://192.168.34.102:5173, interface Wi-Fi. Cho phép subnet hiện tại192.168.34.0/24 **và subnet192.168.0.0/24 user yêu cầu thêm**. Không mở Tailscale100.x/link-local169.254.x hoặc public IP.
- Server LAN đang chạy trong exec session8398, Node24.22.0. Chỉ dừng session này nếu cần restart; không dừng process lạ ở cổng5173. SessionID chỉ tham khảo trong phiên hiện tại.
- `npm run lan` bật LAN; `npm run dev` vẫn loopback-only. LEXORA_LAN_IP chọn IP nếu nhiều NIC. `allowedSubnets` đã lưu trong runtime/lan-access.json; mã gia đình/sessionSecret cũng ở file này, bị Git ignore. **Không copy mã/secret vào source hoặc commit.** Đọc riêng accessCode nếu cần đưa user; không in sessionSecret.
- Cookie ký HMAC/HttpOnly/SameSiteStrict12giờ; mã thử sai giới hạn10/10phút. LAN yêu cầu mã trước API/media/dữ liệu; localhost trên máy chủ dùng trực tiếp. Host/Origin/peer CIDR đều kiểm, bỏ qua X-Forwarded-For. Đây là mã chung gia đình, không là tài khoản riêng tư giữa các profile.
- Firewall rule `Lexora-Family-LAN-TCP-5173`, groupLexora-Family-LAN: inbound TCP5173, chỉ Wi-Fi/LocalAddress192.168.34.102 và binaryNode tại C:\Users\sonvo\AppData\Local\Author Software\nvm\installs\v24.22.0\node.exe, RemoteAddress34/24 và0/24. ProfilePrivate/Public vì Wi-Fi hiện Public; edge traversalBlock. Đã đọc lại rule/port/address/program/interface để xác minh.
- Tạo rule cần Administrator: lần đầu path forward slash không hợp Firewall, đã chuẩn hóa; sau đó Windows từ chối quyền. User đã bấm **Yes UAC** cho script enable-lan.ps1, rule đã tạo thành công và xác minh. Đây là chặn quyền Windows đã giải quyết, không phải auto-review rejection. Không cần hỏi lại quyền mở hai subnet này.
- Script enable-lan.ps1 cập nhật đúng rule có group sở hữu, xác minh rule tồn tại, không tắt firewall/đổi loại mạng/mở routerWAN. Xem docs/LAN.md để chạy lại khi DHCP/Node thay đổi hoặc tắt riêng rule.
- Đã thử HTTP qua IP LAN thực ngay trên host: gate hiển thị, API401 trước login, login303/cookie đúng, catalog200 sau login, Origin ngoài403, localhost200. **Chưa thử thiết bị thứ hai hoặc router giữa hai subnet**. Thiết bị0.x cần route đến34.102; mở firewall không tạo route. Không báo giả đã xác minh điện thoại.
- Sửa crypto.randomUUID trong app.js thành newAttemptId ở learning.js, dùng getRandomValues khi HTTP LAN không có secure context; CSPRNG giữ nguyên. Cookie hết hạn thì app quay về cổng nhập mã.

## Nội dung có thật và batch mới

- 62 bài mới: English30 nền tảng/mở rộng +1hệ âm +5Part5; Mandarin25+1hệ âm. 230mục giảng tiếng Việt,688mục từ theo bài /634canonical senses quy ước (en358/zh276),62grammar,124passages có dịch, Mandarin có Pinyin. 530câu mới +232legacy =762câu/90lesson collections.
- Tất cả bài mới ai-authored-checked, **0 human-reviewed**. Không suy CEFR/HSK/TOEIC từ số câu/bài. Higher scopes còn84, trong đó Part5 scope-partial; curriculum v0.6.0 có62objective đã có bài.
- Batch07 v1.0.0, en-found-26…30:5bài/50mục từ/42câu/20mục giảng/10passages; superlative, Whquestions, -ed, tên12tháng/ngày và ôn borrow/lend/đổi lịch. 17dạng biến đổi có lemma/canonical theo gốc để không tính worked/cheapest thành nghĩa mới độc lập. Whose câu hỏi tách nghĩa với whose quan hệ. Đọc docs/CONTENT_REVIEW_BATCH_07.md.
- Đã rà: superlative phải có nhóm/tiêu chí; my best không có the; who chủ ngữ khác tân ngữ; did+nguyên dạng; -ed theo âm cuối không phải chữ viết; 04/05 mơ hồ nếu chưa biết convention; mượn/cho mượn khác góc nhìn. Ngày2027/tình huống là ví dụ, không lịch sự kiện/dự báo thật. Chưa khẳng định trọnA1.
- Bài mới tham chiếu British Council/UNG; Cambridge directpage403 nên -ed đối chiếu lại bằng nguồn TeachingEnglish chính thức, không bypass. Registry bc-superlatives/bc-questions/bc-dates/bc-ed/cambridge-ed; không tải bài tập/audio/video có bản quyền.
- Các pack hiện hành: foundation-batch01–04v1.0.1; batch05v1.0.0; batch06v1.0.1; batch07v1.0.0; pronunciation-supplementv1.0.0; toeic-part5-batch01v1.0.0; legacyv1.0.0. Bản trước ở content/archive. Giữ ID và bump version khi sửa pack đã nhập, không chạy author script rồi sửa cùng version.
- Part5 vẫn5bài/62câu nguyên gốc, bài cuối30câu; nhánh riêng có order101–105 và tiên quyết en-found-25. Batch07 là phần mở rộng nối25→30, không thay yêu cầu vào nhánh thi. Hội thoại/đọc Part5 chỉ bổ trợ, không là dạng đề chính thức.

## Audio và tài liệu đã có

- Ảnh chụp khi ghi: 298WAV / 65bindings, 59/124passages và6/6dictations. Số tăng trong khi writer chạy; lấy manifest/report mới nhất. Counts WAV gồm đoạn/bản nối/cache cũ, không là số bài.

- **Writer duy nhất hiện tại: exec session93539**, lệnh generate-audio.py --offline --passages-only, inventory124 mới. Writer91357 từ checkpoint3 đã dừng để nạp batch07; các asset trước tự reuse. Không chạy writer/verify-cache thứ hai trong khi93539 sống.
- Shell sẽ tự chạy report-content.mjs sau khi generator kết thúc thành công. Nếu dừng giữa chừng, manifest atomic vẫn giữ tiến độ; sau đó verify-cache/report/resume, không tải lại model hoặc xóa cache. Mỗi model dùng2threadsCPU, chạy chậm có thể lâu.
- Cả6dictations có WAV local. Hai reading zh-found-01/04 chứa chữ Latin/Pinyin cần xử lý tay; generator không bỏ chữ rồi gọi đúng. Vocabexamples đa số chưa sinh. Không tính job chờ thành audio đã có.
- G2P sửa theo cụm ở tts-pronunciation.json: 多长时间 phải cháng, 过 kinh nghiệm chọn nhẹ theo convention, 过马路/经过 giữ guò. Self-check7mẫu Misaki đã pass, không chứng minh chất lượng âm học. Asset Chinese mới ghi g2pPhonemes. Chỉ câu chứa cụm đổi fingerprint.
- Một binding cũ đã thu hồi và tạo lại;5asset cũ pronunciationRevisionSuperseded giữ để audit và bị loại khỏi audio-map. Biên nhận content/audio-archive/audio-bindings-before-pronunciation-1.json; đừng bỏ JSON này vào archive của content pack vì tests ở đó kiểm schema pack.
- Audio generated-unreviewed,0người nghe duyệt. verify-cache đã kiểm234WAV trước các batch tiếp theo; tests media sau đó đã đọc SHA/RIFF/PCM các asset ở thời điểm test. Chạy verify-cache toàn bộ khi writer xong; chưa ngắtInternet vật lý.
- Tài liệu bổ trợ vẫn112file: MIT33PDF/78MP3, đủ12Unit/7CharacterLessons/7StrokeOrder, CC BY-NC-SA4.0; UNG1PDF21chương/đáp án, CC BY-SA4.0 với ngoại lệ trong sách. Giữ bản gốc/attribution. MIT mục9.12 trùng URL9.11, không tuyên bố có9.12riêng. #open-courses và lessonreferences đã có; không cộng PDF thành bài/hoàn thành chuẩn.
- Model/fonts/từ điển từ checkpoint2–3 có đủ, đúngSHA không tải lại. Không paid API/video/cloud learner data. Logo/branding/font/màu giữ nguyên.

## Kiểm thử và bảo toàn dữ liệu

- **npm test40/40pass** sau batch07/LAN; node --check app.js/lib/lan.js/server.mjs/report-content và author py_compile đã kiểm ở phiên/bước liên quan. TestLAN có hai subnet, CIDR sai/khácHost, cookie giả/hết hạn/rate limit/Origin; test ID fallbackHTTP và lemma không đếm phồng.
- DB runtime/lexora.sqlite giữ3profiles Gia đình/Hồ sơ từ Lexora cũ/Kiểm thử giáo trình, migrations1/2/3; quick_checkok sau import batch07. Pack import transactional/idempotent, không reset hoặc xóa raw migration/lexora-v1. SRS/diagnostics/backup riêng còn nguyên.
- Backup mới: backups/lexora-2026-11-28-checkpoint-4.sqlite; có before-batch07 và checkpoint1–3. Không ghi đè. SQLite backup không chứa models/audio/font/PDF/JSON ngoài DB; giữ repo/assets/content kèm. LANcredentials máy chủ ởruntime, không đưa vào progressJSON gửi cho client.
- Browser trước checkpoint4 đã chấm đúng en21q01, phát MP3MIT từlocalhost và kiểm mobilekhôngtràn. **CUA không khả dụng trong chat sau cập nhật tools**, nên chưa browser-smoke loginLAN/batch07 trên điện thoại. Chỉ HTTP/runtime/tests, không dùng công cụ UI khác để giả bằng chứng.
- Repo baseline vẫn untracked; không gom commit chứa ZIP/BrandKit người dùng. Không xóa ZIP/reset checkout. tmp/pdfs ignored là text/render tạm đã đọc3mẫu rõ ở checkpoint3.

## Tiếp tục

1. Kiểm writer93539/manifest trước; chỉ khi không còn writer mới chạy verify-cache rồi --offline --passages-only --limit12 để làm phần thiếu. Sau passages, default --limit12 cho câu nghe/câu ví dụ. Không đổi human-reviewed theo tests.
2. Thử LAN từ thiết bị thật; nếu0.x không tới34.102, cần xác minh route/router chứ không mở rộng firewall0.0.0.0/0 hoặc tắt bảo vệ. Không cần user duyệt lại hai subnet đã cho phép.
3. Đánh giá độ đủA1 theo blueprint sau30bài, rà độc lập nội dung/IPA/dịch/từ dạng biến đổi các batch cũ. A2–C2, TOEICParts1–4/6–7, GF/HSK vẫn chưa có bài mới; Part5 mới mở đầu, chưa hiệu chỉnh độ khó/điểm.
4. Xem CONTENT_BACKLOG.md/COVERAGE_REPORT.md/CONTENT_SOURCES.md và các review trước batch tiếp theo; không coi tài liệu mở nguyên bản là giáo trình tiếng Việt hoàn chỉnh.

```powershell
$env:Path="$env:LOCALAPPDATA\Author Software\nvm\installs\v24.22.0;"+$env:Path
npm test
npm run content:report
# Khi không còn writer:
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --verify-cache
.\.venv-audio\Scripts\python.exe scripts/generate-audio.py --offline --passages-only --limit 12
# Chạy server LAN nếu chưa chạy, mã/subnet thêm giữ trong runtime:
$env:LEXORA_LAN_IP='192.168.34.102'
npm run lan
```
