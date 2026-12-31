# Tools v2: Calculus Mixing Tank Lab (brief and build notes)

Status file for `collegecalculus/tools/mixing-tank-lab.html` (chapter `differential-equations`, topic `mixing-cooling`, also `linear-first-order`). Premium. Standard: `docs/tools-v2-standard.md`;
plan and evidence: `docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**The amount changes at rate in minus rate out, and only the rate out depends on what is in the tank.**

## Why students struggle
The planner's sources, not opened again here: Rowland and Jovanoski 2004 (a constant rate read as an amount by 31 of 59 students), the Rate and Accumulation Concept Inventory, Gonzalez and Wong 2011.
All are about rate against amount. **No study of salt tank problems was found.**

## Rule 10
- (a) First Order DE, Concentration Changes in Tank, Lam Meng Hwee (Singapore, used 2026-12-30: ran it to 8 minutes; a typed outflow was not taken while it ran). GeoGebra U78qs7Xx, bathtub and bank
  (opened, its sliders were not driven). Wolfram's Mixing Salt in One Tank was down again, and a Utah State applet did not load.
- (b) Smart: a tank whose color deepens and a live curve beside it; rate in and rate out as two controls; many starts traced on one graph.
- (c) To fix: "Rate out" there is the flow of water, with the concentration beside it, and the two are never multiplied, so the rate of salt never appears; the graph shows concentration, not the amount
  of the equation; seven number boxes; GeoGebra's sliders only say low and high.
- (d) Ours shows the product on each pipe and both rates of salt on one scale, so you see the outflow catch up with the inflow.

## The design
- A stirred glass tank: one white cube is 1 kg of salt (the amount), the color is the concentration, a plate on each pipe says flow × concentration = rate. Two gauges on one scale: salt in, salt out.
  On the paper the amount is drawn as time passes; earlier starts stay as pale curves.
- Main control: the salt at the start, a knob on the axis of the graph (not on the tank, whose scale is liters). Letting go runs time. Quiet: a time knob, Pause, Undo, the tank, three taps with − and +.
- Moves: cubes fall in and leave at the two rates, their number stays the amount; water, paddle, gauges, curve. Pause freezes all of it. Full or empty: the pipes stop and the plates say so.
- Under the picture: the equation of this tank and one sentence. Behind "?": the solution, three things to keep apart, what is simplified.

## Test yourself (seeded, no limit; more than 150 different problems of each kind in 1,500 seeds)
What a term means; write a rate; pick the equation; the steady amount (also backwards); find A(t); an amount or a time; the changing volume. Salt, sugar or dye, in kg, g or lb. Units and "1,000" may be typed.
The picture gives only what the words give; after the answer the tank runs. `?seed=4242&type=formula` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.mixingTankLab`: dA/dt = c·r_in − r_out·A/V, V = V₀ + (r_in − r_out)t, closed solutions for equal and unequal flows, until full or empty. Simplified: mixing is instant, salt adds no volume.

## Checks run (2026-12-30)
- Node test: closed solutions against Runge-Kutta for 300 tanks; the notes' tanks; 250 problems of each kind, the tank read back from the words and solved by stepping; every slip graded; planted mistakes.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 2,674 drawn states at 320 to 1920 and 844 by 390, light and dark, none with a problem at the end. By script: drag, keys, pause, time knob, taps, Undo, full, empty, motion off.
  Cubes in the tank were within one of the amount each time. Looked at 390, 768, 1024 and 1440, light and dark.
- Frames without a graphics chip: 17 ms at 1440 and at 390 while running.

## Independent review (2026-12-30): PASS, after two small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 1,500 seeds of each of the seven kinds, the tank read from the words and stepped with the reviewer's own Runge-Kutta, equations and formulas evaluated from their printed TeX: 0 disagreements.
- Fixed: (1) at 390 the first cue ran to the edge and at 768 out of the picture; it now stands above the knob below 1000 px; (2) while time ran, the sentence lagged the plates by a hundredth (0.55 against 0.56).
- Rowland and Jovanoski 2004 was searched once and not found in the open; the evidence stays the planner's.
- Not blocking: when a tank is full or empty, the finished picture shows "stopped" on both pipes, so a rate that was asked for is seen only while it runs.

## Open
- On a phone the three taps start at the bottom edge of the first screen; the equation and sentence are one short scroll down.
- The curve never quite reaches the steady line, as it should; the plates then read 0.99 against 1.
