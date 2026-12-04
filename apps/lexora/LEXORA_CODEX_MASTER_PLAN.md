# Lexora 2.0 — Implementation brief for Codex

## Mission
Upgrade the existing Vietnamese-language local learning website into a structured English and Mandarin curriculum for personal and family use. Preserve the existing branding, responsive UI and working functionality. No video, cloud services, paid API or framework migration required. Prioritize real instructional content over new UI.

## Verified baseline
- Vanilla HTML/CSS/JS, Node server.mjs, no dependencies or database.
- materials.js exports units and unitLessons; data.js exports courses, lessons and selection/statistics logic.
- 24 units, 144 vocabulary entries, 24 grammar sections, 24 listening and reading passages each, 232 questions (216 generated from units plus 16 original).
- app.js uses lexora-v1 localStorage, caps history at 3000, restricts levels to foundation/intermediate, renders fixed counts in unitDetail, and uses speechSynthesis. No bundled audio.
- npm test: 5/5 passed on supplied snapshot. Tests enforce fixed counts; replace these with scalable invariants, not weaker checks.

## Phase 1 — audit and migration
1. Inspect current repository; verify baseline, identify all fixed levels/counts in app.js, index.html, data.js, materials.js and tests.
2. Create docs/CURRICULUM.md, CONTENT_SOURCES.md, CONTENT_SCHEMA.md, CONTENT_BACKLOG.md and COVERAGE_REPORT.md. Record every objective with stable ID, prerequisites, source, status and assessment.
3. Add SQLite using a compatible Node runtime or a maintained local dependency. Keep server loopback-only by default. If LAN access is explicitly desired, add appropriate access controls. Add migrations, backup/restore and separate family profiles. Preserve existing IDs and migrate lexora-v1 progress explicitly, idempotently; do not delete old data before verification.
4. Separate curriculum content from UI; use versioned JSON content packs and transactional import into SQLite. Keep old content available as legacy practice, not certified level completion.
5. Replace fixed counts with actual counts and level filters with language-specific curriculum levels. Escape all imported text before HTML rendering; validate IDs, paths and API inputs. Avoid loading entire question bank into browser.

## Phase 2 — curriculum and source acquisition
English: Pre-A1, A1–C2; pronunciation/IPA, grammar, vocabulary, listening, reading, optional speaking and writing. TOEIC Parts 1–7 as separate exam track, with original questions and clear non-official labeling. Add IT and everyday English after core.
Mandarin: Pinyin foundation, initials/finals, tones and sandhi, Hanzi/radicals/strokes, grammar, vocabulary, listening/reading and optional speaking/writing. Map HSK to explicitly versioned standards; do not conflate old exam levels with the newer nine-level framework.
Use CEFR descriptors and HSK standards as curriculum references, not as claims of certification. Research sources including Tatoeba, CMUdict, CC-CEDICT, Wiktionary, Make Me a Hanzi and HSK datasets. Check actual licenses, attribution and permitted redistribution before import. Record URL, version, license, checksum and attribution; do not scrape commercial textbooks or restricted sites. If network unavailable, report blocker and provide resumable import commands, never fabricate imported data.

## Phase 3 — actual content
Start with a complete, usable foundation track for both languages before advanced tracks. First produce a curriculum objective inventory, then batches of 5–10 original lessons, review, import and test. Suggested initial milestone: 20 lessons per language, 200–300 vocabulary entries per language, with coverage verified against the defined foundation objectives; these counts are targets, not official standards.
Each lesson: objectives/prerequisites; Vietnamese explanations; pronunciation (IPA or pinyin as appropriate); 10–15 relevant vocabulary items when pedagogically appropriate; multiple natural examples; grammar form, usage, exceptions and common Vietnamese learner errors; listening transcript and translation; reading; varied exercises and explanations; cumulative review. Include beginner-friendly alphabet/phonics and Pinyin lessons that do not require arbitrary vocabulary quotas.
Use stable IDs, level tags, topic, objective links, source/provenance, review status and content version. Separate lexical senses, examples, grammar points, audio assets and questions. Exercises include MCQ, typed answer, cloze, ordering, dictation and listening comprehension. Accept legitimate answer variants; do not claim reliable automated scoring for open writing/speaking without evidence.
Do not pad counts by duplicating questions or creating trivial variants. Do not label AI-authored content as human-reviewed. Use automated structural checks and independent language review where available; flag uncertain translations/pronunciations for review.

## Phase 4 — learning experience
Add ordered learning path, lesson completion, prerequisites, placement diagnostic (not official certification), review queue using spaced repetition, vocabulary and grammar library, audio library, per-profile progress and cumulative assessment. Keep existing practice and notebook routes. Learn first, then practice, then review. Default to listening and reading friendly workflow, speaking/writing optional.

## Phase 5 — offline audio
Generate audio in resumable batches using an appropriate licensed TTS model/voice (evaluate Piper/Kokoro or another suitable engine; verify English and Mandarin voice availability). Cache by text+voice+settings hash, store local files and manifest; support sentence playback, speed, repeat and multi-speaker dialogues. Browser speechSynthesis fallback clearly labeled; do not claim offline support until verified without network. Bundle fonts locally only if license permits.

## Acceptance criteria for every batch
- Actual lessons exist and can be opened and practiced in the UI; scripts/plans alone do not count.
- All IDs unique, references valid, required fields present, correct answers valid, no duplicate options, translations and audio status recorded.
- Tests verify migration, profiles, level selection, curriculum coverage, answer validation, offline playback and regression behavior. No fixed total counts except explicit versioned fixture tests.
- Report objectives covered/missing, lesson counts by level, vocabulary unique senses, exercise types, audio availability, review status and blockers. Never mark a level complete from counts alone.
- Run npm test and relevant browser smoke tests; report exactly what was run and results. Preserve user data and existing branding.

## Execution instruction
Execute phase 1 and begin phase 2/3 in the current session; do not stop at planning if implementation is possible. Work in small commits/checkpoints. At session end update CONTENT_BACKLOG.md and COVERAGE_REPORT.md with actual completed work and the exact next batch. Continue from checkpoint in future sessions. Do not claim full curriculum completion prematurely. Ask before destructive migration or introducing paid services.
