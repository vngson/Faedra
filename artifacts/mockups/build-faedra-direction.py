"""Offline mockup from the user's two supplied type-direction images."""
from pathlib import Path
import base64
import re

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
faces=[]
original=ROOT/'artifacts/type-foundry/fonts/FaedraSansOriginal[wght].woff2'
faces.append("@font-face{font-family:FaedraUI;src:url(data:font/woff2;base64,"+base64.b64encode(original.read_bytes()).decode()+") format('woff2');font-weight:300 800;font-display:swap}")
for style,weight in [('Regular',400),('Medium',500),('SemiBold',600),('Bold',700)]:
    reference=ROOT/'artifacts/fonts/faedra-sans'/f'BeVietnamPro-{style}.woff2'
    faces.append("@font-face{font-family:BeVietnam;src:url(data:font/woff2;base64,"+base64.b64encode(reference.read_bytes()).decode()+f") format('woff2');font-weight:{weight};font-display:swap}}")
source=(HERE/'faedra-type-direction.template.html').read_text().replace('/* FONTS */','\n'.join(faces))
license_text=(ROOT/'apps/home/public/assets/BeVietnamPro-OFL.txt').read_text()
source+='\n<!-- Unmodified Be Vietnam Pro comparison font license:\n'+license_text.replace('--','—')+'\n-->\n'
assert all(u.startswith('data:') for u in re.findall(r'url\([\"\']?([^\)\"\']+)',source))
assert not re.search(r'\b(fetch|XMLHttpRequest|WebSocket)\s*\(|<script[^>]+src=|@import|<iframe',source)
assert source.count('data:font/woff2;base64,')==5
out=HERE/'faedra-type-direction.html';out.write_text(source)
print(out, out.stat().st_size,'bytes; standalone, 5 embedded faces')
