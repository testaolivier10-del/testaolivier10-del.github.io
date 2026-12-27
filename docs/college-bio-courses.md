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
| Biochemistry | `biochemistry` | `bch`, `Bch` | 18 chapters, 99 topics | forked, registered hidden and unpaid | 1 of 99 topics: 1.4 `buffers` |
| Microbiology | `microbiology` | `mbi`, `Mbi` | 14 chapters, 77 topics | not forked | none |
| Cell and Molecular Biology | `cellbiology` | `cel`, `Cel` | 16 chapters, 88 topics | not forked | none |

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

1. Owner looks at the Biochemistry preview (topic 1.4) and the three outlines.
2. Finish Biochemistry Chapter 1 (1.1, 1.2, 1.3, 1.5), then chapters in order; an accuracy review by a second reader per chapter.
3. Fork and register the other two; build their Chapter 1.
4. Choose the tools (none planned in detail yet; `docs/tools-v2-standard.md`).
5. Launch steps per course: `docs/genetics-architecture.md`, "At launch", plus `paid: true`, passes, `premium.js`, the migration.

## Open points

- `bch-buffers` phosphate pKa: we teach 6.86 (typical lab buffers) and say that dilute tables give about 7.2.
- `bch-buffers` was checked by its author only: every number recomputed with separate code. No second reader yet, and no
  originality search of its data sets yet.
- Identity (brown and amber, enzyme cover, "follow every electron", rank names) is provisional.
- The engine still carries the pedigree drawing code from Genetics; nothing in Biochemistry uses it.
