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
Then tools, covers, the lead's trial build of every page, and the owner looks. About ten authors at a time (two cores).
- Ecology, chapters: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12, 13-14, 15-16, 17-18, 19.
- General Biology, chapters: 1-2, 3-4, 5-6, 7-8, 9 and 12, 10-11, 13-14, 15-16, 17-18, 19-20, 21-22, 23-24, 25-26, 27-28, 29-30, 31-32, 33-34, 35-36.
- Biostatistics, chapters: 1-2, 3-4, 5-6, 7, 8, 9-10, 11, 12-13, 14-15, 16-17, 18.
- Immunology, chapters: 1-2, 3 and 5, 4, 6-7, 8-9, 10, 11 and 13, 12 and 15, 14, 16-17, 18-19, 20.
- Human Physiology, chapters: 1-2, 3-4, 5-6, 7-8, 9-10, 11, 12, 13, 14-15, 16, 17-18, 19-20, 21-22.

Outlines (2026-12-28), from public syllabi of 14 to 18 colleges each: General Biology 36 chapters and 182 topics, Biostatistics 18 and 110, Human Physiology 22 and
140, Ecology 19 and 115, Immunology 20 and 117. 664 topics. Sources and close calls: `docs/college-courses-3-reviews/<key>-outline.md`.

## Not done by design tonight, for a new session (2026-12-29)
- **Lookalike search:** the authors searched only a few data sets and written problems, mostly by result titles. The session's search limit (1,000) ran out at about 00:10. Each self report and accuracy
  report lists what was not searched. Do this pass before launch, written problems first.
- **Facts from memory:** listed the same way ("Needs a source").

## Progress (2026-12-29, 00:35)
Written: Biostatistics complete; the other four within a few topics of complete (count `<key>/data/questions/`). Second read: Biostatistics complete, no wrong keys; the others under way (a chapter is
read when `docs/college-courses-3-reviews/<key>-<chapter>-accuracy.md` exists).
Next, in order: 1. finish writing and reading. 2. Percent answers: fixed in the five graders (`<px>-grade.js`): a key with no unit takes 16% for 0.16. The six live college courses still refuse it; not touched, ask Olivier. 3. Course wide order check. 4. Covers, tools, trial build of every page. 5. The searches listed above. 6. Olivier looks, then decides about going live.
