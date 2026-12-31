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

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark, motion on and off.

- **Model redone.** The seven kinds were re-solved in Python from the words a student reads (counts parsed out of each problem text, odds and risks built again from first principles, `exp(b k)` for the regression kind): **2,800 problems, 400 of each kind, 0 disagreements**, plus the drawn flocks checked against the counts in the words on every `table` problem. The `head` key has a clean margin (right only when the risk ratio is within 4% of the odds ratio, wrong when it is 17% or more below it), so no borderline headline is graded either way.
- **Fixed, rule 14, the known fault: the words ran ahead of the birds.** Measured frame by frame at 1440: 33 of 463 frames where the sentence named a share the flock had not reached (worst 50 birds out), and the flock labels, the two pills and both pegs named their final numbers all through the change while the birds were still sitting down. Now the labels, the pills, the pegs and the line all read the birds that are drawn (`drawnCount`, `busyLine`, and pegs named from their own eased place), and the full comparison appears when the flock settles. After the fix: **1,040 frames over three layouts, 0 frames where words and birds disagree**, heights unchanged.
- **Fixed, a why that answered another question.** In "What moves?", the problem that asks what happens to the *number* of ill birds gave, for "It rises", a reason about working out the odds ratio with both numbers; it now answers the question asked, and the "It stays the same" reason for the share problem no longer claims birds are added on both sides when they are added on one.
- **Rules:** all 15 hold. The picture is a drawn shore with 200 gulls, ill ones on nests, the two risks and odds as pills over each flock and one ruler with both pegs; it fills the stage at every width and the tab 2 reuses it. No sideways scroll, no control under 36 px, no overlap, no console or page error anywhere. The builder's sweep (every drag to both ends, every example, both tabs, two problems of each of the seven kinds wrong then right at 390, 768 and 1440) passes: 1,725 checks, 0 problems. Both node tests and the content check pass.
- **Not perfect (not blocking):** the first cue lies over the left end of the ruler (it covers no control); on a phone on its side it opens about 290 px below the fold; "From a regression" has about 144 different problems in 400 draws and "Is the headline right" about 197, the two thinnest kinds, as the brief says.

### Sources to open (no web calls were allowed in this review)
Windish 2007, Kim 2012, George 2020 (that students misread odds ratios) and the Colorado State applet. The teaching numbers (pillow 1.5 and 3, pigeons 6, dogs 2.7, well water 0.47 falling to 0.31) are the course's own and reproduce from the tool's model. Nothing looks wrong.
