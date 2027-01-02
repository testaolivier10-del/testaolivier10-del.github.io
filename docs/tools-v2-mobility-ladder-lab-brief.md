# Tools v2: Mobility Ladder Lab (brief and build notes)

Status file for `sociology/tools/mobility-ladder-lab.html` (Chapter 9, `social-class`, topic `social-mobility`, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 5. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**Doing better than your parents and moving up the line are two different things.** Growth can lift everyone while nobody passes anyone, and a child can climb and still earn less.

## Why students struggle (check 1: strong that people misjudge mobility, mixed on the direction)
[Davidai and Gilovich 2018](https://dlab.sauder.ubc.ca/sjdm/journal/17/17911b/jdm17911b.html): guesses too high. [Cheng and Wen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6628797): the opposite error, in a national sample. So the tool never says that students
are too hopeful or too gloomy; it shows the number and, beside it, 20 of 100, which is what no effect of birth would give. No study of students mixing up absolute and relative mobility was found (planner). These two were not opened again by the builder.

## Research (rule 10)
| a. In the cloud browser, 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| [Pew, Faces of Economic Mobility](https://www.pew.org/en/research-and-analysis/data-visualizations/2013/faces-of-economic-mobility), used: four menus, then a page for that family type (82% with a higher income than their parents, 47% up the ladder) | Puts absolute and relative side by side, from one group of people | Nothing moves; two numbers with no picture of why they differ; people are sorted by race and family type; the ladder itself is never shown |
| [Opportunity Atlas](https://www.opportunityatlas.org/), opened again: "Explore the data" was still "pending", so not used | Real children followed to adulthood | Needs a place and a map skill; shows where, not what kind of mobility |
| New York Times, Make Your Own Mobility Animation | **Blocked in the cloud browser, not seen** | |

d. Ours lets a hundred children walk to where they stand while the ground itself can rise or sink, so the two numbers part before the student's eyes.

## The design
- **1, Two kinds of climbing:** a hill of five landings. A landing's height is its income, drawn to scale; how far along it lies is its place in line. The parents stand on a tower as high as their own income, and a gold line runs from their feet across the hill: ground above the
  line turns gold. Tap a landing and its hundred children walk. Drag everyone's income from −40% to +50%; when it grows, "Shared alike" or "All to the top". Two counters: earn more (gold), stand higher (blue).
- **2, New kinds of jobs:** workshops on the low ground, offices on the hill, each as wide as its number of jobs. Drag the edge of the hill; a small counter sets how many trade places. A hat shows the parents' job. Green: places added or lost (structural). Violet: trades (exchange).
- **Cases:** the United States (born 1980 to 1982); all incomes rise, nobody passes; an even chance; hard times. Four towns on tab 2.
- People vary in look and are placed by chance; no group is named or drawn as a type. Homes grow with income, nothing else marks a landing.
- Under the picture a plain sentence (`K.cause().say`), no pills; the result is said when everyone has arrived.

## Test yourself (seeded, no limit)
Absolute or relative? (money and place, often pointing different ways), Work out the chances (percent, higher or lower, no effect of birth, times as likely), Move the ground (done on the picture), Read a mobility table (row, column, the group after "of"), New jobs or traded places? (four
questions on one set of numbers), Whose move, and which way? (one life or two generations; up, down, sideways). The picture plays each answer. Over 1,300 different problems in 1,500 draws for every kind. `?seed=78&type=both` opens one.

## Model and accuracy
- **US moves:** Table II of [Chetty, Hendren, Kline and Saez 2014](https://eml.berkeley.edu/~pkline/papers/w19843.pdf), read from the page itself (rows: child, columns: parents). The plan's numbers were right. 9,867,736 children; family income in 2011 and 2012 against 1996 to 2000. Rounded to whole
  children on the picture (largest remainder: 34, 28, 18, 12, 8 from the lowest fifth), decimals behind "?".
- **All incomes are invented,** and the picture says so. The real share who earn more than their parents stands only behind "?": about 90% (born 1940), 50% (1980); 70%, 45% and 33% at the 10th, 50th and 90th percentile; 62% and 80% with other growth
  ([Chetty and others 2017](https://economics.mit.edu/sites/default/files/2023-07/science.aal4617.pdf), page summary).
- Growth: income × (100 + g) / 100, or all of the growth on the top landing (the same total). Structural = change in the number of office jobs; exchange = the rest, in pairs.
- Denmark and Canada are left out, since those studies count in other ways; the notes have them.

## Checks run (2026-12-30)
- Node test (8) and validator (300 problems of each kind solved again from their words and tables, child by child; wrong keys put in on purpose were all caught), `check-sociology-content.mjs`.
- `scripts/tools-v2/sgy-mobility-ladder-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844), 390, 768 and 1440 dark, 390 with motion off. Every country from every landing, growth to both ends, shared alike and all to the top, every town, the edge of the hill
  dragged to both ends, 18 problems wrong then right. The children on the picture are counted again from where they stand and the heights from the incomes. No page errors, no sideways scroll, no problems left.
- Shots looked at: 390, 768, 1440 light and dark, 1024 and a phone on its side, beside the flagship's. Found by looking and fixed: counters off the edge at 768, boards with three lines cut off at 1024 and on a phone on its side, a line name cut at the edge, homes too small to see. Later: a sentence that lost a line changed the height of the picture and cut the walk short; the sweep now checks that the children walk.

## Review (independent, 2026-12-30): PASS
- All 300 sentences of Explore counted again child by child, and 24,000 problems (4,000 of each kind) solved again from their words and tables: 0 disagreements.
- Opened: Table II of Chetty and others 2014 (all 25 cells and the 9,867,736 children are right) and Chetty and others 2017 (50% for 1980, 70, 45 and 33%, 62 and 80% as "?" says; for 1940 it gives 92%, "about 90%" here).
- The known fault is gone: the line grew by 40 px in the middle of a walk at 390, 768 and 1440, and every child arrived; the income knob stays under the finger over its whole track.
- Fixed: a hint and a solution that read "144 = 144" when only one landing counts. Shots at three widths, light and dark: at the flagship's level; on a phone crowds are dense but every number is on them.

## Open
- No real phone, screen reader or student. On a phone the crowds hide most of the homes and workshops, and a green or violet strip shows its number only.
- "All to the top" is an extreme nobody measured; "?" says so.
- "Up" from manual to office work follows pay and respect surveys; "?" says that many manual jobs pay more.

## Files
`sociology/assets/tools/mobility-ladder-lab.js`, `.css`, `math/mobility-ladder-lab.js` (`SgyMath.mobilityLadderLab`), `sociology/data/tools/mobility-ladder-lab.json`, `scripts/lib/sociology-tool-checks/mobility-ladder-lab.mjs`,
`scripts/test/sociology-tool-mobility-ladder-lab.test.mjs`, the sweep above, `assets/covers/tools/sociology/mobility-ladder-lab.svg`.
