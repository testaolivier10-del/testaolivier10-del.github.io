# Tools plan: General Biology (`generalbiology`, prefix `gbi`)

Planned 2026-12-30. **Seven picks** in build order; the first is free, the rest Premium. Four of the seven are about plants on purpose: that is where our other biology courses have the least.

## Status (builder and reviewer write one line per tool)
| Tool | State | Brief |
|---|---|---|
| `plant-mass-lab` | Built 2026-12-30; independent review 2026-12-31: **PASS** | `docs/tools-v2-plant-mass-lab-brief.md` |
| `random-walk-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** | `docs/tools-v2-random-walk-lab-brief.md` |
| `sugar-flow-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** | `docs/tools-v2-sugar-flow-lab-brief.md` |
| `cell-identity-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** | `docs/tools-v2-cell-identity-lab-brief.md` |
| `water-pull-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** (model and all six kinds redone over 1,800 problems and a full knob search for every "Set the tree" goal, 0 disagreements; the line never ran ahead of the picture; no fix needed) | `docs/tools-v2-water-pull-lab-brief.md` |
| `gill-flow-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** (both flows integrated again by the reviewer and all six kinds redone over 1,800 problems, 0 disagreements; the line never ran ahead). The review also corrected the notes, lesson, questions and glossary, which claimed a fish takes up "more than three quarters" of the oxygen where measured values are about 30 to 68% | `docs/tools-v2-gill-flow-lab-brief.md` |
| `life-cycle-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** (the cycle written again by the reviewer, plants and the animal, and all six kinds redone over 1,800 problems, 0 disagreements; no fix needed) | `docs/tools-v2-life-cycle-lab-brief.md` |

**For the next builder.** The forked adapter works unchanged (`GbiTools.mount`, `GbiMath.<camelSlug>`, records, the `generalbiology-*` events; compared with Developmental Psychology's, only names differ).
`scripts/preview-generalbiology.sh` is fixed: it stopped because the course has no path file yet. Name chapter ids: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug>/site scripts/preview-generalbiology.sh photosynthesis`;
its line about `build-paths` is harmless. Plant art (leaf, bean plant, seedling, seed, roots) is `generalbiology/assets/tools/gbi-plant.js`: put `"plant": true` in the tool's `pages.json` entry to load it.
Tools of a paid chapter build only when you name that chapter (`plant-form-transport`, `gene-regulation`), not `photosynthesis`.
`sugar-flow-lab.js` has a stem cut open along any curve (`curve`, `at`, `band`, `tube`: phloem, xylem, gauges) and a tomato plant with garden and soil: start `water-pull-lab` from it. Add each tool to
`tools` in `scripts/lib/course-homes.json`. A room lit by one drawn lamp, molecules on glows and a marked atom: copy from `plant-mass-lab.js`.

| # | Slug | Topic (also) | The one idea | Evidence |
|---|---|---|---|---|
| 1, free | `plant-mass-lab` | `calvin-cycle` (`redox-respiration-overview`, `carbon-water-cycles`) | A plant's dry mass comes from CO2 and water, and leaves again as CO2 and water | Strong |
| 2 | `random-walk-lab` | `diffusion-channels` (`cell-theory-size`) | No molecule aims anywhere; the crowd spreads because each one wanders | Strong |
| 3 | `sugar-flow-lab` | `phloem-sugar-transport` | Sap moves because of the pressure difference between two ends, not the pressure at one | Strong |
| 4 | `cell-identity-lab` | `transcription-factors-rna-control` (`differentiation-stem-cells`) | Every cell has the same genes; its own set of transcription factors decides which run | Good |
| 5 | `water-pull-lab` | `transpiration-stomata` (`water-potential`) | Drying leaves pull the whole column of water up; the roots do not push it | Fair |
| 6 | `gill-flow-lab` | `gas-exchange-surfaces` | Opposite flows keep a difference alive along the whole gill | Fair, no student count |
| 7 | `life-cycle-lab` | `plants-move-to-land` (`mosses-bryophytes`, `ferns-seedless-vascular`, `gymnosperms-seeds`, `angiosperms`) | Meiosis makes spores, mitosis makes gametes, and two bodies take turns | Fair to thin: build last |

## How the checks were done (read this first, builder)
- "Read" means opened through WebFetch, which returns a summary and not the full text. **Open a source again before quoting a number on a page.** 25 web searches used (the limit).
- **Rule 10 is only partly met.** Driven: Cornell leaf simulator, LabXchange Transpiration and Surface Area, the Singapore potometer, HHMI Genetic Switches. Opened but not driven: PhET Diffusion, Membrane Transport and
  Gene Expression Essentials (their canvas took no clicks or keys here), LabXchange Photosynthesis (first page only). No free working tool was found for picks 3, 6 and 7: the Oxford animations need an account and the
  Macmillan page did not load. Where an entry says so, the builder looks again with a normal browser before the brief.
- Our own tools were read in the code (header, model, tabs), not played.
- Numbers marked (checked) were computed here. Numbers marked (notes) are in this course's notes: use the same ones, so tool and notes agree. Numbers marked (set) are choices for a readable picture: say so in "?".

## 1. `plant-mass-lab` (free)
**Evidence, strong.** Wilson and others 2006 ([PMC1681358](https://pmc.ncbi.nlm.nih.gov/articles/PMC1681358)), biology majors in a large first course: on seeds sprouted in the dark, 70% chose wrong at first and 76% after talking
it over with classmates. Of 33 who explained weight loss in writing, 1 in 33 or so named CO2 and water. Parker and others 2012 ([PMC3292062](https://pmc.ncbi.nlm.nih.gov/articles/PMC3292062)), 263 to 449 students an
item: between about 44% and 69% missed questions on how a plant loses mass. Both are college samples.
**Rule 10**
- a. [Cornell leaf simulator](https://xiangtaoxu.eeb.cornell.edu/teaching/bioee1610/photosynthesis.html), driven (desert setting, carbon and water charts). [LabXchange Photosynthesis and Cellular
  Respiration](https://www.labxchange.org/library/items/lb:LabXchange:0cf2328b:lx_simulation:1), first page only: a water plant in a pH dye.
- b. Smart: Cornell gives a day's total for carbon and water side by side, and says what it leaves out. LabXchange has you predict before you run.
- c. Fix: Cornell is charts and research symbols, with one leaf and no plant that gains weight. LabXchange opens on a page of text, and a dye's color stands in for CO2, so mass is never seen.
- d. Ours puts a living plant on a scale and lets you follow the atoms that change the reading.

**Picture.** A bean plant in soil under a glass dome, on a brass balance. CO2 and water drift in the air. The plant's dry mass is a stack of carbon built into stem and leaves; the soil has its own small scale.
**Main control.** The sun: drag it from night to full light. Quiet second control: days. A tap on any CO2 molecule tags its carbon, and the tag is followed into sugar, stem or back to the air.
**Moves.** CO2 enters leaves and O2 leaves; CO2 also leaves all the time from roots, stem and leaves, by day too; the plant thickens or thins; the balance swings.
**Presets.** Seeds in the dark; dim light where in equals out; full sun; night; a plant fed carbon-13 dioxide.
**Test yourself.** Heavier, lighter or the same (random light, days, start mass); grams of CO2 for a gain in sugar; which source gave this atom; net exchange from two rates; where the lost mass went; reading a scale trace over
two days.
**Model.** 6 CO2 + 6 H2O gives C6H12O6 + 6 O2. For 1 g of sugar: 1.47 g CO2 and 0.60 g water in, 1.07 g O2 out (checked). Gross rate = Pmax × light ÷ (light + half value), respiration steady at one temperature. Pmax 21 and
respiration 1 µmol per m² per s (set; the Cornell sun leaf levels off near a net 20). Simplified: dry mass is all sugar, minerals (a few percent) come from soil and are drawn as such, no photorespiration. Always write **dry mass**.
Write our own seed problem: do not reuse the published one.
**Nearest.** Env Sci Cycles moves an atom between reservoirs of the planet, and AP® Biology Energy flow counts energy up a food chain. Neither weighs a plant or shows that it respires.

## 2. `random-walk-lab`
**Evidence, strong.** Garvin-Doxas and Klymkowsky 2008 ([PMC2424310](https://pmc.ncbi.nlm.nih.gov/articles/PMC2424310)): in about 100 college essays, over 95% made diffusion a directed movement that needs a gradient; few mentioned
random motion. A Swiss test of 67 first year students ([CBE 22-05-0097](https://lifescied.org/doi/10.1187/cbe.22-05-0097)): 52% right on the diffusion item, 48% on average over nine items.
**Rule 10**
- a. [PhET Diffusion](https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_all.html) and [PhET Membrane Transport](https://phet.colorado.edu/sims/html/membrane-transport/latest/membrane-transport_all.html), opened, not driven.
- b. Smart: a divider you remove, a flow rate for each direction, a count for each side.
- c. Fix: Diffusion opens on an empty black box with eight number fields, two of them mass and radius. From its opening screen nothing lets you follow one particle.
- d. Ours sets one marked molecule beside the crowd, so the student sees aimless steps and a steady spread at once.

**Picture.** A drop of dye in a drawn dish of water, molecules large; one wears a gold tag and leaves a trail. A second tab, How far, shows a cell, a worm and a tree trunk on one road.
**Main control.** The crowd's start: drag molecules to the left or right side. A pore in the wall opens wide or narrow (quiet). In How far, drag the distance.
**Moves.** Every molecule jitters the whole time, also at equilibrium; two counters tick for crossings left and right. They become nearly equal, never zero.
**Presets.** All on one side; 18 and 6; equal sides; six molecules only (the count wobbles); two dyes that spread independently.
**Test yourself.** Which way will the tagged one go next (it cannot be known); net flow from two crossing rates; what goes on at equilibrium; time for a new distance; two solutes at once; spot the sentence that gives a molecule a wish.
**Model.** Each molecule steps at random, reflected at walls; chance to cross is proportional to pore size, the same from both sides, so expected net flow is k × (left − right). For 24 molecules at equilibrium the typical wobble is
about 2.4 (checked). Time over a distance in one dimension: x² ÷ 2D with D = 10⁻⁹ m²/s, a round value for a small molecule in water: 10 µm 0.05 s, 100 µm 5 s, 1 mm 8 min, 1 cm 14 h, 1 m about 16 years (checked). Builder: cite a table for D.
**Nearest.** Osmosis and Water potential (AP® Biology) follow water and a cell's shape; Membrane Potential Lab (Cell Biology) adds charge. None follows one molecule or gives time against distance. This also carries the useful half of "why cells are small".

## 3. `sugar-flow-lab`
**Evidence, strong.** An NSF study of flow reasoning ([par.nsf.gov 10487490](https://par.nsf.gov/servlets/purl/10487490)) asked about phloem sap and blood; its validation set had 1,050 answers from 935 students at the start of term. The most
common mid level pattern was that high pressure pushes, with no second pressure. At the end 30% of upper division students were still at levels 1 or 2. The items gave the pressures: loading sugar was outside the study.
**Rule 10**
- a. None could be used. [Oxford's Pressure Flow Model](https://learninglink.oup.com/access/content/life-12e-student-resources/hillis12e-life-chapter-33-animation-2) asks for an account. Builder: look again.
- b, c. Not judged, since nothing was seen.
- d. Ours lets the student set both ends and see that the difference, not the larger number, drives the sap.

**Picture.** A tomato plant cut open: one leaf, one fruit, one root, joined by a sieve tube with xylem beside it. A pressure gauge sits at each end.
**Main control.** Sugar loaded at the leaf. Same idea, quieter: sugar used up at the fruit.
**Moves.** Sugar goes in, water follows from the xylem, the tube swells and its gauge climbs; sap streams; water returns at the sink. With equal gauges the stream stops, however high they read.
**Presets.** Sunny leaf and growing fruit; both ends high (no flow); spring, when the root feeds the buds; dry soil; a ring of bark removed.
**Test yourself.** Direction from two pressures; pressure from Ψ and Ψs at both ends; which change speeds the flow; source or sink by season; what happens above and below a cut; grams delivered from volume and concentration.
**Model.** In the tube Ψp = Ψ − Ψs, with Ψs = −CRT (R 0.00831, 20 °C: 2.44 MPa for each mol/L). Ψ in the tube equals the xylem next to it. Flow = conductance × (Ψp source − Ψp sink). Worked: 0.70 M beside xylem at −0.60 gives 1.11 MPa; 0.30 M
beside −0.30 gives 0.43 MPa (checked). The tomato in the notes, 1.3 and 0.7 MPa (notes), is a preset. Simplified: −CRT is only rough for sap this thick; one tube stands for thousands; conductance (set).
**Nearest.** Water potential (AP® Biology) is one cell in one beaker. Nothing of ours has bulk flow in a plant.

## 4. `cell-identity-lab`
**Evidence, good.** Smith and Knight 2012 ([PMC3338261](https://pmc.ncbi.nlm.nih.gov/articles/PMC3338261)), 751 students in college genetics courses: after teaching, 20.2% still said a gene for eye color sits only in eye cells and gametes; 70.4%
were right. LeVaughn 2016 ([thesis](https://core.ac.uk/download/232572968.pdf)), 97 first year students: about one in five explained cell types by different genes, gene numbers or mutations. So most get the headline; the tool must go on to
how it works. No study was found on enhancers themselves.
**Rule 10**
- a. [HHMI Genetic Switches](https://www.labxchange.org/library/items/lb:LabXchange:10d257ba:lx_simulation:1), both slides opened, videos not played. [PhET Gene Expression Essentials](https://phet.colorado.edu/sims/html/gene-expression-essentials/latest/gene-expression-essentials_all.html), start screen only.
- b. Smart: HHMI draws several switches on one gene, each for another part of the body, and compares a fish that lost one. PhET shows one gene and then many cells.
- c. Fix: HHMI is two slides with film clips; the student sets nothing. PhET's start screen shows no body cell types.
- d. Ours gives the student one genome and lets them make a cell by choosing its proteins.

**Picture.** One nucleus, large, with the same six genes on a looping DNA in every cell. Around it the cell's body changes: beta cell, red cell in the making, rod cell, muscle fiber.
**Main control.** Tap transcription factors into or out of the nucleus. Second tab, Break a switch: cut an enhancer and see which tissues lose the protein.
**Moves.** Factors settle on their sites, the DNA bends to the promoter, RNA runs out, proteins fill the cell. The genes that stay silent remain in view: that is the point.
**Presets.** Beta cell; red cell; rod; muscle; one factor missing.
**Test yourself.** Which genes run with these factors; which factors are present, from the proteins; what is the same in two cells (DNA) and what differs (RNA, protein); enhancer cut or coding part cut; which tissue is affected; which cell a DNA test or an RNA test can tell apart.
**Model.** Logic, not rates: a gene is off, low or high by how many of its needed factors are bound. Insulin: PDX1, NEUROD1, MAFA. Beta globin: GATA1, KLF1, TAL1. Rhodopsin: CRX, NRL. Muscle creatine kinase: MYOD1, MEF2. A housekeeping
gene is on in all. These pairs are from general knowledge: **the builder checks each against a review and cites it.** "?" says: real enhancers bind more proteins, chromatin must be open, and B and T cells do change their antibody and receptor genes.
**Nearest.** The lac operon tools (AP® Biology, Genetics) are bacteria with one switch. Gene to Protein Lab starts after the gene is on. Signaling Lab ends at the genes.

## 5. `water-pull-lab`
**Evidence, fair.** 105 second year biology students in Poland ([PMC5132375](https://pmc.ncbi.nlm.nih.gov/articles/PMC5132375)): 25% named the direction of water flow from water potentials before a plant physiology course and 54% after; right definitions of
water potential went from none to 7%. That is single cells, not xylem. The flow study in pick 3 adds the missing gradient. No count was found for "roots push water up".
**Rule 10**
- a. [LabXchange Transpiration and Water Potential](https://www.labxchange.org/library/items/lb:LabXchange:2fe9ccf6:lx_simulation:1), stepped through in part. [Singapore potometer](https://iwant2study.moe.edu.sg/lookangejss/biology/ejss_model_transipration_sec/), driven (fan, 1 hour, bubble moved 0.9 mm).
- b. Smart: LabXchange goes from the leaf down to the root hairs. The potometer gives one clear condition at a time and a table that fills in.
- c. Fix: LabXchange is a scroll with a −iCRT sum in the middle and nothing to set. The potometer shows a bubble, never the water in the stem, and stops for an OK after each hour.
- d. Ours joins them: change the air and see the pull travel from leaf to root, with the number at each height.

**Picture.** A tall tree with a strip of trunk cut open: threads of water from soil to leaf, a leaf pore enlarged at the top. Tags show Ψ at soil, root, trunk, leaf and air.
**Main control.** Dryness of the air. Quieter: open or close the stomata; tree height.
**Moves.** Water leaves the pore, the thread stretches and slides up, tags fall one after another from the top. Too much pull and a bubble snaps one thread; neighbors carry on.
**Presets.** Calm humid morning; hot dry noon; stomata shut; dry soil; a very tall redwood.
**Test yourself.** Order five Ψ values; lowest leaf Ψ needed for a height; which way at night; will this tree get water; effect of one change; what a bubble does.
**Model.** Ψ leaf = Ψ soil − 0.01 × height − friction, friction 0.01 MPa per m at full flow (notes) and in proportion to flow. 60 m from soil at −0.2 gives −1.4 MPa (notes); with pores shut, no flow, −0.8 (checked). Air: Ψ = 135 × ln(humidity) MPa at 20 °C:
98% −2.7, 90% −14, 50% −94 (checked). Flow = pore opening × dryness of the air. Snap point −3 MPa (set; species differ widely). "?" names root pressure as real but small.
**Nearest.** Water potential (AP® Biology): same symbol, one cell. This one is a column with a pull at the top. Share the plant art with pick 3.

## 6. `gill-flow-lab`
**Evidence, fair.** Instructors at UC Irvine ([PDF](https://sites.uci.edu/stemlec/files/2014/09/2012Countercurrent1.pdf)) report that many biology majors do not see why opposite flow helps, even after reading or a short lecture, and built a tubing lab for it.
That is teachers' experience, with no test scores on understanding. It passes check 2 easily: the reason is a pattern along a length, which a still figure shows badly.
**Rule 10**
- a. No working gill tool was found in two searches. Read instead: the Irvine lab, which runs two tubes of water side by side, pressed together or apart.
- b. Smart: it measures the same tubes both ways, at four speeds.
- c. Fix: one pairing per run and only the end temperature; the difference along the tube is not seen.
- d. Ours flips one flow in place and draws the difference at every point.

**Picture.** A trout's gill opened to one thin plate: water over it, blood inside it, both colored by oxygen, with small arrows of O2 crossing. A strip under it gives percent full along the way.
**Main control.** Turn the blood around: same way or opposite. Quieter: water speed.
**Moves.** Both streams run; arrows shrink to nothing halfway when flows agree and stay even along the plate when they oppose.
**Presets.** Same way; opposite; fast water; short plate; warm blood and cold blood in a bird's leg.
**Test yourself.** Blood's highest possible oxygen in each case; where crossing stops; read a profile and name the flow; percent taken from the water; predict after a change; leg or gill: what is saved.
**Model.** Two streams of equal capacity, transfer in proportion to the local difference, N = transfer × length ÷ flow. Opposite: N ÷ (1 + N). Same way: (1 − e^(−2N)) ÷ 2, never above one half. N = 1: 50% and 43%; N = 4: 80% and 50%; N = 9: 90% and 50% (checked). Use
the general formulas when speeds differ. Schmidt-Nielsen's figure of 80 to 90% taken by fish is second hand ([source read](https://hobbieroth.blogspot.com/2017/11/countercurrent-transport-of-oxygen-in.html?m=0)): find the original. Simplified: oxygen carried by blood is a straight line.
**Nearest.** Oxygen Binding Lab (Biochemistry) loads hemoglobin at one point. If Human Physiology plans the kidney's loop, that is a multiplier, another idea: link the two.

## 7. `life-cycle-lab`
**Evidence, fair to thin.** The C-Fern lab paper ([CBE 07-82-88](https://www.lifescied.org/doi/10.1187/cbe.07-82-88)), 143 students: plant life cycle score 70.0% before and 73.9% after a hands-on lab, a gain the authors do not call significant; they say the cycle is hard to
teach, partly for lack of interest. No study was found that counts the mix up "meiosis makes gametes". **Drop it if the brief finds nothing better.**
**Rule 10**
- a. None could be used: [Oxford's life cycle animation](https://learninglink.oup.com/access/content/life-12e-student-resources/hillis12e-life-chapter-26-animation-1) asks for an account. Builder: look again.
- b, c. Not judged.
- d. Ours has the student choose the next division, and draws what grows from the choice.

**Picture.** A forest floor: moss, fern, pine and a flowering plant, each with both bodies drawn to scale and a lens for the tiny one. Cells with one set of chromosomes are gold, with two sets green.
**Main control.** At each stop choose mitosis, meiosis or fertilization. A wrong choice runs and shows the wrong chromosome count, then steps back.
**Moves.** Spores blow, sperm swim in a film of water, pollen drifts, the next body grows.
**Presets.** Moss; fern; pine; flower; an animal for contrast (no second body).
**Test yourself.** Chromosome count of any part; which division made it; put the stages in order; which body is this; what it needs from water; compare two groups.
**Model.** Sets counted through each step: spore n, gametophyte n, gametes n by mitosis, zygote 2n, sporophyte 2n, spores by meiosis; endosperm 3n in most flowering plants. The notes' example is 2n = 48 (notes). Real counts per species need a source.
**Nearest.** The meiosis tools (AP® Biology, Genetics) stop at four products. None shows what a product grows into.

## Candidates considered and dropped
| Candidate | Why | Link instead |
|---|---|---|
| Surface area and volume as its own tool | The one abstract that opened is on middle school students ([record](https://searchworks.jioinstitute.edu.in/articles/eric__EJ866582)) and gives no error rate; the thesis behind it was blocked. LabXchange's version, driven, is a sum on two cubes. The useful part, time against distance, is in pick 2 | |
| Water potential of a cell | Good tool exists; pick 5 is the whole plant | AP® Biology Water potential, Osmosis |
| Meiosis errors | Two good tools exist | AP® Biology Nondisjunction, Genetics Chromosome Lab |
| Tree reading | Two good tools exist | AP® Biology Tree reading, Evolution Parsimony Lab |
| Transcription and translation errors | Exists | Cell Biology Gene to Protein Lab |
| Energy flow against matter cycling | Struggle is real, but three tools cover it; pick 1 takes the plant's share | AP® Biology Energy flow, Env Sci Cycles, Energy flow |
| Population growth | Exists twice, and Ecology may add one | AP® Biology and Env Sci Population growth |
| Open and closed circulation | No evidence of struggle found; two diagrams do the job | |
| Kin selection | The study that opened ([PDF](https://sites.oxy.edu/shtulman/documents/2025a.pdf)) is on how common cooperation seems, not on altruism | |
| Plant hormones and bending | A review ([PDF](https://core.ac.uk/download/233191183.pdf)) reports purpose talk about growth but gives no counts; a figure of the classic tips does it | |
| Dating fossils | **First reserve** if pick 7 falls. Teed 2009 ([abstract](https://corescholar.libraries.wright.edu/ees/67)), 108 future teachers: tying uranium dating to the wrong evidence rose from about 10% to about 70% after a course. No tool of ours covers it. Not planned: no existing tool was opened | |
| Natural selection, drift, enzymes, cell cycle, membrane voltage, signaling, PCR and gels | Good tools exist | Evolution, Cell Biology, AP® Biology |

## Notes for the builders
- Picks 1, 3 and 5 share plant art and one balance of words: CO2 for mass, water for pull, sugar for pressure. The builder of 1 puts the drawn leaf, stem and root in a shared file.
- Say pressure differences, never "sucks" or "wants". No molecule and no plant has a wish in any label.
- Red is not used for "wrong" in picks 5 and 6, where it could be read as blood or heat.
