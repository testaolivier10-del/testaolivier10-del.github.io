# Tools v2: Biostatistics Shuffle Lab (brief and build notes)

Status file for `biostatistics/tools/shuffle-lab.html` (Chapter 10, topic permutation-tests, also p-value-meaning and p-value-misreadings; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 3. Built 2026-12-31. **Independent review 2026-12-31: PASS**, no fixes needed (see "Independent review" below).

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

## Independent review, 2026-12-31 (reviewer did not build it): PASS, no fixes needed
Driven as a new student at 320, 390, 768, 1024, 1440 and a phone on its side: Shuffle, 100 more, Every deal, Start over, the feed knob, both ways and only taller,
all five examples and all six question kinds. No page or console error, nothing scrolls sideways, the first cue touches no control at any width, and Check sits on
the first screen in every kind. The tool's own sweep (2,160 checks at 390, 768, 1024 and 1440) and its 9 tests pass.

**Model redone.** The reviewer listed every deal independently (C(16,8) = 12,870 of them, and C(6,3) = 20 for the small example) and got each of the brief's five
examples to the digit: the feed that adds 4 cm gives 414 hits of 12,870, p = 0.032; the same plants with no feed 0.888; wild scatter at the same 4.4 cm gap 0.348;
three against three 0.100, which is the smallest it can be; one odd plant 0.719. The picture agrees with that count: the gates stand at ±4.4 cm and the tails it
colours hold the 414.

**Problems redone.** 2,400 problems were re-solved from their own data with separate code: p from the pile, the exact p with every deal enumerated (`all`), the
smallest possible p as 2/C(n, n₁) two-sided and 1/C one-sided (`least`), the gap and SD behind each drawn pile (`which`), the one right sentence about what p means
(`mean`), and the direction each change moves p (`change`). 0 disagreements.

**Sources to open.** None opened by the reviewer tonight (no page reads were available). StatKey, Rossman/Chance, Windish 2007 and Tintle 2012 are taken on the
builder's and planner's word; no number in the tool rests on them, and the notes' own two examples (snails 4/20, hens 8/462) are pinned by the tests.

**Not blocking, for a later round.** The pile of a full deal set is about 3 px a tile on a phone, as the brief says; "Which pile" still shows idealised piles.

## Files
`biostatistics/assets/tools/shuffle-lab.js`, `.css`, `math/shuffle-lab.js`, `biostatistics/data/tools/shuffle-lab.json`, `scripts/lib/biostatistics-tool-checks/shuffle-lab.mjs`,
`scripts/test/biostatistics-tool-shuffle-lab.test.mjs`, `scripts/tools-v2/shuffle-lab-sweep.mjs`, `assets/covers/tools/biostatistics/shuffle-lab.svg`.
