# Tools v2: AP® Precalculus Polynomials and rationals (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/poly-rational.html` (Premium, rollout row 128, group G, wave 23).
Lean process: built 2026-12-23 with Vectors and matrices on branch `claude/tools-v2-pcalc3`; waiting for the
independent review. Plan: `docs/tools-v2-plans/pcalc-poly-rational.md`. Decisions are also in
`docs/tools-v2-owner-log.md`; contested points in `docs/apprecalc-needs-author.md` ("pcalc-lean3-v2").

## The ideas (three tabs, one idea each)

1. **Zeros and ends:** each factor (x − a)ᵐ of a polynomial puts a zero at a; odd m crosses (flattening for m ≥ 3),
   even m touches and turns back; between two consecutive zeros the graph turns (its rate of change changes sign);
   the leading term decides both ends.
2. **Asymptotes and holes:** a factor on top makes a zero, a factor left below makes a vertical asymptote (each side
   with its own one-sided limit), a factor on both lines cancels to a hole.
3. **Far ends:** far from 0 only the leading terms matter: bottom degree higher gives y = 0, equal degrees the ratio of
   the leading coefficients, one more on top a slant line, two or more no line.

Owner's bar: zeros with multiplicity (cross or bounce drawn), end behavior from the leading term, rate of change between
zeros, vertical asymptotes against holes, horizontal and slant asymptotes from degrees, limit notation for end behavior
and near asymptotes, drawn so the factored form and the graph match.

## Research (rule 10)

From the plan (lean process; read as text in the plan, not opened this session): Desmos polynomial graphing and the
rational card sort (zeros dragged on the axis: taken, as pins on a ruler under the paper so the knob never covers the
crossing it controls), GeoGebra multiplicity of zeros (cross, touch, flatten: taken as the ×1, ×2, ×3 choice with the
shape and the label at the zero), PhET Graphing Quadratics (labels on the point itself: taken).

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Zeros and ends" (opens here) | purpose line, "Start from" picker (5), "+ Zero", Show me how; graph paper with the formula card (each factor in its color, the current one underlined, "leading term 0.5x³"), "Make a negative" under it, the curve (blue rising, orange falling), a dot per zero in its factor's color with "×2 touches" / "×1 crosses", a ring at each turn, arrows and limits at both ends; a wooden ruler with one pin per factor; cause line | drag a pin (loud; arrow keys by 0.5, Shift 2): its zero moves; tap a pin (or Enter): the chooser ×1 ×2 ×3, Remove, ✕ (Escape closes); "Make a negative/positive" flips a; "+ Zero" adds a factor (up to 5) | tabs; "Explore" in the top bar |
| Tab 2 "Asymptotes and holes" | the same paper; poles in the factor's color with an arrow on each side, the current pole's two one-sided limits, hole rings with (x, y), "zero" labels, y = c or the slant line; the ruler is the sign strip (+ blue, − orange) | drag a pin; tap it: Top, Bottom, Both, ×1 ×2 (not for Both), Remove, ✕; "+ Factor" | tabs |
| Tab 3 "Far ends" | the same paper; the asymptote line, the end limits in limit notation, "top degree 2, bottom degree 1" in the card | zoom knob on the ruler (x reaches ±6 to ±600, log; arrow keys); "Zoom out" on the paper plays it and ends on the takeaway; "Start from" (4 degree cases) | tabs |
| "?" sheet | Show me how, how the features are read from the factors, what you see, keys | close or Esc returns | |
| Test yourself | the shared drill, eight kinds | as every AP® Precalculus drill | "Explore" |

## Design notes

- **One color per idea:** each factor's own color (violet, teal, magenta, olive, brown) in the formula, on its pin, its
  zero dot, its pole and its hole; rising blue and falling orange on the polynomial (the same pair as the other precalc
  tools); asymptote lines thin, solid, grey; the sign strip blue for f > 0 and orange for f < 0.
- **The knob never covers the shape:** the pins ride a ruler under the paper, aligned with their zeros; a thin guide in
  the factor's color joins pin and axis while it is dragged.
- **Animated changes:** a new multiplicity, a factor moved to the other line, a removed or added factor, a flipped a or a
  new preset re-hangs the curve (the old and new graphs blended over 0.32 s) and the y scale eases to the new range; a
  drag is live, and the scale settles after it. Reduced motion: a short cross fade.
- **Numbers:** positions in halves (1.5), hole heights exact (5/3), asymptotes as the formula prints them (y = 0.5x +
  0.5); limits written lim with x→2⁻ under it (picture) or inline (cause line).
- **Cause lines:** "(x − 2)² → zero at x = 2 → multiplicity 2: even → touches and turns back"; "(x − 1) below →
  vertical asymptote x = 1 → lim x→1⁻ f(x) = ∞ → lim x→1⁺ f(x) = −∞"; "(x + 2) on both lines → cancels → hole at (−2,
  5/3)"; "top degree 2, bottom 1 → one more on top → slant y = 0.5x + 0.5"; "leading term −0.5x³ → degree 3 (odd), a <
  0 → up on the left, down on the right".
- **Takeaways:** after ×1, ×2 and ×3 have each been chosen (tab 1), after Top, Bottom and Both (tab 2), at full zoom
  (tab 3).

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Factors each with a color (formula, pin, dock, tables) | kept: formula card, pins, the features in the factor's color |
| Pins on the x-axis, dragged or arrow keys (key `apprecalc-poly-rational-pin`) | pins on the ruler under the paper (same key) |
| Dock: Zero / Asymptote / Hole, multiplicity, Remove | the chooser on the picture at the pin: ×1 ×2 ×3 (tab 1); Top / Bottom / Both, ×1 ×2 (tab 2); Remove |
| "+ factor" | "+ Zero" / "+ Factor" beside the picker (up to 5) |
| Leading coefficient slider (−3 to 3, behind More) | "Make a negative / positive" on the paper; the size of a is the preset's (the y scale follows); logged |
| Presets (hole, cubic, touch, quartic, ha, asym, double, slant) | all kept, each on the tab it teaches, plus flat and quintic (tab 1) and endZero, endEqual, endGrow (tab 3) |
| Curve broken at asymptotes, cross or touch, VA arrows both sides, open circles, HA or slant line, sign chart | kept (the sign chart is the ruler in tab 2; asymptote lines solid instead of dashed) |
| Caption, Why, Formulas and tables | the cause line for the current factor; the rest in "?" |
| Test yourself: drill, 6 contexts, ids `poly-rational:<context>:<step>`, `?seed=`, `#quiz` | kept, plus `rates` and `slant` |

## Practice depth (counted by `scripts/test/apprecalc-tool-poly-rational.test.mjs`, 4000 seeds; floors in the test)

| Kind | What varies | Problems | Answer sets | Floor |
| --- | --- | --- | --- | --- |
| zeros | 3 zeros in −4..4, multiplicities, a ±1..3; new step f(0) | 3401 | 1190 | 2000 / 800 |
| rates (new, 1.4) | 3 real zeros, one squared sometimes, a, the interval [p, q], which gap | 3740 | 490 | 2000 / 350 |
| end | 2 to 4 factors, multiplicities 1 to 3, a ±1..4, a (c − x) factor half the time | 3857 | 72 | 2000 / 60 |
| ha | the degree relation (a third each), coefficients b ±1..8 over d 1..5, constants | 3886 | 61 | 2000 / 50 |
| slant (new, 1.11) | ax² + bx + c over (x − p), a ±1..3, b and c −6..6, p −4..4 | 3228 | 698 | 2000 / 500 |
| rzeros | zero, hole, asymptote −4..4, a; which of four intervals' statements is true; at the hole, the asymptote or the zero | 3083 | 1354 | 1500 / 250 |
| va | zero and asymptote −5..5, power 1 to 3, a ±1..4; new step: the zero | 1968 | 440 | 1500 / 350 |
| hole | hole, zero, asymptote, a | 2021 | 1392 | 1500 / 1000 |

Quality checks in the same test (2000 seeds per kind): the key is never the only longest or only shortest option in
more than 40% of problems (worst: ha `compare` 33%), no option's verdict sets it apart from the rest, no misprinted forms,
no calculus words. Every choice step's other options are judged false by the validator
(`scripts/lib/apprecalc-tool-checks/poly-rational.mjs`): crossing words from the multiplicity, the rates statement from
a dense scan of the gap (one sign, one turn), the sign statements from a scan of each interval, no two limit options with
the same value. Typed answers: the slant line accepts any equal expression (2x + 3, 3 + 2x, (4x + 6)/2, 2(x + 1.5)) and
refuses the function typed back and the quotient's first term alone; fractions and three decimals rounded or cut.

Fixed on the way (the review's lessons): the end-behavior steps had a words option ("As x gets large, f(x) gets
large") that was also true and graded wrong: removed, all options are limits now; the same in `ha` `lim`. The
`rzeros` sign step always keyed the middle interval (the only bounded one, so the shortest): now four statements, one
true, on any interval. The `zeros` `pass` key was the longest or shortest half the time: four options of balanced
length. `va` and `end` limit options got a number option of the key's sign so ∞ and −∞ are not told apart by length.

## Decisions made for the owner

- Three tabs: Zeros and ends, Asymptotes and holes, Far ends (the zoom tab is new).
- Pins on a wooden ruler under the paper, not on the axis, so a knob never covers the zero it controls.
- The leading coefficient's size comes with the preset; Explore flips only its sign (the y scale follows the function).
- Asymptote lines solid and thin (the tools v2 no-dash rule), in Explore and in the drill's figure.
- The rising/falling colors on the polynomial show the rate of change between zeros; turns are rings labeled "turns".
- The takeaway of tabs 1 and 2 shows once every multiplicity (or place) has been chosen.
- Drill: two new kinds (`rates` under polynomial-rates, `slant` under equivalent-representations), new steps f(0) in
  `zeros` and the zero in `va`; the words options of the end-behavior steps removed.

## Checks

Sweep `scripts/tools-v2/pcalc-poly-rational-sweep.mjs`: 46 states per width and theme (every preset of each tab with
each factor current, the chooser open, a flipped, four zooms per far-ends preset, two holes) plus first visit, "?",
#quiz and a real tap that opens the chooser, ×2 ×3 ×1 to the takeaway and Escape. See the Checks line at the end of
this file for the counts of the run handed in.

## Not done, and what I am not happy with

- The pictures are graph paper on a desk, as the other precalc tools; no drawn rope or stakes.
- On a phone the formula card and the paper share 430 px; the limit labels at the lower ends can sit over the curve
  (painted with a paper-colored outline).
- No real phone and no screen reader pass; only the 390 and 1440 sweeps.

Checks line (run handed in, 2026-12-23): sweep at 390 and 1440, light and dark: 184 states, 2932 checks, 0 failures;
`apprecalc-tool-poly-rational` 9 tests pass (all 73 apprecalc tool tests pass); `check-apprecalc-content` 0 failing;
`build-apprecalc --check` and `build-apcalc --check` clean; `check-site` OK; `check-weight` within budget;
`check-tool-use` (local copy of the list) reports frame v2, one event of each kind, nothing under automation;
`check-legibility` on the page clean. Every Test yourself kind opened in a browser at 1440 with a wrong answer: figure,
feedback, no console errors.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/pcalc3-review-2026-12-23.md` (BLOCK, one must fix here, M4).

- **M4, the sign button:** "Make a negative" read as the English article. It now names the number in front: "Make 0.5
  negative", "Make −0.25 positive" (screen reader: "The number in front is 0.5 …"). Sweep check: the button's text is
  "Make <a> negative|positive" for the a drawn, in every Zeros state.
- **rzeros sign step (should 1):** the hole now cuts the line too, so there are four intervals and four statements,
  each interval named once (one true, three false; the hole still does not change the sign, as the "why" says). Node
  test: four distinct intervals in 600 problems; the validator refuses an interval printed twice.
- **rzeros "at" step (should 2):** the x asked about is the hole, the asymptote or the zero at random, with a "why" for
  each wrong pick in each case. Node test: all three keys appear and none is the key half the time; the validator
  judges the key from the function at that x.
- **Slant step (should 12):** a leading "y =" is read away when y is not a variable (in the model, which only this page
  loads): "y = 2x + 1", "y=2x+1" are accepted, "y = 2x + 2" still refused. Node test on 60 problems.
- **Chooser (should 8):** the choices never fold into "More (3)" (`data-ls-allchips`, the studio's own opt-out); on a
  phone the heading hides and the buttons narrow so Holes' seven choices fit one row at 390. Sweep check: no More chip,
  one row, both widths.
- **390 layout (should 9):** Zoom out goes under the formula card when the card reaches it (Far ends, as the sign
  button sits in Zeros and ends); when both ends go the same way one label says it for both, "lim x→±∞ f(x) = −∞", and
  an end label that finds no room near its end tries the middle of the paper after every other label is placed (the
  review's −0.25(x + 3)(x − 1)³ now shows both ends); the "Drag" chip under the first pin is gone (the first-visit cue
  says it, and the chip was clipped under the ruler). Sweep check: both ends named in every Zeros state.
- **Trailing zeros (should 11):** an approximation keeps its three places (≈ 1.120); exact values stay short (5/3, 0.5).

Checks line (fix round, 2026-12-23): sweep at 390 and 1440, light and dark: 184 states, 2936 checks, 0 failures;
`apprecalc-tool-poly-rational` 10 tests pass; `check-apprecalc-content` 0 failing; `build-apprecalc --check` and
`build-apcalc --check` clean; `check-site` OK; `check-weight` within budget; `check-legibility` on the page clean.
