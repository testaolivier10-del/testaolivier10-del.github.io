# Tools v2: Biostatistics True n Lab (brief and build notes)

Status file for `biostatistics/tools/true-n-lab.html` (Chapter 3, topic randomization-replication, also nested-random-effects; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 2. Built 2026-12-31; waiting for the independent review.

## The one main idea
**n counts what got the treatment, not what was measured.**

## Research (rule 10)
No interactive tool on this was found: two searches by the planner, one more by the builder (papers, R packages and power calculators only). So there is nothing to compare with. Ours: the treatment does nothing, and yet
the wrong n finds an effect. The evidence that students and scientists struggle (BEDCI 2014, Lazic 2018) is in the plan; the builder did not reopen it.

## The design
- **Picture:** a greenhouse, 30 plants on each side at their real heights. A pack that does nothing hangs in whole chambers on the left; one pack for each unit. Lamps differ, and plants under a bright one grow taller.
- **Main control:** how many chambers a side the same plants are spread over (1, 2, 3, 5, 15, 30). Pots slide, walls change, heights follow.
- Under it two judges test the same plants, one counting plants, one counting chambers: n, p, an alarm lamp, a tray of 100 holes. "Run it 100 times" drops a peg into both for each study; red is a false alarm.
- Quiet: how much chambers differ (0 to 50% of the scatter), Grow again, six examples (also fish in tanks, mice in litters).
- One or two plain sentences under the picture (`K.cause().say`), never saying that the pack works.

## Test yourself (seeded, no limit)
What is n (12 stories, 3 more where each thing was treated alone), Can it be tested, Average then test (t, SE or df), Choose the design (tap a plan to build it), New animal or same again, Find the slip, How often fooled (then 100 studies
run). In What is n, Can it be tested and Find the slip the measured things stand together until the answer; then the walls go up and the packs arrive, so the picture never counts the units first. `?seed=777&type=what` opens one.

## Model
`BstMath.trueNLab`. value = mean + SD (√ICC · chamber + √(1 − ICC) · plant); pooled t from `BstCalc` on 30 against 30, and on chamber means. Moving a knob keeps the drawn luck. False alarms from 20,000 studies a cell, plants
counted: 1 chamber 34 and 59 (ICC 0.1, 0.3), 2: 21 and 42, 5: 11 and 22, 30: 5; chambers counted: 4.7 to 5.2. This agrees with the planner's table. Means, SDs and ICCs are teaching values, and "?" says so.

## Changed from the plan
"One plant per chamber" and the other examples use the same first study, so the change comes from the chambers and not from new luck. The first study is chosen (seed 12): plants are fooled up to 5 chambers. A real first
study would be fooled 6 times in 10; "Grow again" shows that.

## Checks run (2026-12-31)
- `scripts/test/biostatistics-tool-true-n-lab.test.mjs` (10 tests: the notes' trout, the table simulated again) and the validator (200 problems of each of the 7 kinds solved from their words).
- `scripts/tools-v2/true-n-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844), dark and reduced motion at 390 and 1440: drags to both ends, keys, all examples, 100 studies; heights, p-values, trays and
  line worked out again from the plants drawn. No page errors, no sideways scroll.
- Looked at: 390, 768, 1024, 1440; dark at 390 and 1440.

## Open
- No real phone, screen reader or student. "New animal or same again" has only 20 items. "How often fooled" has few different questions (about 50); its pictures differ.
- On a phone the pups and the fish are small. With one unit a side the right tray stays empty.

## Files
`biostatistics/assets/tools/true-n-lab.js`, `.css`, `math/true-n-lab.js`, `biostatistics/data/tools/true-n-lab.json`, `scripts/lib/biostatistics-tool-checks/true-n-lab.mjs`,
`scripts/test/biostatistics-tool-true-n-lab.test.mjs`, `scripts/tools-v2/true-n-lab-sweep.mjs`, `assets/covers/tools/biostatistics/true-n-lab.svg`.
