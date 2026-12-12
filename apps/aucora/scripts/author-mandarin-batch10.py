"""Original Mandarin continuation, lesson36–40; emits only its own immutable pack."""
from pathlib import Path
import runpy

h=runpy.run_path(str(Path(__file__).with_name('author-continuation-2026-12.py')))
pack,lesson=h['pack'],h['lesson']
p=pack('foundation-batch-10',['oxford-grammar-advanced','mit-learning-chinese-2011'])
p['provenance']['note']='Bài giảng, ví dụ và câu hỏi mới; tự đối chiếu MIT/Oxford, không sao chép bài tập. Mức nội bộ chưa ánh xạ HSK.'

lesson(p,'zh-found-36','zh','mandarin-foundation','zh-found-35','Ai làm, vật nào chịu tác động: 被 và 把','Đổi góc nhìn cùng một sự việc; phân biệt tác nhân với vật chịu tác động và không tự thêm người làm khi chưa biết.',[
('Đổi trọng tâm mà giữ người làm','小王把我的书拿走了 đặt Tiểu Vương ở vị trí chủ ngữ và nói cách xử lý sách. 我的书被小王拿走了 đặt cuốn sách chịu tác động lên trước; Tiểu Vương vẫn là người mang đi. Bị động không đổi ai làm thành ai nhận. Khi so hai câu, viết sơ đồ người làm→hành động→vật trước, rồi mới nhìn vị trí trong câu. 被 bèi giới thiệu tác nhân trong mẫu này, không phải dấu cho mọi câu tiếng Việt có từ “bị”.'),
('Bị động không chỉ có chuyện xấu','杯子被打破了 là cốc bị làm vỡ; 自行车被修好了 là xe đạp đã được sửa xong. 被 thường gặp khi nêu điều bất lợi nhưng cũng dùng cho sự việc trung tính hoặc tích cực, chẳng hạn 学生被老师表扬了 là học sinh được thầy cô khen. Không dịch từ “được” thành 被 một cách tự động: được phép 可以 hoặc có khả năng 能 là cấu trúc khác, không phải người/vật chịu hành động.'),
('Không biết người làm thì không bịa','门被打开了 nêu cửa đã được mở, không nói ai mở. Có thể lược tác nhân sau 被 khi không biết hoặc không cần nêu; câu vẫn có phần hành động/kết quả. 我的手机没有被拿走 nghĩa điện thoại của tôi không bị mang đi trong bối cảnh đang kể; 没/没有 đứng trước 被. Không tự thêm 小王 chỉ vì người đó xuất hiện ở câu khác. Bài này chưa dạy toàn bộ bị động với 让/叫/给 hoặc các cách nói không dùng 被.'),
('Giữ kết quả và thời điểm trong câu','Trong các mẫu được luyện, dùng hành động đủ ý như 拿走了, 打破了, 修好了 để cho biết vật ra sao. Không chỉ thay 把 bằng 被 mà giữ nguyên mọi vị trí. 坏 huài là hỏng, 修理 xiūlǐ là sửa chữa, 修好 xiūhǎo là sửa xong/ổn. Xe đang được sửa và xe đã sửa xong là hai trạng thái khác nhau. Đừng đánh dấu đã nhận lại xe nếu văn bản mới xác nhận thợ sửa xong mà chưa nói đã giao xe.')],[
('被','bèi','dấu bị động; nêu tác nhân tác động','这本书被小王拿走了。','Cuốn sách này bị Tiểu Vương mang đi rồi.','Zhè běn shū bèi Xiǎowáng názǒu le.'),
('拿走','názǒu','mang/lấy đi','他把书拿走了。','Anh ấy đã mang sách đi.','Tā bǎ shū názǒu le.'),
('打破','dǎpò','làm vỡ','杯子被打破了。','Cốc bị làm vỡ rồi.','Bēizi bèi dǎpò le.'),
('弄湿','nòngshī','làm ướt','他把衣服弄湿了。','Anh ấy làm ướt quần áo rồi.','Tā bǎ yīfu nòngshī le.'),
('表扬','biǎoyáng','khen ngợi','学生被老师表扬了。','Học sinh được thầy cô khen.','Xuésheng bèi lǎoshī biǎoyáng le.'),
('修好','xiūhǎo','sửa xong; sửa cho dùng được','自行车修好了。','Xe đạp sửa xong rồi.','Zìxíngchē xiūhǎo le.'),
('修理','xiūlǐ','sửa chữa','师傅正在修理自行车。','Người thợ đang sửa xe đạp.','Shīfu zhèngzài xiūlǐ zìxíngchē.'),
('弄丢','nòngdiū','làm mất','我没有把钥匙弄丢。','Tôi không làm mất chìa khóa.','Wǒ méiyǒu bǎ yàoshi nòngdiū.'),
('通知','tōngzhī','thông báo cho','师傅通知我去拿车。','Người thợ báo tôi đến lấy xe.','Shīfu tōngzhī wǒ qù ná chē.'),
('师傅','shīfu','người thợ; cách gọi người có nghề','王师傅会修自行车。','Bác thợ Vương biết sửa xe đạp.','Wáng shīfu huì xiū zìxíngchē.')],
('Góc nhìn chủ động và bị động','Agent把Object＋V…；Object被(Agent)＋V…；Object没/没有被…','Giữ nguyên vai người làm/vật chịu tác động khi đổi trọng tâm; tác nhân có thể lược nếu không nêu.','被 không chỉ dùng cho sự việc xấu. Không suy người làm từ một câu bị động lược tác nhân.','Không đổi tác nhân thành vật; không dịch mọi “được” hoặc “bị” tiếng Việt thành 被.'),
('A: 这辆自行车被谁修好了？\nB: 被王师傅修好了。\nA: 那你去拿车了吗？\nB: 还没有。王师傅上午十点修好的，但是我还没去拿车。','A: Chiếc xe đạp này được ai sửa xong?\nB: Bác thợ Vương sửa xong rồi.\nA: Vậy bạn đã đến lấy xe chưa?\nB: Chưa. Bác thợ Vương sửa xong lúc mười giờ sáng, nhưng tôi chưa đến lấy xe.','A: Zhè liàng zìxíngchē bèi shéi xiūhǎo le?\nB: Bèi Wáng shīfu xiūhǎo le.\nA: Nà nǐ qù ná chē le ma?\nB: Hái méiyǒu. Wáng shīfu shàngwǔ shí diǎn xiūhǎo de, dànshì wǒ hái méi qù ná chē.'),
('小林找不到手机，以为手机被人拿走了。后来她在书包里找到了手机。她说：“原来是我自己放进去的。”下午，她因为作业写得清楚，被老师表扬了。老师说她进步很大。没有人说她的手机被老师拿走了。','Tiểu Lâm không tìm thấy điện thoại, tưởng có người mang đi. Sau đó cô ấy tìm thấy điện thoại trong cặp. Cô ấy nói: “Hóa ra là tôi tự bỏ vào.” Buổi chiều, cô ấy được thầy cô khen vì viết bài rõ. Thầy cô nói cô ấy tiến bộ nhiều. Không ai nói thầy cô đã mang điện thoại của cô ấy đi.','Xiǎolín zhǎo bu dào shǒujī, yǐwéi shǒujī bèi rén názǒu le. Hòulái tā zài shūbāo lǐ zhǎodào le shǒujī. Tā shuō: “Yuánlái shì wǒ zìjǐ fàng jìnqù de.” Xiàwǔ, tā yīnwèi zuòyè xiě de qīngchu, bèi lǎoshī biǎoyáng le. Lǎoshī shuō tā jìnbù hěn dà. Méiyǒu rén shuō tā de shǒujī bèi lǎoshī názǒu le.'),[
('grammar','mcq','我的书被小王拿走了。 Ai đã mang sách đi?',1,'Tác nhân đứng sau 被 trong câu này.','Tiểu Vương mang sách; sách là vật chịu tác động.',['Cuốn sách','Tiểu Vương','Người nói chắc chắn mang đi']),
('grammar','ordering','Sắp xếp “Cốc đã bị làm vỡ”.',['杯子被打破了','杯子 被 打破 了'],'Không cần nêu tác nhân nếu câu không cho biết.','杯子被打破了 xác nhận cốc vỡ nhưng chưa nói ai làm.',['了','打破','被','杯子']),
('grammar','mcq','门被打开了 cho biết ai mở cửa?',2,'Câu đã lược tác nhân.','Không có tác nhân được nêu nên không tự thêm người làm.',['Chắc chắn Tiểu Vương','Chắc chắn người nói','Chưa cho biết']),
('grammar','cloze','Điền 没 hoặc 得: 手机___被拿走。 (Điện thoại không bị mang đi.)','没','Phủ định việc xảy ra đứng trước 被.','手机没被拿走 là mẫu phủ định đang học.'),
('listen','typed','Ai sửa xe? Chép ba chữ gồm họ và cách gọi người thợ.','王师傅','Không lấy người đi lấy xe làm người sửa.','B nói 被王师傅修好了.'),
('listen','typed','Xe sửa xong lúc mấy giờ sáng? Gõ HH:MM.','10:00','听 上午十点, không tự suy đã nhận xe.','上午十点 là 10:00.'),
('listen','mcq','B đã đến lấy xe chưa?',0,'Câu cuối dùng 还没.','B nói chưa đến lấy dù xe sửa xong.',['Chưa','Đã lấy rồi','Chắc chắn xe chưa sửa']),
('reading','typed','Điện thoại cuối cùng được tìm thấy ở đâu? Chép ba chữ chỉ vị trí.','书包里','Đọc kết quả thật, không lấy điều cô ấy tưởng.','Cô ấy tìm thấy trong cặp.'),
('reading','mcq','Có căn cứ nói thầy cô lấy điện thoại không?',1,'Bài phân biệt suy đoán ban đầu và dữ kiện sau.','Không ai nói thầy cô mang điện thoại đi; cô ấy tự bỏ vào cặp.',['Có','Không','Thầy cô tự nhận đã lấy']),
('vocab','mcq','学生被老师表扬了 thuộc kiểu sự việc nào?',2,'表扬 là khen ngợi.','被 cũng dùng cho sự việc tích cực.',['Luôn là hình phạt','Luôn là làm mất đồ','Được thầy cô khen'])],36)

lesson(p,'zh-found-37','zh','mandarin-foundation','zh-found-36','Ngày càng và càng…càng…: 越来越, 越…越…','Mô tả thay đổi theo thời gian và quan hệ giữa hai mức độ; không biến quan sát thành quy luật tuyệt đối.',[
('Một đặc điểm thay đổi theo thời gian','天气越来越暖和: thời tiết ngày càng ấm. 越来越 đặt trước tính từ hoặc một số động từ tâm lý, như 越来越喜欢. Mẫu này cần đặc điểm có thể thay đổi về mức độ; không nói 越来越很暖和 theo mẫu cơ bản vì 很 không cần chen vào. Câu chỉ nêu xu hướng qua nhiều thời điểm, chưa tự cung cấp nhiệt độ hôm nay hoặc số độ tăng mỗi ngày.'),
('Hai mức độ đi cùng nhau','你读得越多，懂得越多 là đọc càng nhiều, hiểu càng nhiều trong nhận xét đang nói. Hai 越 đứng trước hai phần mức độ tương ứng. 汉字越写越熟练 nêu luyện viết nhiều hơn thì thành thạo hơn. Không tự thêm 越来越 vào cả hai vế để thay mẫu. Nếu hai chủ ngữ khác nhau, giữ rõ mỗi bên: 老师说得越慢，我听得越清楚。 Thầy cô nói càng chậm thì tôi nghe càng rõ.'),
('Tăng không luôn là tốt hơn','温度越来越高 chỉ nhiệt độ tăng; trong trời nóng, điều này có thể khó chịu. 速度越来越快 chỉ nhanh hơn, chưa chứng minh đúng hơn. 下降 xiàjiàng là giảm/xuống, 提高 tígāo là nâng cao; cần biết chỉ số đang xét. Khi so kết quả học, phân biệt số chữ mỗi phút với số lỗi, không lấy riêng tốc độ để khẳng định mọi mặt đã giỏi hơn. Quan sát một người không chứng minh một quan hệ nhân quả cho mọi người.'),
('Lời khuyên có thể dùng mẫu rút gọn','越早越好 nghĩa càng sớm càng tốt khi bối cảnh có hạn chót hoặc nhu cầu rõ. Không phải lời khuyên phù hợp mọi việc; đến quá sớm khi địa điểm chưa mở cửa có thể không hữu ích. Khi gặp 越…越…, xác định điều kiện/mức độ ở vế đầu và kết quả/đánh giá ở vế sau. Nếu yêu cầu số liệu cụ thể, phải đọc bảng hoặc đoạn có số, không đoán một con số chỉ từ “ngày càng”.')],[
('越来越','yuèláiyuè','ngày càng; mức độ thay đổi theo thời gian','天气越来越暖和。','Thời tiết ngày càng ấm.','Tiānqì yuèláiyuè nuǎnhuo.'),
('越','yuè','càng; trong cặp mức độ','老师说得越慢，我听得越清楚。','Thầy cô nói càng chậm, tôi nghe càng rõ.','Lǎoshī shuō de yuè màn, wǒ tīng de yuè qīngchu.'),
('温度','wēndù','nhiệt độ','今天的温度是二十度。','Nhiệt độ hôm nay là hai mươi độ.','Jīntiān de wēndù shì èrshí dù.'),
('速度','sùdù','tốc độ','他的速度提高了。','Tốc độ của anh ấy đã tăng.','Tā de sùdù tígāo le.'),
('提高','tígāo','nâng cao; tăng lên','她的阅读速度提高了。','Tốc độ đọc của cô ấy đã tăng.','Tā de yuèdú sùdù tígāo le.'),
('下降','xiàjiàng','giảm; xuống','晚上的温度下降了。','Nhiệt độ buổi tối đã giảm.','Wǎnshang de wēndù xiàjiàng le.'),
('暖和','nuǎnhuo','ấm áp','这里很暖和。','Ở đây ấm áp.','Zhèlǐ hěn nuǎnhuo.'),
('方便','fāngbiàn','thuận tiện','坐地铁越来越方便。','Đi tàu điện ngầm ngày càng thuận tiện.','Zuò dìtiě yuèláiyuè fāngbiàn.'),
('熟练','shúliàn','thành thạo; thuần thục','她写字越来越熟练。','Cô ấy viết chữ ngày càng thành thạo.','Tā xiě zì yuèláiyuè shúliàn.'),
('容易','róngyì','dễ','这个练习比较容易。','Bài luyện này tương đối dễ.','Zhè ge liànxí bǐjiào róngyì.')],
('Thay đổi và hai mức độ','越来越＋Adj/心理动词；A越…，B越…；越早越好','越来越 nhìn sự thay đổi qua thời gian; 越…越… nối hai mức độ tương ứng.','Không tự suy nhiệt độ/số lỗi cụ thể từ một xu hướng; nhanh hơn không luôn tốt hơn và nhận xét không phải quy luật cho mọi người.','Không nói 越来越很快; không bỏ chủ ngữ khi hai vế có hai người khác nhau gây lẫn vai.'),
('A: 最近你读课文越来越快了。\nB: 对，但是我读得越快，错误也越多。\nA: 那先慢一点儿。读得清楚更重要。\nB: 好，我先检查，再提高速度。','A: Gần đây bạn đọc bài khóa ngày càng nhanh.\nB: Đúng, nhưng tôi đọc càng nhanh thì lỗi cũng càng nhiều.\nA: Vậy trước hết chậm lại một chút. Đọc rõ quan trọng hơn.\nB: Được, tôi kiểm tra trước rồi tăng tốc độ.','A: Zuìjìn nǐ dú kèwén yuèláiyuè kuài le.\nB: Duì, dànshì wǒ dú de yuè kuài, cuòwù yě yuè duō.\nA: Nà xiān màn yīdiǎnr. Dú de qīngchu gèng zhòngyào.\nB: Hǎo, wǒ xiān jiǎnchá, zài tígāo sùdù.'),
('小周以前一分钟能读二十个字，现在能读三十个字。她觉得读书越来越容易了。但是今天她读得太快，读错了五个字。她决定明天慢慢读，先读清楚。老师说：“速度提高是进步，但是也要看错误有没有减少。”','Trước đây Tiểu Châu đọc được hai mươi chữ một phút, nay được ba mươi chữ. Cô ấy thấy đọc ngày càng dễ. Nhưng hôm nay cô ấy đọc quá nhanh và đọc sai năm chữ. Cô ấy quyết định ngày mai đọc chậm rãi, đọc rõ trước. Thầy cô nói: “Tăng tốc độ là tiến bộ, nhưng cũng phải xem lỗi có giảm không.”','Xiǎozhōu yǐqián yī fēnzhōng néng dú èrshí ge zì, xiànzài néng dú sānshí ge zì. Tā juéde dú shū yuèláiyuè róngyì le. Dànshì jīntiān tā dú de tài kuài, dú cuò le wǔ ge zì. Tā juédìng míngtiān mànmàn dú, xiān dú qīngchu. Lǎoshī shuō: “Sùdù tígāo shì jìnbù, dànshì yě yào kàn cuòwù yǒu méiyǒu jiǎnshǎo.”'),[
('grammar','cloze','Điền cụm ba chữ “ngày càng”: 天气___暖和。','越来越','Đặc điểm thay đổi theo thời gian.','越来越暖和: ngày càng ấm.'),
('grammar','ordering','Sắp xếp mẫu rút gọn “càng sớm càng tốt”.',['越早越好','越 早 越 好'],'Hai 越 tương ứng hai mức độ.','越早越好 là lời đánh giá trong bối cảnh phù hợp.',['好','越','早','越']),
('grammar','mcq','Chọn câu đúng theo mẫu cơ bản.',1,'Không chèn 很 vào giữa 越来越 và tính từ.','越来越方便 là mẫu được học.',['越来越很方便。','越来越方便。','越很来方便。']),
('vocab','mcq','速度提高了 tự nó chứng minh điều gì?',0,'Chỉ xét chỉ số tốc độ.','Chỉ biết tốc độ tăng; chưa biết độ chính xác.',['Tốc độ tăng','Không còn lỗi nào','Mọi người đều đọc giỏi']),
('listen','mcq','Khi B đọc nhanh hơn, B nhận xét lỗi thế nào?',2,'B tự nói 越快…错误越多.','Lỗi nhiều hơn khi đọc nhanh trong nhận xét này.',['Ít hơn chắc chắn','Luôn bằng không','Nhiều hơn']),
('listen','mcq','B quyết định làm gì trước khi tăng tốc độ?',1,'B nói thứ tự 先…再….','先检查: kiểm tra trước.',['Mua sách mới','Kiểm tra trước','Bỏ qua lỗi']),
('reading','typed','Hiện Tiểu Châu đọc được mấy chữ mỗi phút? Gõ số.','30','Phân biệt 以前 và 现在.','现在能读三十个字: ba mươi chữ mỗi phút.'),
('reading','typed','Hôm nay cô ấy đọc sai mấy chữ? Gõ số.','5','Tìm 读错了.','Sai 五个字, năm chữ.'),
('reading','mcq','Cô ấy dự định ngày mai đọc thế nào?',0,'Tìm quyết định cho 明天.','慢慢读，先读清楚: đọc chậm, ưu tiên rõ.',['Đọc chậm rãi, rõ trước','Chắc chắn nhanh gấp đôi','Không đọc nữa']),
('reading','mcq','Đã biết số lỗi hôm nay ít hơn trước đây chưa?',2,'Bài chỉ cho số lỗi hôm nay, không cho số cũ.','Thiếu số lỗi trước đây để so.',['Đã biết ít hơn','Đã biết bằng nhau','Chưa đủ số liệu'])],37)

lesson(p,'zh-found-38','zh','mandarin-foundation','zh-found-37','Lại làm lần nữa: 又 và 再 theo ngữ cảnh','Phân biệt lặp lại được kể đã xảy ra với lần làm thêm còn dự định; nhận biết giới hạn của quy tắc nhập môn.',[
('Kể một lần lặp lại đã xảy ra','昨天来过，今天又来了: hôm qua từng đến, hôm nay lại đến rồi. 又 đứng trước động từ và cho thấy sự lặp lại được trình bày như đã thành sự thật hoặc đang tái diễn. 今天又下雨了 có thể nói mưa đang xảy ra bây giờ, không nhất thiết chỉ quá khứ xa. Đừng dịch 又 thành đã rồi bỏ thông tin lặp lại; một lần đến trước đó và lần đến đang nói là hai sự kiện khác nhau.'),
('Nhờ hoặc dự định làm thêm','请再读一遍 là xin đọc thêm/lại một lượt; 明天我再来 là ngày mai tôi sẽ đến nữa. 再 đặt trước hành động được đề nghị hoặc dự tính. 再 có thể nối bước tiếp theo trong 先检查，再发送: kiểm tra trước rồi gửi. Khi người nói đặt điều kiện 如果有时间，我再来, chưa khẳng định lần đến ngày mai chắc chắn xảy ra. Không dùng lịch dự định để tính như một lần đã hoàn tất.'),
('Đây là xu hướng, không phải luật cấm mọi tương lai','又 có thể đi với sự lặp lại sắp tới được nhìn như đã định, như 明天又要开会了 là mai lại phải họp nữa rồi. 再 cũng xuất hiện trong phủ định quá khứ như 后来没再来: về sau không đến nữa. Vì vậy không chấm mọi câu tương lai có 又 hoặc mọi câu quá khứ có 再 là sai. Bài tập phân biệt theo ngữ cảnh cụ thể và ý lặp lại đang được người nói trình bày.'),
('Làm lại, kiểm tra lại và lỗi sai','重新 chóngxīn nhấn làm lại từ đầu hoặc tổ chức lại: 重新写 một lần viết lại; 重复 chóngfù nhấn lặp. 再检查一遍 là kiểm tra thêm một lượt, không tự chứng minh đã sửa hết lỗi. 错误 cuòwù là lỗi, 忘记 wàngjì là quên, 迟到 chídào là đến muộn. Nếu văn bản nói hôm nay phát hiện lỗi trong tin đã gửi, không suy tin sửa ngày mai đã đến người nhận.')],[
('又','yòu','lại; lặp lại được trình bày là đã/đang xảy ra','今天又下雨了。','Hôm nay lại mưa rồi.','Jīntiān yòu xià yǔ le.'),
('再','zài','lại/thêm; trong lời nhờ hoặc dự định','请再读一遍。','Xin đọc lại một lượt.','Qǐng zài dú yī biàn.'),
('重复','chóngfù','lặp lại','请不要重复这个错误。','Xin đừng lặp lại lỗi này.','Qǐng bù yào chóngfù zhè ge cuòwù.'),
('重新','chóngxīn','làm lại; một lần nữa từ đầu','我准备重新写。','Tôi định viết lại.','Wǒ zhǔnbèi chóngxīn xiě.'),
('再见','zàijiàn','tạm biệt; hẹn gặp lại','明天再见！','Ngày mai gặp lại!','Míngtiān zàijiàn!'),
('检查','jiǎnchá','kiểm tra','请再检查一遍。','Xin kiểm tra lại một lượt.','Qǐng zài jiǎnchá yī biàn.'),
('迟到','chídào','đến muộn','他今天又迟到了。','Hôm nay anh ấy lại đến muộn.','Tā jīntiān yòu chídào le.'),
('忘记','wàngjì','quên','我昨天忘记带书。','Hôm qua tôi quên mang sách.','Wǒ zuótiān wàngjì dài shū.'),
('机会','jīhuì','cơ hội','我想再试一次，请给我一个机会。','Tôi muốn thử thêm một lần, xin cho tôi một cơ hội.','Wǒ xiǎng zài shì yī cì, qǐng gěi wǒ yī ge jīhuì.'),
('错误','cuòwù','lỗi sai','我发现了一个错误。','Tôi phát hiện một lỗi.','Wǒ fāxiàn le yī ge cuòwù.')],
('Lần lặp đã được kể và lần còn dự định','又＋V(了)；再＋V；先V1，再V2','Dùng 又 cho sự tái diễn được kể như đã/đang thực, 再 cho yêu cầu/lần thêm dự định hoặc trình tự.','又要… có thể là lặp lại tương lai đã định; 没再… có thể nói quá khứ. Không chỉ nhìn từ chỉ thời gian để chọn máy móc.','Không tính kế hoạch ngày mai thành lượt đã xảy ra; không xem 再检查 là đã sửa mọi lỗi.'),
('A: 你今天又来图书馆了？\nB: 对。我昨天忘记带书，今天来还书。\nA: 明天还来吗？\nB: 如果有时间，我再来。','A: Hôm nay bạn lại đến thư viện à?\nB: Đúng. Hôm qua tôi quên mang sách, hôm nay đến trả sách.\nA: Ngày mai còn đến không?\nB: Nếu có thời gian, tôi sẽ đến nữa.','A: Nǐ jīntiān yòu lái túshūguǎn le?\nB: Duì. Wǒ zuótiān wàngjì dài shū, jīntiān lái huán shū.\nA: Míngtiān hái lái ma?\nB: Rúguǒ yǒu shíjiān, wǒ zài lái.'),
('小陈昨天给老师发了一封邮件，今天又发了一封。后来他检查今天的邮件，发现电话号码写错了。他已经改好了号码，准备明天再发一封。现在老师还没有收到这封准备明天发送的邮件。','Hôm qua Tiểu Trần gửi một email cho thầy cô, hôm nay lại gửi một email nữa. Sau đó anh ấy kiểm tra email hôm nay và thấy số điện thoại viết sai. Anh ấy đã sửa số và định ngày mai gửi thêm một email. Hiện thầy cô chưa nhận được email dự định gửi ngày mai ấy.','Xiǎochén zuótiān gěi lǎoshī fā le yī fēng yóujiàn, jīntiān yòu fā le yī fēng. Hòulái tā jiǎnchá jīntiān de yóujiàn, fāxiàn diànhuà hàomǎ xiě cuò le. Tā yǐjīng gǎihǎo le hàomǎ, zhǔnbèi míngtiān zài fā yī fēng. Xiànzài lǎoshī hái méiyǒu shōudào zhè fēng zhǔnbèi míngtiān fāsòng de yóujiàn.'),[
('grammar','cloze','Trong lời nhờ làm thêm một lượt, điền 又 hoặc 再: 请___读一遍。','再','Đây là lời nhờ thực hiện thêm, chưa kể một lần vừa xảy ra.','请再读一遍 là mẫu lời yêu cầu được học.'),
('grammar','mcq','明天又要开会了 có thể là câu hợp lệ không?',1,'又 có thể nêu một lần lặp sắp tới được nhìn là đã định.','Không có luật cấm mọi 又 đi với tương lai.',['Không bao giờ','Có, nêu mai lại phải họp nữa','Chỉ đúng nếu cuộc họp đã kết thúc']),
('grammar','ordering','Sắp xếp lời nhờ “Xin kiểm tra lại một lượt”.',['请再检查一遍','请 再 检查 一 遍'],'再 trước hành động; 一遍 sau hành động.','请再检查一遍 là yêu cầu kiểm thêm một lượt.',['遍','检查','再','一','请']),
('vocab','mcq','重新写 nhấn điều gì?',0,'重新 khác với chỉ nhìn bản cũ.','Nhấn viết lại/làm lại, thường bắt đầu lại bản viết.',['Viết lại','Chỉ đọc qua một lần','Chắc chắn gửi xong rồi']),
('listen','mcq','Vì sao B đến hôm nay?',2,'Lời B giải thích 昨天忘记带书 và 今天来还书.','B đến trả sách sau khi hôm qua quên mang.',['Vì đã tặng sách hôm qua','Vì ngày mai chắc chắn rảnh','Để trả sách']),
('listen','mcq','B đã cam kết chắc chắn đến ngày mai chưa?',1,'Nếu có thời gian mới là điều kiện.','如果有时间 cho thấy còn điều kiện.',['Đã cam kết chắc chắn','Chưa, còn tùy có thời gian','Đã đến ngày mai rồi']),
('reading','typed','Tổng số email đã gửi trong hôm qua và hôm nay là mấy? Gõ số.','2','Không tính email dự định gửi ngày mai.','Mỗi ngày đã gửi một email, tổng hai.'),
('reading','mcq','Lỗi được tìm thấy ở đâu?',0,'Kiểm tra email hôm nay, không phải việc số lượng sách.','电话号码写错了: số điện thoại bị viết sai.',['Số điện thoại','Tên người gửi','Ngày sinh của thầy cô']),
('reading','mcq','Email với số đã sửa dự định gửi khi nào?',2,'Tìm 准备明天再发.','Ngày mai mới dự định gửi.',['Hôm qua','Sáng nay','Ngày mai']),
('reading','mcq','Thầy cô đã nhận email dự định gửi ngày mai chưa?',1,'Đoạn cuối phủ định rõ.','Hiện chưa nhận được email chưa gửi đó.',['Đã nhận','Chưa','Đã trả lời'])],38)

lesson(p,'zh-found-39','zh','mandarin-foundation','zh-found-38','Sớm hay mãi mới: 就 và 才 so với kỳ vọng','Đọc thái độ với thời điểm, phân biệt giờ thực tế và giờ hẹn; không suy sớm/muộn chỉ từ số trên đồng hồ.',[
('Một giờ có thể sớm với người này, muộn với người khác','八点就到了 thường nhấn đến sớm so với điều người nói mong/ước tính; 八点才到 thường nhấn mãi đến tám giờ mới đến. Nhưng tám giờ tự nó không luôn là sớm hoặc muộn: phải biết giờ hẹn, giờ mở cửa hay kỳ vọng. 就/才 đứng trước động từ trong các mẫu thời gian đang học, sau cụm thời điểm: 他八点就到。 Những trật tự có trọng tâm khác phải xét riêng, không xem là hoán vị tự do.'),
('Sự thật và đánh giá là hai lớp','Nếu cửa mở chín giờ mà người đó tám giờ đến, 八点就到了 vừa cho mốc thực vừa đánh giá là sớm trong bối cảnh. Nếu lớp bắt đầu mười giờ mà mười giờ mười mới đến, 十点十分才到 cho thấy đến muộn hơn mong đợi. Có thể đổi 就 thành 才 để đổi thái độ nhưng số giờ không tự thay đổi. Đừng sửa giờ thực tế theo giờ hẹn khi trả lời câu nghe.'),
('Thời lượng cũng có thể được đánh giá','十分钟就做完了 có thể nêu chỉ mười phút đã xong, nhanh hơn dự kiến; 两个小时才做完 có thể nêu mãi hai giờ mới xong. Muốn nói chính xác nhanh hay chậm, đọc rõ điều người nói so sánh. 就/才 còn dùng với số lượng và cấu trúc khác; ở đây không áp quy tắc thời gian cho mọi câu như 就三个 hoặc 才三个. 提前 là trước thời gian đã định, 推迟 là dời muộn; 准时 là đúng giờ.'),
('Không đặt luật tuyệt đối về 了','Trong cặp ví dụ cơ bản thường gặp 就…了 và 才… không có 了 cuối câu, nhưng không được suy “hễ có 才 thì cấm mọi 了”. 他昨天才买了一本书 vẫn là câu hợp lệ: 了 sau 买 đánh dấu sự việc đã xảy ra. Cách dùng còn phụ thuộc trợ từ ở đâu và ý của câu. Bài chỉ chấm theo ngữ cảnh được cung cấp, không dùng một mẹo từ khóa để bác mọi câu ngoài bài.')],[
('就','jiù','đã/chỉ…đã; nhấn sớm trong mẫu thời gian','他八点就到了。','Anh ấy tám giờ đã đến rồi.','Tā bā diǎn jiù dào le.'),
('才','cái','mãi…mới; nhấn muộn trong mẫu thời gian','他九点半才到。','Mãi chín giờ rưỡi anh ấy mới đến.','Tā jiǔ diǎn bàn cái dào.'),
('提前','tíqián','sớm hơn giờ đã định','她提前十分钟到了。','Cô ấy đến sớm mười phút.','Tā tíqián shí fēnzhōng dào le.'),
('准时','zhǔnshí','đúng giờ','请准时到。','Xin đến đúng giờ.','Qǐng zhǔnshí dào.'),
('推迟','tuīchí','dời muộn; hoãn','活动推迟到三点。','Hoạt động dời sang ba giờ.','Huódòng tuīchí dào sān diǎn.'),
('约好','yuēhǎo','đã hẹn/thỏa thuận rõ','我们约好九点见。','Chúng tôi hẹn chín giờ gặp.','Wǒmen yuēhǎo jiǔ diǎn jiàn.'),
('着急','zháojí','sốt ruột; lo lắng','别着急，我马上来。','Đừng sốt ruột, tôi đến ngay.','Bié zháojí, wǒ mǎshàng lái.'),
('终于','zhōngyú','cuối cùng; sau khi chờ/khó khăn','我终于找到了钥匙。','Cuối cùng tôi tìm được chìa khóa.','Wǒ zhōngyú zhǎodào le yàoshi.'),
('赶上','gǎnshàng','kịp; bắt kịp','他赶上了公共汽车。','Anh ấy đã kịp chuyến xe buýt.','Tā gǎnshàng le gōnggòng qìchē.'),
('等到','děngdào','đợi đến; chờ tới','我们等到九点。','Chúng tôi đợi đến chín giờ.','Wǒmen děng dào jiǔ diǎn.')],
('Giờ thực tế và kỳ vọng','时间＋就/才＋V；时长＋就/才＋V完；提前/准时/推迟','Giữ nguyên mốc số và đọc đánh giá sớm/muộn dựa giờ hẹn hoặc kỳ vọng trong văn bản.','才 không tuyệt đối cấm 了. 就/才 có nhiều nghĩa khác; thiếu kỳ vọng không tự biết một mốc giờ là sớm hay muộn.','Không trả lời giờ hẹn khi đề hỏi giờ đến thực; không cho tám giờ luôn là sớm.'),
('A: 我们约好上午九点见，你怎么八点就到了？\nB: 我想提前看一会儿书。你呢？\nA: 我九点半才到，因为车晚了。\nB: 没关系，下次先确认一下时间。','A: Chúng ta hẹn chín giờ sáng gặp, sao tám giờ bạn đã đến rồi?\nB: Tôi muốn đọc sách trước một lúc. Còn bạn?\nA: Mãi chín giờ rưỡi tôi mới đến vì xe đến muộn.\nB: Không sao, lần sau xác nhận giờ trước nhé.','A: Wǒmen yuēhǎo shàngwǔ jiǔ diǎn jiàn, nǐ zěnme bā diǎn jiù dào le?\nB: Wǒ xiǎng tíqián kàn yīhuìr shū. Nǐ ne?\nA: Wǒ jiǔ diǎn bàn cái dào, yīnwèi chē wǎn le.\nB: Méi guānxi, xià cì xiān quèrèn yīxià shíjiān.'),
('课上午十点开始。小林想先复习，九点四十分就到了。小陈坐的车晚了，十点十分才到。他没有赶上前十分钟的练习。下课后，他请老师再解释一遍。老师请他下次提前出发，不要只看路上的时间。','Lớp bắt đầu lúc mười giờ sáng. Tiểu Lâm muốn ôn trước nên chín giờ bốn mươi đã đến. Xe Tiểu Trần đi bị muộn, mãi mười giờ mười anh ấy mới đến. Anh ấy không kịp bài luyện mười phút đầu. Sau giờ học, anh ấy nhờ thầy cô giải thích lại một lượt. Thầy cô nhờ lần sau xuất phát sớm, đừng chỉ tính thời gian đi trên đường.','Kè shàngwǔ shí diǎn kāishǐ. Xiǎolín xiǎng xiān fùxí, jiǔ diǎn sìshí fēn jiù dào le. Xiǎochén zuò de chē wǎn le, shí diǎn shí fēn cái dào. Tā méiyǒu gǎnshàng qián shí fēnzhōng de liànxí. Xià kè hòu, tā qǐng lǎoshī zài jiěshì yī biàn. Lǎoshī qǐng tā xià cì tíqián chūfā, bù yào zhǐ kàn lù shàng de shíjiān.'),[
('grammar','mcq','Hẹn chín giờ, B tám giờ đã đến. Trong mẫu này, từ nào phù hợp nhấn đến sớm?',0,'So tám giờ với giờ hẹn chín giờ.','八点就到了 nhấn sớm hơn kỳ vọng được nêu.',['就','才','被']),
('grammar','mcq','Có thể nói cứ tám giờ là sớm, chín giờ là muộn không?',2,'Giờ hẹn/kỳ vọng quyết định đánh giá.','Mốc đồng hồ tự nó chưa cho biết sớm hay muộn.',['Có, luôn như vậy','Có, nếu dùng tiếng Trung','Không, cần ngữ cảnh']),
('grammar','ordering','Sắp xếp “Mãi chín giờ rưỡi anh ấy mới đến”.',['他九点半才到','他 九点半 才 到','九点半他才到','九点半 他 才 到'],'Giữ mốc trước 才 và động từ sau 才.','他九点半才到 nêu giờ thực tế cùng đánh giá muộn.',['才','他','到','九点半']),
('vocab','mcq','准时 nghĩa là gì?',1,'Phân biệt đúng giờ với đến trước hoặc dời muộn.','准时: đúng thời gian đã định.',['Hoãn sang giờ khác','Đúng giờ','Luôn sớm một giờ']),
('listen','typed','Giờ hẹn ban đầu là mấy giờ sáng? Gõ HH:MM.','09:00','Đề hỏi giờ hẹn, không phải giờ đến của A/B.','约好九点见: hẹn 09:00.'),
('listen','typed','A đến thực tế lúc mấy giờ sáng? Gõ HH:MM.','09:30','A tự nói 我九点半才到.','Mãi chín giờ rưỡi A mới đến.'),
('listen','mcq','Vì sao B đến sớm?',2,'Tìm câu của B nói mục đích.','B muốn đọc sách trước một lúc.',['Vì tưởng hẹn tám giờ','Vì thầy cô yêu cầu','Vì muốn đọc sách trước']),
('reading','typed','Tiểu Lâm đến lúc mấy giờ sáng? Gõ HH:MM.','09:40','Đọc giờ thực tế của 小林.','九点四十分 là 09:40.'),
('reading','typed','Tiểu Trần đến muộn bao nhiêu phút so với giờ bắt đầu? Gõ số.','10','Bắt đầu10:00, đến10:10.','Muộn mười phút.'),
('reading','mcq','Sau giờ học, Tiểu Trần nhờ gì?',0,'Không nhầm lời nhờ với việc đã xảy ra trong mười phút đầu.','Anh ấy nhờ giải thích lại một lượt.',['Giải thích lại một lượt','Đổi phòng họp','Tặng xe mới']),
('grammar','mcq','他昨天才买了一本书。 Có nhất thiết sai vì cùng có 才 và 了 không?',1,'Phân biệt mẹo mẫu cơ bản và luật tuyệt đối.','Không: 了 sau 买 đánh dấu việc mua đã xảy ra; 才 không cấm mọi 了.',['Có, mọi 才 đều cấm 了','Không nhất thiết sai','Chỉ đúng nếu mua ngày mai'])],39)

lesson(p,'zh-found-40','zh','mandarin-foundation','zh-found-39','Ôn tích lũy: một buổi gặp, đồ thất lạc và kế hoạch làm lại','Kết hợp 被/把, xu hướng, lặp lại và kỳ vọng thời gian; trả lời theo dữ kiện cuối cùng thay vì phỏng đoán.',[
('Ghi dòng thời gian trước khi chọn ngữ pháp','Trong một buổi gặp có thể có giờ hẹn, giờ một người đến sớm, giờ người khác đến muộn và kế hoạch lần sau. Ghi từng mốc với đúng người. 就/才 có thể thêm đánh giá nhưng không đổi con số. 又 nêu lần lặp đang được kể như thành sự thật; 再 trong lời hẹn lần sau chưa tự xác nhận đã làm. Đừng cộng một kế hoạch tương lai vào số lần việc đã xảy ra.'),
('Theo dõi vật qua các hành động','Ai làm vỡ cốc, ai sửa đèn và chìa khóa đang ở đâu là ba dữ kiện khác nhau. 把 thường đặt người làm lên trước, 被 thường đặt vật chịu tác động lên trước. Một người được nhắc gần đồ bị mất không tự là người lấy. Khi có thông tin sửa suy đoán như “không ai lấy, chính tôi cất”, dùng dữ kiện đã xác nhận cuối cùng để trả lời thay vì giữ phỏng đoán ban đầu.'),
('Đọc thay đổi theo đúng tiêu chí','越来越暖和 nói ấm dần; 越快，错误越多 nói quan hệ tốc độ và lỗi trong nhận xét được nêu. Không chuyển thành “mọi mặt đều tốt hơn”. Nếu bài không cho nhiệt độ hay số lỗi trước đó, không tính mức tăng/giảm cụ thể. Câu sửa được một lỗi cũng chưa chứng minh hết mọi lỗi; cần đọc đúng phạm vi người nói đã kiểm tra.'),
('Một cách ôn độc lập','Đọc giảng trước, rồi làm thử không mở lời thoại; khi sai, tìm lại bằng chứng, tự diễn đạt lý do bằng tiếng Việt và làm lại. Lỗi nghe có thể do nhầm người, mốc giờ hoặc nghĩa từ nối, không chỉ do phát âm. Bài này không chấm nói/viết tự do và không chứng nhận HSK; nó kiểm tra các đáp án đóng trong mạch nền tảng nội bộ, cần tiếp tục ôn trong tình huống mới.')],[
('聚会','jùhuì','buổi gặp mặt; tụ họp','我们周六有聚会。','Thứ Bảy chúng tôi có buổi gặp mặt.','Wǒmen Zhōuliù yǒu jùhuì.'),
('雨伞','yǔsǎn','ô; dù che mưa','雨伞在门口。','Ô ở cửa.','Yǔsǎn zài ménkǒu.'),
('灯','dēng','đèn','这盏灯修好了。','Cái đèn này sửa xong rồi.','Zhè zhǎn dēng xiūhǎo le.'),
('停电','tíng diàn','mất điện; cúp điện','昨天晚上停电了。','Tối hôm qua mất điện.','Zuótiān wǎnshang tíng diàn le.'),
('打扫','dǎsǎo','quét dọn; làm vệ sinh','我们先打扫房间。','Chúng tôi dọn phòng trước.','Wǒmen xiān dǎsǎo fángjiān.'),
('检查','jiǎnchá','kiểm tra','我又检查了一遍。','Tôi lại kiểm tra thêm một lượt.','Wǒ yòu jiǎnchá le yī biàn.'),
('安排','ānpái','sắp xếp; bố trí','请先确认安排。','Xin xác nhận việc sắp xếp trước.','Qǐng xiān quèrèn ānpái.'),
('修好','xiūhǎo','sửa xong; sửa cho dùng được','灯被爸爸修好了。','Đèn đã được bố sửa xong.','Dēng bèi bàba xiūhǎo le.'),
('刚才','gāngcái','vừa nãy; thời điểm vừa qua','我刚才把包放在这里。','Vừa nãy tôi đặt túi ở đây.','Wǒ gāngcái bǎ bāo fàng zài zhèlǐ.'),
('重新','chóngxīn','làm lại; một lần nữa từ đầu','我们准备重新安排。','Chúng tôi định sắp xếp lại.','Wǒmen zhǔnbèi chóngxīn ānpái.')],
('Bốn nhóm ý trong một sự việc','把/被；越来越/越…越…；又/再；时间＋就/才＋V','Tách vai người/vật, dữ kiện về thay đổi, lần lặp đã xảy ra và giờ thực tế so với kỳ vọng.','Không lấy phỏng đoán làm tác nhân thật; không xem kế hoạch lần sau là việc đã hoàn tất.','Không coi 被 luôn tiêu cực; không coi nhanh hơn là ít lỗi hơn; không đổi giờ thực tế sang giờ hẹn.'),
('A: 我的雨伞被谁拿走了？\nB: 没有人拿走。你刚才自己放在门口了。\nA: 我又找了一遍，还是没看见。\nB: 我陪你再去看看。\nA: 找到了！在门口的椅子后面。','A: Ô của tôi bị ai mang đi rồi?\nB: Không ai mang đi. Vừa nãy chính bạn đặt ở cửa.\nA: Tôi đã tìm lại một lượt nữa rồi mà vẫn không thấy.\nB: Tôi đi cùng bạn xem thêm lần nữa.\nA: Tìm thấy rồi! Ở sau ghế tại cửa.','A: Wǒ de yǔsǎn bèi shéi názǒu le?\nB: Méiyǒu rén názǒu. Nǐ gāngcái zìjǐ fàng zài ménkǒu le.\nA: Wǒ yòu zhǎo le yī biàn, háishi méi kànjiàn.\nB: Wǒ péi nǐ zài qù kànkan.\nA: Zhǎodào le! Zài ménkǒu de yǐzi hòumian.'),
('星期六的聚会约好下午三点开始。小林想帮忙，两点半就到了。弟弟坐的车晚了，三点二十分才到。一个杯子被弟弟打破了，他马上把桌子收拾好了。爸爸把坏了的灯修好了。屋里越来越暖和，大家都很高兴。小林说下次要先检查杯子，再安排座位。现在还没有开始准备下次的聚会。','Buổi gặp thứ Bảy hẹn bắt đầu lúc ba giờ chiều. Tiểu Lâm muốn giúp nên hai giờ rưỡi đã đến. Xe em trai đi bị muộn, mãi ba giờ hai mươi cậu ấy mới đến. Một cái cốc bị em trai làm vỡ; cậu ấy lập tức dọn bàn gọn lại. Bố sửa xong cái đèn hỏng. Trong nhà ngày càng ấm, mọi người vui. Tiểu Lâm nói lần sau sẽ kiểm tra cốc trước rồi xếp chỗ ngồi. Hiện chưa bắt đầu chuẩn bị buổi gặp lần sau.','Xīngqīliù de jùhuì yuēhǎo xiàwǔ sān diǎn kāishǐ. Xiǎolín xiǎng bāngmáng, liǎng diǎn bàn jiù dào le. Dìdi zuò de chē wǎn le, sān diǎn èrshí fēn cái dào. Yī ge bēizi bèi dìdi dǎpò le, tā mǎshàng bǎ zhuōzi shōushi hǎo le. Bàba bǎ huài le de dēng xiūhǎo le. Wū lǐ yuèláiyuè nuǎnhuo, dàjiā dōu hěn gāoxìng. Xiǎolín shuō xià cì yào xiān jiǎnchá bēizi, zài ānpái zuòwèi. Xiànzài hái méiyǒu kāishǐ zhǔnbèi xià cì de jùhuì.'),[
('listen','mcq','Theo dữ kiện cuối, ô có bị người khác mang đi không?',1,'Đừng giữ phỏng đoán của câu hỏi đầu.','B nói không ai lấy; A tự đặt ở cửa và đã tìm thấy.',['Có, B lấy','Không','Chưa từng có ô']),
('listen','typed','Ô được tìm thấy sau vật gì? Chép hai chữ.','椅子','Vị trí cụ thể ở câu cuối.','Ô ở sau ghế tại cửa.'),
('listen','mcq','B dùng 再去看看 với ý gì?',0,'Lời B đề nghị một lần xem thêm.','B đề nghị đi xem thêm, chưa kể là đã xem xong trong chính câu đó.',['Đề nghị đi xem thêm','Xác nhận đã mang ô đi','Xác nhận chưa từng tìm ô']),
('reading','typed','Giờ hẹn bắt đầu là mấy giờ chiều? Gõ HH:MM.','15:00','Lấy giờ hẹn, không lấy giờ đến của hai người.','下午三点 là 15:00.'),
('reading','typed','Tiểu Lâm đến lúc mấy giờ chiều? Gõ HH:MM.','14:30','两点半就到了 nhấn sớm hơn giờ hẹn.','Cô ấy đến14:30.'),
('reading','typed','Em trai đến muộn bao nhiêu phút? Gõ số.','20','Giờ hẹn15:00, đến15:20.','Muộn hai mươi phút.'),
('reading','typed','Ai làm vỡ cốc? Chép hai chữ.','弟弟','Người sau 被 là tác nhân trong câu này.','杯子被弟弟打破了: em trai làm vỡ cốc.'),
('reading','typed','Ai sửa đèn? Chép hai chữ.','爸爸','Đừng lấy người dọn bàn làm người sửa đèn.','爸爸把坏了的灯修好了: bố sửa đèn.'),
('reading','mcq','越来越暖和 mô tả điều gì?',2,'Đặc điểm thay đổi là độ ấm, không phải số khách.','Trong nhà ấm dần; không cho nhiệt độ cụ thể.',['Khách ngày càng đông','Cốc ngày càng đắt','Trong nhà ngày càng ấm']),
('reading','mcq','Việc xếp chỗ ngồi cho lần sau đã bắt đầu chưa?',0,'Câu cuối nói chưa bắt đầu chuẩn bị lần sau.','Đây mới là kế hoạch, chưa thực hiện.',['Chưa','Đã xếp xong','Đã làm hai lần']),
('grammar','ordering','Sắp xếp “Đèn đã được bố sửa xong”.',['灯被爸爸修好了','灯 被 爸爸 修好 了'],'Đèn chịu tác động, bố thực hiện việc sửa.','灯被爸爸修好了 giữ đúng vai vật và người.',['爸爸','灯','了','被','修好']),
('grammar','mcq','Chỉ biết một người nói 八点才到, chưa biết kỳ vọng. Kết luận an toàn là gì?',1,'Giữ số giờ thực tế; đừng bịa giờ hẹn.','Đến lúc tám giờ, người nói trình bày là mãi khi đó mới đến; chưa biết giờ hẹn cụ thể.',['Chắc chắn hẹn bảy giờ','Đến tám giờ, có đánh giá muộn hơn kỳ vọng','Chắc chắn đến trước giờ mở cửa'])],40)

for word in p['lexemes']:
 if word['id']=='zh-found-36-w01': word['canonicalSenseId']='zh-bei-passive-construction'
 if word['id']=='zh-found-39-w01': word['canonicalSenseId']='zh-jiu-early-time-evaluation'
 if word['id']=='zh-found-39-w02': word['canonicalSenseId']='zh-cai-late-time-evaluation'

if __name__=='__main__':
 h['save'](p)
