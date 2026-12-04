// Original Lexora practice material. Levels are internal difficulty bands, not exam certification.
// Vocabulary columns: word | Vietnamese meaning | example | example translation | pinyin (Chinese).
function vocabulary(text) {
  return text.trim().split('\n').map(line => {
    const [word, meaning, example, translation, pronunciation = ''] = line.split('|').map(s=>s.trim());
    return { word, meaning, example, translation, pronunciation };
  });
}
const unit = (id, language, level, title, objective, words, grammar, listening, reading) =>
  ({ id, language, level, title, objective, vocabulary:vocabulary(words), grammar, listening, reading });

export const units = [
  unit('zh-f-greetings','zh','foundation','Chào hỏi và làm quen','Giới thiệu tên, quốc tịch và hỏi thăm.', `
你好|xin chào|你好，我叫小林。|Xin chào, tôi tên Tiểu Lâm.|nǐ hǎo
名字|tên|你的名字是什么？|Tên của bạn là gì?|míngzi
认识|quen biết|很高兴认识你。|Rất vui được biết bạn.|rènshi
老师|giáo viên|她是我的老师。|Cô ấy là giáo viên của tôi.|lǎoshī
学生|học sinh, sinh viên|我是学生。|Tôi là sinh viên.|xuésheng
越南|Việt Nam|我来自越南。|Tôi đến từ Việt Nam.|Yuènán
`,{title:'是 và câu giới thiệu',rule:'A + 是 + B nối chủ ngữ với danh từ chỉ danh tính/nghề nghiệp. Phủ định dùng 不是. Không dùng 是 trước tính từ trong câu miêu tả thông thường.',example:'我是学生。他不是老师。',translation:'Wǒ shì xuésheng. Tā bú shì lǎoshī. · Tôi là sinh viên. Anh ấy không phải giáo viên.',prompt:'我 _____ 越南人。',options:['在','是','有'],answer:1,hint:'Câu giới thiệu quốc tịch: tôi là người Việt Nam.',explanation:'“是” nối “我” với danh tính “越南人”.'},
  {text:'你好，我叫小林。我是越南人，现在在北京学习汉语。我的老师姓王。',translation:'Xin chào, tôi là Tiểu Lâm, người Việt Nam. Hiện tôi học tiếng Trung ở Bắc Kinh. Giáo viên của tôi họ Vương.',prompt:'Giáo viên của Tiểu Lâm họ gì?',options:['Lâm','Lý','Vương'],answer:2,hint:'Nghe phần “老师姓…”.',explanation:'“我的老师姓王” nghĩa là giáo viên của tôi họ Vương.'},
  {text:'大家好！我叫李明，是汉语老师。我星期一和星期三在学校上课。欢迎你们来学习。',translation:'Chào mọi người! Tôi là Lý Minh, giáo viên tiếng Trung. Tôi dạy ở trường vào thứ Hai và thứ Tư. Chào mừng các bạn đến học.',prompt:'Lý Minh làm nghề gì?',options:['Giáo viên tiếng Trung','Bác sĩ','Sinh viên'],answer:0,hint:'Tìm danh tính sau “是”.',explanation:'“是汉语老师” cho biết Lý Minh là giáo viên tiếng Trung.'}),
  unit('zh-f-family','zh','foundation','Gia đình và bạn bè','Nói về thành viên gia đình và sở hữu.', `
爸爸|bố|我爸爸在家。|Bố tôi ở nhà.|bàba
妈妈|mẹ|我妈妈喜欢喝茶。|Mẹ tôi thích uống trà.|māma
哥哥|anh trai|我哥哥是医生。|Anh trai tôi là bác sĩ.|gēge
妹妹|em gái|我妹妹十岁。|Em gái tôi mười tuổi.|mèimei
朋友|bạn bè|他是我的朋友。|Anh ấy là bạn tôi.|péngyou
家|nhà, gia đình|我家有四口人。|Gia đình tôi có bốn người.|jiā
`,{title:'有 và sở hữu với 的',rule:'有 nghĩa là có; phủ định dùng 没有, không dùng 不有. 的 nối người sở hữu với vật/người thuộc về: 我的书. Với quan hệ thân thiết có thể lược 的: 我妈妈.',example:'我有一个妹妹。这是我的书。',translation:'Wǒ yǒu yí ge mèimei. Zhè shì wǒ de shū. · Tôi có một em gái. Đây là sách của tôi.',prompt:'我 _____ 哥哥，只有一个妹妹。',options:['不有','没有','不是'],answer:1,hint:'Phủ định của “有” dùng “没”.',explanation:'“没有哥哥” là không có anh trai. “只有” nghĩa là chỉ có.'},
  {text:'你家有几口人？我家有四口人，爸爸、妈妈、妹妹和我。你妹妹也是学生吗？是，她今年十岁。',translation:'Nhà bạn có mấy người? Bốn người: bố, mẹ, em gái và tôi. Em gái cũng là học sinh à? Đúng, năm nay em mười tuổi.',prompt:'Gia đình người trả lời có mấy người?',options:['Ba','Bốn','Năm'],answer:1,hint:'Nghe câu trả lời cho “几口人”.',explanation:'“四口人” nghĩa là bốn người trong gia đình.'},
  {text:'这是我的朋友小王。他有一个哥哥，没有姐姐。他哥哥在上海工作，小王在北京上大学。',translation:'Đây là bạn tôi, Tiểu Vương. Anh ấy có một anh trai, không có chị gái. Anh trai làm ở Thượng Hải; Tiểu Vương học đại học tại Bắc Kinh.',prompt:'Ai làm việc ở Thượng Hải?',options:['Tiểu Vương','Chị gái của Tiểu Vương','Anh trai của Tiểu Vương'],answer:2,hint:'Chú ý chủ ngữ “他哥哥”.',explanation:'“他哥哥在上海工作” nói anh trai của Tiểu Vương làm việc ở Thượng Hải.'}),
  unit('zh-f-time','zh','foundation','Thời gian và sinh hoạt','Hỏi giờ, ngày và mô tả lịch hằng ngày.', `
今天|hôm nay|今天我很忙。|Hôm nay tôi rất bận.|jīntiān
明天|ngày mai|明天我们去学校。|Ngày mai chúng tôi đến trường.|míngtiān
昨天|hôm qua|昨天他在家。|Hôm qua anh ấy ở nhà.|zuótiān
上午|buổi sáng|我上午九点上课。|Tôi học lúc chín giờ sáng.|shàngwǔ
下午|buổi chiều|下午三点见。|Gặp lúc ba giờ chiều nhé.|xiàwǔ
现在|bây giờ|现在是八点。|Bây giờ là tám giờ.|xiànzài
`,{title:'Vị trí từ chỉ thời gian',rule:'Từ chỉ thời gian thường đứng trước động từ, ở đầu câu hoặc sau chủ ngữ. Hỏi giờ dùng 几点; hỏi hôm nào/thứ mấy dùng 星期几.',example:'我明天上午九点去学校。',translation:'Wǒ míngtiān shàngwǔ jiǔ diǎn qù xuéxiào. · Tôi đến trường lúc chín giờ sáng mai.',prompt:'Chọn câu đúng trật tự.',options:['我明天去学校。','我去学校明天。','明天去我学校。'],answer:0,hint:'Đặt thời gian trước hành động đi học.',explanation:'Trong câu cơ bản này, “明天” đứng sau chủ ngữ và trước “去学校”.'},
  {text:'现在几点？现在八点半。你几点上课？九点。我现在去学校，坐车要二十分钟。',translation:'Bây giờ mấy giờ? 8:30. Bạn học mấy giờ? Chín giờ. Tôi đi đến trường bây giờ, đi xe mất 20 phút.',prompt:'Lớp học bắt đầu lúc mấy giờ?',options:['8 giờ','8 giờ 30','9 giờ'],answer:2,hint:'Phân biệt giờ hiện tại với giờ lên lớp.',explanation:'Người nói trả lời “九点” cho câu hỏi “几点上课”.'},
  {text:'课程安排：星期二上午九点，汉语课；星期四下午两点，听力课。请提前十分钟到教室。',translation:'Lịch học: sáng thứ Ba 9h học tiếng Trung; chiều thứ Năm 14h học nghe. Đến lớp sớm 10 phút.',prompt:'Lớp nghe diễn ra khi nào?',options:['Sáng thứ Ba','Chiều thứ Năm','Sáng thứ Năm'],answer:1,hint:'Tìm “听力课”.',explanation:'“星期四下午两点” là 14h chiều thứ Năm.'}),
  unit('zh-f-food','zh','foundation','Ăn uống và gọi món','Gọi món, đồ uống và nêu sở thích.', `
米饭|cơm|我要一碗米饭。|Tôi muốn một bát cơm.|mǐfàn
面条|mì sợi|他喜欢吃面条。|Anh ấy thích ăn mì.|miàntiáo
茶|trà|请给我一杯茶。|Cho tôi một cốc trà.|chá
水|nước|我想喝水。|Tôi muốn uống nước.|shuǐ
好吃|ngon đối với đồ ăn|这个菜很好吃。|Món này rất ngon.|hǎochī
菜单|thực đơn|请给我菜单。|Cho tôi thực đơn.|càidān
`,{title:'想 và 要',rule:'想 + động từ diễn tả muốn làm gì. 要 + danh từ có thể dùng khi gọi món. Đếm đồ vật thường cần lượng từ: 一杯茶, 一碗米饭.',example:'我想喝茶。我要一杯水。',translation:'Wǒ xiǎng hē chá. Wǒ yào yì bēi shuǐ. · Tôi muốn uống trà. Tôi lấy một cốc nước.',prompt:'我要一 _____ 茶。',options:['本','杯','口'],answer:1,hint:'Chọn lượng từ dùng cho đồ uống đựng trong cốc.',explanation:'“杯” là lượng từ cho cốc: 一杯茶 = một cốc trà.'},
  {text:'你想吃什么？我想吃面条。你呢？我要米饭。我们喝茶还是喝水？喝水吧。',translation:'Bạn muốn ăn gì? Tôi muốn mì. Còn bạn? Tôi lấy cơm. Uống trà hay nước? Uống nước nhé.',prompt:'Hai người chọn uống gì?',options:['Trà','Nước','Cà phê'],answer:1,hint:'Câu cuối xác nhận lựa chọn đồ uống.',explanation:'“喝水吧” là đề nghị uống nước.'},
  {text:'今日午餐：米饭五元，面条八元，茶三元，水两元。点米饭和茶，一共八元。',translation:'Bữa trưa hôm nay: cơm 5 tệ, mì 8 tệ, trà 3 tệ, nước 2 tệ. Cơm và trà tổng 8 tệ.',prompt:'Một phần mì và một chai nước tổng bao nhiêu?',options:['8 tệ','10 tệ','11 tệ'],answer:1,hint:'Cộng giá 面条 và 水.',explanation:'Mì 8 tệ cộng nước 2 tệ thành 10 tệ.'}),
  unit('zh-f-shopping','zh','foundation','Mua sắm cơ bản','Hỏi giá, số lượng và lựa chọn hàng.', `
多少钱|bao nhiêu tiền|这个多少钱？|Cái này bao nhiêu tiền?|duōshao qián
买|mua|我想买水果。|Tôi muốn mua trái cây.|mǎi
块|đồng, tệ trong khẩu ngữ|这个十块。|Cái này mười tệ.|kuài
便宜|rẻ|这个比较便宜。|Cái này tương đối rẻ.|piányi
贵|đắt|那件衣服很贵。|Bộ quần áo kia rất đắt.|guì
衣服|quần áo|我想买衣服。|Tôi muốn mua quần áo.|yīfu
`,{title:'这、那 và lượng từ',rule:'这/那 + lượng từ + danh từ: 这本书, 那件衣服. 个 là lượng từ phổ biến nhưng không dùng thay mọi lượng từ. Hỏi giá dùng 多少钱.',example:'这件衣服多少钱？',translation:'Zhè jiàn yīfu duōshao qián? · Bộ quần áo này bao nhiêu tiền?',prompt:'这 _____ 书多少钱？',options:['杯','件','本'],answer:2,hint:'Sách dùng lượng từ riêng “本”.',explanation:'“本” là lượng từ cho sách: 这本书.'},
  {text:'这件衣服多少钱？一百块。太贵了，便宜一点儿可以吗？九十块吧。好，我买了。',translation:'Bộ này bao nhiêu? 100 tệ. Đắt quá, giảm một chút được không? 90 tệ nhé. Được, tôi mua.',prompt:'Giá cuối cùng là bao nhiêu?',options:['100 tệ','90 tệ','80 tệ'],answer:1,hint:'Nghe mức giá được đồng ý cuối cùng.',explanation:'Người bán giảm xuống “九十块”, 90 tệ.'},
  {text:'水果店：苹果六元一斤，香蕉四元一斤。今天买两斤苹果，送一斤香蕉。活动只限今天。',translation:'Cửa hàng trái cây: táo 6 tệ một cân Trung Quốc, chuối 4 tệ một cân. Hôm nay mua hai cân táo tặng một cân chuối. Chỉ hôm nay.',prompt:'Mua hai cân táo hôm nay được tặng gì?',options:['Một cân chuối','Một cân táo','Hai cân chuối'],answer:0,hint:'Tìm món theo sau “送”.',explanation:'“送一斤香蕉” nghĩa là tặng một cân chuối. 斤 trong cách dùng tại Trung Quốc đại lục thường bằng 500g.'}),
  unit('zh-f-directions','zh','foundation','Địa điểm và hỏi đường','Xác định vị trí và phương tiện đi lại.', `
学校|trường học|学校在前面。|Trường học ở phía trước.|xuéxiào
医院|bệnh viện|医院在银行旁边。|Bệnh viện cạnh ngân hàng.|yīyuàn
旁边|bên cạnh|我家旁边有商店。|Cạnh nhà tôi có cửa hàng.|pángbiān
左边|bên trái|银行在左边。|Ngân hàng ở bên trái.|zuǒbian
右边|bên phải|请看右边。|Hãy nhìn bên phải.|yòubian
地铁|tàu điện ngầm|我坐地铁上班。|Tôi đi tàu điện ngầm đi làm.|dìtiě
`,{title:'在 và vị trí',rule:'Người/vật + 在 + địa điểm để nói ở đâu. Địa điểm + 有 + người/vật để nói nơi đó có gì. Phân biệt “学校在前面” và “前面有学校”.',example:'银行在学校旁边。',translation:'Yínháng zài xuéxiào pángbiān. · Ngân hàng cạnh trường học.',prompt:'我的书 _____ 桌子上。',options:['是','在','去'],answer:1,hint:'Câu mô tả sách đang ở vị trí nào.',explanation:'“在桌子上” nghĩa là ở trên bàn. Dùng “在” để diễn tả vị trí.'},
  {text:'请问，医院怎么走？一直往前走，医院在银行右边。远吗？不远，走路五分钟就到。',translation:'Xin hỏi đến bệnh viện thế nào? Đi thẳng, bệnh viện bên phải ngân hàng. Có xa không? Không, đi bộ 5 phút là tới.',prompt:'Đi bộ đến bệnh viện mất bao lâu?',options:['5 phút','15 phút','50 phút'],answer:0,hint:'Nghe con số trước “分钟”.',explanation:'“五分钟” là năm phút.'},
  {text:'从学校到博物馆：先坐地铁二号线，在人民广场站下车。出站后往左走，博物馆就在书店旁边。',translation:'Từ trường đến bảo tàng: đi tuyến metro số 2, xuống ga Quảng trường Nhân dân. Ra ga rẽ trái, bảo tàng cạnh hiệu sách.',prompt:'Ra khỏi ga cần đi hướng nào?',options:['Sang phải','Sang trái','Quay lại trường'],answer:1,hint:'Tìm hướng sau “出站后”.',explanation:'“往左走” nghĩa là đi về phía trái.'}),
  unit('zh-m-work','zh','intermediate','Công việc và phối hợp','Trao đổi lịch họp, nhiệm vụ và tiến độ.', `
会议|cuộc họp|会议改到下午了。|Cuộc họp đã chuyển sang buổi chiều.|huìyì
安排|sắp xếp|我来安排时间。|Để tôi sắp xếp thời gian.|ānpái
负责|chịu trách nhiệm|她负责这个项目。|Cô ấy phụ trách dự án này.|fùzé
完成|hoàn thành|我已经完成工作了。|Tôi đã hoàn thành công việc.|wánchéng
加班|làm thêm giờ|今天晚上我要加班。|Tối nay tôi phải làm thêm.|jiābān
通知|thông báo|请通知其他同事。|Hãy thông báo cho các đồng nghiệp khác.|tōngzhī
`,{title:'已经…了 và 还没',rule:'已经…了 nhấn mạnh việc đã hoàn tất hoặc trạng thái đã xuất hiện. 还没 + động từ nói việc vẫn chưa xảy ra; trong phủ định hoàn thành thông thường không thêm 了 cuối động từ.',example:'我已经发邮件了。他还没回复。',translation:'Wǒ yǐjīng fā yóujiàn le. Tā hái méi huífù. · Tôi đã gửi email. Anh ấy chưa trả lời.',prompt:'我已经 _____ 报告了。',options:['完成','完不成','没完成'],answer:0,hint:'“已经…了” ở đây diễn tả việc đã làm xong.',explanation:'“已经完成报告了” nghĩa là đã hoàn thành báo cáo.'},
  {text:'明天的会议改到下午三点了。上午客户还在路上，不能按时到。请你通知其他同事，并把新的会议安排发给大家。',translation:'Cuộc họp ngày mai chuyển sang 15h. Buổi sáng khách còn trên đường, không đến đúng giờ được. Thông báo đồng nghiệp và gửi lịch mới cho mọi người.',prompt:'Vì sao cuộc họp đổi sang buổi chiều?',options:['Phòng họp hỏng','Khách chưa đến kịp buổi sáng','Đồng nghiệp nghỉ việc'],answer:1,hint:'Nghe câu giải thích về 客户.',explanation:'Khách còn trên đường vào buổi sáng nên không đến đúng giờ được.'},
  {text:'各位同事：请在周五下班前把本周的工作报告发给我。报告中请写清楚已经完成的任务和下周的计划。谢谢配合。',translation:'Các đồng nghiệp: gửi báo cáo tuần trước khi tan làm thứ Sáu. Ghi rõ nhiệm vụ đã xong và kế hoạch tuần tới. Cảm ơn phối hợp.',prompt:'Báo cáo cần có nội dung nào?',options:['Chỉ chi phí đi lại','Kết quả cả năm','Việc đã xong và kế hoạch tuần tới'],answer:2,hint:'Tìm hai ý nối bằng “和”.',explanation:'Thông báo yêu cầu liệt kê nhiệm vụ hoàn thành và kế hoạch tuần sau.'}),
  unit('zh-m-travel','zh','intermediate','Du lịch và đặt chỗ','Đọc hướng dẫn nhận phòng và thay đổi chuyến đi.', `
预订|đặt trước|我想预订一个房间。|Tôi muốn đặt trước một phòng.|yùdìng
护照|hộ chiếu|请出示护照。|Vui lòng xuất trình hộ chiếu.|hùzhào
航班|chuyến bay|我的航班晚点了。|Chuyến bay của tôi bị trễ.|hángbān
出发|khởi hành|我们明天早上出发。|Chúng tôi khởi hành sáng mai.|chūfā
行李|hành lý|我的行李很重。|Hành lý của tôi rất nặng.|xíngli
取消|hủy|他取消了预订。|Anh ấy đã hủy đặt chỗ.|qǔxiāo
`,{title:'先…再…',rule:'先 + hành động một，再 + hành động hai diễn tả thứ tự thực hiện. Sau một hành động đã xảy ra, có thể dùng 然后 để kể tiếp trình tự.',example:'先办理入住，再把行李放进房间。',translation:'Xiān bànlǐ rùzhù, zài bǎ xíngli fàng jìn fángjiān. · Làm thủ tục nhận phòng trước, rồi mang hành lý vào phòng.',prompt:'我们先买票，_____ 进站。',options:['再','已经','虽然'],answer:0,hint:'Đây là hai hành động theo trình tự.',explanation:'“先买票，再进站” là mua vé trước rồi vào ga.'},
  {text:'您好，我预订了两个晚上的房间。好的，请出示护照。早餐在二楼，早上七点到九点供应。退房时间是中午十二点。',translation:'Tôi đặt phòng hai đêm. Vui lòng xuất trình hộ chiếu. Bữa sáng ở tầng hai từ 7h đến 9h; trả phòng lúc 12h trưa.',prompt:'Bữa sáng được phục vụ ở đâu?',options:['Tầng một','Tầng hai','Trong phòng'],answer:1,hint:'Chú ý địa điểm sau “早餐在”.',explanation:'“早餐在二楼” cho biết ăn sáng ở tầng hai.'},
  {text:'旅客您好：由于天气原因，原定十点出发的航班推迟到十二点。登机口不变。请留意广播，不要离开候机区。',translation:'Do thời tiết, chuyến bay dự kiến 10h lùi sang 12h. Không đổi cửa lên máy bay. Theo dõi loa, không rời khu chờ.',prompt:'Điều gì không thay đổi?',options:['Giờ khởi hành','Thời tiết','Cửa lên máy bay'],answer:2,hint:'Tìm điều được mô tả bằng “不变”.',explanation:'“登机口不变” nghĩa là cửa lên máy bay giữ nguyên.'}),
  unit('zh-m-health','zh','intermediate','Sức khỏe và thói quen','Mô tả cảm giác và trao đổi lịch sinh hoạt.', `
休息|nghỉ ngơi|工作以后要休息。|Sau khi làm việc cần nghỉ ngơi.|xiūxi
运动|vận động, tập thể thao|我每天做运动。|Tôi tập thể thao mỗi ngày.|yùndòng
舒服|thoải mái, dễ chịu|这把椅子很舒服。|Chiếc ghế này rất thoải mái.|shūfu
习惯|thói quen; quen với|我习惯早起。|Tôi quen dậy sớm.|xíguàn
检查|kiểm tra|请检查一下信息。|Hãy kiểm tra thông tin.|jiǎnchá
预约|đặt lịch hẹn|我想预约明天下午。|Tôi muốn đặt hẹn chiều mai.|yùyuē
`,{title:'比 trong so sánh',rule:'A + 比 + B + tính từ diễn tả A có đặc điểm hơn B. Không dùng 很 ngay trước tính từ trong mẫu so sánh cơ bản. Có thể thêm 一点儿 để nói hơn một chút.',example:'今天比昨天暖和一点儿。',translation:'Jīntiān bǐ zuótiān nuǎnhuo yìdiǎnr. · Hôm nay ấm hơn hôm qua một chút.',prompt:'他 _____ 我起得早。',options:['比','被','把'],answer:0,hint:'Câu so sánh giờ dậy của hai người.',explanation:'“他比我起得早” nghĩa là anh ấy dậy sớm hơn tôi.'},
  {text:'你最近怎么每天走路上班？因为办公室离家不远，走路只要二十分钟。以前我坐车，现在想多运动，也能省一点钱。',translation:'Sao gần đây ngày nào bạn cũng đi bộ đi làm? Văn phòng không xa, đi bộ 20 phút. Trước tôi đi xe, nay muốn vận động thêm và tiết kiệm.',prompt:'Một lý do người nói đi bộ là gì?',options:['Không có xe nào chạy','Muốn vận động nhiều hơn','Văn phòng ở rất xa'],answer:1,hint:'Nghe mong muốn ở câu cuối.',explanation:'Người nói muốn “多运动”, tức vận động nhiều hơn.'},
  {text:'运动中心通知：游泳池本周三进行清洁，暂停开放一天。健身房正常开放。已经预约周三游泳的会员可以免费改到周四。',translation:'Trung tâm thể thao: hồ bơi đóng thứ Tư để vệ sinh, phòng gym vẫn mở. Thành viên đã đặt bơi thứ Tư được đổi miễn phí sang thứ Năm.',prompt:'Thứ Tư nơi nào vẫn mở?',options:['Hồ bơi','Phòng gym','Cả hai đều đóng'],answer:1,hint:'Tìm phần có “正常开放”.',explanation:'“健身房正常开放” nghĩa là phòng tập vẫn mở bình thường.'}),
  unit('zh-m-study','zh','intermediate','Học tập và phương pháp','Trao đổi tiến độ học và hiểu hướng dẫn kiểm tra.', `
复习|ôn tập|考试前我要复习。|Trước kỳ thi tôi cần ôn tập.|fùxí
进步|tiến bộ|你的汉语进步很大。|Tiếng Trung của bạn tiến bộ nhiều.|jìnbù
理解|hiểu|我理解你的意思。|Tôi hiểu ý của bạn.|lǐjiě
练习|luyện tập; bài tập|每天练习听力。|Luyện nghe mỗi ngày.|liànxí
成绩|kết quả học tập, điểm số|他的成绩很好。|Kết quả học tập của anh ấy rất tốt.|chéngjì
方法|phương pháp|这个方法很有用。|Phương pháp này rất hữu ích.|fāngfǎ
`,{title:'因为…所以…',rule:'因为 nêu nguyên nhân, 所以 nêu kết quả. Trong nhiều ngữ cảnh có thể dùng một trong hai, nhưng phải giữ quan hệ logic đúng.',example:'因为每天练习，所以听力进步了。',translation:'Yīnwèi měitiān liànxí, suǒyǐ tīnglì jìnbù le. · Vì luyện hằng ngày nên kỹ năng nghe đã tiến bộ.',prompt:'因为他认真复习，_____ 考得不错。',options:['但是','所以','虽然'],answer:1,hint:'Cần từ nối chỉ kết quả của việc ôn tập.',explanation:'“所以” nối kết quả: vì ôn kỹ nên thi khá tốt.'},
  {text:'你怎么练习听力？我先听一遍，不看文字。第二遍再看不懂的地方，最后跟着录音读。每天十五分钟，比周末一次学两个小时更容易坚持。',translation:'Bạn luyện nghe thế nào? Lần đầu nghe không nhìn chữ, lần hai xem chỗ chưa hiểu, cuối cùng đọc theo. Mỗi ngày 15 phút dễ duy trì hơn học hai giờ một lần cuối tuần.',prompt:'Ở lần nghe đầu, người nói làm gì?',options:['Không nhìn lời thoại','Đọc ngay bản dịch','Chỉ xem đáp án'],answer:0,hint:'Nghe bước sau “先”.',explanation:'Người nói “先听一遍，不看文字”, nghe một lượt trước mà không xem chữ.'},
  {text:'考试提醒：请提前二十分钟到达。考试开始后，手机必须关闭并放进包里。请用黑色笔填写姓名。考试结束前不能离开教室。',translation:'Đến sớm 20 phút. Khi thi bắt đầu, tắt điện thoại và cất trong túi. Điền tên bằng bút đen. Không rời lớp trước khi thi kết thúc.',prompt:'Cần dùng bút màu gì để điền tên?',options:['Đỏ','Xanh','Đen'],answer:2,hint:'Tìm màu đứng trước “笔”.',explanation:'“黑色笔” là bút màu đen.'}),
  unit('zh-m-service','zh','intermediate','Mua hàng và giải quyết vấn đề','Nêu lý do đổi trả và đọc điều kiện dịch vụ.', `
质量|chất lượng|这件衣服质量很好。|Bộ quần áo này chất lượng tốt.|zhìliàng
合适|phù hợp, vừa vặn|这个大小很合适。|Kích thước này rất vừa.|héshì
退货|trả hàng|我想申请退货。|Tôi muốn yêu cầu trả hàng.|tuìhuò
收据|biên lai|请保留收据。|Hãy giữ biên lai.|shōujù
顾客|khách hàng|顾客可以在线咨询。|Khách có thể hỏi trực tuyến.|gùkè
解决|giải quyết|我们会解决这个问题。|Chúng tôi sẽ giải quyết vấn đề này.|jiějué
`,{title:'虽然…但是…',rule:'虽然 nêu điều nhượng bộ, 但是 nêu kết quả trái với điều dễ dự đoán. Phân biệt với 因为…所以… diễn tả nguyên nhân và kết quả.',example:'虽然价格高，但是质量很好。',translation:'Suīrán jiàgé gāo, dànshì zhìliàng hěn hǎo. · Tuy giá cao nhưng chất lượng rất tốt.',prompt:'虽然这双鞋很好看，_____ 太小了。',options:['所以','因为','但是'],answer:2,hint:'Giày đẹp nhưng có điểm bất lợi là quá nhỏ.',explanation:'“但是” thể hiện ý tương phản với nhận xét đẹp ở vế trước.'},
  {text:'您好，这双鞋有点小，可以换吗？可以，请出示收据。您想换大一号的吗？对，颜色不用换。好的，我去帮您找。',translation:'Giày này hơi nhỏ, đổi được không? Được, cho xem biên lai. Bạn muốn đổi lớn hơn một cỡ à? Đúng, giữ nguyên màu. Để tôi tìm.',prompt:'Khách muốn thay đổi điều gì?',options:['Màu sắc','Kích cỡ','Kiểu thanh toán'],answer:1,hint:'Nghe điều xác nhận bằng “对” và điều không cần đổi.',explanation:'Khách muốn lớn hơn một cỡ, không đổi màu.'},
  {text:'退换货说明：购买后七天内，商品未使用且包装完整，可凭收据申请退换。食品不参加此项服务。如有质量问题，请联系客服。',translation:'Trong 7 ngày sau mua, hàng chưa dùng, bao bì nguyên vẹn có thể đổi trả kèm biên lai. Không áp dụng cho thực phẩm. Nếu lỗi chất lượng hãy liên hệ chăm sóc khách.',prompt:'Mặt hàng nào không thuộc dịch vụ đổi trả này?',options:['Thực phẩm','Quần áo chưa dùng','Hàng nguyên bao bì'],answer:0,hint:'Tìm phần “不参加此项服务”.',explanation:'Thông báo nêu “食品”, thực phẩm, không tham gia dịch vụ này.'}),
  unit('zh-m-plans','zh','intermediate','Kế hoạch và lựa chọn','Thảo luận dự định và điều kiện thực hiện.', `
打算|dự định|你周末有什么打算？|Cuối tuần bạn có dự định gì?|dǎsuàn
决定|quyết định|我们决定坐火车。|Chúng tôi quyết định đi tàu.|juédìng
机会|cơ hội|这是一个好机会。|Đây là một cơ hội tốt.|jīhuì
准备|chuẩn bị|我正在准备考试。|Tôi đang chuẩn bị thi.|zhǔnbèi
如果|nếu|如果下雨，我们就在家。|Nếu mưa, chúng tôi sẽ ở nhà.|rúguǒ
参加|tham gia|你想参加活动吗？|Bạn có muốn tham gia hoạt động không?|cānjiā
`,{title:'如果…就…',rule:'如果 nêu điều kiện, 就 nối kết quả khi điều kiện được đáp ứng. Có thể đặt chủ ngữ trước hoặc sau 如果 tùy câu.',example:'如果明天天气好，我们就去公园。',translation:'Rúguǒ míngtiān tiānqì hǎo, wǒmen jiù qù gōngyuán. · Nếu mai đẹp trời, chúng tôi sẽ đi công viên.',prompt:'如果你有时间，_____ 来参加吧。',options:['就','虽然','但是'],answer:0,hint:'Cần từ nối kết quả sau một điều kiện.',explanation:'“如果…就…” diễn tả nếu có thời gian thì hãy đến tham gia.'},
  {text:'周末我们去爬山怎么样？如果天气好，我就去。要是下雨呢？那我们去博物馆吧，那里有新的展览。好，周五再看天气预报。',translation:'Cuối tuần đi leo núi nhé? Nếu đẹp trời tôi sẽ đi. Nếu mưa? Đi bảo tàng, có triển lãm mới. Được, thứ Sáu xem dự báo lại.',prompt:'Nếu mưa, hai người dự định đi đâu?',options:['Leo núi','Bảo tàng','Sân bay'],answer:1,hint:'Nghe phương án thay thế sau câu hỏi về mưa.',explanation:'Khi mưa, họ dự định đến “博物馆”, bảo tàng.'},
  {text:'周末活动：星期六上午去公园，下午参观展览。如果上午下雨，公园活动取消，下午的展览照常进行。请参加者周五前报名。',translation:'Thứ Bảy sáng đi công viên, chiều xem triển lãm. Nếu sáng mưa thì hủy công viên, triển lãm chiều vẫn diễn ra. Đăng ký trước thứ Sáu.',prompt:'Nếu sáng thứ Bảy mưa thì điều gì xảy ra?',options:['Hủy toàn bộ ngày','Dời triển lãm sang thứ Sáu','Hủy công viên, vẫn xem triển lãm'],answer:2,hint:'Phân biệt hoạt động bị “取消” với hoạt động “照常进行”.',explanation:'Chỉ hoạt động công viên bị hủy; triển lãm chiều vẫn diễn ra như kế hoạch.'}),
  unit('en-f-introductions','en','foundation','Giới thiệu bản thân','Nói về tên, nghề nghiệp và nơi sống.', `
name|tên|My name is Linh.|Tên tôi là Linh.
colleague|đồng nghiệp|Mai is my colleague.|Mai là đồng nghiệp của tôi.
engineer|kỹ sư|My brother is an engineer.|Anh trai tôi là kỹ sư.
hometown|quê nhà|My hometown is Da Nang.|Quê tôi là Đà Nẵng.
live|sống, cư trú|I live near the station.|Tôi sống gần nhà ga.
introduce|giới thiệu|Let me introduce myself.|Để tôi giới thiệu bản thân.
`, { title:'Động từ be', rule:'Dùng am với I; is với he, she, it hoặc danh từ số ít; are với you, we, they. Phủ định thêm not sau be. Câu hỏi đưa be ra trước chủ ngữ.', example:'She is an engineer. Is she an engineer?', translation:'Cô ấy là kỹ sư. Cô ấy có phải kỹ sư không?', prompt:'My colleagues _____ very friendly.', options:['is','are','am'],answer:1,hint:'“Colleagues” là danh từ số nhiều.',explanation:'Chủ ngữ “my colleagues” có nhiều người nên dùng “are”.' },
  { text:'Hello, I am Linh. I work as an engineer in Da Nang. My office is near the river, but I live near the station.', translation:'Xin chào, tôi là Linh. Tôi làm kỹ sư ở Đà Nẵng. Văn phòng gần sông, còn tôi sống gần nhà ga.',prompt:'Where does Linh live?',options:['Near the river','Near the station','Inside the office'],answer:1,hint:'Phân biệt nơi làm việc và nơi ở.',explanation:'“I live near the station” cho biết nơi ở. “Near the river” mô tả văn phòng.' },
  { text:'Staff profile: Mai Tran\nPosition: Designer\nOffice: Floor 3\nWorking days: Monday to Friday\nPlease contact Mai by email before visiting.',translation:'Hồ sơ nhân viên: Mai Trần. Vị trí: thiết kế. Văn phòng: tầng 3. Làm việc từ thứ Hai đến thứ Sáu. Hãy liên hệ qua email trước khi đến.',prompt:'What should a visitor do first?',options:['Visit on Sunday','Call the engineer','Send an email'],answer:2,hint:'Đọc câu có “before visiting”.',explanation:'Thông báo yêu cầu liên hệ Mai qua email trước khi đến gặp.' }),
  unit('en-f-routine','en','foundation','Một ngày thường lệ','Mô tả thói quen và tần suất.', `
wake up|thức dậy|I wake up at six.|Tôi thức dậy lúc sáu giờ.
breakfast|bữa sáng|We have breakfast at home.|Chúng tôi ăn sáng ở nhà.
commute|đi lại giữa nhà và nơi làm việc|I commute by bus.|Tôi đi làm bằng xe buýt.
usually|thường|She usually walks to work.|Cô ấy thường đi bộ đi làm.
finish|kết thúc|I finish work at five.|Tôi tan làm lúc năm giờ.
weekend|cuối tuần|We relax at the weekend.|Chúng tôi thư giãn vào cuối tuần.
`, {title:'Hiện tại đơn và trạng từ tần suất',rule:'Hiện tại đơn diễn tả thói quen. He/she/it dùng động từ thêm s/es. Usually, often đứng trước động từ thường nhưng sau be.',example:'He usually takes the bus. He is usually early.',translation:'Anh ấy thường đi xe buýt. Anh ấy thường đến sớm.',prompt:'She usually _____ breakfast at seven.',options:['have','having','has'],answer:2,hint:'Chủ ngữ là “she”; đây là thói quen.',explanation:'Hiện tại đơn với “she” dùng “has”, dạng tương ứng của “have”.'},
  {text:'I usually take the bus to work. It takes thirty minutes. On Fridays, I work from home and start at eight instead of nine.',translation:'Tôi thường đi làm bằng xe buýt, mất 30 phút. Thứ Sáu tôi làm ở nhà và bắt đầu lúc 8 giờ thay vì 9 giờ.',prompt:'What is different on Fridays?',options:['The speaker works at home.','The bus takes an hour.','Work starts at nine.'],answer:0,hint:'Nghe thông tin theo sau “On Fridays”.',explanation:'Thứ Sáu người nói làm ở nhà. Thời gian đi xe thường ngày là 30 phút.'},
  {text:'Community library\nMonday–Friday: 8 a.m.–7 p.m.\nSaturday: 9 a.m.–4 p.m.\nClosed on Sunday. Return books at the front desk.',translation:'Thư viện cộng đồng mở thứ Hai–thứ Sáu từ 8h đến 19h, thứ Bảy từ 9h đến 16h, nghỉ Chủ nhật. Trả sách ở quầy phía trước.',prompt:'When can you visit the library?',options:['Sunday at ten','Saturday at three p.m.','Saturday at six p.m.'],answer:1,hint:'So giờ dự định đến với giờ mở cửa thứ Bảy.',explanation:'15h thứ Bảy nằm trong khoảng mở cửa 9h–16h.'}),
  unit('en-f-food','en','foundation','Ăn uống và gọi món','Gọi đồ ăn, hỏi giá và thanh toán.', `
menu|thực đơn|Could I see the menu?|Cho tôi xem thực đơn được không?
order|gọi món, đặt hàng|I would like to order lunch.|Tôi muốn gọi bữa trưa.
bill|hóa đơn thanh toán|Could we have the bill?|Cho chúng tôi xin hóa đơn được không?
water|nước|A glass of water, please.|Cho tôi một cốc nước.
vegetarian|người ăn chay; thuộc chế độ ăn chay|Do you have a vegetarian dish?|Có món chay không?
takeaway|đồ ăn mang đi|We ordered a takeaway.|Chúng tôi đã gọi đồ ăn mang đi.
`,{title:'Would like',rule:'Would like + danh từ để gọi món lịch sự; would like to + động từ để nói điều muốn làm. Câu hỏi: Would you like…?',example:'I would like a tea. I would like to pay.',translation:'Tôi muốn một tách trà. Tôi muốn thanh toán.',prompt:'I would like _____ a table for two.',options:['to book','booking','booked'],answer:0,hint:'Sau “would like”, muốn thêm động từ thì cần “to”.',explanation:'“Would like to book” là muốn đặt chỗ; sau “to” dùng động từ nguyên mẫu.'},
  {text:'Good afternoon. Could I have vegetable soup and a glass of water? Certainly. Would you like bread with your soup? No, thank you.',translation:'Chào buổi chiều. Cho tôi súp rau và một cốc nước. Vâng, bạn có muốn bánh mì ăn cùng không? Không, cảm ơn.',prompt:'What does the customer NOT want?',options:['Vegetable soup','Water','Bread'],answer:2,hint:'Nghe món được đề nghị thêm và lời đáp cuối.',explanation:'Người khách từ chối bánh mì bằng “No, thank you”.'},
  {text:'Lunch offer: Soup and a sandwich for $8. Available from 11 a.m. to 2 p.m. Drinks are not included. Please order at the counter.',translation:'Ưu đãi trưa: súp và bánh sandwich giá 8 đô, áp dụng 11h–14h. Không bao gồm đồ uống. Gọi món tại quầy.',prompt:'What is included in the offer?',options:['Soup and a sandwich','A sandwich and coffee','Soup and two drinks'],answer:0,hint:'Xem hai món đứng trước giá 8 đô.',explanation:'Ưu đãi gồm súp và sandwich; đồ uống phải mua riêng.'}),
  unit('en-f-travel','en','foundation','Đi lại trong thành phố','Hỏi đường, đọc lịch trình và mua vé.', `
station|nhà ga|The station is across the road.|Nhà ga ở bên kia đường.
ticket|vé|I need a return ticket.|Tôi cần vé khứ hồi.
platform|sân ga|The train leaves from platform two.|Tàu khởi hành ở sân ga số hai.
turn left|rẽ trái|Turn left at the bank.|Rẽ trái ở ngân hàng.
opposite|đối diện|The hotel is opposite the park.|Khách sạn đối diện công viên.
fare|giá vé đi lại|The bus fare is two dollars.|Giá vé xe buýt là hai đô.
`,{title:'Giới từ chỉ vị trí',rule:'Next to: bên cạnh; opposite: đối diện; between A and B: giữa A và B; near: gần. Giới từ theo sau be hoặc động từ phù hợp.',example:'The bank is between the hotel and the café.',translation:'Ngân hàng nằm giữa khách sạn và quán cà phê.',prompt:'The café is _____ the bank and the hotel.',options:['under','between','from'],answer:1,hint:'Hai địa điểm được nối bằng “and”.',explanation:'Cấu trúc “between A and B” diễn tả vị trí ở giữa hai địa điểm.'},
  {text:'Excuse me, where is the museum? Go straight and turn left at the bank. The museum is opposite the hotel, next to a small park.',translation:'Xin hỏi bảo tàng ở đâu? Đi thẳng và rẽ trái ở ngân hàng. Bảo tàng đối diện khách sạn, cạnh công viên nhỏ.',prompt:'Where should the visitor turn left?',options:['At the bank','At the museum','At the station'],answer:0,hint:'Nghe địa điểm ngay sau “turn left at”.',explanation:'Hướng dẫn là rẽ trái tại ngân hàng, không phải tại bảo tàng.'},
  {text:'Bus 12 to City Hospital\nDepartures: 8:10, 8:40, 9:10\nJourney time: 20 minutes\nBuy tickets from the driver.',translation:'Xe buýt 12 đi bệnh viện thành phố khởi hành 8:10, 8:40, 9:10. Hành trình 20 phút. Mua vé từ tài xế.',prompt:'When does the 8:40 bus arrive?',options:['8:40','9:10','9:00'],answer:2,hint:'Cộng 20 phút vào giờ khởi hành.',explanation:'8:40 cộng 20 phút là 9:00.'}),
  unit('en-f-shopping','en','foundation','Mua sắm và lựa chọn','Hỏi kích cỡ, giá và đổi hàng.', `
size|kích cỡ|Do you have a larger size?|Có cỡ lớn hơn không?
receipt|biên lai|Please keep your receipt.|Hãy giữ biên lai.
discount|khoản giảm giá|There is a ten percent discount.|Có giảm giá mười phần trăm.
try on|thử đồ|Can I try on this jacket?|Tôi thử áo khoác này được không?
cash|tiền mặt|Can I pay in cash?|Tôi trả tiền mặt được không?
exchange|đổi hàng|Can I exchange these shoes?|Tôi đổi đôi giày này được không?
`,{title:'So sánh hơn',rule:'Tính từ ngắn thường thêm -er; tính từ dài dùng more. Thêm than khi nêu đối tượng so sánh. Good → better; bad → worse.',example:'This bag is cheaper than that one.',translation:'Túi này rẻ hơn túi kia.',prompt:'This coat is _____ than that jacket.',options:['expensive','most expensive','more expensive'],answer:2,hint:'“Than” gợi ý so sánh hơn; expensive là tính từ dài.',explanation:'Dùng “more expensive than” để so sánh giá cao hơn.'},
  {text:'Can I exchange this shirt? It is too small. Yes, do you have the receipt? Yes, here it is. I would like a medium, please.',translation:'Tôi đổi áo này được không? Nó quá nhỏ. Bạn có biên lai không? Có, đây ạ. Tôi muốn cỡ M.',prompt:'Why does the customer want an exchange?',options:['The color is wrong.','The shirt is too small.','The receipt is lost.'],answer:1,hint:'Lý do được nói ngay sau yêu cầu đổi áo.',explanation:'Khách nói “It is too small”, nghĩa là áo quá nhỏ.'},
  {text:'Returns policy: Unused items can be returned within 14 days with a receipt. Sale items can be exchanged but cannot be refunded.',translation:'Hàng chưa dùng được trả trong 14 ngày kèm biên lai. Hàng giảm giá được đổi nhưng không hoàn tiền.',prompt:'What can a customer do with a sale item?',options:['Get a cash refund','Return it after two months','Exchange it'],answer:2,hint:'Chính sách phân biệt “exchanged” và “refunded”.',explanation:'Hàng giảm giá được đổi, nhưng không được hoàn lại tiền.'}),
  unit('en-f-office','en','foundation','Bắt đầu ở văn phòng','Hiểu yêu cầu, lịch hẹn và email ngắn.', `
meeting|cuộc họp|The meeting starts at ten.|Cuộc họp bắt đầu lúc mười giờ.
schedule|lịch trình|Please check the schedule.|Hãy kiểm tra lịch trình.
deadline|hạn chót|The deadline is Friday.|Hạn chót là thứ Sáu.
attachment|tệp đính kèm|Please open the attachment.|Hãy mở tệp đính kèm.
available|có thời gian; sẵn có|Are you available tomorrow?|Ngày mai bạn có rảnh không?
confirm|xác nhận|Please confirm your attendance.|Hãy xác nhận việc tham dự.
`,{title:'Can và could trong yêu cầu',rule:'Can/could + chủ ngữ + động từ nguyên mẫu. Could thường lịch sự hơn khi nhờ người khác làm việc gì. Không thêm -s sau động từ khuyết thiếu.',example:'Could you send the file today?',translation:'Bạn có thể gửi tệp hôm nay không?',prompt:'Could you _____ the report?',options:['send','sends','sending'],answer:0,hint:'Sau “could” dùng động từ nguyên mẫu.',explanation:'“Could you send” đúng cấu trúc; không dùng “sends” hoặc “sending”.'},
  {text:'Hi Mai, could you send the sales report before lunch? The meeting starts at two, and I need an hour to read it. Sure, I will email it at eleven.',translation:'Mai, bạn gửi báo cáo doanh số trước bữa trưa nhé? Cuộc họp lúc 14h và tôi cần một giờ đọc. Được, tôi sẽ gửi lúc 11h.',prompt:'When will Mai send the report?',options:['At two','At eleven','After lunch'],answer:1,hint:'Nghe câu trả lời của Mai, không chọn giờ họp.',explanation:'Mai hứa gửi email lúc 11 giờ; 14 giờ là giờ cuộc họp.'},
  {text:'Subject: Room change\nToday’s training will take place in Room 204, not Room 101. The start time remains 10 a.m. Please bring your laptop.',translation:'Đổi phòng: buổi đào tạo hôm nay ở phòng 204 thay cho phòng 101. Vẫn bắt đầu lúc 10h. Mang theo máy tính xách tay.',prompt:'What has changed?',options:['The room','The time','The date'],answer:0,hint:'So sánh thông tin mới với điều “remains” giữ nguyên.',explanation:'Phòng chuyển từ 101 sang 204. Giờ bắt đầu vẫn là 10h.'}),
  unit('en-m-meetings','en','intermediate','Họp và phối hợp công việc','Làm rõ thông tin và xử lý thay đổi lịch.', `
agenda|chương trình nghị sự|The agenda includes three topics.|Chương trình họp có ba chủ đề.
reschedule|sắp xếp lại lịch|We need to reschedule the meeting.|Chúng ta cần đổi lịch họp.
clarify|làm rõ|Could you clarify the last point?|Bạn làm rõ ý cuối được không?
attend|tham dự|All managers must attend.|Tất cả quản lý phải tham dự.
minutes|biên bản cuộc họp|I will share the minutes tomorrow.|Tôi sẽ chia sẻ biên bản vào ngày mai.
proposal|đề xuất|The team approved the proposal.|Nhóm đã thông qua đề xuất.
`,{title:'Hiện tại hoàn thành',rule:'Have/has + quá khứ phân từ diễn tả việc đã xảy ra có liên hệ hiện tại. Dùng already, yet trong ngữ cảnh phù hợp. Không dùng với mốc quá khứ đã kết thúc như yesterday.',example:'We have already sent the agenda.',translation:'Chúng tôi đã gửi chương trình họp rồi.',prompt:'The manager _____ already approved the proposal.',options:['have','has','having'],answer:1,hint:'“The manager” là chủ ngữ số ít.',explanation:'Hiện tại hoàn thành với chủ ngữ số ít dùng “has approved”.'},
  {text:'The design review has been rescheduled for Thursday at ten. The original room is unavailable, so we will use the online meeting link in yesterday’s email. Please read the agenda beforehand.',translation:'Buổi duyệt thiết kế dời sang thứ Năm lúc 10h. Phòng cũ không dùng được nên họp trực tuyến qua liên kết trong email hôm qua. Đọc trước chương trình họp.',prompt:'How will the meeting be held?',options:['In the original room','At a hotel','Online'],answer:2,hint:'Nghe phương án thay thế sau khi phòng không dùng được.',explanation:'Nhóm sẽ dùng liên kết họp trực tuyến, thay vì họp ở phòng cũ.'},
  {text:'To: Project team\nPlease review the revised proposal by Wednesday noon. Comments received after that time may not be included in the version presented to the client on Thursday.',translation:'Gửi nhóm dự án: xem đề xuất chỉnh sửa trước trưa thứ Tư. Góp ý sau hạn có thể không kịp đưa vào bản trình khách hàng thứ Năm.',prompt:'Why should comments be sent by Wednesday noon?',options:['To be included in the client presentation','To book a meeting room','To cancel the project'],answer:0,hint:'Tìm hệ quả của việc gửi góp ý muộn.',explanation:'Góp ý cần đến trước hạn để được đưa vào phiên bản trình khách hàng.'}),
  unit('en-m-recruitment','en','intermediate','Tuyển dụng và nghề nghiệp','Đọc tin tuyển dụng và trao đổi phỏng vấn.', `
applicant|ứng viên nộp đơn|Each applicant must submit a résumé.|Mỗi ứng viên phải nộp hồ sơ.
qualification|bằng cấp hoặc năng lực chuyên môn|The job requires a relevant qualification.|Công việc yêu cầu chuyên môn phù hợp.
vacancy|vị trí tuyển dụng còn trống|We have a vacancy in sales.|Chúng tôi có vị trí trống ở bộ phận bán hàng.
reference|người hoặc thư giới thiệu|Please provide two references.|Hãy cung cấp hai người giới thiệu.
probation|thời gian thử việc|The probation period lasts two months.|Thử việc kéo dài hai tháng.
responsibility|trách nhiệm|Training staff is her responsibility.|Đào tạo nhân viên là trách nhiệm của cô ấy.
`,{title:'Từ loại trong câu',rule:'Tính từ bổ nghĩa danh từ; trạng từ thường bổ nghĩa động từ hoặc tính từ. Sau một số động từ như require, need có thể là cụm danh từ làm tân ngữ.',example:'We require relevant experience. Please apply online.',translation:'Chúng tôi yêu cầu kinh nghiệm liên quan. Hãy nộp đơn trực tuyến.',prompt:'The company is looking for _____ applicants.',options:['qualify','qualified','qualification'],answer:1,hint:'Chỗ trống đứng trước danh từ “applicants”.',explanation:'Cần tính từ “qualified” để bổ nghĩa ứng viên có đủ năng lực.'},
  {text:'Thank you for applying. Your interview is on Tuesday at nine thirty. Please arrive fifteen minutes early and bring a copy of your résumé. You do not need to bring your certificates yet.',translation:'Cảm ơn đã ứng tuyển. Phỏng vấn lúc 9:30 thứ Ba. Đến sớm 15 phút, mang bản hồ sơ. Chưa cần mang chứng chỉ.',prompt:'What should the applicant bring?',options:['A copy of the résumé','All original certificates','A signed contract'],answer:0,hint:'Phân biệt điều “bring” và điều “do not need”.',explanation:'Ứng viên cần bản hồ sơ; chứng chỉ chưa cần mang lúc này.'},
  {text:'Customer Support Assistant\nExperience preferred, not essential. Evening shifts required. Apply by email with a résumé before 12 May. Only shortlisted candidates will be contacted.',translation:'Tuyển trợ lý hỗ trợ khách hàng. Ưu tiên kinh nghiệm nhưng không bắt buộc. Phải làm ca tối. Gửi hồ sơ qua email trước 12/5. Chỉ liên hệ ứng viên qua sơ tuyển.',prompt:'Which requirement is essential?',options:['Previous experience','Working evening shifts','Applying in person'],answer:1,hint:'Phân biệt “preferred” với “required”.',explanation:'Ca tối là yêu cầu bắt buộc. Kinh nghiệm được ưu tiên nhưng không bắt buộc.'}),
  unit('en-m-delivery','en','intermediate','Đơn hàng và vận chuyển','Xử lý giao hàng trễ và đọc thông báo logistics.', `
shipment|lô hàng vận chuyển|The shipment arrived this morning.|Lô hàng đến sáng nay.
warehouse|kho hàng|The goods are in the warehouse.|Hàng đang ở kho.
dispatch|gửi hàng đi|We will dispatch your order tomorrow.|Chúng tôi gửi đơn hàng ngày mai.
tracking number|mã theo dõi đơn hàng|Your tracking number is in the email.|Mã theo dõi nằm trong email.
delay|sự chậm trễ; làm chậm|Heavy snow caused a delay.|Tuyết dày gây chậm trễ.
supplier|nhà cung cấp|We contacted the supplier.|Chúng tôi đã liên hệ nhà cung cấp.
`,{title:'Câu bị động',rule:'Be + quá khứ phân từ nhấn mạnh đối tượng chịu tác động. Thì nằm ở động từ be: is shipped, was shipped, will be shipped.',example:'Your order will be dispatched tomorrow.',translation:'Đơn hàng sẽ được gửi đi vào ngày mai.',prompt:'The packages _____ yesterday.',options:['deliver','were delivered','are delivering'],answer:1,hint:'Gói hàng là đối tượng được giao; “yesterday” chỉ quá khứ.',explanation:'Bị động quá khứ với chủ ngữ số nhiều: “were delivered”.'},
  {text:'I am calling about order B seventeen. It was due yesterday. I am sorry; the shipment was held at the warehouse. We have arranged express delivery, and it should arrive tomorrow morning.',translation:'Tôi gọi hỏi đơn B17, đáng lẽ đến hôm qua. Xin lỗi, hàng bị giữ ở kho. Chúng tôi đã sắp xếp chuyển phát nhanh, dự kiến sáng mai đến.',prompt:'What has the company arranged?',options:['A full refund','A new warehouse','Express delivery'],answer:2,hint:'Nghe hành động xử lý sau lời xin lỗi.',explanation:'Công ty đã sắp xếp chuyển phát nhanh để xử lý chậm trễ.'},
  {text:'Delivery update: Your parcel has left our warehouse. Estimated arrival: 18 June. If no one is available, the driver will leave a collection notice. Collection requires photo identification.',translation:'Bưu kiện đã rời kho, dự kiến đến 18/6. Nếu không có người nhận, tài xế để giấy báo đến lấy. Cần giấy tờ có ảnh khi nhận tại điểm lấy.',prompt:'What is needed to collect the parcel?',options:['Photo identification','A new order','A warehouse key'],answer:0,hint:'Đọc câu cuối với “requires”.',explanation:'Người lấy hàng cần giấy tờ tùy thân có ảnh.'}),
  unit('en-m-service','en','intermediate','Chăm sóc khách hàng','Nêu vấn đề và đề nghị giải pháp lịch sự.', `
refund|hoàn tiền|You can request a refund.|Bạn có thể yêu cầu hoàn tiền.
replacement|sản phẩm thay thế|We will send a replacement.|Chúng tôi sẽ gửi sản phẩm thay thế.
warranty|bảo hành|The warranty lasts one year.|Bảo hành kéo dài một năm.
complaint|lời khiếu nại|We received your complaint.|Chúng tôi đã nhận khiếu nại.
resolve|giải quyết|We hope to resolve the issue today.|Chúng tôi hy vọng giải quyết vấn đề hôm nay.
inconvenience|sự bất tiện|We apologize for the inconvenience.|Chúng tôi xin lỗi vì sự bất tiện.
`,{title:'Điều kiện loại một',rule:'If + hiện tại đơn, will + động từ nguyên mẫu để nói tình huống có thể xảy ra. Không dùng will trong mệnh đề if ở mẫu cơ bản này.',example:'If the item is faulty, we will replace it.',translation:'Nếu sản phẩm lỗi, chúng tôi sẽ đổi sản phẩm khác.',prompt:'If you _____ the receipt, we will process the refund.',options:['will send','sending','send'],answer:2,hint:'Mệnh đề “if” ở đây dùng hiện tại đơn.',explanation:'“If you send…, we will…” diễn tả điều kiện thực tế có thể xảy ra.'},
  {text:'The headphones I bought last week no longer work. I am sorry about that. We can send a replacement at no extra charge. If you prefer a refund, please return them with the receipt.',translation:'Tai nghe mua tuần trước bị hỏng. Xin lỗi, chúng tôi có thể gửi bộ thay thế miễn phí. Nếu muốn hoàn tiền, hãy trả hàng kèm biên lai.',prompt:'What is required for a refund?',options:['An extra fee','Returning the item with the receipt','Buying another pair'],answer:1,hint:'Nghe điều kiện sau “If you prefer a refund”.',explanation:'Hoàn tiền yêu cầu gửi trả tai nghe cùng biên lai.'},
  {text:'Service notice: Support requests received after 6 p.m. will be answered the following working day. For urgent account access problems, use the emergency number listed on your membership card.',translation:'Yêu cầu hỗ trợ sau 18h được trả lời vào ngày làm việc tiếp theo. Nếu khẩn cấp về truy cập tài khoản, gọi số trên thẻ thành viên.',prompt:'Who should use the emergency number?',options:['Someone with an urgent access problem','Anyone asking for opening hours','Everyone writing after six'],answer:0,hint:'Số khẩn cấp chỉ dành cho loại vấn đề được nêu riêng.',explanation:'Thông báo dành số khẩn cấp cho vấn đề truy cập tài khoản cần xử lý gấp.'}),
  unit('en-m-finance','en','intermediate','Chi phí và thanh toán','Đọc hóa đơn và trao đổi ngân sách.', `
invoice|hóa đơn yêu cầu thanh toán|Please pay the invoice by Friday.|Hãy thanh toán hóa đơn trước hoặc trong thứ Sáu.
budget|ngân sách|The project is within budget.|Dự án nằm trong ngân sách.
expense|khoản chi phí|Travel is our biggest expense.|Đi lại là khoản chi lớn nhất.
reimburse|hoàn trả chi phí đã chi hộ|The company will reimburse your travel costs.|Công ty sẽ hoàn lại chi phí đi lại.
outstanding|chưa thanh toán|There is an outstanding balance.|Có số dư chưa thanh toán.
due date|ngày đến hạn|The due date is 30 June.|Ngày đến hạn là 30 tháng Sáu.
`,{title:'Despite và although',rule:'Despite + danh từ/V-ing; although + mệnh đề có chủ ngữ và động từ. Cả hai diễn tả sự tương phản.',example:'Despite the cost, we approved the project.',translation:'Dù chi phí cao, chúng tôi đã duyệt dự án.',prompt:'_____ costs increased, the team stayed within budget.',options:['Despite','Although','During'],answer:1,hint:'Sau chỗ trống có chủ ngữ “costs” và động từ “increased”.',explanation:'“Although” nối với mệnh đề đầy đủ; “despite” không trực tiếp đi với mệnh đề này.'},
  {text:'Please submit your travel receipts by Friday. We reimburse train fares and hotel costs, but meals are covered by a fixed daily allowance. Payments will be made with next month’s salary.',translation:'Nộp biên lai đi công tác trước hoặc trong thứ Sáu. Hoàn tiền tàu và khách sạn; ăn uống theo phụ cấp ngày cố định. Trả cùng lương tháng tới.',prompt:'How are meals covered?',options:['By a fixed daily allowance','By unlimited reimbursement','They are never covered'],answer:0,hint:'Nghe ý tương phản sau “but meals…”.',explanation:'Ăn uống được chi trả bằng phụ cấp cố định theo ngày, không hoàn theo mọi biên lai.'},
  {text:'Invoice 083\nConsulting: $400\nTraining: $150\nTotal due: $550\nPayment due within 15 days. Please include invoice number 083 in the bank transfer reference.',translation:'Hóa đơn 083: tư vấn 400 đô, đào tạo 150 đô, tổng 550 đô. Thanh toán trong 15 ngày; ghi số hóa đơn 083 trong nội dung chuyển khoản.',prompt:'What should be included in the transfer reference?',options:['The trainer’s age','The office address','The invoice number'],answer:2,hint:'Đọc câu cuối, không nhầm tổng tiền với nội dung chuyển khoản.',explanation:'Nội dung chuyển khoản cần số hóa đơn 083 để đối chiếu.'}),
  unit('en-m-business-travel','en','intermediate','Công tác và đặt phòng','Hiểu điều kiện đặt chỗ và thông báo thay đổi.', `
reservation|việc đặt chỗ|I have a reservation under Tran.|Tôi đặt chỗ dưới tên Trần.
itinerary|lịch trình chuyến đi|Please send me the itinerary.|Hãy gửi lịch trình chuyến đi.
departure|sự khởi hành|Departure is scheduled for noon.|Dự kiến khởi hành lúc trưa.
accommodation|chỗ ở|Accommodation is included.|Chỗ ở đã được bao gồm.
cancellation|việc hủy đặt chỗ|Late cancellation may incur a fee.|Hủy muộn có thể mất phí.
complimentary|được cung cấp miễn phí|The hotel offers complimentary breakfast.|Khách sạn có bữa sáng miễn phí.
`,{title:'Mệnh đề quan hệ với who/which',rule:'Who thay cho người; which thay cho vật/sự việc trong mệnh đề quan hệ. Chọn đại từ theo đối tượng mà mệnh đề bổ nghĩa.',example:'The guest who booked online arrived early.',translation:'Vị khách đặt trực tuyến đã đến sớm.',prompt:'Passengers _____ need assistance should contact the desk.',options:['which','who','where'],answer:1,hint:'“Passengers” là người.',explanation:'Dùng “who” làm chủ ngữ mệnh đề quan hệ bổ nghĩa cho hành khách.'},
  {text:'Your booking includes breakfast and airport transport. The driver will meet you at exit three, holding a sign with your name. If your flight is delayed, please call the hotel so we can adjust the pickup time.',translation:'Đặt phòng gồm bữa sáng và đưa đón sân bay. Tài xế chờ ở cửa số ba, cầm bảng tên bạn. Nếu chuyến bay trễ, gọi khách sạn để đổi giờ đón.',prompt:'What should the guest do if the flight is delayed?',options:['Wait at exit one','Book another hotel','Call the hotel'],answer:2,hint:'Nghe mệnh đề sau “If your flight is delayed”.',explanation:'Khách cần gọi khách sạn để điều chỉnh giờ đón.'},
  {text:'Flexible room rate: Cancel without charge until 6 p.m. on the day before arrival. Later cancellations incur a one-night fee. Breakfast is included; parking costs $12 per day.',translation:'Giá phòng linh hoạt: hủy miễn phí đến 18h ngày trước khi đến. Hủy muộn mất phí một đêm. Bao gồm bữa sáng; đỗ xe 12 đô/ngày.',prompt:'Which service costs extra?',options:['Breakfast','Parking','Cancellation before the deadline'],answer:1,hint:'Phân biệt “included” với chi phí theo ngày.',explanation:'Đỗ xe tính thêm 12 đô mỗi ngày; bữa sáng đã nằm trong giá phòng.'}),
];

export const unitLessons = units.flatMap(unit => {
  const common = { language:unit.language, level:unit.level, unitId:unit.id, topic:unit.title };
  const words = unit.vocabulary.map((word,index) => {
    const meanings = [word.meaning, ...unit.vocabulary.filter(v=>v.word!==word.word).slice(0,3).map(v=>v.meaning)];
    const answer = index % meanings.length;
    const options = [...meanings.slice(meanings.length-answer), ...meanings.slice(0,meanings.length-answer)];
    return { ...common, id:`${unit.id}-word-${index+1}`, type:'vocab', goal:'both', title:`Từ trong ngữ cảnh: ${word.word}`, prompt:`“${word.word}” có nghĩa gì trong câu: ${word.example}`, options, answer, phrase:word.example, meaning:[word.pronunciation,word.translation].filter(Boolean).join(' · '), hint:`Hãy dựa vào ngữ cảnh của câu, thay vì chỉ đoán theo mặt chữ. ${word.pronunciation?`Cách đọc của từ: ${word.pronunciation}.`:''}`, explanation:`“${word.word}” nghĩa là ${word.meaning}. Cả câu có nghĩa: ${word.translation}`, skill:'Từ vựng theo ngữ cảnh' };
  });
  const question = (section,type) => ({ ...common, id:`${unit.id}-${type}`, type, goal:type==='grammar'?'exam':'both', title:`${type==='grammar'?section.title:type==='listen'?'Nghe':'Đọc'} · ${unit.title}`, prompt:section.prompt, options:section.options, answer:section.answer, hint:section.hint, explanation:section.explanation, phrase:type==='grammar'?section.example:section.text, meaning:section.translation, skill:type==='grammar'?'Ngữ pháp trong ngữ cảnh':type==='listen'?'Nghe hiểu ý chính':'Đọc hiểu', ...(type==='listen'?{audio:section.text,translation:section.translation}:type==='reading'?{passage:section.text,translation:section.translation}:{}) });
  return [...words, question(unit.grammar,'grammar'),question(unit.listening,'listen'),question(unit.reading,'reading')];
});
