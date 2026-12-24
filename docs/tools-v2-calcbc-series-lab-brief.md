# Tools v2: AP® Calculus BC Series lab (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/series-lab.html` (free, rollout row 112, group G, wave 18, marked
rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calcbc-series-lab.md`. Branch `claude/tools-v2-calcbc2` (with Taylor lab and Euler and logistic).
NOT merged: waiting for the independent review. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

On AB's adapter `ApCalcTools.studioKit2` as BC's lean round 1 left it: `"kit2": true` on the tool in
`calculus-bc/data/pages.json` and the fixture's copy; no shared file changed (kit, studio, adapter, `calc-plot.js`,
no-repeat block untouched). AB's build stays byte-identical.

## The one idea per tab

1. **Partial sums:** add terms one at a time; the series converges exactly when the partial sums settle on a number.
2. **Which test:** each convergence test reads the terms a different way; one settles the series, others say nothing
   or do not apply.
3. **Power series:** inside the interval of convergence the partial sums close in on the function, outside they fly
   apart, and each endpoint is a series of its own.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, tab 1 Partial sums (opens here) | 3 tabs; purpose line, Series picker (11), "Show me how"; a board of columns, one per partial sum, the newest term as the colored top (green up, orange down); the sum's line "S = 1"; for an alternating series the bracket ±a(N+1) at S_N and the thin line Σ\|aₙ\|; the terms knob in a groove under the board (1 to 40, then 10², ..., 10⁶); cause line; "Add terms" | knob (drag, keys): N; Add terms: N runs up to 10⁶ terms, then the takeaway | tabs free; Start over in the menu |
| Explore, tab 2 Which test | the terms as bars; eight chips on the picture (nth term, Geometric, p-series, Integral, Comparison, Limit comparison, Ratio, Alternating), each marked ✓ settles it, ? no conclusion, × does not apply; the chosen test's evidence on the bars (the limit line, f(x) over the bars with its area, bₙ's tops, the ratios as arcs, the envelope \|aₙ\|) | a chip: that test; the picker: the series | tabs |
| Explore, tab 3 Power series | graph paper: f(x) and S₂, S₄, S₈, S₁₆; at x the dots S₁ to S₁₆; under it a number line whose bar is the interval, the ends filled (included) or open (left out) and named | the x knob on the line (stops on the center and both ends); the picker: 7 power series | tabs |
| "?" sheet | the series' facts; the eight checks with each reason; n, aₙ, Sₙ; the power series' ratio and endpoint reasons; how to read it; keys; "Show me how" | "Show me how": this tab's tour | close or Esc |
| Test yourself | unchanged frame: "What to practice" (ten contexts), steps, the figure, the finished card | the frame's map | "Explore" |

## Design and numbers

- **Partial sums.** Columns sit on a board; each is the partial sum S_n drawn from 0, its top band the term just added.
  The knob's index is 1 to 40 one term at a time, then 10², 10³, 10⁴, 10⁵, 10⁶ (a break mark in the groove), so the
  harmonic series climbs the same 2.30 for every ten times as many terms and Σ 1/(n ln n) is still under 4 at 10⁶. Sums
  out to 10⁶ terms by compensated addition, once per series. The y range follows the columns drawn and glides when it
  grows. Cause line: "S₁₀ = 0.999 → settling at S = 1"; alternating: "S₁₂ = 0.653 → |S − S₁₂| ≤ 0.0769 →
  Σ\|aₙ\| = 3.10 climbs → conditionally"; past 40: "+2.30 for ×10 terms → no limit → diverges". Every number is read
  from the arrays the columns are drawn from; the bound is \|a(N+1)\| to three significant figures and the sum sits
  inside it (checked in the sweep). A partial sum is never printed as the sum before it is reached (the round 1 review's
  lesson): within 0.001 of S it reads "S₂₀ = 1 − 9.54 × 10⁻⁷", and once the computed gap is below 10⁻¹², "within 10⁻¹² of 1".
- **Which test.** Fifteen bars from the first n. The chain is short ("Ratio test → L = 1/2 < 1 → converges"); the full
  reason (TeX) for all eight is in "?". Two boards were added to every series (geometric and p-series, owner's list),
  and two series (1/√n, a slow p-series; (−1)ⁿ⁺¹/n², absolutely convergent beside the alternating harmonic series).
- **Power series.** x stops on 0.05 and snaps to the center and both endpoints; the ratio limit is worked from the
  printed x ("x = 4 → ratio limit |x − 3|/2 = 0.50 → < 1 → converges"); at an endpoint "ratio limit = 1: test the
  endpoint alone → converges: included".
- **Animates:** new columns grow from the last partial sum; the scale glides; Add terms runs at 5 steps a second; tabs
  and series cross fade; reduced motion lands at once.

## What moved (nothing dropped silently)

| Old | Now |
|---|---|
| Views Number series / Power series (dock switch) | tabs 1 and 3; tab 2 is new (the board of tests, drawn) |
| Gallery chips | the Series picker (9 old series + 1/√n and (−1)ⁿ⁺¹/n²) |
| Terms slider, "×10 terms" button, log chart with ln N + γ guide | the knob on the picture with the same index (×10 steps past 40); the guide curve is dropped: the cause line names the climb per ×10 terms, and "?" says ln N + γ |
| Dots (partial sums) and bars (terms) | columns whose tops are the terms (tab 1); the terms as bars (tab 2) |
| The sum dashed | a solid line named "S = …" |
| Alternating bound bracket | kept, solid, with its value |
| Why: the board of six tests | tab 2 (eight, drawn) and "?" (reasons) |
| Details: table n, aₙ, Sₙ | "?" |
| Power series: number line, draggable x, ratio limit, S_N(x) against f | tab 3 |
| Test yourself, records `series-lab:<context>:<step>`, `?seed=`, `#quiz` | unchanged code; deeper generators (below) |

New remembered pick: `apcalcbc_series-lab_pick` ({g, p, t}).

## Depth (Test yourself, 2,000 seeds; floors in `scripts/test/apcalcbc-tool-series-lab.test.mjs`)

| Context | Distinct problems before → now | Distinct final answers now | Floors |
|---|---|---|---|
| partial | 311 → 885 → 825 (review fixes: now two of six draws diverge) | 46 | 800 / 40 |
| geometric | 747 | 383 | 700 / 350 |
| nth term | 538 → 659 | 57 | 600 / 50 |
| integral | 4 → 242 | 109 | 220 / 95 |
| comparison | 613 | 20 (direct comparison has no typed step) | 550 / 18 |
| alternating | 26 → 520 problems (96 distinct series; the old "436" counted each S_m as its own problem, from 84 series) | 253 | 400 / 230 |
| ratio | 37 → 166 (review fixes: weighted shapes, cⁿ(n!)²/(2n)!) | 50 | 150 / 45 |
| mixed | 551 → 875 | 267 | 780 / 240 |
| absolute | 66 → 263 | 1 (three choice steps: the class is the answer) | 240 / 1 |
| interval | 650 | 441 | 600 / 400 |

How: integral, five shapes that each need a substitution or parts (k/(n (ln n)^q) with q = 1/2, 1, 3/2, 2, 3 from 2 or 3;
kn/(n² + c) from ⌈√c⌉; k/(n² + c²) as an arctangent; k ln n/n² by parts; k ln n/n), every condition worded for its shape;
alternating, six shapes of \|aₙ\| (k/nᵖ, k/ln n, n/(n² + k), 1/(an + b), 1/(√n + c), ln n/n from 3) and a new typed step,
the error bound after S_m (|a(m+1)|); ratio, seven shapes (k·cⁿ/n!, nᵏ/cⁿ, (n!)²/(2n)!, n!/nⁿ, cⁿ/(n²dⁿ) both ways,
(2n)!/((n!)²cⁿ), aⁿn!/nⁿ); nth term, wider coefficients and (1 + k/n)ⁿ → eᵏ; absolute, constants on p-series (p = 1/3 to 3),
j/kⁿ, cⁿ/n!, 1/(an + b), n/(n + k); partial, wider coefficients. The validator
(`scripts/lib/apcalcbc-tool-checks/series-lab.mjs`) recomputes every new shape its own way (its own terms, the integral by
Simpson to 2,000 plus the tail, which tests settle it). The test also scans every string for TeX slips and checks no
choice is given away by place or length (four distractor sets were reworded to that end).

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- Three tabs, not two: the plan's two (partial sums, power series) plus "Which test", because the owner's bar names every
  convergence test in Explore; the old board of six moves from "Why" onto the picture as eight drawn checks.
- The plan's walker on a road became a staircase of columns (the owner's "bar staircase"): the walker's steps and
  footprints are the same partial sums, but columns show both the total and the term added.
- The ln N + γ guide curve of the old log chart is not drawn; the climb per ×10 terms is in the cause line and the
  formula in "?".
- The table of partial sums keeps four decimals; the cause line three.
- Test yourself pools widened (table above); old `?seed=` links of the deepened contexts open other problems of the
  same kind.

## Checks (2026-12-23)

See `docs/tools-v2-calcbc-euler-logistic-brief.md` "Checks" (one run for the three tools).

## Weak spots

- Tab 2 is a chart, not an everyday scene: the terms as bars with each test's evidence drawn on them.
- With few terms the right of the board is empty until the columns arrive (that is where they go).

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/calcbc2-review-2026-12-23.md` (BLOCK, three must fixes, all in Taylor lab). Series lab had
only should fixes; all done:

- **Fair choices per context.** The test now pools the place and length counts per context (`ctx.id`), by visible length
  (entities decoded), and fails if the key is the only longest or the only shortest option more than 40% of the time.
  Every context passes. To get there: the six test names carry what each test looks at and are all 37 visible characters
  ("The ratio test: the limit of |aₙ₊₁/aₙ|", "The alternating series test: + then −", ...), so the keyed test is never
  longest or shortest; the six endpoint verdicts are all 44 characters; the classification options carry their meaning
  ("Absolutely convergent: Σ|aₙ| converges", "Converges conditionally: but not Σ|aₙ|", "Diverges: Σaₙ itself does not
  converge"); the limit comparison, alternating, ratio, geometric and absolute conclusions were reworded to even lengths.
- **Keys that move.** Partial sums: two of six draws are now Sₙ = k ln(n + j) or k√(n + j), which grow without bound
  although aₙ → 0; the sum step becomes "find lim aₙ" (0) and "So the series" keys "diverges, because Sₙ grows without
  bound". The exact a₃ prints as a fraction (7/475, not "= 0.015"). Keys still fixed by the context itself (the nth term
  context always keys the nth term test; every alternating-context series converges conditionally) are left as they are.
- **Depth evened.** Ratio: shapes weighted (n!/nⁿ, the only one-series shape, 1 in 15), and (n!)²/(2n)! became
  cⁿ(n!)²/(2n)! with c = 1, 2, 3, 5, 6, 7 (L = c/4): top series 15.1% → 6.8%, top four 43% → 17.3%. Alternating: n/(n² + k)
  for k = 1 to 9 (from n = ⌈√k⌉ when k > 2, so it decreases from the first n), k ln n/n with k = 1 to 4, k/ln n with
  k = 1 to 6: 84 → 96 distinct series, top 16.7% → 5.2%.
- **Wording and TeX.** The integral distractor writes its antiderivative in x ("[10√(ln x)]₃ᵇ"); f′(x) for kx/(x² + c)
  drops the parentheses when k = 1; the interval TeX `(-1)^n\,n\,(x + 1)^n`; the alternating error step names the sum by
  its range (Σ from n = 2 to 5) instead of "S₅", so S_N is always "the first N terms" (as the geometric and Taylor items use
  it); "the harmonic series" (not "a multiple of") when k = 1. Power tab cause line: "ratio limit = 0 for every x" (eˣ)
  and "ratio limit = ∞ for x ≠ 0" (n!xⁿ) instead of "0 = 0.00" and "∞ = ∞".
- **series-direct-self** (tv2-bc2): 1/2ⁿ, 1/n² and 1/n compared with themselves are now "does not apply" for direct and
  limit comparison, with the reason (the comparison only repeats the benchmark fact; use that fact). The chain reads
  "bₙ = aₙ is the benchmark itself → does not apply". Limit comparison was changed too, for the same circularity.
  1/√n against 1/n stays ✓.
- Checks: `node --test scripts/test/apcalc*.test.mjs` 264 pass; `check-apcalcbc-content --tools` 0 failing;
  `build-apcalc --check` and `build-apmacro --check` byte-identical; `check-site`, `check-weight` OK; `check-legibility` on
  the three pages 0 problems; sweep 390 and 1440, light and dark: 428 states, 0 problems each.
