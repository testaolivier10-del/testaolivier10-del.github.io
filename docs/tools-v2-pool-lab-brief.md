# Tools v2: Ecology Pool Lab (brief and build notes)

Status file for `ecology/tools/pool-lab.html` (chapter `nutrient-cycles`, topic `pools-fluxes-water-cycle`, also `carbon-cycle-ecology`, `decomposition-stoichiometry`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 3. Built 2026-12-31; waiting for the independent review.

## The one main idea
**A pool rises as long as more comes in than goes out, even while the inflow is falling.**

## Why students struggle (check 1)
Read by the planner: of 85 MIT graduate students about 82% chose the wrong emissions path to hold CO2 steady, and most draw the pool with the shape of its inflow (Sterman and Booth Sweeney).
They are not ecology students. For residence time itself no study was found: thin.

## Research (rule 10), in the cloud browser 2026-12-31
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| dmccreary, Stock and Flow Sandbox. Raised the inflow from 5 to 9.5, then the lake preset | The tank fills while a curve is drawn; a word says what it does | The outflow is a second slider and never answers the level. The tank stops at 100 while the word still says "Accumulating". Boxes and arrows; no residence time; no questions |
| UCAR, Very Simple Climate Model. Ran ten years at 10.5 GtC, then set 5 | Halved emissions still give a rising curve (437 ppm in 2030, 450 in 2045): the right surprise | Three axes on one graph; nothing shows what leaves the air, so the surprise is not explained; five year steps; no picture |

Climate Interactive's bathtub, named in the plan, is gone (page not found). No residence time applet that runs was found.

d. Ours lets the outflow follow the pool by itself and draws in, out and pool at once while the student's hand moves.

## The design
- **Picture:** a lake in section with a brook, a gate and an old stone wall with gaps at every height. Only gaps under water leak, so a higher lake visibly loses more. Tabs 2 and 3: leaves on a forest floor, carbon in the air.
- **Main control:** the inflow. The strip chart beside the picture (below it on a phone) draws while it moves. Blue band: filling. Orange band: draining. Under it the pool.
- **Buttons:** a slow fall of the inflow for each place; milk in the lake (37% left after one residence time); a switch for the residence time (wider gaps, or a warm, wet forest). Pause and Start over.
- **Sentence:** when the student cuts the inflow and the pool still rises, it says so and why.
- **Motion off:** each change jumps to its end with the whole curve on the chart.

## Test yourself (seeded, no limit)
When is the pool largest (or smallest), Rising or falling now, Add up the years, Pool, flux and residence time, Where a new inflow settles, How much is left, Which clears first.
More than 1,000 different problems of each kind in 1,500 draws. `?seed=77&type=peak` opens one. The year in which the inflow itself turns is always among the choices. The pool stays a "?" until the answer is in, then it is drawn.

## Model and accuracy
- dS/dt = I − S/T, solved exactly, also for a steadily falling inflow.
- Lake: the notes' 600,000 m³ and 240,000 m³ a year, T 2.5. Wet year, then drier (360,000 falling by 18,000 a year): highest in year 3.2 at 754,000 m³.
- Forest floor: T 4.0 years (14 temperate deciduous forests) and 0.4 (4 tropical rain forests), from a [UC Davis table](https://lawr.ucdavis.edu/classes/ssc219/biogeo/table8.htm), opened. Leaf fall 500 g/m² is a round example ([616 in a New Jersey oak forest](https://agris.fao.org/search/en/records/65dfa97eb766d82b1802a66f)).
- Air: [Global Carbon Budget 2025](https://essd.copernicus.org/articles/18/3211/2026/), opened: 425.6 ppm in 2025, 278 in 1750, 2.124 GtC per ppm, sinks 3.2 + 2.4 GtC a year in 2015 to 2024. So 313.5 GtC extra, T = 56 years.
  The plan's "half of each year's emissions" was dropped: it would stop all uptake at zero emissions. The share taken up fell by about a third from 1959 to 2012 ([Raupach 2014](https://bg.copernicus.org/articles/11/3453/2014/), abstract), "?" says so. The clock stops after 70 years. No forecast, no calendar years.

## Checks run (2026-12-31)
- Node test: every place against small steps by separate code, the falls after the inflow has run dry, the sources' numbers, the sentences against the state, 300 problems of each kind solved again from the words the student sees.
- Chrome: all tabs and buttons and seven kinds of problem (blank, wrong, right) at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; motion off at 390 and 1440. No page errors, no sideways scroll, the picture keeps its height, no sentence is cut.
  Touch drag, arrow keys and 60 frames a second at 390 (on this machine). Looked at 390, 768 and 1440 in light and dark, 320, 1024 and 844 by 390, beside the flagship.

## Open
- No real phone, screen reader or student. On a phone the question stands above the picture; on a phone on its side the sentence is below the fold.
- On a phone on its side the picture starts low on the first screen, though the knob and its cue fit.

## Files
`ecology/assets/tools/pool-lab.js`, `.css`, `math/pool-lab.js` (`EcoMath.poolLab`), `ecology/data/tools/pool-lab.json`, `scripts/lib/ecology-tool-checks/pool-lab.mjs`, `scripts/test/ecology-tool-pool-lab.test.mjs`,
`assets/covers/tools/ecology/pool-lab.svg`.
