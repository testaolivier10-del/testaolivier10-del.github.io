# Tools v2: Evolution Breeder Lab (brief and build notes)

Status file for `evolution/tools/breeder-lab.html` (Chapter 8, topic breeders-equation, Premium).
Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-beak-selection-lab-brief.md`. Built 2026-12-28;
independent review 2026-12-28: **PASS** (see Review).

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
- All numbers and pumpkins are invented. The maize line behind "?" is the notes' own fact. No question uses real human data.

## Checks run (2026-12-28)
- 300 problems of each type solved again another way. This caught a wrong picture (points at twice the slope when one parent is chosen), now fixed.
- Chrome: fence dragged, knobs by keys, both films, both tabs, "?", each problem type wrong then right at 1440 light and 390 dark, reduced
  motion at 390 and 1920; 320, 768, 844 by 390 and 1024 for layout. No page errors, no sideways scroll.

## Open
- The two planned sources (above) are still unread; also in `docs/college-science-needs-author.md`.
- No real phone, screen reader or student.

## Review (2026-12-28, independent)
**PASS.** Checked:
- Slope, S and R counted again from the 40 pairs at every field and fence: slope equals h² (within 0.0001), R equals h² × S. 1500 problems each of
  next, slope, real, var and plan (parents asked) solved again from their text alone: no miss.
- Used at 390, 768, 1024 and 1440, light and dark, and 844 by 390: fence and field dragged to the ends, both films, every problem type wrong then right.
  Beside the flagship (Premium answered as on, in the test only) the picture is at its level.
Fixed: the human height question had numbers without a source and is now an invented village of pumpkins; one feedback line leaned on an unsourced
fact and was reworded; on a phone the fence knob touched the field knob, the S label hid its own arrow and the slope label sat behind the fence; the
"chosen parents" label hid a number in Realized heritability; "Make it happen" had 55 different goals and now has about 80 (new: the patchiest
field that still gains enough).
Rule 10: parts a to d read as honest. The two outside tools were not opened again, and Batzli 2014 was not reread: both rest on the builder's reading.

## Files
`evolution/assets/tools/breeder-lab.js`, `.css`, `math/breeder-lab.js` (`EvoMath.breederLab`), `evolution/data/tools/breeder-lab.json`,
`scripts/lib/evolution-tool-checks/breeder-lab.mjs`, `scripts/test/evolution-tool-breeder-lab.test.mjs`, `assets/covers/tools/evolution/breeder-lab.svg`.
