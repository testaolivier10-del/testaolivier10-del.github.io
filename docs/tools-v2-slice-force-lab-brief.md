# Tools v2: Calculus Slice and Add Lab (brief and build notes)

Status file for `collegecalculus/tools/slice-force-lab.html` (chapter `physical-applications`, topics `work-pumping` and `hydrostatic-force`). Premium. Standard: `docs/tools-v2-standard.md`;
plan and evidence: `docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; waiting for the independent review.

## The one main idea
**Cut where one factor is constant, build the product for one slice, then add.**

## Why students struggle
- Sealey 2014, still not opened itself: a 2025 paper (arXiv 2501.04219, read through a summary) reports that forming the product of f(x) and Δx was the hardest step for calculus students, harder than the
  limit. It names pressure times area and force times distance. No counts.
- Wagner 2018 (abstract opened): many physics students, some upper level, are reluctant to read an integral as a sum of small products. No counts in the abstract.

## Rule 10
- (a) GeoGebra vHwRR9FW, Work to Pump Liquid to Top of Conical Tank (opened 2026-12-30; its three sliders sit on a canvas that the cloud browser could not drag, so it was looked at, not driven).
  Active Calculus 6.4 (read by the planner). Nothing interactive for the force on a gate turned up in one more search, apart from an old Maplet and a Wolfram page on equivalent forces, neither opened.
- (b) Smart: one slab that you can place and lift; the level of the liquid is separate from the rim.
- (c) To fix: position and lift are two bare sliders far from the slab; no width, no distance, no work and no sum appear.
- (d) Ours names the width and the distance on the slice, lifts or presses it, and drops its work or force onto paper that has the same height scale, so the integral is seen being added.

## The design
- Two tabs, one idea. Pump: a tank cut open; the gold layer rises to the outlet, pours away, and its bar appears. Gate: the lake from the side, with arrows that grow with the depth, and the gate from the front.
- The paper stands level with the picture: each bar lies beside its slice. Main control: the slice, on the axis of the paper (or anywhere on the picture, or keys). Quiet: shape, outlet or water level, Undo, Add them all.
- After ten slices the sum stands beside the exact value, and a green line shows the bars at every height. Under the picture: the integral and two plain sentences. Behind "?": both coordinates, 10 and 100 slices.
- Shapes: barrel, cone, trough, half ball; rectangle, triangle tip down and tip up (same area, double the force), round window.

## Test yourself (seeded, no limit; more than 150 different problems of each kind in 1,500 seeds)
What is the same on a slice; width or area; distance or depth; where to start and stop; pick the integral; move the zero; compute. Meters or feet. The picture shows only what the words give; after the
answer the ten slices are added. `?seed=4242&type=zero` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.sliceForceLab`: W = ∫w·A(y)·D(y)dy, F = ∫w·z·L(z)dz with w = 9,800 N/m³ or 62.4 lb/ft³, as in the notes. Simplified: slow lifting, no losses, air pressure cancels.
A number within half a percent counts as right, because three digits are asked for.

## Checks run (2026-12-30)
- Node test: the notes' and the plan's numbers; every Explore figure in both coordinates, with the printed integral read back from its TeX (this caught a wrong center for the round window, fixed); 250 problems
  of each kind, the figure read back from the words and cut into 3,000 slices; planted mistakes.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 3,108 drawn states at 320 to 1920 and 844 by 390, light and dark, none with a problem at the end. By script: drag, drop, keys, Add them all, outlet, Undo, tabs, motion off.
  Looked at 390, 768, 1024 and 1440, light and dark.
- Frames without a graphics chip: 17 ms at 390; 17 (95th percentile 33) at 1440, also while layers fly.

## Open
- On a phone a wide figure is drawn narrower than it is ("?" says so), and the second sentence ends below the first screen.
