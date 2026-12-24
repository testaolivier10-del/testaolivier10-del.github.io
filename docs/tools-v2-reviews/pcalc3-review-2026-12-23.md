# Review: AP® Precalculus Polynomials and rationals, Vectors and matrices (tools v2, lean batch 3)

Independent review, 2026-12-23, of branch `claude/tools-v2-pcalc3` at `0eeff30dd`. Briefs:
`docs/tools-v2-pcalc-poly-rational-brief.md`, `docs/tools-v2-pcalc-vectors-matrices-brief.md`. Lean process: browser at
390 and 1440, light and dark; content checked with my own code; no code changed.

## Verdict: BLOCK

Four must fixes. The math in both drills is right: no wrong key and no second true option in 680 problems. The
blockers are in Explore: one control can't be reached, a picture shows the wrong counts, one sentence is wrong for four
of five paths, and one label is unclear.

## Must fix

| # | Tool, place | What I saw | Shown vs right | Rule | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| M1 | Vectors and matrices, tab 1, k·u | Drag u to ⟨5, 4⟩ in "Size and direction" (allowed), then tap k·u. 2u = ⟨10, 8⟩ runs off the paper and the k knob sits outside the scene: at 1440 at (1250, 68) over the page header, clipped; at 390 at x = 494, off screen. The same happens after moving u to ⟨−2, 3⟩ in u · v: 2u = ⟨−4, 6⟩ leaves the paper. | Shown: no k knob, clipped arrow. Right: k·u on the paper with its knob, as the brief promises ("k·u kept on the paper"; drags inside k·u are already clamped) | Block 2/3: the main control is hidden on a common path (arrow keys still work) | On entering k·u, and whenever u changes, clamp k (or scale the view) so k·u and its knob stay on the paper |
| M2 | Vectors and matrices, tab 4, at 390 | Racks draw one bike per 10 but hold at most 25. Bikes 400/100, day 0: 25 vs 10 drawn (should be 40 vs 10). Day 12 (300.024 / 199.976): 25 vs 20. Phone plans day 0 (300 / 700): 25 vs 25. Day 12 (661.6 / 338.4): 25 vs 25. At 390 the count labels also drop out: A's at bikes day 12, both at phone plans day 12. At 1440 the counts are right (30/70, 66/34). | Shown: equal racks for 300 vs 700. Right: racks in proportion to the counts, with both counts printed | Block 1: the picture disagrees with the numbers (task item 2, bike counts vs the matrix power) | Choose bikes per icon from the rack's capacity (for example 1 per 20 on a phone, stated under the racks) and keep both count labels |
| M3 | Vectors and matrices, tab 2, purpose line | `PURPOSE.move` = "Position at time t: start plus t times the velocity." It is the same for every path, but it is true only for Line. For Thrown ball, Circle, Clockwise and Ellipse the velocity changes, so position ≠ start + t·velocity. | Shown: the line rule on a circle. Right: the line rule only when Line is picked | Block 1: wording that teaches a misconception | Write the line per path, e.g. Line: keep it; others: "Position at time t is (x(t), y(t)); the legs show the change since t = 0." |
| M4 | Polynomials and rationals, tab 1 | The button "Make a negative" / "Make a positive". The formula card shows 0.5, not a. A new user reads "a" as the English article. The code comment even calls it "Flip the sign of a". | Shown: "Make a negative". Right: a label that names the number | New user test: unclear label blocks | "Flip the sign (0.5 → −0.5)" or "Make 0.5 negative" |

Must fixes that touch content or numbers (these need a recheck): **M3** (wording) and **M2** (counts drawn in the
picture). M1 and M4 change only a control and a label.

## Should fix (no recheck)

1. **`rzeros` sign step, template tell.** The key's interval is always printed twice (the key and its negation),
   while the other two intervals appear once each. In 100% of problems that leaves two candidates. Fix: four
   statements on four intervals (split the interval that holds the hole), one true.
2. **`rzeros` "at" step.** The x asked about is always the canceled factor, so the key is always "A hole (open
   circle)". Fix: ask at the hole, the asymptote or the zero at random.
3. **`dotangle` sign step.** The fourth option, "u · v < 0: the angle is less than π/2", is always there and always
   false. When d < 0 the key is one of the two "< 0" options. Fix: rotate the false pairing (for example "> 0: more
   than π/2").
4. **`direction`, magnitude-and-angle half.** `NICE` includes 1, 5, 7, 11, 13, 17, 19, 23, the odd multiples of π/12.
   That is 8 of 20 angles, about 40% of this half (I saw 13π/12, 19π/12, 11π/12, 5π/12). The code comment and the
   brief say "multiples of π/6 or π/4", and the degree slip says "use the exact value of cos 5π/12", which needs the
   sum identity. The keys are right. Fix: drop the odd ones, or update the brief and the slip text.
5. **u · v mode.** |v| is never shown, so "u · v = shadow × |v|" can't be checked from the picture (shadow 0.949, u ·
   v = 3; |v| = √10 ≈ 3.162 is missing). Fix: label v with |v|, or add it to the cause line.
6. **Transition matrix.** Phone plans are drawn as bikes. T is printed "T = [0.9, 0.2; 0.1, 0.8]" (MATLAB notation).
   Fix: print it as a 2×2 matrix, as tab 3 and the drill do.
7. **Matrix tab at 1440.** Only y ±3.3 is visible, but the column tips go to ±4: Squash's (2, 4) tip sits above the
   grid on the paper's edge. General has no "area 3" label on the tile (the cause line has it).
8. **Poly chooser, tab 2.** ×2, Remove and ✕ collapse into "More (3)" even at 1440, where there is room. At 390 it
   wraps to two rows over the lower half of the graph.
9. **Poly at 390.**
   - Far ends: "Zoom out" overlaps the formula card's last factor (Top two degrees higher).
   - Tab 1: the left-end limit label is missing for −0.25(x + 3)(x − 1)³; only the right one shows.
   - Both widths: a clipped dark pill under the first pin, below the ruler.
10. **k knob screen reader text.** Its `aria-valuetext` carries the "Size and direction" cause text: "u ⟨3, 2⟩, then
    magnitude …". It goes stale.
11. **Trailing zeros dropped.** Explore and solutions drop trailing zeros ("≈ −1.24", "≈ 7.28") but keep three places
    elsewhere ("≈ 3.606"). Minor.
12. **Slant step.** Typing "y = 2x + 1" gives "y is not a variable here". The `y =` before the box makes this rare, but
    accepting a leading "y =" is kinder.

## Accuracy check (my own code: sympy for every key and option)

Method:
- I generated 40 problems per kind (seeds 100003·i + |kind|), 17 kinds, 680 problems.
- For the poly kinds I parsed each problem's TeX into sympy, with the numerator and denominator parsed separately so a
  canceled factor keeps its hole. For vectors and matrices I parsed the givens from the text.
- I recomputed every numeric key: 2607 numeric steps.
- I judged every option of every choice step for truth:
  - limit options by `sympy.limit`, one-sided where written;
  - sign statements by dense sampling;
  - the "between consecutive zeros" statements from the sign and the turning points in the gap;
  - multiplicity words, degree comparison, horizontal asymptotes, hole, asymptote or zero at x;
  - "det A = d, so A has (no) inverse";
  - the dot-product sign and angle words; direction words; the singular image.
- The slant key was checked against the sympy quotient.

Results:
- **0 wrong keys. Every choice step has exactly one true option and it is the key** (counts: pass, between, end ×2, ha
  ×3, slant ×2, rzeros sign and at, va ×2, param dir, dotangle sign, inverse inv: 40 each; img 11).
- Transition matrices use the column convention (columns sum to 1). The chances in words match T in every problem.
  Steady states match the null space of T − I.
- **Typed forms accepted:** sqrt(13), √13, 7pi/6, 7π/6, 3sqrt(3)/2, 6/sqrt(5), −3/5, 1000/3, 13pi/12.
- **Slant answers:** 2x + 1, 1 + 2x, (4x + 2)/2, 2(x + 0.5) and 2*x+1 are accepted. 2x is refused with the "first term
  only" note, 2x + 2 with "off by a constant", and the function typed back is refused.
- **Length tells (400 seeds):** the key is never the only longest or shortest option more than 35% of the time
  (ha `compare` 35/34%, param `dir` 24/25%, dotangle `sign` shortest 24%). The tells that remain are the template ones
  in should fix 1 to 3.
- **Calculus words:** none in the generated text or the page data. No misprints (NaN, "+ −", "1x").
- **Explore numbers vs what is drawn, at the same moment:**
  - Cubic 0.5(x + 3)x(x − 2): turns at −1.79 and 1.12; rising is blue and falling orange.
  - (x + 3)(x − 1)² multiplicity 2 touches. Changed to ×3: "crosses, flattening" with no ring at 1, the turn at −2, and
    the −0.25x⁴ ends both down.
  - Hole (−2, 5/3), then (−2, 10/11) after dragging the pole to 3.5. One-sided limits (∞, −∞), then (−∞, ∞). y = 1.
    The sign strip is +, −, +.
  - 3(x + 2)/(x − 2)²: both sides +∞.
  - Slant y = 0.5x + 0.5. Zoomed end labels match.
  - u · v: 3, shadow 0.949, θ 1.305. Moved: 11, 3.479, 0.266.
  - θ 4.124 for ⟨−2, −3⟩. Circle at t = 4: (−1.961, −2.27), rates −1.24 and −0.568.
  - Every matrix det and area. Bikes and phone plans counts and steady states (300/200, 666.667/333.333).
  - Pins skip occupied places, so two factors never stack.
- **Builder's tests:** `node --test` on both tool tests: 18 pass.

## Depth (4000 seeds, my count; distinct problem texts and answer sets)

| Kind | Problems | Answer sets |
| --- | --- | --- |
| zeros | 2954 | 1171 |
| rates | 1100 functions (× interval and gap in the labels) | 492 |
| end | 3858 | 69 |
| ha | 3891 | 61 |
| slant | 3223 | 698 |
| rzeros | 1990 | 320 |
| va | 2006 | 440 |
| hole | 1990 | 1391 |
| param | 2798 | 1620 |
| prates | 3822 | 132 |
| line | 3189 | 3959 |
| vectors | 3621 | 3122 |
| direction | 563 texts (× magnitude and component in the labels) | 1920 |
| dotangle | 3143 | 1364 |
| transform | 1934 | 2493 |
| inverse | 1869 | 203 |
| markov | 3126 | 1989 |

Every kind draws from hundreds to thousands of problems; the small answer-set counts (end, ha) are inherent to what is
asked (a degree, a sign, ±∞). Depth passes.

## New user test

- Every tab, both "?" sheets and Test yourself can be reached, and Explore comes back with its state: poly at 1440 and
  390, vectors and matrices at 1440 and 390.
- The pin chooser opens on tap and Escape closes it.
- The zoom knob says "x to ±6 … ±600" and has a Zoom out button. The column tips are labeled with where (1, 0) and (0,
  1) land, and the purpose line says so.
- Blocking: M1 (the hidden k knob) and M4 (the label). The rest is in should fix 8 and 9.
- No console errors in any run.

## Contested points (pcalc-lean3-v2), judged

- **dot-projection-scope:** keep both the shadow and the drill step. The step defines the signed length and gives the
  formula in its label, the picture is right, and Unit 4 is beyond the exam. Add |v| to the picture (should fix 5).
- **poly-turns-once:** confirm. With only real linear factors, the polynomial turns exactly once between consecutive
  distinct zeros (Rolle, plus the degree count; a repeated zero puts its own turn at the zero). The generator only
  builds such polynomials, and my check found exactly one turn in every problem. The "?" wording ("exactly once when
  every zero is real") is right.
- **slant-drill-topic:** agree (division to find the slant line belongs with equivalent representations; Far ends
  shows it for 1.7).
- **asymptotes-solid:** acceptable. In Explore they read as distinct from the curve (thin, grey or the factor's color,
  against a thick curve). Dashing them in the drill figure only would match the exam, but it is optional.
- **end-words-options:** agree, closed. Every option is now a limit and exactly one is true.
- **direction-radians:** agree. Radians in [0, 2π) are the course's convention.

## Not checked

- Widths other than 390 and 1440 (the builder's sweep covers them).
- Reduced motion, and frames in the middle of each animation.
- A real touch drag on a device. Drags were mouse drags in a touch context.
- Comparison with the old tool beyond the brief's "What moved" table.

## Recheck (2026-12-23)

Targeted recheck of the fix round at `a46e59a42`, with my own code (node on the shipped models, Playwright on a local
server with Premium answered yes in the test only), not the builder's tests or sweeps. No code changed.

**Verdict: M1 to M4 PASS. One content item FAILS (small fix below); the rest of the content changes pass.**

| # | Result | What I did |
| --- | --- | --- |
| M1 | PASS | At 390 and 1440: u = ⟨1, 1⟩ with k pushed to 3 and to −3 by keys, then u moved to ⟨5, 4⟩, ⟨−5, 4⟩, ⟨4, −5⟩ (Size and direction) and ⟨−2, 3⟩ (u · v), then k·u; also 30 more key presses on k each time. The k knob is visible and inside the scene in all 28 cases; k comes down (3 → 1, −3 → −1) and keys cannot push k·u off the paper. Its screen reader text is "k = …, so k·u = ⟨…⟩". |
| M2 | PASS | All three situations, days 0 to 12, at 390 and 1440 (78 states), stepping the day input by keys. Tⁿx₀ computed by me: both counts shown, on the scene, equal to Tⁿx₀ to three places; icons = count / scale within one icon in both racks (for example 390, phone plans: one drawn phone = 50, 300/700 → 6/14, month 12 661.592/338.408 → 13/7; 1440 bikes: 10 per icon, 400/100 → 40/10); every icon inside its rack; phones only for the phone plans. T is drawn as a bracketed 2 × 2 matrix, first column (from A) p, 1 − p, second q, 1 − q, columns in the racks' colors; no "T = [" line. |
| M3 | PASS | Each of the five paths at both widths, before and after moving the boat: "start plus t times the velocity" only on Line; the others read "Position at time t is (x(t), y(t)); the legs show the change since t = 0." |
| M4 | PASS | The button reads "Make 0.5 negative", then "Make −0.5 positive" (aria: "The number in front is 0.5 …"), both widths. |

Content (200 problems per kind, my own judging):
- **`rzeros` sign step: PASS.** Four options on four distinct intervals in 200 of 200; exactly one true by dense sampling of
  the canceled function (hole and pole skipped), and it is the key.
- **`rzeros` "at" step: PASS.** The key matches my classification of x from the factors in the text (hole 73, asymptote
  67, zero 60), three options each.
- **`dotangle` sign step: PASS.** Three options, exactly one true for u · v computed from the text, and it is the key
  (positive 76, negative 72, zero 52). Dot and angle keys recomputed.
- **`direction`: PASS.** Every angle in the magnitude-and-angle half is a multiple of π/6 or π/4 (12 values seen, no odd
  multiple of π/12); x, y, the angle of −v, |v|, θ and the same-direction component keys all recomputed; the degree slip
  says "use the exact value of cos π/6" and similar, which a student knows.
- **Slant step: PASS.** 100 problems: "y = 2x + 1" and "y=2x+1" accepted; a wrong constant, the first term only and a
  flipped slope refused; "y = " alone refused.
- **Trailing zeros: FAIL (exact values printed with ≈).** No approximation drops its zeros (0 short in 150 problems per
  kind, both tools), but some exact values are still printed as approximations:
  - `direction`, 26 of 200 problems, both halves. Shown "x = 3cos 2π/3 ≈ −1.500", "y = 9sin 7π/6 ≈ −4.500", "36/5 ≈ 7.200";
    right "= −1.5", "= −4.5", "= 7.2".
  - `markov` steady state, 5 of 200. Shown "a = 1000 · 0.45/(0.35 + 0.45) ≈ 562.500"; right "= 562.5".
  - The cause: these three solution lines test only for a whole number (`Math.abs(z - Math.round(z)) < 1e-9`).
  - Fix in `precalculus/assets/tools/math/vectors-matrices.js` (lines 293, 305, 378): use
    `ex = v => Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9`, then `(ex(z) ? '= ' + n(z) : '\\approx ' + na(z))`
    for the same-direction component, x and y, and ss. The dotangle projection already does this.

New, minor (no recheck needed):
1. **Unreduced fraction** in the `direction` solution when |v| is whole: ⟨8, −6⟩, magnitude 9 prints "72/10 ≈ 7.200".
   Right: "36/5 = 7.2".
2. **`vectors` solution** prints "√61 = √61" (the square root again when it does not simplify). Drop the second one when
   `rootTex(m2)` equals the plain root.
3. **Day knob screen reader text goes stale** (the same class as should fix 10). On opening tab 4 it reads "day 0. u ⟨3,
   2⟩, then magnitude = √13 …"; after switching situation it reads "day 0. Day 12, then A: 0.8(300.049) …" from the old
   situation. It is right again after the next day step.
4. **Phone icons at 390** are 15 px tall on a 14 px row pitch, so a rack's phones merge into columns and are hard to count.
   "B settles at 333.333" is missing on the phone-plans chart at 390 (A's label shows).

Explore numbers scanned on every tab and choice of both tools: no "≈" with a short or whole number.
