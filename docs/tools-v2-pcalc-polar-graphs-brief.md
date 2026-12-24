# Tools v2: AP® Precalculus Polar graphs (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/polar-graphs.html` (Premium, rollout row 127, group G, wave 23).
Lean process: built 2026-12-22 with Symbolic steps and Rate of change on branch `claude/tools-v2-pcalc2`; waiting for
the independent review. Plan: `docs/tools-v2-plans/pcalc-polar-graphs.md`. Decisions are also in
`docs/tools-v2-owner-log.md`; contested points in `docs/apprecalc-needs-author.md` ("pcalc-lean2-v2").

## The ideas (two tabs, one idea each)

1. **Pen sweep:** r = f(θ) is drawn by a pen that sits r from the pole along the ray at θ (on the opposite ray when
   r < 0); where r is increasing or decreasing, negative or zero, is read the same in both views.
2. **Average rate of r:** over [θ₁, θ₂] the average rate of change of r is the slope of the secant line on the graph of
   r against θ.

Owner's bar: r = f(θ) drawn as a pen sweeping, linked to its rectangular graph of r against θ, so the student sees where
r is increasing, decreasing, negative and zero. The plan's sprinkler is the BC Polar lab's picture; this course draws its
own (a pen on an arm), with no code shared across courses.

## Research (rule 10)

From the plan (lean process; read as text in the plan, not opened this session): Desmos polar with a θ max slider (the
curve drawn up to θ: taken as the inked trail), GeoGebra polar and r(θ) linked (one point in both: taken, plus the r
segment drawn in both), PhET Trig Tour (the turning ray: taken as the arm, which runs both ways through the pivot so a
negative r has somewhere to go).

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Pen sweep" (opens here) | purpose line, curve picker (8), Show me how; a wooden drawing board with a paper disk, polar grid, brass pivot, an arm through the pivot along θ, the pen at r, the inked trail and the faint rest of the curve; graph paper with r against θ (colored by piece), the gray band r < 0, rings at r = 0, the r segment and point at θ; cause line; Sweep θ | angle knob (loud, on the rim): θ from 0 to 2π in steps of π/24 (also a pointer scrub along the graph); Sweep θ: 0 to 2π, holding where r turns or is 0, ends on the takeaway (reduced motion: a stop per press) | tabs; "Explore" in the top bar |
| Tab 2 "Average rate of r" | the board with the part of the curve for [θ₁, θ₂] inked and the two rays; graph paper with the interval band, the secant line with rise and run and its slope, r(θ₁) and r(θ₂) | θ₂ knob (loud) and θ₁ knob (quiet) on the θ axis, kept at least 38 px apart | tabs |
| "?" sheet | Show me how, how the pictures are drawn, what you see, Your own curve (family, a, b, n, cos or sin; Draw it), keys | Draw it: the curve on the board and the graph; close or Esc returns | |
| Test yourself | the shared drill, three kinds | as every AP® Precalculus drill | "Explore" |

## Design notes

- **One color per idea in both views:** r increasing blue, r decreasing orange, the same lighter where r < 0 (solid, a
  second tone, never dashed); r = 0 a violet ring on the θ axis (the pen at the pole); the r segment drawn in its color
  on the arm and on the graph, so a value of r becomes a distance along a ray.
- **Numbers:** θ prints exactly (multiples of π/24); r "= 2" when exact, "≈ 2.414" when rounded.
- **Cause lines:** "θ = π/4 → r ≈ 2.414 → r decreasing → moving toward the pole"; "θ = 5π/6 → r ≈ −0.732: opposite side
  → r decreasing → moving away from the pole"; "θ = 2π/3 → r = 0 → the pen is at the pole"; at a turning point "r turns
  here → farthest from the pole on this part". Tab 2: "r goes from 3 to 1 → over π/2 radians → average rate ≈ −1.273
  per radian".
- **Takeaway (end of Sweep):** same signs for r and its rate of change: moving away from the pole; opposite signs:
  toward it; r = 0: at the pole.

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Polar grid and r against θ side by side (stacked on a phone) | kept, as a drawing board and graph paper |
| θ slider, Play (cue key `apprecalc-polar-graphs-play`), drag on either view, arrow keys | the angle knob on the rim (same key), a scrub on the graph, Sweep θ |
| Point and signed r orange in both views | the r segment in its piece's color in both views |
| Bands where the distance increases or decreases | the trail and graph colored by r increasing / decreasing, lighter where r < 0; the cause line says away or toward |
| r < 0 dashed | a lighter solid tone, labelled (also in the drill's figure) |
| Interval secant and the arc | tab 2 |
| Curves and settings a, b, n, cos or sin, interval width | 8 preset curves; a, b, n, cos or sin as "Your own curve" in "?"; the interval set by its two knobs |
| Test yourself: 3 kinds, ids `polar-graphs:<context>:<step>`, `?seed=`, `#quiz` | kept; rates pool wider |

## Practice depth (counted by `scripts/test/apprecalc-tool-polar-graphs.test.mjs`, 6000 seeds)

| Kind | What varies | Problems | Answer sets |
| --- | --- | --- | --- |
| convert | r, θ (exact angles), sign of r, both directions | 180 | 120 |
| graph | curve family, a, b, n, cos or sin, the angle | 1672 | 344 |
| rates (80 curves, was 30; 68 before the 2026-12-23 review) | roses a 1 to 6, n 2 to 5; 38 limaçons; intervals inside one piece with exact r, never r = 0 at an end | 1880 (in 4000) | 168 (limaçons share differences) |

One misprint fixed on the way: a limaçon slip printed "3 − 1 sin θ".

## Decisions made for the owner

- A pen on an arm through the pivot (not the plan's sprinkler, which is the BC tool's picture).
- Colors by r increasing / decreasing with a lighter tone for r < 0; away or toward is said in the cause line.
- θ in steps of π/24 so every angle prints exactly; the sweep covers 0 to 2π for every curve (an odd rose retraces).
- θ₁ and θ₂ stay at least 38 px apart on the axis (their knobs never touch); θ₁'s tag above, θ₂'s below.
- Custom a, b, n in "?" as "Your own curve".
- The drill's figure draws r < 0 in a lighter solid tone instead of dashed.

## Checks

Sweep `scripts/tools-v2/pcalc-polar-graphs-sweep.mjs`: 88 states per width and theme (8 curves at 8 angles, two r = 0
angles, your own curve, 4 curves on 5 intervals; Sweep played to its takeaway), first visit, "?" and #quiz; at 390 and
1440, light and dark: 356 states, 5676 checks, 0 failures. Real mouse and touch drags of the angle knob move it.
`apprecalc-tool-polar-graphs` 6 tests pass (depth floors, clean forms, each Explore curve's pieces and zeros).

## Not done, and what I am not happy with

- On a phone the graph of r against θ is short (about 170 px) under the board.
- The arm is a plain bar; the pen is a small nib, not a drawn pen.
- Only the 390 and 1440 sweeps were run; no real phone, no screen reader pass.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/pcalc2-review-2026-12-23.md` (BLOCK on M1 here and M2 in Symbolic steps).

- **M1, cardioid option.** "A limaçon without an inner loop" was also true of a cardioid. The third limaçon option is
  now "A limaçon that never passes through the pole" (true only for |a| > |b|), in all three limaçon cases so the option
  set stays the same; its why, the right answer's why and the solution say the same. Validator updated. Node test
  "polar-graphs M1": every limaçon's four options judged by an independent reading of r (inner loop iff r < 0 somewhere,
  cardioid iff min |r| = 0 with r ≥ 0, never through the pole iff min |r| > 0): exactly one true, and it is the key.
- **S6, an interval ending where r = 0.** `rateIntervals` drops any interval with r = 0 at an end, so "r > 0 and r is
  increasing on the interval" holds on the closed interval. That cut the rates answer sets to 118, so 16 limaçons were
  added (80 curves, 168 answer sets in 4000 seeds). The same test checks, by a dense scan of each closed interval, that
  exactly one reason option is true.
- **Scan of every choice step** (convert quadrant, graph shape for roses, limaçons and circles, rates reason and
  distance): no other option is also true.
- Checks: `apprecalc-tool-polar-graphs` 7 tests pass; sweep at 390 and 1440, light and dark: 356 states, 5676
  checks, 0 failures (two passed on a second look).
