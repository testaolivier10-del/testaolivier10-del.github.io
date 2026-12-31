# Tools v2: Biostatistics Odds Lab (brief and build notes)

Status file for `biostatistics/tools/odds-lab.html` (Chapter 5, topic odds-odds-ratio, also risk-ratio-difference, cohort-case-control and logistic-odds-ratios; Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 4. Built 2026-12-31; waiting for the independent review.

## The one main idea
**One odds ratio means a smaller and smaller risk ratio as the outcome gets common.**

## Research (rule 10)
- a. Prytherch, Colorado State, [Odds ratio vs relative risk](https://csu-statistics.shinyapps.io/OR_and_RR/): driven by the planner; opened again by the builder, its controls loaded but its graphs did not within the look. No second good one was found by the planner.
- b. Smart: hold the odds ratio and move the baseline.
- c. To fix: seven choices named like “P(present | non-exposed)”, no people or animals, and nothing on why odds are used.
- d. Ours: the same control on two flocks that can be counted, both ratios on one ruler, and a second tab where the odds ratio is the only one that survives.

The evidence that students struggle (Windish 2007, Kim 2012, George 2020) is in the plan; the builder did not reopen it.

## The design
- **Picture:** a shore, two flocks. Ill birds sit on nests, well ones stand and peck. Over each flock its risk (ill of all) and odds (ill to well). Under them one ruler of ratios with two pegs.
- **Tab 1, Follow two flocks.** Main control: how many in 100 fall ill without the germ (1 to 90). The odds ratio is held (quiet: 0.2 to 10). Birds sit down one after the other, the risk ratio slides toward 1, the odds ratio stands. Examples: rare, 1 in 10, half, it protects, no effect.
- **Tab 2, Start from the ill birds.** 20 ill birds; main control: 1 to 10 healthy birds for each. They fly in, the made up “risk” ratio (gray, in quotation marks) slides, the odds ratio stands. Quiet: how many of the 20 met the germ. Opens on the notes' pigeon numbers (OR 6).
- One or two plain sentences under the picture.

## Test yourself (seeded, no limit)
Risk and odds (both ways), Ratios from a table, From odds ratio to risk, Is the headline right (rare, common, or no baseline given), What can this study give, What moves, From a regression (e to the coefficient, one step or several).
What is asked for is not shown before the answer: hidden flocks stand well and the ruler is empty. Then the birds sit down and the pegs appear. `?seed=4242&type=table` opens one.

## Model
`BstMath.oddsLab`; ratios from a table come from `BstCalc`. odds₁ = OR × p₀ ÷ (1 − p₀), p₁ = odds₁ ÷ (1 + odds₁). Whole birds are drawn, the numbers over them are exact, and “?” says so.
Tab 2: 1 in 5 healthy birds met the germ, so every flock is whole. Tested against the notes (pillow 1.5 and 3, pigeons 6, dogs 2.7, well water 0.47 falling to 0.31). All data invented.

## Changed from the plan
The two stacks under each flock became two labels and the way the flock stands (ill on the left). Tab 2 keeps the same shore and ruler, so the second idea needs no new picture. The examples “pillow trial” and “half” are the same numbers, so there is one.
“From a regression” was added for topic 16.7.

## Checks run (2026-12-31)
- `scripts/test/biostatistics-tool-odds-lab.test.mjs` (8 tests) and the validator (200 problems of each of the 7 kinds solved from their words).
- `scripts/tools-v2/odds-lab-sweep.mjs`: 320, 390, 768, 1024, 1440; dark with reduced motion at 390, 768 and 1440; a phone on its side (844). Every drawn bird counted; risks, ratios, pegs and the line worked out again.
- Looked at: 320, 390, 768, 1024, 1440; dark at 390, 768 and 1440.

## Open
- No real phone, screen reader or student. On a phone birds are about 20 px, and about 15 px with ten healthy birds for each ill one.
- “From a regression” has about 150 different questions, “Is the headline right” about 250.

## Files
`biostatistics/assets/tools/odds-lab.js`, `.css`, `math/odds-lab.js`, `biostatistics/data/tools/odds-lab.json`, `scripts/lib/biostatistics-tool-checks/odds-lab.mjs`,
`scripts/test/biostatistics-tool-odds-lab.test.mjs`, `scripts/tools-v2/odds-lab-sweep.mjs`, `assets/covers/tools/biostatistics/odds-lab.svg`.
