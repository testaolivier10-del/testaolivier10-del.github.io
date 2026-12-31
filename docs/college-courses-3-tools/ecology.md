# Ecology (`ecology`, `eco`): tools plan

Planned 2026-12-30 under "Planner" in `docs/college-courses-3-tools.md`. Seven picks, not eight: nothing else passed both checks.

**Rule 10:** done in the cloud browser on 2026-12-30 for picks 1 and 2 only (parts a to d in each brief). For 3 to 7 no outside tool has been used yet: the builder opens 2 or 3 of the tools
named in the pick first, writes a to d in the tool's own brief, and changes the design here if they show something better.
LevlPrep's own tools were compared by reading their code and briefs, not by driving them.

## Status (builder and reviewer: one line per tool)
| Tool | State |
| --- | --- |
| `food-web-routes-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS**. `docs/tools-v2-food-web-routes-lab-brief.md` |
| `crowding-lab` | Built 2026-12-31 (Premium); independent review 2026-12-31: **PASS**. `docs/tools-v2-crowding-lab-brief.md` |
| `pool-lab` | Built 2026-12-31 (Premium); independent review 2026-12-31: **PASS**. `docs/tools-v2-pool-lab-brief.md` |
| `competition-lab` | Built 2026-12-31 (Premium); independent review 2026-12-31: **PASS**. `docs/tools-v2-competition-lab-brief.md` |
| `harvest-lab` | Built 2026-12-31 (Premium). Independent review 2026-12-31: **PASS** (model integrated again and all seven kinds redone over 2,100 problems, 0 disagreements; one fix by the reviewer: the sentence lagged the moving bay by up to 22 t and is now rewritten every frame). `docs/tools-v2-harvest-lab-brief.md` |
| `predator-prey-lab` | Built 2026-12-31 (Premium). Independent review 2026-12-31: **PASS** (3,500 problems solved again, 0 wrong; labels that lay on each other fixed). `docs/tools-v2-predator-prey-lab-brief.md` |
| `life-stage-lab` | Built 2026-12-31 (Premium). Independent review 2026-12-31: **PASS** (three faults in the questions and the overlapping turtles fixed). Rates checked against the 1987 paper. `docs/tools-v2-life-stage-lab-brief.md` |

## The picks, in build order

| # | Slug | Topic (also) | The one idea | Students struggle? | Teaches by doing? |
| --- | --- | --- | --- | --- | --- |
| 1, free | `food-web-routes-lab` | `indirect-interactions` (`trophic-cascades`, `keystone-foundation-species`) | An effect travels along every route in a web, and routes can disagree | Strong | Strong |
| 2 | `crowding-lab` | `density-dependence` (`logistic-growth`) | K is where births per head meet deaths per head, so it moves when conditions do | Strong | Strong |
| 3 | `pool-lab` | `pools-fluxes-water-cycle` (`carbon-cycle-ecology`, `decomposition-stoichiometry`) | A pool rises as long as more comes in than goes out, even while the inflow is falling | Strong, students outside ecology | Strong |
| 4 | `competition-lab` | `competition-isoclines` (`lotka-volterra-competition`, `competitive-exclusion`) | Two species stay together when each limits itself more than it limits the other | Good | Strong |
| 5 | `harvest-lab` | `harvesting-populations` | A fixed catch has a tipping point; a fixed share does not | Good, mostly fishery professionals | Strong |
| 6 | `predator-prey-lab` | `predator-prey-stability` (`lotka-volterra-predation`) | The predator answers late, so the pair can circle; refuges calm it and richer prey unsettle it | Fair | Strong |
| 7 | `life-stage-lab` | `leslie-matrix` (`net-reproductive-rate`) | The stage with the most deaths is not always the one worth saving | Thin | Strong |

If time is short, build 1 to 5. Drop 7 first.

**All seven:** numbers in the model, animals drawn, always one scale named ("1 deer drawn = 10"). Invented species and rates say so. Use the letters of the topic's notes. The picture is the main thing;
a graph sits beside it and its dot is the picture's state. Numbers marked "computed" below were run for this plan with the equations given.

## 1. `food-web-routes-lab` (free)
**Evidence, strong but old.** [Webb and Boltt](https://ajol.info/index.php/sajee/article/view/137518/127079), read: 162 students (108 school pupils, 54 first year university zoology students). One route: 86% right.
Several routes: about 2% right and 67% followed a single route, with no real difference between the groups. Asked directly, 72% could point to more than one route. So they see the routes and do not use them. Some said distant species "aren't really linked at all".
Its [companion paper](https://informahealthcare.com/doi/abs/10.1080/00219266.1990.9655139) (abstract) says the same. Newer: [Grissett 2022](https://digitalcommons.usf.edu/etd/9778) (abstract), some read arrows backwards, and pictures helped more than letters;
[TIEE](https://esa.org/tiee/vol/v6/figure_sets/trophic_cascades/overview.html), most students had not thought about indirect effects of predators.
Against: in a [2017 study](https://eco.confex.com/eco/2017/webprogram/Paper67866.html) of 20 life science majors all could explain indirect effects after teaching.
**Nearest LevlPrep tool.** Env Sci Energy Flow, tab "Food web": tap a species out of a meadow web. It names direct effects only, marks the rest "Maybe fewer", and its drill asks only about direct ones. Ours starts where it stops. Biology Energy flow is the 10% rule.
**Picture.** A kelp forest cut open: otters above, urchins on the rock, kelp, fish, crabs, a sea star. Links are ropes between the animals, food to eater.
**Main control.** Pull one animal up or down (more, fewer). The change runs along each rope as a pulse, orange for "fewer", blue for "more", with a − or + tag. Species with two routes get both pulses, one after the other.
**What moves.** Kelp thins to bare rock or grows back, urchins spread, animals arrive and leave. The student may trace a route with a finger to see its sign alone.
**Presets.** Otter, urchin, kelp (cascade); island fox, pig and eagle (apparent competition); sea star, mussel and the crowded rock (keystone); a predator that also eats plants (two routes that disagree); moose, wolf and caribou.
**Test yourself.** Sign of one route; find all routes from A to B; the net effect when routes agree; "cannot tell from the arrows alone" when they disagree; which removal helps species X; name the type (cascade, apparent competition, exploitation competition, indirect mutualism). Random webs of 4 to 6 species.
**Model.** Generalized Lotka-Volterra per web, run to its new balance; the arrows' signs come from the same matrix. The disagreeing case is real in the model, computed: with dP = P(1 − P − H − aP·O), dH = H(0.8P − 0.1 − 1.0H − 0.4O),
dO = O(0.2H + 0.5aP·P − 0.05 − 0.3O), removing predator O makes the plant go **down** (0.64 to 0.61) at aP = 0.1 and **up** (0.49 to 0.61) at aP = 0.8. Same arrows, other strengths, other sign. Pick stronger rates so the change is easy to see.
**Care.** A problem's key is a sign only if the model gives that sign over the whole range of strengths; otherwise the key is "cannot tell". Kelp and Yellowstone are argued over: say what was measured, and follow the notes.
**To open.** Annenberg Learner ecology lab (food web); HHMI BioInteractive trophic cascade activity; dmccreary food web builder.

## 2. `crowding-lab`
**Evidence, strong.** [Trenckmann 2017](https://core.ac.uk/download/217066692.pdf), read in two parts, 433 introductory biology students at Maine. On a flask's S curve 66% said the growth rate keeps rising; right answers went from 24% to 52% after a lesson.
Spotting density-dependent growth: 47% to 63%. [Kearney and Stamp 2009](https://eco.confex.com/eco/2009/techprogram/P17956.HTM) (abstract), about 250 students: the top misconceptions were that K is fixed and that populations boom, hit a limit and crash to extinction, and a lab hardly changed them.
[EcoEvo-MAPS](https://pmc.ncbi.nlm.nih.gov/articles/PMC5998322): factors that affect population size, 47% of first years and 58% of seniors right.
**Nearest LevlPrep tool.** Env Sci Population Growth (K is a fence the student drags), Biology Population growth (K is a slider), Calculus BC Euler and logistic (fastest at half). In all three K is **put in**. Here K **comes out**, which is what "K is fixed" needs.
**Picture.** A sparrow island in cutaway: nest bushes, food on the ground, chicks in nests, birds lost at sea. Beside it two lines over crowding: births per head, deaths per head, and the gap between them shaded.
**Main control.** Drag the number of birds on the island and let go: it walks to the crossing by itself, from either side.
**Second, quiet.** Four things that happen: more food (births line up), fewer nest sites (births line steeper), a disease (deaths line steeper), a cold winter each year (deaths line up by the same amount everywhere). K moves and the birds follow.
**What moves.** Chicks hatch and birds die at the rates shown. Two counts stay visible, per head and for the whole island, because mixing them is the 66% error.
**Presets.** Sparse island; crowded island; fed birds; frost at two densities (same share, other count); two flat lines, so no K.
**Test yourself.** Find K from two lines; which cause is density dependent, from a table; new K after a change; is the whole population's growth faster now or later; per head or total; what happens from above K; with two flat lines, what happens.
**Model.** b(N) = b0 − βN, d(N) = d0 + δN, dN/dt = (b − d)N, K = (b0 − d0)/(β + δ). Checked against the notes' turtle: 0.24 − 0.0004N against 0.08 gives 400, against 0.12 gives 300. No time lag (it is in `population-cycles`; "?" says so).
**Care.** Mandarte's sparrows (3.8 against 1.0 young) are in the notes; the tool's island is invented and says so.
**To open.** HHMI BioInteractive Population Dynamics; an [OUP logistic simulation](https://learninglink.oup.com/embed/access/content/krohne-2e-instructor-resources/krohne-2e-ke2-sims-logistic-population-growth_1); EcoEvoApps logistic growth.

## 3. `pool-lab`
**Evidence, strong, not from ecology classes.** [Sterman and Booth Sweeney](https://web.mit.edu/jsterman/www/StermanSweeney.pdf), read: MIT graduate students. To hold CO2 at a steady 400 ppm, about 82% chose the wrong emissions path (85 students), and for 340 ppm 56% (86).
In another task about 76% drew CO2 and temperature with the same shape as the input. Residence time itself: no study found, thin.
**Nearest LevlPrep tool.** Env Sci Cycles names processes and shows reservoirs after 50 years; residence time is a drill there, with no picture of filling and draining. Env Sci Climate Change is about radiation. Neither lets the student hold a level steady.
**Picture.** A small lake in section, a brook in, an outlet out, water with visible depth and drops that carry an age. Two more places on the same scene: leaf litter under oaks, and carbon in the air.
**Main control.** The inflow gate. The outflow follows the level by itself, which is the point: the student sees the level, not the inflow, set the outflow.
**What moves.** Level, both streams, and a strip chart with inflow and outflow lines and the pool under them; the band between the lines is colored as "filling" or "draining", so its area is the change.
**Challenge in Explore.** "Hold the level here." "The inflow is falling. When does the lake stop rising?" Milk in the lake: 37% is left after one residence time.
**Presets.** Small lake (2.5 years); a river reach; an old aquifer; oak litter (k as one over residence time); emissions that fall slowly while the carbon in the air still rises.
**Test yourself.** From two curves, when is the pool largest; is it rising or falling now; residence time; pool or flux from the other two; share of a tracer left; what level a new inflow settles at; which of two pools clears first.
**Model.** dS/dt = I(t) − S/T. Computed with S = 100, T = 2.5, inflow 60 and falling by 3 a year: the pool still **rises** to 128 in year 3, then falls. The notes' lake: 600,000 m³, 240,000 m³ a year, 2.5 years, 13.5% left after 5.
**Care.** Carbon in the air does not drain with one residence time. That preset takes about half of each year's emissions into land and sea (as Env Sci Cycles does), and "?" says it is good only for a rough picture of a few decades. No forecast. If that cannot be drawn honestly, drop the preset, not the tool.
**To open.** Climate Interactive's bathtub simulation; dmccreary carbon cycle; any lake residence time applet that runs.

## 4. `competition-lab`
**Evidence, good, without percentages.** [Bliss, Abraham and Meir 2010](https://eco.confex.com/eco/2010/techprogram/P26963.HTM) (abstract), interviews to build a 22 item test on competition theory: biology majors often struggled with the growth equations and with reading the graphs, defined basic
terms wrongly, and earlier ecology classes did not reliably help. From the Maine thesis above: 37% thought that competition happens only between species. The [EcoEvoApps paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC9719042) (read): 37 students felt much surer after its competition app; that is confidence, not a test.
**Nearest LevlPrep tool.** None. The phase plane appears nowhere on the site.
**Picture.** One pond floor seen from above, filled by two newts of different size and color. The room each one takes is drawn, so "one of species 2 uses the room of 1.5 of species 1" can be seen. Beside it the graph of N1 and N2 with both lines.
**Main control.** Drag the dot (how many of each now). Let go: it walks, pushed by two arrows, right or left for species 1 and up or down for species 2. The pond fills to match.
**Second, on the lines.** Drag a line's end on its axis: the ends are K1, K1/α12, K2, K2/α21, labeled where they sit. Never a row of four sliders.
**What moves.** Newts come and go; a species whose line is crossed stops. A small "room left" bar for each species links pond and line.
**Presets.** Both stay (sunfish); species 1 wins; species 2 wins; the first one there wins (newts); same species twice (shows that crowding by your own kind is competition too).
**Test yourself.** Which way does the point move from here; place a line from K and α; the outcome from four numbers; the crossing point; which change saves the loser; does the start matter. Random numbers in every kind.
**Model.** The notes' equations. Computed: K 300 and 250, α12 0.6, α21 0.5 end at 214 and 143. K 90 and 80, α 1.5 and 1.6: from 60 and 10 species 1 keeps the pond, from 10 and 60 species 2 does.
**Care.** Keep generated problems well away from borderline cases. Growth rates do not decide who wins except near the first-come case; "?" says so. Park's beetles are the real story; do not claim fitted numbers for them.
**To open.** EcoEvoApps competition; [Wolfram Lotka-Volterra competition](https://demonstrations.wolfram.com/LotkaVolterraCompetitionModel/); SimBio's competition lab if a demo opens.

## 5. `harvest-lab`
**Evidence, good, few students.** [Moxnes 1998](https://econpapers.repec.org/RePEc:inm:ormnsc:v:44:y:1998:i:9:p:1234-1248) (abstract): 83 people, mostly from Norway's fisheries, each ran a simulated stock **alone**, so nobody else was to blame. They still built about 60% too much capacity and
ended about 15% below the best stock. The author puts it down to misread feedback. No study of ecology students was found.
**Nearest LevlPrep tool.** None. The Microeconomics Externality lab and Game lab teach why people overuse something, not how the stock answers.
**Picture.** A bay in section with a school of fish, boats and a landing with crates. Beside it the hump of yearly growth over stock size, with the catch as a line across it.
**Main control.** The catch, dragged on the crates. One switch for the rule: "same tonnes each year" (flat line) or "same share each year" (line from the origin).
**What moves.** The school thins and fills; each year new fish and landed fish are two stacks side by side, so more landed than born can be seen. A "Bad year" button takes a chosen share of the stock.
**Presets.** Untouched stock (nothing to spare); quota under the maximum; quota at the maximum, then one bad year; same share, same bad year; better nets that nobody reported.
**Test yourself.** Growth at a stock size; the maximum and where; does this stock recover under this quota; both balance points; where a share settles and its catch; which rule survives this bad year.
**Model.** dN/dt = rN(1 − N/K) − H or − EN. Computed with r 0.6, K 900: maximum 135 at 450. Quota 120 balances at 600 (safe) and 300 (tipping point). A bad year of 30% heals back to 600; a loss that leaves the stock under 300 ends in collapse. A share of 0.2 comes back even after a loss of 50%.
**Care.** A loss of exactly 50% lands on the tipping point: never use it. Cod is history with dates from the notes; no view on today's quotas.
**To open.** Fishbanks (MIT Sloan) if it opens without an account; a maximum sustainable yield applet; Virtual Biology Lab.

## 6. `predator-prey-lab`
**Evidence, fair.** [Meister and others 2018](https://core.ac.uk/download/162150788.pdf), read: 26 future biology teachers in a master's program drew ten years of elk with wolves; 27 of 74 explanations leaned on the textbook cycle, 19 on "stays stable", few on change. [Picone 2008](https://esa.confex.com/eco/2008/techprogram/P9085.HTM) (abstract):
"populations stay stable to keep nature in balance" was among the ideas hardest to move, 17 to 60% right after a course. Kearney and Stamp's third misconception: a population always grows or always shrinks because of its place in the chain. No study of phase plane reading was found.
**Nearest LevlPrep tool.** None shows two linked populations. Water Pollution, Outbreak Lab and Population Growth each have one curve that overshoots.
**Picture.** Snowy woods with hares and lynx, a thicket as the refuge, and two linked graphs: numbers over time, and lynx against hares with the path being drawn as a loop.
**Main control.** Pull the hare or lynx count off balance and let go. The loop and the waves are drawn by the same moving dot, so the lag can be seen in both.
**Second, quiet.** Food for the hares (K) and hiding places. One idea each, one at a time.
**What moves.** Hares are born, lynx catch them, hungry lynx die. Four corners of the loop get a word each: "hares rise", "lynx follow", "hares crash", "lynx starve".
**Presets.** Poor forest (swings fade); richer forest (lasting cycle); very rich (almost nothing left at the low point); rich with hiding places (calm again); no lynx.
**Test yourself.** What happens next from this point; who peaks first; read the lag; the balance values; will the swings fade or last (hump and line); what does more food, more cover or fewer lynx change; match a loop to its waves.
**Model.** The notes' Rosenzweig-MacArthur model: a 0.020, h 0.50, r 1.0, c 0.50, m 0.20. Computed: balance at 25 prey, cycles start above K = 150. K 100 settles; K 160 swings from 9 to 55 prey; K 300 from 0.01 to 240; K 300 with 10 prey hidden settles at 35.
**Care.** The model has no chance in it, so 0.01 of a hare must read "almost none left", not a number of animals. The Canadian lynx and hare record is not proof of this model (hares also cycle with their food); say so. Say too that real populations rarely run like a clock.
**To open.** EcoEvoApps predator-prey; HHMI BioInteractive [predator-prey relationship dynamics](https://www.hhmi.org/biointeractive/predator-prey-relationship-dynamics); NetLogo Wolf Sheep Predation.

## 7. `life-stage-lab`
**Evidence, thin.** Nothing found measures students on matrix models. Near it: a [2024 study](https://www.mdpi.com/2227-7102/14/4/403) of 684 college students, about 30% said that all offspring survive when the life cycle drawing showed a single one, against 3% with several.
[Teaching notes](https://planted.botany.org/downloads/1417/conard.pdf) for a loggerhead lab say that matrix multiplication trips students. The turtle story (eggs were guarded for years) is in our own notes.
**Nearest LevlPrep tool.** Env Sci Age Structure and Human Geography Population lab (people, fertility, pyramids); Env Sci Survivorship tab (when individuals die). None has rates by stage, λ or "which rate matters".
**Picture.** A beach and a sea in one long scene: nest, hatchlings, small and large juveniles, breeders. Turtles drift from stage to stage; those lost fade where they are lost.
**Main control.** One "help" to place: guard the nests, cover the crossing, change the nets, close the fishery. The rate under that stage moves by a dragged amount.
**What moves.** 40 years of turtles, and λ as a tide mark at 1: under it the sea empties. The matrix sits under the scene with the changed box lit; tapping a box lights its turtles (column from, row to).
**Presets.** The 1987 loggerhead; all eggs live; nets that let turtles out; a vole (births matter most); an invented bird from the notes.
**Test yourself.** Next year's numbers from a matrix; what one box means; growing or shrinking from λ; λ of two stages; which stage to help, from elasticities; read λ too early or steady.
**Model.** Seven stages, from Crouse, Crowder and Caswell 1987. Computed with their yearly survivals and stage lengths as the planner remembers them: λ 0.945; every egg and hatchling lives, 0.965; large juveniles from 0.68 to 0.77, 1.003. All three match the notes.
**The builder must open the paper or a table of it and check each number before using it.**
**Care.** Not "eggs do not matter": the model compares equal changes, and high elasticity does not mean easy to change.
**To open.** EcoEvoApps structured population; the TIEE loggerhead lab (a spreadsheet); any stage matrix applet that runs.

## Considered and dropped
| Concept | Why | Link instead |
| --- | --- | --- |
| Exponential and logistic curves by themselves | Three tools already do it well | Env Sci Population Growth |
| Food web energy, 10% rule | Two tools already do it well | Env Sci Energy Flow |
| Disease spread, R0 | One good tool | Microbiology Outbreak Lab |
| Shannon and Simpson indices | One good tool; the known snag (Simpson's D runs backwards) is a sentence | Biology Simpson's diversity |
| Survivorship curves; age pyramids | Covered | Env Sci Population Growth, Age Structure |
| Climate, rain shadows, El Niño; nutrient cycles; eutrophication | Covered | Env Sci Earth and Climate, Cycles, Water Pollution |
| Plant water potential; drift and gene flow | Covered | Biology Water potential; Evolution Island Drift Lab |
| Island species number | Would teach well (the number holds while species keep changing), but no source shows that students struggle with it | First reserve |
| Species-area curves | Reading log-log graphs is hard: [56% right against 93%](https://taylorlab.oeb.harvard.edu/publications/logarithmic-scales-ecological-data-presentation-may-cause-misinterpretation) in a survey with 623 complete replies. That is about graphs, not about area and species, and notes with practice can teach it | Could join island species number |
| Metapopulations | Good picture (patches that wink), no evidence found | Second reserve |
| Tipping points in lakes | Good picture. A [2022 paper](https://par.nsf.gov/servlets/purl/10396881) found chapter-level coverage in 2 of 9 textbooks, but measured no students. Harvest Lab teaches one tipping point | Reserve |
| Mark and recapture | The one study on point did not open, and one college of 18 names it; a formula with four assumptions suits questions | Statistics Sampling Lab |
| Rarefaction | [One teaching note](https://esa.org/tiee/vol/v5/practice/dalgleish/faculty.html) covers sample size, not student errors | None |
| Optimal foraging | No evidence searched out or found; a calculation with one graph | None |
| Succession | "Balance of nature" beliefs are real, but a replay of stages is watching, not doing | None |

## For the builders
- **Fixed by the first builder (2026-12-31):** `scripts/preview-ecology.sh` opens Chapter 14, starts from an empty path file and goes on when another unpublished course stops `build-paths`.
  `ecology/assets/eco.css` still had the Genetics color (slate mauve) on every page and in every plot; it is now the course's own teal, as in `assets/theme.css`. `eco-tools.js`, `eco-plot.js` and `eco-tool-math.js`
  are the same as Evolution's and needed nothing. `eco-pedigree.js` stays: the content check and `ecology-mathlib.mjs` load it, tool pages do not.
- **New: `ecology/assets/tools/eco-art.js`** (`EcoArt`): 28 animals and plants on a canvas (otter, urchin, kelp, fish, eagle, hawk, skunk, sea star, mussel, seaweed, limpet, crayfish, snail, pondweed,
  algae, snake, frog, rabbit, mouse, grasshopper, spider, grass, clover, berries, and the rendered fox, deer, wolf and pig). Added with tool 2: sparrow, flying sparrow, nest bush; with tool 4: two newts from above, two sunfish; with tool 5: cod, herring, snapper; with tool 6: hare (winter coat), lynx (walks), willow bush; with tool 7: turtle, hatchling, eggs. `"art": true` in the tool's `pages.json` entry loads it.
- Preview: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-ecology.sh food-webs-energy,population-growth`, then copy changed files under `ecology/assets/tools/` into that folder; rebuild only when data or `pages.json` change.
- Tools 2, 4, 5 and 6 share one habit: let go and the state walks to where the rates push it. It is in `crowding-lab.js`: `step` and `letGo` (drag, let go, exact curve in between, a pause after arrow keys, motion off jumps). With two numbers (predator and prey): the point, its two arrows, the path and `pace` in `competition-lab.js`. A clock that runs with a strip chart (harvest): `step`, `strip` and `bands` in `pool-lab.js`.
- Animals: `docs/scene-fx.md` and `scripts/scene-art/animals.py` first; draw only what is missing.
- Never state the answer in a preset's name inside Test yourself (presets such as "both stay" belong to Explore).

## How this was researched
25 web searches. "Read" means the text was fetched and answered through a reading tool, not seen page by page; "abstract" means only that. Found but not usable: Munson 1994 (its abstract lists no misconceptions) and a card activity on mark and recapture (blocked).
The tools under "To open" are named from search results or memory; none was opened, so nothing is claimed about how they work.
