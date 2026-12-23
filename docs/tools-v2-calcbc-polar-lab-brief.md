# Tools v2: AP® Calculus BC Polar lab (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/polar-lab.html` (Premium, rollout row 111, group G, wave 18, marked
restyle). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calcbc-polar-lab.md`. Branch `claude/tools-v2-calcbc1` (with Parametric motion and Integration
methods). NOT merged: waiting for the independent review. Decisions made for the owner are also in
`docs/tools-v2-owner-log.md`.

First BC tools on the kit: `"kit2": true` on the three trainers in `calculus-bc/data/pages.json` (and the test
fixture's copy). The shared generator already writes the kit2 links for a BC page (`toolShell` in
`scripts/build-apcalc.mjs`); AB's build stays byte-identical (`build-apcalc --check` clean). BC uses AB's adapter
`ApCalcTools.studioKit2` as it is: no shared file changed (kit, adapter, `calc-plot.js`, no-repeat block untouched).

## The one idea per tab

1. **Sweep the area:** as θ turns, the curve sweeps thin slices ½r²dθ; adding them is the area.
2. **Between two curves:** ½∫(R² − r²)dθ between the angles where the curves meet.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, tab 1 Sweep (opens here) | tabs; purpose line, Curve picker (one list: curve and region, e.g. "Limaçon, whole trace"), "Show me how"; the lawn (sprinkler at the pole, stone ring with the arm's knob, polar grid, the curve faint with the traced part bold, the watered lawn), the r(θ) graph paper (beside on a wide screen, under on a phone); cause line; "Sweep" | knob (drag, keys, or press anywhere on the lawn): θ; press on the graph: θ; Sweep: θ from α to β, then the takeaway with the exact area; picker: 8 regions | tabs free; Start over in the menu |
| Explore, tab 2 Between | the lawn with the inner curve as a stone patio and only the strip between watered; R and r against θ on the graph | as tab 1; picker: 3 pairs | tabs |
| "?" sheet | the setup with numbers, the exact area, a "Now" table (r, dr/dθ, toward or away, x, y, dy/dx, area so far), how to read it, keys, "Show me how" | "Show me how": this tab's three step tour | close or Esc |
| Test yourself | unchanged frame: "What to practice" (three kinds), steps, the figure, the finished card | the frame's map | "Explore" |

## Design

- **Picture:** a lawn seen from above (grass with blades), a brass sprinkler at the pole, a stone ring at the edge with
  ticks every π/12 and 0, π/2, π, 3π/2 named. The arm points along θ (a thin ray to the knob); the jet reaches exactly
  |r| (on the opposite side when r < 0, labelled "r < 0: opposite side"). The watered lawn is darker; per direction
  the farthest reach is watered once and the second farthest twice, so a stretch traced twice (the limaçon's whole
  trace) shows darker grass, named "watered twice". Two paths rebuilt per frame (720 directions each), not hundreds of
  nodes.
- **Graph:** r against θ over the region's own interval, tinted green where the point moves away from the pole (r and
  dr/dθ share a sign), gray where toward, revealed up to θ; tab 2 draws R and r.
- **Main control:** the knob on the ring (`K.handle`), stops on multiples of π/48 so θ always prints exactly; arrows
  π/24, Shift π/6, Home and End the limits. The graph scrubs the same θ (`K.scrub`, no second knob).
- **Cause line (worked from the printed numbers):** "θ = 19π/24 → r = 0.41 → slice ½r² dθ = 0.08 dθ → area so far
  9.41"; tab 2 "R = 2.94, r = 1.98 → ½(R² − r²) dθ = 2.36 dθ → area so far 1.09".
- **Takeaway (after Sweep):** "Area = ½∫ r² dθ from 0 to 2π = 6π ≈ 18.85: θ traces this region once." (exact for
  every region: 6π, π − 3√3/2, 3π, 3π/4, 9π/4, π/2, 2π, π³/3; pairs π, 8 + π, 4π/3 + 2√3; checked in the test).
- **Animates:** key jumps glide; Sweep turns the arm (6 s); a new curve or tab cross fades; reduced motion lands at once.

## What moved (nothing dropped silently)

| Old | Now |
|---|---|
| Curve chips and region switch (two rows) | one Curve picker listing curve and region together (8 entries tab 1, 3 tab 2) |
| Play | "Sweep" |
| Drag around the curve; drag on the r(θ) graph; θ slider | the arm's knob on the ring; a press on the lawn; the graph scrubs; the slider goes |
| Thin sectors, twice traced darker; current slice highlighted | the watered lawn (twice darker); the slice is the jet and its number in the cause line |
| r < 0 on the opposite ray | kept, with its label |
| Graph tinted (away) and hatched (toward) | two solid tints, named on the graph |
| Setup box on the picture, legend | the cause line, "?" and the graph's title |
| Remembered pick `apcalcbc_polar-lab_pick` | kept (same key and shape) |
| Test yourself, records `polar-lab:<context>:<step>`, `?seed=`, `#quiz` | unchanged code; deeper generators (below) |

## On screen in Explore (opening, 1440)

Outside the picture: 2 tabs, purpose line (9 words), Curve picker, "Show me how", cause line (4 pills), Sweep.
On the picture: lawn, ring, grid, 4 angle names, ring radii, curve, jet, knob, watered lawn; the graph with its title.

## Depth (Test yourself, 2,000 seeds; floors in `scripts/test/apcalcbc-tool-polar-lab.test.mjs`)

| Kind | Distinct problems (text and steps) before → now | Distinct final answers now | Floors |
|---|---|---|---|
| Coordinates, rates, slopes | 260 → 584 | 216 | 500 / 180 |
| Area inside a curve | 30 → 108 → 106 (2026-12-23: c = 3 stops at 5π/6) | 70 | 95 / 62 |
| Area between two curves | 10 → 79 → 227 (review fixes 2026-12-23) | 109 (7 meeting angles) | 200 / 100 |

How: wider coefficients in every family; a circle through the pole (coords); a spiral r = kθ family with exact areas
k²β³/6 (area); k up to 4 in the four old pairs, a limaçon a ± b cos θ or a ± b sin θ against r = a (four orientations,
area 2ab + πb²/4) and a cardioid against r = a/2 or 3a/2 (between). Every area between is printed exactly (a
rational combination of 1, π and √3) and checked numerically with R ≥ r ≥ 0 across the interval. Solutions say
"≈" for a rounded value and "=" only for an exact one. Old `?seed=` links open a problem of the same kind; for these
kinds it may be a different problem.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The picture is a lawn sprinkler (plan); the region picker is folded into the curve picker (one list) instead of a
  second picker on the picture: the lawn's corners are too small for it on a phone.
- θ stops on multiples of π/48 (printed exactly); r and the slice to two places, the slice worked from the printed r.
- In dark mode watered grass is a lighter green (darker on dark grass did not read); the takeaway says "the grass
  watered twice counts twice" rather than "darker".
- Test yourself pools widened (table above).

## Checks (2026-12-22)

See `docs/tools-v2-calcbc-parametric-motion-brief.md` "Checks" (one run for the three tools).

## Weak spots

- The opening angle (0.4 of the region) leaves the knob on the left half for most curves; the cue sits beside it.
- The lawn keeps the pole at its centre, so a cardioid uses the right half of the lawn more than the left.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/calcbc1-review-2026-12-23.md` (no must fix here; every should fix done).

- Between, the "(R − r)²" setup distractor now wraps an inner curve that is a sum: "(6 cos θ − (2 + 2 cos θ))²".
- Between, the "(R − r)²" area slip fires: the number is `sqA`, the TeX helper keeps `sq` (they shared a name, so
  `M.cell` dropped the slip as not finite). The test checks the slip is named in every problem where it differs.
- Between, deeper: k up to 6 in the circle and cardioid pairs; the circle 2k sin θ against r = k (π/6) or r = k√2
  (π/4, area k²) and 2k cos θ against r = k√3 (π/6, area k²(√3/2 − π/6)), so the two circle families no longer
  share areas; the limaçon against r = a with a up to 7; and a new family, the limaçon a + b cos θ or a + b sin θ
  (b ≤ a, so R ≥ 0) against r = a ± b/2, meeting at π/3, π/6, 2π/3 or 7π/6, with area √3(8ab + b²)/8 + π(b² − 4ab)/12
  (up) or √3(8ab − b²)/8 + π(b² + 4ab)/6 (down). The old cardioid against a/2 and 3a/2 is the case b = a, now with odd
  a too (r prints as a fraction, 7/2). Over 2,000 seeds: 227 problems, 109 distinct areas, 7 meeting angles, the most
  common area 4% of draws (was 10%). Every area stays exact and matches quadrature; nothing outside [α, β] is inside R
  and outside r (tested over the full turn). The exact form leads with a positive term (√3/2 − π/6).
- Area, the calculator family: θ + 3 cos θ stops at 5π/6 (r < 0 on about (2.67, 2.94)), so r ≥ 0 on every interval
  (tested).
- Explore: each angle name ("0", "π/2", "π", "3π/2") has candidates out by the ticks or beside its axis and keeps
  off the drawn curves (`curveFree`); in a browser check of every item at 390 and 1440 none sits on a curve. A name
  hides only under the knob.

Checks: `node --test scripts/test/apcalc*.test.mjs`, `check-apcalcbc-content --tools`, AB and Macro builds `--check`
byte-identical, BC build, check-site, check-weight, check-legibility (3 pages, 0 problems), the sweep at 390 and 1440
light and dark (134 states each, 0 problems).
