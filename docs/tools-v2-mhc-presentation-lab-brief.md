# MHC Presentation Lab (Immunology, third tool, Premium)

Built 2026-12-31 under `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map) and the plan in
`docs/college-courses-3-tools/immunology.md`, pick 3. Topic `class-i-presentation`; also `class-ii-presentation`,
`mhc-restriction`, `mhc-class-i-ii-structure`.

**One idea.** Where a protein was made decides which class carries it, and the groove decides which pieces fit.

Files: `immunology/assets/tools/mhc-presentation-lab.js` and `.css`, `immunology/assets/tools/math/mhc-presentation-lab.js`,
`immunology/data/tools/mhc-presentation-lab.json`, `scripts/lib/immunology-tool-checks/mhc-presentation-lab.mjs`,
`scripts/test/immunology-tool-mhc-presentation-lab.test.mjs`, one entry in `immunology/data/pages.json`.

## Rule 10: the best existing versions, opened and used

a. **Opened and driven in the cloud browser**, 2026-12-31:
1. `mysimulator.uk` **Antigen Presentation & T-cell Priming** (3D, Three.js): five stages stepped with Next, two
   sliders (TCR-MHC-peptide match, costimulatory signal), stage stats and long essays beside the scene.
2. `heyprof.app` **Antigen & antibody**: drag an antibody onto an antigen, only the matching shape docks, with a
   "fits" badge.
3. Nothing else: the NC State 3D-printed MHC array (Harris 2022) is plastic with STL files, not a page, and
   `mysimulator.uk`'s own search over 54,333 simulations returns **0 results** for V(D)J and nothing for MHC loading
   beyond the one above.
b. **Smart, and taken:** the first names its two signals in plain words and keeps one stage on screen at a time; the
   second makes the first move obvious in a second, and gives a verdict with no numbers. Both are honest that peptide
   editing is quality control.
c. **Fixed here:** in the first, nothing the student does changes the biology, the sliders only recolor the
   narration, class I against class II is in prose only, and the scene is a glowing abstract blob under walls of
   text. In the second, fit is a shape, which at college level is the misconception, not the lesson. Neither shows
   where a route can break.
d. **Ours:** the student drags the protein itself between the cytosol and the outside and watches the whole route
   follow, then takes a part out and sees the traffic stop at exactly that step with the pieces piling up in front
   of it, while the other route runs on.

## The picture

One cell cut open on a `LevlFx.canvas` over the SVG that holds the plot: the outside band at the top with a CD8 and
a CD4 T cell waiting, a waving bilayer with its heads, the cytosol with drifting granules and a nucleus filling the
bottom, an ER lumen across the middle, and an acid endosome on the right. The class I route runs up the left
(protein, proteasome barrel, TAP in the ER membrane, a class I molecule folding with its small partner); the class II
route up the right (cathepsins in the endosome, class II with its cover, HLA-DM). **Both routes are always drawn**,
the one this protein is not taking at 40% opacity, so neither half of the picture is ever empty. Beside it, the
complexes of each class at the surface hour by hour.

**Main control:** the protein itself, dragged between three stops (made here, taken in, taken in by a dendritic
cell). **Secondary, grouped and quiet:** six "take a part out" chips and one "add a ready-cut peptide". Six preset
cases. A player and a time handle on the graph.

## The model (`ImmMath.mhcPresentationLab`)

Two chains of pools stepped every 0.05 h for a day. Each station has one rate; taking its part out sets that rate to
zero, so the pool in front rises and nothing comes out behind. Sourced numbers, all on "?":
- **Supply** is the course notes' own worked problem: 4,000 copies a minute, a quarter destroyed at once, one in
  2,000 destroyed copies giving a peptide, so **30 complexes in the first hour** (checked in the test).
- **Anchors**: measured relative binding values for HLA-A\*02:01 from a positional scanning library, affinity
  readout (Rasmussen et al., *J Immunol* 2014;193(10):4790, Table I, opened and copied: P2 M 6.9, L 5.0; P9 V 8.4,
  L 2.7, I 2.5, M 2.1; AP values 64 and 74 mark the two anchors). The paper's own rule is used: RB above 2 favored,
  below 0.5 turned away. The course notes' four-peptide worked problem comes out right with this table, including
  "TLPHQEAGL may bind, perhaps less well".
- The two routes, the parts and what each one's loss costs, the three mice and the ready-cut peptide test, an empty
  class I falling apart within minutes, class II stable for days, lengths 8 to 10 and 13 to 25, TAP 8 to 16,
  the H-2 strains, and specific killing: the course notes.
- **Chosen, not measured** (named on "?"): the rate of each step, what a swallowed load supplies, the cross-presented
  share (15%), how many complexes a T cell needs (20), and the HLA-B\*27:05 and class II grooves, which follow the
  notes' rule and carry no measured table.

## Test yourself (eight kinds, generated)

`route` (which class, which T cell, with cross-presentation), `mice` (the notes' three mice, and the test that tells
TAP from beta-2 microglobulin), `anchors` (four generated peptides graded on the measured table), `windows`
(N - k + 1), `restrict` (a killing pattern, with the spared target that carries everything but the restricting
molecule), `killing` (specific killing with the leak taken off both numbers), `shown` (the supply problem), `parts`
(nine recall variants on the slips the notes name). Each question's picture is drawn so that it never shows the
answer to its own question.

## Checks

`node --test scripts/test/immunology-tool-mhc-presentation-lab.test.mjs`: 11 tests, all passing, including the model
against every cited number and 300 seeded problems of all eight kinds re-solved with separate code.
`node scripts/check-immunology-content.mjs`: 0 failing. Screenshots at 390, 768 and 1440 in light and dark, looked
at, plus reduced motion and the "?" sheet: no console errors, nothing overflowing, no touching labels.

## Decisions made for the owner (also one line each in `docs/tools-v2-owner-log.md`)

- Both routes are drawn at all times, the inactive one quiet, instead of hiding it: otherwise half the picture is empty.
- Six "take a part out" chips rather than a dropdown: they are one idea and discoverable; cathepsins are included so
  that the class II route can break in front of its own step.
- The dial has three stops, with cross-presentation as the third, rather than a separate tab.
- `parts` is the shallowest kind (nine variants). Everything else has hundreds.

## Independent review, 2026-12-31 (reviewer did not build it): PASS, after one fix
Driven as a new student at 320, 390, 768, 1024, 1280, 1440 and a phone on its side, light and dark, with motion off: the protein dragged to all three stops, every "take a part out" chip toggled on and off on each of the three routes, the ready-cut peptide, the six cases, the player, and all eight question kinds at 390, 1024 and 1440. No page or console error at any width, nothing scrolls sideways, every chip comes back when it is pressed again, and the three numeric kinds have Check on the first screen everywhere.

**One fix made by the reviewer.** "Run the day" crawled: the player handed back about 0.06 h a frame and the tool rounded the time to the nearest half hour before reading it back, so almost every frame's step was thrown away and the day took minutes instead of the six seconds it is set for (measured: 0.5 h of model time in 12 s). The player now keeps its own place between half hours (`tf`); the day runs in about eight seconds, steps half a day a press with motion off, and the handle, the cases and the quiz all keep their time. (The same fault was found and fixed in `germinal-center-lab`, where Play did not move at all. **Other `K.player` tools round inside `set` and read it back in `get` — AP® Calculus BC `taylor-lab` and AP® Psychology `development` look like the same pattern. For the lead.**)

**Model and problems redone.** All eight kinds were generated 400 times each (3,200 problems) and re-solved from the words alone with the reviewer's own code: **0 disagreements**. That includes every anchor question re-graded against Rasmussen's measured table (P2 M 6.9, L 5.0; P9 V 8.4, L 2.7, I 2.5, M 2.1): the key is the best of the four every time and never a close call (the runner-up is always at least 35% behind). The restriction patterns were re-solved by set logic (what the killed targets share, minus anything the spared target carries): exactly one molecule survives in every one of the 400, and it is the key. The supply arithmetic (4,000 a minute, a quarter destroyed, one in 2,000 giving a peptide, 30 complexes an hour), N − k + 1 and specific killing with the leak taken off both numbers all come out right. Each route and each knockout was also watched in the browser: the traffic stops at exactly the part that was taken out, the pieces pile up in front of it, and the other route runs on.

**Sources to open.** None opened by the reviewer tonight (no page reads were available), so Rasmussen 2014 and the course notes are taken on the builder's word. The anchor table is used consistently and the notes' four-peptide problem comes out as the brief says.

**Not blocking, for a later round.**
- The picture is the thinnest of the three Immunology tools against the flagship: at 1440 the cytosol is a large empty blue field, and the ER and the endosome are plain outlines beside the germinal center's crowd of drawn cells.
- `route` and `mice` have 49 and 35 different problems and one answer is right about half the time in each; `parts` has nine, as the brief says.
- At 1024 by 768 a `route` question leaves 64 px of its options under the frame's "More below".

**Redrawn 2026-12-31 (pictures only; model, problems and checks untouched).** A cell in section: drawn bilayer with a pit where a protein is taken in, rough ER with folds and ribosomes, Golgi, nucleus, vesicles on the route, drawn proteasome, TAP, cathepsins, HLA-DM and MHC molecules (class I groove shut, class II open at both ends), two T cells that glow when they can read. A part taken out leaves its empty outline; with no invariant chain class II goes past the endosome; the ready-cut peptide is now seen arriving. The slider moved down in its strip so the first cue covers nothing, and the question pictures use the same art.

## Weak points for the reviewer

- The pipeline rates are invented; the shapes of the two curves are therefore illustrative, and only the supply
  arithmetic and the anchor table are measured.
- A phone on its side (390 x 844 rotated, 844 x 390) was checked through `fitHeight`, but only with the browser's
  own emulation.
- The first cue sits over the bottom-left of the picture until the first drag.
