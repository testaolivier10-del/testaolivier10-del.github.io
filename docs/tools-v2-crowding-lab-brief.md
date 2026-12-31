# Tools v2: Ecology Crowding Lab (brief and build notes)

Status file for `ecology/tools/crowding-lab.html` (chapter `population-growth`, topic `density-dependence`, also `logistic-growth`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 2. Built 2026-12-31; waiting for the independent review.

## The one main idea
**K is where births per head meet deaths per head, so it moves when conditions do.**

## Why students struggle (check 1)
Read by the planner: 66% of 433 introductory students said that the growth rate keeps rising along an S curve (Trenckmann 2017). Students also hold that K is fixed and that
populations hit a limit and crash (Kearney and Stamp 2009, abstract). Factors that set population size: 47% of first years and 58% of seniors right (EcoEvo-MAPS). Links are in the plan.

## Research (rule 10), in the cloud browser 2026-12-30
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| Cornell BioM2 Lab, Population Growth. Pressed Play, set crowding on births to 1.5 per 1,000: K went from 300 to 120 | K is a result, not a slider. Bars of all births and deaths stay long at K | Five sliders at once; the two rate lines are never drawn; animals are dots; a long page of text; no questions; the number cannot be pulled off balance |
| EcoEvoApps, single population growth. Chose density dependent growth | Optional graph of growth per head, and a time lag | K is typed in; long equations first; births and deaths are not shown |
| OUP Living Graph, logistic growth. Opened and looked at only | Small and quick | Six number boxes; K is typed in |

HHMI Population Dynamics, named in the plan, was not opened.

d. Ours draws both lines and lets the student pull the number off balance and let go. K is never set by hand, it comes out of the lines.

## The design
- **Picture:** an island in section with nest bushes and one sparrow for every bird (up to 100). Beside it (below it on a phone) births and deaths per bird over the number of birds, with the gap shaded.
- **Main control:** the number of birds, dragged on the axis of the graph. Let go and it walks to the crossing from either side. With the arrow keys it waits 1.4 seconds after the last press.
- **What moves:** chicks leave the bushes, birds fly out to sea, the bar between the lines shrinks. Two signs keep "each bird" and "the whole island" apart, because mixing them is the 66% error.
- **Second control:** five switches. More food (births line up, K 75), fewer nest bushes (births steeper, K 25), a sickness that spreads (deaths steeper, K 32), cold winters (deaths line up, K 35), crowding does no harm (two flat lines, no K).
  The plan had the last one as a preset. The old lines stay as dashes.
- **Tab 2, One hard event (added to the plan's design):** the same event on 20 and on 80 birds. A frost takes 40% of both. A sickness takes 10% and 60%. A frost with few shelters takes 15% and 55%, so weather can depend on density too.
  One island cannot show this difference.

## Test yourself (seeded, no limit)
Find K from two lines, K after a change, Per head or whole population, When growth is fastest, What happens next (with flat lines and starts above K), Which cause depends on density (from a table).
Six kinds of animals. At least 500 different problems of each kind in 1,500 draws. `?seed=61&type=k` opens one.
Where the number to find is K, the graph has no numbers on its bottom axis until the answer is in.

## Model and accuracy
- b = b0 − βN, d = d0 + δN, dN/dt = (b − d)N, K = (b0 − d0)/(β + δ). The notes' turtles come out right: 0.24 − 0.0004N against 0.08 holds 400, against 0.12 holds 300.
- Births stop at 0; they never go negative. The walk is the exact logistic curve, with small steps where births are 0.
- The island: b0 1.2, β 0.012, d0 0.4, δ 0.004, K 50. All rates and events are invented, and "?" says so. It also says: no time lag, no chance, no newcomers.
- At rest the sign shows equal births and deaths for the whole island, both rounded the same way.

## Checks run (2026-12-31)
- Node test: K for all 32 settings of the switches against a walk in small steps from both sides; sentences against the numbers; event shares; 300 problems of each kind solved again with separate code that reads the lines from the words.
- Chrome: ten settings of the switches, keys and mouse on the number, both tabs at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; 180 problems answered wrong, then right, at four sizes; motion off at 390 and 1440.
  No page errors, no sideways scroll, the picture never changes height, as many birds sit or fly in as the sign says (within the few in the air). Looked at 390, 768 and 1440 in light and dark, and 844 by 390.

## Open
- No real phone, screen reader or student. `scripts/check-tool-use.mjs` did not start here (its browser is missing on this machine).
- "Whole population grows fastest near half of K" is in the questions only; Explore shows it in the sign, not as a curve.
- On a phone the question stands above the picture.

## Files
`ecology/assets/tools/crowding-lab.js`, `.css`, `math/crowding-lab.js` (`EcoMath.crowdingLab`), sparrow, flying sparrow and nest bush in `eco-art.js` (shared), `ecology/data/tools/crowding-lab.json`,
`scripts/lib/ecology-tool-checks/crowding-lab.mjs`, `scripts/test/ecology-tool-crowding-lab.test.mjs`, `assets/covers/tools/ecology/crowding-lab.svg`.
