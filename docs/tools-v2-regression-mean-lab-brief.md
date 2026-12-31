# Tools v2: Introductory Psychology Regression to the Mean Lab (brief and build notes)

Status file for `intropsychology/tools/regression-mean-lab.html` (Chapter 2, topic confounds-bias, also therapy-effectiveness; Premium). Standard:
`docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 5. Built 2026-12-30; independent review 2026-12-30: PASS (below).

## The one main idea
**Pick people at their worst and they improve with no help at all, because part of a bad score is luck, and luck is dealt again.**

## Why students struggle (check 1)
Nisbett, Krantz, Jepson and Kunda 1983 (link in the plan, read by the planner, not opened again): of Michigan introductory students without experience in the field, 31% chose
the chance explanation for a first impression that did not last.

## Research (rule 10)
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| OnlineStatBook, Regression Toward the Mean (opened twice in the cloud browser: eleven paragraphs show, the simulation never started) | A cutoff that you drag; true score and luck kept apart | Read its text only: seven colors, two graphs, no treatment |
| Deleetdk, regression_towards_the_mean (only its code was read; no running copy found) | One slider for reliability | Two scatter plots and a table; nobody is picked, nothing is sold |
| Colorado State, webR tutorial | | Gone (404) |

So no existing tool could really be used; only these were found. d. Ours sells useless socks, shows them "working", then shows the luck and the fair test that finds them out.

## The design
- **Picture:** 80 people on a hill, each at the height of today's score, under rain at the top. A stall sells lucky socks; its seller draws the wrong conclusion, the line under the picture the right one.
- **Main control:** a rope. Everybody above it is picked and gets striped socks. Let go, and a week passes: all walk to their new heights, day by day.
- **On the ruler:** the average of the picked today and now, with an arrow. A dotted line is everybody's average (it stays at 5.0).
- **Show the luck:** a flag at each picked person's usual level and a string up or down to where they stand.
- Quiet: Another week, and a slider from all luck to no luck.
- **Tab 2, Make it fair:** a coin gives the socks (or a real cure) to half of the picked. Both arrows go down; a bracket marks the gap.
- **Presets:** Worst days, Everybody, No luck, Praise or scold (two ropes: the best get worse, the worst get better).

## Test yourself (seeded, no limit)
Predict the next score, Cure or falling back or both (two groups with numbers), Which group moves most (distance against steadiness), Find the fair test, Falling back or not (four kinds of
story), How steady is the score. After an answer the same hill runs the week with the numbers of the problem. `?seed=4242&type=cause` opens one.

## Model
`IpsMath.regressionMeanLab`. First scores: the 80 middle values of a normal curve, mean 5, SD 1.7 points. Usual level u = ρz + √(ρ(1 − ρ))a; second score u + √(1 − ρ)e. a and e are made to have
no correlation with z or each other, so the whole group keeps its mean and SD and the correlation is exactly ρ. The expected second score of any group is ρ times its first distance from the mean.
The real cure takes 2 points off. Invented, and "?" says so. The luck shown is a typical one: among many deals the tool takes one near the expected value (Another week allows more scatter).
Real numbers on "?":
- Serrano and others 2017, https://pmc.ncbi.nlm.nih.gov/articles/PMC5628086 (read through a page summary): 829 people with chronic migraine went from 19.77 to 14.61 headache days in three months, 7,759 others from 3.98
  to 4.14. An observational web survey, not a trial. Its authors name regression to the mean as one reason for high placebo rates and do not say how large its share is; neither do we.
- The flight instructors: Tversky and Kahneman, https://assets.cambridge.org/97805212/84141/excerpt/9780521284141_excerpt.pdf (page summary).

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-regression-mean-lab.test.mjs` (10 tests: 400 deals for every kind of group against ρ times the first score) and the validator (200 problems of each kind solved again
  from the numbers or words of the text; the numbers on the picture against the people drawn).
- `scripts/tools-v2/regression-mean-lab-sweep.mjs`: 320, 390, 768, 1024 and 1440, 390, 768 and 1440 dark with motion off, a phone on its side (844 and 667): the rope to both ends, the slider, every preset, both cures, keys, quick taps, two
  problems of each kind. After the last changes run again at 390, 1024 and 1440 with motion off: 426 checks, no problems. No page errors, no sideways scroll, no verdict while people walk.
- Looked at: 390, 768, 1024 and 1440, light and dark.

## Decided for the owner
No depression and no named treatment, only headaches, throws and everyday scores. The seller's boast stands on the picture as a boast. Height as a "steady measure" (plan) became the slider's end "no luck".

## Independent review, 2026-12-30: PASS after fixes
- Driven at 390, 768 and 1440, light and dark, with and without motion, 844 by 390, and real 60 step drags of every knob at 1024 by 768, 1280 by 720 and 1440: every drag reached both ends and none died.
- **Fixed, same in the three tools of this round:** under 1280 px the picture changed its height when the sentence grew a line (now two lines are kept); at 900 by 700 Check sat in the dock's scroll box; with reduced motion the
  first cue was cut off at the edge of the picture, because the kit measures it while the site's 0.01 ms transition still runs (`.tk2-cue` in `tool-kit2.css` could get `transition:none` for every tool).
- **Fixed here:** "Show me how" said that nearly all of the picked stand above their flags, but showed it a week later, when about half do. It now asks the student to switch between the two days. On a phone the average touched the ruler's numbers.
- Model redone with the reviewer's own code: over 1,194 deals the mean stays within 0.02 SD, the correlation within 0.03 of what is set, the SD within 0.08 (the hill's top and foot cut off the farthest people when all is luck). Of the 11 picked,
  93% had bad luck on the day and 50% a week later. 3,000 problems of each of the six kinds solved again from the words: 0 disagreements.
- Opened (page summaries): Serrano 2017 (829 and 7,759 people; 19.77 to 14.61, 3.98 to 4.14; web survey, no trial) and the Tversky and Kahneman excerpt. Both match "?".
- Nothing casts doubt on therapy: the cure tab and "?" say that many treatments beat the comparison.

## Open
- No student, real phone or screen reader. On a phone the hill is about 580 px tall and needs a short scroll.
- People stand close together around the average on a phone.
- The stories of "Falling back or not" are 10 (each in up to three versions) and 6 steady ones; numbers change every time.

## Files
`intropsychology/assets/tools/regression-mean-lab.js`, `.css`, `math/regression-mean-lab.js`, `intropsychology/data/tools/regression-mean-lab.json`, `scripts/lib/intropsychology-tool-checks/regression-mean-lab.mjs`,
`scripts/test/intropsychology-tool-regression-mean-lab.test.mjs`, `scripts/tools-v2/regression-mean-lab-sweep.mjs`, `assets/covers/tools/intropsychology/regression-mean-lab.svg`.
