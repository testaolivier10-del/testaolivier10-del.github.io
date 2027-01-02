# Tools v2: General Biology Water Pull Lab (brief and build notes)

Status file for `generalbiology/tools/water-pull-lab.html` (Plant form and transport, topic transpiration-stomata, also water-potential, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 5. Built 2026-12-31, waiting for review.

## The one main idea
**Drying leaves pull the whole column of water up. The roots do not push it.**

## Why students struggle (check 1): fair
- Vitharana 2015 ([PDF](https://scimath.editorialpark.com/download/student-misconceptions-about-plant-transport-a-sri-lankan-example-9437.pdf), found and read through WebFetch 2026-12-31): 180 grade 10 students in Sri Lanka, after teaching.
  21.1% said that the column in a tall plant is kept up by force from the roots. On humidity and transpiration 28.3% had both the right answer and the right reason. This is the count the plan could not find, but it is
  a school sample.
- Malinska and others 2016 ([PMC5132375](https://pmc.ncbi.nlm.nih.gov/articles/PMC5132375), read by the planner): 105 second year biology students, on single cells: a quarter named the direction of flow before the course, 54% after.

## Research (rule 10)
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| LabXchange Transpiration and Water Potential (stepped through by the planner; opening screen seen again 2026-12-31) | One journey from the leaf down to the root hairs | A scroll with a sum in the middle; nothing to set |
| Singapore potometer (driven by the planner) | One clear condition at a time | A bubble in a tube: the water in the stem is never seen |

One search for a newer tool found no third one worth driving. d. Ours lets the student change the air and see the pull run from the leaf down every thread to the root, with the number at each height.

## The design
- **Picture:** a tree with its trunk cut open: seven threads of water, thinner where the pull is stronger. One leaf pore and one root hair under magnifiers. A ruler, a cabin and a person keep the scale as the tree grows.
- **Main control:** humidity of the air. Quieter: pores, height. Soil only through the cases.
- **Cases:** Dry noon, Humid morning, Pores shut, Dry soil (a thread snaps), Tallest redwood (116 m, pores 30% open: open them and threads snap).
- **Motion:** vapor leaves the pore, the leaf's number falls first, then the trunk's, then the root's. Threads climb at the speed of the flow. Under too much pull a bubble snaps a thread.
- **The line under the picture is written from the numbers on the picture,** not from the goal, so it never runs ahead. The same is true of the count of snapped threads.
- **Colors:** violet Ψ, blue water, amber air, magenta a snapped thread. No red.

## Test yourself (seeded, no limit)
Which way, Find the number, Will the water hold, Change one thing, Read the experiment, Set the tree. At least 900 different problems of each kind in 1,200 draws. `?seed=102&type=set` opens one. The picture shows only
numbers that the question gives, and the water waits until it is answered.

## Model and accuracy
- Ψ leaf = Ψ soil − 0.01 h − 0.01 h × flow (both numbers from the notes; gravity is 0.0098, as in Ambrose and others on redwood treetops). Flow = pore opening × (1 − humidity) ÷ 0.5.
- Air: 135 × ln(humidity) MPa at 20 °C.
- Snap points: −3 MPa for the tree (set), −2 for the redwood. Domec and others 2008 ([PMC2575339](https://pmc.ncbi.nlm.nih.gov/articles/PMC2575339)): Douglas-fir branches −3.1 and −3.2, coast redwood −1.9 to −2.0.
- The redwood's nearly shut pores: treetop conductance falls from 91 mmol per m² per s at 72 m to 13 at 111 m (Ambrose and others, [PDF](https://fenix.isa.ulisboa.pt/downloadFile/281547991178994/Paper3Nunes_Ambrose.pdf)). 30% is a choice within that.
- Set, and said behind "?": one thread for each 0.15 MPa past the snap point; the root takes 10% of the friction; threads mend at once; pores do not shut by themselves; dry soil does not slow the roots.
- All papers were read through WebFetch, which returns a summary.
- From general knowledge, for the reviewer to check: trunks shrink by day by hundredths of a millimeter; water still rises past a stretch of stem killed by heat; the pressure chamber reads the pull; roots can lose water to dry soil at night.

## Checks run (2026-12-31)
- 9 node tests; the validator solves 300 problems of each kind again from their own words (it caught three real faults: equal values with a direction, a tie for the tallest tree, "−0.0 MPa"); `check-generalbiology-content.mjs`.
- Chrome: real drags to both ends of all three knobs and arrow keys at 1440, 1280, 1024, 768, 390, 320 and 844 by 390; every kind of problem wrong and then right at 1440, 1024 and 390; the tour's first step; motion off.
  Looked at 390, 768 and 1440 in light and dark. No page errors, no sideways scroll, no clipped label.
- Side by side with the flagship (Water pollution, its Premium card taken off in a private preview copy): same depth of scene, more of the stage filled.

## Open
- No real phone, screen reader or student.
- Broad leaves stand for all trees but the conifers named in a question; the pore lens is the same for all.

## Files
`generalbiology/assets/tools/water-pull-lab.js`, `.css`, `math/water-pull-lab.js` (`GbiMath.waterPullLab`), `generalbiology/data/tools/water-pull-lab.json`,
`scripts/lib/generalbiology-tool-checks/water-pull-lab.mjs`, `scripts/test/generalbiology-tool-water-pull-lab.test.mjs`, `assets/covers/tools/generalbiology/water-pull-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark.

- **Model redone.** Ψleaf = Ψsoil − 0.01h − 0.01h·f with f = (pores ÷ 100)(1 − RH ÷ 100) ÷ 0.5 was written again in Python and every kind re-solved from each problem's own words: **1,800 problems, 300 of each of the six kinds, 0 disagreements**. That includes all seven wordings of "Find the number" (top leaf, still water, part flow, the gap between two leaves, how tall a tree can be), the five experiments of "Read the experiment" (root push in meters, water molecules per CO₂, the share a bubbled twig still carries, the pressure chamber, the heat-killed trunk), the ordering of soil, root, trunk, leaf and air in "Which way", and **a full search of the knob space for all 300 "Set the tree" goals: every goal is reachable, and the way the tool suggests meets every limit it sets**.
- **The air's value checked from first principles:** Ψair = (RT/V̄w)·ln(RH) = 8.314 × 293 ÷ 18 × 10⁻⁶ = 135 MPa per natural log unit, exactly the 135 × ln(RH) the tool uses at 20 °C.
- **Rule 14 holds.** Sampled every 20 ms through all five cases and a long drag at 1440 and 390: **0 of 245 samples where the line named a value the picture had not reached**. The differences that do appear are the line trailing the easing picture by a frame or two, which is the safe direction; one sample of 117 still spoke of a snapped thread while the last bubble was fading out.
- **Rules:** all 15 hold. The scene is a drawn tree with its trunk cut open, seven threads, a pore and a root hair under magnifiers, and a ruler, cabin and person for scale; it fills the stage at every width, in both themes. The first cue is on the first screen and covers no control at any of the five sizes; no sideways scroll, no control under 36 px, no overlap, no console or page error. All six Test yourself kinds open and draw.
- **Not perfect (not blocking):** at 390 the Check button sits about 100 px below the first screen on "Find the number" and "Set the tree" (the page scrolls to it; nothing is inside an inner scroll box).

### Sources to open (no web calls were allowed in this review)
Vitharana 2015 (21.1%, 28.3%), Malinska 2016, Domec 2008 (−3.1 and −3.2 for Douglas-fir, −1.9 to −2.0 for redwood), Ambrose (91 mmol m⁻² s⁻¹ at 72 m falling to 13 at 111 m). The four claims the brief left for the reviewer are all standard and sound: trunks do shrink by day as tension draws the walls in, water does keep rising through a stretch of stem whose living cells have been killed, the pressure chamber does read the tension, and roots do lose water to dry soil at night (hydraulic redistribution). The tallest redwood at 115.9 m matches the 116 m case.
