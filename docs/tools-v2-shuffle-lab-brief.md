# Tools v2: Biostatistics Shuffle Lab (brief and build notes)

Status file for `biostatistics/tools/shuffle-lab.html` (Chapter 10, topic permutation-tests, also p-value-meaning and p-value-misreadings; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 3. Built 2026-12-31; waiting for the independent review.

## The one main idea
**A p-value is how often chance alone does this well.**

## Research (rule 10)
- a. StatKey, [Randomization test for a difference in means](https://www.lock5stat.com/StatKey/randomization_1_quant_1_cat/randomization_1_quant_1_cat.html): driven by the builder (1 shuffle, 1,000 more, two tails). Rossman/Chance Comparing Groups: driven by the planner, not opened again.
- b. Smart: one shuffle, then many; original and shuffled groups side by side; tails turn red.
- c. To fix: StatKey opens on 1,000 flights against 1,000, so nothing can be seen to move. Its tails open at 2.5% each and not at the real result, so p must be made by typing the result into a box. The names never move in either tool.
- d. Ours: names fly from pot to pot while no plant changes, and the real gap stands as a gate that the student watches shuffles reach or miss.

The evidence that students struggle (Windish 2007, Tintle 2012) is in the plan; the builder did not reopen it.

## The design
- **Picture:** a garden bench, 16 pots with name tags, plants at their real heights on a cm board, two strings at the two averages. Below, a pile of tiles on a scale of gaps, with gates at plus and minus the real gap.
- **Main control:** Shuffle (or a press on the bench). Tags lift off, mix, land; the strings move; the new gap falls as a tile, red if at least as big as the real one. "100 more" does it fast. "Every deal" lays the exact pile and p.
- Quiet: what the feed adds (0 to 8 cm; with "Every deal" on, gates and p follow the drag), both ways or only taller, Start over, five examples.
- One or two plain sentences under the picture. With a feed that does work and a large p it says that a large p does not show that nothing happened.

## Test yourself (seeded, no limit)
p from a pile, Count every deal (2 to 4 against 3), Smallest possible p, Which pile (four drawn piles), What does p say (one right sentence, three misreadings), What changes p (eight changes; the picture then makes the change).
The pile is not colored and nothing is counted before the answer. Answers may be typed as 0.08, 8% or 2/25. `?seed=4242&type=read` opens one.

## Model
`BstMath.shuffleLab`. Gap = difference of means; every deal counted by adding one plant at a time (whole centimeters, so ties are exact). Checked against listing all deals one by one, and against the notes (snails 4/20, hens 8/462).
Examples: feed adds 4 cm: 414 of 12,870 (0.032); adds 0, same plants: 0.89; same gap of 4.4 cm with wild scatter: 0.35; three against three: never under 0.10; one odd plant: 0.72. All data invented.
From random shuffles p is shown as hits ÷ shuffles, as in the notes; "?" gives the (hits + 1) ÷ (shuffles + 1) form.

## Changed from the plan
The student drags what the feed adds, not single plants: the same plants then show a feed that works and one that does nothing, and the truth is known. One odd plant stays as an example.

## Checks run (2026-12-31)
- `scripts/test/biostatistics-tool-shuffle-lab.test.mjs` (9 tests) and the validator (200 problems of each of the 6 kinds solved from their words, deals listed one by one).
- `scripts/tools-v2/shuffle-lab-sweep.mjs`: 320, 390, 768, 1024, 1440; dark with reduced motion at 390, 768 and 1440; a phone on its side (844). Names, averages, gates, tiles and the line worked out again from the plants drawn.
- Looked at: 320, 390, 768, 1024, 1440; dark at 390, 768 and 1440.

## Open
- No real phone, screen reader or student. On a phone tiles of a full pile are about 3 px wide.
- "Which pile" shows idealized piles, not counted ones; the real pile appears after the answer.

## Files
`biostatistics/assets/tools/shuffle-lab.js`, `.css`, `math/shuffle-lab.js`, `biostatistics/data/tools/shuffle-lab.json`, `scripts/lib/biostatistics-tool-checks/shuffle-lab.mjs`,
`scripts/test/biostatistics-tool-shuffle-lab.test.mjs`, `scripts/tools-v2/shuffle-lab-sweep.mjs`, `assets/covers/tools/biostatistics/shuffle-lab.svg`.
