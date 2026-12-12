# Aucora

Visual authority: the owner's `Aucora-complete-redesign.html`, supplied on 2026-12-08. A local reference copy is in `mockups/Aucora-complete-redesign.html`. This replaces the earlier heritage-heavy lesson interface.

The learning workspace is an Operate/Read surface: warm off-white page, white learning surfaces, muted brown text, red accents, compact navigation, system sans-serif headings and responsive grids. The shared Faedra shell keeps its actual logos and links. No remote fonts, images or dependencies were added for the redesign.

`redesign.css` is loaded after the existing application styles and shared shell stylesheet. It contains the owner's visual rules, with selectors adapted to `main.aucora-view[data-view]` and live controls. Layout changes remain scoped to Aucora's application entrypoint; the shared Perlora stylesheet is untouched.

Study4 lessons use the current step count and completion IDs for the segment meter and section label. The catalogue is a non-modal floating drawer with outside-click dismissal, Escape, focus return and inert hidden content. Quiz grading, retries, errors, prerequisites and source links remain live. Course cards display actual attempt coverage; the notebook searches the current profile/language before pagination. Statistics and empty states use real saved data, never the sample values from the HTML.

The five primary tabs and settings retain their existing routes/actions. Mockup-only controls, sample account data, sample grading and fake save actions are excluded from production. Desktop/mobile visual parity must be checked in a connected browser; the browser connection became unavailable during final verification on 2026-12-08. Builds, regression tests and HTTP/API checks do not replace that visual check.
