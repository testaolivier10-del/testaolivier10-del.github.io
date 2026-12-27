# Three college biology courses: Biochemistry, Microbiology, Cell and Molecular Biology

The status file for all three. A fresh session reads this, `CLAUDE.md` and the Genetics docs, not the chat.

## Owner brief (2026-12-27)

- Asked for the courses every biology major takes that LevlPrep lacks; from the list given, chose 1, 2, 3 ("start building
  1,2,3"): Biochemistry, Microbiology, Cell and Molecular Biology. Physics 2 was fourth and was not chosen.
- Not school specific. College courses beside Organic Chemistry, A&P and Genetics.
- Nothing goes live, on sale or into the sitemap without his word.
- The outlines and identities below are Claude's proposals. He has not reviewed them yet.

## Status

| Course | Key and folder | Prefix | Outline | Engine | Content |
|---|---|---|---|---|---|
| Biochemistry | `biochemistry` | `bch`, `Bch` | 18 chapters, 99 topics | done, hidden and unpaid | Chapter 1 complete (5 topics, 92 questions, 2 written problems, 5 figures) |
| Microbiology | `microbiology` | `mbi`, `Mbi` | 14 chapters, 77 topics | done, hidden and unpaid | 1 topic: 6.4 `generation-time` |
| Cell and Molecular Biology | `cellbiology` | `cel`, `Cel` | 16 chapters, 88 topics | done, hidden and unpaid | 1 topic: 1.2 `cell-size` |

7 of 264 topics. 2026-12-27: Olivier said to go ahead and build all three courses.

Outlines: `docs/<key>-dependency-map.json`. For comparison, Genetics is 12 chapters and 66 topics.

## How a course is started

1. Write its outline (map). 2. `node scripts/fork-college-course.mjs <key> "<Name>" <prefix> <Global>` copies the Genetics engine.
3. Add its entry to `COURSES` in `scripts/register-college-course.py` and run it (hidden, unpaid). 4. Adapt the calculator, units,
identity, page descriptions and free chapters by hand. 5. Cover art, manifest, a first `assets/path/<key>.json`, then
`build-courses`, `build-<key>`, `build-paths`, `build-<key>`.

Unpaid on purpose: no database, Worker sales or `premium.js` entry until launch, so ONE migration covers all three.

## Writing rules

`docs/genetics-authoring-guide.md` and `docs/genetics-briefs/` apply, with crosses read as calculations, pathways and data. For
biochemistry also: standard and actual free energy are never mixed; every pathway step names its enzyme; pKa values say their
conditions; people's blood results are invented and marked so. Microbiology teaches disease at the level of a general college
course: what a microbe is, how it is spread, recognized, treated and prevented, never how to make one more dangerous.

## Scope sources

- Biochemistry: UCSD BIBC 102 public syllabi (metabolism) plus the ASBMB core concepts, as coverage checklists.
- Microbiology: the ASM curriculum guidelines (2024) and example learning outcomes (2026), as coverage checklists.
- Cell and Molecular Biology: outline from general knowledge of the standard course. Check it against public syllabi before writing.
No text, figure or question comes from any of them or from a textbook.

## Next

1. Biochemistry Chapters 2 to 18, Microbiology and Cell and Molecular Biology from Chapter 1, in course order. The outline of Cell and
   Molecular Biology is checked against public syllabi first.
2. Per chapter: write, `check-<key>-content`, recompute every number without the course calculator, look at the figures and pages,
   then an accuracy and originality review by a second reader (`docs/genetics-briefs/reviewer.md`). No chapter has had that yet.
3. Tools per course (`docs/tools-v2-standard.md`).
4. Launch steps on the owner's word: `docs/genetics-architecture.md`, "At launch", plus `paid: true`, passes, `premium.js`, one migration.

`scripts/college_author.py` is the authoring helper: a topic is one short Python script, and it writes the JSON, HTML and SVG.
Checks that catch most drafts: correct option longest too often; "always/never/only/every" in wrong options; an option named by
its letter; notes under 700 words; a one number `setup` mistake (such as `4 / 2` for a key with one division) does not evaluate.

## Open points

- `bch-buffers` phosphate pKa: we teach 6.86 (typical lab buffers) and say that dilute tables give about 7.2.
- Every topic so far was checked by its author only (all numbers recomputed with separate code). No second reader and no
  originality search of the data sets yet.
- Identity (brown and amber, enzyme cover, "follow every electron", rank names) is provisional.
- The engine still carries the pedigree drawing code from Genetics; nothing in Biochemistry uses it.
