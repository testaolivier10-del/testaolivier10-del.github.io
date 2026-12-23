# Independent review: AP® Calculus BC lean round 2 (Series lab, Taylor lab, Euler and logistic), 2026-12-23

Branch `claude/tools-v2-calcbc2` at 90e41fddb. Briefs: `docs/tools-v2-calcbc-{series-lab,taylor-lab,euler-logistic}-brief.md`.
Lean review: content accuracy (own code, mpmath, sympy, scipy), Explore numbers against the drawing, the new user test,
depth, browser at 390 and 1440, light and dark. No code changed.

## Verdict: BLOCK (three small must fixes)

### Must fix

1. **Taylor lab, Test yourself crashes on arctan alternating problems.** `calculus-bc/assets/tools/taylor-lab.js` line 538:
   `fOf` has exp, sin, cos, ln, expneg but not `atan`. This round added arctan to the alternating Taylor generator
   (`math/taylor-lab.js` line 339), so the figure code calls `ff(xx)` with `ff` undefined: `pageerror ff is not a function`.
   In 10 cold visits at 1440, one press on "Test yourself" did nothing (the mode never opened, no problem shown); any
   "Alternating series bound" item on arctan (about 1 in 5 of the Taylor-at-a-point items) breaks the same way.
   Fix: add `atan: Math.atan` to `fOf`. Code only, no content.
2. **Taylor lab, Lagrange context: "Not guaranteed" keyed when the approximation is guaranteed.** For cos with even n
   and sin with odd n the next Taylor term is 0, so P_n = P_(n+1) and a sharper bound (f^(n+2), or the alternating
   bound) proves the approximation is within ε. 25 of the 210 distinct named-function Lagrange problems key "Not
   guaranteed" while the true error is below ε (mpmath). Example seed 1: cos x, P₂(0.5), ε = 0.01. Shown key:
   "Not guaranteed: the bound 0.0208 is more than 0.01". Right: it is guaranteed (true error 0.00258; |x|⁴/4! = 0.0026
   bounds it because P₂ = P₃). Others: seed 70 (sin, P₃(0.3), ε = 10⁻⁴, error 2.0 × 10⁻⁵), 73 (sin, P₅(1.5), ε = 0.01),
   141 (cos, P₂(0.2), ε = 0.001). The "which" step has a second defensible answer on the same items ("f^(4), two orders
   above the degree" also bounds the error of P₂ for cos). Pre-existing on main, but the pool was widened this round.
   Fix: do not draw sin with odd n or cos with even n in the Lagrange context (or draw only ε where the true error also
   exceeds ε). Touches content.
3. **Taylor lab, coefficient cells accept 0 for a small nonzero coefficient.** Known and built "coefficient of xᵏ"
   cells grade with an absolute tolerance of 0.0011, so a typed 0 is marked right whenever |coefficient| < 0.0011.
   Seed 9 (known): sin(x/2), coefficient of x⁵. Shown right: 0 (also 0.001). Right: 1/3840 ≈ 0.00026. Seed 487 (built):
   −1/5040 accepts 0. 33 of 2,000 known and 9 of 2,000 built problems. Fix: a relative tolerance for these cells
   (abs only when the key is 0). Touches grading numbers.

Recheck needed only for 2 and 3 (content and numbers); 1 is code only.

### Should fix (no recheck)

- **Fair choices are measured per kind, not per context**, so per-context giveaways pass the test
  (`scripts/test/apcalcbc-tool-*.test.mjs` group by `ctx.kind + ':' + key`; all eight series contexts of kind `test`
  are pooled). Visual length, 1,000 seeds: alternating `test` key longest 100% ("The alternating series test"),
  alternating `concl` longest 100% (44 vs 25 characters), ratio `test` shortest 100% ("The ratio test"), ratio
  `concl` longest 81%, comparison `concl` 66%, mixed `concl` 53%. Group the check by `ctx.id` and reword those options.
- **Keys that never change inside a context**: Taylor alternating-at-a-point "Which bound is the natural one" is always
  the alternating bound (one key shape in 1,000); partial sums "So the series" always converges; series alternating
  error "why" always the same option. Add a case where Lagrange is the natural bound and a diverging Sₙ form.
- **Depth is skewed in two series contexts** (owner's "never the same few"). Ratio: n!/nⁿ is 15.1% of draws and
  (n!)²/(2n)! 14.1%; the top four series are 43%. Alternating: 84 distinct series (the 436 in the brief counts the m in
  S_m); ln n/n alone is 16.7%, n/(n² + k) only k = 1, 2. Parametrize or down-weight the fixed series.
- Integral test distractor writes the antiderivative in t: "[10√(ln t)]₃ᵇ = 10√(ln 3)", "[3/2 ln(t² + 5)]₃ᵇ" (use x).
- `f'(x) = \frac{(1 - x^2)}{(x^2 + 1)^2}` keeps the parentheses when k = 1 (integral and alternating why lines).
- Euler solution prints "−0 · (−2) + 2" when x = 0 (dy/dx = −xy + c).
- Taylor alternating-at-a-point text "It approximates e^(−1) ≈ 0.375" reads as e^(−1) ≈ 0.375 (true 0.368); write
  "P₄(1) = 0.375 approximates e^(−1)". Same pattern for arctan(0.3) ≈ 0.291.
- Series lab Power tab cause line: "ratio limit 0 = 0.00" (eˣ series) and "ratio limit ∞ = ∞" (n! xⁿ).
- Euler, 16 steps: Δx printed 0.0938 but every Δy is worked with 0.09375 (row 1: 1.1876 × 0.09375 = 0.1113; with the
  printed 0.0938 a student gets 0.1114). Print Δx = 0.09375, so the table stays the drawing.
- Logistic: "each fish = 25 fish" (say "each fish drawn = 25"); at 390 the label "fastest at P = 500" sits on its own
  line.
- Interval TeX `(-1)^nn\,(x + 1)^n` renders "(−1)ⁿn"; add `\,` after the power.
- Series alternating error items call Σ from n = 2 to 5 "S₅" (four terms) while geometric items call S₃ "the first
  three terms". Defined in the prompt, so not wrong; one convention would be clearer.

## Contested points (tv2-bc2 in `docs/apcalcbc-needs-author.md`)

- **series-p-board**: accept. The chain reads "p-series → Σ|aₙ| has p = 2 > 1 → converges absolutely", which is the
  argument a reader rewards; "does not apply" for the conditionally convergent ones is right.
- **series-direct-self**: change (should fix). "Direct comparison → aₙ = 1/n → Σbₙ diverges → diverges" with bₙ = aₙ
  is circular: it is the p-series or geometric fact, not a use of the comparison test. Mark the self cases "is the
  benchmark" (or "does not apply") rather than ✓. 1/√n against 1/n is a real comparison and can stay ✓.
- **integral-start**: correct. Checked every shape decreases from its first n (kn/(n² + c) from ⌈√c⌉, ln n/n² past √e,
  ln n/n past e); every integral value checked (e.g. ∫₃^∞ 5/(x(ln x)³) dx = 2.071, ∫₂^∞ 5 ln x/x² dx = 4.233).
- **alt-error**: correct. |a(m+1)| checked on samples; the 0.0011 tolerance holds up to 1/87.
- **ratio-ae**: correct (L = 2/e < 1, 3/e > 1).
- **taylor-band**: correct. My own run of the band as the page draws it (the running maximum for arctan included), every
  function, every center on the 0.1 grid, n = 0 to 12, every x on the 0.05 grid, band points and midpoints:
  145,760,333 checks, the error never above the band; the printed error never above the printed bound.
- **taylor-fit**: correct. Independent walk (1/1,200 of the view) matches the printed ends for eˣ, sin, cos, ln(1 + x),
  1/(1 − x) at n = 0 to 12; arctan ends plausible (n = 1: ±0.32).
- **built-how**: correct; every distractor is a different function.
- **euler-rounding**: correct. Every printed y + Δy is the next printed y in the browser at 1, 2, 4, 8, 16 steps for
  all five equations; true values match the exact solutions (e.g. 2e^1.5 − 2.5 = 6.463); "over, concavity changes" is
  honest where it appears (x − y, 2 steps).
- **fish**: correct. round(P/(L/40)) matched at every state checked (L = 1000 and 600).

## Accuracy check (at least 15 problems a context, plus scans)

Read in full at 15 to 25 seeds a context, all 20 contexts. Correct apart from the items above: partial sums (aₖ = Sₖ −
Sₖ₋₁, sums), geometric (r, first term, S₃, sums), nth term (limits, e^k), integral (conditions, values), comparison (b_n,
limits, inequality directions, positive terms: cos² n > 0 at integers), alternating (conditions, the a₁ = a₂ case of
n/(n² + 2) is non-increasing), ratio (all seven shapes, L), mixed (no second defensible test offered; the "f increases"
reason holds in all 1,138 nth-term draws), absolute (no ratio option on geometric rows), interval (every endpoint
series and verdict, radii with √), Taylor table, known, built, Lagrange (no bound below the true error in 571 distinct),
alternating bound and number of terms (all hand-checked), Euler, models (no answer breaks the three-decimal rule),
over or under (2,028 distinct problems integrated with scipy: the second derivative keeps one sign on the step along the
true solution and the key matches in every one), logistic (shape keys right in 3,000; no start at L or L/2).
TeX scan of every string over 1,000 seeds a context: only the slips listed above.

## Explore: numbers against the drawing

- Series lab, Partial sums: all 11 series at N = 1 to 40 and 10² to 10⁶, at 1440 light and 390 dark, against my own
  compensated sums: the printed Sₙ, the "S − gap" form near the sum, the bound |a(N+1)| and its bracket height, Σ|aₙ|,
  and the current column's top against the axis: no disagreement. A partial sum is never printed as the sum.
- Which test: all 88 chains read; chip marks match the chains; integral values right (∫₁^∞ 2^(−x) dx = 0.721).
- Power series: x stops, ratio limits from the printed x, center and every endpoint verdict right.
- Taylor lab: error and bound at x (examples: eˣ, n = 3, x = 1: 0.0516 ≤ 0.113; arctan at x = 1 uses the first nonzero
  term left out); band and fit as above. Build a series: all nine recipes' rows right.
- Euler and logistic: table, legs and cause line agree; P(t), dP/dt from the printed P and the fish count agree.

## New user test

Every tab, the "?" sheet (Show me how, Close, Esc returns), Test yourself and back to Explore reached in all three tools
at 390 and 1440; labels name what they do; no dead ends. The only failure is must fix 1 (Test yourself sometimes does
not open in Taylor lab).

## Depth per context

Series, Taylor and Euler pools meet the owner's bar except the two skews above (ratio, alternating) and the fixed keys.
Euler (1,215 to 1,522 distinct) and logistic are deep; Taylor known (271), built (169) and alternating (391) are
adequate.

## Browser (390 and 1440, light and dark)

No sideways scroll, no console errors apart from must fix 1. Shots looked at: Series tabs 1 to 3, Taylor How far off,
Euler both tabs. The pictures read clearly at both widths.

## Site checks (the builder had not rerun them after the last page script change)

- `node --test` on the three apcalcbc tool tests: 28 pass, 0 fail.
- `check-site`: OK, no broken local references. `check-weight`: all 665 budgets in range.
- `check-tool-use --check`: pass; a temporary copy with the three BC pages added (not committed) also passes, one of each
  event per visit, nothing under automation.
- `check-legibility` on the three pages: 3 files, 6 renders, 0 problems (the two Premium pages render their locked
  stub there).

## Recheck (2026-12-23)

Branch at 6f0337b46. Own code only (sympy, mpmath in Python; the page in Chromium with Premium routed open for the test;
the model loaded in node only to dump problems, never its validator or the builder's tests). No code changed.

### Must fixes

1. **PASS.** Taylor lab Test yourself in the browser: 40 seeds that draw arctan (`?seed=`), walked through every step
   (about 16 presses each) at 1440, 12 of them again at 390, 20 other seeds, and 10 cold visits pressing "Test yourself":
   82 visits, every problem shown, no page error, no console error.
2. **PASS** (one wording note below). 300 Lagrange problems (exp 123, ln 66, given M 59, sin 28, cos 24): trig is only
   sin with n = 2, 4 and cos with n = 3, 5, so f^(n+1)(0) is never 0 and P_n is never P_(n+1); every given M is a true
   maximum; every M key and bound key matches mpmath (M sampled on 2,001 points); the true error is never above the
   bound; the verdict key is "yes" exactly when bound < ε (151 yes, 149 not guaranteed); no "not guaranteed" item where a
   standard sharper bound (the alternating bound for sin, cos, ln at x > 0) gets under ε; the "which" key is always
   f^(n+1). Two eˣ items key "not guaranteed" while the true error is under ε (the bound is at most e^x times the true
   error and ε can sit only 0.1 decade under the bound); no sharper standard bound exists for eˣ and the option says "the
   bound ... is more than ε", so this is honest.
   Wording note (not blocking): on every trig item P_n = P_(n−1) (sin even n, cos odd n), so f^(n) with M = 1 also gives
   a valid, weaker bound, and "Which derivative bounds the error of P_n?" read literally has that second answer. Fix:
   label "Which derivative does the Lagrange error bound for $P_n$ use?" (`math/taylor-lab.js`, the `which` choice in
   `genLagrange`).
3. **PASS.** 300 known and 300 built problems: every coefficient, f^(m)(0) and P_n key equals sympy's series; 0 is never
   accepted for a nonzero key (also checked on 2,000 seeds of known, built and table: 10,190 cells, 42 with |a| < 0.0011,
   smallest 1/5040, none accepts 0 or a far 0.001); the key rounded to its shown places is always accepted; 3,918 typed
   answers graded with the page's own parser and grader: the exact fraction ("1/3840", "-1/5040", "(2/15)",
   "-1 / 5040") and three decimals when |a| ≥ 0.01 are all accepted.

### New content

- **Partial sums, diverging forms** (102 of 300: 5 ln(n + 4), 7√(n + 3), ...): a₁, a₃ exact (k ln((3 + j)/(2 + j)),
  k(√(3 + j) − √(2 + j))), lim aₙ = 0 and lim Sₙ = ∞ by sympy; "Diverges, because Sₙ grows without bound" keyed in every
  one; the converging forms still key the sum and "converges"; exact fractions in the solutions (2/5, 9/88) right.
- **Taylor at a point, eˣ** (77 of 300): "which bound" keys Lagrange exactly when the omitted terms keep one sign (eˣ),
  alternating for sin, cos, e⁻ˣ, arctan, ln(1 + x); the bound key (e^x x^(n+1)/(n+1)! or the first omitted nonzero term)
  matches sympy, the true error is never above it, and the printed P_n(x) matches to six places in all 300.
- **Alternating "above or below S"** (Taylor lab, 300): S and S_N by mpmath nsum for all five families; the keyed side is
  right every time (166 below, 134 above); bound and number-of-terms keys right (exact ties such as 1/n² = 0.01 at n = 10
  handled correctly: 10 terms).
- **Ratio, reweighted** (300): L by sympy for all seven shapes including cⁿ(n!)²/(2n)! (c = 1, 2, 3, 5, 6, 7; c = 4 never
  drawn); conclusion keys right; 104 distinct series, top 7.3%, top four 17.7%.
- **Alternating, n/(n² + k)** (300): starts at n = 1 (k = 1, 2), 2 (k = 3, 4), 3 (k = 5 to 9); in every drawn series
  |aₙ| does not increase from its first index (400 terms checked), the sum in the text starts there, and the error key
  |a_(m+1)| is right. (k = 5, 6 already decrease from n = 2; starting at 3 is just cautious.)
- **Self comparison**: 1/2ⁿ, 1/n² and 1/n are "does not apply" for direct and limit comparison with the benchmark reason.
  Test yourself comparisons are never a series against itself. **New problem below** (1/√n, limit).
- **Euler 16 steps**: cause line, run label and the figure's table print Δx = 0.09375 and x to five places for x + y, xy
  and −x/y at 390 and 1440; every Δy reproduces from the printed dy/dx and Δx, every next y from y + Δy (ties at a 5 in
  the fifth place round up). **Small problem below** ("?" table).
- **Reworded options**: read 15 problems per changed kind (partial, alternating, ratio, absolute, interval endpoints,
  comparison and limit comparison, Taylor alternating side, Taylor at a point, Lagrange): no option is a second right
  answer. The six endpoint verdicts were checked against every endpoint case the generator can draw (alternating with
  p > 1, the series of 1s, Σn, the harmonic series, p = ½): the filters remove every second true statement.

### New problems (should fix, small)

1. **Which test, 1/√n, limit comparison is a self comparison still marked ✓.** Board text: "With bₙ = 1/√n the limit is
   1, and that p-series diverges." That is the same circular argument the fix removed for 1/2ⁿ, 1/n², 1/n (and the brief
   says limit comparison was changed for that reason). Right: does not apply (the benchmark itself), as for the other
   three. Fix: in `math/series-lab.js` give `rootn` `limit: SELF('p-series with $p = \\frac{1}{2} \\le 1$')`, and in the
   chain (`series-lab.js` line 166) use the "bₙ = aₙ is the benchmark itself" reason when the board's limit reason is
   that one (e.g. a `selfLimit` flag on rootn), since rootn's direct comparison against 1/n stays ✓.
2. **"?" sheet at 16 steps prints x to four places.** `euler-logistic.js` line 471 uses `dv(r.x)`, so x = 0.28125 shows
   as 0.2813 and dy/dx does not reproduce from the printed row: xy, rows 3, 5, 7, 9, 13, 15 (e.g. x = 0.2813, y = 1.0265
   printed dy/dx = 0.2887, from the printed x and y 0.2888); −x/y rows 7 and 9 (x = 0.6563, y = 1.9059: printed −0.3443,
   from the printed row −0.3444). The "?" sheet also never states Δx. Fix: `dx5(r.x)` in that cell (as the figure's
   table already does). The number-of-steps knob's valuetext still says "of size 0.0938" (`dv(span() / n)`, line 392):
   `dx5` there too.
3. Cosmetic: the "harm" board reason reads "the fact it would need, that a harmonic series, a p-series with p = 1 behaves
   as it does" (comma missing after "p = 1", or say "that the harmonic series (p = 1) diverges"). The ratio solution for
   cⁿ(n!)²/(2n)! writes the limit unreduced ("→ 6/4", then "L = 3/2"); not wrong.

### Verdict

All three must fixes pass. Ship once new problem 1 is fixed (a wrong ✓ in Explore, two lines); 2 and 3 can ride along.
