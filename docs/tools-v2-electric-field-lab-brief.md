# Tools v2: College Physics Electric Field Lab (brief and build notes)

Status file for `collegephysics/tools/electric-field-lab.html` (Chapter 16, topic electric-field). Premium. Standard:
`docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (last section).

## The one main idea
**Fields add as vectors, and the total tells a charge which way to go.**

## Why students struggle (source opened and read)
Campos, Hernandez, Barniol and Zavala 2021 (doi 10.1103/PhysRevPhysEducRes.17.020117, open access, 322 engineering students in Mexico,
open questions). In the electric version, 35% added the fields of two charges correctly; 14% drew each charge's field and never added them;
14% mixed up field and force; 7% added them in the wrong direction. For the field itself, 26% drew a mix of vectors and field lines. The
paper also cites earlier work where students count only the nearest charge. These became our wrong answers and hints.

## Research (rule 10)
**(a) Opened.** PhET Charges and Fields and Physics Classroom Electric Field Lines, both in the cloud browser. That browser cannot drag on
either, so they were looked at, not worked. The bead part has no third tool that we opened.
**(b) Smart.** PhET: charges and field sensors pulled from a box, arrows over the whole space, amounts in nC. Physics Classroom: one press adds a charge.
**(c) To fix.** Both open empty. On their opening screens nothing shows one arrow for each charge, or how a total comes from them, and
nothing says that field lines are not paths.
**(d) Ours is better because** every ball's own arrow and the tip to tail sum are on the picture as you drag, and then a real charge is
let go in that field.

## The design
- **Picture, tab 1, Add the arrows:** charged metal balls in a glass dish of oil with floating seeds that turn along the field, the classic
  demonstration. Drag the point, or a ball. Numbered arrows for the balls, thin tip to tail lines, a purple total with its size.
- **Tab 2, Let a charge go:** the same balls on an air table with field lines. A + or − bead (1 nC, 0.2 g) starts from rest and really
  moves by F = qE, in real time. Field and force arrows ride on it, and its trail stays.
- **On screen in Explore:** purpose line, two tabs, picture, set-ups list, charge stepper, add a ball, undo; bead sign and Let go on tab 2; cause line.
- Up to four balls, −5 to +5 nC. Behind "?": a table with each ball's field and its parts, the rules, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; different problems in 1000 seeds)
Draw the total (1000, by turning an arrow), Find the zero spot (about 970, by dragging the point), What changes the field? (about 405, nine kinds),
One charge (630), Two on a line (1000), Two at an angle (790), Force on a charge (950). In the first two the seeds lie at random
until the answer is in, since they would give it away; then they turn. `?seed=4242&type=arrow` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem; Open this in Explore | Explore (top bar) |

## Model and accuracy
- Coulomb's law for each ball (`CphCalc.field`), added as vectors. Every arrow on screen shares one scale, which shrinks in very strong fields.
- Bead: velocity Verlet with steps small enough to keep energy; field lines: four for each nC, traced along the field.
- Said behind "?": point charges, no effect of oil or dish, no friction, the bead does not move charge on the balls, and in a flat slice the
  count of lines that end on a ball can be off by one or two.

## Checks run (2026-12-28)
- 4,000 random set-ups against the force on a test charge in SI units and against the slope of the potential; 300 bead runs against
  charge times voltage; lines against the field; 300 problems of each type solved again; the notes' worked numbers.
- Playwright: dragging, touch layout, keys, add and undo, both beads, leaving in the middle of a run, reduced motion; 98 problems each at 360, 1024 and
  1440 (after the last size change: 360 and 1024). Widths 320 to 1920 and 844 by 390: no sideways scroll, no console errors. By eye at
  390, 768, 1024 and 1440, light and dark.
- Frames during a drag with the CPU slowed 4 times: median 17 ms at 390 and 1440, 95th percentile 17 and 50 ms.

## Open
- A bead can circle for a long time; its run stops after 12 seconds.
- No real phone, screen reader program or students.

## Independent review, 2026-12-28: PASS
- **Physics recomputed** in SI units: 500 random set-ups, 400 problems of each type, 12 bead runs against a separate integrator (within 0.004 cm).
- **Fixed, wrong words:** a path that clearly bent was called "a straight path, the force never turned". It now says what the bead did: straight,
  bends, back and forth on one line, or not a field line.
- **Fixed, numbers that disagreed:** in What changes the field? the picture could show 173,000 beside the answer 172,000; such problems are no
  longer made. A sum that looks one off in Two on a line now says it was worked before rounding.
- **Fixed, picture:** labels find a free place (280 problems at 360, 390 and 1024: none touch a ball or each other). The first cue no longer covers a
  ball, and the opening pair sits lower. On wide screens the bead's buttons are in the top row, so both tabs are the same size. On a small
  screen, balls that had to move up for tab 2 go back. On a phone on its side the picture fits the screen.
- **Rule 10, a to d, honest:** both rivals opened again; their opening screens are as described. The study's percentages (35, 14, 14, 7, 26) were not
  checked again: its page was refused to the reviewer. They rest on the builder's reading.
- Beside the flagship at 390 and 1440 (Premium opened in the preview copy only): same level. No real phone, screen reader or student.

## Files
`collegephysics/assets/tools/electric-field-lab.js`, `.css`, `math/electric-field-lab.js` (`CphMath.electricFieldLab`),
`collegephysics/data/tools/electric-field-lab.json`, `scripts/lib/collegephysics-tool-checks/electric-field-lab.mjs`,
`scripts/test/collegephysics-tool-electric-field-lab.test.mjs`, the cover.
