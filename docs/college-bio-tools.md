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
| Biochemistry | `peptide-charge-lab` | `peptide-charge` (`amino-acid-charge`) | Each group flips at its own pKa, and the charges add up; the net is zero at the pI | A peptide the student builds or picks, protons hopping on and off as pH is dragged, net charge curve; it drifts in a field. Endless random peptides: charge at a pH, pI, which way it moves | Built and reviewed 2026-12-27: PASS |
| Biochemistry | `backbone-lab` | `ramachandran` (`secondary-structure`) | Two angles set the backbone, clashes rule most pairs out, and repeating one pair makes a helix or a strand | A real 3D backbone that turns with phi and psi, clashing atoms glow, the point moves on the map; Gly, Pro and Ala maps; repeat the pair and see the helix or strand form | Built and reviewed 2026-12-28: PASS |
| Biochemistry | `purification-lab` | `purification-tables` (`protein-chromatography`, `protein-electrophoresis`) | Each step trades yield for purity, and picks a property (size, charge, binding) your protein has and others lack | A mix of proteins with real properties, a column that runs, fractions pooled by the student, SDS-PAGE gel and table that fill in | Built 2026-12-28, reviewed 2026-12-28: PASS (model and all eight problem kinds redone independently over 31,050 slice and order comparisons, 7,380 pooling routes and 3,200 problems, 0 disagreements; two must fixes made by the reviewer: aldolase's pI was 6.1 where rabbit muscle aldolase A is 8.1 to 8.6, which flipped the tagged extract's enzyme onto the wrong exchanger, and on a phone on its side the picture, the pooling bracket and the cause line all started below the fold; `docs/tools-v2-purification-lab-brief.md`) |
| Biochemistry | `electron-transport-lab` | `electron-transport-complexes` (`proton-motive-force`, `respiration-inhibitors`) | Electrons, protons and ATP synthase are tied together: stop one and the others stop, unless the membrane leaks | The inner membrane with moving electrons, pumped protons and a turning synthase; inhibitors, uncoupler, ADP; an oxygen trace the student reads | Built and reviewed 2026-12-28: PASS |
| Biochemistry | `fuel-map-lab` | `fed-fasted-states` (`tissue-metabolism`, `hormonal-control`) | Insulin, glucagon and energy need decide which pathways run, and organs trade fuels | Liver, muscle, fat and brain with fuels moving in the blood; after a meal, overnight, days of fasting, sprint, long run; switch an enzyme off | Built 2026-12-28, reviewed 2026-12-28: BLOCK (model and all six problem kinds redone independently, 0 disagreements, and all seven goals reachable over 38,592 settings; but on a phone on its side the time bar, the switches and the cause line are all below the fold while the cue says "Drag the time bar"; in Work the numbers the stage shows a liver captioned 48 g beside a question stating 100 g; and `GSHARE` reads Rothman's window averages as point values, so the model takes 51% of the first day's glucose from glycogen where he measured 36%. Six items fixed by the reviewer, including the page's claim that the budget "lands on about 86 g a day, half of it from the kidney" when it lands on 81 g and Owen reports 45%, and the ketone note, which now says in bold that every reading is a lean adult and gives both crossing days against the chapter's figure, 5 against 10; `docs/tools-v2-fuel-map-lab-brief.md`). Builder 2026-12-28: all three must fixes made (landscape layout; no numbers on the picture in Work the numbers; GSHARE refitted to Rothman's window averages, 64.4 / 81.8 / 96.0%), and all four should fixes, the chip height in part; waiting for the recheck |
| Microbiology | `unknown-lab` | `biochemical-tests` (`diagnosing-infections`) | Each result splits the list; choose the test that splits it best | A bench where tests are run and the tubes and plates really change color, a list that shrinks; many unknowns from a real result table | Built 2026-12-27, reviewed 2026-12-28: PASS |
| Microbiology | `plate-count-lab` | `counting-cells` | Dilute until colonies can be counted, then multiply back; only the countable plates count | Tubes, pipette and plates; colonies grow; count, pool plates, spot a pipetting error; endless problems. Say in the brief why the 30 to 300 or 25 to 250 range is used, as the course does | Built 2026-12-28 (`docs/tools-v2-plate-count-lab-brief.md`); the picking checks were redone first and it passes, see that brief |
| Microbiology | `resistance-lab` | `antibiotic-resistance` (`horizontal-gene-transfer`, `bacterial-mutation`) | The drug does not make resistance; it kills the rest, so the few already resistant take over, and plasmids pass resistance on | A living population on a plate or in a flask where rare resistant cells already sit before the drug; dose, stopping early, mutation rate, a donor with a plasmid meeting another species; the graph of the two groups. Must confront the idea that bacteria change because they need to. Not advice on taking medicine | Built 2026-12-28, reviewed 2026-12-28: PASS (one must fix made by the reviewer: the cause line, "?" and the tour claimed every resistant lineage starts before the drug, which 45 reachable settings disprove; `docs/tools-v2-resistance-lab-brief.md`) |
| Microbiology | `outbreak-lab` | `epidemiology-measures` (`transmission`, `vaccines`) | An outbreak grows while each case makes more than one new case; immunity stops it at 1 - 1/R0 | A town of rendered people who mix, catch it and recover, live epidemic curve; R0, vaccination, isolation; then incidence, prevalence, attack rate problems. Named diseases need sourced R0 ranges | Built 2026-12-28, reviewed 2026-12-28: PASS (one fix made by the reviewer: the measles line gave the course's "under 4 to over 200"; it now gives 3.7 to 203 from 18 studies and says where 12 to 18 comes from. Evidence upgraded from Eade 2025 to the exponential growth bias literature; `docs/tools-v2-outbreak-lab-brief.md`) |
| Microbiology | `antibody-lab` | `immune-memory` (`antibodies`, `vaccines`) | The second response is faster, larger and mostly IgG because memory cells are already there | Lymph node scene: the matching B cell is picked, copies itself, makes antibody; IgM and IgG curves over days; second exposure, booster, new strain; read a patient's titers | Built 2026-12-28 |
| Cell Biology | `replication-fork-lab` | `replication-fork` (`telomeres-telomerase`) | Both strands are built 5' to 3', so one is made in pieces | A fork that opens and is copied, with each protein at work; drag through time; take one protein out and see what piles up; the end of a chromosome | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `protein-sorting-lab` | `sorting-signals` (`er-translocation`, `nuclear-transport`, `mitochondrial-import`, `membrane-topology`) | A protein goes where its signals send it; with none it stays in the cytosol | A cell the protein travels through; add, delete or move signals; mutant cells; topology of a membrane protein; endless constructs | Built 2026-12-28, reviewed 2026-12-28: PASS (model and all 20 problem kinds redone independently, 0 disagreements; touch drag and the 1024 by 768 cut off lines fixed in the review) |
| Cell Biology | `pcr-lab` | `pcr-qpcr` | Primers mark the ends, and each cycle at most doubles the piece between them | Strands that part, primers that land, polymerase that copies, copies that pile up; design primers on a sequence; temperatures too low or high; qPCR curves and Ct problems. Say exactly when the target length product first appears (cycle 3) | Built and reviewed 2026-12-28: PASS |
| Cell Biology | `gene-to-protein-lab` | `genetic-code-trna` (`rna-splicing`, `ribosome-cycle`) | A change in DNA matters only through what it does to the RNA and then the protein | A gene copied to RNA, spliced and read by a ribosome in motion; change, add or delete any base, or hit the promoter, a splice site or a stop, and see which molecule changes and which does not; endless genes, code table one tap away. Keep replication, transcription and translation clearly apart | Built and reviewed 2026-12-28: PASS |
| Cell Biology | `signaling-lab` | `pathway-epistasis` (`rtk-ras-mapk`, `pi3k-akt`) | Break or jam on one step and see what still works downstream: the double mutant tells the order | A cell with the signal running from receptor to nucleus, steps the student turns off or locks on, drugs; then unknown pathways ordered from single and double mutants, endless | Built 2026-12-28, reviewed 2026-12-28: PASS (every order and sign enumerated with the reviewer's own code over 1,500 order and 1,500 "can the data tell" problems, and the other four kinds redone: 0 disagreements; erlotinib, trametinib, MK-2206, rapamycin, sotorasib and every named mutation checked against sources and all stand; the 1024 by 768 order dishes brought above the fold in the review; Find the fault has only 46 problems and Change the cell 58, now said so in the brief) |

### Why each passed the two checks (researched 2026-12-27)
- Peptide charge: students treat pKa as a number to calculate with and miss its meaning, even in biochemistry (Georgia State thesis, scholarworks.gsu.edu dec59071).
- Backbone: students recognise helices and sheets but their drawings show the hydrogen bonding is not understood (Harle and Towns 2013, BAMBED 41:369: 3 of 19 drew it right). The study does not cover φ, ψ or clashes.
- Purification: chromatography rests on interactions students find hard; a good simulator exists to learn from, Protein Purification (1983 on, free online; amser.org/g20243).
- Electron transport: common misconceptions, and students miss how the parts depend on each other (CourseSource DNP lesson, qubeshub.org id 2594).
- Fuel map: pathway dynamics and regulation is a named threshold concept (Loertscher 2014, PMC4152212; PMC8715806).
- Plate count: the builder redid this check 2026-12-28 and found it, so it is no longer thin. March 2011 (JMBE 12:152, PMC3577249): a plain plate-count pretest scored a mean of **0 per cent** over 96 students. Boomer 2021 (JMBE 22:2237): after the lab had been taught and done, 64 **majors** scored 88 per cent on one-step dilution math, 54 on two-step and **37 on three-step** (60 on the final), while rating themselves 73; the paper names complex dilution math and "the nuances of multistep viable counting procedures and outcomes" as the greatest barriers. Check 2 passes narrowly: the arithmetic alone belongs in the notes and the bank (a lecture took March's students from 0 to 68 to 92), and what the tool carries is the procedure, the countable range as a Poisson fact, and planning a series. Reasoning in `docs/tools-v2-plate-count-lab-brief.md`.
- Resistance: documented wrong ideas, bacteria changing because they need to (Richard 2017, PMC5589435); gene transfer unfamiliar (PMC9753655).
- Outbreak: herd immunity called very challenging to teach (Eade 2025, Am Biol Teach 87:122).
- Antibody: a learning progression for immunity records many misconceptions (feduc.2025.1648972).
- Protein sorting: students muddle where a protein is made and what a signal proves (CBE 05-08-0096 appendix 4; Tang 2006).
- PCR: students unclear on how primers are designed and why they pick out a piece (PMC9753725; PMC2262110).
- Signaling: students often struggle with epistasis in signaling pathways (Knight 2013, jmbe.v14i2.560).
- Gene to protein: central dogma problems persist in college, copying confused with expression (Wright 2013, PMC3706170).
- Replication fork: in interviews students gave the 5′ to 3′ direction as a fact they had been told, and hedged on leading and lagging (Southard 2016, PMC4803096). Thin: one study.
- Unknown: in logs of five students solving 20 unknowns, none learned to use as few tests as an expert (Johnson and Gedney 2001, PMC3633117). Thin: five students.

Swapped out: `heat-killing-lab` (no evidence that students struggle, and it is mostly a calculation the notes and questions cover) and
`microtubule-lab` (only general evidence that moving cell parts are hard to picture). Either can come back with better evidence.

Each brief starts with rule 10's parts a to d. The cloud browser tools (`mcp__remote-browser__*`, through ToolSearch) open sites the shell cannot.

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
- Rule 10's parts a to d first: open and use the best 2 or 3 existing tools. Take ideas, never art, text or data.
- Preview with the course's own preview script in your own folder: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-<course>.sh <chapter id>`.
  Never commit generated pages (the chapters are published now; the lead rebuilds every page once at the end).
- Screenshots at 390, 768 and 1440, light and dark, beside the flagship's. Drive it: drag to both ends, run every mode, reduced motion,
  keyboard, no console errors, nothing overflowing. The machine has two cores: one browser at a time; stop it by its own process id (never pkill by name, others share the machine).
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
