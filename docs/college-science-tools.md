# Tools for General Chemistry, College Physics and Evolution

The plan, and the brief for each builder and reviewer. More than three tools a course from the start: the owner found three too few in the
college biology courses (2026-12-27). Every pick passes the two checks in "Picking what becomes a tool" (`docs/tools-v2-standard.md`, owner
2026-12-27); a course gets as many tools as pass, not a fixed number. Rules, files, preview, checks and report: "Builder" and "Reviewer" in `docs/college-bio-tools.md` (read `bch` as
`gch`, `cph` or `evo`; preview scripts `scripts/preview-<key>.sh`), plus all 15 rules of `docs/tools-v2-standard.md`. Look first at
`docs/scene-fx.md` for motion and scene art. The first tool of a course is free, the others Premium.

Every brief starts with rule 10's parts a to d (the best 2 or 3 existing tools opened and used, what is smart, what to fix, what ours does
better) and one line on why students struggle, from the source below **opened and read**. The evidence here was judged from search results and
abstracts on 2026-12-27; a builder who finds that a source does not say this stops and reports it. The cloud browser (`mcp__remote-browser__*`,
through ToolSearch) opens sites the shell cannot. Each tool must do something the nearest LevlPrep tool does not; open that one first.

| Course | Slug | Topic | The one idea | Nearest existing tool | Why it passed: where students struggle | Status |
|---|---|---|---|---|---|---|
| General Chemistry | `limiting-reactant-lab` | limiting-reactants | The reactant that runs out first sets how much product forms, whichever has fewer grams | none | After usual teaching 83 to 92% did the recipe right but 17% a problem needing the idea (Abban-Acquah and Ackah 2025, read by the builder). First named: Gauchon and Méheut 2007, doi 10.1039/B7RP90012K, page refused, not read | Built 2026-12-28, waiting for review |
| General Chemistry | `precipitation-lab` | precipitation-net-ionic | Dissolved ions move apart; only the pair that sticks leaves the water, and the rest watch | none | 13 of 20 general chemistry students chose a wrong picture of a dissolved salt (Kelly 2021, doi 10.1039/D0RP00071J, read by the builder; NC State thesis not opened) | Built 2026-12-28, waiting for review |
| General Chemistry | `line-spectra-lab` | bohr-line-spectra | Each jump between levels gives one color, and the gap sets the color | none | Serious difficulties tying lines to levels rather than to jumps (Ivanjek 2015, doi 10.1119/1.4901977) | Planned |
| General Chemistry | `molecular-shape-lab` | vsepr-shapes | Electron groups push apart, lone pairs push harder, and shape then sets polarity | ochem `viewer-3d` | Shape and polarity problems last after instruction (doi 10.1039/C2RP20116J; doi 10.1039/D0RP00354A) | Planned |
| General Chemistry | `intermolecular-forces-lab` | intermolecular-forces | The forces that set boiling point act between molecules, not inside them | none | Students draw the forces within molecules (Michigan State thesis etd 3380; NSF PAR 10505038) | Planned |
| General Chemistry | `reaction-rate-lab` | arrhenius-activation | Only collisions above the barrier count, so temperature and catalysts change the rate | chem `equilibrium-kinetics` | After a unit on rates, 24.9% of 245 grade 11 students held that heat raises the barrier and 23.3% that a catalyst does (Jusniar and others 2020, read by the builder). First named, not read: doi 10.1039/C8RP00063H, 10.1039/C5RP00176E | Built 2026-12-28, waiting for review |
| General Chemistry | `titration-lab` | weak-titrations | What is in the flask at each point explains the shape of the curve | chem `titration-curve-reader` | Students cannot link the curve to the solution and lean on formulas (Sheppard 2006, doi 10.1039/B5RP90014J) | Planned |
| General Chemistry | `galvanic-cell-lab` | galvanic-cells | Electrons go through the wire and ions through the bridge; the metals set the voltage | none | Among the hardest topics; current through the bridge is a standard error (RSC Education, doi 10.1039/C4RP00247D) | Planned |
| College Physics | `circuit-lab` | series-parallel | Charge is conserved at a junction and energy around a loop | none | Current is used up; the battery is a constant current source (McDermott and Shaffer 1992, doi 10.1119/1.17003; arXiv physics/0304040) | Built and reviewed 2026-12-28: PASS |
| College Physics | `electric-field-lab` | electric-field | Fields add as vectors, and the total tells a charge which way to go | none | Superposition and field lines confused (doi 10.1103/PhysRevPhysEducRes.17.020117) | Built and reviewed 2026-12-28: PASS |
| College Physics | `lens-lab` | thin-lenses | Every part of the lens helps make the whole image; distance against focal length decides what kind | none | Many expect half an image from half a lens, after teaching (Goldberg and McDermott 1987, doi 10.1119/1.15254, read by the builder: 55 to 75% after teaching) | Built 2026-12-28, waiting for review |
| College Physics | `induction-lab` | lenz-law | Only a changing flux makes a current, and the current fights the change | none | 81% knew a current flows, 45% gave its direction after a lab course (Secrest and Novodvorsky 2005, arXiv physics/0501093, read by the builder) | Built 2026-12-28, waits for review |
| College Physics | `slit-lab` | double-slit | Path difference, counted in wavelengths, decides bright or dark | none | Up to 40% could not express a distance in wavelengths (doi 10.1103/PhysRevSTPER.9.010106) | Planned |
| College Physics | `heat-engine-lab` | thermodynamic-processes | The area inside a PV loop is the work you get from heat | none | 80% of introductory students could not apply the first law after teaching (Meltzer 2008, peer.asee.org/3900) | Planned |
| Evolution | `beak-selection-lab` | measuring-selection | Selection changes who survives; the next generation shifts only if the trait is inherited | none | Wrong ideas about selection last through instruction; a simulation helped (doi 10.1007/s12052-009-0142-3; not readable on 2026-12-28, Kalinowski 2013, PMC3763015, read instead) | Built and reviewed 2026-12-28: PASS |
| Evolution | `parsimony-lab` | parsimony | The best tree is the one that needs the fewest changes | bio `tree-reading` | Students learn to read trees before they can build them (Halverson 2011, doi 10.1007/s12052-010-0307-0; doi 10.1186/1936-6434-6-16; only the second was readable on 2026-12-28, with Hobbs 2013, PMC3846518) | Built and reviewed 2026-12-28: PASS |
| Evolution | `island-drift-lab` | population-structure-fst | Drift pulls populations apart and gene flow holds them together | bio `hardy-weinberg-drift` | Drift is confused with selection, mutation and gene flow (Andrews 2012, PMC3433298, read by the builder) | Built 2026-12-28, waiting for review |
| Evolution | `breeder-lab` | breeders-equation | The slope between parents and offspring decides how much of the selection you keep | none | Documented trouble with quantitative genetics and heritability (Hancock thesis, core.ac.uk 196547199; Hiramatsu and Garland 2016) | Planned |
| Evolution | `hybrid-zone-lab` | hybrid-zones | Hybrid fitness and movement decide whether two species merge, hold a line or split | none | Speciation is among the most poorly understood core ideas (UBC Q4B inventory); little direct research (doi 10.1186/s12052-019-0105-2) | Planned |

Not passed, so not built (no evidence of struggle found yet, or notes and questions do the job): gas particles, phase diagrams, blood flow,
standing waves, dominance and selection curves, molecular clocks, hawk and dove. Any can come back with real evidence. `hybrid-zone-lab` has
the weakest direct evidence of those kept: its builder looks for better before building, or drops it.

Order: the first two of each course, then the rest. A tool starts once its topic is written.
