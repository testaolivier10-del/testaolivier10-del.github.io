# Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition (started 2026-12-30)

The status file for all five. A fresh session reads this, `CLAUDE.md` and `docs/college-courses-3.md`, not the chat. Branch `claude/college-courses-4`,
made on top of `claude/college-courses-3` (which is not merged yet: merge that one first).

## Owner brief (2026-12-30)
- Asked Claude to decide on five more courses, was shown these five in this order, and said "Make those".
- The rules of 2026-12-28 still hold: every topic any college would teach, no one college's curriculum copied, one title per course, textbook order bottom up.
- Not asked yet: going live, Premium on sale, the sitemap. Those need his word. All five are on the sitemap hold list.

| Course | Key and folder | Prefix | Chapters, topics |
|---|---|---|---|
| Calculus (Part 1 and Part 2) | `collegecalculus` | `ccl`, `Ccl` | 20, 130 |
| Introductory Psychology | `intropsychology` | `ips`, `Ips` | 15, 127 |
| Sociology | `sociology` | `sgy`, `Sgy` | 22, 140 |
| Developmental Psychology | `developmentalpsychology` | `dvp`, `Dvp` | 20, 137 |
| Nutrition | `nutrition` | `ntr`, `Ntr` | 18, 143 |

`calculus/` and `psychology/` are the AP® courses. Never write there.

## Status (2026-12-30)
Done: topic lists; the five course shells, hidden and unpaid; identities (colors, covers' words, icons, ranks: all provisional); page wording; calculators;
typed answers in Calculus (`expr` items, any equivalent form), tested in node only.
Not done: every lesson, notes page, question, figure and written problem (0 of 677 topics); no page has been built or opened in a browser.

## Go-ahead (2026-12-30, 11:07 CT)
Olivier said "build them all", after being asked whether to use about ten helpers at once, with about the usage of the last five courses. Building only: no launch.

## Work split (one author each; count what is done from `<key>/data/questions/`, not from this list)
About ten authors at a time (two cores). The lead alone changes the topic lists, pushes, and runs page builds. First authors take chapters 1 and 2 of each course and fix the engine.
- Calculus: 1-2, 3-4, 5, 6-7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19-20.
- Introductory Psychology: 1-2, 3, 4, 5, 6-7, 8, 9, 10-11, 12, 13, 14, 15.
- Sociology: 1-2, 3-4, 5-6, 7-8, 9, 10-11, 12-13, 14-15, 16-17, 18-19, 20-22.
- Developmental Psychology: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12, 13-14, 15-16, 17, 18-19, 20.
- Nutrition: 1-2, 3, 4, 5, 6, 7-8, 9-10, 11-12, 13-14, 15-16, 17-18.

## Left, in order
1. Outline check: the lists were written from course outlines read as search results (`docs/college-courses-4-reviews/outlines.md`), not opened in full. Before writing a
   course, open 5 or more outlines and add what is missing. `scripts/college-courses-4-outlines.py` holds the lists; it refuses to run over a map with concepts.
2. Write every chapter (`docs/college-courses-4-author.md`), then a second read by someone who did not write it (`docs/college-courses-3-reviewer.md`).
3. Trial build of every page (copy `scripts/trial-college-3.sh`), covers, share images. Try one `expr` item in a real browser first.
4. Tools, about eight a course, evidence first (`docs/tools-v2-standard.md`).
5. Olivier looks. Launch on his word only.
