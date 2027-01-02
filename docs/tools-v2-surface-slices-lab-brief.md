# Tools v2: Calculus Surface Slices Lab (brief and build notes)

Status file for `collegecalculus/tools/surface-slices-lab.html` (chapter `three-dimensions`, topic `quadric-surfaces`). Premium. Standard: `docs/tools-v2-standard.md`; plan and evidence:
`docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**Hold one letter still, and the surface becomes a curve you know.**

## Why students struggle
- Trigueros and Martínez-Planell 2010 (opened again 2026-12-30, read through a summary): nine students after multivariable calculus. Only one could flexibly intersect a plane such as x = c with a surface.
  One drew a filled disc in the plane where a parabola belongs, and the authors note that words like "cutting" make students picture everyday objects. Small sample, one research group. Their 2022 review was not opened again.
- That is why the plan's block of stone with a wire became a thin shell and a sheet of light: a slice of a block is a face, a slice of a surface is a curve.

## Rule 10
- (a) CalcPlot3D (driven 2026-12-30: a saddle typed in, the trace plane switched on). GeoGebra a3x5NygB, Quadric surfaces explorer (opened; five sliders and one button that steps through x, y and z slices; its 3D view needs
  WebGL and stayed blank in the cloud browser, so not driven). Northwestern's gallery was read by the planner.
- (b) Smart: the 2D trace beside the 3D picture; one button for the three directions; slices tied to one general equation.
- (c) To fix: CalcPlot3D's trace panel opened as an empty grid at the edge, so nothing shows what it is for; five sliders for a, b, c, d, e before the first slice; no slice is named and no equation is given for it.
- (d) Ours puts the curve on the surface and flat on paper at once, names it, and writes the equation that is left.

## The design
- Left, a scanner: base plate, three rails, a porcelain shell and a framed sheet of light. Right, the same curve flat on graph paper. The half of the shell in front of the light is see-through (cut exactly at the light).
- Main control: the light (knob on its rail, the frame itself, or keys). Quiet: surface, Hold x / y / z, Undo, Scan it. The picture turns by hand. A letter has one color everywhere: x red, y green, z blue.
- Moves: the light glides, dust shines in it, the curve leaves the shell and lies down on the paper, a new shell grows. "Scan it" runs the light through and leaves a curve at each step until the curves alone show the surface;
  on the paper they become a map of nested curves.
- Eight surfaces: bowl, saddle, one piece with a waist, two pieces, double cone, pebble, tube (x² + y² = 4 in space), gutter.
- Under the picture: the equation of the surface, the value held, the equation left, and one or two plain sentences. Behind "?": this surface three ways, how to find a slice, the six types, what is simplified.

## Test yourself (seeded, no limit; more than 150 different problems of each kind in 1,500 seeds)
Which curve is it; equation of a slice (typed, any equal form counts); how wide is it (typed); where is the light (typed); where is it empty; which way does it run; three slices, one surface. The surface shows after the answer; in the
last kind the three curves hang in space without it. `?seed=4242&type=eq` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.surfaceSlicesLab`: sq·(x², y², z²) + ln·(x, y, z) = k. A slice is the exact conic; points, crossing lines, parallel lines and nothing are named. A typed equation is compared as left minus right at ten points, up to a factor.
Simplified: endless surfaces are cut off; one unit up may be drawn longer or shorter than one unit sideways ("?" says so).

## Checks run (2026-12-30)
- Node test: the notes' slices; every light position Explore can show, named again from the matrix of the conic measured on the printed equation, every drawn point on the surface; 250 problems of each kind solved again from their
  words; planted mistakes. A longer run of 8,400 other problems: 0 disagreements.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 3,780 drawn states at 320 to 1920 and 844 by 390, light and dark: no label over another or over the knob, no sideways scroll, no console errors.
- By script: drag, keys, Undo, Hold, turn, scan, a typed answer, motion off. Looked at 390, 768, 1024 and 1440, light and dark.
- Frames without a graphics chip, on a busy machine: 17 ms (95th percentile 50) while dragging at 1440, about 67 while scanning there, 17 at 390.

## Review (independent, 2026-12-30): PASS, nothing had to be changed
- The reviewer's own reader of the printed formulas (coefficients measured from the equation on the page, the curve named from them): 1,464 light positions, every drawn point and every printed slice equation, and 28,000 problems (4,000 of
  each kind) solved again, typed answers in another form and wrong ones too: 0 disagreements.
- Driven at 390, 768 and 1440, light and dark: the light follows the finger on all eight surfaces and goes on when the line under the picture grows, in a drag and in a scan. Wrong, right and Next problem work. Label sweep run again at four widths: 2,160 states, no problem.
- Trigueros and Martínez-Planell 2010 opened (page summary): nine students, one flexible, the filled disc and the remark on "cutting" are there.

## Open
- It does not use `surface()` of `ccl-solid.js`: the shell has to be cut at the light. `partial-slopes-lab` does.
- `x = 1.7` on the pebble gives a rounded number on the right, shown with ≈.
