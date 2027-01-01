# Tools v2: General Biology Random Walk Lab (brief and build notes)

Status file for `generalbiology/tools/random-walk-lab.html` (Membranes and transport, topic diffusion-channels, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 2. Built 2026-12-31, reviewed 2026-12-31: PASS.

## The one main idea
**No molecule aims anywhere. The crowd spreads because each one wanders.** Second tab: over a long way, wandering takes very long.

## Why students struggle (check 1): strong
- Garvin-Doxas and Klymkowsky 2008 (PMC2424310, opened again in the cloud browser, 2026-12-31): of about 100 college essays on what diffusion is, more than 95% made it a directed movement
  that happens only with a gradient. Asked directly, students said "random"; asked about a real case, the idea was gone. Two or three lecture courses changed little.
- The Swiss study in the plan (CBE 22-05-0097) could not be reopened (fetch limit), so its numbers are the planner's.

## Research (rule 10), 2026-12-31
| a. Used in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| PhET Diffusion: 200 particles set, divider removed, watched until both sides filled | One clear event, the divider goes; optional flow arrows for each direction | Opens on an empty black box and eight number fields (mass, radius, temperature); no way to follow one particle; a gas, not water |
| Concord Consortium, How Molecules Move in Water (on LabXchange): run, one molecule traced | Water molecules are shown and do the knocking; one molecule leaves a dashed path. **The plan said no tool follows one molecule: this one does** | No sides and no counts, so the path is never tied to what the crowd does; nothing on distance and time |

d. Ours ties the two together: one marked wanderer and the counted crowd in the same tank, then the same wandering timed from a bacterium to a tree trunk.

## The design
- **Two sides:** a glass tank of water with a porous wall. Drag the start (how many on each side). Two arrows at the pore count who crossed in the last ten seconds; a paper draws both sides
  over a minute; a lens shows water knocking the marked one. Quiet: the pore (shut, narrow, wide), Mark another (or tap one), Pause. Starts: all on one side, 18 and 6, equal, only six, two dyes.
- **How far:** one road from 1 µm to 1 m with things at their true size on it (bacterium, animal cell, paramecium, ant, apple, old tree trunk), a stopwatch and a line of distance against time.
- **Motion:** everything in the tank wanders all the time, also at equilibrium. Motion off: Next 5 seconds, a still path, no loop.
- **Colors:** indigo the left side and what leaves it, orange the right side, gold the marked one, green time. Red is not used for wrong.

## Test yourself (seeded, no limit)
One molecule, Net movement, At equilibrium, Several substances, How long, how far, Set the start. At least 500 different problems of each kind in 1,500 draws. `?seed=102&type=set` opens one.

## Model and accuracy
- The tank is a real simulation, not a drawing of a formula: straight runs, new directions drawn from all directions alike, reflecting walls. Tests show what comes out of it: no lean to either
  side, crossings in proportion to the number on a side, equal flows at equilibrium, a usual wobble of 2.45 for 24 molecules, two dyes that ignore each other.
- A molecule counts as across once it is clear of the wall, so one that turns back in the pore is not a crossing. A sentence that says "more leave the left" is shown only when the counts
  say so too; when chance runs the other way, the line says that.
- t = x² ÷ (2D), D = 600 µm² per second for glucose in water (BioNumbers 104089, opened). The plan's round 1,000 was changed: with 600 the tool agrees with the notes (a cell in about a tenth of a second,
  a centimeter in about a day). Problems use a D that fits the named molecule (55 to 2,700 µm² per second, checked by the validator).
- "More than 100 meters a second between knocks" is the thermal speed of glucose at 25 °C, about 200 m/s, worked out here.
- Simplified, and said behind "?": size, number and speed of the molecules; dissolved ones pass through each other; the drawn water does not steer them; the path on the road is made to end at the flag.
- From general knowledge, for the reviewer to check: flatworms have no blood and are about 1 mm thin or less; the sizes of the six things (round, typical values).

## Checks run (2026-12-31)
- 12 node tests; the validator solves 300 problems of each kind again from their own words; `check-generalbiology-content.mjs`.
- Chrome, real drags to both ends in both tabs, keys, pore, presets, tour, "?", every kind of problem wrong and then right at 1440 and 390 dark. Looked at also 768 light and dark, 1024, 844 by 390, 320, and
  motion off. No page errors, no sideways scroll.

## Open
- No real phone, screen reader or student. On a phone on its side the pore buttons and the paper's foot are below the fold.

## Files
`generalbiology/assets/tools/random-walk-lab.js`, `.css`, `math/random-walk-lab.js` (`GbiMath.randomWalkLab`), `generalbiology/data/tools/random-walk-lab.json`,
`scripts/lib/generalbiology-tool-checks/random-walk-lab.mjs`, `scripts/test/generalbiology-tool-random-walk-lab.test.mjs`, `assets/covers/tools/generalbiology/random-walk-lab.svg`.

## Independent review (2026-12-31): PASS
Reviewed by an agent that did not build it, in Chrome at 1440, 1024, 768 and 390, light and dark, motion on and off.
- **Rules:** all 15 hold. The tank and the road (cell, ant, apple) stand beside the flagship's picture.
- **Fixed, a wrong reason.** The line explained the crossings of the last ten seconds by who is on each side *now*. After the crowd had moved over it could say "10 to the left. That is chance",
  when ten had crossed because more had been on the right. It now uses the average difference over the same ten seconds (`win().d`) and says "more were there".
- **Fixed, the sentence ran ahead (rule 14).** On the road the line gave the final time while the picture still zoomed; it now reads the road as drawn.
- **Fixed:** at 1024 the line grew by a row and moved the picture under the drag (room is kept); "?" now says that one drawn shape stands for every substance (O₂ is drawn with three balls).
- **Model:** the counts at the pore and the line agree in every state read. All six kinds solved from their own words with separate code, 600 each: 0 disagreements. "Set the start" was solved for every
  possible start and has exactly one answer. Different problems in 600 draws: 333 (At equilibrium) to 600.
- **Known faults:** none left. Check is never inside a scroll box; no figure shows an answer.
- **Not perfect:** "Several substances" uses invented levels (12 mM O₂ in a cell is far above any real one); they are sums to compare, not claims.

### Sources to open (not opened in this review: no web calls were allowed)
D of glucose in water, 600 µm² per second (BioNumbers 104089; about 670 at 25 °C is also common); flatworms thin and without blood; the sizes of the six things. None looks wrong.
