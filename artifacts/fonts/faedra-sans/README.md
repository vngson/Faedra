# Faedra Sans — UI prototype 0.200

An experimental, renamed derivative of **Be Vietnam Pro**, not a newly drawn original typeface. Original copyright and the SIL Open Font License 1.1 are retained in `OFL.txt` and in the fonts.

## What changed

- Restored the upstream double-storey `a` and its Vietnamese forms for the v2 UI direction. The previous single-storey prototype remains available for comparison.
- Horizontal proportions: 99% of the source; vertical proportions: 100%. Advances, sidebearings, kerning, mark anchors and vertical metrics were adjusted together.
- Added an OpenType `tnum` feature with equal-width, centered numerals for badges and financial figures.
- Four real static weights: Regular 400, Medium 500, SemiBold 600, Bold 700. Each is supplied as TTF and WOFF2.
- Removed invalidated TrueType instructions and digital signatures after changing the geometry. No characters or source shaping features were removed.

## Coverage and checks

Each face retains all 459 encoded source characters and contains 537 glyphs. Checks cover the Latin alphabet, digits, common punctuation, the Vietnamese đồng sign, and all 146 combinations of Vietnamese vowels/tones/case plus Đ/đ. Every NFC/NFD pair was shaped using HarfBuzz, with no missing glyphs, matching advances and matching glyph/position output. Vietnamese glyph bounds were checked against the Windows ascender/descender metrics. Tabular digit advances were checked too.

See `validation.json` for per-weight results. These are automated coverage/shaping checks, not a professional typographic quality certification.

## Use

Use the TTF files to install the family locally, or the WOFF2 files with `@font-face`. The preview at `artifacts/mockups/faedra-sans-topbars.html` already embeds the four faces and the previous v1 and an unmodified Be Vietnam Pro comparison; it works offline and does not change Faedra's production fonts.

## Rebuild

From this repository, install `fonttools`, `brotli` and `uharfbuzz` into a Python environment, then run `python artifacts/fonts/faedra-sans/build.py`. Source faces are the existing `apps/aucora/assets/fonts/BeVietnamPro-{Regular,Medium,SemiBold,Bold}.ttf` files. The build script includes assertions and shaping checks.

## Limits

Prototype only: no italic or variable face, no manual kerning pass, and no production tuning of native Windows rasterization. Outlines are deliberately based on the upstream family rather than claimed as original lettering. Review Vietnamese small-size legibility before adopting across the product.

Upstream: https://github.com/bettergui/BeVietnamPro
License: SIL OFL 1.1; retain the copyright and license with redistributed font files.
