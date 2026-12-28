# Tools v2: General Chemistry Limiting Reactant Lab (brief and build notes)

Status file for `generalchemistry/tools/limiting-reactant-lab.html` (Chapter `stoichiometry`, topic `limiting-reactants`; free, the
course's first tool). Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (see Review).

## The one main idea
**The reactant that runs out first sets how much product forms, whichever has fewer grams.**

## Why students struggle
- **The study named in the plan (Gauchon and Méheut 2007, doi 10.1039/B7RP90012K) was not read.** Its page was refused in this session.
  The plan's line about it still rests on the abstract seen in search results.
- Read in its place: Abban-Acquah and Ackah 2025 (Journal of Mathematics, Science and Technology Education, "First principle approach and
  students' determination of limiting reagents"), 120 college students in Ghana, 60 taught the usual way. After teaching, 83% and 92% of those 60 got the two recipe
  problems right, but on a problem that needs the idea only 17% gave a full answer. Reported slips: comparing masses in place of
  moles, taking the reactant with the fewest moles, "there is no limiting reagent".
- So the recipe is not the problem. The tool shows what the recipe counts: how many times the equation can run.

## Research (rule 10)
| | PhET, Reactants, Products and Leftovers | Physics Classroom, Limiting Reactants Concept Builder |
|---|---|---|
| (a) Opened and used? | Opened in the cloud browser and seen. **Not operated**: it is drawn on a canvas that browser cannot click, and the workspace cannot reach the site | Opened; one problem of its mass table opened as a guest, not finished |
| (b) Smart | Real molecules before and after, side by side; leftovers have their own place | A table with before, change and after; moles, then grams |
| (c) To fix | The reaction itself is not shown; the number of runs is never named; three reactions; no grams | No picture at all; every box must be typed; four problems a level |

ChemCollective's limiting reagent tutorial was opened too: an old Flash film that was still loading, so it was not used.
(d) Ours: the molecules really react, atom by atom, beside trays where each column is one run, so the shorter row is the limiting one.

## The design
- **Picture:** a glass box of drifting molecules; a rack of trays, six columns, one column per run. Rows: first reactant, second, product.
- **Main control:** the end of each row. Dragging it adds molecules, and its place on the track is how many runs they are enough for.
- **Mix molecules:** they meet in the numbers of the equation, and every atom goes from an old molecule into a new one.
- **Weigh them:** the same box in moles, each amount on a balance. It opens on 12.1 g of H₂ against 64.0 g of O₂, where the heavier runs out.
- **Keep adding one:** the student draws the line that rises and goes flat; a second line for another fixed amount.
- Four reactions (1 to 2, 1 to 1, 2 to 1, 1 to 3). Watch again. "?" has the before, change, after table and what is simplified.

## Navigation
Explore (three tabs, four reactions) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then
Next problem. "?" and its close button return to the same screen. `?seed=4242&type=mix` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Predict the box 498, Which runs out first? 1,997, How much forms? 1,989, How much is left? 1,989, Read the graph 743, Set up the box 339
(the test holds floors under these). 31 reactions, 12 of them drawn. Numbers are read however they
are written (commas, units, powers of ten). Each common slip gets its own reply.

## Model and accuracy
- Runs = the smallest of amount ÷ coefficient; whole molecules use whole runs. Molar masses are the course's own.
- Said behind "?": every reaction goes on until something runs out (ammonia really stops earlier), real reactions go through many small
  steps, and a real box holds far more molecules, farther apart.
- "Run" for one pass of the equation follows the notes ("how many times the whole equation can run").

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-limiting-reactant-lab.test.mjs`: every setting of every drawn reaction against taking molecules out one
  run at a time; 2,000 random amounts against a search; the notes' worked problems; 300 problems of each kind answered again.
- `scripts/tools-v2/limiting-reactant-lab-sweep.mjs`: eleven widths, light and dark; after the last fixes five widths again (390, 768, 1024,
  1280, 1440), 6,356 checks, none failed. It counts the molecules drawn while they react. Also mouse, keys, reduced motion, wrong and right
  answers. Frames at 1440: median 17 ms, 95% within 17 ms.
- The checks found and we fixed: a crash in a crowded box, problems with fewer than four choices, an answer off the end of the track.

## Review (2026-12-28, independent)
**PASS.** Nothing blocks.
- Chemistry: all 31 equations balance; 6,000 problems (box, first, make, left) worked again from their printed text with separate atomic masses, none wrong.
- Rule 10: PhET's Molecules screen seen again (three reactions, before and after boxes, no grams, no count of runs), but its canvas could not be operated in review either, so
  **no one has used it by hand**; the brief says so. The Physics Classroom page was seen, its problems not opened again. The study was not reread. (d) holds: atoms move from old molecules to new ones, and one column is one run.
- Fixed: carbon could not be seen in the dark theme (CO₂, CS₂, CH₄ looked like loose atoms); the graph's label ran under its dot; small molecules in Test yourself at 1024; larger balances.
- Looked at 390, 768, 1024 and 1440, light and dark, with the flagship beside them in one theme per width; a wrong answer, then the shown answer, in all six kinds in that theme. The sweep ran again at those widths: 5,064 checks, none failed.

## Open
- At 320 px the cause line takes three rows. No touch drag on a real phone, no screen reader program, no students.
- The jars on the balances are filled by mass, also for gases ("?" says so).

## Files
`generalchemistry/assets/tools/limiting-reactant-lab.js`, `.css`, `math/limiting-reactant-lab.js` (`GchMath.limitingReactantLab`),
`generalchemistry/data/tools/limiting-reactant-lab.json`, `scripts/lib/generalchemistry-tool-checks/limiting-reactant-lab.mjs`, the test and the sweep.
