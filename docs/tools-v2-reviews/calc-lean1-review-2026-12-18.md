# Review: AP Calculus AB lean round 1 (rule drills, curve analyzer, related rates)

Branch `claude/tools-v2-calc-lean1`, head 8f73895c9. One review (lean process). Reviewer: independent.

## Verdict: BLOCK

There are 5 must fixes. Two of them are content (an answer the grader marks wrong although it is right, and an
answer given away on screen), and three are Explore behaviour or numbers. Everything else is sound: every key I
recomputed is right, all checks pass, and the pictures teach their idea well.

## What I ran

- `node --test scripts/test/apcalc-*.test.mjs scripts/test/apcalcbc-*.test.mjs`: 233 pass, 0 fail.
- `node scripts/check-apcalc-content.mjs`: 88 topics, 1421 items, tools 0 failing.
- `scripts/check-tool-use.mjs` on the three pages (a copy of the script with its list swapped for these three
  pages): one each of tool-open, tool-touch, tool-mode and tool-use per visit, and 0 sent under automation.
- Content, recomputed on my own (sympy and my own formulas, not the validator):
  - Rule drills, 35 per kind × 13 kinds = 455 problems. All 696 expr keys equal the true derivative (d1, d2, the outer
    derivative at the inside, implicit −Fx/Fy). No listed slip equals its key. Every implicit slope, inverse g′(a)
    (point on the curve, f increasing) and f″(x0) is right. The arcsin and arccos domains stay inside (−1, 1).
  - Curve analyzer, 300 per kind. Optimization: every critical point and optimum matches the objective solved
    from the text, and every objective matches the text. f′-graph items checked by hand on 3 sets of points.
    Inc/dec and extrema intervals and signs were checked by hand on 10 or more items.
  - Related rates, 300 per scene = 1,500 problems. Every number key is right: ladder, ripple (from the radius and
    from the area), shadow, cone (filling and draining) and balloon.
  - Distinct problems over 4,000 seeds match the brief's depth tables. Within rounding they are: rule drills 360
    and 360 / 3,949 / 2,847 / 1,128 / 2,344 / 955 / 1,193 / 570 / 168 / 373 / 186 / 195; curve analyzer
    2,352 / 2,387 / 1,161 / 1,118 / 3,728 / 143; related rates 347 / 280 / 1,026 / 608 / 564.
- Browser at 390 and 1440, light and dark, with Premium unlocked only by a page route in the test browser. I
  clicked through every Explore control in all three tools, opened the "?" sheets and opened Test yourself.
  Explore numbers were checked against their formulas: the box, fence and can values; every related rates scene
  with each watched quantity and at the least given rate; f′(−0.2) and the features of the curves.
- What I did not do: I did not finish a Test yourself problem by hand to reach the finished card. My script
  failed on the expr input. That card is the shared frame and is unchanged here, and the builder's frames run
  covers it.

## Must fixes

1. **Curve analyzer, "Increasing and decreasing": a right answer is graded wrong**
   (`calculus/assets/tools/math/curve-analyzer.js`, `GEN.incdec`, the `'$(-\\infty, ' + q + ')$'` option).
   When f′ has a squared zero inside an increasing run, the key splits that run in two, for example
   "(−∞, −2) and (−2, 3)" for f′ = −e⁻ˣ(x + 2)²(x − 3). The option "(−∞, 3)" is then marked wrong, with the reason
   "it can change at every critical point". But f′ > 0 on (−∞, 3) except at the single point x = −2, so f IS
   increasing on (−∞, 3). That is what AP® scoring accepts. Two more examples: f′ = −(x − 3)²(x − 4) has
   (−∞, 4) marked wrong, and seeds 15851 and 102960 show the same thing. It happens in 11 of 300 seeds. In 41 of
   300, the key splits a run at a squared zero.
   Fix: when the merged interval is the right one, drop it as a distractor, or better, make the merged interval
   the key and say why ("f′ = 0 only at x = −2, so f still increases through it"). Accept both forms if the
   frame allows it. Also correct the "why" lines for the squared zero.

2. **Rule drills, Test yourself: the side panel gives away step 1 under "Any kind"**
   (the panel title is the kind's label). At 390 and 1440 the panel reads "Problem / Quotient rule" (or "Product
   rule", "Chain rule") above step 1, "Which rule do you use first?". Step 1 is the tool's one idea, and the
   answer is on screen. Fix: under "Any kind", title the panel "Problem" or "Differentiate f(x)" until step 1 is
   answered, or use a title that does not name the rule. A kind picked from the dropdown can keep its label.
   This is probably the old behaviour, but the tester sees it.

3. **Curve analyzer, Best size, soda can: the keyboard cannot pass the best radius**
   (`calculus/assets/tools/curve-analyzer.js`, the stop-at-best logic for keys). On the can, ArrowRight stops at
   r = 3.84 cm and stays there however many times you press it, and End also lands on 3.84. A keyboard user
   never sees the "wider can, more metal" side (S′ > 0), which is half of the idea. Dragging passes it, and the
   box and the fence pass it with keys. Fix it so that the next key press after the stop moves past the best
   radius. The likely cause is a step of 0.05 cm snapping back inside the "step and a half" window.

4. **Curve analyzer, tab 1: "Walk across" does not walk from the left end.** It starts from wherever the hiker
   stands. From the opening state that is x = −0.2, and after a curve change it is about 12% in from the left.
   So after a full walk, the f′ and f″ strips are still blank from x = −2 to about −1.3, or from −1 to about
   −0.4 on x⁴ − 4x³. The takeaway then appears over a picture that has not been read all the way across. The
   brief's map says it walks from the left end. Fix: start the walk at the domain's left end, as Home does. Home
   then a walk fills everything.

5. **Explore numbers that contradict each other on screen** (all values were read at 1440):
   - Related rates (`calculus/assets/tools/related-rates.js`): the moment is shown rounded to 0.1, but the rates
     are computed from the unrounded value, so a student checking the chain gets a different answer. Cone: after
     Run the cause line reads "h = 7.1 ft → r = 2.9 ft → dr/dt = 0.4·dh/dt", but 0.4 × 7.1 = 2.84. After key
     steps, "h = 3.5 ft → dh/dt = 0.493" should be 0.487 for h = 3.5, and the picture shows "r = 1.39 ft" while
     the pill shows "r = 1.4 ft". Ladder: "x = 5.7 ft → y = 11.7 ft → dy/dt = −0.967", but −(5.7/11.7)·2 =
     −0.974. Ripple: "r = 6.8 ft → A = 146.6 ft²", but π·6.8² = 145.3.
     Fix: snap the moment to the precision shown (keys and drag), or show enough digits for the chain to check.
   - Curve analyzer, box at its right end (End pressed twice): "x = 6 in → V′(6) = −0.1 < 0", but V′(6) = 0.
     Compute at the value shown, or clamp the displayed end to the value actually used.

## Should fixes (no recheck)

Content and wording
- Rule drills chain pool (`rule-drills.js` line 694): the inner `'0.5x + 0.2'` puts decimals in an exact,
  no-calculator drill ("tan(0.5x + 0.2)", key "sec(x/2 + 0.2)^2/2"). Use x/2 + 1/5 or (x + 1)/2.
- Rule drills ticket and cause line notation: "1/cos(x) · −sin(x)" and "ln(x² + 1) · −sin(x)" need the negative
  factor in parentheses (the authoring guide's parentheses rule). Also fix "1/(2√((1 + x³)))" (double
  parentheses inside the root), "(x)²" in tan(x)/x, "sec² (x)" (stray space) and "−(sin(x))/(cos(x))" (extra
  parentheses).
- Curve analyzer, absolute extrema: 195 of 300 problems have a tie (for example f(−1) = f(5) = −2, or
  f(−2) = f(4) = 14). The solution and the right justification name only one location ("absolute minimum −2 at
  x = −1"). The values asked for are right, but list every x that gives the extreme value. The kind is
  unchanged, but the solution is what students copy.
- Curve analyzer, square box (no calculator): x = 16/3 is shown as "x = 5.333" and "V(5.333) = 2427.259" in the
  justification options and the solution. No-calculator answers should be exact (16/3, 65536/27).
- Curve analyzer, optimization on the can and cup: "write S(r) … (use x for r)". Let the box take r (vars ['r']).
- Curve analyzer, concavity: the right option is "x = 3" but the distractor reads "At x = −3", so the wording
  differs and gives a cue. The solution says "changes sign at each" when there is one point.
- Related rates, cone solution: "dh/dt = 1·(1/π)". Print 1/π.
- Related rates "?" sheet: "y = √(169 − 5²) ≈ 12" should be "= 12" when the value is exact.
- Related rates: with a negative given rate the labels read "Bottom moves out at −3 ft/s", "Water flows in at
  −6 ft³/min", "Walks away at −6 ft/s" and "Balloon rises at −200 ft/min". Switch the verb and keep the sign in
  the symbol, for example "Bottom moves in at 3 ft/s (dx/dt = −3)".
- Related rates: the "?" sheet (Explore and Test yourself) is titled "Graph & numbers", but the graph was dropped.
  Rename it (for example "Numbers & setup").

Pictures and layout
- Rule drills at 1440: the rule strip "constant multiple" spills past both sides of its machine. "f(x)" sits on
  the bin's rim. The white rule-strip text on light steel has weak contrast.
- Related rates arrows are honest to scale but very small. On the ladder at 1440, dy/dt = −0.833 is about 15 px
  long. On the cone, dr/dt is only an arrowhead. On the ladder, most of the blue arrow is under the main knob. A
  larger px per unit (still one scale per unit) would show the idea better.
- Related rates at 390: the shadow scene puts everything in the bottom band of a tall night sky. The walker is
  about 20 px tall and hidden behind the main knob. The balloon at 1440 is also small, with a large empty sky.
  Crop the empty sky or scale up.
- Related rates, cone: "h = 3.5 ft" floats to the left with no depth bracket. Draw the depth h on the tank, as
  r is shown at the surface.
- Curve analyzer strips: "uphill +" and "downhill −" sit on the curve line in several states (x⁴ − 4x³,
  x^(2/3)(x − 5), the first curve after a walk). Graph axis label "x (in)" sits on the curve's end.
- Curve analyzer, tab 2 knob: aria-valuemin 0, valuemax 1, valuenow 2.5 (invalid ARIA). Give the real range.

## New user test (390 and 1440, light and dark)

- Rule drills: what to do first is clear (cue "Tap the last machine" and a pulse). Every machine opens and
  closes, Open all and Close all work, the picker and typed functions work, and "?" and Explore get you back.
  The phone layout flows top to bottom and reads well. The assembly line shows the outside-in order very well:
  a tap on an inner machine opens the machines outside it first, and the ticket's green holes show what is
  still closed. The only blocking item is must fix 2.
- Curve analyzer: the hiker, the strips and the flags read clearly. Flat (a stone) and max (cusp) are good
  touches. The tabs, picker and scenes are clear, and you can always get back. Blocking: must fixes 3 and 4.
- Related rates: the scenes are clear, watching by tapping a dashed name works, Run ends with a reason, and the
  ladder's stop at 12 ft is explained. Blocking: must fix 5 (the numbers).
- No console errors on any run.

## Recheck needed (lean rule)

Must fixes 1, 2 and 5 touch content or numbers: recheck only those. Fixes 3 and 4 are behaviour: the builder's
own frames run is enough.
