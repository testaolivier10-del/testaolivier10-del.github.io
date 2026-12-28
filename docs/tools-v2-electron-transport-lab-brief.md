# Tools v2: Biochemistry Electron Transport Lab (brief and build notes)

Status file for `biochemistry/tools/electron-transport-lab.html` (Chapter 15 oxidative phosphorylation, topic
`electron-transport-complexes`, Premium; it also serves `proton-motive-force`, `atp-synthase`, `respiration-inhibitors` and
`shuttles-atp-yield`). Standard: `docs/tools-v2-standard.md`; plan and builder brief: `docs/college-bio-tools.md`.
Built 2026-12-28. Independent review: not done yet.

## The one main idea
**Electrons, protons and ATP synthase are tied together: stop one and the others stop, unless the membrane leaks.**

## Why students struggle (the two checks)
The CourseSource DNP lesson records the common wrong ideas about uncouplers and the chain, and says students miss how the parts
depend on each other (qubeshub.org id 2594, named in `docs/college-bio-tools.md`; not reopened by the builder). Seeing it beats
reading it because the dependence is a *behaviour*: you only meet it by stopping one part and watching what the others do, which
is exactly what the classic oxygen-electrode experiments do and what notes and flashcards cannot.

## The best existing versions: rule 10, parts a to d (opened 2026-12-28, cloud browser)
| (a) Tool | How far it was used | (b) Smart, and used here | (c) Confusing, missing or annoying, and fixed here |
|---|---|---|---|
| UCL "Oxidative phosphorylation: the oxygen electrode" (homepages.ucl.ac.uk/~ucbcdab/oxphos), D. A. Bender | Overview and the run page read; **the program itself could not be run**: it is a Windows download, and downloads are not allowed here | The whole experiment is one oxygen trace: fuel, with and without ADP, inhibitors one at a time, and you read the slopes | Everything happens in a separate window, as numbers and a plotted line only: nothing shows *why* the slope changed, so the membrane stays invisible |
| dmccreary MicroSim "Mitochondria & Electron Transport Chain" (dmccreary.github.io/biology/sims/mitochondria) | Opened, hovered the fifteen markers, Explore and Quiz tried | Tap a part and read its job at once; the chain is drawn in order with Complex II as the side door | Nothing moves and nothing can be changed: it is a labelled picture with a naming quiz. No protons, no ADP, no poisons |
| CK-12 PLIX "Electron Transport: Electron and Proton Flow" (through LabXchange) | Launched; **the player served a different PLIX** (Electrolytes), so it could not be judged | — | — |
| dmccreary "ATP Yield Calculator" | Opened; its p5 canvas drew nothing in this browser | — | — |

**(d) What ours does better:** one picture carries both halves at once — the membrane where you can see which way the electrons
and the protons go, and the oxygen trace that the same chamber is writing while you add things to it — so a poison changes the
slope and the picture in the same second, and the force, the ATP and the carriers all move with it.

## The design
- **One scene.** A cut through the inner membrane: the space between the membranes above (more H⁺, positive), the matrix below
  (fewer H⁺, negative). The sides never move, so "out" is always up. Complexes I (or II), III, IV and ATP synthase sit in the
  bilayer with their numerals on them; Q moves within the membrane, cytochrome c along its outer face. Electrons (blue) run
  along; protons (red) go across, out through the pumps and back through the synthase or a leak; ATP (gold) leaves the head.
- **The main control is the Add row**: ADP, rotenone, antimycin A, cyanide, oligomycin, DNP. A chamber cannot be un-poisoned,
  so additions only go in, and "Fresh mitochondria" starts a new one (rule 8: reset always there). The fuel switch
  (NADH / succinate) is the quiet second control.
- **The oxygen trace** draws itself along the foot: O₂ left against time, with a dashed mark and a name at every addition and
  the rate written at the pen. The chamber has already been running half a minute when the student arrives, so the line has a
  slope at first sight. ADP is a dose of 300 nmol and runs out, which gives the state 3 to state 4 step for free.
- **The force panel** shows one number (mV) with the bar split into its charge part and its pH part, and the ATP rate under it.
  On a phone it becomes a slim strip; on a short screen it keeps to the right half and the Add row moves under the picture.
- **Cue:** "Add ADP" at the ADP chip, once per device. **Show me how:** ADP, then oligomycin, then DNP — the three steps that
  make the dependence obvious.
- **Cause line** (at most four parts): "NADH → 10 H⁺ out · force 175 mV · ATP 411/min", or
  "Rotenone blocks I · electrons stop · force 0 · no ATP".
- **Colours:** electrons blue, protons red, ATP gold, a block red, an uncoupler orange, each complex its own colour everywhere.
- **Reduced motion:** no particles; the flows are drawn as arrows (out through each pump, back through the synthase or the
  uncoupler) and the trace and the numbers go straight to the settled value.

## The model (`biochemistry/assets/tools/math/electron-transport-lab.js`)
One equation, solved by bisection: **protons pumped out = protons coming back** (ATP synthase + basal leak + uncoupler). Both
sides change with the force, so the root is unique.
- Stoichiometry is the course's: 4 H⁺ at Complex I, 0 at II, 4 at III, 2 at IV per electron pair, so 10 for NADH and 6 for
  succinate; 4 H⁺ for each ATP (about 3 in the synthase and 1 for transport), so 2.5 and 1.5 ATP per pair.
- The force is reported as the notes do: 210 mV without ADP = 0.168 V of charge + 0.71 of a pH unit = 20.3 kJ per mole of
  protons (the notes' worked problem: 0.170 V, 0.70, 20.4).
- The rates are set to the notes' trace: 15 nmol O₂/min without ADP, 90 with it (respiratory control ratio 6, the notes' 90/15),
  oligomycin as slow as state 4, DNP the fastest of all (120) with no ATP, every block flat at zero. Succinate carries more
  pairs for the same protons (129 with ADP) and pays for less ATP.
- Carriers: at a block everything before it is 97% reduced and everything after it 3% (the crossover point). Between blocks the
  values move with the flow and are **illustrative**, which "?" says.
- Test yourself (seeded, endless), six parts: read an oxygen trace (rate, respiratory control ratio, ATP per pair, which stretch,
  why it slowed); name what was added from the readings; predict the change (O₂, ATP or force) when one thing is added; protons
  and ATP (H⁺ per pair, ATP per pair, n NADH, c-ring size, a leaky share, a rate in nmol/min); sides and direction; and set up
  the chamber to meet a goal, judged by running the model on what the student actually set.

## What was left out, and why (also in `docs/tools-v2-owner-log.md`)
- The Q cycle step by step, the carriers inside each complex, superoxide, the pyruvate and phosphate carriers: they teach other
  ideas and would crowd the one idea. The Q cycle's arithmetic stays in the notes and in "?".
- No doses, no weight-loss framing anywhere: uncouplers and poisons are chemistry on isolated mitochondria. A test asserts it.
- The fuel is never used up and the chamber's volume is fixed; only O₂ and ADP run out.
- On a phone on its side the complex names and the fuel label give way to the numerals on the complexes and the fuel switch.

## Checks run (2026-12-28)
- `node --test scripts/test/biochemistry-tool-electron-transport-lab.test.mjs`: 13 tests. Every chamber a student can set
  (2 fuels × ADP × 32 sets of additions = 128) solved again by a second solver that steps the force instead of halving it;
  protons out equal protons back in every one; the notes' numbers (ratios, 211 mV split, 90/15, 2.5 and 1.5) asserted against the
  notes files themselves; the crossover patterns; 300 seeded problems of each of the six types re-solved; planted mistakes caught.
- `scripts/lib/biochemistry-tool-checks/electron-transport-lab.mjs` (the course content check): 0 errors.
- `scripts/tools-v2/electron-transport-lab-sweep.mjs` at 390, 768, 1440 (light and dark), 844 by 390 on its side, and with
  reduced motion: 192 states, no console error, no sideways scroll, every control inside the stage and at least 36 px tall and
  not covered, the cause line at most two rows on a phone, the picture never blank, and in every question the cause line is off
  and the controls are live only in "Set up the chamber".
- Shots at 390, 768, 1440, light and dark, and 844 by 390, beside the flagship's: `/tmp/shots-etl` (not committed).

## Open
- No independent review yet; no real phone, screen reader or students.
- The in-between carrier colours are illustrative (said in "?"); only the pattern at a block is exact.
- The home page's tool line (`scripts/lib/course-homes.json`) is left to the lead.

## Files
`biochemistry/assets/tools/electron-transport-lab.js`, `.css`, `math/electron-transport-lab.js`
(`BchMath.electronTransportLab`), `biochemistry/data/tools/electron-transport-lab.json`,
`scripts/lib/biochemistry-tool-checks/electron-transport-lab.mjs`,
`scripts/test/biochemistry-tool-electron-transport-lab.test.mjs`, `scripts/tools-v2/electron-transport-lab-sweep.mjs`,
cover `assets/covers/tools/biochemistry/electron-transport-lab.svg`, one row in `biochemistry/data/pages.json`.
