# Tools v2: Evolution Breeder Lab (brief and build notes)

Status file for `evolution/tools/breeder-lab.html` (Chapter 8, topic breeders-equation, Premium).
Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-beak-selection-lab-brief.md`. Built 2026-12-28; waiting for the
independent review.

## The one main idea
**You choose the parents. The slope of young on parents decides how much of your selection you keep.**

## Why students struggle (check 1)
- **The two sources in the plan were not read.** The Hancock thesis (core.ac.uk 196547199) and Hiramatsu and Garland 2016 (UCR PDF) both
  needed an approval that nobody gave. Nothing here rests on them. The reviewer should open them.
- Read instead, through a page reader: Batzli and others 2014 (PMC4152203, open), a quantitative genetics unit with Fast Plants, about 100 college students a
  year. The teachers stopped asking students to calculate narrow-sense heritability because students read a low value as "no genetic
  basis". Their explanations of genes and of environment did not go together (correlation −0.02). Before the unit 61 to 63% said they did
  not know what a quantitative trait or plasticity is.
- So the second knob is the **field**, not "heritability": students see the slope fall while no gene changes.

## Research (rule 10)
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| Genetics and Evolution, Breeder's Equation (genevol.com). Used: 100, 110, 0.4 | Three means on one line: start, response, selected | It asks for **broad** heritability, which is the wrong one; no plants, no slope; nothing to explore. Its Test yourself tab did not open for us |
| Pearson heritability calculator. Used: its sample of six families | Slope and heritability from raw pairs; a list of mistakes to avoid | A form with a sign-in box over the result; picture only after the numbers; nothing is selected |

No third interactive tool was found. Nearest at LevlPrep: Beak Selection Lab.

d. Ours puts S, the slope and R on one picture the student moves, and shows where the lost part went: into the soil.

## Different from Beak Selection Lab
There nature selects, inheritance is a given knob, and the point is that no bird changes. Here the student selects, heritability is **read
from a plot** and **made** by the environment, and the second tab shows it being used up. Problems: slopes, one parent or two, variance
parts, realized heritability, planning.

## The design
- **Tab 1, One harvest:** 40 pairs of pumpkins, young against parents. A fence (main knob) keeps the heaviest 75, 50, 25 or 10%. S runs along
  the ground, up to the line and across to R. The field knob goes from even to very patchy: parents slide sideways, dark soil under the
  lucky ones, and the line flattens. Plant their seeds sends the young to the scale.
- **Tab 2, Many generations:** 60 plants, 12 genes, 12 generations. The gain shrinks as genes stop varying (a strip shows each gene). The last
  run stays as a gray line, to compare strict and mild selection.

## Test yourself (seeded, no limit)
Predict the young, Read the slope, Realized heritability, Genes and environment, Plan the breeding, Explain it (12 questions), Make it
happen (on the picture). Different ones in 1500 draws: at least 1000, 200, 900, 700, 900, 250, 200. `?seed=12&type=slope` opens one.

## Model and accuracy
- h² = VA / VP with VA = 4 kg² and soil variance 0, 1, 2.7, 6 or 16. The 40 pairs are dealt so that the slope is h² and the kept pairs'
  young lie on the line at all 25 settings (within 0.01 kg, counted pair by pair). Real data would scatter; said behind "?".
- Generations: over 250 starts the gain is within 6% of h² × S for each strictness. The shown start (seed 4) was picked by a rule: closest to the average of 60 runs.
- All numbers and pumpkins are invented. The maize line behind "?" is the notes' own fact. "Explain it" uses the usual textbook values for human
  height (heritability about 0.8, rise over 150 years); not checked against a source here.

## Checks run (2026-12-28)
- 300 problems of each type solved again another way. This caught a wrong picture (points at twice the slope when one parent is chosen), now fixed.
- Chrome: fence dragged, knobs by keys, both films, both tabs, "?", each problem type wrong then right at 1440 light and 390 dark, reduced
  motion at 390 and 1920; 320, 768, 844 by 390 and 1024 for layout. No page errors, no sideways scroll.

## Open
- The two planned sources (above). The human height values want a source.
- No real phone, screen reader or student. Not put beside the flagship page.

## Files
`evolution/assets/tools/breeder-lab.js`, `.css`, `math/breeder-lab.js` (`EvoMath.breederLab`), `evolution/data/tools/breeder-lab.json`,
`scripts/lib/evolution-tool-checks/breeder-lab.mjs`, `scripts/test/evolution-tool-breeder-lab.test.mjs`, `assets/covers/tools/evolution/breeder-lab.svg`.
