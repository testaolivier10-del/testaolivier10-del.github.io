# Tools v2: Nutrition Confounder Lab (brief and build notes)

Status file for `nutrition/tools/confounder-lab.html` (Chapter 1, topic nutrition-research, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/nutrition.md`, pick 4. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**A habit that goes with both the food and the disease can make a link that the food did not cause. Compare like with like, or let chance choose.**

## Why students struggle (check 1) and why a tool (check 2)
Seifert 2022 (PMC8755867, read by the planner): of 97 advanced psychology students 34% could offer only one other explanation for a link; drawing causes helped. They were not nutrition students.
Check 2: sorting the people and seeing the gap vanish is something to do.

## Research (rule 10; done by the builder in the cloud browser, 2026-12-30)
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| Confounding vs Effect Modification (knowledgesynthesis.github.io/conf_effect_mod): its Definitions, Visual and Calculator tabs | A small diagram of the two links; tells bias apart from a real difference between groups | Tabs of text and a table to type into; nothing can be sorted; no people |
| Simpson's Paradox visualiser (davidfreeborn.github.io): opened, sliders read, not moved | Groups in color with their own lines and the pooled line against them | Sliders with names such as "Y drop per group"; no story; only the case that turns around |

d. Ours: the student sorts 200 people by a habit, sees whether the link survives, then lets chance deal the diets to the same people.

## How it differs from the two sister tools
Introductory Psychology: a cloud of dots, r, a gate and a coin. Sociology: two crowds in a town square, a slider for the mix. Here: a cohort on a hillside, risks and risk ratios, three habits to try of which one matters
(or none), a step on the way with the same numbers as a confounder, and trials of three sizes. No case is shared.

## The design
- **Picture:** a terraced hillside over a bay. Left of the steps one diet, right the other. Orange shirts got the disease and stand next to the steps; bars in the stone walls give the same shares.
- **Tab 1, People choose.** Sort by one of three habits: those who have it put on a purple cap and climb to an upper terrace, whose wall rises. Same button again: all back together.
- **Five studies:** No dessert (link gone), Sun beans (turns around), Fern soup (part is left), Ginger kelp (stays), Salty snacks (gone, yet blood pressure is a step on the way).
- **Tab 2, Let chance choose.** Deal to 20, 200 or 20,000 people. Each deal leaves a mark on a line of gaps, so luck can be seen to shrink.
- One plain sentence under the picture. While people walk it only says what is happening; numbers come when they stand.

## Test yourself (seeded, no limit)
Find the hidden habit (sort freely, then answer; may be none), Risk inside a group (from a table of counts), What sorting does (from a table of percents), Confounder or not (both, one, the other, or a step), A fair headline
(watched, sorted, trial, trial without a gap), Cause or luck (how often 1,000 reshuffles give the gap). `?seed=4242&type=find` opens one.

## Model
- Taken over from `IpsMath.confounding`: a third thing moves both, hold it still, read gone, less, same or turned, then set one by chance. Rewritten for yes or no: counts and risks in place of r.
- 100 people a group with exact counts: share with the habit × risk by habit and diet. Two more traits are dealt evenly among sick and well, so they leave the gap within 4 points.
- Trials: the same people are shuffled and their risk follows from habit and diet. A step on the way is worked out again from the diet dealt. 20,000: counts with binomial luck; the picture shows 200 in the same shares.
- Cause or luck: exact chance of a gap at least that large among all ways to split the same sick people.
- All numbers are invented and said to be. Real risks are far lower; "?" says so.

## Checks run (2026-12-30)
- `scripts/test/nutrition-tool-confounder-lab.test.mjs` (8 tests): the people counted by hand; the mean and the spread of thousands of trials against the risks behind them; the chance of luck counted a second way and by
  20,000 shuffles; 500 problems of each kind solved again. It found trials that said "less than once in 1,000" when luck gives such a gap about 13 times in 1,000; fixed.
- Chrome at 320, 390, 768, 1024 (reduced motion), 1440 and a phone on its side, light and dark: every sort of every study and every trial size, with shirts, caps and sides counted from the picture against the bars; keys; every kind
  of problem wrong then right at 390 and 1440; "?" and the tour. No errors, no sideways scroll.

## Independent review (2026-12-30): PASS, after one small fix made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds of each of the six kinds; people, tables and ratios counted again, the chance of luck worked out exactly: 0 wrong keys. In 2 of 4,000 Find problems a harmless habit moves the ratio by more than an eighth through small numbers; the gap is still there in both rows, and the key is right.
- Fixed: at 768 a table with four answers hid the Check button in a scroll box.
- Source opened (page summary): Seifert 2022 (97 students, 34% with only one other theory). It matches.
- Not blocking: Confounder or not and Cause or luck are long to read; before the answer the orange shirts can be counted.

## Open
- Before the answer the orange shirts are already there, so a patient student could count them.
- Texts of Confounder or not and Cause or luck are long (about 60 words). On a phone 200 people walking run at about 10 frames a second with the processor slowed four times.
- No real phone, screen reader or student.

## Files
`nutrition/assets/tools/confounder-lab.js`, `.css`, `math/confounder-lab.js`, `nutrition/data/tools/confounder-lab.json`, `scripts/lib/nutrition-tool-checks/confounder-lab.mjs`, the test above, `assets/covers/tools/nutrition/confounder-lab.svg`.
