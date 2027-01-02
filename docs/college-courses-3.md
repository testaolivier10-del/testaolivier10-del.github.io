# General Biology, Biostatistics, Human Physiology, Ecology, Immunology (started 2026-12-28)

The status file for all five. A fresh session reads this, `CLAUDE.md`, `docs/college-bio-courses.md` and `docs/college-science-courses.md`, not the chat.
Branch `claude/college-courses-3`.

## Owner brief (2026-12-28)
- Asked for five more college courses, was shown these five in this order, and said "build all of those right now".
- **Not any one college's curriculum.** As general as possible: every topic any college would teach in the course is in; when unsure, include it.
- Textbooks are written as always: one order, bottom up, nothing used before it is taught. A student may still start anywhere.
- **One title per course**, the one above. Other common names appear once, in a plain sentence on the course home, never as titles.
- Not asked yet: going live, Premium on sale, the sitemap. Those need his word.

| Course | Key and folder | Prefix | Other names (one sentence on the home) |
|---|---|---|---|
| General Biology | `generalbiology` | `gbi`, `Gbi` | Introductory Biology, Principles of Biology, Biology 1 and 2 |
| Biostatistics | `biostatistics` | `bst`, `Bst` | Statistics for Biology, Statistics for the Life Sciences |
| Human Physiology | `humanphysiology` | `hph`, `Hph` | Systems Physiology, Mammalian Physiology |
| Ecology | `ecology` | `eco`, `Eco` | Principles of Ecology, General Ecology |
| Immunology | `immunology` | `imm`, `Imm` | Introduction to Immunology, Immunobiology |

## Brief: outline maker (one course each)
Goal: the topic list of `<key>`, complete enough that a student at nearly any college finds every topic of their class.
1. Read public syllabi or course outlines of 10 to 15 colleges of different types (community colleges, state universities, private, small
   colleges, at least one outside the US) plus a professional society's core concepts if there is one, and the public table of contents of the main
   textbooks. WebSearch and WebFetch only; a refused site is skipped, never reached another way. At most 30 web calls.
   Say honestly which you opened and which you saw only as a search result.
2. Tally the topics. In: anything taught in 2 or more, and anything in one that another college could reasonably teach. Leave out only labs
   techniques and local material, and say what was left out. Lists are facts to compare; never copy a school's or book's order, headings or wording.
3. Choose our own order: bottom up, each topic using only earlier ones. Name topics the way a student searches for them. One topic = one
   lesson of about 1,000 words and 18 questions. Merge what is too thin, split what is too much.
4. Do not copy the site's existing courses; look at `docs/{evolution,cellbiology,microbiology,genetics}-dependency-map.json` for size and grain.
5. Write `docs/<key>-dependency-map.json` in exactly the shape of `docs/evolution-dependency-map.json` (`generalchemistry` for a two part
   course), with `concepts: []`, `circularDependencies: []`, 6 `practices` that suit the course, `kind: "concept"`, unique kebab-case ids, `ced`
   "chapter.topic", and `everydayWords` holding only words this course's reader truly knows. Every topic id must be unlike the others.
   For each topic add `"seen": <number of colleges that teach it>`.
6. Write `docs/college-courses-3-reviews/<key>-outline.md` (under 70 lines): sources opened, sources seen only in results, the tally of topics
   that were a close call, what was left out and why, and what overlaps another LevlPrep course.
Touch no other file. Do not commit, push, switch branches or start other agents. Reply in under 12 lines.

## Work split (one author each; count what is done from `<key>/data/questions/`, not from this list)
Author brief: `docs/college-courses-3-author.md`. After writing: a second read of every chapter by someone who did not write it (`docs/college-bio-reviewer.md`).
Then tools (done), covers, the lead's trial build of every page, and the owner looks. About ten authors at a time (two cores).
- Ecology, chapters: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12, 13-14, 15-16, 17-18, 19.
- General Biology, chapters: 1-2, 3-4, 5-6, 7-8, 9 and 12, 10-11, 13-14, 15-16, 17-18, 19-20, 21-22, 23-24, 25-26, 27-28, 29-30, 31-32, 33-34, 35-36.
- Biostatistics, chapters: 1-2, 3-4, 5-6, 7, 8, 9-10, 11, 12-13, 14-15, 16-17, 18.
- Immunology, chapters: 1-2, 3 and 5, 4, 6-7, 8-9, 10, 11 and 13, 12 and 15, 14, 16-17, 18-19, 20.
- Human Physiology, chapters: 1-2, 3-4, 5-6, 7-8, 9-10, 11, 12, 13, 14-15, 16, 17-18, 19-20, 21-22.

Outlines (2026-12-28), from public syllabi of 14 to 18 colleges each: General Biology 36 chapters and 182 topics, Biostatistics 18 and 110, Human Physiology 22 and
140, Ecology 19 and 115, Immunology 20 and 117. 664 topics. Sources and close calls: `docs/college-courses-3-reviews/<key>-outline.md`.

## Status (2026-12-29, 02:20 CT)

| Course | Topics | Questions | Written problems | Figures files | Second reader |
|---|---|---|---|---|---|
| General Biology | 182 | 3,165 | 40 | 392 | all 36 chapters |
| Biostatistics | 110 | 1,884 | 30 | 186 | all 18 |
| Human Physiology | 140 | 2,428 | 44 | 308 | all 22 |
| Ecology | 115 | 1,987 | 25 | 229 | all 19 |
| Immunology | 117 | 2,049 | 35 | 212 | all 20 |

**Done:** outlines, writing, second read (every question solved without the key), order and content checks (0 failing), covers, share images,
manifests, and a trial build of every page with `scripts/trial-college-3.sh` (the branch itself stays unpublished): the site checker finds
nothing, and about 1,400 pages at phone width and 670 at laptop width opened without an error.
- Wrong keys found and fixed: 9 (General Biology 2; Immunology 7, all `fold(a, b)` written upside down, four of them missed by the chapter's
  reader and found by comparing every calculated key with its explanation; that sweep is now clean in all five courses).
- Percent answers: a key with no unit takes 16% for 0.16 in these five graders. Since 2027-01-02 every college course takes it (`scripts/test/college-percent-grade.test.mjs`).
- Sets too close to our own other courses were the readers' most common find; rewritten. The rewritten sets had no third reader.

**Sources and lookalikes (2026-12-31):** done as far as page reading allowed. Every chapter had a source check, health facts and numbers a key
rests on had a second one. Reports: `docs/college-courses-3-reviews/<key>-*-sources.md`, `*-second-pass*-sources.md`, `lookalikes-a-` and `lookalikes-b-sources.md`.
- Changed: drug and pregnancy wording, dated approvals, Thailand's population table, blood pressure and hormone sets, and problems too close to a
  published one (gazelle, newts, apple grafts: replaced; anemia test: new numbers).
- Not done: most practice data sets were never searched for lookalikes; about half of the problem searches were judged by title; NCBI pages mostly
  refused; many smaller facts rest on Wikipedia or an abstract. Each report lists its own.
- For a person: `docs/college-courses-3-needs-author.md`.
- 2027-01-01: the points in that file are settled or softened, health first; what stays open there is comparing problems with textbooks behind a login.

**Tools (2026-12-31):** 34 built, each reviewed by someone who did not build it, all PASS: General Biology 7, Biostatistics 6, Human Physiology 7,
Ecology 7, Immunology 7. Plans, evidence and what was dropped: `docs/college-courses-3-tools/<key>.md`; brief for more: `docs/college-courses-3-tools.md`.
Nobody used a real phone, a screen reader or a student.
- Found on the way: Play stood still in tools that round to whole steps. Fixed in `K.player` (`assets/course/tool-kit2.js`). It also hits two LIVE
  Premium tools until this branch or that fix is merged: AP Calculus BC `taylor-lab` and AP Psychology `development`.
- Nine courses had Genetics' mauve as their color: fixed in ours. The live `bch.css`, `mbi.css` and `cel.css` still carry `#574A5E`.

**Left, in order:**
1. Olivier looks: names, colors, covers, taglines, rank names, the outline, the tools, and `docs/college-courses-3-needs-author.md`.
2. Launch, on his word only: merge main first (`git fetch --unshallow origin main`), then what `scripts/trial-college-3.sh` does on the branch
   itself, `BROWSER=1 scripts/ci-local.sh`, the database migration, Polar products, `premium.js`, live flags
   ("Launch record" in `docs/college-science-courses.md`). All five are on the sitemap hold list. These five merge before `claude/college-courses-4`.

## Launch record (2027-01-01)

- Olivier, 2027-01-01 10:17 CT: "Yea do everything and make it alll live when it's ready". PR #319, merged that day.
- Migration `2026-12j-college-three.sql` applied to the live database as `2026_12j_college_three`.
- The flagged science points were settled the same day (`docs/college-courses-3-needs-author.md`). Ten drawings had labels moved.
- Premium: $29 a semester (150 days), $49 a year (365), on sale since 2027-01-01 (evening). Polar product ids are in
  `LIVE_PRODUCTS` (`worker/src/premium.js`). The founding 30% off covers every product until January 31, 2027.
- Free: Chapters 1 and 2, all notes, daily practice, one exam, three tools (owner 2027-01-01: one "is too limited").
- Out of the sitemap (`scripts/sitemap-hold.json`) and the ChatGPT app. Owner passes given to Olivier's account.
- Not done: no clinician, dietitian or pediatrician has read the health pages; lookalike searches for written problems
  went by title; no test on a real phone, with a screen reader or with a student.
