# Tools v2: AP® Calculus BC Parametric motion (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/parametric-motion.html` (Premium, rollout row 110, group G, wave
18, marked restyle). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean);
plan: `docs/tools-v2-plans/calcbc-parametric-motion.md`. Branch `claude/tools-v2-calcbc1`. NOT merged: waiting for the
independent review. On AB's adapter `ApCalcTools.studioKit2`; no shared file changed (see the Polar lab brief for the
first-BC-on-kit2 notes).

## The one idea per tab

1. **Velocity on a path:** the velocity vector ⟨x′(t), y′(t)⟩ points along the path; its length is the speed and its
   slope is dy/dx.
2. **Distance travelled:** the distance along the path is the area under the speed graph.

## Navigation map

| Screen | What is on it | Each control | Way back |
|---|---|---|---|
| Explore, tab 1 Velocity (opens here) | tabs; purpose line, Path picker, "Show me how"; the park (mown grass, survey grid with x and y), the route faint with chevrons, the part flown, the drone with ⟨x′, y′⟩ and its two legs, the tangent line, "start"; "Acceleration" switch on the park's corner; the time ruler with its knob; cause line; "Fly" | knob (drag, keys, press on the ruler): t; drag the drone: t along its current pass; Acceleration: the a arrow on or off (remembered); Fly: the trip, holding at each vertical or horizontal tangent and stop, then the takeaway | tabs free; Start over |
| Explore, tab 2 Distance | the park smaller, the speed graph under it with the area filling to t; the trip meter on the drone; a thin line from the start (straight-line distance) | knob on the graph's time axis; drone drag; Fly | tabs |
| "?" sheet | the path's formulas, a "Now" table (position, velocity, speed, slope, d²y/dx², acceleration, distance), the special points, how to read it, keys | "Show me how" | close or Esc |
| Test yourself | unchanged frame (six kinds) | | "Explore" |

## Design

- **Picture:** a drone seen from above (four rotors, a nose), turning to face its velocity; at a stop it hovers. The
  wheel path is a pebble stuck in a tyre that rolls along a road (centre (t, 1), turned t radians): the cycloid. The
  velocity-given trip (drift) builds its path as it goes.
- **Vectors:** v (blue) with thin solid legs x′ and y′; the tangent line thin; a (green) only when switched on. Scaled
  to the path's largest speed and acceleration. Drawn over the drone, from its centre.
- **Main control:** the time knob on a ruler under the park (tab 1) or the speed graph's axis (tab 2), the same knob;
  arrows 0.05, Shift 0.5, stopping at each special point; Home and End. The drone itself drags along its current pass
  (where the loop and the eight cross themselves it never jumps passes).
- **Cause line (worked from the printed numbers):** "t = 1.88 → x′ = −2.86, y′ = −0.61 → dy/dx = 0.21 → speed 2.92";
  at a stop "stopped: no slope", at a vertical tangent "vertical: no slope", near x′ = 0 "nearly vertical" (never a
  division by a printed 0). Tab 2: "t = 3.14 → area under speed = 7.69 → distance flown 7.69 → straight line 0.01";
  the trip meter reads the same number.
- **Takeaways:** "The velocity ⟨x′, y′⟩ points along the path: its length is the speed and its slope is dy/dx." and
  "Distance is ∫ speed dt, not the change in position: here 12.13 flown, 0.00 in a straight line."

## What moved

| Old | Now |
|---|---|
| Path chips | Path picker (same five) |
| Play (cue key `apcalcbc-parametric-motion-play`) | "Fly" (new cue keys under `apcalcbc-parametric-motion`) |
| Drag the particle; drag time on the speed graph; time slider | drone drag; the time knob on a ruler (tab 1) or the graph's axis (tab 2); the slider goes |
| Velocity with dashed legs; acceleration and tangent switches | legs solid; tangent always drawn in tab 1; acceleration a quiet switch |
| Remembered `apcalcbc_parametric-motion_show`, `_path` | kept (`show` keeps its {v, a, tan} shape; only a is a choice now) |
| Special points marked | named when the drone is at one; Fly holds there |
| Test yourself, records `parametric-motion:<context>:<step>`, `?seed=`, `#quiz` | unchanged code; deeper generators |

## Depth (2,000 seeds; floors in `scripts/test/apcalcbc-tool-parametric-motion.test.mjs`)

| Kind | Distinct problems | Distinct final answers (last typed answer) | Floors |
|---|---|---|---|
| Slope | 1,951 | 372 | 1,650 / 320 |
| Second derivative | 853 | 121 | 720 / 100 |
| Arc length | 43 → 136 | 136 | 120 / 120 |
| Vectors | 642 | 67 | 540 / 56 |
| Position | 1,841 | 413 | 1,550 / 350 |
| Speed and distance | 461 | 133 | 390 / 115 |

How: wider coefficients and end times in the arc-length families plus a fifth; wider velocity families (shared by
position and plane); wider vector families. Two option sets had an option with the right conclusion and a wrong
reason (concavity "concave down, because dy/dx < 0"; "Yes, because dy/dx > 0"): every distractor now has a wrong
conclusion. Solutions print "≈" for rounded values (were "= −2.598").

## Decisions made for the owner

- The time knob stays on a ruler under the park (the plan put the main control on the drone alone): one knob on a time
  axis in both tabs, keys and a screen reader get t, and the knob never covers the drone; the drone drags too.
- The tangent line is always drawn in tab 1; only acceleration is a switch.
- Tab 2 adds a thin straight line from the start, with its length in the cause line, to show distance ≠ displacement.

## Checks (2026-12-22, for the three tools)

- Sweep `scripts/tools-v2/calcbc-lean1-sweep.mjs <tool>`: polar 67, parametric 83, integration 71 states a width;
  results of the full run (ten widths, light and dark, `--fit`, `--frames` at 390 and 1440) are in the report below
  ("Sweep results").
- `node --test scripts/test/apcalc*.test.mjs scripts/test/apcalcbc*.test.mjs`, `check-apcalcbc-content --check --tools`,
  `build-apcalc`, `build-apcalcbc`, `build-apmacro --check`, `check-site`, `check-weight`, `check-legibility` on the three
  pages, `check-tool-use` with a local copy of its list: see "Sweep results".

## Sweep results

- Sweep, all ten widths, light and dark (one width per process): polar 67, parametric 83, integration 71 states a
  width, 0 problems at hand-in. Fixed on the way: cue placement (polar's cue now picks the side of the knob where it
  covers no word), cause pills shortened to two rows at 360, phone scene heights lowered so `--fit` passes at 375×667,
  labels around the drone. `--fit` at the five screens: 0 for all three. `--frames` at 390 and 1440 (each tool's run in
  every item, keys after it, leaving for Test yourself mid run): 0.
- The sweep reads a knob's set position, not its rect: the site's reduced-motion rule gives every transition 1e-5 s,
  so a rect read right after a change lags one frame (it looked like "label under a knob").
- `node --test scripts/test/apcalc*.test.mjs scripts/test/apcalcbc*.test.mjs`: 247 pass (new: depth floors per kind for
  the three tools, exact parts values, exact areas between curves). `check-apcalcbc-content --check --tools`: 0 failing.
  `build-apcalc --check` (AB byte-identical), `build-apcalcbc --check`, `build-apmacro --check`: clean. `check-site`: OK.
  `check-weight --check`: within budget. `check-legibility` on the three pages: 0 findings. `check-tool-use` with a
  local copy of its list: the three pages send tool-open, tool-touch, tool-mode and tool-use as frame v2, nothing
  under automation.

## Weak spots

- On a 360 phone the park is small for the loop and the eight; labels near the pole (start, trip) give way to the drone.
- The wheel's x grid is dense (0.5 steps); labels are thinned to 44 px apart.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/calcbc1-review-2026-12-23.md` (no must fix here).

- Home and End on the time knob land on the ends themselves, not on hundredths: End is t = 2π for the ellipse and the
  eight (both tabs), so the trip at End reads 15.87 and 15.39, as the takeaways say (checked in a browser at 390 and
  1440).

Checks: as in the Polar lab brief's review fixes; the sweep at 390 and 1440 light and dark, 166 states each, 0 problems.
