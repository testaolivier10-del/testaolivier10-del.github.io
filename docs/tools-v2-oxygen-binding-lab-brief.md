# Tools v2: Biochemistry Oxygen Binding Lab (brief and build notes)

Status file for `biochemistry/tools/oxygen-binding-lab.html` (Chapter 5, topic myoglobin-hemoglobin, Premium like Genetics' later
tools). Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built and
reviewed 2026-12-27: PASS (see Review).

## The one main idea
**Cooperativity lets hemoglobin load in the lungs and unload in tissue; acid, CO₂ and BPG shift the curve.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Pearson Channels calculator (read through a summary) | Type pressure, P50 and n; compare HbA, HbF, myoglobin; a curve with markers | Carriers side by side on one graph | No typing; the molecules and the curve read one value |
| University of Florida O2 circulation (read through a summary) | Particles of blood through lungs and body, sliders for inspired oxygen and shunt | Blood on a loop between two places | One idea: what comes off, and why |

## The design
- **Picture:** a vessel loops round an air sac and a muscle. Twenty red cells, each with one enlarged hemoglobin and its four sites;
  oxygen moves in at the air sac and out at the muscle. Beside it the curve, with lungs and muscle as two points and the drop
  between them in red. The big number is how many of every 100 sites unload.
- **Tab 1, Load and unload:** oxygen in the muscle (main knob) and in the lungs (quiet), and three carriers: hemoglobin, myoglobin,
  one site with the same half point.
- **Tab 2, Shift the curve:** CO₂ and acid in the muscle (main), BPG in the red cells (quiet), at 100 and 40 mmHg. Acid shifts only the
  muscle's curve; BPG shifts both.
- Purple T, blue R, amber BPG, blue plus for protons, red oxygen, as in the notes' figures. Green lungs, orange muscle.

## Test yourself (seeded, no limit)
How full is it, How much unloads, Shift from acid, Hill coefficient, Predict the change (11 changes), Set the delivery (on the
picture). Whatever would give the answer away is a "?" until it is answered; then the picture plays it. Common slips are named.
`?seed=4242&type=make` opens one.

## Model and accuracy
- Hill equation (`BchCalc.hill`): hemoglobin 26 mmHg, 2.8; myoglobin 2.8 mmHg, 1. Bohr slope 0.48. All from the Chapter 5 notes.
- BPG: P50 = 15 × (1 + BPG / 0.623)^(1/4), so 26 at 5 mM. The shape (one BPG binds T, four hemes share it) and the 15 are our choice,
  not a published fit. Checks: about 1.2 mmHg per mM near 5 mM, against 0.8 in Dash, Korman and Bassingthwaighte (PMC4699875);
  a third lower with nine tenths gone, against 28.5 to about 19 mmHg in stored cells (PMC4770563).
- CO₂ and acid share one knob: 0.48 is the coefficient measured when CO₂ changes the pH.
- Drawn carriers: shares of molecules with 0 to 4 oxygens from the concerted model (L = 9054, c = 0.014), set so the mean is the Hill
  value; ten carriers add up to round(40 × share). A molecule is drawn R from three oxygens on.
- Simplified, and said behind "?": lungs stay at pH 7.4, 37 °C, Hill fits less well near the ends, CO₂ and protons not to scale.

## Checks run (2026-12-27)
- All 675 settings of tab 1 and 273 of tab 2 against separate code (log odds, bisection); 300 problems of each type solved again;
  every number of the notes; the drawn sites add up to the shown percent at 201 levels, and no carrier fills when oxygen falls.
- Playwright (Chromium): real drags to both ends, keys, all carriers, reset; the numbers and the cells against the model after each;
  all six types wrong then right at 1440 and 390 (light and dark) and 768 (light); first view from 320 to 1920 and 844 by 390;
  reduced motion is still and exact. No page errors, no sideways scroll. By eye beside the Membrane Potential Lab.
- One frame takes about 1 to 2 ms of script (middle value). Frame times were 16 to 63 ms with the machine busy with other work, so
  smoothness still needs a look on a quiet machine.

## Open
- Not put side by side with the Water pollution flagship (its page is Premium and stayed locked in the preview).
- On a phone the first cue still covers about three red cells until the first drag, and at 320 px the T and R key is left out in tab 1. On a phone on its side the picture is taller than the screen.
- In Test yourself on a desktop a thin band stays empty under the graph, for the full screen button.
- Fetal hemoglobin appears only in problems. No cover drawn yet for `assets/covers/tools/biochemistry/`. No real phone, screen reader or students.

## Review (2026-12-27, independent): PASS
- **BPG curve:** the shape is still our own, but both ends and the middle hold up. Duhm 1971 (doi 10.1007/BF00586998, read through a
  summary of its page) has about 15 mmHg in red cells emptied of BPG. Scaled to 26 at 5 mM, our curve runs between Samaja's 1981
  nomogram and Dash 2016 at 2.5 mM (20.5, ours 22.4, 24.1) and at 8 mM (30.5, ours 28.9, 28.0). Below about 1.5 mM those two fits do
  not hold. People born without BPG measure about 17 to 22 mmHg (PMC10092417), so 15 is the low end.
- **Notes:** 26 mmHg, 5 mM, 2.8, 0.48 and 21 to 32 mmHg from pH 7.6 to 7.2 agree. The notes' 12 mmHg is with CO₂ and chloride out too; "?" says so.
- **Fixed:** the solution of "sites stopped helping each other" said the muscle empties it less, but above 26 mmHg it empties more; "?"
  cited stored blood for 15 mmHg (that is about 19); mountain BPG is 8 mM, not 9; "?" says why myoglobin is drawn four to a cell;
  shorter phone cues; the cause line takes three rows at most at 390 px in the states tried; the chosen carrier has a visible edge in dark.
- **Tried:** both knobs of each tab to their ends, all carriers, all six problem types wrong then right at 390 and 1440, keys, reset,
  reduced motion, "?", the tour, dark at 390, 768 and 1440, 320 px. No page errors, no sideways scroll.

## Files
`biochemistry/assets/tools/oxygen-binding-lab.js`, `.css`, `math/oxygen-binding-lab.js` (`BchMath.oxygenBindingLab`),
`biochemistry/data/tools/oxygen-binding-lab.json`, `scripts/lib/biochemistry-tool-checks/oxygen-binding-lab.mjs`,
`scripts/test/biochemistry-tool-oxygen-binding-lab.test.mjs`.
