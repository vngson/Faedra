# Faedra Type Foundry design notes

This artifact extends Faedra's existing visual world. It is an internal review specimen for **Faedra Sans Original 0.300**, not a new brand or a production font rollout. The user-pinned direction is a geometric humanist sans with a modern Vietnamese heritage character: clear geometry, open counters, restrained softness and room for Vietnamese accents. Keep the inherited red/gold palette and the familiar Perlora, Aucora and Solora application contexts.

## Palette and interface

The specimen uses the following actual CSS tokens from `scripts/specimen.html`:

| Token | Light | Dark |
| --- | --- | --- |
| `--paper` | `#fffdf9` | `#30231f` |
| `--canvas` | `#f8f3eb` | `#211916` |
| `--ink` | `#402b25` | `#f7e9d9` |
| `--secondary` | `#705c4e` | `#d6bdab` |
| `--line` | `#ded0be` | `#604c3e` |
| `--red` | `#a32c24` | `#f0ac98` |
| `--red-soft` | `#f8e9e2` | `#4b2c26` |
| `--gold` | `#ab7b30` | `#dcba75` |

Red identifies the active navigation and key type proofs; gold supports rules, metrics and visible keyboard focus. Warm surfaces and readable secondary text carry the existing visual language. Application navigation uses the experimental variable font at **700 active / 500 inactive**. These states are specimen experiments, not approved production weights. The alpha priorities remain static **Regular 400 and SemiBold 600**.

## Type construction

| Metric | Value |
| --- | --- |
| Units per em | 1000 |
| Nominal cap height | 720 |
| X-height | 550 |
| Ascender / descender | 950 / −250 |
| Stem target, 400 / 600 | 76 / 104 |

`scripts/outlines.py` holds the original authored skeletons, bowls, apertures and accents; `scripts/build.py` builds them into fonts. The design includes a double-storey `a` and single-storey `g`. PathOps expands and unions the paths, with a 3-unit terminal rounding radius. Shared polygon sampling and pruning preserve master compatibility. The resulting dense polygon contours still need optical refinement and economical Bézier cleanup.

Generated editable sources live in `sources/` as UFO masters, a DesignSpace and 400/600 SFD snapshots. Preserve rebuildable changes in the source scripts, or branch editable sources before rebuilding. No imported or traced third-party outlines enter the original builder. The unchanged Be Vietnam Pro files in `references/` are comparison assets under their included SIL OFL license, not construction sources. Earlier derivative experiments in `artifacts/fonts` are separate from this original family.

## Scope and review gate

The build reports **310 glyphs / 299 encoded characters**. Four compatible masters at 300, 400, 600 and 800 support an **experimental variable range of 300–800**. Faedra Display and Faedra Mono are planned families; neither has a delivered font. Financial proofs currently use Sans tabular figures.

Font technical validation passed in `reports/validation.json`: both static milestones pass FontForge checks, all 146 Vietnamese NFC/NFD pairs match, and 21 sampled variable weights pass contour validation. These checks do not establish readability or production approval.

Independent image/source review of this alpha is complete. The navigation focus fix was reviewed in source; its final runtime re-test was unavailable because the CUA transport closed. That limitation remains open. User and professional review, small-text optical refinement, spacing/kerning, curve cleanup and native rasterization checks remain release gates. No production approval or public release license has been granted.

These notes apply only to `artifacts/type-foundry`; they do not change Faedra's project-wide design direction or production application.
