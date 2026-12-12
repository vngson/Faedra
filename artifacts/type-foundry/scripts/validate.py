"""Fail on structural regressions; never equate raster checks to readability approval."""
from pathlib import Path
import json
import math
import hashlib
import unicodedata as ud
import string
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from PIL import Image, ImageDraw, ImageFont
import uharfbuzz as hb
import fontforge
from build import vietnamese, name, ROOT, WEIGHTS


def shape(data,text,features=None):
    font=hb.Font(hb.Face(data));buffer=hb.Buffer();buffer.add_str(text);buffer.guess_segment_properties();buffer.language='vi'
    hb.shape(font,buffer,features or {})
    assert all(i.codepoint for i in buffer.glyph_infos),f'Missing glyph: {text!r}'
    return [(i.codepoint,p.x_advance,p.y_advance,p.x_offset,p.y_offset) for i,p in zip(buffer.glyph_infos,buffer.glyph_positions)]


def bounds(font,glyph):
    gs=font.getGlyphSet();pen=BoundsPen(gs);gs[glyph].draw(pen);return pen.bounds


def inspect_font(font):
    cmap=font.getBestCmap()
    needed=set(map(ord,string.ascii_letters+string.digits+string.punctuation+' '+''.join(vietnamese())+'₫€£¥¢'+'\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323'))
    assert not needed-set(cmap),sorted(needed-set(cmap))
    assert font['head'].unitsPerEm==1000
    os2=font['OS/2'];assert (os2.sCapHeight,os2.sxHeight,os2.sTypoAscender,os2.sTypoDescender)==(720,550,950,-250)
    assert (font['hhea'].ascent,font['hhea'].descent)==(950,-250)
    gs=font.getGlyphSet(); spacing=[]
    for char in string.ascii_letters+string.digits:
        b=bounds(font,cmap[ord(char)]);width=font['hmtx'][cmap[ord(char)]][0]
        assert b is not None and width>0
        assert b[0]>=-3 and width-b[2]>=-3,(char,b,width)
        spacing.append(min(b[0],width-b[2]))
    for glyph in font.getGlyphOrder():
        b=bounds(font,glyph)
        if b: assert b[1]>=-250 and b[3]<=950,(glyph,b)
    for c in '\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323':assert font['hmtx'][cmap[ord(c)]][0]==0
    assert 'GPOS' in font and 'GSUB' in font
    return {'encoded':len(cmap),'glyphs':len(font.getGlyphOrder()),'min_latin_sidebearing':round(min(spacing),2)}


def main():
    (ROOT/'reports'/'validation.json').unlink(missing_ok=True)
    report={'production_ready':False,'visual_review':'pending user and professional review','fontforge_version':fontforge.version(),'static':{},'interpolation':{},'warnings':[]}
    masters=[TTFont(ROOT/'fonts/masters'/f'FaedraSans-{style}.ttf') for style,_ in WEIGHTS.values()]
    ref=masters[1]
    for font in masters:
        assert font.getGlyphOrder()==ref.getGlyphOrder()
        for n in ref.getGlyphOrder():
            a,b=ref['glyf'][n],font['glyf'][n]
            assert a.numberOfContours==b.numberOfContours,n
            if a.isComposite():
                assert [(c.glyphName,c.transform if hasattr(c,'transform') else None) for c in a.components]==[(c.glyphName,c.transform if hasattr(c,'transform') else None) for c in b.components],n
            elif a.numberOfContours>0:
                assert list(a.endPtsOfContours)==list(b.endPtsOfContours),n
                assert list(a.flags)==list(b.flags),n
    report['interpolation']['compatible_masters']=[300,400,600,800]
    for style in ['Regular','SemiBold']:
        path=ROOT/'fonts'/f'FaedraSansOriginal-{style}.ttf';data=path.read_bytes();tt=TTFont(path)
        summary=inspect_font(tt)
        glyph=tt['glyf']['H'];crossings=[];start=0
        for end in glyph.endPtsOfContours:
            pts=list(glyph.coordinates[start:end+1]);start=end+1
            for a,b in zip(pts,pts[1:]+pts[:1]):
                if min(a[1],b[1])<=100<max(a[1],b[1]):
                    crossings.append(a[0]+(100-a[1])*(b[0]-a[0])/(b[1]-a[1]))
        crossings.sort();stems=[crossings[i+1]-crossings[i] for i in range(0,len(crossings),2)]
        target_stem=76 if style=='Regular' else 104
        assert len(stems)==2 and all(abs(t-target_stem)<=1 for t in stems),stems
        summary['measured_H_stems']=stems
        for c in vietnamese():assert shape(data,c)==shape(data,ud.normalize('NFD',c)),c
        nums=shape(data,'0123456789',{'tnum':True,'kern':False})
        assert len({g[1] for g in nums})==1
        assert sum(g[1] for g in shape(data,'AV',{'kern':True}))<sum(g[1] for g in shape(data,'AV',{'kern':False}))
        # Unencoded stacks force GPOS attachment rather than Unicode recomposition.
        marked=shape(data,'x\u0301 x\u0302\u0301 x\u031b x\u0323')
        assert any(g[3] or g[4] for g in marked)
        stack=shape(data,'x\u0302\u0301')
        assert len(stack)==3 and stack[1][4]>=550 and stack[2][4]>=stack[1][4]+90,stack
        below=shape(data,'x\u0323')
        assert len(below)==2 and below[1][4]<0,below
        ff=fontforge.open(str(path));mask=ff.validate(1)
        issues={g.glyphname:hex(g.validation_state & ~1) for g in ff.glyphs() if g.validation_state & ~1}
        summary.update({'nfc_nfd_pairs':146,'tabular_advance':nums[0][1],'fontforge_mask':hex(mask),'fontforge_issues':issues,'sha256':hashlib.sha256(data).hexdigest()})
        ff.save(str(ROOT/'sources'/f'FaedraSans-{style}.sfd'));ff.close()
        report['static'][style]=summary
        # The full FontForge mask is retained, even if only a non-fatal warning occurs.
        if mask: report['warnings'].append(f'{style}: FontForge returned {hex(mask)}; inspect static report.')
        assert not mask & (0x2|0x4|0x8|0x10|0x40|0x400|0x800|0x1000|0x2000|0x4000|0x8000|0x10000|0x40000|0x200000|0x400000),issues
        TTFont(ROOT/'fonts'/f'FaedraSansOriginal-{style}.woff2')
    vf=TTFont(ROOT/'fonts'/'FaedraSansOriginal[wght].ttf')
    axis=vf['fvar'].axes[0];assert (axis.minValue,axis.defaultValue,axis.maxValue)==(300,400,800)
    for w in range(300,801,25):
        instance=instantiateVariableFont(vf,{'wght':w},inplace=False)
        inspect_font(instance)
        target=ROOT/'reports'/f'.instance-{w}.ttf';instance.save(target)
        ff=fontforge.open(str(target));mask=ff.validate(1);ff.close();target.unlink()
        assert not mask & (0x2|0x4|0x8),f'Interpolated contours at {w}: {hex(mask)}'
    report['interpolation']['sampled_weights']=list(range(300,801,25))
    report['automated_status']='passed'
    (ROOT/'reports'/'validation.json').write_text(json.dumps(report,indent=2)+'\n')
    raster_sheet()
    print(json.dumps(report,indent=2))


def raster_sheet():
    sizes=[11,12,13,14,16,20,24,32]
    image=Image.new('RGB',(1480,1180),'#fffdf9');draw=ImageDraw.Draw(image)
    ui=ImageFont.truetype(str(ROOT/'fonts/FaedraSansOriginal-Regular.ttf'),18)
    draw.text((32,20),'Faedra Sans Original · 400 / 600 · Vietnamese raster proof',font=ui,fill='#a32c24')
    y=65
    for size in sizes:
        draw.text((30,y),f'{size}px',font=ui,fill='#665248')
        for col,style in enumerate(['Regular','SemiBold']):
            font=ImageFont.truetype(str(ROOT/'fonts'/f'FaedraSansOriginal-{style}.ttf'),size)
            draw.text((125+col*675,y),'Quản lý công việc · Ngân sách · Sổ tay của tôi',font=font,fill='#402b25')
            draw.text((125+col*675,y+size*1.6),'Ắ Ằ Ẳ Ẵ Ặ Ấ Ầ Ẩ Ẫ Ậ Ự Ễ · 1.234.567 ₫',font=font,fill='#402b25')
        y+=max(86,size*4)
    font=ImageFont.truetype(str(ROOT/'fonts/FaedraSansOriginal-Regular.ttf'),22)
    for line in ['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','Il1 O0 ag rn m · AVATAR · TÀI CHÍNH · Tiếng Việt',
                 'Buổi sáng ở Đà Lạt, Huyền mở sổ tay và ghi kế hoạch cho gia đình.']:
        draw.text((32,y),line,font=font,fill='#402b25');y+=42
    image.crop((0,0,1480,min(1180,y+20))).save(ROOT/'reports'/'raster-proof.png')


if __name__=='__main__':main()
