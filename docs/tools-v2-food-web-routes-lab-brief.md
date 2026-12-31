# Tools v2: Ecology Food Web Routes Lab (brief and build notes)

Status file for `ecology/tools/food-web-routes-lab.html` (chapter `food-webs-energy`, topic `indirect-interactions`, also `trophic-cascades`; free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 1. Built 2026-12-31; waiting for the independent review.

## The one main idea
**A change in one species travels along every route in the web, and routes can disagree.**

## Why students struggle (check 1)
Read by the planner: of 162 students 86% handled one route, about 2% several, and 67% followed a single route (Webb and Boltt). Old but on point. Details and the counter example are in the plan.

## Research (rule 10), all opened in the cloud browser 2026-12-30
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| Trophic Cascade Simulator (louisrosche.github.io, grade 8). Removed the wolves | Percent for each species, a reset, a named real case | One button per case; numbers are written in, not computed; an emoji grid with "eats" between rows, so no route can be seen; a "health" score; nothing moves |
| Interactive Food Web Builder (dmccreary.github.io). Removed the fox | The student draws the links | Names in boxes. Removing a species before the web is drawn changes nothing and says only "Fox removed!"; no route is followed |
| HHMI BioInteractive, Exploring Keystone Species. Opened the sea otter page | Real cases with measured diets | Text, photos and film; nothing to change |

The Annenberg Learner ecology lab, named in the plan, answers 404 at three addresses.

d. Ours carries the change along each rope as a bead that turns color at a minus link, moves each species by exactly that route's share, and has a place where two routes fight and the student decides which wins.

## The design
- **Picture:** four real places, one per tab: kelp forest, fox island, rocky shore, lake bed. As many animals are drawn as the plate counts.
- **Main control:** − and + beside each species (few, usual, many). The plan had "pull an animal up or down"; two buttons are clearer, work with keys, and four knobs on tracks would crowd the picture.
- **What moves:** beads, blue for more and orange for fewer, one rope after another. A minus knot turns the color. The species changes when the bead arrives. Tapping a name lights only the routes that lead there.
- **Second control, lake only:** how much pondweed the crayfish cut. Below the middle the snail route wins, above it the pondweed route, in the middle they cancel.
- Beads of routes too weak to matter are not drawn (under 8% of the largest effect, or under a quarter of the strongest route to the same species). They still count in the numbers.
- Two of the plan's five presets changed: the lake (crayfish) took the place of an invented predator that eats plants, because it was measured; moose, wolf and caribou were left out (same idea as the island).

## Test yourself (seeded, no limit)
Follow one route, Find every route (tapped on the picture), What happens in the end (with "the arrows alone cannot tell"), Two routes, two strengths, Who to change, Name the effect.
Webs of 4 to 6 species cut out of one meadow of 13. At least 500 different problems of each kind in 1,500 draws. `?seed=61&type=net` opens one.

## Model and accuracy
- Steady state of a multispecies Gompertz model: each species' log number answers in a straight line to the log numbers of the others. It is the model behind MAR(1) (Ives, Dennis, Cottingham and Carpenter 2003, abstract read).
  The plan named generalized Lotka-Volterra; the signs follow the same rule, and here the answer splits exactly into one share for each route: product of its links × det(web without the route) / det(web without the held species).
- Set to measurements, few to many: kelp × 12, foxes ÷ 11, skunks × 17. Everything else is our own choice, and "?" says so.
- Read: UCSC news of 1998 with Estes (otters about 25% down each year, kelp down 12 times); Roemer and others 2002, PMC117384 (1,312 foxes at the start of their model, 133 in 1999, skunk captures up 17 times, eagles eat skunks too, foxes are the
  stronger rival); Lodge and others 1994, abstract (snails and plants down, algae per surface up, total probably down, "two conflicting indirect effects"); Scitable on Paine 1966 (15 to 8 species). The Science paper on otters itself was not opened.
- Rule behind "sure": routes that agree fix the sign when every part of the web would settle by itself. Checked over random strengths; "cannot tell" is asked only where the model gives both signs.

## Checks run (2026-12-31)
- Node test: all 48 settings against a simulation in time; sentences against counts; 300 problems of each kind solved again with separate code.
- Chrome: every − and + in every place at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; 168 problems answered wrong, then right, at four sizes; motion off at 390 and 1440. No page errors, no sideways scroll, the picture never
  changes height. Looked at 390, 768 and 1440 in light and dark.

## Open
- No real phone, screen reader or student.
- On a phone the question stands above the picture, so a long web needs a scroll between them (Find every route puts the picture first).
- Webb and Boltt is from 1990; a newer count of the same error was not found.

## Files
`ecology/assets/tools/food-web-routes-lab.js`, `.css`, `math/food-web-routes-lab.js` (`EcoMath.foodWebRoutesLab`), `eco-art.js` (shared), `ecology/data/tools/food-web-routes-lab.json`,
`scripts/lib/ecology-tool-checks/food-web-routes-lab.mjs`, `scripts/test/ecology-tool-food-web-routes-lab.test.mjs`, `assets/covers/tools/ecology/food-web-routes-lab.svg`.
