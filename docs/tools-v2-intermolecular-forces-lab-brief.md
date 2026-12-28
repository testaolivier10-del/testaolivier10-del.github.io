# Tools v2: General Chemistry Intermolecular Forces Lab (brief and build notes)

Status file for `generalchemistry/tools/intermolecular-forces-lab.html` (Chapter `liquids-solids`, topic `intermolecular-forces`; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: PASS.

## The one main idea
**The forces that set the boiling point act between molecules. Boiling pulls molecules apart; it does not break them.**

## Why students struggle
- **Neither source named in the plan was read in full.** The Michigan State thesis (etd 3380) was not opened. The page of NSF PAR 10505038 (Farheen,
  Nguyen, Nelsen and Lewis, J. Chem. Educ. 2024, 101, 766) refused our reader, and only its first page was seen in the cloud browser: 18
  students of second semester general chemistry were interviewed, and it cites Cooper and others, where 61% drew the dipole-dipole force inside
  an ethanol molecule and 11% between molecules.
- Read in its place: Kotsalidis and others 2024 (PMC11171454, open access). It says undergraduates often take these forces for the bonds inside
  a molecule. Its own students were in **high school**: 19% of answers mixed the two up before the activity, 14% after.
- So inside and between always look different here (sticks and dotted links), the student puts in energy and sees which of the two gives way, and
  the two energies stand on one bar to scale.

## Research (rule 10)
| | Concord Consortium, Hydrogen Bonds: A Special Type of Attraction | PhET, States of Matter (Phase Changes) |
|---|---|---|
| (a) Opened and used? | Used in the cloud browser: played and heated once | Opened; its heater and other buttons could not be reached there |
| (b) Smart | Water molecules move for real; dashed hydrogen bonds form and break | One heater under a box of particles |
| (c) To fix | Water only; the thermometer has no numbers; nothing on boiling or on the bonds inside | The force is a curve with ε and σ; molecules are balls, so inside and between cannot be told apart |

(d) Ours: the same few molecules carry the student from what the attraction is, to what boiling breaks, to which liquid boils first.
Nothing on LevlPrep does this already.

## The design
- **Bring two together:** chlorine (clouds flicker), hydrogen chloride (partial charges), water (hydrogen bond). The student moves them closer.
- **Add energy:** eight molecules of water, HCl, Cl₂ or CH₄. Molecules come apart first, bonds break much later. The bar is to scale (water: 41
  against 934 kJ per mole).
- **Which boils first?** Five pairs, two beakers, one thermometer.

## Navigation
Explore (three tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its
close button return to the same screen. `?seed=4242&type=where` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Find the force 1,377, Which forces act? 1,229, Which boils higher? 212, Say why 111, What breaks? 220, Can they hydrogen bond? 446 (the test holds
floors under these). A pair is asked only when the rules decide it and the measured boiling points agree.

## Model and accuracy
- Boiling points: eight are checked against the notes by the test. Heats of vaporization of Cl₂, Br₂, I₂, water, CH₄ and NH₃ and some boiling
  points agree with Wikipedia's enthalpy of vaporization page. The rest is judged in the review below. The other bond enthalpies are the notes' own.
- Said behind "?": flat drawings, evaporation below the boiling point, one hydrogen bond per pair of water molecules but up to four in the liquid,
  and that bonds do not wait in line in a real hot gas.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-intermolecular-forces-lab.test.mjs`: electrons of every formula, kinds of force, boiling points against the
  notes and the rules, 300 problems of each kind answered again by the validator, planted mistakes.
- `scripts/tools-v2/intermolecular-forces-lab-sweep.mjs`: eleven widths, light and dark, plus keys, answers and reduced motion.
  The last run at each width had no failure. Frames at 1440: median 17 ms, 95% within 17 ms.
- The checks found and we fixed: atoms trailing behind whole molecules on cooling (they looked broken), cause lines of three rows at 390, an energy
  knob past the picture's edge, atoms drawn over the counts.

## Open
- The handbook check (see the review). No touch drag on a real phone, no screen reader program, no students.

## Independent review (2026-12-28): PASS, after fixes
- **Larger molecules stood as formulas.** All 53 substances now have a ball and stick model, double bonds drawn double. Ethanol, ether, pentane and
  neopentane were missing some of their H atoms; the old test let that pass. The test now wants every atom of the formula, the right number of
  bonds on each, and no overlaps.
- **Liquid ethanol was drawn with no hydrogen bonds** while the ether beside it showed dots, against the cause line. The OH ends now face each
  other, one hydrogen bond to a pair. In "Find the force" one ethanol lay on top of the next; they stand apart now.
- "The first of them makes hydrogen bonds" was wrong once the choices were shuffled: it now names the substance.
- Phone cards cut "hydrogen selenide" to "selenide", and the full screen button hid "amber: between". Both fixed.
- Rule 10 a to d are honest: PhET's heater "could not be reached" is said, so (c) for it is about its picture and graph only.
- **Values.** Agree with Wikipedia: Cl₂ (239 K, 20.41 kJ/mol, Cl–Cl 243 kJ/mol), HCl boiling point (188.10 K), CH₄ (112 K, 8.17), water (40.66), and
  the boiling points of NH₃, propane, butane, methanol, ethanol (352 there, 351 here), acetone, diethyl ether and PH₃.
  **Unconfirmed: HCl's heat of vaporization (16 kJ/mol) and the other boiling points not matched to the notes.** All look right to the reviewer
  (HCl near 16.2), and none is close enough to its neighbors to change a key. Listed in `docs/college-science-needs-author.md`.
- Used at 390, 768, 1024 and 1440, light and dark, beside the flagship: same level.

## Files
`generalchemistry/assets/tools/intermolecular-forces-lab.js`, `.css`, `math/intermolecular-forces-lab.js` (`GchMath.intermolecularForcesLab`),
`generalchemistry/data/tools/intermolecular-forces-lab.json`, `scripts/lib/generalchemistry-tool-checks/intermolecular-forces-lab.mjs`, the test and
the sweep.
