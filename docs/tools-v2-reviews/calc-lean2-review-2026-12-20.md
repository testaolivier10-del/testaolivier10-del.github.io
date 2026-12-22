# Review: AP Calculus AB lean round 2 (Area and volume, Motion lab)

Branch `claude/tools-v2-calc-lean2`, head ae82bf290. One review (lean process). Reviewer: independent.

## Verdict: BLOCK

There are 3 must fixes. One is a broken takeaway line, one is the depth of three Test yourself kinds, and one is a
screen reader bug. Everything else is sound. Every key, option and exact volume I recomputed is right. Every Explore
number I checked agrees with the true value and with every other number shown at the same moment. Both pictures teach
their idea well.

## What I ran

- `node --test scripts/test/apcalc-tool-area-volume.test.mjs scripts/test/apcalc-tool-motion-lab.test.mjs`: 15 pass,
  0 fail.
- Content, recomputed on my own with sympy, scipy and mpmath (not the validator):
  - Area and volume: 70 problems per kind × 9 kinds (630), plus 25 per kind on other seeds. For each one I checked:
    the limits are real meeting points or stated lines; top ≥ bottom on the whole interval; the axis never cuts the
    region and the far curve never switches. I recomputed R and r from the axis, the R and integrand expr keys (equal
    on the domain), the exact volume (each one a rational times π), the area, the side and the A(x) keys for square,
    triangle and semicircle sections, and the setup option and total for curves that cross three times. Disc kinds
    have no hole and washer kinds have one. No listed mistake equals its key. Result: 0 errors.
  - Motion lab: 80 problems per kind × 5 kinds (400). I checked v and a from the printed x(t) and the values at t₀;
    the speeding up or slowing down choice from the signs; the first zero, "changes sign?" and the list of turns
    (simple and double zeros); displacement, distance and position by numerical integration split at the zeros;
    and exact areas for the graph kind. No mistake equals its key. Result: 0 errors.
  - Distinct problems over 3,000 seeds match the brief's table: area-volume 133 / 231 / 216 / 133 / 260 / 159 /
    100 / 199 / 798; motion-lab 1,329 (text only) / 300 / 200 / 932 / 3,000. Distinct final answers are another
    matter: see must fix 2.
- Explore numbers, Area and volume (1440): 629 states, read from the page. That is every region, every tab, both
  strip directions, the axis at its ends, its middle and every third position, every shape, and the slice at both
  ends, inside and at the cubic's crossing. I checked them against my own formulas for each region. The slice,
  top − bottom, the strip, R and r, the slice area worked from the printed R and r, "disc" exactly when r = 0.00 (and
  the solid names the same slice), the axis label, s and the slab area are all right. Every takeaway (115 runs: every
  region, every axis position, every shape) has its value checked against an exact or numerical integral, and all
  are right.
- Explore numbers, Motion lab: 344 states (every motion, t = 0, the end, 40 steps, and each turn with ±0.01 and
  ±0.003 around it). v, a, the sign words, the turn wording ("v = 0, + to −"), the areas above and below, net,
  driven and the odometers all agree with my integrals and with each other.
- Browser at 390 and 1440, light and dark. Premium was unlocked only by a test route, and requests off localhost were
  blocked. I opened every tab and region, the "?" sheets (Esc closes them), all three steps of "Show me how" in each
  tool, and Test yourself (a wrong answer gives feedback and a dashed mark) and came back to Explore with the state
  kept. I went through the keyboard order, the slice, time and rod knobs with keys (Home, End, Shift, steps through
  turns), and the first visit auto spin frame by frame. No console errors, and no sideways scroll.

## Must fixes

1. **Area and volume: the takeaway reads "= ≈"** (`calculus/assets/tools/area-volume.js`, `valTxt`, line 834,
   and the `' = ' + valTxt(...)` in `runEnd`). After every Cross sections run the takeaway reads like this:
   "Add every slab: V = the integral from 0 to 1 of s² dx = ≈ 0.129." It is the same for the triangle and half disc
   in every region, and for cos-para's area and every cos-para volume. `valTxt` also hides exact values that have a
   two-digit denominator. So 9/70 shows as "≈ 0.129" (the brief promised "9/70 ≈ 0.129"), 81/10 as "≈ 8.100", and
   256/15 as "≈ 17.067".
   The same glitch is in the Test yourself solutions for triangle and semicircle sections
   (`math/area-volume.js` `genCross` solution, `' = ' + valTex(V, R)` where `valTex` starts with `\approx`).
   Shown: "V = ∫₁⁴ A(x) dx = ≈ 3.507". Right: "V = ∫₁⁴ A(x) dx = 81√3/40 ≈ 3.507", or at least "V ≈ 3.507".
   Fix: when only an approximation exists, write "V ≈ 0.129" with no "=". Show any rational value as a fraction
   (9/70, 81/10, 256/15). For the solution, drop the " = " before `\approx`.

2. **Area and volume: three Test yourself kinds keep giving the same answers (depth)**
   (`math/area-volume.js`, `regQuadLine` and `genAreaCross`). The texts differ, but over 3,000 seeds the final
   answers do not:
   - "Area between curves (in x)": 5 distinct answers. 876 are 4/3 and 816 are 9/2, because the parabola and chord
     family always has leading coefficient −1 and a gap of 2 or 3, so the area is gap³/6. The other answers are the
     two calculator regions.
   - "Curves that cross three times": 3 distinct answers (37/12 1,508 times, 8 761 times, 1/2 731 times), because
     the gaps are 1 or 2 and the cubic's coefficient is ±1.
   - "Square cross sections": 7 distinct answers (16/15, 81/10, 8, 1/2 and so on), from the same family.
   A student who practises soon sees "9/2 again". The owner's depth rule asks for a new problem each time, and this
   is still a menu of answers. Fix: give `regQuadLine` a leading coefficient k ∈ {1, 2, 3} and gaps of 1 to 4
   (area k·gap³/6). Give `genAreaCross` gaps of 1 to 3 and a coefficient of 1 or 2. Keep integer limits. Floors
   per kind on distinct answers (say 20 or more) would keep this from coming back. (These generators are the old
   ones, unchanged in this branch.)

3. **Motion lab: the time knob's spoken value is one step behind.** At every key press, `aria-valuetext` gives
   the previous moment's numbers. With the knob focused at the opening: ArrowRight to 1.52 s is read as
   "t = 1.52 s. v = −2.16 m/s, a = −3.18 m/s² …", but those are t = 1.47's values (the cause line shows
   v = −2.31, a = −2.88). End is read as "t = 4.20 s. v = −2.99 m/s, a = 0.42 m/s², … slowing down", but at 4.20
   the car speeds up with v = 11.52. A screen reader user hears wrong numbers and the wrong state. The Area and
   volume knob does not do this. Fix: set the value text after `draw()`/`words()` has built this moment's cause
   line, or build it from `moment(t)` directly.

## Should fixes (no recheck)

Area and volume
- Board labels sit on lines. The curve names sit on their own curves ("y = x²" at the opening, "y = 4 − x²").
  "axis y = −1" is crossed by y = x + 2 (para-line). In Spin it, the R bar runs through "y = √x" (sqrt-sq, axis
  y = 1, x = 0.25). The "r" label is hidden in some states (sqrt-sq about y = 1 or x = −0.25 at a quarter;
  cos-para about y = 2 near x = −0.6). The free-space check should count the curves, the rod and the bars, not only
  other labels and knobs.
- The solid at rest: the word "axis" sits on the solid's dark end face while the rod is hidden behind the solid
  (sqrt-sq about y = 0, after the spin). On long regions (para-line about y = −1) the resting view is nearly end on,
  so you see a washer face and little of the solid's length. A slightly more side-on resting view would show both.
- "?" sheet: "The curves meet at x = 0, x = 1 (found numerically)" for √x and x². Say "found numerically" only for
  the cos-para pair.
- Test yourself wording (old code): "bounded by y = √x, the x-axis and the line x = 1" has "x-axis" as plain text,
  not math (`sayRegion`). Solutions print radii as `toTex` writes them: "R = −2x² + 18" and "R = 3\,√x"; "18 − 2x²"
  and "3√x" read better.
- Keyboard order: in Spin it the solid comes before the slice knob; in Cross sections the shape buttons come before
  the slice knob. Slice, then rod or shape, then the solid would follow the picture.
- A first visit shows two cues stacked over the knob: "Drag the slice" and the "Drag" chip. One is enough.
- Note, not a fix: the Spin it slice area is worked from R and r rounded to 2 places (an owner decision), so it can
  be up to about 0.13 from the true slice area. For example, cos-para about y = −2 at x = 0.68 shows 33.12 while
  the true value is 32.99. It is consistent on screen and fine as it is.

Motion lab
- The road's unit "x (m)" is missing at 390 (tab 1) and in tab 2 at 1440. It shows at 1440 in tab 1.
- The "a" arrow's label sits on the car roof at the opening (390 and 1440).
- Tab 2 cause line: "+8.25 m above + −1.45 m below" stacks a plus and a minus. "8.25 m above − 1.45 m below"
  reads better.

## The owner-relevant decisions

- **The first visit auto spins Spin it** (spec decision 16 said open flat and wait). I agree with the builder. The
  turn takes about 3 s, shows the region sweeping out the solid with "Turned 133° of 360°", and ends on the
  takeaway. A flat region beside a cause line that already says "washer" would not make sense. Reduced motion lands
  on the finished solid, and "Spin again" replays. Keep it, as logged.
- **x(t) removed from Motion lab's Explore.** Also fine. The tab's one idea is the sign of v against the sign of a.
  The road shows x at every moment on a marked scale, the red flags mark the turns, "?" gives x now, and the
  position graph is still in Test yourself (velocity and acceleration). The x–t graph skill (v as its slope) is
  practised elsewhere in the course.

## Depth per kind

The text pools meet the brief's floors in every kind of both tools. The disc and washer kinds are now properly deep
(37 to 101 distinct exact volumes). Motion lab's kinds are deep in both texts and answers: speed and turn are
choices, the frame shuffles their options, and graph has 83 answers. The weak kinds are the three in must fix 2.

## The pictures

- Area and volume: the board, the slat and the R and r bars measured from a steel rod make "radius from the axis,
  not from the x-axis" hard to miss. The rod knob skips the positions that would cut the region. When a direction
  is refused, it says why (shells). The turned wood solid and the standing slabs show their idea, and the cross
  section solid in particular reads very well.
- Motion lab: the arrows on the car (same direction means speeding up), the gold and gray tints, the brake lights,
  the turn flags, and keys that stop at each turn teach the idea directly. Tab 2's blue and orange areas next to the
  two odometers show net against driven at a glance.

## New user test (390 and 1440, light and dark)

- Area and volume: what to do first is clear (the knob pulses and the cue says "Drag the slice"). Every control says
  what it does, the tabs are free, and "?", the tour, Test yourself and Explore all lead back. The phone layout puts
  the board over the solid; both are small on a 390 phone (about 250 px and 230 px) but readable.
- Motion lab: just as clear. The time knob, Drive (or "Next turn" with reduced motion), the picker and the tabs all
  work. Keys step 0.05 s and Shift steps 0.5 s, stopping at each turn. Nothing gets stuck.

## Recheck needed (lean rule)

Must fixes 1 and 2 touch content or numbers (the takeaway and solution values, the generators), so recheck only
those. Must fix 3 is behaviour (accessibility): the builder's own check is enough.
