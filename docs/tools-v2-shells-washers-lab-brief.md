# Tools v2: Calculus Shells and Washers Lab (brief and build notes)

Status file for `collegecalculus/tools/shells-washers-lab.html` (chapter `area-volume`, topic `choosing-volume-method`). Premium. Standard: `docs/tools-v2-standard.md`; plan and evidence:
`docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**The direction of the strip decides: pointing at the axis it sweeps a washer, along it a shell, and both give one volume.**

## Why students struggle
- Connon 1996 (abstract opened again): five Calculus 2 students with average or better spatial skill chose a method from their image of the whole solid, not from the slice, and could not
  set up the integrals consistently; physical models helped. The abstract does not name shells or washers.
- Bresock 2022 (abstract opened again): ten students; correct setups from memorized formulas without knowing why. Both samples are small. The third study in the plan was not opened again.

## Rule 10
- (a) CalcPlot3D, Volumes of Revolution (driven by the planner); GeoGebra km3mt2sx, Cylindrical Shells (opened again 2026-12-30: the solid needs WebGL and stays blank in the cloud browser, so only
  its page, its three sliders and its question were read).
- (b) Smart: the region turns into the solid; the same strips become washers or shells when the axis changes; one shell cut and laid flat, which is the reason for 2πrh.
- (c) To fix: the instructions cover the solid; the axis is typed; nothing says why it is now shells; the student cannot turn the strip.
- (d) Ours lets you turn the strip itself and build the same solid both ways, with the same volume.

## The design
- Left, graph paper with the region, the axis as a steel rod and one gold strip. Right, the same strip sweeping clay: a potter's wheel for an upright axis, a lathe for a level one.
- Main control: the strip (knob, or anywhere on the paper, or keys). Quiet: region, axis, upright or level, Undo, "Unroll the shell" or "See it from the front", "Build it". The solid turns by hand.
- Moves: the strip turns over, sweeps its ring and keeps going round while the wheel turns; a shell unrolls to a slab marked 2πr, h and Δx; twelve pieces build the solid while the total climbs.
  A pill keeps the volume found with shells and with washers side by side.
- Regions: √x and x/2; 4x² − x³ (no formula for level strips); x and x² (about x = 2 first); 6 − x and x² (level strips need two integrals); x + sin x. Four or five axes each.
- Under the picture: the integral for this strip, or why there is none, and one or two plain sentences. Behind "?": both integrals with 12 and 100 pieces, how to choose, what is simplified.
- It does not repeat the AP® tool's three tabs: no cross sections, no area, and discs only where a washer touches the axis.

## Test yourself (seeded, no limit; at least 150 different problems of each kind in 1,500 seeds)
What does the strip sweep; radius and height (typed in x or y, axes off zero); choose the strips; pick the integral; find the mistake (sometimes nothing is wrong); compute the volume (typed:
`32pi/5` or three decimals). The answer is played on the wheel. `?seed=4242&type=part` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.shellsWashersLab`. A region is given by typed expressions both ways; the integrals, their TeX and the typed keys come from the same strings. Volumes by tanh-sinh, exact answers read off as
fractions of π. Where a way has no formula its ends are found by search.

## Checks run (2026-12-30)
- Node test: every region and axis both ways against Pappus' theorem; every printed integral read back from its TeX and worked out; the notes' numbers; `ccl-solid.js` (frames, ring area, a tube that
  keeps its length while it unrolls); 250 problems of each kind solved again; planted mistakes. About a minute.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 4,592 drawn states at 320 to 1920 and 844 by 390, light and dark: no label over another or over the knob, no sideways scroll, no console errors. Drag,
  keys, turn, unroll, build, Undo by script. Looked at 390, 768, 1024 and 1440, light and dark.
- Frames without a graphics chip: 17 ms at 390 while dragging; at 1440 17 (95th percentile 33) while dragging, 33 (50) while building.

## Independent review (2026-12-30): PASS, after one small fix by the reviewer
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. Every region and axis both ways at 1440; five solids built both ways and the two volumes agree.
- Model redone from the printed words and TeX with separate integration: 2,000 problems of each of the six kinds, every option of Pick the integral worked out, 0 wrong keys. The volume π/105 accepts 0.0302 for 0.0299: that is the promised three decimals.
- Fixed: with the axis at x = −1 the label of the rod sat on a number of the scale on a phone.
- Sources opened: Connon 1996 (five students) and Bresock 2022 (ten). Both match; small samples.
- Sweep at 390 and 1440 after the fix: 1,312 states, 0 problems. Not blocking: Which strip is easiest has about 215 problems; a slow laptop was not tried.

## Open
- On a phone on its side the picture is taller than the first screen; the strip is on it, its knob one short scroll down.
- An unrolled shell of a flat region is long and thin, as it is; its height is easier to read on the paper.
- Turning a built solid at 1440 redraws about 1,500 faces; a slow laptop was not tried.
