# Tools v2: College Physics Heat Engine Lab (brief and build notes)

Status file for `collegephysics/tools/heat-engine-lab.html` (Chapter 15, topic thermodynamic-processes; one problem type belongs to first-law, one to
heat-engines). Premium. Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; reviewed 2026-12-28: PASS.

## The one main idea
**The area inside a PV loop is the work you get from heat.** Work done by the gas is positive, as the course's first-law topic states.

## Why students struggle (source opened and read)
Meltzer, peer.asee.org/3900 (read through a page reader, as this shell cannot open the site).
Up to 80% of introductory students could not use the first law in problems after teaching. Of 653 students, 30% took the work as the same on two
paths between the same states, and 45% chose rightly which path takes more heat. Of 32 interviewed, most held that net work and net heat of a cycle are
both zero, and most did not see that heat leaves a gas squeezed at constant temperature. These are our compare, loop and sign problems and their wrong answers.

## Research (rule 10)
**(a) Opened.** Physics Fundamentals "PV Diagram Simulator" (used in the cloud browser: the closed loop loaded, numbers read). MechSimulator
"Thermodynamic Cycles" (opened; the Carnot cycle was running, its controls were not tried). SimuPhysics "Heat, work and internal energy on the p-V diagram":
the page and its buttons loaded, but the diagram stayed blank in that browser, so only its text was read.
**(b) Smart.** Physics Fundamentals: both axes start at zero, so the shading is the work, and one slider turns an engine into a heat pump. SimuPhysics (its
text): the piston lies right under the point. MechSimulator: the piston moves while the point runs.
**(c) To fix.** Physics Fundamentals has no piston and no heat, and prints 277.259 J beside many boxes of text. MechSimulator's labels lie on top of
each other, and its long volume axis squeezes the loop into a thin sliver.
**(d) Ours is better because** the student leads the gas by hand and sees path, piston, heat and area move as one picture, and watches the way back
eat the area until just the loop is left.

## The design
- **Tab 1, Lead the gas:** drag the point at constant pressure, volume, temperature, without heat, or freely. The area fills in green (work done by the gas) or red
  (work done on it); an area crossed again cancels. Below, on the same volume axis, the cylinder with flame, ice or jacket. Bars for Q, ΔU and W.
- **Tab 2, Run an engine:** rectangle, Carnot, Otto or Stirling. Drag the hot and the cold corner, run it, reverse it. Heat in splits into work and waste, widths to scale.
- **On screen in Explore:** purpose line, two tabs, the choices for the path (or the engine), picture, bars or streams, cause line.
- Behind "?": a table of the loop's steps, the signs, four processes, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; 900 or more different problems of each kind in 1000 seeds)
Work from the graph, Compare two paths, Plus minus or zero?, Which line is it?, Around a loop, First law, Fill in the cycle, Heat engines.
The stories for the four processes are 24 in all (three for each process and direction); numbers and lines are new each time. After the answer the picture plays it.
`?seed=4242&type=loop` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar) |
| Answered | Next problem; Play it again | Explore (top bar) |

## Model and accuracy
- 0.12 mol of helium (nR = 1 J/K), ideal, U = 3/2 nRT, γ = 5/3. 1 kPa times 1 L is 1 J. Bars are rounded so that Q = ΔU + W holds on screen.
- Efficiency is work over heat taken in, step by step; the Stirling loop is counted without a regenerator (said behind "?").
- The course's own table and problems for a fast squeeze use air; no number of theirs is shown here.

## Checks run (2026-12-28)
- 800 random legs of every kind against small steps of the real process (PV = nRT, energy paid step by step); random engines against Carnot's and Otto's formulas,
  net heat equal to net work; 250 random paths, shaded area against work; the notes' numbers (450 J loop, slow syringe, balloon); 300 problems of each type solved again.
- In the browser, while a loop runs: shaded area and work agree within about 1 J in 40 frames.
- Playwright: drag, keys, corners pushed past what is possible, all engines, reverse, leaving in the middle, reduced motion; 96 problems each at 360 and 1024 (no labels
  touch). Widths 320 to 1920 and 844 by 390: no sideways scroll, no console errors. By eye at 390, 768, 1024 and 1440, light and dark (not every pair).
- Frames with the CPU slowed 4 times, on a busy machine: median 50 ms, 95th percentile 83 at 390 and 100 at 1440. That is over the standard's 50; measure again on a quiet machine.

## Open
- The temperatures (90 to 1500 K) follow from the small axes and are not those of a real engine.
- No flywheel on phones and tablets held upright. No real phone, screen reader program or students.

## Files
`collegephysics/assets/tools/heat-engine-lab.js`, `.css`, `math/heat-engine-lab.js` (`CphMath.heatEngineLab`), `collegephysics/data/tools/heat-engine-lab.json`,
`scripts/lib/collegephysics-tool-checks/heat-engine-lab.mjs`, `scripts/test/collegephysics-tool-heat-engine-lab.test.mjs`, the cover.

## Independent review (2026-12-28): PASS
Nothing blocks.
- **Science.** Solved again: 1,500 problems of seven types, work by summing small steps of the drawn path, engines from the text; no disagreement. "Which line is it?" by reading and by the validator. The opening rectangle checked by hand: 600 J from 2550 J, 24%, limit 92%.
- **Looked at** in Explore at 390, 768, 1024 and 1440, light and dark (not every pair by eye), beside the flagship, and Test yourself, every type, wrong answer then answer shown, at 390 light and 1024 dark.
- **Fixed.** The shadow of the bars panel is painted once. The line under the title no longer gets cut at 1024.
- **Speed.** Drag at CPU x4, load 9 falling to 3, flagship in the same run just before (median 83 to 100 ms, p95 183 to 217): median 17 to 33 ms, p95 50. No real phone or slow laptop was tried.
- **Rule 10.** Rule 10 parts a to d say plainly what was opened, only looked at or did not load, and why. The other tools were not reopened (no web access at the end of this review), so what parts b and c say about them rests on the builder. Source: a page reader's summary of the Meltzer paper gave the same numbers. It adds that only 11% of the 653 also explained the heat answer. No flywheel on upright phones and tablets is fine: piston, arrow, flame, ice and the streams carry the idea, and there is no room for a wheel.
