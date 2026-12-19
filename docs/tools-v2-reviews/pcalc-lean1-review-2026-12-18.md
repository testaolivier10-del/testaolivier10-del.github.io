# Independent review: AP® Precalculus lean batch 1 (2026-12-18)

Branch `claude/tools-v2-pcalc-lean1`, head `2bfe0acdc`. Tools: Unit circle, Sinusoid builder, Exponential and log lab.
Lean review: content and the new user test in full, the browser at 390x844 and 1440x900, light and dark only (the
builder ran the ten width sweep). No code changed.

## Verdict: BLOCK (Exponential and log lab only)

Unit circle and Sinusoid builder pass (should fixes only). The Exponential and log lab has five must fixes; four of
them touch numbers or content text, so a recheck of those is needed after the fix pass.

## What was run

- `node --test scripts/test/apprecalc-tool-{unit-circle,sinusoid-builder,exp-log-lab}.test.mjs`: 19 pass.
- My own key checker (not the builder's validators), 400 problems per kind, all 18 kinds: every numeric key and every
  correct choice recomputed from the problem's own numbers (unit circle from θ = mπ/12, the ray's point, the radius;
  sinusoids from max, min, period, start and t0, including each `expr` model sampled over two periods and each mistake
  model checked to differ; exponentials from the table, the two points, the semi-log line, the forms and the three
  equation types, each equation substituted back). 7200 problems, 0 wrong keys, 0 wrong correct options, 0 slips equal
  to the answer. About 40 problems read by hand across the kinds for wording.
- A text scan of 1500 problems per kind for raw TeX outside math, "Nth", "+ 0", NaN.
- Depth: distinct problems in 6000 seeds (my count): unit circle radian 96, coords 90, ray 112, values 167, graphs 96,
  degrees 96; sinusoid transform 3153, context 1249, points 2855, rate 2339, table 1911; exponential table 2163, model
  5945, inverse 504, rules 2767, semilog 192, forms 5258, equations 3121. Every kind has real range.
- Explore numbers: every state shot below had its cause line checked by hand (θ = 200° arc 3.491, sin −0.342, cos
  −0.940; tan 80° = 5.671; the four fitted sinusoids against their situations; 2·1.5⁸ = 51.258, 2·3⁸ = 13122,
  2·0.5⁴ = 0.125; log₂ 5.657 = 2.5; log₁₀ 7.6 = 0.881; the slide rule's three rules), plus a sweep of the slide rule's
  cause line over u, v from 1 to 10 in steps of 0.1 (17472 states) and the semi-log fits of all four data sets.
- Browser: first visit, 4 to 11 states per tool, "?" and Test yourself, at 390 and 1440, light and dark; round trips
  Explore → Test yourself → Explore (state kept), "?" open and Esc (state kept), Show me how, keys on the main knob.
  No console errors, no sideways scroll.

## Must fix (Exponential and log lab)

1. **Semi-log cause line: the shown power is false (numbers).** After Straighten, "slope 0.204 → b = 10^0.204 ≈ 1.599"
   and "intercept 1.082 → a ≈ 12.067" (Bacteria). 10^0.204 = 1.600 and 10^1.082 = 12.078: b and a come from the full
   slope, the exponent shown is rounded. Every exponential set: Medicine "10^−0.108 ≈ 0.779" (is 0.780), a 400.722
   from 2.603 (is 400.867); Savings "10^0.030 ≈ 1.070" (is 1.072), a 1493.730 from 3.174 (is 1492.794). A student
   checking on a calculator gets a different number. Right: show the slope and intercept with enough decimals that
   10^shown rounds to the shown b and a (four or five), or compute the shown b and a from the shown exponent, or word it
   "b = 10^slope ≈ 1.599" without a rounded exponent. Same for the takeaway if it repeats the numbers.
2. **Slide rule cause line: the shown sum does not add up (numbers).** The middle pill adds or subtracts logs each
   rounded to three decimals but shows the rounded true result: 2031 of 17472 grid states disagree, for example
   "log 1.1 + log 1.1 → 0.041 + 0.041 = 0.083", "0.041 + 0.079 = 0.121", "0.041 + 0.230 = 0.272". This is the tab whose
   one idea is "the logs add". Right: show the parts and the sum so the arithmetic on screen holds (four decimals, or
   the sum of the shown parts with "≈ log 1.21"), and the same check for the quotient and power rules.
3. **Raw TeX in Test yourself feedback (content).** Seen in the browser: inverse, type the old x for the log point's
   x-coordinate: "the x-coordinate on y = log₂ x is the old y, \frac{1}{8}." The same bug in: inverse `val` slip "6 to
   what power gives \frac{1}{6}?"; forms `form` slip "is the power of 5 that makes \frac{1}{125}."; forms `eval` slip
   "The base here is 27 = 3^{3}, so divide by 3." (every eval problem). Cause: `Nt`, `Mt` and `c^{p}` put outside `$…$`
   in `precalculus/assets/tools/math/exp-log-lab.js` lines 143, 147, 193, 202. Right: wrap them in `$…$`.
4. **Wrong notation in the forms slip (math).** Solve log_b x = j with j negative: the slip for (j)^b reads "not
   $-1^{10}$", "not $-2^{5}$". −1^{10} is −1, not the student's 1. Right: "not $(-1)^{10}$" (parenthesize a negative
   base; line 204).
5. **"?" describes the old tool (content, new user test).** Explore "?", "How each view works": "Tap a step on the
   graph or in the table", "Reflect folds one graph onto the other", Log rules "the bar at uv is as tall as the bars at
   u and v stacked", "every slider". None of these exist now (no table on the stage, Fold, a slide rule, knobs); the
   same sheet's "What you see" says the right thing, so it contradicts itself. Test yourself "?", "About this drill"
   repeats the bars ("heights on the graph of a log add") and shows unrendered TeX ("$y = \log_b x$ is $y = b^x$
   reflected in $y = x$"). Source: `intro` and `howItWorks` in `precalculus/data/tools/exp-log-lab.json`. Right:
   rewrite both for the v2 tool and render or drop the `$…$` in the intro. (The Sinusoid builder's "?" has one stale
   line too: see should fix 5.)

Content or numbers touched: 1, 2 (numbers), 3, 4 (math text), 5 (help text). Recheck only these.

## Should fix

Exponential and log lab
1. Model kind: "Take the 3th root" (k = 3, about a quarter of model problems). Use "cube root" or "3rd root".
2. Equations, isolate: k = 0 prints "Solve $2 \cdot 2^{x} + 0 = 16$" and the slip "Move the added 0 across first".
3. Equations, small wording: the log type with h = 0 asks "What does x equal?" and then "Solve for x" with the same
   answer (a redundant step); same-base type prints "1(x + 3)"; the slip w − u says "That sets x + 2 = x − 2", an
   equation with no solution, so it does not explain the number.
4. Tab 1 at 1440: with small m and b the jars are short and the top half of the shelf scene is an empty band; the
   quiet m and b knobs float near the top, far from their jars, with no track, so what they do is not obvious until
   dragged (they set m and b sideways). Put each knob on or just above its jar's lid. "each coin = N" sits on the shelf
   edge and the ruler line (the line runs through the text) at 390 and 1440. On first visit at 1440 the "Drag" chip
   under the step knob is cut by the scene's bottom edge.
5. 390: the tab bar scrolls and the first tab is cut at the left ("1" badge half hidden) in every state.

Sinusoid builder
6. Rate kind, wrong option "increasing/decreasing" explanation: "equal steps in t give smaller and smaller changes" /
   "larger and larger changes". On a decreasing interval this reads backwards by size (concave down falling: the drops
   grow). Use the guide's wording: "successive average rates of change decrease (increase)". (Generator unchanged from
   v1, still worth fixing.)
7. "?": "Keyboard: ... each parameter also has its slider" (the sliders are gone).
8. Temperature: the clock floors to the hour (at t = 14.4 it reads 14:00 while the cursor is at 14.4); show minutes.
   The sun's arc stays in the bottom fifth of the tall panel, so at 2 pm it looks like dusk.

Unit circle
9. 390 first visit: the cue "Drag the valve P around the wheel" runs to the screen's right edge.
10. Pools of about 96 (radian, graphs, degrees): 16 to 18 distinct in the first 20 draws. Consider skipping the last
    few problems seen.

## Per tool notes

**Unit circle: pass.** Every key right; the tape really is the arc (on a wide screen the paper uses the wheel's scale:
75 px of tape for π/6 at 143 px a radius). Tangent: the beam through O to the post reads the slope in every quadrant
(225° reads 1 on the post through the back extension), "undefined" at 90° and 270°, the tangent graph's branches
right. The admitted weak spots (post shows only about ±1.3 at 1440, small paper at 360) are not must fixes: the pill
and the cause line give the value, and the graph beside shows ±2.5. New user: tabs, "?" table (rows move P), Test
yourself and back all clear.

**Sinusoid builder: pass.** Every key right, every model expression equal to the situation over two periods, every
mistake model different. The four scenes are drawn as the real thing and the marked point is the real value at the
clock time (checked: Ferris seat at 31 m at t = 3 on the right side going up; thermometer 23.9° at t = 14.4; weight at
22 cm at t = 0). Formula, brackets, green points and cause line agree; the sin and cos forms of each fit are right.
Admitted weak spots (crowded temperature graph at 360, simple boat) are polish.

**Exponential and log lab: block for the five items above.** Keys and the drills are right; the pictures teach their
ideas (coins counted with one coin size, partial coins narrower, the fold to y = x, the slide rule with three brackets
of length, Straighten bending the linear set with "not exponential"). The failures are on-screen arithmetic that does
not hold as written, raw TeX in feedback, and a help sheet describing the old tool. Admitted weak spots (flat fold,
square tracing paper, C scale numbers off the right end) are not must fixes.

## Shots

Taken under `/tmp` during the review (not committed): first visit and states at 390 and 1440, light and dark, "?" in
both modes, the raw TeX feedback in Test yourself.
