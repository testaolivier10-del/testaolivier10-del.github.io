# General Chemistry, College Physics, Evolution (started 2026-12-27)

The status file for all three. A fresh session reads this, `CLAUDE.md`, `docs/college-bio-courses.md` and the Genetics docs, not the chat.

## Owner brief (2026-12-27)
- After Biochemistry, Microbiology and Cell Biology went live: asked which college courses were still missing, asked for three to build now,
  and said "got it build all 3" to: General Chemistry 1 and 2 as ONE course, College Physics 1 and 2 (algebra based) as ONE course, Evolution.
- Told and agreed: Part 1 and Part 2 inside each two semester course; the path setup asks which part a student is in; more than 3 tools per
  course from the start; new notes and questions, never copies of the AP® courses; the other college courses' prices ($29 a semester, $49 a
  year); kept out of the sitemap at first.
- Tools: he said the tool standard had changed that day. The first plan (24 tools picked without evidence) was redone by the new picking rule: 19 kept.
- Not asked yet: going live and Premium on sale. The outlines, names, colors and covers are Claude's and he has not seen them.

## Status
| Course | Key and folder | Prefix | Chapters, topics | Written | Second read | Lookalike search | Tools |
|---|---|---|---|---|---|---|---|
| General Chemistry | `generalchemistry` | `gch`, `Gch` | 22, 120 | all | all | chapters 1-9 only | `docs/college-science-tools.md` |
| College Physics | `collegephysics` | `cph`, `Cph` | 26, 127 | all | all | chapters 1-8, 16-18; written problems of 9-11, 22-24 | same |
| Evolution | `evolution` | `evo`, `Evo` | 15, 83 | all | all | chapters 1-6 only | same |

**Must be done before launch:** the lookalike search for every chapter not named above. The session's 1,000 web searches ran out on
2026-12-28. Each `docs/college-science-reviews/*-accuracy.md` lists what was never searched and what to search first.

Branch `claude/college-science-courses`. Forked and registered hidden and unpaid as `docs/college-bio-courses.md` ("How a course is
started") says. Outlines: `docs/<key>-dependency-map.json`. Briefs: `docs/college-science-author.md`, `docs/college-science-tools.md`.
Reviews: `docs/college-science-reviews/`. Open points for a person: `docs/college-science-needs-author.md`.

## Scope sources (coverage checklists only; no text, figure or question comes from them)
Public syllabi and catalog pages: University of Wisconsin CHEM 105 credit exam topics, Cabrillo College general chemistry, Snow College
PHYS 2020, CUNY PHYS 20400, CMU OLI College Physics 2, CSULB, Michigan, Oregon and UBC evolution courses.

## Work split (one author each; count what is done from `<key>/data/questions/`, not from this list)
1. General Chemistry: ch 1-3, 4-6, 7-9 (started 2026-12-27), then 10-12, 13-15, 16-17, 18-19, 20-22.
2. College Physics: ch 1-4, 5-8, 16-18 (started 2026-12-27), then 9-11, 12-15, 19-21, 22-24, 25-26.
3. Evolution: ch 1-3, 4-6 (started 2026-12-27), then 7-9, 10-12, 13-15.
After writing: a second read of every chapter by someone who did not write it (`docs/college-bio-reviewer.md`), the 19 tools, then the lead
publishes the chapters on this branch, builds every page, asks "are you in 1 or 2?" in the path setup of the two part courses, runs
`scripts/ci-local.sh` with `BROWSER=1`, and shows the owner. Launch needs his word: database migration, Polar products, `premium.js`, the live
flags and lists in `docs/college-bio-courses.md` ("Launch record"). Merge main first; the college biology tools branch changes the same docs.
