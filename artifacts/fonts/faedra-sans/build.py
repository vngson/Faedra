"""Build the OFL Faedra Sans prototype and verify Vietnamese shaping.
Run from a checkout with fonttools, brotli and uharfbuzz installed.
"""
from copy import deepcopy
from hashlib import sha256
from pathlib import Path
import json
import unicodedata
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables
from fontTools.misc.roundTools import otRound
import uharfbuzz as hb

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
SOURCE = ROOT / 'apps/aucora/assets/fonts'
STYLES = {'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Bold': 700}
SX, SY = .99, 1.0


def scale_positions(obj, visited=None):
    if visited is None:
        visited = set()
    if id(obj) in visited or isinstance(obj, (str, bytes, int, float, type(None))):
        return
    visited.add(id(obj))
    if isinstance(obj, (list, tuple)):
        for value in obj:
            scale_positions(value, visited)
    elif isinstance(obj, dict):
        for value in obj.values():
            scale_positions(value, visited)
    elif hasattr(obj, '__dict__'):
        for key, value in vars(obj).items():
            if key in ('XPlacement', 'XAdvance', 'XCoordinate') and isinstance(value, int):
                setattr(obj, key, otRound(value * SX))
            elif key in ('YPlacement', 'YAdvance', 'YCoordinate') and isinstance(value, int):
                setattr(obj, key, otRound(value * SY))
            elif key == 'Coordinate' and obj.__class__.__name__ == 'CaretValue':
                setattr(obj, key, otRound(value * SX))
            else:
                scale_positions(value, visited)


def single_storey_a(font):
    swaps = {}
    for record in font['GSUB'].table.FeatureList.FeatureRecord:
        if record.FeatureTag == 'ss01':
            for index in record.Feature.LookupListIndex:
                for table in font['GSUB'].table.LookupList.Lookup[index].SubTable:
                    swaps.update(table.mapping)
    assert len(swaps) >= 18, 'Vietnamese a alternates missing'
    for base, alternate in swaps.items():
        font['glyf'][base] = deepcopy(font['glyf'][alternate])
        font['hmtx'][base] = font['hmtx'][alternate]
    # Keep combining marks on the alternate's anchors, including decomposed Vietnamese.
    for lookup in font['GPOS'].table.LookupList.Lookup:
        for table in lookup.SubTable:
            if not hasattr(table, 'BaseCoverage'):
                continue
            names = table.BaseCoverage.glyphs
            for base, alternate in swaps.items():
                if base in names and alternate in names:
                    table.BaseArray.BaseRecord[names.index(base)] = deepcopy(
                        table.BaseArray.BaseRecord[names.index(alternate)])
    return len(swaps)


def tabular_numbers(font):
    cmap = font.getBestCmap()
    digits = [cmap[ord(c)] for c in '0123456789']
    width = max(font['hmtx'][name][0] for name in digits)
    order = list(font.getGlyphOrder())
    mapping = {}
    for name in digits:
        target = name + '.faedraTnum'
        glyph = deepcopy(font['glyf'][name])
        advance, bearing = font['hmtx'][name]
        offset = otRound((width - advance) / 2)
        glyph.coordinates.translate((offset, 0))
        font['glyf'][target] = glyph
        font['hmtx'][target] = (width, bearing + offset)
        order.append(target)
        mapping[name] = target
        classes = font['GDEF'].table.GlyphClassDef
        if classes:
            classes.classDefs[target] = 1
    font.setGlyphOrder(order)
    subtable = otTables.SingleSubst()
    subtable.mapping = mapping
    lookup = otTables.Lookup()
    lookup.LookupType, lookup.LookupFlag = 1, 0
    lookup.SubTable, lookup.SubTableCount = [subtable], 1
    gsub = font['GSUB'].table
    lookup_index = len(gsub.LookupList.Lookup)
    gsub.LookupList.Lookup.append(lookup)
    gsub.LookupList.LookupCount = len(gsub.LookupList.Lookup)
    record = otTables.FeatureRecord()
    record.FeatureTag = 'tnum'
    record.Feature = otTables.Feature()
    record.Feature.FeatureParams = None
    record.Feature.LookupListIndex = [lookup_index]
    record.Feature.LookupCount = 1
    feature_index = len(gsub.FeatureList.FeatureRecord)
    gsub.FeatureList.FeatureRecord.append(record)
    gsub.FeatureList.FeatureCount = len(gsub.FeatureList.FeatureRecord)
    for script in gsub.ScriptList.ScriptRecord:
        languages = [script.Script.DefaultLangSys] + [r.LangSys for r in script.Script.LangSysRecord]
        for language in languages:
            if language is not None:
                language.FeatureIndex.append(feature_index)
                language.FeatureCount = len(language.FeatureIndex)


def rename(font, style, weight):
    family = 'Faedra Sans'
    legacy_family = family if weight in (400, 700) else family + ' ' + style
    legacy_style = style if weight in (400, 700) else 'Regular'
    values = {
        1: legacy_family, 2: legacy_style,
        3: f'FaedraSans-0.200-{style}', 4: f'{family} {style}',
        5: 'Version 0.200; UI prototype', 6: f'FaedraSans-{style}',
        10: ('Experimental OFL derivative of Be Vietnam Pro. Double-storey a, '
             'near-natural proportions, preserved Vietnamese marks and tabular numerals.'),
        16: family, 17: style,
    }
    names = font['name']
    for record in list(names.names):
        if record.nameID in values:
            names.setName(values[record.nameID], record.nameID, record.platformID,
                          record.platEncID, record.langID)
        elif record.nameID == 7:
            names.names.remove(record)
    for key, value in values.items():
        names.setName(value, key, 3, 1, 0x409)
    font['head'].fontRevision = .200
    font['OS/2'].usWeightClass = weight
    font['OS/2'].fsSelection &= ~((1 << 0) | (1 << 5) | (1 << 6))
    if weight == 400:
        font['OS/2'].fsSelection |= 1 << 6
    if weight == 700:
        font['OS/2'].fsSelection |= 1 << 5
    font['head'].macStyle = 1 if weight == 700 else 0


def build(style, weight):
    source = SOURCE / f'BeVietnamPro-{style}.ttf'
    font = TTFont(source)
    original_cmap = dict(font.getBestCmap())
    swapped = 0  # Keep the source double-storey a for clearer small UI text.
    assert all(not font['glyf'][name].isComposite() for name in font.getGlyphOrder()), \
        'Revisit transforms before using a different source font with composite outlines'
    font['glyf'].removeHinting()
    for tag in ('fpgm', 'prep', 'cvt ', 'hdmx', 'VDMX', 'LTSH', 'DSIG'):
        if tag in font:
            del font[tag]
    for name in font.getGlyphOrder():
        glyph = font['glyf'][name]
        if glyph.numberOfContours > 0:
            glyph.coordinates = type(glyph.coordinates)(
                (otRound(x * SX), otRound(y * SY)) for x, y in glyph.coordinates)
        advance, bearing = font['hmtx'][name]
        font['hmtx'][name] = otRound(advance * SX), otRound(bearing * SX)
    scale_positions(font['GPOS'].table)
    scale_positions(font['GDEF'].table)
    for table, fields in [
        (font['OS/2'], ['sTypoAscender', 'sTypoDescender', 'sTypoLineGap', 'usWinAscent', 'usWinDescent', 'sxHeight', 'sCapHeight']),
        (font['hhea'], ['ascent', 'descent', 'lineGap']),
    ]:
        for field in fields:
            setattr(table, field, otRound(getattr(table, field) * SY))
    tabular_numbers(font)
    rename(font, style, weight)
    for glyph in font['glyf'].glyphs.values():
        glyph.recalcBounds(font['glyf'])
    bounds = [g for g in font['glyf'].glyphs.values() if g.numberOfContours > 0]
    font['OS/2'].usWinAscent = max(font['OS/2'].usWinAscent, max(g.yMax for g in bounds))
    font['OS/2'].usWinDescent = max(font['OS/2'].usWinDescent, -min(g.yMin for g in bounds))
    font['hhea'].recalc(font)
    font['OS/2'].recalcAvgCharWidth(font)
    ttf = OUT / f'FaedraSans-{style}.ttf'
    font.save(ttf)
    font.flavor = 'woff2'
    font.save(OUT / f'FaedraSans-{style}.woff2')
    # An unmodified comparison face, embedded into the standalone mockup later.
    baseline = TTFont(source)
    baseline.flavor = 'woff2'
    baseline.save(OUT / f'BeVietnamPro-{style}.woff2')
    checked = TTFont(ttf)
    assert checked.getBestCmap() == original_cmap, 'Do not lose or remap any source characters'
    assert checked['name'].getDebugName(16) == 'Faedra Sans'
    assert checked['OS/2'].usWeightClass == weight
    assert checked['name'].getDebugName(0) == TTFont(source)['name'].getDebugName(0)
    return swapped


def vietnamese_chars():
    vowels = 'aăâeêioôơuưy'
    return sorted(set('Đđ' + ''.join(
        unicodedata.normalize('NFC', vowel + tone)
        for vowel in vowels + vowels.upper()
        for tone in ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323'])))


def shape(font, text, features=None):
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    buffer.language = 'vi'
    hb.shape(font, buffer, features or {})
    assert all(info.codepoint != 0 for info in buffer.glyph_infos), repr(text)
    return buffer.glyph_infos, buffer.glyph_positions


def verify(style):
    path = OUT / f'FaedraSans-{style}.ttf'
    data = path.read_bytes()
    font = hb.Font(hb.Face(data))
    tt = TTFont(path)
    cmap = tt.getBestCmap()
    chars = vietnamese_chars()
    required = set(chars + list('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789₫đĐ.,:;!?@%()/-'))
    assert not (set(map(ord, required)) - set(cmap))
    for char in chars:
        nfc_info, nfc = shape(font, char)
        nfd_info, nfd = shape(font, unicodedata.normalize('NFD', char))
        signature = lambda info, positions: [(i.codepoint, p.x_advance, p.y_advance, p.x_offset, p.y_offset) for i, p in zip(info, positions)]
        assert signature(nfc_info, nfc) == signature(nfd_info, nfd), char
        assert abs(sum(p.x_advance for p in nfc) - sum(p.x_advance for p in nfd)) <= 2, char
        glyph = tt['glyf'][cmap[ord(char)]]
        assert glyph.yMax <= tt['OS/2'].usWinAscent and -glyph.yMin <= tt['OS/2'].usWinDescent
    info, positions = shape(font, '0123456789', {'tnum': True})
    assert len(set(p.x_advance for p in positions)) == 1, 'Tabular digit advances must match'
    assert all(tt.getGlyphName(i.codepoint).endswith('.faedraTnum') for i in info)
    shape(font, 'Faedra · Tổng quan · Tất cả công việc · Ngân sách · Sổ tay của tôi · 1.234.567 ₫')
    TTFont(OUT / f'FaedraSans-{style}.woff2')  # Round-trip the actual browser format.
    return {'vietnamese_characters': len(chars), 'nfc_nfd_pairs': len(chars),
            'encoded_characters': len(cmap), 'glyphs': len(tt.getGlyphOrder()),
            'tabular_digit_advance': positions[0].x_advance,
            'sha256': sha256(data).hexdigest()}


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    report = {'family': 'Faedra Sans', 'version': '0.200 prototype',
              'base': 'Be Vietnam Pro', 'license': 'SIL OFL 1.1',
              'scale_x': SX, 'scale_y': SY, 'styles': {}}
    for style, weight in STYLES.items():
        swaps = build(style, weight)
        report['styles'][style] = {'weight': weight, 'a_alternates_promoted': swaps, **verify(style)}
        print(style, report['styles'][style])
    (OUT / 'validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    (OUT / 'OFL.txt').write_text((ROOT / 'apps/home/public/assets/BeVietnamPro-OFL.txt').read_text())
