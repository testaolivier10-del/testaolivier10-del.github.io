# Tools v2: AP® Calculus AB Area and volume (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/area-volume.html` (Premium, rollout row 35, group G, wave 4, marked
restyle). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calc-area-volume.md`. Branch `claude/tools-v2-calc-lean2` (with Motion lab). NOT merged: the
independent review comes first. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

On the kit through `ApCalcTools.studioKit2` (`"kit2": true`), with `K.tabs`, `K.head`, `K.handle` (two), `K.player`,
`K.cause`, `K.cue`, `K.tour` as they are. No shared file changed (kit, adapter, `calc-plot.js`, other tools untouched).
The model (`tools/math/area-volume.js`) keeps every Explore function; only its Test yourself generators are wider (see
Depth) and `revProblem` takes an optional written radius (`R.Rs`, `R.rs`) so a family can print "R = 2√x" instead of
"R = 2 + 2√x − 2". The Test yourself code (`quiz`, `avTry`, `figure`, `Solid`, `regionSvg`, `stripSvg`, `viewOf`) is the old
file's, byte for byte; the Explore solid is a copy of `Solid` (`Solid2`) drawn as wood, so the Test yourself solid is
unchanged.

## The one idea per tab

1. **Area:** a thin strip, top minus bottom, added across the region is the area.
2. **Spin it:** the same strip spun about a line is a disc or a washer (R and r measured from the axis); adding them is
   the volume.
3. **Cross sections:** the strip is the side (or diameter) of a square, equilateral triangle or half disc standing on
   the region; adding the slabs is the volume.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, tab 1 Area (opens here) | tabs; purpose line, Region picker, "Show me how"; the board (the region cut in wood on graph paper, the curves named, the slat at the slice, its knob on the board's bottom edge, or left edge for a region in y); "Strips: Vertical (dx) / Horizontal (dy)" on the board when the region has both forms; cause line; "Sweep across" | knob (drag, keys, or press anywhere on the board): the slice; Strips: the same region sliced the other way; Sweep across: the slat runs from a to b and glues the strips (green, "area so far" on the board), then the takeaway; picker: six regions | tabs are free; Start over in the menu restores the opening state |
| Explore, tab 2 Spin it | the board with the axis as a steel rod and a quiet knob at its end, R and r bars beside the slat; "Spin about: Horizontal line / Vertical line"; the solid beside the board (below on a phone), the lit slice named "disc" or "washer", "Drag to turn", "Reset view" once turned | first visit: the region turns 360° on its own; rod knob (drag, keys): the axis moves on a quarter grid and never cuts the region; Horizontal / Vertical: re clamps the region and turns it again (a direction the region cannot use says why in the cause line: it would need shells); drag the solid (or arrows when focused): turns it, Home turns it back; "Spin it": turns the region 360° again, then the takeaway | tabs |
| Explore, tab 3 Cross sections | the board with the side s beside the slat; "Slab: Square / Triangle / Half disc" on the solid; the solid of slabs, the lit slab | shape buttons: the slabs change (cross fade); "Build it": slabs stand from a to b, then the takeaway; the solid turns as in tab 2 | tabs |
| "?" sheet | this setting's integral, why step by step (limits, the strip, the radii or the side, the formula, split at crossings, the shell note), the numbers, how it is drawn, keys, "Show me how" | "Show me how": this tab's tour (three steps pointing at its own controls) | close button or Esc |
| Test yourself | unchanged: "What to practice" (nine kinds), the steps, the region with each answered step drawn on it, the solid at the end, the finished card | the frame's map | "Explore" in the top bar |

## The design

- **Picture:** a woodworker's bench (wood planks with grain). On it a sheet of graph paper pinned flat (a soft shadow),
  with the region cut out of a board (wood grain, a darker cut edge, a shadow under it) between the two curves, drawn
  across the whole view and named on the paper ("y = √x", "x = y²"); the meeting points are rings. The slice is one
  slat of maple (gold) from the bottom curve to the top one; a thin guide joins it to its knob on the board's edge.
  Tab 2: the axis is a steel rod across the board; R (crimson) and r (blue) bars beside the slat. The solid panel shows
  the region turned on that rod: turned wood with rings along the axis, the hole lighter, the lit slice gold with R and
  r drawn from the axis and its name; while it turns, the flat region turns with the solid growing behind it
  ("Turned 120° of 360°"). Tab 3: slabs standing on the board (lighter wood), the lit slab gold with its side s.
- **Scales:** the board fills its plot; x and y keep scales within a factor of 1.6 of each other, so curves keep their
  shape. In tab 2 the view keeps room for the axis to move (a quarter grid within 1 unit of the region).
- **Main control:** the slice knob (`K.handle`) on the board's edge; a press anywhere on the board brings it there and
  drags on. Keys step by a nice step of about a fortieth of the region (Shift: five steps), Home and End the ends; a
  key jump glides. The slice snaps to 0.01 (the ends are exact).
- **Secondary (quiet):** tab 2's rod knob; the strips, axis direction and shape toggles (small segmented controls on the
  picture's corner); the solid's turntable drag.
- **Cause line (every number worked from the printed ones before it, review lesson 2026-12-18):** tab 1 "x = 0.50 →
  top 0.71 − bottom 0.25 → strip 0.46·dx"; tab 2 "R = 0.71, r = 0.25 → washer π(R² − r²) = 1.39 → adds 1.39·dx" ("disc
  πR²" exactly when r prints as 0, and the solid's slice says "disc" on the same frame); tab 3 "s = 0.46 → square s² =
  0.21 → adds 0.21·dx" (triangle (√3/4)s², half disc (π/8)s²). In y: right and left, dy.
- **Takeaways** (after the run): "Add every strip: A = the integral from 0 to 1 of (top − bottom) dx = 1/3 ≈ 0.333."
  (split noted when the curves cross); "Add every washer: V = π × the integral from 0 to 1 of (R² − r²) dx = 3π/10 ≈
  0.942."; "Add every slab: V = the integral from 0 to 1 of s² dx = 9/70 ≈ 0.129."
- **Animates:** the slat glides on keys; the axis glides to a new line; a direction switch re turns the region (1.3 s);
  a new region or tab cross fades; Sweep across fills; Spin it turns; Build it stands the slabs; a shape change cross
  fades the solid. Reduced motion: each run lands at once with the full result.

## What moved (nothing dropped silently)

| Old Explore | Now |
|---|---|
| Lessons Area / Revolve / Cross sections (dock switch) | the three tabs |
| Representative slice dragged on the region (cue) | the slice knob on the board's edge, cue "Drag the slice" |
| Axis chips x-axis, Line y = k, y-axis, Line x = h, and the line position slider (−3 to 3, step 0.25) | "Spin about: Horizontal line / Vertical line" plus the rod's knob (the x and y axes are the line at 0); positions on the same 0.25 grid, within 1 unit of the region |
| Disabled axis chips with a title explaining shells | the direction button says why in the cause line when tapped |
| Slice in x / Slice in y | "Strips: Vertical (dx) / Horizontal (dy)" (tabs 1 and 3) |
| Cross section shape chips | "Slab: Square / Triangle / Half disc" on the solid |
| "Revolve it" sweep of 0 to 360° (spec decision 16) | "Spin it" (and on the first visit to the tab the turn plays by itself) |
| 3D solid: drag to turn, arrow keys, Reset the 3D view | kept; Home resets, and "Reset view" appears once turned |
| Region list (Setup), six regions | the Region picker, same six, same order |
| Integral caption with numbers, pills | the takeaway after a run; the cause line |
| Why (setup step by step), Details (numbers, the (R − r)² comparison) | "?" |
| Test yourself, record ids `area-volume:<context>:<step>`, `?seed=`, `#quiz` | unchanged in code (deeper generators, below) |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: three tabs, the purpose line ("Add thin strips, top minus bottom: that is the area.", 10 words),
the Region picker, "Show me how", the cause line (3 pills, about 9 words), "Sweep across": 2 controls besides the tabs and
the link. On the picture: the bench, the paper, the grid and numbers, the board, two curves named, two meeting rings, the
slat, its knob, the Strips toggle (2 buttons). Tab 2 adds the rod, its knob, R and r, the axis toggle and the solid; tab 3
the s bar, the shape toggle and the solid.

## Depth (Test yourself pools, owner 2026-12-16)

Distinct problem texts over 3,000 seeds per kind (before → now); the validator recomputes every key (300 per kind) and
passes; `scripts/test/apcalc-tool-area-volume.test.mjs` asserts a floor per kind.

| Kind | Before | Now | Floor | How |
|---|---|---|---|---|
| Area in x | 133 | 133 | 120 | unchanged (parabola and line, √x and a line, two calculator pairs) |
| Area in y | 18 | 231 | 200 | a parabola x = ky² + p and the line through its points at y = r₁ and r₂ (k 1 or 2, r₁ −3 to 1, gap 1 to 4, p −2 to 2), plus the old symmetric pair |
| Curves that cross three times | 216 | 216 | 200 | unchanged |
| Square cross sections | 133 | 133 | 120 | unchanged |
| Triangle and semicircle cross sections | 260 | 260 | 230 | unchanged |
| Discs about an axis | 9 | 159 | 140 | y = c√x to x = b; y = kx² + q between two lines; y = mx + c (cones and frustums); x = c√y and x = my about the y-axis |
| Discs about another line | 6 | 100 | 95 | below y = K above a parabola; above y = K below K + c√x; below y = mb above y = mx; below y = c above a√x; left of x = K right of a parabola in y |
| Washers about an axis | 7 | 199 | 180 | a parabola ku² + q and the line through its points at u = a and b, in x about the x-axis and in y about the y-axis; √x and a line; √y and a line |
| Washers about another line | 18 | 798 | 700 | the same parabola and line family about y = −c, about a line above, and in y about x = −c; √x and a line about y = −1 or −2 |

Every volume stays exact (a rational number times π) and every limit an integer or a simple fraction, so the
no calculator wording holds. Old `?seed=` links still open a problem of the same kind; for the deepened kinds it is a
different problem.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The picture is a woodworker's bench: the region a board on graph paper, the slice a slat, the axis a steel rod, the
  solid turned wood (tab 3: slabs of lighter wood).
- The first visit to Spin it turns the region 360° on its own (spec decision 16 had it open flat and wait for "Revolve
  it"): a flat region beside a cause line that already names a washer would disagree with it; "Spin it" replays.
- The four axis chips and the slider become one direction toggle and a knob on the rod; positions keep the old 0.25
  grid but stay within 1 unit of the region (the old range was −3 to 3), so the region stays large on the board.
- A direction the region cannot use stays visible; tapping it explains why in the cause line (shells, not AB).
- The two scales of the board may differ by up to 1.6 times (the old board used whatever its box gave); the solid is
  always drawn true to scale.
- Cause line numbers are rounded to two places and each is worked from the printed ones before it; "disc" exactly
  when r prints as 0.00 (needs-author `area-volume-printed-disc`).
- Test yourself pools widened (table above); old seeds of those kinds give other problems of the same kind.
- About text and page lede kept; the intro and how it works text updated for the new Explore
  (`calculus/data/tools/area-volume.json`).

## Checks run (2026-12-19)

- Sweep `scripts/tools-v2/calc-area-volume-sweep.mjs`: 157 states a width (every region, every tab, the slice at its
  ends and inside, every axis direction at its default, its ends and next to the region, both strip directions, every
  shape), all ten widths, light and dark: 0 problems. `--fit` at the five usual screens: 0. `--frames` at 390 and 1440
  (Sweep, Spin and Build in three regions, keys after each run, leaving mid run): 0.
- Frame times at CPU ×4 (machine shared with another builder, load about 1.8): Spin it median 16.6 / p95 19.5 ms at
  390, 16.8 / 22.6 at 1440; Build it 16.6 / 20.5 and 18.4 / 31.7; Sweep across 16.8 / 18.9 and 16.9 / 22.5; a real
  pointer drag of the slice in Spin it 17.4 / 45.7 and 22.4 / 40.1. The solid uses a lighter mesh (26 × 22) while it
  spins, builds, turns or follows a moving control, and the full mesh (44 × 34) once things rest.
- `node --test` apcalc and apcalcbc (239 pass), `check-apcalc-content --check` (0 failing), `build-apcalc --check`,
  `build-apcalcbc --check`, `build-apmacro --check`, `check-site` OK, `check-weight --check` within budget,
  `check-legibility` on the page (0 findings), `check-tool-use` with a local copy of its list: tool-open, tool-touch,
  tool-mode, tool-use as frame v2, nothing under automation.

## Weak spots (what I am not happy with)

- The solid is a canvas: its words ("R", "r", "disc", "washer", "s", "axis", "Turned …") are kept 4 px apart and inside
  by the renderer itself, and the sweep reads them from the renderer, not from the DOM.
- On short phones (375 × 667) tabs 2 and 3 get a 430 px scene: the board and the solid are each about 200 px tall.
- While the solid moves it is drawn from the lighter mesh, so its rings look a little coarser until it rests (120 ms).
- At a crossing of the curves (the cubic at x = 0) the strip has no length: the cause line reads a washer of area 0.00,
  true but odd.
- Slices in y on the board put the knob on the left edge; the cue and its arrow point there too, which reads well (the
  "Drag" chip is gone since the review fixes: one cue, not two).

## Review fixes (2026-12-20)

Review: `docs/tools-v2-reviews/calc-lean2-review-2026-12-20.md` (BLOCK, 3 must fixes). Must fixes 1 and 2 touch
numbers, so the lean rule asks for a recheck of those two only.

- **Must fix 1, exact values.** `ApCalcMath.areaVolume.exact(v, base)` finds v = (n/d) · base, with base 1, π or √3
  known from what is added up (areas and square slabs 1; discs, washers and half discs π; triangles √3), denominators
  up to 5,000, agreement to 1e-9. `eqText` / `eqTex` write what follows "A" or "V": "= 9/70 ≈ 0.129", "= 8",
  "= 9√3/280 ≈ 0.056", "= 3π/10 ≈ 0.942", or "≈ 4.995" alone when there is no exact value. Never "= ≈". The Explore
  takeaway uses it (cos-para is marked `approx` in REGIONS: its meeting points are numerical, so it always reads
  "≈"); the Test yourself solutions use it (the triangle and half disc solutions read "= 81√3/40 ≈ 3.507"); the three
  times crossing solution prints its pieces as exact fractions.
- **Must fix 2, depth of final answers.** Kinds, context ids and step keys are unchanged; old `?seed=` links of these
  five kinds open a different problem of the same kind.
  - `regQuadLine`: leading coefficient k 1 to 3 and gap 1 to 4 (area k · gap³/6: 12 values, was 4/3 or 9/2).
  - New family `regParaAxis`: y = kx² + q (k 1 to 3, q 1 to 3) above the x-axis between two integer lines. Used by
    area in x and by both cross section kinds.
  - `genAreaCross`: coefficient ±1 to ±3, gaps 1 to 4 with the two gaps together at most 6 (21 totals, was 3).
  - Area in y: k 1 to 3 in the parabola and line family; the symmetric pair gets a coefficient j 1 to 3.
  - Distinct final answers over 3,000 seeds (floor in the test): area in x 54 (45), area in y 19 (18), crossing three
    times 21 (20), square sections 86 (70), triangle and half disc 171 (140), discs about an axis 99 (85), discs about
    another line 37 (32), washers about an axis 60 (50), washers about another line 101 (85). Distinct texts: 584,
    459, 1,452, 584, 810, 159, 100, 199, 798 (the old text floors still hold). Every answer stays exact.
- **Should fixes.** Board words now avoid lines as well as other words: the free-space check counts both curves, the
  rod and the R, r and s bars, the curve names try several places along their curve, and R and r have more places; a
  word with no clear place is still written (over a line), never hidden. The rod's near end is drawn over the solid and
  "axis" is written at whichever end is clear of the solid's outline. A solid of revolution much wider than long turns
  more side on at rest (yaw scaled down when length / diameter < 0.6). "found numerically" only for cos-para. Test
  yourself: "the $x$-axis" as math; radii as "18 − 2x²" and "3√x". Keyboard order: slice knob, rod knob, strips or
  axis buttons, slab shapes, then the solid (the layer sits before the solid's box in the DOM, `z-index` keeps it drawn
  over). One first visit cue: the knob's "Drag" chip is off (`chip: false`), the cue "Drag the slice" stays.
- Note kept as it was: the Spin it slice area is worked from R and r rounded to 2 places (owner decision).
- Checks: `node --test scripts/test/apcalc*.test.mjs scripts/test/apcalcbc*.test.mjs` (4 new area-volume tests:
  distinct answers per kind, eqText/eqTex, every Explore takeaway exact except cos-para, no "= ≈" in solutions),
  check-apcalc-content, build-apcalc, build-apcalcbc and build-apmacro `--check`, check-site, check-weight,
  check-legibility on both pages, the sweep at 390 and 1440 light and dark (314 states each, 0 problems).

