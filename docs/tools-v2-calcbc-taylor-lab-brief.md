# Tools v2: AP® Calculus BC Taylor lab (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/taylor-lab.html` (Premium, rollout row 113, group G, wave 18, marked
rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calcbc-taylor-lab.md`. Branch `claude/tools-v2-calcbc2`. NOT merged: waiting for the independent
review. On AB's adapter; no shared file changed.

## The one idea per tab

1. **More terms:** each added term lets the polynomial bend once more and match f farther from the center (inside the
   interval of convergence).
2. **How far off:** at x the error is never more than the bound (Lagrange, or the alternating series bound), and the
   curve stays inside the band the bound draws.
3. **Build a series:** a new series comes from a known one by one move on every term (substitute, multiply by x,
   differentiate, integrate).

## Navigation map

| Screen | What is on it | Each control | Way back |
|---|---|---|---|
| Explore, tab 1 More terms (opens here) | 3 tabs; purpose line, Function picker (eˣ, sin x, cos x, ln(1 + x), 1/(1 − x), arctan x), "Show me how"; graph paper with f as a steel rail and P_n as a flexible ruler clamped at the center; the stretch within 0.01 glowing between two brackets; the degree knob in a groove under the graph; cause line; "Add terms" | degree knob (0 to 12); the clamp (quiet knob, slides along f, 0.1 steps); Add terms: n from 0 to 12, then the takeaway | tabs free; Start over |
| Explore, tab 2 How far off | the same graph; the band ±bound around P_n from c to x, named "Lagrange bound" or "alternating series bound"; at x the error as a red gap and the bound as a bracket; a gauge with both on one log scale (wide screens) | the x knob on the graph's foot (0.05 steps); the degree knob (quiet); the clamp | tabs |
| Explore, tab 3 Build a series | a board with the known series as term tiles; the move as a button on the picture; after it, the new row, each tile flown from the term it came from; below, the new function with its terms up to x¹⁰ | the move button ("Put −x² for x", "Integrate from 0" ...), then "Start again from eˣ"; the Build picker (9 recipes) | tabs |
| "?" | f, c, P_n written out term by term, the coefficient table, the error and which bound and why; the recipe's rows; how to read it; keys | "Show me how" | close or Esc |
| Test yourself | unchanged frame (six contexts) | | "Explore" |

## Design and numbers

- **More terms.** The fitted stretch is worked out from the polynomial drawn: walking out from the center in steps of
  1/1,200 of the view while |f − P_n| < 0.01 (the sweep checks the stretch really is within 0.01 and the brackets sit at
  its ends). Cause line: "n = 3 → P₃ stays within 0.01 of f → from −0.72 to 0.67" (or "past the right edge"). When a
  term is added the ruler bends from P_(n−1) to P_n (0.28 s); the brackets and the words wait for the new shape.
  ln(1 + x) and 1/(1 − x) show that past the radius more terms fit worse; the takeaway names it.
- **How far off.** The band at each t between c and x is the bound at t: Lagrange with M the largest |f^(n+1)| on [c, t]
  (the model's `maxAbsDeriv`, exact for the periodic functions, sampled for arctan), or the alternating series bound
  where the series at t alternates with shrinking terms, so it is a real bound everywhere it is drawn. Numbers to three
  significant figures (m × 10⁻ᵏ below 0.001): "x = 1.00 → error 0.0516 → ≤ Lagrange bound 0.113"; the error never
  exceeds the bound (checked at every state of the sweep, and the printed values too).
- **Build a series.** Exact fractions: substitute kx^m, multiply by x^m, differentiate, integrate from 0 move every
  coefficient; tiles show the first five nonzero terms ("x³/6", "−x⁵/5"). The recipes: e^(−x²), x eˣ, e^(2x) from eˣ;
  x sin x and cos x from sin x; cos(x²) from cos x; ln(1 + x) and arctan x from 1/(1 − x) in two moves; 1/(1 − x)².
- **Animates:** the ruler bends; the clamp and x glide; tiles fly to their new places; reduced motion lands at once.

## What moved

| Old | Now |
|---|---|
| f crimson, P_n blue on a plot | the rail and the ruler |
| Center dragged along f | the clamp, a quiet knob along f (both graph tabs) |
| Degree slider in the dock | the degree knob on the picture |
| Error marker x on the axis, the gap at x | tab 2's main control, the gap in red |
| Band toggle | gone: the band is tab 2's picture |
| Function chips | the Function picker |
| Why: P_n term by term and the bound; Details: coefficient table | "?" |
| Test yourself, records `taylor-lab:<context>:<step>`, `?seed=`, `#quiz` | unchanged code (the alternating figure reads the new families); deeper generators |

New remembered pick: `apcalcbc_taylor-lab_pick` ({f, r}).

## Depth (2,000 seeds; floors in `scripts/test/apcalcbc-tool-taylor-lab.test.mjs`)

| Context | Distinct problems before → now | Distinct final answers now | Floors |
|---|---|---|---|
| table (coefficients) | 1,997 | 958 | 1,900 / 900 |
| known (Maclaurin) | 30 → 271 | 134 | 250 / 120 |
| built (Maclaurin) | 9 → 169 | 76 | 150 / 68 |
| lagrange | 327 → 571 | 172 | 520 / 155 |
| altseries | 32 → 391 | 22 (the answer is a number of terms) | 360 / 20 |
| alttaylor | 25 → 135 | 76 | 125 / 68 |

How: known series with a constant and k (eᵏˣ with k = ±1/2 to ±3, A sin kx, A cos kx, cos kx², sin kx², e^(kx²), A/(1 − kx),
A/(1 + kx²)); built ones as a base and one move (ln(1 + kx), arctan kx, k/(1 − kx)², xᵃe^(kx), xᵃ sin kx, xᵃ cos kx,
xᵃ/(1 − kx), e^(kx²), cos kx², 1/(1 + kx²)), and every "how" option carries the function its move makes, so the validator
checks numerically that only the key gives f; the alternating bound on five families (±1/nᵖ, 1/n!, 1/(2n)!, 1/(2n + 1)!,
1/(n kⁿ), 1/(an + b), 1/(n² + c)) with tolerances fitted to their speed; Taylor at a point for sin, cos, e^(−x),
arctan x and ln(1 + x), x from 0.1 to 1; wider Lagrange points. TeX: no "x − −2", no x^{1} or k^{1}, negative k in
parentheses; the four choice steps whose key was always the longest or shortest were reworded.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- Three tabs: the plan's two plus "Build a series" (the owner's bar). Recipes are fixed (nine), each a move the course
  uses, rather than free composition of moves.
- The tolerance of the fitted stretch is 0.01, as in the plan, at every function and scale.
- The gauge (error and bound on one log scale) shows on wide screens only; a phone keeps the gap and the bracket on the
  graph and the numbers in the cause line.
- Test yourself pools widened; old `?seed=` links of the deepened contexts open other problems of the same kind.

## Checks

See `docs/tools-v2-calcbc-euler-logistic-brief.md` "Checks".

## Weak spots

- At small n the band in tab 2 can be thinner than a pixel; the gauge and the numbers carry it.
- The rail and ruler are styled strokes on graph paper, not a drawn workshop.
