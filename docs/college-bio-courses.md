# Three college biology courses: Biochemistry, Microbiology, Cell and Molecular Biology

The status file for all three. A fresh session reads this, `CLAUDE.md` and the Genetics docs, not the chat.

## Owner brief (2026-12-27)

- Asked for the courses every biology major takes that LevlPrep lacks; from the list given, chose 1, 2, 3 ("start building
  1,2,3"): Biochemistry, Microbiology, Cell and Molecular Biology. Physics 2 was fourth and was not chosen.
- Not school specific. College courses beside Organic Chemistry, A&P and Genetics.
- Live and on sale since 2026-12-27, on his word ("Make all courses live", "Make premium work as well"). In the sitemap since
  2026-12-28, on his word ("add them"): 498 new URLs, 2616 in all.
- The outlines and identities below are Claude's proposals. He has not reviewed them yet.

## Status

| Course | Key and folder | Prefix | Chapters, topics | Questions | Written problems | Tools |
|---|---|---|---|---|---|---|
| Biochemistry | `biochemistry` | `bch`, `Bch` | 18, 99 | 1,725 | 31 | enzyme-kinetics-lab, buffer-lab, oxygen-binding-lab |
| Microbiology | `microbiology` | `mbi`, `Mbi` | 14, 77 | 1,360 | 19 | growth-curve-lab, gram-stain-lab, mic-lab |
| Cell and Molecular Biology | `cellbiology` | `cel`, `Cel` | 16, 88 | 1,532 | 23 | membrane-potential-lab, gel-lab, cell-cycle-lab |

**All 264 topics written 2026-12-27** ("Build everything"): lesson, notes, questions, glossary and figures each. Every chapter is
published and live. All pages of all three
opened at 390 px without errors that day. Chapter reviews: `docs/college-bio-reviews/`. Tools: `docs/college-bio-tools.md`.

Outlines: `docs/<key>-dependency-map.json`. For comparison, Genetics is 12 chapters and 66 topics.

## How a course is started

1. Write its outline (map). 2. `node scripts/fork-college-course.mjs <key> "<Name>" <prefix> <Global>` copies the Genetics engine.
3. Add its entry to `COURSES` in `scripts/register-college-course.py` and run it (hidden, unpaid). 4. Adapt the calculator, units,
identity, page descriptions and free chapters by hand. 5. Cover art, manifest, a first `assets/path/<key>.json`, then
`build-courses`, `build-<key>`, `build-paths`, `build-<key>`.

A new fork stays out of the database, the Worker and `premium.js` until its launch.

## Writing rules

`docs/genetics-authoring-guide.md` and `docs/genetics-briefs/` apply, with crosses read as calculations, pathways and data. For
biochemistry also: standard and actual free energy are never mixed; every pathway step names its enzyme; pKa values say their
conditions; people's blood results are invented and marked so. Microbiology teaches disease at the level of a general college
course: what a microbe is, how it is spread, recognized, treated and prevented, never how to make one more dangerous.

## Scope sources

- Biochemistry: UCSD BIBC 102 public syllabi (metabolism) plus the ASBMB core concepts, as coverage checklists.
- Microbiology: the ASM curriculum guidelines (2024) and example learning outcomes (2026), as coverage checklists.
- Cell and Molecular Biology: outline from general knowledge, then compared with three public syllabi (`college-bio-reviews/cellbiology-outline-check.md`).
No text, figure or question comes from any of them or from a textbook.

## What is checked and what is not (closed 2026-12-27)

- Every chapter had a second read (all questions solved without the key) and a last read. One wrong key in the whole set, fixed.
- Originality: nearly every data set and written problem has had a web search, and every match found was rewritten. Most searches were
  judged by result titles, and textbook banks behind a login cannot be seen, so this lowers the risk and does not remove it.
- A short list of facts nobody could confirm is in the `*-final*.md` files (e.g. RNA virus error rate, skin pH, hexokinase Km).
- Not tested: a real phone, a screen reader, students.

## Launch record (2026-12-27)

- Dated health figures refreshed that day (`docs/college-bio-needs-author.md`); they age, so refresh them now and then.
- Database: applied live as Supabase migration `2026_12h_college_bio`. It was run as one block that edits the course lists
  in place; the result was compared with `2026-12h-college-bio.sql` by md5 (two functions differ in one comment each).
- Premium: $29 a semester (150 days), $49 a year (365), as Genetics. Six Polar products; their ids ship in
  `LIVE_PRODUCTS` in `worker/src/premium.js` because the Cloudflare dashboard was signed out. An id in `POLAR_PRODUCTS` wins.
- Free: Chapters 1 and 2, all notes, 15 questions a day, one exam, two tools (one in Cell and Molecular Biology).
- Found and fixed right after launch by the browser check: the practice panel of all three read Genetics' data (`glob: 'Gen'`),
  so it listed no chapters and ignored `?topic=`. `college-launch.test.mjs` now checks this for every course.
- Still held back: the ChatGPT app (`build-chatgpt-app.mjs`). The sitemap hold was lifted 2026-12-28 (Genetics and the three
  college science courses are still held).

`scripts/college_author.py` is the authoring helper: a topic is one short Python script, and it writes the JSON, HTML and SVG.
Checks that catch most drafts: correct option longest too often; "always/never/only/every" in wrong options; an option named by
its letter; notes under 700 words; a one number `setup` mistake (such as `4 / 2` for a key with one division) does not evaluate.

## Open points

- `bch-buffers` phosphate pKa: we teach 6.86 (typical lab buffers) and say that dilute tables give about 7.2.
- Identity (graphite and electric lime since 2026-12-27, when Olivier asked for a look distinct from AP® Physics 1; enzyme cover, "follow every electron", rank names) is provisional.
- The engine still carries the pedigree drawing code from Genetics; nothing in Biochemistry uses it.
