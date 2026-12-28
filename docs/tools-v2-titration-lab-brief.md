# Tools v2: General Chemistry Titration Lab (brief and build notes)

Status file for `generalchemistry/tools/titration-lab.html` (Chapter `buffers-solubility`, topic `weak-titrations`; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (end of file).

## The one main idea
**Ask what is in the flask. That explains the height and the bend of the curve at every point.**

## Why students struggle
- **The study named in the plan (Sheppard 2006, doi 10.1039/B5RP90014J) was not read.** Opening it needed a permission that was not given.
- Read in its place: "Students' conceptual understanding on acid-base titration and its relationship with drawing skills on a titration curve", J. Phys.: Conf. Ser. 1440
  (2020) 012018. About 54 students (worked out from its percentages). 90.7% could balance the equation, but only 40.7% understood that a buffer had formed, 48.1% what salt is there at
  the equivalence point (some gave pH 7), and 35.2% the start and the part after equivalence. The author names were not checked.

## Research (rule 10)
| | MolDraw, Titration Curve Simulator | EduLab, Titration Curves |
|---|---|---|
| (a) Opened and used? | Yes: acetic acid, then a weak base | Yes: the Auto run |
| (b) Smart | Marks the half and the equivalence point, shades the buffer part, shows the error of an indicator | Click a point and it says which species are in the flask |
| (c) To fix | A calculator with boxes; no particles, nothing on why | A crowded form; the flask is a still picture; the curve is jagged in 1 mL steps |

A third, Pearson's Titration Curve Visualizer, was opened (a form) but not run.
(d) Ours: twenty particles react one by one, and the curve moves on only as far as they have; the amounts sit under the curve on the same volume axis.

**Not the same job as AP® Chemistry's `titration-curve-reader`.** There the student pours from a stopcock with an indicator, and marks the jump and the pKa on a finished curve. It also shows particles, ten in a small magnifier, and its last step names the species at a point, so the two overlap there.
Here the flask is the main picture, and the questions start from what is in it (contents, which calculation, the pH itself).

## The design
- **Follow the flask:** drag the volume, or "Run it all". Titrant falls, a yellow proton moves, blue turns orange, extra titrant is purple. Weak acid, strong acid, weak base.
- **Change the strength:** the halfway point is the knob, its height is the pKa. The end moves with it, the 25.0 mL does not. A strong acid stays behind in gray.

## Navigation
Explore (two tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its close button return to
the same screen. `?seed=4246&type=ph` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
What is in the flask? 1,882, Find the point 710 (set on the curve), Which calculation? 1,812, Work out the pH 1,776, Read the curve 1,972, Compare two curves 1,978. The test holds
floors under these. Each common slip gets its own reply (pOH, ratio upside down, 7 at a weak equivalence point, volume not added, wrong constant).

## Model and accuracy
- pH solves the full charge balance at 25 °C. The validator finds it again with Newton steps on the proton balance; the notes' worked problems come out the same.
- A hand calculation (Henderson and Hasselbalch, the square root) is asked only where it gives the same two decimals as the full balance, so the meter and the answer never disagree.
- Constants as in the course (acetic acid 1.8 × 10⁻⁵, ammonia 1.8 × 10⁻⁵ and the rest of its table). Activity is left out, as in the course.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-titration-lab.test.mjs` (10 tests) and the validator: 300 problems of each kind answered again another way.
- `scripts/tools-v2/titration-lab-sweep.mjs`: eleven widths, light and dark, 10,843 checks, 0 failed. On many frames while titrant falls it counts the particles against the volume shown.
  Also mouse, keys, reduced motion, right and wrong answers.
- Found and fixed on the way: a problem whose hand answer (2.83) differed from the meter (2.86); the curve a drop ahead of or behind the flask; buttons over the curve; a flask lost
  in a tall panel; a page error after "Compare two curves".

## Open
- **Premium does nothing yet** in a preview: `assets/premium.js` does not know General Chemistry while the course is hidden.
- No touch drag on a real phone, no screen reader program, no students. Indicators and polyprotic acids are left out.

## Files
`generalchemistry/assets/tools/titration-lab.js`, `.css`, `math/titration-lab.js` (`GchMath.titrationLab`), `generalchemistry/data/tools/titration-lab.json`,
`scripts/lib/generalchemistry-tool-checks/titration-lab.mjs`, the test and the sweep.

## Independent review (2026-12-28): PASS
- **Science:** a separate charge balance over the whole curve of all three flasks (largest difference 5 × 10⁻¹²) and 3,999 "Work out the pH" problems: every key is taken, none is more than 0.01 off.
- **Fixed:** benzoic acid molecules were cut by the glass; in "Find the point" the numbers sat on the slider at 1024; "What is in the flask?" asked for all but "ions that do nothing", yet its answer for a
  strong acid was Br⁻, which does nothing. It now leaves out only the titrant's own ion.
- **Against `titration-curve-reader`:** a different job. Only here: the amounts under the curve, the strength as a knob, choosing the calculation, working out a pH. The overlap is now stated above.
- Looked at in 390, 768, 1024 and 1440, light and dark, beside the flagship. Sweep run again after the fixes at 390, 768 and 1024: 0 failed.
- **Not confirmed in the review:** the web was not used, so neither the study's figures nor the other tools in rule 10 were opened again; parts a to d rest on the builder's record, which says that Pearson's tool was opened but not run.
