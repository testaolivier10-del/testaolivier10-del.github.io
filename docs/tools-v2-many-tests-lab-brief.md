# Tools v2: Biostatistics Many Tests Lab (brief and build notes)

Status file for `biostatistics/tools/many-tests-lab.html` (Chapter 12, topic multiple-testing, also p-hacking-reproducibility and post-hoc-planned; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 6. Built 2026-12-31; waiting for the independent review.

## The one main idea
**Look often enough and chance hands you a “finding”.**

## Research (rule 10)
- a. Montagnese, [Multiple comparisons](https://marcellamontagnese.github.io/teaching-open-science-lab/multiple_comparisons_simulation.html): driven by the planner, opened again by the builder. Stefan and Schönbrodt, [ShinyPHack](https://shiny.psy.lmu.de/felix/ShinyPHack/): opened by both, not driven.
- b. Smart: results turn up one after another, and the count is set beside the chance of at least one. The second sorts the ways people get there.
- c. To fix: the first shows numbers with no study behind them and ends at the problem. The second starts with pages of text and has twelve menu entries.
- d. Ours: the student hunts and gets a headline, then learns what it was worth, and then tries three fair ways on the same kind of data.

The evidence (Zgraggen 2018, Stefan and Schönbrodt 2023) is only fair, is in the plan, and was not reopened. No study of students on corrections was found.

## The design
- **Tab 1, Open drawers.** A herb cabinet. Each drawer is one small test: 8 seedlings with tea in amber pots, 8 with water in blue ones, and its p-value. Main act: tap drawers (or “Open all”). The first p below 0.05 makes the front page of The Daily Sprout. When all are open the truth comes out: every pot got plain water. Then 100 small cabinets show how many like this one have a false alarm. Quiet: how many drawers, 1 to 30. Examples: one, five, twenty, twenty groups (one herb, cut into groups: “Sage works on Sundays”).
- **Tab 2, Be fair.** The p-values of a cabinet as stakes in a bed, smallest first. Main control: the beam that is laid over them: none, Bonferroni (flat), Holm (steps, faded after the first that fails), Benjamini-Hochberg (a ramp). Whoever passes gets a ribbon and stands on the list. “Lift the curtain” shows which effects are real (flowers) and which are false alarms (plum crosses). A stake can be tapped and dragged. Examples: the notes' ten markers and skin cream, five real of 20, nothing real.
- One or two plain sentences under the picture.

## Test yourself (seeded, no limit)
At least one, How many false alarms, Mark who passes (tap the stakes), Beams and adjusted p, Which method, Count the hidden tests, What is on the list (share of false findings, and the false discovery rate).
Before the answer the drawers are shut, no beam lies over the stakes, and where tests are to be counted only one drawer is shown. `?seed=4242&type=mark` opens one.

## Model
`BstMath.manyTestsLab`. A drawer: heights from a normal curve (mean 12 cm, SD 2), pooled t-test from `BstCalc` on the heights that are drawn. Real effects in tab 2 add 3.4 cm (power about 0.89).
1 − (1 − α)^m from `BstCalc.familyError`. Bonferroni, Holm and Benjamini-Hochberg were tested against separate code on 3,000 random lists, and against the notes (cream 1 and 4, markers 6, 1, 1 and 3). In 600 cabinets 5% of null p-values fall below 0.05.
All data invented. “?” says that real tests are often linked, which lowers the chance of at least one.

## Changed from the plan
- The rail ends at 30 drawers, not 100: more could not be tapped on a phone.
- “How many effects are real” is not a control but a choice of examples in tab 2, so that tab 1 has one message: nothing was real.
- “Hidden outcomes” became “Twenty groups” and the problem kind “Count the hidden tests”.
- For the notes' two lists, which effects are real was made up; “?” says so.

## Checks run (2026-12-31)
- `scripts/test/biostatistics-tool-many-tests-lab.test.mjs` (8 tests) and the validator (200 problems of each of the 7 kinds solved from their words).
- `scripts/tools-v2/many-tests-lab-sweep.mjs`: 390, 768, 1440; dark with reduced motion at 320, 390, 768, 1024, 1440; a phone on its side (844).
- Looked at: 390, 768, 1024, 1440, 844 by 390; dark at 390 and 1440.

## Open
- No real phone, screen reader or student.
- In small drawers two plants stand for the two averages, not all 16.
- “Which method?” has about 90 different questions from 10 stories, “What is on the list?” about 140.

## Files
`biostatistics/assets/tools/many-tests-lab.js`, `.css`, `math/many-tests-lab.js`, `biostatistics/data/tools/many-tests-lab.json`, `scripts/lib/biostatistics-tool-checks/many-tests-lab.mjs`,
`scripts/test/biostatistics-tool-many-tests-lab.test.mjs`, `scripts/tools-v2/many-tests-lab-sweep.mjs`, `assets/covers/tools/biostatistics/many-tests-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that did not build it, in Chrome at 390 (touch, light and dark) and 1440 (light and dark).
- **Model redone** with separate code: the t-test of 780 drawers with an own t distribution (largest difference 3e-11), 5.2% of 7,980 null p-values below 0.05, Bonferroni, Holm and Benjamini-Hochberg on 4,000 random lists and on the four examples: 0 disagreements.
- **3,500 problems, 500 of each kind, solved from their words: no wrong key.** One fault fixed: in *At least one* with few tests or a small α, adding up α came so close (10 against 9.75%) that this very mistake was marked right. Such numbers are no longer drawn.
- **Fixed, rule 14:** after *What is on the list?* the legend counted plants (30 found, 3 false alarms) while the solution counted tests (60 and 5). It counts tests now.
- `many-tests-lab-sweep.mjs`: 390 and 1440, light, and dark with reduced motion: 1,274 checks each, 0 problems. The 8 tests pass. All four steps of the tour, a drawer by touch and by Enter.
- The picture is at the level of the flagship; the headline, then "every pot got plain water", is the idea in one act.
- Not blocking: on a phone the "false alarm" band covers the name of that drawer.
