# Review: AP Calculus BC tools v2, lean round 1 (Polar lab, Parametric motion, Integration methods)

Branch `claude/tools-v2-calcbc1`, head a77038b81. One review (lean process). Reviewer: independent. No code changed.

## Verdict: BLOCK

There are 4 must fixes, all in Integration methods. Two are Explore numbers on the Improper tab, one is a
Test yourself option set and one is the improper solutions' printed F(b). Polar lab and Parametric motion have no must
fix. Every key, option and exact value I recomputed in Polar lab and Parametric motion is right. Every Explore number I
checked agrees with my own integrals and with what is drawn. The three pictures teach their ideas well.

## What I ran

- `node --test` on the three apcalcbc tool tests: 21 pass, 0 fail.
- Test yourself, recomputed with sympy, scipy and mpmath from the problem's own strings, not the validators:
  - Polar lab, 100 problems per kind (two seed ranges). Coordinates: x, dr/dθ and dy/dx at the angle; toward or away
    from the sign of r·dr/dθ; no distractor with the right conclusion. Area: exact integrals; the printed exact form
    (4π/5, 9π³/64, the loop's ½(2a²π + b²π)) equals the key; for petals, only the keyed interval traces exactly one
    petal (sign changes and end zeros counted). Between: R ≥ r ≥ 0 on the interval, nothing outside it is inside R
    and outside r, the limits are meeting points, the meeting angle is the smallest positive root of R = r, and the
    exact ex3 form equals the quadrature. Result: 0 errors.
  - Parametric motion, 90 problems per kind. Slope: derivatives, dy/dx, each tangent-line option solved for its
    point and slope (only the key passes), vertical tangents. Second: the dy/dx expression key, no expression slip
    equal to it, d/dt(dy/dx) and d²y/dx², concavity constant on 0 < t < π where claimed, no distractor with the
    right conclusion. Arc length, vectors, position and plane by quadrature; the direction and "y increasing"
    choices; the printed sums and speeds rebuild their results. Result: 0 errors.
  - Integration methods, 160 problems per kind. Every expression key differentiated numerically back to the
    integrand (the text's integrand, parsed from its TeX, matches the drawn one). No expression slip equals its key
    up to a constant. Definite parts values exact, and the printed exact forms (e^{-1} − 2, (2/9)e³ + 1/9, −π/2) equal
    them. Tabular: the third antiderivative and the + − + signs. Partial fractions: A and B by cover-up, no
    cancelling factor, no zero coefficient. Improper: F(b) against sympy, convergence and value by limit, the value
    printed as an exact fraction. Which method: a partial fraction numerator is never a multiple of the
    denominator's derivative. I listed all 40 templates, and none of them has a second method that is as direct.
    Result: one option-set problem (must fix 1). Everything else is right.
  - No "= ≈" anywhere. Choice keys are shuffled by the frame, and integration's own keys are spread over all four
    places.
- Depth over 2,000 seeds matches the briefs' tables (polar 584/108/79, parametric 1,951/853/136/642/1,841/461,
  integration 188/377/779/297/184). Distinct answers: see the should fixes for polar's "between".
- Explore numbers, read from the page at 1440 and checked against my own formulas (midpoint integrals of the hand-written
  r, x′, y′, u, v, f):
  - Polar: 627 states (every region and pair, every multiple of π/48). θ, r, the slice from the printed r (or R and
    r), and the area so far all agree with my integral, with no rounding slips. The drawn watered lawn's area
    (polygon area of both wet paths ÷ scale²) equals ½∫r² dθ so far, and the drawn strip equals ½∫(R² − r²) dθ.
    That holds for the limaçon's twice-watered grass too. All 11 takeaways are exact and right.
  - Parametric: 1,408 states (both tabs, every path, every 0.05 and every special point). x′ and y′; the slope and
    speed from the printed parts; no slope worked from a printed 0. The drone sits at my position (drift integrated
    myself). The distance and "straight line" match my integrals, and so does the trip meter. End totals: ellipse 15.87,
    loop 15.21, eight 15.39, wheel 16.00, drift 10.83.
  - Integration: 751 states. Parts: uv, ∫v du and ∫u dv = uv − ∫v du are all right. The drawn beds' areas equal
    ∫u dv and ∫v du (u(a) = 0, and u, v ≥ 0 and increasing for every gallery item). Partial fractions: the exact
    pieces and f(x) at every quarter, and the stacked blocks start at 0 and end at f(x). Improper: see must fixes 2
    and 3.
- Keyboard: I walked every main knob in every item from Home to End and back, with arrows and with Shift. Polar
  stops on multiples of π/48, and its aria-valuetext matches the θ shown. Parametric stops at every special point,
  and its valuetext matches the cause line. Integration b stays on twentieths, x on quarters (never on a wall), and
  the powers-of-ten knob moves every step. Nothing ever got stuck.
- Browser at 390 and 1440, light and dark. Premium was unlocked by a test route only, and requests off localhost
  were blocked. I opened every tab, the "?" sheet (Esc closes it), and Test yourself, then came back to Explore
  with the state kept. The first-visit cue shows. There were no console errors.

## Must fixes

1. **Integration methods, Test yourself, parts: ∫ ln(kx) dx has an option that is the key minus "dx"**
   (`math/integration-methods.js` line 174, the n = 0 case). The options for ∫ ln x dx are:
   "u = ln x, dv = 1" (marked wrong), "u = ln x, dv = dx" (the key), "u = 1, dv = ln x dx" and "u = 1/x, dv = dx".
   The first option makes the right choice with a notation slip, and its explanation is false here: "putting the whole
   integrand in u leaves nothing to integrate" (u = ln x is the right u). Seeds 3037, 20013, 20034, 40002, 40042
   (ln 2x), 40055. The key also prints as "dv = \,dx" (a stray thin space). Right: for n = 0, use a real wrong
   choice in its place, for example "u = x, dv = (ln x)/x dx" (it works, but leaves ∫ (ln x)²/2 dx). Keep the
   "dv = 1" option only where n ≥ 1, where u really would be the whole integrand. This was already in the old code.

2. **Integration methods, Explore, Improper, e⁻ˣ out to ∞: the area prints as the limit.** From b = 17 to b = 9,999,
   the cause line reads "area from 0 to b = 1.00000" right beside "levels off at 1". At b = 17 the area is
   1 − e⁻¹⁷ = 0.99999996, and at five places it rounds to the limit. That breaks the brief's own rule
   (tv2-im-improper-print: it "never prints as the limit before it is reached"). It also tells a student the area
   reached 1 at b = 17. The stops are also odd: "b = 9, 99, 999, 9,999" (b = −1 + 10ˢ), while the brief says "out to 10,000".
   Right: end the e⁻ˣ axis where five places still show the gap (b ≈ 12, which prints 0.99999). Another way: print
   the area as "1 − e⁻ᵇ, just under 1" past that point.

3. **Integration methods, Explore, Improper, down to 0: the printed b does not give the printed area.** For the two
   "down to 0" items, b = a / two(10ˢ) is not on two significant figures, but `bTxt` prints it to two. The area is
   worked at the unprinted b. For 1/x² down to 0:
   - "b = 0.0091 → area from b to 1 = 109.00". From the printed b: 1/0.0091 − 1 = 108.89. The b used is 1/110.
   - "b = 0.00077 → 1299.00". From the printed b: 1297.70.
   - "b = 0.71 → 0.40". From the printed b: 0.41.

   Right: make b itself a two-figure number for this kind (b = a·two(10⁻ˢ), or snap b to two figures), so the printed
   b is the b used. The "to ∞" items are fine: there b − a + 1 is the two-figure number and b prints exactly.

4. **Integration methods, Test yourself, improper: F(b) in the solution is badly printed.** Every value is right,
   but the line reads like a typo in many problems: "(−5/2) − −5 b^{−1}", "(−1) − −1 b^{−1}", "−4 e^{−1 b} + 4",
   "−1 e^{−1 b} + 1", "1 ln(b) − 1 ln(5)", "−12 b^{\frac{−1}{2}} − (−6)", "(24) − 8b^{1/2}". Right, for example:
   "5/b − 5/2", "4 − 4e^{−b}", "ln b − ln 5", "6 − 12/√b", "24 − 8√b". Build the TeX with sign-aware joins, drop 1
   coefficients, and write negative and fractional powers as fractions and roots. (The precedent: "= ≈" in a
   solution blocked AB lean 2.)

All four must fixes touch content or numbers (1: an option and its explanation; 2 and 3: Explore numbers; 4:
solution text), so all four get a recheck.

## Should fixes (no recheck)

Polar lab
- Between, setup choice: the "(R − r)²" distractor has no parentheses around an inner curve that is a sum. It shows
  "½∫ (6 cos θ − 2 + 2 cos θ)² dθ" for R = 6 cos θ and r = 2 + 2 cos θ. Its explanation names R² − r² against
  (R − r)², but the option as printed is neither. It should read "(6 cos θ − (2 + 2 cos θ))²". This affects every
  cardioid inner curve. It is still wrong as a distractor, so there is no second right answer. (Old code.)
- Between, the "(R − r)²" area slip never fires. `GEN.between` declares `var sq` twice: the number
  `M.integral(...)` and then the TeX helper `function(t)`. By the time the steps are built, `sq` is the function,
  and `M.cell` silently drops a mistake whose value is not finite. A student who types ½∫(R − r)² gets no named
  feedback. Rename one of them. (Old code.)
- Between, depth: 79 problems and 31 distinct answers. The meeting-angle step has only 5 distinct answers. Families
  3 and 4 (2k sin θ against k, and 2k cos θ against k) give the same areas, k²(π/3 + √3/2). The top answer, 7.653,
  is about 10% of draws, so a student sees a repeat within about 6 problems. That is above the ~20-answer floor of
  the AB precedent, but it is the thinnest kind in the round. Widen it: k up to 6 in the circle pairs, odd a for the
  cardioid against a/2 and 3a/2 (the area stays exact), limaçon a up to 7, and a different second circle so
  families 3 and 4 differ.
- Area, the "calc" family r = θ + 3 cos θ with β = π or 3π/2: r dips below 0 on about (2.67, 2.94), so the "region
  bounded by the curve and the rays" has a tiny extra loop. The area changes by about 10⁻⁵, which leaves the key
  unaffected. Use c ≤ 2, or β ≤ 5π/6 when c = 3.
- On a phone (between, circle and cardioid), the "0" angle label sits on the outer curve R.

Parametric motion
- End lands on t = 6.28, not 2π, for the ellipse and the eight (both tabs). The keys handler rounds End to
  hundredths, but ArrowRight reaches 2π (a special point). At End the trip reads 15.86, while the Fly takeaway says
  15.87. Let Home and End skip the rounding.

Integration methods
- Which method, ∫ ln x dx: the solution says "A product of two unrelated kinds of function", but ∫ ln x dx is not a
  product. Use something like "A lone logarithm: let u = ln x and dv = dx."

## Contested math (docs/apcalcbc-needs-author.md, "Tools v2, lean round 1")

- **tv2-polar-meet:** keep it. The step names the equation ("The curves meet where R = r"), so a crossing at the pole
  with different θ is not what it asks. The key is the smallest positive root of R = r in every family (checked).
- **tv2-polar-limacon-pairs:** right. ½∫(2ab cos θ + b² cos² θ) dθ over the half turn gives 2ab + πb²/4, which
  matches quadrature for every a, b and orientation. b ≤ a is enough: b = a is a cardioid with no inner loop.
- **tv2-param-steep:** right and working. In 1,408 states no slope was worked from a printed x′ = 0.00.
- **tv2-im-improper-print:** the rule is right, but it fails for e⁻ˣ (must fix 2).

## Weak spots seen (no action)

- The Partial fractions picture is graph paper made tangible, as the brief says. Once the peel settles, the pieces
  are labelled and colour-matched to the pills, and it reads clearly.
- In Test yourself at 390 the frame scrolls the figure's top out of view on the first step (unchanged frame).
