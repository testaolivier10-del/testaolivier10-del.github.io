# Three college biology courses: Biochemistry, Microbiology, Cell and Molecular Biology

The status file for all three. A fresh session reads this, `CLAUDE.md` and the Genetics docs, not the chat.

## Owner brief (2026-12-27)

- Asked for the courses every biology major takes that LevlPrep lacks; from the list given, chose 1, 2, 3 ("start building
  1,2,3"): Biochemistry, Microbiology, Cell and Molecular Biology. Physics 2 was fourth and was not chosen.
- Not school specific. College courses beside Organic Chemistry, A&P and Genetics.
- Nothing goes live, on sale or into the sitemap without his word.
- The outlines and identities below are Claude's proposals. He has not reviewed them yet.

## Status

| Course | Key and folder | Prefix | Chapters, topics | Questions | Written problems | Tools |
|---|---|---|---|---|---|---|
| Biochemistry | `biochemistry` | `bch`, `Bch` | 18, 99 | 1,725 | 31 | enzyme-kinetics-lab, buffer-lab, oxygen-binding-lab |
| Microbiology | `microbiology` | `mbi`, `Mbi` | 14, 77 | 1,360 | 19 | growth-curve-lab, gram-stain-lab, mic-lab |
| Cell and Molecular Biology | `cellbiology` | `cel`, `Cel` | 16, 88 | 1,532 | 23 | membrane-potential-lab, gel-lab, cell-cycle-lab |

**All 264 topics written 2026-12-27** ("Build everything"): lesson, notes, questions, glossary and figures each. Hidden, unpaid, no chapter
published, so the repo's pages are empty shells; see them with `scripts/preview-<key>.sh <chapter,chapter>`. All pages of all three
opened at 390 px without errors that day. Chapter reviews: `docs/college-bio-reviews/`. Tools: `docs/college-bio-tools.md`.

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
- Cell and Molecular Biology: outline from general knowledge, then compared with three public syllabi (`college-bio-reviews/cellbiology-outline-check.md`).
No text, figure or question comes from any of them or from a textbook.

## What is checked and what is not

- Every chapter: a second reader answered every question without the key and recomputed the numbers. One wrong key in the whole set
  (fixed). Then a last read of the rewrites, except Microbiology 3, 4, 11 and 12, which had no last read.
- **Originality is only partly searched** (the web search limit ran out). The five `*-final*.md` files and the chapter reports list what
  was never searched: in Microbiology 111 of 185 data sets. Finish this before launch, or decide that it is enough.
- **Facts still from memory** are listed in the same files. Health facts first: `microbiology-final.md`, part 3.
- Rewrites made in the last read had one reader only.
- Not tested: a real phone, a screen reader, students.

## Next

1. Finish the originality search and the unconfirmed health facts.
2. The points for a person in `docs/college-bio-needs-author.md` (figures to refresh before launch among them).
3. Launch steps on the owner's word: `docs/genetics-architecture.md`, "At launch", plus `paid: true`, passes, `premium.js`, one migration.

`scripts/college_author.py` is the authoring helper: a topic is one short Python script, and it writes the JSON, HTML and SVG.
Checks that catch most drafts: correct option longest too often; "always/never/only/every" in wrong options; an option named by
its letter; notes under 700 words; a one number `setup` mistake (such as `4 / 2` for a key with one division) does not evaluate.

## Open points

- `bch-buffers` phosphate pKa: we teach 6.86 (typical lab buffers) and say that dilute tables give about 7.2.
- Identity (graphite and electric lime since 2026-12-27, when Olivier asked for a look distinct from AP® Physics 1; enzyme cover, "follow every electron", rank names) is provisional.
- The engine still carries the pedigree drawing code from Genetics; nothing in Biochemistry uses it.
