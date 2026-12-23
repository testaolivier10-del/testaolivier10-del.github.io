# Tools v2: AP® Psychology Stats lab (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-psych3`, with Social influence); waiting for the
independent review. Premium, unchanged. Decisions are also in `docs/tools-v2-owner-log.md`; contested points in
`docs/appsych-needs-author.md` (`psych-lean3-v2`).

## The one idea
Drag the data, then read what each statistic tells you (CED topic 0.x research methods, statistics). Six tabs: Center
(mean, median, mode on a dot plot of nine scores), Spread (range and standard deviation), Skew (forty scores, a
handle that stretches a tail; which measure moves), Normal curve (percentiles and z scores on a chosen scale),
Correlation (a scatter whose r you drag; a third variable; correlation is not causation) and Significance (two groups,
their difference, group size and the p value in plain AP® terms, with effect size).

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Center (opens here; `#center`) | Nine dots on a number line, the mean as a balance point, the median and mode marks, the numbers board | Drag any dot (arrow keys too); tap "Change the data set". Every number on the board is computed from the drawn dots | tabs |
| Explore, Spread (`#spread`) | The same nine dots with the range bar and the ±1 SD band | Drag any dot; the range and SD follow (SD divides by n, said in "?"); "Change the data set" | tabs |
| Explore, Skew (`#skew`) | A histogram of 40 scores, mean and median marks | Drag "Stretch the tail: left or right"; the mean moves toward the tail more than the median | tabs |
| Explore, Normal curve (`#normal`) | The bell curve with ±1, 2, 3 SD marks on a test's scale | Drag "Your score"; tap "Change the test". z and percentile follow | tabs |
| Explore, Correlation (`#corr`) | A scatter of two named variables, an r gauge | Drag "Correlation coefficient r" (the gauge); tap "Change the two variables"; tap "Show a third variable that could cause both" | tabs |
| Explore, Significance (`#sig`) | Two groups of dots, their means, the difference, p, the verdict and the effect size words | Drag "Difference between the group means"; tap "People per group" | tabs |
| Test yourself | The drill, 9 kinds with the picker | as in every AP® Psych tool | "Explore" (top bar) |
| "?" | Show me how, formulas in words, the teaching model notes, sources | | close or Esc |

## Explore against Test yourself
Kinds (all contexts list `types`): rule (68 95 99.7), between, zcompare, center, outlier, scatter, spread (new), skew
(new), signif (new). Record ids `stats-lab:<context>:<step>`; old ids kept.

## What moved
The old scene switch, sliders and selects became the dragged dots, people and points. The outlier kind now asks which
measure moved more or which best describes the data; the scatter kind asks a claim, a third variable or the
experiment that could test cause; rule and between use more scales and ±3 SD marks.

## Pool sizes (`scripts/test/appsych-tool-depth3.test.mjs`, 1,200 seeds)
| Kind | Distinct problems | Distinct answers | Floor in the test |
| --- | --- | --- | --- |
| rule | 390 | 108 | 330 / 90 |
| between | 208 | 13 | 175 / 11 |
| zcompare | 240 | 60 | 200 / 50 |
| center | 3,596 | 1,797 | 3,000 / 1,500 |
| outlier | 3,600 | 946 | 3,000 / 800 |
| scatter | 3,597 | 39 | 3,000 / 33 |
| spread | 3,600 | 384 | 3,000 / 320 |
| skew | 5,890 | 5 | 5,000 / 5 |
| signif | 408 | 12 | 340 / 10 |
No key is the unique longest or shortest option more than 30% of the time (cap 40%).

## Accuracy
Every number on screen is computed from the drawn data. Teaching models (significance, SD by n, skew shapes) are named
in "?" and in `docs/appsych-needs-author.md` (`psych-lean3-v2`).

## Decisions made for the owner
See the 2026-12-23 rows in `docs/tools-v2-owner-log.md`.

## Checks (2026-12-23)
Sweep `scripts/tools-v2/appsych-stats-lab-sweep.mjs` at 1440 and 390, light and dark: 82 states, 1,212 checks, 0
failures. Tests, content check, check-site, check-weight, check-tool-use and check-legibility: clean.

## Not happy with
The skew kind has 5 answers (shape and mean above, below or about the same as the median), deep in data but narrow in
keys. Significance uses a normal approximation, not a t test.
