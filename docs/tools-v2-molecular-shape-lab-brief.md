# Tools v2: General Chemistry Molecular Shape Lab (brief and build notes)

Status file for `generalchemistry/tools/molecular-shape-lab.html` (Chapter `molecular-shape`, topic `vsepr-shapes`; Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: PASS.

## The one main idea
**Electron groups push each other apart, lone pairs push harder, and the shape then decides whether the molecule is polar.**

## Why students struggle (both studies opened and read)
- doi 10.1039/C2RP20116J: undergraduate general chemistry. Three diagnostics for a class, then six students interviewed, strong and weak. The
  weaker ones held loose pieces: most did not tie the shape to charges pushing apart, and lone pairs, with what they do to shape and
  polarity, gave trouble.
- doi 10.1039/D0RP00354A: older school pupils in Scotland, **not college students**. Drawings were often right while the written reasons were
  not: for some molecules only 36% or 17% of the same pupils' answers had correct text.
- So the pushing is something the student does and sees, lone pairs are drawn as large clouds with the angle measured live, and polarity is
  worked out from the arrows of the bonds, not from a rule.

## Research (rule 10)
| | PhET, Molecule Shapes | PhET, Molecule Polarity |
|---|---|---|
| (a) Opened and used? | Opened in the cloud browser; turned water on the Real Molecules screen. Its other buttons could not be reached there | Used with the keyboard on Three Atoms: moved atom A and watched the dipole arrow change |
| (b) Smart | A real 3D model to turn; groups spring apart | The arrow answers at once; an electric field turns the molecule |
| (c) To fix | Name and angles hide behind checkboxes; polarity is missing | Flat, three atoms only; bond dipoles off at the start; no lone pairs; the sum of the arrows is not shown |

(d) Ours: one model goes from groups to shape to angle to polarity, and the bond arrows are laid tip to tail so "they cancel" can be seen.
Nearest LevlPrep tool: ochem `viewer-3d` (its brief was searched, the tool was not opened). It shows fixed organic molecules; here the student builds
the shape, up to six groups, and gets polarity.

## The design
- **Push groups apart:** steppers for atoms (up to six groups in all) and lone pairs. Groups spring to their places. Pull one and it springs back.
  Drag or arrow keys turn the model. Hide the lone pairs to see why the shape's name leaves them out. A real example is named each time.
- **Is it polar?** Seven molecules. Tap an outer atom to swap it. Bond arrows, the same arrows tip to tail, and an electric field that turns only
  polar molecules.

## Navigation
Explore (two tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its
close button return to the same screen. `?seed=4242&type=shape` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Name the shape 540, Build it 114, Polar or not? 69, Find the polar one 1,999, Compare angles 1,892, Inside a larger molecule 111 (the test holds
floors under these). 112 molecules and ions. "Polar or not?" has one problem per molecule, so it repeats soonest. "Inside a larger molecule" shows the whole structure with the asked atom marked and its lone pairs left out.

## Model and accuracy
- Every molecule's lone pairs are counted again from its valence electrons, and its atoms from its formula, by the test.
- Angles without lone pairs are the ideal ones. With lone pairs, Explore shows the measured angle of the named example; questions say "less than
  109.5°" and the like, since the exact value differs from molecule to molecule.
- Polarity is worked out from the vector sum and agrees with symmetry for every molecule asked about.
- Said behind "?": other molecules with the same groups have other angles (PCl₃ 100°, NH₃ 107°); a swapped atom keeps the first molecule's
  angles; the arrows leave out the lone pairs' own share (NF₃ is only 0.24 D); in a real field molecules line up only a little.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-molecular-shape-lab.test.mjs`: electron counts, unit vectors and angles, polarity against symmetry and
  measured dipoles, 300 problems of each kind answered again by the validator, planted mistakes.
- `scripts/tools-v2/molecular-shape-lab-sweep.mjs`: eleven widths, light and dark, plus keys, answers and reduced motion.
  The last run at each width had no failure (320 and 360 after a fix). Frames at 1440: median 17 ms, 95% within 17 ms.
- The checks found and we fixed: steppers sticking out of the picture at 320, a cause line of three rows at 360 and 390.

## Open
- No touch drag on a real phone, no screen reader program, no students.

## Independent review (2026-12-28): PASS, after fixes
- **"Inside a larger molecule" showed only a name.** Now all 43 molecules are drawn as flat structures with the asked atom ringed in blue and "lone
  pairs not drawn", as in "Name the shape". After the answer the model shows the real neighbors (C, O, H), not X. A new test checks every
  drawing against its formula, and the marked atom's bonds and lone pairs against the key.
- Measured dipoles of NH₃ (now 1.47 D) and CH₃Cl (1.90 D) corrected from memory of the CRC values; not looked up.
- Lone pairs, shapes and polarity worked out again for the list: no wrong key. Rule 10 a to d are honest: the parts of PhET Molecule Shapes that
  could not be reached are said so. The ochem 3D viewer was not opened by the builder, and the brief says so.
- Used at 390, 768, 1024 and 1440, light and dark, beside the flagship: same level.
- Left: in a few models one atom stands behind another (the S of PSCl₃) until the model is turned.

## Files
`generalchemistry/assets/tools/molecular-shape-lab.js`, `.css`, `math/molecular-shape-lab.js` (`GchMath.molecularShapeLab`),
`generalchemistry/data/tools/molecular-shape-lab.json`, `scripts/lib/generalchemistry-tool-checks/molecular-shape-lab.mjs`, the test and the sweep.
