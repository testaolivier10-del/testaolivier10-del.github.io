# Tools for Biochemistry, Microbiology, Cell and Molecular Biology

The plan, and the brief for each builder and reviewer. Standard: `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map).
How a tool plugs into a course: "Tools" in `docs/genetics-architecture.md` (same engine; read `gen` as `bch`, `mbi` or `cel`). Worked
examples on this engine: `genetics/assets/tools/chi-square-lab.js` and `lac-operon.js`. Motion and scene art: `docs/scene-fx.md`.

| Course | Slug | Chapter and topic | The one idea | Status |
| --- | --- | --- | --- | --- |
| Biochemistry | `enzyme-kinetics-lab` | 7, inhibition | Km and Vmax are read from how rate climbs with substrate; each inhibitor type moves them its own way | Built and reviewed 2026-12-27: PASS |
| Biochemistry | `buffer-lab` | 1, buffers and titration | A buffer holds pH while both forms are there, and gives way when one runs out | Built and reviewed 2026-12-27: PASS |
| Biochemistry | `oxygen-binding-lab` | 5, hemoglobin | Cooperativity lets hemoglobin load in the lungs and unload in tissue; pH, CO2 and BPG shift the curve | Built and reviewed 2026-12-27: PASS |
| Microbiology | `growth-curve-lab` | 6, growth | Doubling makes a straight line on a log scale; the curve bends when food runs out or a drug acts | Built and reviewed 2026-12-27: PASS |
| Microbiology | `gram-stain-lab` | 1 and 2, staining and cell walls | Each step acts on the wall, so a skipped or mistimed step gives a wrong color | Built and reviewed 2026-12-27: PASS |
| Microbiology | `mic-lab` | 8, susceptibility testing | A zone or a clear tube means growth stopped; size alone does not rank drugs | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `membrane-potential-lab` | 9, membrane potential | The voltage sits near the equilibrium potential of whichever ion can cross | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `gel-lab` | 8, restriction maps and gels | Cut sites set the fragment lengths, and small fragments run farther | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `cell-cycle-lab` | 15, checkpoints | Cyclin builds up until it throws a switch, and checkpoints can hold the switch | Built and reviewed 2026-12-27: PASS |

## Round two (owner 2026-12-27: "Build them all now"): five more per course, eight each like Genetics

All are `"premium": "tools"` except `replication-fork-lab`, which is free (Cell and Molecular Biology had one free tool). The idea and the
picture below are the brief; the builder decides the rest and logs each decision. Status: Planned, Built, PASS or BLOCK.

| Course | Slug | Topic (also) | The one idea | Picture and problems | Status |
| --- | --- | --- | --- | --- | --- |
| Biochemistry | `peptide-charge-lab` | `peptide-charge` (`amino-acid-charge`) | Each group flips at its own pKa, and the charges add up; the net is zero at the pI | A peptide the student builds or picks, protons hopping on and off as pH is dragged, net charge curve; it drifts in a field. Endless random peptides: charge at a pH, pI, which way it moves | Planned |
| Biochemistry | `backbone-lab` | `ramachandran` (`secondary-structure`) | Two angles set the backbone, clashes rule most pairs out, and repeating one pair makes a helix or a strand | A real 3D backbone that turns with phi and psi, clashing atoms glow, the point moves on the map; Gly, Pro and Ala maps; repeat the pair and see the helix or strand form | Planned |
| Biochemistry | `purification-lab` | `purification-tables` (`protein-chromatography`, `protein-electrophoresis`) | Each step trades yield for purity, and picks a property (size, charge, binding) your protein has and others lack | A mix of proteins with real properties, a column that runs, fractions pooled by the student, SDS-PAGE gel and table that fill in | Planned |
| Biochemistry | `electron-transport-lab` | `electron-transport-complexes` (`proton-motive-force`, `respiration-inhibitors`) | Electrons, protons and ATP synthase are tied together: stop one and the others stop, unless the membrane leaks | The inner membrane with moving electrons, pumped protons and a turning synthase; inhibitors, uncoupler, ADP; an oxygen trace the student reads | Planned |
| Biochemistry | `fuel-map-lab` | `fed-fasted-states` (`tissue-metabolism`, `hormonal-control`) | Insulin, glucagon and energy need decide which pathways run, and organs trade fuels | Liver, muscle, fat and brain with fuels moving in the blood; after a meal, overnight, days of fasting, sprint, long run; switch an enzyme off | Planned |
| Microbiology | `unknown-lab` | `biochemical-tests` (`diagnosing-infections`) | Each result splits the list; choose the test that splits it best | A bench where tests are run and the tubes and plates really change color, a list that shrinks; many unknowns from a real result table | Planned |
| Microbiology | `plate-count-lab` | `counting-cells` | Dilute until colonies can be counted, then multiply back; only the countable plates count | Tubes, pipette and plates; colonies grow; count, pool plates, spot a pipetting error; endless problems. Say in the brief why the 30 to 300 or 25 to 250 range is used, as the course does | Planned |
| Microbiology | `heat-killing-lab` | `heat-killing-kinetics` (`sterilization-disinfection`) | Heat kills a fixed fraction per minute: D is minutes per tenfold drop, z is degrees per tenfold change in D | An autoclave or canning retort with cells that die, a straight log line, D against temperature; endless D, z, F and survivor problems. Never household canning advice: say follow a tested recipe | Planned |
| Microbiology | `outbreak-lab` | `epidemiology-measures` (`transmission`, `vaccines`) | An outbreak grows while each case makes more than one new case; immunity stops it at 1 - 1/R0 | A town of rendered people who mix, catch it and recover, live epidemic curve; R0, vaccination, isolation; then incidence, prevalence, attack rate problems. Named diseases need sourced R0 ranges | Planned |
| Microbiology | `antibody-lab` | `immune-memory` (`antibodies`, `vaccines`) | The second response is faster, larger and mostly IgG because memory cells are already there | Lymph node scene: the matching B cell is picked, copies itself, makes antibody; IgM and IgG curves over days; second exposure, booster, new strain; read a patient's titers | Planned |
| Cell Biology | `replication-fork-lab` | `replication-fork` (`telomeres-telomerase`) | Both strands are built 5' to 3', so one is made in pieces | A fork that opens and is copied, with each protein at work; drag through time; take one protein out and see what piles up; the end of a chromosome | Planned |
| Cell Biology | `protein-sorting-lab` | `sorting-signals` (`er-translocation`, `nuclear-transport`, `mitochondrial-import`, `membrane-topology`) | A protein goes where its signals send it; with none it stays in the cytosol | A cell the protein travels through; add, delete or move signals; mutant cells; topology of a membrane protein; endless constructs | Planned |
| Cell Biology | `pcr-lab` | `pcr-qpcr` | Primers mark the ends, and each cycle at most doubles the piece between them | Strands that part, primers that land, polymerase that copies, copies that pile up; design primers on a sequence; temperatures too low or high; qPCR curves and Ct problems. Say exactly when the target length product first appears (cycle 3) | Planned |
| Cell Biology | `microtubule-lab` | `microtubule-dynamics` (`actin-dynamics`, `mitotic-spindle`) | A GTP cap keeps the end growing; lose it and the end collapses | A tube whose tubulin pieces join, change to GDP and peel away, length over time; tubulin level, cap, taxol, colchicine; how a spindle finds a chromosome; read growth, shrinkage, catastrophe and rescue from a trace | Planned |
| Cell Biology | `signaling-lab` | `pathway-epistasis` (`rtk-ras-mapk`, `pi3k-akt`) | Break or jam on one step and see what still works downstream: the double mutant tells the order | A cell with the signal running from receptor to nucleus, steps the student turns off or locks on, drugs; then unknown pathways ordered from single and double mutants, endless | Planned |

Lessons from round one's reviews, so they are not repeated: check every worked number and every "why" line by hand; the first cue must fit the
first screen; dark mode buttons and small laptops (1024 by 768) need a look; no unsourced case or claim; reduced motion must not lag a frame.
Owner, 2026-12-27: show movement where things really move and do not hold back, but the picture must say its idea clearly.
Practice in a tool meant to feel endless needs depth in every kind of problem, not one example each. Lines on the page stay short.

## Builder
You own only your slug: `assets/tools/<slug>.js/.css`, `assets/tools/math/<slug>.js`, `data/tools/<slug>.json`, the check in
`scripts/lib/<course>-tool-checks/`, the test `scripts/test/<course>-tool-<slug>.test.mjs`, a short brief `docs/tools-v2-<slug>-brief.md`,
and one entry in the course's `data/pages.json` (`"premium"`: leave free or paid as Genetics does it, free for the first tool of a course).
Shared `<px>-tools.js`, `tool-kit2` and `course/*` stay as they are; if one has a bug, report it.
- Use the exact topic id from the map. Numbers come from a tested model with real, sourced parameters; say on "?" what is simplified.
- Research the best existing versions by web search first. Take ideas, never art, text or data.
- Preview with the course's own preview script in your own folder: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-<course>.sh <chapter id>`.
  Never commit generated pages (the chapters are published now; the lead rebuilds every page once at the end).
- Screenshots at 390, 768 and 1440, light and dark, beside the flagship's. Drive it: drag to both ends, run every mode, reduced motion,
  keyboard, no console errors, nothing overflowing. The machine has two cores: one browser at a time, close it when done.
- One line per decision made for the owner in `docs/tools-v2-owner-log.md`. Commit your paths only; do not push; start no other agents.
- The Genetics adapter works unchanged in Biochemistry (checked 2026-12-27 with `enzyme-kinetics-lab`): `BchTools.mount`, `BchMath.<camelSlug>`,
  `BchCalc` recipes (`pick` for an object result), page keys and records. Copy from the worked examples also: the CSS rule for a phone on its
  side, and `transition: none` on the scene and its SVG (with reduced motion the site shortens every transition, so a new height lags a frame).
  At 1024 the Test yourself stage is only about 550 px wide. The cover goes in `assets/covers/tools/<course>/` with its `index.json`; the home
  page's tool line is `tools` in `scripts/lib/course-homes.json`.
- Reply in under 12 lines: what works, what is weak, what is not done.

## Reviewer
You did not build it. Check every rule, the science (recompute the model yourself against a source), the picture at all three widths and both
themes, and Test yourself's flow. Fix what is small; list what blocks. Write PASS or BLOCK with reasons in the tool's brief and the table above.
