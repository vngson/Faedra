"""Embed the prototype into a copy of the existing offline topbar mockup."""
from pathlib import Path
import base64
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[3]
FONT_DIR = Path(__file__).resolve().parent
source = (ROOT / 'artifacts/mockups/faedra-child-app-topbars.html').read_text()
source = re.sub(r'@font-face\s*\{[^}]*\}', '', source)
faces = []
for family, prefix in [('Faedra Sans', 'FaedraSans'), ('Faedra Sans V1', 'FaedraSansV1'), ('Be Vietnam Pro', 'BeVietnamPro')]:
    for style, weight in [('Regular', 400), ('Medium', 500), ('SemiBold', 600), ('Bold', 700)]:
        data = base64.b64encode((FONT_DIR / f'{prefix}-{style}.woff2').read_bytes()).decode()
        faces.append(f"@font-face{{font-family:'{family}';src:url('data:font/woff2;base64,{data}') format('woff2');font-style:normal;font-weight:{weight};font-display:swap}}")
css = '''
:root{--mock-ui-font:'Faedra Sans',sans-serif}
.device,.device .workspace-top,.device .tab,.device .tool,.device .mobile-switch{font-family:var(--mock-ui-font);font-synthesis:none}
.device .count,.font-numbers{font-variant-numeric:tabular-nums}
html[data-typography=comfortable] .device .tab{font-size:14px;font-weight:500}
html[data-typography=comfortable] .device{--tab-rest:#665248}
html[data-typography=comfortable] .device.dark{--tab-rest:#dcc8b9}
html[data-typography=comfortable] .device .tab:not([aria-current=page]):not(.project-active):not(:hover):not(.demo-hover){color:var(--tab-rest)}
html[data-typography=comfortable] .device .tab[aria-current=page],
html[data-typography=comfortable] .device .tab.project-active{font-weight:700}
html[data-typography=comfortable] .device .workspace-name{font-size:22px;font-weight:700}
html[data-typography=comfortable] .device .workspace-crumb,
html[data-typography=comfortable] .device .workspace-description{font-size:12px;font-weight:500}
html[data-typography=comfortable] .device.mobile .tab{font-size:13px}
html[data-typography=comfortable] .device.mobile .workspace-name{font-size:20px}
.font-specimen{margin-top:28px}
.font-specimen .font-title{font:600 42px/1.3 'Faedra Sans';letter-spacing:-1px;color:#81231e;margin-bottom:8px}
.font-pairs{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0}
.font-pair{padding:18px;border:1px solid #e5d9cb;border-radius:10px;min-width:0}
.font-pair p{font-size:21px;line-height:1.7;font-weight:600;margin-top:10px;overflow-wrap:anywhere}
.font-pair small{color:#75685e}
.font-weights{display:grid;gap:16px;margin:20px 0}
.font-weight-row{display:grid;grid-template-columns:100px minmax(0,1fr);gap:12px;align-items:baseline;border-bottom:1px solid #e5d9cb;padding-bottom:12px}
.font-weight-row p{font-family:'Faedra Sans';font-size:22px;line-height:1.6}
.font-weight-row small{color:#75685e}
.font-vietnamese{font:500 19px/1.9 'Faedra Sans';color:#352b27;margin:12px 0}
.font-characters{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:5px;margin-top:14px}
.font-characters span{display:grid;place-items:center;min-height:42px;border:1px solid #e5d9cb;border-radius:5px;font:500 20px/1.7 'Faedra Sans';background:#fffdf9}
.font-test-note{padding:12px 16px;border:1px solid #d8c6aa;background:#faf3e7;border-radius:8px;color:#6c5535;font-size:12px;line-height:1.8}
#fontLoadStatus{font-size:11px;color:#72552b;margin-top:10px}
@media(max-width:600px){.font-pairs{grid-template-columns:1fr}.font-weight-row{grid-template-columns:1fr;gap:4px}.font-weight-row p{font-size:19px}.font-specimen .font-title{font-size:34px}}
'''
source = source.replace('<html lang="vi">', '<html lang="vi" data-typography="comfortable">')
source = source.replace('<style>', '<style>\n'+'\n'.join(faces)+'\n', 1)
source = source.replace('</style>', css+'\n</style>', 1)
source = source.replace('<title>Faedra · Topbar 3 app con · Bộ hiện trạng</title>', '<title>Faedra Sans · Font thử nghiệm trên topbar</title>')
source = source.replace('<h1>Topbar · Ba ứng dụng Faedra</h1>', '<h1>Faedra Sans · Bản thử trên topbar</h1>')
source = source.replace('Bộ hiện trạng để bàn giao thiết kế lại: cùng khung Faedra, khác điều hướng và công cụ của từng ứng dụng. Toàn bộ hình ảnh, font, CSS và tương tác nằm trong một file HTML.', 'Font phái sinh thử nghiệm từ Be Vietnam Pro: a hai tầng, tỷ lệ tự nhiên hơn, bốn độ đậm thật và đầy đủ chữ tiếng Việt. Chuyển font và cỡ chữ để so sánh ngay trên topbar của ba app. Toàn bộ font và hình ảnh đã nhúng, dùng offline.')
source = source.replace('Bản tham chiếu · 10/12/2026 · Offline', 'Faedra Sans 0.200 · Prototype · Offline')
font_controls = '''<label>Font giao diện<select id="fontSelect" class="lab-select"><option value="faedra">Faedra Sans v2 · bản mới</option><option value="v1">Faedra Sans v1 · bản trước</option><option value="be">Be Vietnam Pro · đối chiếu</option><option value="current">Hiện tại · Segoe UI / Arial</option></select></label><label>Cỡ và độ đậm<select id="typeSelect" class="lab-select"><option value="comfortable">Đề xuất · tab 14px · 500 / 700</option><option value="original">Hiện tại · tab 13px / 500</option></select></label>'''
source = source.replace('<label>Trạng thái<select', font_controls+'<label>Trạng thái<select', 1)
source = source.replace('Đây là bản mô tả hiện trạng để thiết kế lại, chưa áp dụng một thiết kế mới.', 'Đây là bản thử font Faedra Sans trên khung mockup hiện có; chọn font và cỡ chữ ở đầu trang để đối chiếu. Chưa đổi font trong ứng dụng đang chạy.')
source = source.replace('Font topbar hiện tại là Segoe UI; file có nhúng Be Vietnam Pro làm fallback đủ dấu tiếng Việt trên máy không có Segoe UI. Chênh lệch nhỏ về độ rộng chữ có thể xảy ra giữa hệ điều hành.', 'Bản thử nhúng Faedra Sans v2, v1 và Be Vietnam Pro, mỗi bộ 400/500/600/700. Chế độ Segoe UI / Arial dùng font hệ thống nên khác nhau giữa hệ điều hành. Giữ nguyên preset cỡ/weight khi muốn chỉ so sánh hình dáng font.')
source = source.replace('Đối chiếu thứ tự công cụ, nhãn tab và cách chia hai hàng. Các strip dưới đây không gồm sidebar.', 'Cả ba strip dùng font và preset chữ đang chọn ở đầu trang; có thể đổi font tức thời để đối chiếu. Không gồm sidebar.')
chars = sorted(set('Đđ'+''.join(unicodedata.normalize('NFC', c+t) for c in 'aăâeêioôơuưyAĂÂEÊIOÔƠUƯY' for t in ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323'])))
assert len(chars) == 146
characters = ''.join(f'<span title="U+{ord(c):04X}">{c}</span>' for c in chars)
weights = ''.join(f'<div class="font-weight-row"><small>{label} · {weight}</small><p style="font-weight:{weight}">Giao dịch · Ngân sách · Sổ tay của tôi · <span class="font-numbers">1.234.567 ₫</span></p></div>' for label,weight in [('Regular',400),('Medium',500),('SemiBold',600),('Bold',700)])
specimen = '''<section class="panel font-specimen" id="fontSpecimen"><div class="font-title">Faedra Sans</div><p>Bản v2 dùng chữ “a” hai tầng, giữ chiều cao tự nhiên và giảm độ bó ngang. Tab chưa chọn giữ weight 500, tab đang chọn 700. Bộ này dùng nét từ Be Vietnam Pro đã được hiệu chỉnh, không được mô tả là typeface vẽ mới hoàn toàn.</p><div class="font-test-note">Bốn weight thật: 400 / 500 / 600 / 700 · Dáng ngang 99%, dọc 100% so với nguồn · Giữ 459 mã ký tự nguồn · Thêm số tabular · 146 cặp tiếng Việt NFC/NFD được kiểm tra ở cả bốn weight.</div><p id="fontLoadStatus" role="status">Đang nạp font nhúng…</p><div class="font-pairs"><div class="font-pair"><small>Faedra Sans v1 · 600 · bản trước</small><p style="font-family:'Faedra Sans V1'">Faedra · Quản lý công việc<br>Đăng nhập · Ngân sách · Sổ tay<br><span class="font-numbers">0123456789 · 1.234.567 ₫</span></p></div><div class="font-pair"><small>Faedra Sans v2 · 600 · bản mới</small><p style="font-family:'Faedra Sans'">Faedra · Quản lý công việc<br>Đăng nhập · Ngân sách · Sổ tay<br><span class="font-numbers">0123456789 · 1.234.567 ₫</span></p></div></div><div class="font-weights">'''+weights+'''</div><h3>Chữ có dấu và dấu tổ hợp</h3><p class="font-vietnamese">Buổi sáng ở Đà Lạt, Huyền mở sổ tay, ghi kế hoạch và chuẩn bị chuyến đi.<br>Ă Â Đ Ê Ô Ơ Ư · Ắ Ằ Ẳ Ẵ Ặ · Ấ Ầ Ẩ Ẫ Ậ · Ế Ề Ể Ễ Ệ · Ớ Ờ Ở Ỡ Ợ · Ứ Ừ Ử Ữ Ự</p><p class="font-vietnamese">Dấu tổ hợp NFD: '''+unicodedata.normalize('NFD','Nguyễn · Trường · Đặng · Ở giữa những buổi chiều.')+'''</p><p style="font-size:12px;color:#75685e">146 ký tự nguyên âm/biến thể dấu và Đ/đ; các phụ âm Latin, dấu câu và ký hiệu ₫ cũng có trong font. Đây là kiểm tra độ phủ và shaping tự động, chưa thay thế một vòng chỉnh kerning và chất lượng hiển thị chuyên nghiệp.</p><div class="font-characters">'''+characters+'''</div></section>'''
source = source.replace('<section class="panel" id="catalogPanel">', specimen+'\n<section class="panel" id="catalogPanel">', 1)
js = '''
const fontFamilies={faedra:"'Faedra Sans',sans-serif",v1:"'Faedra Sans V1',sans-serif",be:"'Be Vietnam Pro',sans-serif",current:"'Segoe UI',Arial,sans-serif"};
document.getElementById('fontSelect').addEventListener('change',event=>document.documentElement.style.setProperty('--mock-ui-font',fontFamilies[event.target.value]));
document.getElementById('typeSelect').addEventListener('change',event=>document.documentElement.dataset.typography=event.target.value);
const faceLoads=['Faedra Sans','Faedra Sans V1','Be Vietnam Pro'].flatMap(family=>[400,500,600,700].map(weight=>document.fonts.load(`${weight} 16px "${family}"`,'Nguyễn Đặng ễ Ự ₫')));
Promise.all(faceLoads).then(faces=>{const count=faces.filter(list=>list.length>0).length;document.getElementById('fontLoadStatus').textContent=count===12?'Đã nạp đủ 12 face nhúng: Faedra Sans v2, v1 và Be Vietnam Pro.':`Chỉ nạp được ${count}/12 face; cần kiểm tra font thay thế.`;}).catch(()=>{document.getElementById('fontLoadStatus').textContent='Trình duyệt không nạp được font nhúng; chưa thể đánh giá đúng hình dáng font.';});
'''
source = source.replace('</script>', js+'\n</script>', 1)
source = source.replace('<a href="#comparisonPanel">So sánh 3 app</a>', '<a href="#comparisonPanel">So sánh 3 app</a><a href="#fontSpecimen">Mẫu chữ & tiếng Việt</a>')
source = source.replace('<button id="reset">Đặt lại</button>', '<button id="reset">Đặt lại trạng thái</button>')
# Font and typography controls deliberately survive state reset so A/B comparisons stay stable.
assert not re.search(r'\b(?:fetch|XMLHttpRequest|WebSocket)\s*\(', source)
assert all(url.startswith('data:') for url in re.findall(r'url\([\"\']?([^\)\"\']+)', source))
output = ROOT / 'artifacts/mockups/faedra-sans-topbars.html'
output.write_text(source)
print(output, output.stat().st_size, 'bytes')
