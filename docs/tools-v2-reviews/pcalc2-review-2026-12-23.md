# Review: AP® Precalculus lean batch 2 (Symbolic steps, Rate of change, Polar graphs), 2026-12-23

Independent lean review of branch `claude/tools-v2-pcalc2` at `be2f1f093`. Briefs:
`docs/tools-v2-pcalc-{symbolic-steps,rate-of-change,polar-graphs}-brief.md`. Standard: `docs/tools-v2-standard.md`,
"Lean process" and "Depth, not just breadth" in `docs/tools-v2-builder-brief.md`; rules:
`docs/apprecalc-authoring-guide.md`. No code changed.

## Verdict: BLOCK (two small Test yourself fixes; Explore passes)

Explore is right in every state I checked, in all three tools, and the drills' keys are right in every problem I
checked. Two drill items have a second defensible answer that is marked wrong. Both are small, both touch content
(a recheck of those two items only).

## What was checked

- `node --test` on `apprecalc-tool-symbolic-steps`, `-rate-of-change`, `-polar-graphs`: 19 tests pass.
- Test yourself, checked with my own Python (numpy, sympy), not the builder's validator:
  - Polar graphs, 400 per kind (1200): conversions both ways (quadrant from the signs, r > 0 and 0 ≤ θ < 2π), r at
    θ, greatest distance (dense scan), shape (petal count n or 2n, loop / cardioid / no loop, circle centre and
    diameter), average rate, sign and direction of r on the interval (dense scan; every interval lies in one piece),
    distance increasing or decreasing. 0 wrong keys.
  - Rate of change, 400 per kind (1600), exact fractions: average rates, secant estimates, over or under (also
    checked numerically against the true value), the four rates of a table, trend, "f is ... and the rate of change
    of f is ...", the quadratic's constant difference 2aw. 0 wrong keys. No mixed sign or mixed trend tables.
  - Symbolic steps: every equation re-solved from the problem text by a dense sign scan plus bisection and touching
    roots (200 per kind: exp-eq, log-eq, quad-ex, trig-eq, trig-factor; 1000 equations): counts, smallest, larger
    or largest, "larger" only with 2 and "largest" only with more. 0 wrong. single-power and quad-ex `u` forms
    symbolically; single-log rewrite equal to the original on its domain and the domain key `x > max(0, −d)`;
    inverse trig values in the principal ranges and every composite; trig-id: original against k·f(A) at 23 points
    (400 problems); intermediate keys (isolated power, isolated trig value, the quadratic's roots and that each root
    in [−1, 1] solves the original). 0 wrong.
- Broken forms over 1200 rendered problems per tool ("= ≈", "1x", "+ −", powers of 1, NaN, Infinity): none shown to
  the student (`+-` and `--` occur only in hidden slip-matching expressions).
- Keys by position: every generator puts the key first, the drill shell shuffles at display (`Q.shuffle`), so no
  position cue. Length: see S2.
- Calculus words: none (no "derivative", "instantaneous", merged "increasing at a ... rate") in drills or pages.
- Explore against my own math, read from the live DOM at 1440:
  - Symbolic steps, Same or not?: 24 rewrites × 41 glass places (984): the verdict ("equal / not equal / only the
    original / only the rewrite / neither defined here") and every printed value (= or ≈ by the three decimal rule)
    match; each strip's sequence of words matches my own region scan. Every takeaway read and correct.
  - Symbolic steps, Solve: all 49 move states (every stage, every tempting move, every check): the extraneous and
    lost solutions named in the cause line equal my own (crossings of the new line) minus or plus (the original's).
  - Rate of change: 198 states (6 situations, 2 to 4 intervals, 3 widths, 3 starts; 6 estimate set ups each): slope
    bars and cause line slopes, "rising / falling / all equal", sign words, concave up / down / a line / concavity
    changes, estimate and true value tags, over / under / exact / "graph crosses the secant line" with the right side.
    All agree.
  - Polar graphs: 8 curves × 49 angles (392) and 40 interval states: r value, opposite side, r increasing or
    decreasing, away or toward the pole, turning points, at the pole, the r segment in the same color in both views,
    r = 0 rings, average rate and the slope tag. All agree.
- New user test at 390 and 1440, light and dark, with real clicks: each tab, picker, Show me how (a 3 step coach with
  Next and Skip), "?" (opens whole, Esc closes, focus returns to the button), Test yourself (a wrong answer gives
  feedback and a picture), back to Explore. No dead end, no one way door, no sideways scroll, no console errors.
  First visit shows one cue. Sweep θ holds at r = 0 and ends on the takeaway.

## Must fix

M1. Polar graphs, Test yourself, kind `graph`, cardioid problems (about 4.5% of the kind), e.g. r = 1 + cos θ.
Shown: options "A cardioid" (key), "A limaçon with an inner loop", "A limaçon without an inner loop", "A rose with
2 petals". A cardioid is a limaçon with no inner loop, so the third option is also true and is marked wrong. Its own
why ("Without a loop r never reaches 0") shows the meaning intended. Smallest fix: word that option as what it
means, e.g. "A limaçon that never passes through the pole" (or "A dimpled or convex limaçon"), in all three limaçon
cases so the option set stays the same. Content.

M2. Symbolic steps, Test yourself, kind `trig-id`, ids `dif-cos` and `sum-cos` (also `dbl-cos`). E.g. "Rewrite
cos x cos(π/12) + sin x sin(π/12) as a single cosine: cos(A). Type A." Right: x − π/12. Shown wrong: π/12 − x, a
correct single cosine (cosine is even), and a natural order for some students. Smallest fix: for the cosine ids accept
A or −A (grade cos(A) against cos(key)), or say "with the x term first". Grading.

## Should fix

S1. `trig-id`, `dif-cos`: the slip x + π/12 gets the why "a MINUS between the terms means a PLUS inside", but this
problem has a PLUS between the terms. Say "the sign inside is the opposite of the sign between the terms" (generator
line 364 of `precalculus/assets/tools/math/symbolic-steps.js`). Content wording.
S2. Rate of change `aroc` step `means`: the key is the single longest option in 100% of problems ("changes by an
average of ... per ..." against "is changing by exactly ..."); `estimate` step `ou` 47%. The gap is a few
characters, but always the same direction; even it.
S3. Solve, "2 sin²x = sin x", move "Cancel sin x": two lost rings (x = 0 and x = π) but only "lost x = π" is tagged;
the cause line names both. Tag the ring at 0 too (or one tag for both).
S4. Solve cause line plural: "x ≈ −1.646, x ≈ 3.646 are not a solution" (logsum, "Times 3"): "are not solutions".
S5. Brief's depth table for `trig-id` says 1681 problems: that counts unused parameters (K, C). Distinct problems in
3000 seeds: 90 (tan-dbl and tan-pyth 3 each, dbl-cos 9). Still above the floor; correct the number, or let C and K
vary the text in those ids. (trig-factor 314 and trig-eq 599 distinct in 3000, a little under the brief's 435 and
652; the others match.)
S6. Polar `rates`: an interval may start or end where r = 0 (e.g. r = 2 + 2 sin θ on [3π/2, 5π/3]) and the key reads
"r > 0 and r is increasing on the interval". True on the open interval; avoid intervals with a zero at an end, or
say "between".
S7. Rate of change `quadratic` slip why "11 − (9)": no parentheses around a positive number.
S8. 390: the Solve picker cuts the equation ("log₂ x + log₂(x − 2) =" without "3"); the Rate of change ball card's
"h(0) = 1.5 m" tag covers the ball at the start.
S9. Symbolic steps trig windows: the x axis is labelled 0 to 6 while the pins say π/6, 5π/6: π ticks would match.

## Contested points (pcalc-lean2-v2), judged

- rate-of-a-rate wording: keep the split wording ("h is increasing and its rate of change is decreasing"). The merged
  phrase came from the lead's prompt, not the owner; the course guide refuses it. Close as decided.
- symbolic-solutions-shown: keep the crossings visible from the first line; keeping them is the lesson, and the
  drill, not Explore, is where answers are graded.
- symbolic-extraneous-word: keep. "extraneous: not a solution of the original" is true at the move that creates it,
  and it ties the label to its cause.
- trig-eq-double-angle-scope: keep f(2x) at 30% (CED 3.10 covers solving trig equations in a domain; an argument bx is
  standard practice). Not checked against the CED text (no web in this review); owner may confirm.
- trig-factor-topic: agree, `trig-identities` (3.12) fits: the step that matters is the identity.
- polar-odd-rose-retrace: keep 0 to 2π for every curve. The retrace with r < 0 is itself the negative r lesson, and
  the θ axis stays the same for every curve.

## Depth per kind (my count, 3000 seeds each)

Symbolic steps: single-power 1090, single-log 288, exp-eq 1058, log-eq 837, quad-ex 520, inv-trig 1130, trig-eq 599,
trig-factor 314, trig-id 90. Rate of change: aroc 2932, estimate 2952, concavity 2992, quadratic 2887. Polar graphs:
convert 180, graph 1362, rates 1473. Every kind has dozens to hundreds; solution counts vary within each equation kind.

## Which must fixes touch content or numbers

Both: M1 (option wording, content) and M2 (which answers are graded right). Recheck only those two items.
