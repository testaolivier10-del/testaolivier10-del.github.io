# Tools v2: General Chemistry Reaction Rate Lab (brief and build notes)

Status file for `generalchemistry/tools/reaction-rate-lab.html` (Chapter `kinetics`, topic `arrhenius-activation`; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (end of file).

## The one main idea
**Only collisions that get over the barrier count. Heat makes the hits harder, a catalyst makes the barrier lower, and neither does the other's job.**

## Why students struggle
- **The two studies named in the plan (doi 10.1039/C8RP00063H, 10.1039/C5RP00176E) were not read.** Opening them needed a permission that was not given.
- Read in their place (abstract, results and tables): Jusniar and others 2020 (European Journal of Educational Research 9(4), 1405; eu-jer.com), 245 grade 11 students in
  Indonesia, tested after they had studied rates. 24.9% held steadily, across two tests, that a higher temperature raises the activation energy, and 23.3%
  that a catalyst raises it. On the single item about the catalyst 152 of 245 were counted as having a wrong idea.
- These are high school students, not college ones. A college study was seen only in part (Stroumpouli and Tsaparlis 2022): the Arrhenius
  equation was among the weakest topics in the final exam (mean 50.3%).

## Research (rule 10)
| | PhET, Reactions and Rates | SciFunLab, Collision Theory |
|---|---|---|
| (a) Opened and used? | Opened in the cloud browser and seen running. **Not operated**: it is a Java program on a canvas that browser cannot click | Opened and used: started at 300 K, then 900 K |
| (b) Smart | You fire one molecule yourself and see its energy beside the hill; one hit first, many later | Success shown as a share of all collisions |
| (c) To fix | Tiny, crowded, letters instead of real molecules; no count of how few get over | All particles have the same speed, so "above barrier" went from 22% to 100%; no hill in the picture; plain dots; made up units |

A third one, Interactive Chemistry's catalyst game, needs a kind of graphics the cloud browser lacks, so it was not seen.
(d) Ours: the molecules and a ball on the hill move together, then ten thousand hits with real numbers show how few get over, and what heat and a catalyst each change.

**Not the same job as AP® Chemistry's `equilibrium-kinetics`.** Its Rate tab shows the spread of energies in a gas at equilibrium. Here each hit climbs
the hill, the side it hits matters, the count is out of 10,000, and the student finds the barrier from a plot.

## The design
- **One collision:** CO and NO₂ fly together. The knob on the energy axis sets how hard; three buttons set which atoms touch. The ball stands exactly as high as
  the molecules have climbed. With the wrong side the hill becomes a wall.
- **Many collisions:** hits of a gas roll at the hill of O + O₃. The thermometer is the control. The orange line (average hit) rises, the hill does not. Chlorine opens the lower hill.
- **Plot the rate:** each temperature leaves a point of ln k against 1/T; two points give the line, its slope and the barrier.

## Navigation
Explore (three tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its close button return to
the same screen. `?seed=4242&type=lines` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Does this hit react? 1,941, Read the hill 1,724, What changes? 1,771, How many times faster? 1,998, Find the barrier 2,000, Compare the lines 2,000. The test holds floors
under these. Each common slip gets its own reply (reading from zero, Celsius, joules, upside down).

## Model and accuracy
- Share over the barrier e^(−Ea/RT), average RT: the energy along the line of the hit. The test checks it against random motions.
- O + O₃: k = 8.0 × 10⁻¹² exp(−2060/T), 200 to 400 K (IUPAC evaluation, Atkinson and others, Volume I, its table line read). Cl + O₃: 2.9 × 10⁻¹¹ exp(−260/T), 200 to 300 K (IUPAC,
  NIST reprint 1.556058, its table line read); the tool carries it on to 400 K, and "?" says so.
- CO + NO₂: barrier 134 and −226 kJ/mol as general chemistry books print them. **134 was not found in a primary source here**; pages seen gave 125 to 132. −226 follows from
  enthalpies of formation. "?" gives the range.
- Things that react in the problems (a glue, a dye) have made up barriers.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-reaction-rate-lab.test.mjs` (11 tests) and the validator: 300 problems of each kind answered again another way.
- `scripts/tools-v2/reaction-rate-lab-sweep.mjs`: eleven widths, light and dark, 9,137 checks, 0 failed. It checks that the ball never stands higher than its
  energy, that words wait for the result, and that the green squares are the model's count. Also mouse, keys, reduced motion, right and wrong answers.
- Found and fixed on the way: words a frame ahead of the picture; 33 ms frames with 5,000 green squares (now 17 ms in most runs; medians of 17 to 33 ms on this busy shared machine).

## Open
- **Premium does nothing yet** in a preview: `assets/premium.js` does not know General Chemistry while the course is hidden.
- No touch drag on a real phone, no screen reader program, no students. Not set beside the Water pollution flagship's own shots.

## Files
`generalchemistry/assets/tools/reaction-rate-lab.js`, `.css`, `math/reaction-rate-lab.js` (`GchMath.reactionRateLab`), `generalchemistry/data/tools/reaction-rate-lab.json`,
`scripts/lib/generalchemistry-tool-checks/reaction-rate-lab.mjs`, the test and the sweep.

## Independent review (2026-12-28): PASS
- **Science:** the share over the barrier worked out again from the printed constants at five temperatures, both paths (10 in 10,000 at 300 K, 58 at 400 K; chlorine 4,204 and 5,220): all match.
- **Fixed:** the "350" ran into "400 K" on the thermometer at 390 and 1024; "Crash again" covered an oxygen atom at 768; "a gas reaction" did not say the flask is closed, and at
  constant pressure cooling makes hits more frequent, not less; "milk going sour" at up to 70 °C (bacteria, not one barrier) is now peroxide.
- Looked at in 390, 768, 1024 and 1440, light and dark, beside the flagship. Sweep run again after the fixes at 390, 768 and 1024: 0 failed.
- **Left, for the lead (`pages.json`):** at 1024 the line under the title is cut and "Ask the tutor" wraps. A `lede` of about 50 letters fixes it: "See which hits react and what heat and catalysts do."
- **Not confirmed in the review:** the web was not used, so neither the study's figures nor the other tools in rule 10 were opened again; parts a to d rest on the builder's record, which says plainly that PhET was only watched. Also open: the 134 kJ/mol of CO + NO₂ and the two IUPAC lines.
