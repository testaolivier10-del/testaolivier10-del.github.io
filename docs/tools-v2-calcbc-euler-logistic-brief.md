# Tools v2: AP® Calculus BC Euler and logistic (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/euler-logistic.html` (Premium, rollout row 125, group G, wave 18,
marked restyle). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process);
plan: `docs/tools-v2-plans/calcbc-euler-logistic.md`. Branch `claude/tools-v2-calcbc2`. NOT merged: waiting for the
independent review. On AB's adapter; no shared file changed (AB Slope fields' river is not called: its drawing lives in
that tool's own page script, so this tool draws its own current streaks in the same spirit; logged).

## The one idea per tab

1. **Euler's method:** follow the slope where you are for one step, then look again; the legs fall below a concave up
   solution (an underestimate) or rise above a concave down one, and smaller steps land closer.
2. **Logistic growth:** growth is fastest at half the carrying capacity, and the population levels off at it.

## Navigation map

| Screen | What is on it | Each control | Way back |
|---|---|---|---|
| Explore, tab 1 Euler's method (opens here) | 2 tabs; purpose line, Equation picker (5), "Show me how"; a river (slope field as current streaks), the true solution through the start (green), the Euler legs (orange) with the first leg's run and rise, the end gap bracket; the steps knob in a groove under the river; the table (step, x, y, dy/dx, Δy) beside the river (under it on a phone and tablet); cause line; "Take the steps" | steps knob (1, 2, 4, 8, 16); the start (quiet knob, a press snaps to the grid); Take the steps: the legs drawn one at a time, the rows appearing with them, then the takeaway | tabs free; Start over |
| Explore, tab 2 Logistic growth | a pond with fish (one per L/40) and reeds; P(t) on graph paper with L and L/2; dP/dt against P as an arch, the line at L/2, a dot at the current P | the time knob on P(t)'s foot (0.1 steps); the Pond picker (5 cases: start small, near half, above L, slower k, smaller pond); Take the steps runs t | tabs |
| "?" | the whole table; the end value, the true value and the gap for every number of steps; over or under and the second derivative; the logistic facts (L, L/2, kL/4, concavity); keys | "Show me how" | close or Esc |
| Test yourself | unchanged frame (four kinds) | | "Explore" |

## Design and numbers

- **The table is the drawing.** Each step rounds dy/dx, Δy = (dy/dx)Δx and the new y to four decimal places and starts
  the next step from the rounded values, so every printed y is the printed y before it plus the printed Δy, and the legs
  are drawn from those numbers (the sweep checks both, and that the last leg ends at the last row). Up to 4 steps the
  table shows every row; 8 or 16: the first three, a gap, the last. A row appears when its leg is drawn.
- **Cause line:** "4 steps, Δx = 0.375 → y(1.5) ≈ 4.6489 → 1.814 below true 6.463 → concave up → under". The
  true value is the exact solution (each gallery equation has one) to three places; the gap is worked from the two printed
  values. "concave up → under" (or down → over) only when d²y/dx² keeps one sign at every Euler point and along the true
  solution; otherwise "under, concavity changes" (or over) from the numbers.
- **Logistic:** P prints to the nearest whole number, dP/dt = kP(1 − P/L) from the printed P to one place, and the fish
  count is round(P/(L/40)) of the printed P. The words follow P: below L/2 "growth speeding up", within 1% of L/2 "fastest
  growth", above it "slowing toward L", within 1% of L "growth → 0", above L "falling toward L".
- **Animates:** when the steps change the new legs fade in over the old (0.35 s); Take the steps draws the legs at about
  three a second; t glides; fish appear as P grows; reduced motion lands at once.

## What moved

| Old | Now |
|---|---|
| Scenes Euler / Logistic | the two tabs |
| Slope field, draggable start (cue) | the river's current, the start as a quiet knob |
| Steps 1, 2, 4, 8, 16 in the dock | the steps knob on the picture |
| True solution dashed | solid green, named "true solution" |
| Euler polygon with each step's run and rise | kept; run and rise named on the first leg only (16 legs on a phone) |
| Equation chips | the Equation picker |
| Why: over or under; Details: the Euler table and the error for each n | over or under in the cause line; the table on the picture; every n's error in "?" |
| Logistic: P(t) beside the rate parabola, one moving point (drag or Play), L and L/2 | kept, with the pond; the time knob; Take the steps |
| Logistic dock: L, k, P(0) | five preset ponds in the picker; k in "?" |
| Test yourself, records `euler-logistic:<context>:<step>`, `?seed=`, `#quiz` | unchanged code; wider generators |

New remembered pick: `apcalcbc_euler-logistic_pick` ({d, l}).

## Depth (2,000 seeds; floors in `scripts/test/apcalcbc-tool-euler-logistic.test.mjs`)

| Context | Distinct problems before → now | Distinct final answers now | Floors |
|---|---|---|---|
| euler | 1,215 | 416 | 1,100 / 380 |
| model | 50 → 711 | 540 | 650 / 490 |
| overunder | 959 → 1,522 | 95 | 1,400 / 85 |
| logistic | 833 → 1,461 | 36 (the largest rate kL/4) | 1,300 / 32 |

How: the cooling, drip and fish models get wider constants and starts, a savings model (dB/dt = kB + c) is added, and a
model run is 2 or 3 steps; over or under gets wider coefficients, starts and step sizes; the logistic stories get wider L
and k (in `calculus-bc/data/tools/euler-logistic.json`) and starting fractions. The validator was already generic (it
reparses the equation), so it checks the new problems unchanged.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The table sits on the picture (the owner's "table matching the drawing"), rounded to four places with each step from
  the rounded values.
- Over or under is claimed from concavity only when the second derivative keeps one sign over the steps taken and the
  true solution.
- Logistic: five preset ponds in place of the L and P(0) knobs; k in "?".
- AB Slope fields' river is not reused (its drawing is inside that tool's page script, and calling it would change a
  shared file); this tool draws its own streaks.

## Checks (2026-12-23, the three tools of the round)

- `node --test scripts/test/apcalc*.test.mjs`: 260 tests, 0 failing. The three tool tests now also hold the depth
  floors, a TeX scan of every string a student reads (600 seeds a context) and the fair-choice rule (no two options read
  the same; the key not the longest or the shortest more than half the time, and in at least two places).
- `check-apcalcbc-content --tools`: 0 failing. `build-apcalc --check` and `build-apmacro --check`: byte-identical.
  `build-apcalcbc`: built. `check-site`: no broken references. `check-weight`: all budgets in range. `check-tool-use`
  (a local copy of the list with the three pages): one of each event per visit, frame v2, nothing under automation.
  `check-legibility` on the three pages: 3 files, 6 renders, 0 problems.
- Sweep `scripts/tools-v2/calcbc-lean2-sweep.mjs` at 390 and 1440, light and dark (and `--frames`: every frame of each run
  checked, the run stops when Test yourself opens): series lab 214 states, Taylor lab 141, Euler and logistic 51 per run,
  0 problems in the final runs. It caught, and the build fixed: a 1/n! partial-sum loop that never ended, the alternating
  bracket leaving the board, partial sums printed as the sum before reaching it, a label inside the table, three-row
  cause lines on phones, a knob past the edge at t = T, the label and the pill showing different terms during a run.
- JS time per redraw (60 programmatic moves, 1440): 4 to 7 ms median, 7 to 16 ms p95, under Polar lab's 8 / 27 on the
  same machine; throttled frame timings on this shared machine (load about 3 on 2 cores) were too noisy to report.

## Weak spots

- The river is a slope field on a blue board, not a drawn river with banks.
- At 16 steps the legs are short; the table shows only the first three rows and the last.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/calcbc2-review-2026-12-23.md`. Should fixes, all done:
- 16 steps print Δx = 0.09375 (and x to five places) in the cause line, the run label and the table, so every Δy in the
  table reproduces from the printed dy/dx and Δx; the sweep now checks the printed Δx is the one worked with.
- Euler solution with x = 0 in dy/dx = −xy + c prints "−(0) · (−2) + 2", not "−0 · (−2) + 2".
- Logistic: "each fish drawn = 25"; "fastest at P = 500" sits under the arch of dP/dt or just under the zero line when the
  curve would run through it (at 390 it did), else above as before.
- Fair choices pooled per context, 40%: both contexts pass. Sweep 102 states, 0 problems in each theme.
