# Tools v2: Introductory Psychology Third Variable Lab (brief and build notes)

Status file for `intropsychology/tools/third-variable-lab.html` (Chapter 2, topic correlational-research, free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 1. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**One cloud of dots can come from three stories. Hold the third thing still and see which survives.**

## Why students struggle (check 1)
Seifert and others 2021 (link in the plan, read by the planner): in 97 advanced psychology students, 48% rated correlational studies as support for
a cause. Drawing other causes helped. The builder did not open the paper again.

## Research (rule 10)
a to c are the planner's, used in the cloud browser on 2026-12-30: McCreary's Correlation vs. Causation (color shows the confounder on the same
dots; nothing is held still), rpsychologist.com/correlation (dots that move smoothly with r; no word on cause), Spurious Correlations (real pairs,
mostly chance). d. Ours lets the student hold the third variable still and watch the link vanish, shrink, turn around or stay, then set one of the two by a coin.

## The design
- **Picture:** the ground is the graph. 48 drawn towns, children, fires, players or streets stand on it: right is more A, up is more B. A signboard holds the
  three stories; each sign changes only when the picture has settled.
- **Tab 1, Hold it still:** a gate with two posts over the five sizes. Things outside sink into mist where they stand. The dotted line is the link over all.
- **Tab 2, Step in:** a coin sets A. Heads and tails walk apart; B follows, or does not. Dashed lines show where each half stands on average.
- **Five cases, each with its own result:** Towns (gone), Reading (part is left), Fires (turns around), Music (stays, a cause), Lamps (stays, yet
  lamps do not bring the dark: the arrow points the other way).
- Under the picture one plain sentence (`K.cause().say`), no pills.

## Test yourself (seeded, no limit)
Find the story (unknown data, gate and coin free to use), Predict r (the gate moves after the answer), Name the third variable, Weigh the evidence, A fair
headline (surveys, self chosen groups, a third variable held still, coins with and without a result), Pick the next step. Every problem has its own
picture, and r in the words is r of the picture. Different ones in 1,200 draws: Find the story over 1,000, Predict r over 800, Weigh the evidence over
600, A fair headline over 400, Name the third variable over 100 (112 exist, before shuffling), Pick the next step about 70: the thinnest.
`?seed=4242&type=mystery` opens one.

## Model (for Sociology and Nutrition)
`intropsychology/assets/tools/math/third-variable-lab.js` has two parts. **Part one, `IpsMath.confounding`, is the model alone**: no words, no case. Copy it as it
stands (change `IpsMath`; it needs only `normal`, `shuffle` and `register`). Part two holds cases, words and problems. In the tool file, the things are drawn in the block
`PAINT` and listed in `HOWBIG` and `LAND`; nothing below that block knows what a town is. A case is one object in `CASES`.
- X = aZ + √(1 − a²)e1, Y = bZ + cX + s·e2; reversed: X from Y. Third variable alone: r = ab over all, about 0 within one step.
- Z has five steps (8, 10, 12, 10, 8 things). Within a step the two noises have mean 0, SD 1 and a correlation of at most 0.12, so eight things show what a large
  group would. "?" says that real groups this small jump more.
- The coin is balanced within each step and tossed again until the halves start within 0.08 SD. "?" says so.
- r is always worked out from the drawn things, weighted by how much of each is there, also in the middle of a change.
- All data invented, and labeled so. No published number is shown in the tool.

## Changed from the plan
48 things in five steps instead of 60 on a scale (one step really holds Z still; 60 cities did not fit a phone). "Shoe size" became "Reading": it would have shown the same as Towns; shoe size
is a question now. Fires got a real effect of engines, since "engines do nothing" would be false. The partial correlation formula is in the model and its test, not on screen.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-third-variable-lab.test.mjs` (8 tests) and the validator (200 problems of each kind, answers found again from the dots).
- `scripts/tools-v2/third-variable-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844 and 667), dark, reduced motion: real drags, arrow keys, each kind wrong
  then right. No page errors, no sideways scroll, no verdict while things still move.
- Looked at beside the flagship's level: 390, 768, 1440, light and dark.

## Independent review (2026-12-30): PASS, after one small fix by the reviewer
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. Each of the five cases at both ends of the gate and with the coin; signs, sentence and r agree, also midway.
- Model redone from the drawn dots (r, the partial correlation, the gap between heads and tails) and from the words: 3,000 problems of each of the six kinds, 0 wrong keys.
- Fixed: plural names took a singular verb ("bakeries follows", "short breaks changes").
- Source opened: Seifert and others 2021. 97 students, 48%, 63%, 37% and 28% falling to 7% all match.
- Not blocking: Name the third variable has 112 problems, Pick the next step few different claims; on a phone the first cue hides part of r until the first drag.

## Open
- No real phone, screen reader or student. On a phone the first cue covers the end of the "up" label until the first drag.
- People in the coin tab crowd together on a phone.

## Files
`intropsychology/assets/tools/third-variable-lab.js`, `.css`, `math/third-variable-lab.js`, `intropsychology/data/tools/third-variable-lab.json`,
`scripts/lib/intropsychology-tool-checks/third-variable-lab.mjs`, the test and sweep above (`scripts/tools-v2/ips-sweep-lib.mjs` is shared by the course's sweeps),
`assets/covers/tools/intropsychology/third-variable-lab.svg`.
