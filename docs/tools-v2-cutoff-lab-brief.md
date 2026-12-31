# Tools v2: Biostatistics Cutoff Lab (brief and build notes)

Status file for `biostatistics/tools/cutoff-lab.html` (Chapter 5, topic roc-likelihood-ratios, also sensitivity-specificity and predictive-values; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 5. Built 2026-12-31; waiting for the independent review.

## The one main idea
**Moving the line trades missed cases for false alarms; only a better test cuts both.**

## Research (rule 10)
- a. Sarma, [Sensitivity and specificity](https://anishsarma.github.io/senspec/index.html): driven by the planner, opened again by the builder. Bajaj, [ROC 1D demo](https://nikeshbajaj.github.io/teaching/demos/ML/roc_v3.html): opened by the planner only.
- b. Smart: the line and the point on the curve move together, and a second control makes the test itself better.
- c. To fix: the axes and formulas come first, the groups are two curves, and nothing says why one mistake could be worse than the other.
- d. Ours: a rope through two lanes of people you can count, mistakes marked on the people themselves, and a second tab where the same rope meets another crowd.

The evidence (Windish 2007, Whiting 2015) is in the plan and was not reopened. It covers specificity and the chance after a result. That students struggle with the cutoff itself is still our guess.

## The design
- **Picture:** a clinic hall with a floor scale from 0 to 10. 50 healthy people in teal stand in the back lane, 50 ill ones in rust in the front lane. Whoever stands past the rope holds a card. A plum edge marks a mistake. On the wall a screen.
- **Tab 1, Move the rope.** Main control: the rope (0 to 11, so that everybody or nobody is positive at the ends). It can be taken at the knob or anywhere along its length. The screen draws the ROC curve as the rope visits each place. Quiet: how good the test is, five steps; people walk to their new scores. Examples: best balance, miss nobody, no false alarms, useless test, better test.
- **Tab 2, Who comes in?** Main control: how many in 100 are ill (1 to 50). 10,000 people come in, one figure is 100 of them. Sensitivity and specificity stand still. The screen shows 100 positive results as 100 people, and how many are really ill. The rope still moves. Examples: whole town 1%, family doctor 10%, special clinic 40%, as in the notes.
- Under the picture: what the last move did ("You moved the rope down. It finds 5 more ill people and also gives 9 healthy people a false alarm.").

## Test yourself (seeded, no limit)
Read the floor, Set the rope (four kinds of goal, answered by dragging), Which way to move it, Rope and curve (pick the point, or drag the rope to the ring), Likelihood ratios, After a result (by odds or by counting), Who comes in, Area as pairs.
What is asked for is not shown first: no counts in the heads, no dot on the curve, gray people on the screen. `?seed=4242&type=set` opens one.

## Model
`BstMath.cutoffLab`. The five tests are normal score curves (spread 1.55 healthy, 1.8 ill; gaps 0, 1.2, 2.4, 3.7, 5.2) cut into 50 equal slices, one person each, rounded to whole scores. Areas from the people: 0.50, 0.68, 0.84, 0.93, 0.98.
Counts, rates, curve and area all come from the same people. Tested against the notes (swab, breath test, apnea 40% to 80% and 23%, town 15%) and `BstCalc.ppv` and `npv`. All data invented; “?” says so, and that this is no test for the reader.

## Changed from the plan
- The apnea questionnaire of the notes is not an example here: its percentages need 100 people a lane, too small on a phone. Its worked problems are test cases of the model instead.
- Two lanes, not one mixed queue: each number looks at one group only, and that is now visible.
- The Positive Screen idea (tab 2) was drawn new: same rope, 100 results on a screen. No code was copied.

## Checks run (2026-12-31)
- `scripts/test/biostatistics-tool-cutoff-lab.test.mjs` (8 tests) and the validator (200 problems of each of the 8 kinds, solved from their words and from the people on the floor).
- `scripts/tools-v2/cutoff-lab-sweep.mjs`: 390, 768, 1440; dark with reduced motion at 320, 390, 768, 1024, 1440; a phone on its side (844).
- Looked at: 390, 768, 1024, 1440, 844 by 390; dark at 390, 768 and 1440.

## Open
- No real phone, screen reader or student.
- With 1 ill in 100 a single figure stands for all of them, so it cannot show a sensitivity of 88%. The numbers do, and “?” says it.
- “Which way to move it?” has 12 stories; the counts in them are random.

## Files
`biostatistics/assets/tools/cutoff-lab.js`, `.css`, `math/cutoff-lab.js`, `biostatistics/data/tools/cutoff-lab.json`, `scripts/lib/biostatistics-tool-checks/cutoff-lab.mjs`,
`scripts/test/biostatistics-tool-cutoff-lab.test.mjs`, `scripts/tools-v2/cutoff-lab-sweep.mjs`, `assets/covers/tools/biostatistics/cutoff-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that did not build it, in Chrome at 390 (touch, light and dark), 768, 1024 and 1440.
- **Model redone** with separate code: the areas of the five tests from all 2,500 pairs (0.50, 0.68, 0.84, 0.93, 0.98), counts, rates, ratios and chances after a result.
- **4,000 problems, 500 of each kind, solved from their words and from the people on the floor.** For *Set the rope* every place was tried: all that meet the words are accepted, no other. Two faults, both fixed:
  - *After a result*: 7 of 500 refused an honest whole percent (17 for 17.4), because the key came from the unrounded ratio and not from the one in the question.
  - *Rope and curve*: 24 of 500 told the student "too far to the left" of a point that lies straight below or above. The words now say which way it is off.
  After that: 0 wrong.
- **Fixed:** the brass balls of the rope stood behind the words of both lanes when the rope was low.
- `cutoff-lab-sweep.mjs` after the fixes: 390 and 1440, and 768 and 1024 dark with reduced motion, 1,636 checks each, 0 problems. The 8 tests pass. Tour, touch drag of the rope itself and dark looked at.
- The picture is at the level of the flagship: people who can be counted, mistakes marked on them, the curve drawn by the rope.
