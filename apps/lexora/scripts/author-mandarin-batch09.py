"""Original Mandarin continuation; no learner DB writes, no shared registry edits."""
from pathlib import Path
import runpy
import json

helper=runpy.run_path(str(Path(__file__).with_name('author-continuation-2026-12.py')))
pack,lesson=helper['pack'],helper['lesson']
p=pack('foundation-batch-09',['oxford-grammar-advanced','mit-learning-chinese-2011'])
p['provenance']['note']='Bài giảng, tình huống và đề nguyên gốc cho người Việt; chỉ đối chiếu quy tắc nguồn, không sao chép bài tập. Chưa ánh xạ HSK.'

lesson(p,'zh-found-31','zh','mandarin-foundation','zh-found-30','Từ đâu đến đâu: 从, 到 và khoảng cách với 离','Phân biệt điểm đầu/cuối với khoảng cách; đọc đúng ki-lô-mét, mét và thời gian đi lại.',[
('Đường đi cần điểm đầu và điểm cuối','从酒店到车站 có nghĩa từ khách sạn đến ga: 从 đứng trước nơi xuất phát, 到 trước điểm kết thúc. Có thể đặt cả cụm trước cách di chuyển: 我从家坐车到学校。 到 cũng là động từ đến nơi trong 我到了, nhưng ở cụm 从…到… nó đánh dấu điểm cuối. Không thêm 是 chỉ vì tiếng Việt nói “là từ…đến…”. Khi hỏi đường, trước hết xác nhận đang xuất phát từ đâu; một thời lượng chỉ đúng cho tuyến được mô tả.'),
('离 nêu quan hệ xa gần','酒店离车站两公里 nói khách sạn cách ga hai ki-lô-mét. Có thể nói 我家离学校很近/很远: nhà tôi gần/xa trường. Mẫu A + 离 + B + khoảng cách/tính từ không đòi hỏi A đang di chuyển. Không dùng 从 thay 离 trong câu chỉ vị trí gần xa. Hỏi khoảng cách bằng 离…多远？; hỏi thời gian đi bằng 要多长时间？. Năm phút không phải đơn vị đo độ dài và hai ki-lô-mét không phải đơn vị thời gian.'),
('Đổi đơn vị, giữ giới hạn ước lượng','一公里 bằng 一千米, một ki-lô-mét bằng một nghìn mét. 公里 gōnglǐ và 千米 qiānmǐ là hai cách gọi ki-lô-mét; 米 mǐ là mét. 大约 dàyuē báo số ước lượng, không phải cam kết chính xác. Đi bộ đến bến rồi đi xe là hai chặng, có thể còn thời gian chờ. Nếu chỉ biết mỗi chặng khoảng bao lâu, không khẳng định giờ đến chính xác đến từng phút hoặc xe chắc chắn không chậm.'),
('Đọc tuyến đường theo đúng người','从A到B không mặc định A là nhà người nói. Trong một tin nhắn, 他家, 我家 và 酒店 có thể là ba điểm khác nhau. Tách câu hỏi “bến cách nhà bao xa” với “trường cách nhà bao xa”, rồi đối chiếu đúng mốc. Mẫu 先…再… chỉ làm việc trước rồi làm việc sau: 先走到车站，再坐车。 再 ở đây không có nghĩa người đó đã đi xe nhiều lần. Từ xuất phát 出发 chỉ lúc bắt đầu, chưa tự xác nhận đã đến nơi.')],[
('从','cóng','từ; đánh dấu điểm bắt đầu','我从家走到学校。','Tôi đi bộ từ nhà đến trường.','Wǒ cóng jiā zǒu dào xuéxiào.'),
('到','dào','đến; điểm kết thúc một tuyến','从这里到车站很近。','Từ đây đến ga gần.','Cóng zhèlǐ dào chēzhàn hěn jìn.'),
('离','lí','cách; quan hệ khoảng cách','我家离学校很近。','Nhà tôi gần trường.','Wǒ jiā lí xuéxiào hěn jìn.'),
('距离','jùlí','khoảng cách','我们先看地图上的距离。','Trước hết chúng tôi xem khoảng cách trên bản đồ.','Wǒmen xiān kàn dìtú shàng de jùlí.'),
('近','jìn','gần về khoảng cách','车站很近。','Ga ở gần.','Chēzhàn hěn jìn.'),
('远','yuǎn','xa về khoảng cách','酒店离车站不远。','Khách sạn cách ga không xa.','Jiǔdiàn lí chēzhàn bù yuǎn.'),
('公里','gōnglǐ','ki-lô-mét','学校离我家五公里。','Trường cách nhà tôi năm ki-lô-mét.','Xuéxiào lí wǒ jiā wǔ gōnglǐ.'),
('地铁','dìtiě','tàu điện ngầm','我们坐地铁去。','Chúng tôi đi tàu điện ngầm.','Wǒmen zuò dìtiě qù.'),
('出发','chūfā','xuất phát','她早上八点出发。','Cô ấy xuất phát lúc tám giờ sáng.','Tā zǎoshang bā diǎn chūfā.'),
('大约','dàyuē','khoảng; ước lượng','走路大约要八分钟。','Đi bộ mất khoảng tám phút.','Zǒu lù dàyuē yào bā fēnzhōng.')],
('Điểm đầu, điểm cuối và độ dài','从A到B；A离B＋距离/近/远；先V1，再V2','Dùng 从/到 mô tả tuyến, 离 mô tả khoảng cách; không tráo đơn vị độ dài và thời gian.','公里/千米 cùng chỉ ki-lô-mét. 大约 là ước lượng; chưa tính thời gian chờ nếu văn bản không nêu.','Không nói 我家从学校很近 khi muốn nói nhà gần trường; không kết luận đã đến chỉ vì đã 出发.'),
('A: 从酒店到火车站远吗？\nB: 两公里。坐地铁大约要五分钟。\nA: 地铁站离酒店多远？\nB: 三百米，走路大约要五分钟。','A: Từ khách sạn đến ga tàu hỏa có xa không?\nB: Hai ki-lô-mét. Đi tàu điện ngầm mất khoảng năm phút.\nA: Ga tàu điện ngầm cách khách sạn bao xa?\nB: Ba trăm mét, đi bộ mất khoảng năm phút.','A: Cóng jiǔdiàn dào huǒchēzhàn yuǎn ma?\nB: Liǎng gōnglǐ. Zuò dìtiě dàyuē yào wǔ fēnzhōng.\nA: Dìtiězhàn lí jiǔdiàn duō yuǎn?\nB: Sān bǎi mǐ, zǒu lù dàyuē yào wǔ fēnzhōng.'),
('小周早上八点从家出发。她家离学校五公里。她坐公共汽车到学校，大约要二十分钟。车站离她家六百米，走路大约要八分钟。她先走到车站，再坐车。今天她还不知道要等车多久。','Tiểu Châu xuất phát từ nhà lúc tám giờ sáng. Nhà cô ấy cách trường năm ki-lô-mét. Cô ấy đi xe buýt đến trường, mất khoảng hai mươi phút. Bến xe cách nhà cô ấy sáu trăm mét, đi bộ khoảng tám phút. Cô ấy đi bộ đến bến trước rồi đi xe. Hôm nay cô ấy chưa biết phải chờ xe bao lâu.','Xiǎozhōu zǎoshang bā diǎn cóng jiā chūfā. Tā jiā lí xuéxiào wǔ gōnglǐ. Tā zuò gōnggòng qìchē dào xuéxiào, dàyuē yào èrshí fēnzhōng. Chēzhàn lí tā jiā liù bǎi mǐ, zǒu lù dàyuē yào bā fēnzhōng. Tā xiān zǒu dào chēzhàn, zài zuò chē. Jīntiān tā hái bù zhīdào yào děng chē duō jiǔ.'),[
('grammar','cloze','Điền một chữ: 我家___学校很近。 (Nhà tôi gần trường.)','离','Câu này mô tả khoảng cách, không phải tuyến di chuyển.','A离B很近 nêu hai điểm gần nhau.'),
('grammar','ordering','Sắp xếp cụm “từ khách sạn đến ga”.',['从酒店到车站','从 酒店 到 车站'],'从 đứng trước điểm đầu, 到 trước điểm cuối.','从酒店到车站 là tuyến khách sạn→ga.',['车站','从','到','酒店']),
('vocab','mcq','大约要五分钟 cho biết điều gì?',1,'大约 đánh dấu ước lượng.','Mất khoảng năm phút; không bảo đảm đúng từng giây.',['Chắc chắn đúng năm phút','Mất khoảng năm phút','Khoảng cách năm ki-lô-mét']),
('vocab','typed','Một 公里 bằng bao nhiêu 米? Gõ số.','1000','Ôn quy đổi ki-lô-mét và mét.','一公里等于一千米: một ki-lô-mét bằng một nghìn mét.'),
('listen','typed','Khách sạn cách ga tàu điện ngầm bao nhiêu mét? Gõ số.','300','Đề hỏi 地铁站, không hỏi ga cuối tuyến.','B nói 三百米, ba trăm mét.'),
('listen','typed','Tuyến từ khách sạn đến ga tàu hỏa dài mấy ki-lô-mét? Gõ số.','2','Tìm câu trả lời đầu tiên của B.','两公里 là hai ki-lô-mét.'),
('reading','typed','Nhà Tiểu Châu cách trường mấy ki-lô-mét? Gõ số.','5','Không lấy khoảng cách nhà đến bến.','她家离学校五公里.'),
('reading','typed','Chặng đi bộ đến bến mất khoảng mấy phút? Gõ số.','8','Tìm 走路, không lấy thời gian đi xe.','Đi bộ khoảng 八分钟, tám phút.'),
('reading','mcq','Cô ấy đi đến bến bằng cách nào?',0,'Đọc bước sau 先.','她先走到车站: cô ấy đi bộ đến bến trước.',['Đi bộ','Đi tàu điện ngầm','Đi máy bay']),
('reading','mcq','Có thể khẳng định chính xác giờ đến trường không?',2,'Bài chưa nêu thời gian chờ xe.','Các thời lượng đều ước lượng và còn thời gian chờ chưa biết.',['Có, chắc chắn 08:20','Có, chắc chắn 08:28','Chưa đủ dữ kiện'])],31)

lesson(p,'zh-found-32','zh','mandarin-foundation','zh-found-31','Đưa cho ai: 给, 送给 và người nhận','Xác định người gửi/người nhận, phân biệt tặng–cho mượn–trả; dùng 给 đúng vị trí.',[
('Cho ai làm gì hay đưa vật gì','我给小林发消息 nghĩa tôi nhắn tin cho Tiểu Lâm: 给小林 nêu người nhận trước hành động 发消息. Trong 我送给小林一本书, 送给 nối việc tặng với người nhận, rồi mới nêu món quà. Hai mẫu đều có 给 nhưng cách tổ chức khác. Không đọc 给 như động từ riêng “đưa” ở mọi vị trí. Đặt câu hỏi ai làm, ai nhận, vật gì giúp tránh đổi vai khi đọc nhanh.'),
('Tặng, cho mượn và trả không giống nhau','送给 trong ngữ cảnh quà sinh nhật là tặng; 借给 là cho mượn; 还给 là trả lại và 还 ở đây đọc huán. 他还在学校 có 还 đọc hái, nghĩa vẫn/còn. 小陈借给我一本书 nói Tiểu Trần cho tôi mượn, không phải tôi cho Tiểu Trần mượn. Trong đời sống có thể 借 chỉ mượn hoặc cho mượn theo cấu trúc; bài dùng 借给 để người nhận rõ, không dạy một chữ 借 luôn chỉ một hướng.'),
('Người nhận và nơi đến là hai vai khác','给王老师寄包裹 nhấn người nhận Vương; 寄到学校 nhấn nơi đến là trường. 一个包裹 có thể gửi đến trường cho một người đang ở đó; tên địa điểm không thay cho tên người nhận trong mọi mẫu. 收件人 shōujiànrén là người nhận trên bưu kiện, không nhất thiết người gửi hoặc người trả tiền. Trước khi gửi, xác nhận 地址 và 电话号码 để tránh chỉ dựa vào tên người.'),
('Vị trí của số lượng và đối tượng','我给她寄了一个包裹 và 我寄给她一个包裹 là hai cách diễn đạt thông dụng trong phạm vi này. Khi bài sắp xếp dùng các token khác nhau, cần giữ những trật tự hợp lệ được biên soạn, không bắt mọi câu chỉ có một cách viết. Sau khi hỏi 这本书是送给谁的？, câu trả lời 给小李 dùng được vì món quà đã rõ trong hội thoại. Câu rút gọn không có nghĩa lúc nào cũng được bỏ người gửi và vật trong một thông báo độc lập.')],[
('给','gěi','cho; giới thiệu người nhận','我给老师发消息。','Tôi nhắn tin cho thầy cô.','Wǒ gěi lǎoshī fā xiāoxi.'),
('送','sòng','tặng trong ngữ cảnh quà','我送给她一本书。','Tôi tặng cô ấy một cuốn sách.','Wǒ sòng gěi tā yī běn shū.'),
('借','jiè','mượn/cho mượn tùy cấu trúc','他借给我一本书。','Anh ấy cho tôi mượn một cuốn sách.','Tā jiè gěi wǒ yī běn shū.'),
('还','huán','trả lại','我明天还给你。','Ngày mai tôi trả lại cho bạn.','Wǒ míngtiān huán gěi nǐ.'),
('收','shōu','nhận; tiếp nhận','我收到了包裹。','Tôi đã nhận được bưu kiện.','Wǒ shōudào le bāoguǒ.'),
('寄','jì','gửi qua bưu điện','她给老师寄了一个包裹。','Cô ấy gửi một bưu kiện cho thầy cô.','Tā gěi lǎoshī jì le yī ge bāoguǒ.'),
('包裹','bāoguǒ','bưu kiện','包裹里有两本书。','Trong bưu kiện có hai cuốn sách.','Bāoguǒ lǐ yǒu liǎng běn shū.'),
('地址','dìzhǐ','địa chỉ','请确认地址。','Xin xác nhận địa chỉ.','Qǐng quèrèn dìzhǐ.'),
('号码','hàomǎ','số; mã số trong ngữ cảnh','这个电话号码对吗？','Số điện thoại này đúng không?','Zhè ge diànhuà hàomǎ duì ma?'),
('收件人','shōujiànrén','người nhận thư/bưu kiện','收件人是王老师。','Người nhận là thầy/cô Vương.','Shōujiànrén shì Wáng lǎoshī.')],
('Người cho và người nhận','S给＋人＋V＋物；S＋送/借/还给＋人＋物','Tìm vai người gửi/người nhận trước, rồi đọc vật và thời gian. 送给, 借给, 还给 có quan hệ sở hữu khác nhau.','还给 đọc huán; 还在 đọc hái. 借 không đứng riêng luôn đồng nghĩa cho mượn.','Không đổi 小陈借给我 thành tôi cho Tiểu Trần mượn; không lấy địa chỉ làm người nhận.'),
('A: 这本书是送给谁的？\nB: 给小李。他明天过生日。\nA: 谁要送这本书？\nB: 我送，今天晚上送给他。','A: Cuốn sách này là để tặng ai?\nB: Tặng Tiểu Lý. Ngày mai sinh nhật anh ấy.\nA: Ai sẽ tặng cuốn sách này?\nB: Tôi tặng, tối nay sẽ tặng anh ấy.','A: Zhè běn shū shì sòng gěi shéi de?\nB: Gěi Xiǎolǐ. Tā míngtiān guò shēngrì.\nA: Shéi yào sòng zhè běn shū?\nB: Wǒ sòng, jīntiān wǎnshang sòng gěi tā.'),
('陈姐借给小周一本书。小周说：“我周五还给你。”另外，陈姐给王老师寄了一个包裹，收件人是王老师，不是小周。包裹里有两本练习册。她已经确认了地址，但是还没确认电话号码。','Chị Trần cho Tiểu Châu mượn một cuốn sách. Tiểu Châu nói: “Thứ Sáu tôi trả lại cho chị.” Ngoài ra, chị Trần gửi một bưu kiện cho thầy/cô Vương; người nhận là thầy/cô Vương, không phải Tiểu Châu. Trong bưu kiện có hai cuốn vở bài tập. Chị ấy đã xác nhận địa chỉ nhưng chưa xác nhận số điện thoại.','Chén jiě jiè gěi Xiǎozhōu yī běn shū. Xiǎozhōu shuō: “Wǒ Zhōuwǔ huán gěi nǐ.” Lìngwài, Chén jiě gěi Wáng lǎoshī jì le yī ge bāoguǒ, shōujiànrén shì Wáng lǎoshī, bù shì Xiǎozhōu. Bāoguǒ lǐ yǒu liǎng běn liànxícè. Tā yǐjīng quèrèn le dìzhǐ, dànshì hái méi quèrèn diànhuà hàomǎ.'),[
('grammar','mcq','小陈借给我一本书 nghĩa là gì?',1,'给我 chỉ người nhận sách mượn.','Tiểu Trần là người cho mượn; tôi là người mượn.',['Tôi cho Tiểu Trần mượn sách','Tiểu Trần cho tôi mượn sách','Tôi đã tặng sách cho Tiểu Trần']),
('grammar','ordering','Sắp xếp câu “Tôi nhắn tin cho cô ấy”.',['我给她发消息','我 给 她 发 消息','我发消息给她','我 发 消息 给 她'],'给她 có thể đứng trước hành động hoặc sau cụm 发消息.','Hai trật tự được liệt kê đều truyền đạt người nhận là cô ấy.',['她','发','我','给','消息']),
('vocab','mcq','还给 đọc chữ 还 thế nào?',0,'Đây là trả lại, không phải vẫn còn.','还给 đọc huán gěi; 还在 đọc hái zài.',['huán','hái','hǎi']),
('vocab','mcq','收件人 chỉ ai?',2,'Tên này nằm ở mục người nhận bưu kiện.','Không mặc định người nhận cũng là người gửi.',['Người gửi mọi bưu kiện','Người bán sách','Người nhận thư/bưu kiện']),
('listen','typed','Sách sẽ tặng cho ai? Chép tên hai chữ.','小李','Ai nhận, không phải ai gửi.','B trả lời 给小李.'),
('listen','mcq','Khi nào B dự định tặng sách?',1,'Ngày sinh nhật và lúc tặng khác nhau.','Tặng tối nay; sinh nhật ngày mai.',['Ngày mai buổi sáng','Tối nay','Thứ Sáu']),
('reading','typed','Tiểu Châu nói trả sách vào thứ mấy? Gõ số từ 2 đến 8 theo cách gọi tiếng Việt.','6','周五 là Friday, tức thứ Sáu tiếng Việt.','周五 là ngày thứ năm trong hệ tuần Trung, tương ứng thứ Sáu tiếng Việt.'),
('reading','typed','Ai là người nhận bưu kiện? Chép ba chữ.','王老师','Đừng lấy người mượn sách làm người nhận bưu kiện.','收件人是王老师.'),
('reading','typed','Trong bưu kiện có mấy vở bài tập? Gõ số.','2','两本 là hai cuốn.','Có hai vở bài tập, khác với một cuốn sách mượn.'),
('reading','mcq','Thông tin nào còn chưa được xác nhận?',0,'Đã xác nhận địa chỉ nhưng chưa xác nhận mục còn lại.','电话号码 chưa được xác nhận.',['Số điện thoại','Địa chỉ','Người nhận'])],32)

lesson(p,'zh-found-33','zh','mandarin-foundation','zh-found-32','Mang vào hay mang ra: 来/去 theo điểm nhìn','Chọn 来/去 theo nơi người nói hoặc điểm nhìn được nêu; phân biệt vào/ra với về phía/ra xa.',[
('Hai thông tin trong một cụm hướng','进 là vào, 出 là ra; 来 thường về phía người nói/điểm nhìn, 去 thường ra xa điểm nhìn đó. Vì vậy 进来 và 进去 đều là vào nhưng khác hướng tương đối. Người nói đứng trong phòng có thể mời người ngoài 请进来; người nói đứng ngoài bảo bạn vào phòng ở xa có thể nói 进去. Không dịch mọi 来 thành “đến đây” rồi bỏ qua phần 进/出.'),
('Lên và xuống không tự cho biết gần xa','Người ở tầng hai nói với bạn ở tầng một 上来: lên phía mình. Nếu người nói ở tầng một bảo bạn đi lên tầng hai, dùng 上去 theo điểm nhìn đã nêu. 回来 là quay về phía người nói/điểm quy chiếu; 回去 là quay về nơi xa điểm đó. Khi bối cảnh không nói người nói ở đâu, đôi khi không đủ dữ kiện để chọn một hướng duy nhất; bài tập sẽ nêu vị trí rõ.'),
('Vật cũng di chuyển theo cùng điểm nhìn','拿 ná là cầm/lấy/mang tùy bối cảnh; 拿进来 nêu mang vào phía người nói trong phòng. 拿出去 là mang ra khỏi chỗ đang xét và ra xa người nói. Đừng tự suy người sở hữu vật từ người đang mang: mang giúp một túi không chứng minh túi thuộc về người đó. Trong bài này dùng vật đã được nhắc hoặc lời yêu cầu ngắn, chưa bao phủ mọi vị trí tân ngữ trong bổ ngữ hướng phức hợp.'),
('Âm đọc và giới hạn của bảng hướng','Bài ghi thanh từ điển cho lái/qù ở mục từ; trong lời nói phần hướng thứ hai có thể nhẹ hơn. 起来 còn có nghĩa bắt đầu hoặc cảm giác trong một số mẫu khác, không phải luôn đứng lên về phía người nói. 过来/过去 cũng có nghĩa mở rộng ngoài di chuyển. Ở đây chỉ luyện nghĩa không gian với người nói/vật di chuyển xác định; không suy một bảng mũi tên là đủ cho mọi thành ngữ.')],[
('进来','jìnlái','vào về phía người nói/điểm nhìn','我在屋里，请进来。','Tôi ở trong nhà, xin vào đây.','Wǒ zài wū lǐ, qǐng jìnlái.'),
('进去','jìnqù','vào ra xa người nói/điểm nhìn','我在门外，你先进去。','Tôi ở ngoài cửa, bạn vào trước đi.','Wǒ zài mén wài, nǐ xiān jìnqù.'),
('出来','chūlái','ra về phía người nói/điểm nhìn','我在外面，你出来一下。','Tôi ở ngoài, bạn ra đây một chút.','Wǒ zài wàimian, nǐ chūlái yīxià.'),
('出去','chūqù','ra xa người nói/điểm nhìn','我在屋里，他出去了。','Tôi ở trong nhà, anh ấy ra ngoài rồi.','Wǒ zài wū lǐ, tā chūqù le.'),
('上来','shànglái','lên về phía người nói/điểm nhìn','我在二楼，你上来吧。','Tôi ở tầng hai, bạn lên đây nhé.','Wǒ zài èr lóu, nǐ shànglái ba.'),
('上去','shàngqù','lên ra xa người nói/điểm nhìn','我在一楼，你上去找老师。','Tôi ở tầng một, bạn lên tìm thầy cô đi.','Wǒ zài yī lóu, nǐ shàngqù zhǎo lǎoshī.'),
('回来','huílái','quay về phía người nói/điểm nhìn','我在家等你回来。','Tôi ở nhà đợi bạn về.','Wǒ zài jiā děng nǐ huílái.'),
('回去','huíqù','quay về nơi xa điểm nhìn hiện tại','我在学校，你先回去吧。','Tôi ở trường, bạn về trước đi nhé.','Wǒ zài xuéxiào, nǐ xiān huíqù ba.'),
('拿','ná','cầm/lấy/mang theo ngữ cảnh','请拿书进来。','Xin mang sách vào đây.','Qǐng ná shū jìnlái.'),
('过来','guòlái','đi qua/đến về phía người nói','我在门口，请过来。','Tôi ở cửa, xin qua đây.','Wǒ zài ménkǒu, qǐng guòlái.')],
('Hướng và điểm quy chiếu','V＋进/出/上/下/回＋来/去；请进来/出去','Xét vào/ra/lên/xuống trước, rồi xét về phía hay ra xa điểm nhìn.','Điểm nhìn có thể được chọn theo diễn ngôn; thiếu bối cảnh thì không bắt chỉ một lựa chọn. Nghĩa mở rộng chưa thuộc bài.','Không chọn 来 chỉ vì đích là nhà; không chọn 去 chỉ vì đi xa về số ki-lô-mét.'),
('A: 我在二楼教室里，你在哪儿？\nB: 我在一楼。你下来吗？\nA: 我不下去，你上来吧。\nB: 好。我拿水上去。','A: Tôi ở trong phòng học tầng hai, bạn ở đâu?\nB: Tôi ở tầng một. Bạn xuống đây không?\nA: Tôi không xuống đó, bạn lên đây nhé.\nB: Được. Tôi mang nước lên phía bạn.','A: Wǒ zài èr lóu jiàoshì lǐ, nǐ zài nǎr?\nB: Wǒ zài yī lóu. Nǐ xiàlái ma?\nA: Wǒ bù xiàqù, nǐ shànglái ba.\nB: Hǎo. Wǒ ná shuǐ shàngqù.'),
('爸爸在屋里，小安在院子里。爸爸说：“饭好了，进来吃饭吧。”小安进来以后，爸爸走到院子里。他发现小安的书还在外面的桌上，就说：“小安，我在外面，你出来拿书吧。”小安走出来，拿到了自己的书。','Bố ở trong nhà, Tiểu An ở sân. Bố nói: “Cơm xong rồi, vào đây ăn cơm nhé.” Sau khi Tiểu An vào, bố đi ra sân. Bố phát hiện sách của Tiểu An vẫn ở trên bàn ngoài sân nên nói: “Tiểu An, bố ở ngoài, con ra đây lấy sách nhé.” Tiểu An đi ra, lấy được sách của mình.','Bàba zài wū lǐ, Xiǎo Ān zài yuànzi lǐ. Bàba shuō: “Fàn hǎo le, jìnlái chī fàn ba.” Xiǎo Ān jìnlái yǐhòu, bàba zǒu dào yuànzi lǐ. Tā fāxiàn Xiǎo Ān de shū hái zài wàimian de zhuō shàng, jiù shuō: “Xiǎo Ān, wǒ zài wàimian, nǐ chūlái ná shū ba.” Xiǎo Ān zǒu chūlái, nádào le zìjǐ de shū.'),[
('grammar','mcq','Người nói ở trong phòng mời người ngoài vào phía mình. Chọn cụm phù hợp.',0,'Xét điểm nhìn ở trong phòng.','进来: vào và về phía người nói.',['进来','出去','上去']),
('grammar','cloze','Người nói ở ngoài cửa bảo bạn đi vào trong phòng, ra xa chỗ mình. Điền 来 hoặc 去: 你先进___。','去','Người nói vẫn ở ngoài.','进去 phù hợp với chuyển động vào phòng ra xa điểm nhìn ngoài cửa.'),
('grammar','ordering','Sắp xếp lời mời “Bạn lên đây nhé”.',['你上来吧','你 上来 吧'],'Người nói đang ở tầng trên.','你上来吧 là lời mời lên phía người nói.',['吧','上来','你']),
('vocab','mcq','Trong nghĩa không gian cơ bản đang học, 回去 thường diễn đạt hướng nào?',1,'Chỉ nói hướng tương đối, không tự xác nhận số km hay quyền sở hữu.','Nó thường nêu quay về nơi xa điểm nhìn được chọn.',['Luôn đi đến nhà của người nói','Quay về nơi xa điểm nhìn hiện tại','Luôn đi bộ hơn một ki-lô-mét']),
('listen','typed','A ở tầng mấy? Gõ số.','2','A tự nêu vị trí đầu hội thoại.','我在二楼教室里: A ở tầng hai.'),
('listen','mcq','Cuối hội thoại, B dự định làm gì?',2,'Đọc quyết định sau câu 好.','B sẽ mang nước lên phía A.',['Mang sách xuống tầng một','Ở nguyên tầng một','Mang nước lên tầng hai']),
('reading','mcq','Lần đầu bố nói 进来, bố đang ở đâu?',0,'Dùng vị trí trước câu gọi đầu tiên.','爸爸在屋里: bố ở trong nhà.',['Trong nhà','Ngoài sân','Ở trường']),
('reading','mcq','Lần bố nói 出来拿书, bố đang ở đâu?',1,'Điểm nhìn đã đổi sau khi bố ra sân.','Bố nói 我在外面: bố ở ngoài.',['Trong phòng ngủ','Ngoài sân','Tầng hai']),
('reading','typed','Cuốn sách là của ai? Chép hai chữ tên.','小安','Bài nói 小安的书 và 自己的书.','Sách của Tiểu An; người đang cầm không phải căn cứ duy nhất về sở hữu.'),
('grammar','mcq','Chỉ biết “người đó vào phòng”, không biết điểm nhìn. Có luôn chọn riêng 进来 hoặc 进去 được không?',2,'Cần biết người nói/điểm quy chiếu ở đâu.','Thiếu bối cảnh nên cả hai có thể đúng trong hai điểm nhìn khác nhau.',['Luôn là 进来','Luôn là 进去','Chưa đủ bối cảnh'])],33)

lesson(p,'zh-found-34','zh','mandarin-foundation','zh-found-33','Làm gì với vật đã biết: 把 và kết quả cụ thể','Đưa vật được xác định lên trước động từ; nói nơi đặt, việc làm xong và vị trí phủ định trước 把.',[
('Vật nào và đã xử lý ra sao','我把这本书放在桌上 nói tôi đặt cuốn sách này lên bàn, tập trung vào vật cụ thể và kết quả vị trí. Mẫu cơ bản là chủ ngữ + 把 + vật + hành động kèm kết quả/nơi chốn. Không dịch 把 thành một từ “đem” riêng trong mọi câu và không chèn thêm động từ mang nếu văn bản không có. Trong 我看这本书, có thể chỉ nói đọc sách trung tính mà không cần 把.'),
('Chọn một kết thúc rõ ràng','Trong các câu độc lập nhập môn này, không dừng ở 我把这本书看 mà thêm phần cho biết xử lý thế nào: 看完了 đọc xong, 放在桌上 đặt trên bàn, 放进抽屉里 đặt vào ngăn kéo, 收好了 cất gọn rồi. Một động từ trần thường chưa đủ cho mẫu đang học. Không biến điều này thành luật “mọi câu 把 bắt buộc có 完”: vị trí, hướng, mức độ và lượng thực hiện cũng có thể hoàn thiện ý theo cấu trúc khác.'),
('Phủ định và động từ tình thái đứng trước','我没把门关好 là chưa/đã không đóng cửa cho kỹ trong lần đang nói; 别把书放在地上 là đừng đặt sách xuống đất. 没/没有 và 别 thường đứng trước 把 trong các mẫu này, không chen giữa vật và động từ theo trật tự tiếng Việt. 能把文件放好吗？ hỏi có thể sắp tài liệu cho gọn không, với 能 trước 把. Bài chỉ luyện vài mẫu rõ, không khẳng định mọi nghĩa phủ định hoặc thể đều đã được bao phủ.'),
('Xác định không chỉ là có 这/那','这本书 là vật đã chỉ rõ, 门 có thể là cánh cửa hai người đều đang nói đến. Trong thực tế tân ngữ 把 không phải lúc nào cũng có 这/那; một cụm số lượng cũng có thể chỉ vật cụ thể trong ngữ cảnh. Khi chưa biết vật nào, hãy giới thiệu trước rồi dùng 把 để nói cách xử lý. Không dùng mẫu này tùy ý với mọi động từ trạng thái: câu “tôi thích cuốn sách này” thường là 我喜欢这本书, không thay thành 我把这本书喜欢.')],[
('把','bǎ','dấu cấu trúc nêu vật được xử lý','请把书放好。','Xin đặt/cất sách cho gọn.','Qǐng bǎ shū fànghǎo.'),
('放','fàng','đặt; để','请放在桌上。','Xin đặt lên bàn.','Qǐng fàng zài zhuō shàng.'),
('关','guān','đóng; tắt theo đối tượng','我关了门。','Tôi đã đóng cửa.','Wǒ guān le mén.'),
('打开','dǎkāi','mở ra','请打开这本书。','Xin mở cuốn sách này.','Qǐng dǎkāi zhè běn shū.'),
('关上','guānshàng','đóng lại','请把门关上。','Xin đóng cửa lại.','Qǐng bǎ mén guānshàng.'),
('放好','fànghǎo','đặt/sắp cho ổn, gọn','我把文件放好了。','Tôi đã đặt tài liệu cho gọn rồi.','Wǒ bǎ wénjiàn fànghǎo le.'),
('收好','shōuhǎo','cất giữ cho gọn/kỹ','请把钥匙收好。','Xin cất chìa khóa cho kỹ.','Qǐng bǎ yàoshi shōuhǎo.'),
('整理','zhěnglǐ','sắp xếp; chỉnh lý','她整理了桌子。','Cô ấy đã dọn/sắp xếp bàn.','Tā zhěnglǐ le zhuōzi.'),
('文件','wénjiàn','tài liệu; hồ sơ','文件在抽屉里。','Tài liệu ở trong ngăn kéo.','Wénjiàn zài chōuti lǐ.'),
('抽屉','chōuti','ngăn kéo','请把笔放进抽屉里。','Xin đặt bút vào ngăn kéo.','Qǐng bǎ bǐ fàng jìn chōuti lǐ.')],
('Vật được xử lý và kết quả','S＋把＋O＋V＋结果/地点；S＋没/没有＋把＋O＋V…；能＋把…？','Nêu vật cụ thể hoặc đã được ngữ cảnh xác định, rồi nói hành động/kết quả đối với vật đó.','Không phải mọi tân ngữ đều phải có 这/那; không phải mọi câu 把 đều có 完. Những dạng khác ngoài bài cần học thêm.','Không dùng 我把这本书喜欢; không đặt 没 sau vật theo mẫu đang học.'),
('A: 请把文件放在桌上，把笔放进抽屉里。\nB: 好。门也关上吗？\nA: 对，请把门关好。\nB: 文件和笔都放好了，但是我还没把门关好。','A: Xin đặt tài liệu lên bàn và bút vào ngăn kéo.\nB: Được. Cửa cũng đóng lại à?\nA: Đúng, xin đóng cửa cho kỹ.\nB: Tài liệu và bút đã đặt xong rồi, nhưng tôi chưa đóng cửa cho kỹ.','A: Qǐng bǎ wénjiàn fàng zài zhuō shàng, bǎ bǐ fàng jìn chōuti lǐ.\nB: Hǎo. Mén yě guānshàng ma?\nA: Duì, qǐng bǎ mén guānhǎo.\nB: Wénjiàn hé bǐ dōu fànghǎo le, dànshì wǒ hái méi bǎ mén guānhǎo.'),
('下课以后，小林把三本书放进书包里，把练习写完了。她没有把手机放进书包，因为她还要给妈妈打电话。她把门关上以后，发现钥匙还在桌上，就请老师帮忙。老师还在教室里。','Sau giờ học, Tiểu Lâm đặt ba cuốn sách vào cặp và viết xong bài luyện. Cô ấy không bỏ điện thoại vào cặp vì còn phải gọi mẹ. Sau khi đóng cửa, cô ấy phát hiện chìa khóa vẫn trên bàn nên nhờ thầy cô giúp. Thầy cô vẫn ở trong phòng học.','Xià kè yǐhòu, Xiǎolín bǎ sān běn shū fàng jìn shūbāo lǐ, bǎ liànxí xiěwán le. Tā méiyǒu bǎ shǒujī fàng jìn shūbāo, yīnwèi tā hái yào gěi māma dǎ diànhuà. Tā bǎ mén guānshàng yǐhòu, fāxiàn yàoshi hái zài zhuō shàng, jiù qǐng lǎoshī bāngmáng. Lǎoshī hái zài jiàoshì lǐ.'),[
('grammar','mcq','Chọn câu tự nhiên nói “Tôi thích cuốn sách này”.',0,'Không phải động từ nào cũng chuyển sang 把.','喜欢 thường dùng trực tiếp với tân ngữ trong câu này.',['我喜欢这本书。','我把这本书喜欢。','我把喜欢这本书。']),
('grammar','cloze','Điền 没 hoặc 得: 我___把门关好。 (Tôi chưa/đã không đóng cửa cho kỹ.)','没','Phủ định đứng trước 把.','我没把门关好 giữ đúng vị trí phủ định.'),
('grammar','ordering','Sắp xếp “Xin đóng cửa lại”.',['请把门关上','请 把 门 关上'],'请 + 把 + vật + hành động có kết quả.','请把门关上 là yêu cầu đóng cửa, chưa xác nhận đã đóng.',['门','关上','把','请']),
('vocab','mcq','收好钥匙 nhấn điều gì?',2,'好 sau V nói kết quả xử lý ổn/gọn.','Cất/giữ chìa khóa cho kỹ, không phải tự tạo ra một chìa mới.',['Làm mới chìa khóa','Chỉ nhìn chìa khóa','Cất chìa khóa cho kỹ']),
('listen','typed','Bút được yêu cầu đặt vào đâu? Chép hai chữ.','抽屉','Đừng nhầm vị trí tài liệu.','笔放进抽屉里: bút vào ngăn kéo.'),
('listen','mcq','Cuối hội thoại, việc nào còn chưa xong?',1,'Chú ý 还没 và đối tượng 门.','B chưa đóng cửa cho kỹ; tài liệu và bút đã đặt xong.',['Đặt tài liệu','Đóng cửa cho kỹ','Đặt bút']),
('reading','typed','Tiểu Lâm đặt mấy cuốn sách vào cặp? Gõ số.','3','Tìm số trước 本书.','三本书 là ba cuốn sách.'),
('reading','mcq','Vì sao cô ấy chưa bỏ điện thoại vào cặp?',2,'Tìm nguyên nhân sau 因为.','Cô ấy còn phải gọi điện cho mẹ.',['Vì điện thoại hỏng','Vì không có cặp','Vì còn phải gọi mẹ']),
('reading','typed','Chìa khóa còn ở đâu? Chép hai chữ chỉ vị trí.','桌上','Câu sau 发现 nêu nơi còn chìa khóa.','钥匙还在桌上: chìa khóa còn trên bàn.'),
('reading','mcq','Ai vẫn ở trong phòng học?',0,'Đọc câu cuối.','老师还在教室里: thầy cô vẫn ở trong lớp.',['Thầy cô','Mẹ của Tiểu Lâm','Nhân viên bưu điện']),
('grammar','mcq','Câu nào là yêu cầu, chưa xác nhận hành động đã xong?',1,'请 là dấu hiệu yêu cầu trong các câu này.','请把文件放好 là lời nhờ; các câu còn lại xác nhận đã hoặc chưa thực hiện.',['我把文件放好了。','请把文件放好。','我没把文件放好。'])],34)

lesson(p,'zh-found-35','zh','mandarin-foundation','zh-found-34','Ôn nhiệm vụ: đến đúng nơi, giao đúng người và cất đúng vật','Kết hợp tuyến đường, vai người nhận, điểm nhìn hướng và kết quả xử lý vật trong nhiệm vụ nhiều bước.',[
('Chia nhiệm vụ thành bốn câu hỏi','Trước khi trả lời, ghi: xuất phát từ đâu, ai nhận, người nói đang ở đâu, vật cuối cùng ở đâu. Địa điểm đi đến không tự là người nhận; người đang cầm không tự là chủ vật. 从家到图书馆 chỉ tuyến, 给老师 chỉ người nhận, 进来 chỉ hướng theo điểm nhìn, 把书放好 chỉ cách xử lý sách. Các phần trả lời những câu hỏi khác nhau nên không đổi cho nhau chỉ vì cùng nằm trong một tin nhắn.'),
('Nghe sửa thông tin, giữ dữ kiện cuối','Khi người nghe nhắc lại 二楼 nhưng người nói sửa thành 一楼, hãy ghi thông tin xác nhận sau cùng. Chưa biết hướng vào/ra thì xem câu người nói đang đứng ở đâu; không chọn 来 theo thói quen dịch. Khi có số đo, phân biệt số mét với số phút. Hai văn bản nghe và đọc trong bài là hai nhiệm vụ riêng, không mang giờ, tầng hoặc người nhận của bài nghe sang bài đọc.'),
('Kế hoạch, yêu cầu và kết quả','请把包放在桌上 là lời yêu cầu, chưa chứng minh túi đã ở bàn. 我把包放好了 mới báo đã đặt xong. 我要给老师送书 là dự định, 老师收到了书 mới xác nhận thầy cô nhận được. Trong một nhiệm vụ giao đồ, không đánh dấu đã hoàn tất chỉ vì người gửi đã xuất phát; có thể còn chặng đi bộ, chờ hoặc bước xác nhận người nhận.'),
('Tự ôn để dùng ngoài bài trắc nghiệm','Sau khi luyện, tự nói một chỉ dẫn ngắn cho người nhà: bạn ở đâu, người kia cần đi hướng nào, mang gì, đưa cho ai và cất ở đâu. Đối chiếu cấu trúc đã giảng; nếu chưa chắc nghĩa chữ hoặc điểm nhìn, hỏi lại thay vì tự đoán. Bài này chỉ chấm tập đáp án đóng và không kiểm phát âm tự do. Học xong nội bộ không đồng nghĩa đạt một cấp HSK, không suy số bài thành năng lực giao tiếp trong mọi hoàn cảnh.')],[
('图书馆','túshūguǎn','thư viện','我们在图书馆见。','Chúng ta gặp ở thư viện.','Wǒmen zài túshūguǎn jiàn.'),
('门口','ménkǒu','cửa; khu vực lối vào','我在门口等你。','Tôi đợi bạn ở cửa.','Wǒ zài ménkǒu děng nǐ.'),
('大厅','dàtīng','sảnh lớn','老师在大厅里。','Thầy cô ở trong sảnh.','Lǎoshī zài dàtīng lǐ.'),
('楼上','lóushàng','tầng trên','她在楼上看书。','Cô ấy đọc sách ở tầng trên.','Tā zài lóushàng kàn shū.'),
('楼下','lóuxià','tầng dưới','我们在楼下等。','Chúng tôi đợi ở tầng dưới.','Wǒmen zài lóuxià děng.'),
('钥匙','yàoshi','chìa khóa','钥匙在包里。','Chìa khóa ở trong túi.','Yàoshi zài bāo lǐ.'),
('交给','jiāo gěi','giao cho','请把书交给老师。','Xin giao sách cho thầy cô.','Qǐng bǎ shū jiāo gěi lǎoshī.'),
('带','dài','mang theo','请带两本书。','Xin mang theo hai cuốn sách.','Qǐng dài liǎng běn shū.'),
('确认','quèrèn','xác nhận','先确认收件人。','Trước hết xác nhận người nhận.','Xiān quèrèn shōujiànrén.'),
('路线','lùxiàn','tuyến đường','请看地图上的路线。','Xin xem tuyến đường trên bản đồ.','Qǐng kàn dìtú shàng de lùxiàn.')],
('Bốn vai trong một nhiệm vụ','从A到B；给＋人；进/出/上/下＋来/去；把＋物＋V＋结果','Gắn mỗi cấu trúc với đúng chức năng, nghe thông tin được sửa và phân biệt yêu cầu với xác nhận hoàn tất.','Lời yêu cầu không chứng minh kết quả; còn thiếu điểm nhìn thì chưa chọn duy nhất 来/去.','Không gộp dữ kiện bài nghe và đọc; không xem lúc xuất phát là lúc người nhận đã nhận đồ.'),
('A: 我在图书馆一楼大厅里，你到哪儿了？\nB: 我到门口了。你在二楼吗？\nA: 不是，一楼。请进来，把包放在桌上。\nB: 好。书交给谁？\nA: 交给王老师，不是交给我。','A: Tôi ở sảnh tầng một thư viện, bạn đến đâu rồi?\nB: Tôi đến cửa rồi. Bạn ở tầng hai à?\nA: Không, tầng một. Xin vào đây, đặt túi lên bàn.\nB: Được. Giao sách cho ai?\nA: Giao cho thầy/cô Vương, không phải giao cho tôi.','A: Wǒ zài túshūguǎn yī lóu dàtīng lǐ, nǐ dào nǎr le?\nB: Wǒ dào ménkǒu le. Nǐ zài èr lóu ma?\nA: Bù shì, yī lóu. Qǐng jìnlái, bǎ bāo fàng zài zhuō shàng.\nB: Hǎo. Shū jiāo gěi shéi?\nA: Jiāo gěi Wáng lǎoshī, bù shì jiāo gěi wǒ.'),
('小周要给陈老师送两本练习册。学校离她家三公里，她先坐车，再走两百米到学校门口。陈老师在二楼教室里，发消息说：“请上来，我在这里等你。”小周到了以后，把练习册交给陈老师，把自己的包放在椅子上。离开以前，她把钥匙收进包里。她没有把包送给老师。','Tiểu Châu định mang hai vở bài tập cho thầy/cô Trần. Trường cách nhà cô ấy ba ki-lô-mét; cô ấy đi xe trước rồi đi bộ hai trăm mét đến cổng trường. Thầy/cô Trần ở trong phòng học tầng hai, nhắn: “Xin lên đây, tôi đợi bạn ở đây.” Sau khi đến, Tiểu Châu giao vở cho thầy/cô Trần và đặt túi của mình lên ghế. Trước khi đi, cô ấy cất chìa khóa vào túi. Cô ấy không tặng chiếc túi cho thầy cô.','Xiǎozhōu yào gěi Chén lǎoshī sòng liǎng běn liànxícè. Xuéxiào lí tā jiā sān gōnglǐ, tā xiān zuò chē, zài zǒu liǎng bǎi mǐ dào xuéxiào ménkǒu. Chén lǎoshī zài èr lóu jiàoshì lǐ, fā xiāoxi shuō: “Qǐng shànglái, wǒ zài zhèlǐ děng nǐ.” Xiǎozhōu dào le yǐhòu, bǎ liànxícè jiāo gěi Chén lǎoshī, bǎ zìjǐ de bāo fàng zài yǐzi shàng. Líkāi yǐqián, tā bǎ yàoshi shōu jìn bāo lǐ. Tā méiyǒu bǎ bāo sòng gěi lǎoshī.'),[
('listen','typed','A xác nhận mình ở tầng mấy? Gõ số.','1','B nhắc tầng hai nhưng A sửa.','A nói 不是，一楼: không phải, tầng một.'),
('listen','typed','Sách cần giao cho ai? Chép ba chữ.','王老师','Đừng lấy người nói A làm người nhận.','A nói giao cho 王老师, không phải cho A.'),
('listen','mcq','Vì sao A dùng 进来?',0,'A ở trong sảnh, B đang ở cửa ngoài.','Hướng vào là về phía A đang ở trong.',['Vì B vào phía A ở trong sảnh','Vì B phải lên tầng hai','Vì A đang ở nhà B']),
('listen','mcq','Đã có xác nhận túi được đặt lên bàn chưa?',2,'Lời yêu cầu và lời đồng ý khác báo việc xong.','A mới yêu cầu, B nói 好 rồi hỏi người nhận; chưa báo đã đặt túi.',['Đã xác nhận đặt xong','Đã xác nhận túi trên ghế','Chưa có xác nhận hoàn tất']),
('reading','typed','Trường cách nhà Tiểu Châu mấy ki-lô-mét? Gõ số.','3','Khoảng cách toàn tuyến khác chặng đi bộ.','学校离她家三公里.'),
('reading','typed','Sau khi đi xe, cô ấy đi bộ bao nhiêu mét? Gõ số.','200','Đề hỏi mét, không hỏi ki-lô-mét.','再走两百米: đi bộ hai trăm mét.'),
('reading','typed','Cô ấy mang mấy vở bài tập cho thầy/cô Trần? Gõ số.','2','两本练习册 nêu số lượng.','Hai cuốn, không phải ba của khoảng cách.'),
('reading','mcq','Vì sao thầy/cô Trần nói 上来?',1,'Thầy cô ở tầng hai, Tiểu Châu đi lên phía đó.','Lên về phía người đang ở tầng trên.',['Vì thầy cô ở tầng một','Vì thầy cô ở tầng hai đợi cô ấy','Vì họ đã cùng về nhà']),
('reading','typed','Túi được đặt ở đâu? Chép ba chữ chỉ vị trí.','椅子上','Bài đọc có vị trí khác bài nghe.','Cô ấy đặt túi trên ghế, không phải bàn.'),
('reading','typed','Trước khi rời đi, chìa khóa được cất ở đâu? Chép hai chữ.','包里','Theo hành động 收进.','Chìa khóa được cất vào trong túi.'),
('grammar','ordering','Sắp xếp “Xin giao sách cho thầy cô”.',['请把书交给老师','请 把 书 交给 老师'],'Vật sau 把, người nhận sau 交给.','请把书交给老师 nêu sách là vật, thầy cô là người nhận.',['老师','书','请','交给','把']),
('reading','mcq','Chiếc túi có được tặng cho thầy cô không?',0,'Câu cuối phủ định rõ.','Không: 她没有把包送给老师.',['Không','Có, cùng hai vở bài tập','Bài không cho biết'])],35)

# Keep senses distinct where a new grammatical role differs from old lexical use.
for word in p['lexemes']:
 if word['id']=='zh-found-31-w02': word['canonicalSenseId']='zh-dao-route-endpoint'
 if word['id']=='zh-found-32-w04': word['canonicalSenseId']='zh-huan-return-object'
 if word['id']=='zh-found-34-w01': word['canonicalSenseId']='zh-ba-disposal-construction'

# Clarifications from the separate AI review before the initial immutable import.
p['lessons'][0]['sections'][0]['text'] += ' Trong hội thoại, 火车站 huǒchēzhàn là ga tàu hỏa, khác 地铁站 dìtiězhàn là ga tàu điện ngầm.'
q=next(q for q in p['exercises'] if q['id']=='zh-found-32-q07')
q.update(prompt='Tiểu Châu nói trả sách vào thứ nào? Chép hai chữ chỉ thứ trong bài.',acceptedAnswers=['周五'],hint='Tìm lời 小周 nói về lúc trả sách.',explanation='她说周五还给你: hẹn trả thứ Sáu; 周五 là hai chữ xuất hiện trong lời nói.')

if __name__=='__main__':
 helper['save'](p)
