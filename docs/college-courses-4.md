# Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition (started 2026-12-30)

The status file for all five. A fresh session reads this, `CLAUDE.md` and `docs/college-courses-3.md`, not the chat. Branch `claude/college-courses-4`,
made on top of `claude/college-courses-3` (which is not merged yet: merge that one first).

## Owner brief (2026-12-30)
- Asked Claude to decide on five more courses, was shown these five in this order, and said "Make those".
- The rules of 2026-12-28 still hold: every topic any college would teach, no one college's curriculum copied, one title per course, textbook order bottom up.
- Not asked yet: going live, Premium on sale, the sitemap. Those need his word. All five are on the sitemap hold list.

| Course | Key and folder | Prefix | Chapters, topics |
|---|---|---|---|
| Calculus (Part 1 and Part 2) | `collegecalculus` | `ccl`, `Ccl` | 21, 140 |
| Introductory Psychology | `intropsychology` | `ips`, `Ips` | 15, 130 |
| Sociology | `sociology` | `sgy`, `Sgy` | 22, 144 |
| Developmental Psychology | `developmentalpsychology` | `dvp`, `Dvp` | 20, 139 |
| Nutrition | `nutrition` | `ntr`, `Ntr` | 19, 151 |

`calculus/` and `psychology/` are the AP® courses. Never write there.

## Status (2026-12-30, evening)
Done: all 704 topics (lessons, notes, questions, figures, glossary) and the written problems; every chapter read a second time by a reader who did not write it (reports:
`docs/college-courses-4-reviews/<key>-<chapter>-accuracy.md`); content and map checks clean in all five; trial build of every page, 1,473 pages opened at phone width and one in six at
laptop width with no page error, nothing wider than the screen, no missing file; typed Calculus answers tried in the browser (hyperbolic, `n!`, `forbid`, roots without brackets).
Hidden, unpaid, not merged. Tools: 34 built and reviewed 2026-12-30 (`docs/college-courses-4-tools.md` and one plan per course in `docs/college-courses-4-tools/`): Calculus 7, Introductory Psychology 7, Sociology 6,
Developmental Psychology 7, Nutrition 7; the first of each course is free. Not done: share images, lookalike web searches (readers spent their searches on facts), a person's reads
(`docs/college-courses-4-needs-author.md`). Small look point: the phone header cuts "Introductory Psychology" and "Developmental Psychology" short.

## Go-ahead (2026-12-30, 11:07 CT)
Olivier said "build them all", after being asked whether to use about ten helpers at once, with about the usage of the last five courses. Building only: no launch.

## Work split (one author each; count what is done from `<key>/data/questions/`, not from this list)
About ten authors at a time (two cores). The lead alone changes the topic lists, pushes, and runs page builds. First authors take chapters 1 and 2 of each course and fix the engine.
- Calculus: 1-2, 3-4, 5, 6-7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19-20, 21.
- Introductory Psychology: 1-2, 3, 4, 5, 6-7, 8, 9, 10-11, 12, 13, 14, 15.
- Sociology: 1-2, 3-4, 5-6, 7-8, 9, 10-11, 12-13, 14-15, 16-17, 18-19, 20-22.
- Developmental Psychology: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12, 13-14, 15-16, 17, 18-19, 20.
- Nutrition: 1-2, 3, 4, 5, 6, 7-8, 9-10, 11-12, 13-14, 15-16, 17, 18-19.

## Left, in order
1. Outline check: done 2026-12-30, applied (`docs/college-courses-4-reviews/<key>-outline.md`: what each topic must fold in, order traps). Calculus chapter 21 and Nutrition chapter 17
   are in on the owner's "include every topic" rule: one college of 11 teaches the first in Calculus 2, only nursing courses teach the second.
2. Writing and second read: done 2026-12-30.
3. Trial build and browser pass: done 2026-12-30 (`scripts/trial-college-4.sh`); run again after any change. Share images: at launch (`scripts/build-og-images.mjs`).
4. Tools: done 2026-12-30. Open: no real phone, screen reader or student has tried them; `tool-studio.css` still hides Check in a scroll box under 1000 px in tools that do not override it (live courses too).
5. Olivier looks. Launch on his word only.

## Launch record (2027-01-01)

- Same go-ahead as the five before. PR #320, merged after #319.
- Migration `2027-01a-college-four.sql` applied to the live database as `2027_01a_college_four`.
- These courses took the site past Cloudflare's 20,000 file limit, so a second static Worker (`levlprep-more`) holds the
  free-response and sheet pages: `docs/premium-vault.md`, "File limit".
- Premium: $29 a semester (150 days), $49 a year (365), on sale since 2027-01-01 (evening). Polar product ids are in
  `LIVE_PRODUCTS` (`worker/src/premium.js`). The founding 30% off covers every product until January 31, 2027.
- Free: Chapters 1 and 2, all notes, daily practice, one exam, three tools (owner 2027-01-01: one "is too limited").
- Out of the sitemap (`scripts/sitemap-hold.json`) and the ChatGPT app. Owner passes given to Olivier's account.
- Not done: no clinician, dietitian or pediatrician has read the health pages; lookalike searches for written problems
  went by title; no test on a real phone, with a screen reader or with a student.
