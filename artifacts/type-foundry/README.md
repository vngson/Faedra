# Faedra Type Foundry — original Sans milestone

**Faedra Sans Original 0.300 is an original programmatic alpha, not a production font.** The earlier 0.100/0.200 experiments elsewhere in `artifacts/fonts` were derivatives of Be Vietnam Pro. They are not sources for this project. Be Vietnam Pro appears only as an unchanged, separately licensed reference in the specimen.

## Delivered

- Faedra Sans Regular 400 and SemiBold 600: TTF and WOFF2.
- Four compatible UFO3 masters at 300 / 400 / 600 / 800, with a weight DesignSpace and six named instances.
- Experimental variable TTF/WOFF2 covering `wght` 300–800.
- Editable FontForge SFD snapshots of the two static milestones.
- A self-contained, offline [interactive specimen](specimen/index.html), including all three application navigations, active/inactive tabs, light/dark modes, editable comparison text, 11–32px proofs, Vietnamese, financial numerals, a glyph outline inspector and a complete character grid.
- Automated FontTools/HarfBuzz/FontForge validation and a raster proof sheet in `reports/`.

Faedra Display and Faedra Mono remain **planned families, not delivered fonts**. The financial proof currently uses Sans tabular figures. Neither a renamed Sans file nor a CSS monospace alias is presented as a finished Mono or Display design.

## Original construction

`scripts/outlines.py` contains the authored Latin skeletons, geometric bowls, open apertures, a double-storey `a`, a single-storey `g`, strokes, and accent shapes. No existing glyph outlines, traced screenshots, or third-party font geometry enter `scripts/build.py`.

Skia PathOps expands those paths and unions their junctions. A 3-unit rounding radius softly finishes the terminals. Each master contour is matched to the Regular reference, resampled on a shared polygon grid, and pruned consistently to prevent near-coincident points during interpolation. These are deliberately dense polygon outlines, **not yet the economical Bézier curves expected of a professionally finished family**. They can be edited as UFO or SFD, but programmatic rebuilds overwrite generated masters; persist design changes in the source scripts or branch the editable sources first.

Metrics: UPM 1000; nominal cap height 720; x-height 550; ascender 950; descender −250. Stem targets are 62 / **76** / **104** / 132 for 300 / 400 / 600 / 800. Glyph-specific optical corrections are still needed. Default numerals have advance 590; `tnum` and `pnum` are implemented as real OpenType features. The first kerning set uses 27 class pairs and inherits spacing through accented forms. It is a starting set, not an exhaustive kerning pass.

Vietnamese precomposed glyphs use original base glyphs and combining accents. Horns are unioned into `Ơ/ơ/Ư/ư` to avoid overlapping contours. Accented `i/j` use dotless bases. The dot below `y` is displaced away from the descender. Anchor-based `mark/mkmk`, dotless contextual `ccmp`, kerning and numerical features are built by ufo2ft.

## Rebuild

Python 3.14 was used for this milestone. A Python environment with the packages in `requirements.txt` is required. FontForge's Python module comes from the OS package, not pip; on Ubuntu this is `python3-fontforge` (with `libfontforge4`). Use a Python interpreter that can import both FontForge and the pip packages.

```sh
python3 -m pip install -r requirements.txt
make all
```

`make all` generates sources/fonts, validates them, and builds the specimen. `make validate` independently reruns assertions. A failed validation stops the specimen build. To work in the reference repository, the specimen builder reads the two existing Be Vietnam Pro TTFs and OFL text; portable copies are included in `references/`, and are used first when present. Neither reference is consulted by the original font builder.

Open `specimen/index.html` directly in a browser; no server or application API is needed. Use an HTTP server only if a browser's local-file restrictions prevent opening it. The production Faedra application is unchanged.

## Validation scope

See `reports/validation.json` for actual counts, SHA256 hashes, masks and sampled weights. Assertions check:

- Required ASCII Latin/digits/punctuation, Vietnamese precomposed/combining characters and currency signs.
- All 146 Vietnamese NFC/NFD pairs in both static milestones, with matching glyph IDs and positions and no missing glyphs.
- Zero-advance marks, mark and stacked-mark attachment, actual kerning, tabular digit advances, metrics, bounds and Latin sidebearings.
- Matching glyph order, contour counts, endpoint counts, component references and point flags across all four masters.
- FontForge contour validity at 400/600 and 21 sampled weights, every 25 units from 300–800.
- WOFF2 decoding and a FreeType/Pillow proof at 11, 12, 13, 14, 16, 20, 24 and 32px.

FontForge 20230101 ignores the `STAT` table when importing; FontTools independently reads and validates the variation range. This diagnostic is not a successful visual review, nor proof that all unsampled weight positions are perfect. Raster proof generation is evidence for review, not a readability score.

## Open review items / release gate

- Optical spacing and kerning across real Vietnamese text, especially `a/e/g`, `rn/m`, `Il1`, `O0` and stacked capitals.
- Manual curve/point cleanup, diagonal weight and counter consistency, accent harmony and punctuation.
- Hinting and native rasterization on Windows ClearType, macOS and real mobile devices, at normal zoom and 12–14px.
- Independent reading/visual review and approval before production integration.
- Licensing/release decisions, italic masters, optical sizes, and the distinct Display/Mono designs.

The original sources and font binaries are internal review artifacts; no public release license has been chosen. The included Be Vietnam Pro reference files retain their original copyright and SIL OFL 1.1 in `references/BeVietnamPro-OFL.txt` and in the embedded specimen. Tool licenses do not turn this new typeface into a derivative of a reference font.
