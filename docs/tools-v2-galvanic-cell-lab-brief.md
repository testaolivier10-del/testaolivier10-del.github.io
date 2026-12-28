# Tools v2: General Chemistry Galvanic Cell Lab (brief and build notes)

Status file for `generalchemistry/tools/galvanic-cell-lab.html` (Chapter `electrochemistry`, topic `galvanic-cells`; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (end of file).

## The one main idea
**Electrons go through the wire, ions through the bridge. The two metals set the voltage.**

## Why students struggle
- **The study named in the plan (doi 10.1039/C4RP00247D) was not read.** Opening it needed a permission that was not given.
- Read in its place (passages): Ye and others 2024, Physical Review Physics Education Research 20, 020129 (open). It gathers earlier work: many students think that electrons
  carry the current in the solution too, and that the salt bridge supplies electrons. Usual teaching changes this little, and students lean on memorizing.
  How many students were in its own test was not noted, so no number is given here.

## Research (rule 10)
| | Science Simulated, Galvanic Cell Lab | ChemAI, Galvanic Cell Simulator |
|---|---|---|
| (a) Opened and used? | Yes: built zinc and copper, closed the circuit | Opened and looked at, **not operated** |
| (b) Smart | A real bench, a particle view, a meter that drops a little under load | Both potentials on one line, the gap is the voltage |
| (c) To fix | Many panels and steps; ions in the bridge have no labels; charge is not shown; masses hardly move | A long page with much text; no way seen to take the bridge out |

(d) Ours: every electron and ion is counted, the charge stands under each beaker, and taking the bridge out shows what it was for.

No tool of the site does this job (AP® Chemistry has no cell tool).

## The design
- **Run the cell:** close the switch. An atom leaves the zinc, its two electrons run through the lamp, a copper ion lands, two nitrate ions and two potassium ions leave the bridge.
  After four rounds the Cu²⁺ is gone and the cell is dead. Between the beakers: salt bridge, metal wire or nothing. Without the bridge the charge stays at +2 and −2.
- **Pick the metals:** two marks on a ladder drawn to scale. The gap is the voltage; swap the sides and the electrons turn round; the same metal twice gives 0.00 V.

## Navigation
Explore (two tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its close button return to
the same screen. `?seed=4246&type=build` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
What moves where? 471, Pick the bridge 893, Cell notation about 700, Find the voltage 838, Build a cell 224 (set on the ladder), Weigh the strips 1,127, What runs out first? 1,746. The test holds floors under these. Build a cell is the smallest: the ladder has six metals. Each common slip gets its own reply (electrons in the solution,
adding the potentials, doubling a voltage, the mass ratio, the salt that makes a solid).

## Model and accuracy
- Potentials and molar masses as in the course's own notes (Fe −0.45 V, Cu +0.34 V and so on). The voltages of the notes (0.48, 1.10, 2.71 and 1.21 V) come out the same.
- The metal wire in place of the bridge: at its two ends the reactions would need as much voltage as the cell gives, so nothing runs. "?" says so.
- Simplified, and said in "?": one round at a time (really all at once); without a bridge far less charge than one drawn ion is enough to stop it; the voltage does not sag as ions run out;
  on the ladder tab the solutions stay at 1 M.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-galvanic-cell-lab.test.mjs` (9 tests) and the validator: 300 problems of each kind answered again from their printed words.
- `scripts/tools-v2/galvanic-cell-lab-sweep.mjs`: eleven widths, light and dark, 10,717 checks, 0 failed (1024 and 390 run again after the last fix). On many frames it does the books: electrons given, electrons taken, ions in and the
  charge shown must agree. Also mouse, keys, reduced motion, right and wrong answers.
- Found and fixed on the way: the picture gave the anode away before the answer; taking the bridge out in the middle of a round; words a frame ahead; a page error after some answers.

## Open
- **Premium does nothing yet** in a preview: `assets/premium.js` does not know General Chemistry while the course is hidden.
- No touch drag on a real phone, no screen reader program, no students. Concentration cells and the Nernst equation are left out.

## Files
`generalchemistry/assets/tools/galvanic-cell-lab.js`, `.css`, `math/galvanic-cell-lab.js` (`GchMath.galvanicCellLab`), `generalchemistry/data/tools/galvanic-cell-lab.json`,
`scripts/lib/generalchemistry-tool-checks/galvanic-cell-lab.mjs`, the test and the sweep.

## Independent review (2026-12-28): PASS
- **Science:** potentials, electron and ion directions, masses and what runs out agree with the validator's separate bookkeeping; the frames agree with the charges. The copper wire in place of the bridge is right.
- **Added:** Cell notation also asks from what is seen (a strip gets lighter), from line to reaction, and with concentrations (gap at least 0.25 V, at most ten times apart; the validator checks the direction
  with the Nernst equation). Build a cell also asks from an equation, for the lowest voltage, and for a given side. No metal was added: the course's own table has no nickel, cobalt or chromium value.
- Looked at in 390, 768, 1024 and 1440, light and dark, beside the flagship. Sweep run again after the changes at 390, 768 and 1024: 0 failed.
- **Not confirmed in the review:** the web was not used, so neither the study's figures nor the other tools in rule 10 were opened again; parts a to d rest on the builder's record, which says that the ChemAI tool was only looked at.
