"""Build original UFO masters, DesignSpace, variable TTF and static milestones."""
from pathlib import Path
from copy import deepcopy
from math import hypot, log
import json
import string
import unicodedata as ud
import ufoLib2
import pathops
from fontTools.pens.transformPen import TransformPen
from ufoLib2.objects import Anchor, Component
from fontTools import agl, varLib
from fontTools.designspaceLib import DesignSpaceDocument, AxisDescriptor, SourceDescriptor, InstanceDescriptor
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.otlLib.builder import buildStatTable
from fontTools.misc.roundTools import otRound
from ufo2ft import compileInterpolatableTTFs
from outlines import Drawing, latin, number, mark, punctuation, area, sample

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = {300:('Light',62),400:('Regular',76),600:('SemiBold',104),800:('ExtraBold',132)}
MARK_NAMES = {'\u0300':'gravecomb','\u0301':'acutecomb','\u0302':'circumflexcomb','\u0303':'tildecomb','\u0306':'brevecomb','\u0309':'hookabovecomb','\u031b':'horncomb','\u0323':'dotbelowcomb'}
PUNCT = ''.join(c for c in string.punctuation) + '–—−‘’“”…·×÷‰€£¥¢₫'


def name(c):
    return MARK_NAMES.get(c) or agl.UV2AGL.get(ord(c)) or f'uni{ord(c):04X}'


def vietnamese():
    return sorted(set('Đđ'+''.join(ud.normalize('NFC',v+t) for v in 'aăâeêioôơuưyAĂÂEÊIOÔƠUƯY' for t in ['', '\u0300','\u0301','\u0309','\u0303','\u0323'])))


def decomposable():
    chars = set(vietnamese())
    for code in range(0xC0,0x180):
        c = chr(code)
        parts = ud.normalize('NFD',c)
        if len(parts)>1 and parts[0] in string.ascii_letters and all(m in MARK_NAMES for m in parts[1:]):
            chars.add(c)
    return sorted(c for c in chars if len(ud.normalize('NFD',c))>1)


def raw_drawings(stem):
    drawings = {c:latin(c,stem) for c in string.ascii_letters}
    drawings.update({c:number(c,stem) for c in string.digits})
    drawings.update({c:punctuation(c,stem) for c in set(PUNCT)})
    drawings.update({c:mark(c,stem) for c in MARK_NAMES})
    drawings['ı']=latin('i',stem,dotted=False)
    drawings['ȷ']=latin('j',stem,dotted=False)
    for c,base in [('Ơ','O'),('ơ','o'),('Ư','U'),('ư','u')]:
        d=latin(base,stem)
        horn=pathops.Path()
        mark('\u031b',stem).path.draw(TransformPen(horn.getPen(),(1,0,0,1,d.width-58,(720 if base.isupper() else 550)-80)))
        d.add(horn)
        drawings[c]=d
    for c in 'Đđ':
        d = latin('D' if c=='Đ' else 'd',stem)
        d.stroke('M-.02,.5 L.48,.5' if c=='Đ' else 'M.38,.98 L1.05,.98',factor=.68)
        drawings[c] = d
    d = Drawing(610,720,stem)
    d.stroke('M0,0 L0,1 L1,1 L1,0 Z')
    d.stroke('M0,0 L1,1')
    drawings['.notdef'] = d
    return drawings


def harmonize(all_drawings):
    reference = all_drawings[400]
    output = {w:{} for w in WEIGHTS}
    for c, drawing in reference.items():
        reference_contours = drawing.contours()
        for w in WEIGHTS:
            contours = all_drawings[w][c].contours()
            assert len(contours)==len(reference_contours), f'Contour topology changed: {c!r} {w}: {len(contours)} vs {len(reference_contours)}'
            result = []
            remaining = list(contours)
            for ref in reference_contours:
                cx,cy = (sum(p[j] for p in ref)/len(ref) for j in (0,1))
                def cost(candidate):
                    if area(ref)*area(candidate)<=0:return float('inf')
                    x,y=(sum(p[j] for p in candidate)/len(candidate) for j in (0,1))
                    return hypot(x-cx,y-cy)/500 + abs(log(abs(area(candidate)/area(ref))))*.12
                contour=min(remaining,key=cost)
                remaining.remove(contour)
                assert area(ref)*area(contour)>0, f'Contour winding changed: {c!r} {w}'
                ref_sample = sample(ref)
                # Normalized reference landmark avoids selecting a different edge at heavy weights.
                xs,ys = zip(*ref); xx,yy = zip(*contour)
                ax = min(xx)+(ref_sample[0][0]-min(xs))/(max(xs)-min(xs))*(max(xx)-min(xx))
                ay = min(yy)+(ref_sample[0][1]-min(ys))/(max(ys)-min(ys))*(max(yy)-min(yy))
                length=sum(hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(ref,ref[1:]+ref[:1]))
                count=min(192,max(24,int(length/3)//8*8))
                result.append(sample(contour,(ax,ay),count))
            output[w][c] = result
    # Prune the same near-coincident points everywhere. Test the continuous
    # linear edge trajectory, so integer rounding cannot create zero edges.
    weights=list(WEIGHTS)
    for c in reference:
        for contour_index in range(len(output[400][c])):
            keep=list(range(len(output[400][c][contour_index])))
            changed=True
            while changed:
                changed=False
                for j,index in enumerate(keep):
                    previous=keep[j-1]
                    for wa,wb in zip(weights,weights[1:]):
                        pa,pb=output[wa][c][contour_index],output[wb][c][contour_index]
                        a=[otRound(pa[index][k])-otRound(pa[previous][k]) for k in (0,1)]
                        b=[otRound(pb[index][k])-otRound(pb[previous][k]) for k in (0,1)]
                        delta=[b[k]-a[k] for k in (0,1)];denom=sum(v*v for v in delta)
                        t=max(0,min(1,-sum(a[k]*delta[k] for k in (0,1))/denom)) if denom else 0
                        if hypot(*(a[k]+delta[k]*t for k in (0,1)))<2:
                            keep.pop(j);changed=True;break
                    if changed:break
            assert len(keep)>=12,(c,contour_index,len(keep))
            for w in weights:output[w][c][contour_index]=[output[w][c][contour_index][i] for i in keep]
    return output


def add_anchors(glyph, c, height):
    glyph.anchors = [Anchor(glyph.width/2,height+28,name='top'),
                     Anchor(glyph.width*(.82 if c=='y' else .5),-34,name='bottom'),
                     Anchor(glyph.width-58,height-80,name='horn')]


def make_ufo(weight, drawings, contours):
    style,stem = WEIGHTS[weight]
    font = ufoLib2.Font()
    info = font.info
    for key,value in dict(familyName='Faedra Sans',styleName=style,unitsPerEm=1000,
                          ascender=950,descender=-250,capHeight=720,xHeight=550,
                          versionMajor=0,versionMinor=300,openTypeOS2WeightClass=weight,
                          openTypeOS2WidthClass=5,openTypeHheaAscender=950,openTypeHheaDescender=-250,
                          openTypeHheaLineGap=0,openTypeOS2TypoAscender=950,openTypeOS2TypoDescender=-250,
                          openTypeOS2TypoLineGap=0,openTypeOS2WinAscent=950,openTypeOS2WinDescent=250,
                          openTypeOS2Selection=[7],postscriptUnderlinePosition=-130,
                          postscriptUnderlineThickness=55,postscriptFontName='FaedraSansOriginal-'+style,
                          copyright='Copyright 2026 Faedra. Original programmatic prototype.',
                          openTypeNameDescription='Original Faedra skeletons; no third-party glyph outlines. Research prototype, visual review pending.',
                          openTypeNameUniqueID='FaedraOriginal-0.300-'+style).items():
        setattr(info,key,value)
    for c,d in drawings.items():
        g = font.newGlyph('.notdef' if c=='.notdef' else name(c))
        if c!='.notdef': g.unicodes = [ord(c)]
        g.width = d.width
        pen = g.getPen()
        for contour in contours[c]:
            contour=list(reversed(contour))  # UFO exterior CCW; compiler emits TrueType CW.
            pen.moveTo(contour[0])
            for point in contour[1:]: pen.lineTo(point)
            pen.closePath()
        if c in MARK_NAMES:
            if c=='\u031b': g.anchors = [Anchor(0,0,name='_horn')]
            elif c=='\u0323': g.anchors = [Anchor(0,0,name='_bottom'), Anchor(0,-86,name='bottom')]
            else: g.anchors = [Anchor(0,0,name='_top'),Anchor(0,106,name='top')]
            g.lib['public.openTypeCategory'] = 'mark'
        elif c in string.ascii_letters+'ĐđƠơƯưıȷ':
            add_anchors(g,c,720 if c.isupper() or c in 'bdfhklt' else 550)
    # A narrower proportional 1 is the only alternate; default figures are tabular.
    for digit in string.digits:
        g = font[name(digit)].copy(name(digit)+'.pnum')
        g.unicodes = []
        if digit=='1':
            pen = g.getPen()  # Shift existing points, keeping topology identical.
            for contour in g.contours:
                for point in contour.points: point.x -= 45
            g.width = 500
        font.addGlyph(g)
    for c in [' ','\u00a0']:
        g = font.newGlyph(name(c)); g.unicodes=[ord(c)];g.width=260
    for c in decomposable():
        parts = ud.normalize('NFD',c)
        if name(c) in font:continue
        base_char=parts[0]
        if '\u031b' in parts:
            base_char=ud.normalize('NFC',base_char+'\u031b');parts=parts.replace('\u031b','')
        if base_char in 'ij':base_char={'i':'ı','j':'ȷ'}[base_char]
        base = font[name(base_char)]
        g = font.newGlyph(name(c));g.unicodes=[ord(c)];g.width=base.width
        g.components.append(Component(base.name))
        height = 720 if parts[0].isupper() or parts[0] in 'bdfhklt' else 550
        top = height+28
        for accent in parts[1:]:
            if accent=='\u031b': x,y=base.width-58,height-80
            elif accent=='\u0323': x,y=next((a.x,a.y) for a in base.anchors if a.name=='bottom')
            else: x,y=base.width/2,top;top+=106
            g.components.append(Component(name(accent),(1,0,0,1,x,y)))
        add_anchors(g,c,height)
        for anchor in g.anchors:
            if anchor.name=='top': anchor.y=top
    # Inherit kerning classes through every accented form of the same base letter.
    kern_pairs = {('A','V'):-45,('A','W'):-32,('A','Y'):-42,('A','T'):-35,
                  ('V','A'):-45,('W','A'):-32,('Y','A'):-42,('T','A'):-35,
                  ('T','a'):-42,('T','o'):-42,('T','e'):-35,('T','u'):-26,
                  ('V','a'):-32,('V','o'):-30,('W','o'):-22,('Y','a'):-44,('Y','o'):-42,
                  ('F','a'):-24,('P','A'):-30,('L','T'):-30,('L','V'):-30,('L','Y'):-36,
                  ('r','a'):-12,('r','o'):-12,('v','a'):-16,('w','a'):-12,('y','a'):-16}
    for side in (1,2):
        for base in sorted(set(pair[side-1] for pair in kern_pairs)):
            font.groups[f'public.kern{side}.{base}'] = [g.name for g in font if g.unicodes and ud.normalize('NFD',chr(g.unicodes[0]))[0]==base]
    for (left,right),value in kern_pairs.items():
        font.kerning[(f'public.kern1.{left}',f'public.kern2.{right}')] = value
    regular = ' '.join(name(c) for c in string.digits)
    prop = ' '.join(name(c)+'.pnum' for c in string.digits)
    combining=' '.join(MARK_NAMES.values())
    font.features.text = f'languagesystem DFLT dflt;\nlanguagesystem latn dflt;\nlanguagesystem latn VIT;\nfeature ccmp {{ sub i\' [{combining}] by {name("ı")}; sub j\' [{combining}] by {name("ȷ")}; }} ccmp;\nfeature pnum {{ sub [{regular}] by [{prop}]; }} pnum;\nfeature tnum {{ sub [{prop}] by [{regular}]; }} tnum;\n'
    font.glyphOrder = ['.notdef']+sorted(g.name for g in font if g.name!='.notdef')
    font.lib['com.faedra.provenance'] = 'Generated only from scripts/outlines.py; no font outline input.'
    font.lib['com.faedra.stemTarget'] = stem
    font.save(ROOT/'sources'/f'FaedraSans-{style}.ufo',overwrite=True)
    return font


def main():
    for directory in ['sources','fonts','fonts/masters','reports']:(ROOT/directory).mkdir(exist_ok=True,parents=True)
    drawings = {w:raw_drawings(stem) for w,(_,stem) in WEIGHTS.items()}
    contours = harmonize(drawings)
    fonts = [make_ufo(w,drawings[w],contours[w]) for w in WEIGHTS]
    ds = DesignSpaceDocument()
    axis = AxisDescriptor(); axis.name='Weight';axis.tag='wght';axis.minimum=300;axis.default=400;axis.maximum=800
    ds.addAxis(axis)
    for weight in WEIGHTS:
        style,_ = WEIGHTS[weight]
        s=SourceDescriptor();s.path=str(ROOT/'sources'/f'FaedraSans-{style}.ufo');s.name=style;s.familyName='Faedra Sans';s.styleName=style;s.location={'Weight':weight}
        s.copyInfo=s.copyLib=s.copyFeatures=weight==400
        ds.addSource(s)
    for weight,style in [(300,'Light'),(400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold')]:
        instance=InstanceDescriptor();instance.name=style;instance.familyName='Faedra Sans';instance.styleName=style;instance.location={'Weight':weight}
        ds.addInstance(instance)
    ds.write(ROOT/'sources'/'FaedraSans.designspace')
    compiled = list(compileInterpolatableTTFs(fonts,removeOverlaps=False,useProductionNames=False))
    binary_ds = deepcopy(ds)
    for descriptor,font,weight in zip(binary_ds.sources,compiled,WEIGHTS):
        font.save(ROOT/'fonts/masters'/f'FaedraSans-{WEIGHTS[weight][0]}.ttf')
        descriptor.font=font
    variable,_,_ = varLib.build(binary_ds)
    buildStatTable(variable,[{'tag':'wght','name':'Weight','values':[
        {'value':w,'name':style,**({'flags':2} if w==400 else {})}
        for w,style in [(300,'Light'),(400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold')]
    ]}])
    variable.save(ROOT/'fonts'/'FaedraSansOriginal[wght].ttf')
    variable.flavor='woff2';variable.save(ROOT/'fonts'/'FaedraSansOriginal[wght].woff2');variable.flavor=None
    for weight,style in [(400,'Regular'),(600,'SemiBold')]:
        font=instantiateVariableFont(variable,{'wght':weight},inplace=False,updateFontNames=True)
        font.save(ROOT/'fonts'/f'FaedraSansOriginal-{style}.ttf')
        font.flavor='woff2';font.save(ROOT/'fonts'/f'FaedraSansOriginal-{style}.woff2')
    report={'family':'Faedra Sans','version':'0.300 original alpha','glyphs':len(fonts[0]),'encoded':sum(bool(g.unicodes) for g in fonts[0]),'masters':list(WEIGHTS),'stem_targets':{w:s for w,(_,s) in WEIGHTS.items()},'metrics':{'upem':1000,'cap_height':720,'x_height':550,'ascender':950,'descender':-250},'provenance':'No external font outlines used; see scripts/outlines.py.','production_ready':False}
    (ROOT/'reports'/'build.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))


if __name__=='__main__':main()
