"""Package original faces, reference faces and QA evidence into offline HTML."""
from pathlib import Path
import base64
import json
import html
import unicodedata as ud
import hashlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from build import ROOT, vietnamese

REPO=ROOT.parents[1]


def data(path):return base64.b64encode(path.read_bytes()).decode()


def main():
    faces=[]
    for style,weight in [('Regular',400),('SemiBold',600)]:
        faces.append(f"@font-face{{font-family:FaedraOriginal;src:url(data:font/woff2;base64,{data(ROOT/'fonts'/f'FaedraSansOriginal-{style}.woff2')}) format('woff2');font-weight:{weight};font-display:swap}}")
        reference_path=ROOT/'references'/f'BeVietnamPro-{style}.ttf'
        if not reference_path.exists():reference_path=REPO/'apps/aucora/assets/fonts'/f'BeVietnamPro-{style}.ttf'
        reference=TTFont(reference_path);reference.flavor='woff2'
        import io
        buffer=io.BytesIO();reference.save(buffer)
        faces.append(f"@font-face{{font-family:BeVietnam;src:url(data:font/woff2;base64,{base64.b64encode(buffer.getvalue()).decode()}) format('woff2');font-weight:{weight};font-display:swap}}")
    faces.append(f"@font-face{{font-family:FaedraVariable;src:url(data:font/woff2;base64,{data(ROOT/'fonts'/'FaedraSansOriginal[wght].woff2')}) format('woff2');font-weight:300 800;font-display:swap}}")
    tt=TTFont(ROOT/'fonts'/'FaedraSansOriginal-Regular.ttf');cmap=tt.getBestCmap();gs=tt.getGlyphSet()
    outline_data={}
    for char in 'HaegioOĐđắễựỮ0128':
        pen=SVGPathPen(gs);gs[cmap[ord(char)]].draw(pen)
        outline_data[char]={'path':pen.getCommands(),'advance':tt['hmtx'][cmap[ord(char)]][0]}
    coverage=''.join(f'<div class="glyph" title="U+{code:04X} {html.escape(ud.name(chr(code),""))}"><span>{html.escape(("a" if ud.combining(chr(code)) else "")+chr(code))}</span><small>{code:04X}</small></div>' for code in sorted(cmap) if code not in [32,160])
    sizes=''.join(f'<div class="size-row"><small>{size}px</small><div><p class="original" style="font-size:{size}px;font-weight:400">Giao dịch · Ngân sách · Quản lý công việc</p><p class="original" style="font-size:{size}px;font-weight:600">Tiếng Việt · Sổ tay của tôi · 1.234.567 ₫</p></div></div>' for size in [11,12,13,14,16,20,24,32])
    report=json.loads((ROOT/'reports'/'validation.json').read_text())
    for style in ['Regular','SemiBold']:
        assert hashlib.sha256((ROOT/'fonts'/f'FaedraSansOriginal-{style}.ttf').read_bytes()).hexdigest()==report['static'][style]['sha256'],'Validation report is stale; rerun validate.py'
    template=(Path(__file__).with_name('specimen.html')).read_text()
    source=template.replace('/* EMBEDDED_FACES */','\n'.join(faces)).replace('<!-- COVERAGE -->',coverage).replace('<!-- SIZE_ROWS -->',sizes).replace('/* OUTLINE_DATA */',json.dumps(outline_data,ensure_ascii=False)).replace('/* VALIDATION_DATA */',json.dumps(report,ensure_ascii=False)).replace('<!-- VIETNAMESE -->',html.escape(' '.join(vietnamese())))
    source=source.replace('<!-- COVERAGE_COUNTS -->',f'{report["static"]["Regular"]["encoded"]} mã Unicode, {report["static"]["Regular"]["glyphs"]} glyph')
    assert 'https://' not in source and '<script src=' not in source
    license_path=ROOT/'references'/'BeVietnamPro-OFL.txt'
    if not license_path.exists():license_path=REPO/'apps/home/public/assets/BeVietnamPro-OFL.txt'
    license_text=license_path.read_text()
    source+='\n<!-- Be Vietnam Pro reference font license (unchanged):\n'+license_text.replace('--','—')+'\n-->\n'
    target=ROOT/'specimen'/'index.html';target.write_text(source)
    print(target, target.stat().st_size,'bytes; 5 embedded font faces')


if __name__=='__main__':main()
