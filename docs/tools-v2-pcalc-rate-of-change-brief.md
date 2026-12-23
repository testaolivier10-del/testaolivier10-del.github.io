# Tools v2: AP® Precalculus Rate of change (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/rate-of-change.html` (free, rollout row 118, group G, wave 20).
Lean process: built 2026-12-22 with Symbolic steps and Polar graphs on branch `claude/tools-v2-pcalc2`; waiting for the
independent review. Plan: `docs/tools-v2-plans/pcalc-rate-of-change.md`. Decisions are also in
`docs/tools-v2-owner-log.md`; contested points in `docs/apprecalc-needs-author.md` ("pcalc-lean2-v2").

## The ideas (two tabs, one idea each)

1. **Equal intervals:** over equal intervals, slopes of the secant lines that rise mean the rate of change is increasing
   and the graph is concave up; falling slopes, concave down. Whether the function is increasing or decreasing is a
   separate question (the signs of the slopes): the cause line keeps the two apart, in precalculus words.
2. **Estimate on a secant:** a value read on a secant line is an overestimate where the graph is concave up on the
   interval, an underestimate where it is concave down.

Owner's bar: average rate as a secant slope over a drawn interval, rates of change of a rate (the four combinations of
"f increasing / decreasing" and "its rate of change increasing / decreasing"), concavity in AP® Precalculus wording, no
derivative words. The guide refuses the merged "increasing at an increasing rate", so the tool says "h is increasing
and its rate of change is decreasing" (needs-author).

## Research (rule 10)

From the plan (lean process; read as text in the plan, not opened this session): Desmos average rate of change (a secant
through two dragged points, the slope on it: taken, the slope is on the bar and in the cause line), GeoGebra concavity
and rates (secants over equal steps with slopes compared: taken as bars side by side), PhET Graphing Slope Intercept
(rise and run: taken as stopwatch ticks for equal steps). What ours adds: the situation itself drawn beside the graph at
the knob's input, and the change from one slope to the next drawn as an arrow between bars (the rate of a rate).

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Equal intervals" (opens here) | purpose line, situation picker, Intervals 2 / 3 / 4, Show me how; a card with the situation drawn (taxi and meter, ball and building, canal water, tea and thermometer, petri dish, typing gauge) showing the value at the start; a card of slope bars with arrows; graph paper with the curve, equal intervals as tinted bands with stopwatch ticks, each secant ramp in its color; cause line | start knob (loud, on the curve): the first interval's start; width knob (quiet, on the axis): every interval's width; Intervals: how many (a count that would not fit is disabled, never moving another control) | tabs; "Explore" in the top bar |
| Tab 2 "Estimate on a secant" | the situation card at the input; graph paper with the secant line, its ends, the region between curve and line tinted by concavity, the estimate (on the line) and the true value (on the curve) with the gap tinted over or under | input knob (loud, under the axis): between the ends; end knobs (quiet, on the curve) | tabs |
| "?" sheet | Show me how, how the rates are found, the table of the current intervals' rates, what you see, keys | close or Esc | |
| Test yourself | the shared drill, four kinds | as every AP® Precalculus drill | "Explore" |

## Design notes

- **Colors:** the function green; interval 1 to 4 blue, teal, orange, purple (ramp, band, bar and labels); rising slopes,
  concave up and overestimate amber; falling, concave down and underestimate blue; the secant line ink.
- **Bars:** heights from the slopes to scale with a zero line; an arrow from each bar top to the next, amber up or blue
  down; the card's title says "slopes: rising" (or falling, all equal, up and down). Values print to three decimals.
- **Cause lines:** wide: "slopes 14.7, 4.9, −4.9, −14.7 → h rises and falls + its rate of change is decreasing → concave
  down"; a phone shows "slopes falling" in place of the numbers (they are on the bars) and drops "is". Tab 2: "concave
  up on [1, 6] → graph below the secant line → an overestimate"; at an end: "exact"; where the concavity changes inside
  the interval: "graph crosses the secant line → over here" (no claim from concavity).
- **Animates:** bars grow when the count or the situation changes; knobs move the ramps and the gap live. Reduced
  motion: the bars at once.

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Six contexts in a picker | the same six, each drawn on its card |
| Secants over 2 to 4 equal intervals with slopes and bars, verdict | tab 1 (bars with arrows; the verdict in the cause line) |
| Drag the start point (cue key `apprecalc-rate-of-change-drag`) | the start knob, same key |
| Width slider in the panel | quiet width knob on the axis |
| Number of intervals | Intervals 2 / 3 / 4 beside the picker |
| Estimate: two ends and the input | tab 2: input knob under the axis, end knobs on the curve |
| Why, Details | "?" |
| Test yourself: 4 kinds, ids `rate-of-change:<context>:<step>`, `?seed=`, `#quiz` | kept; the concavity kind gained step `both` |

## Practice depth (counted by `scripts/test/apprecalc-tool-rate-of-change.test.mjs`, 6000 seeds; already deep)

| Kind | Problems | Answer sets |
| --- | --- | --- |
| aroc | 5736 | 3029 |
| estimate | 5761 | 5542 |
| concavity (+ step `both`) | 5962 | 442 |
| quadratic | 5597 | 218 (the rates do not depend on the constant term) |

Choice keys were the single longest option in 87% of choices (estimate's over or under, concavity, the quadratic's
pattern); the options were rewritten to even lengths and the test now holds that share under half.

## Decisions made for the owner

- "f is increasing and its rate of change is decreasing" in place of the refused merged wording (needs-author).
- The situation is drawn on its own card beside the graph (above on a phone), showing the value at the knob's input.
- The start opens with 3 intervals of a sixth of the domain each, so the start can be dragged at once.
- A count of intervals that would not fit is disabled rather than shrinking the width (one control never moves another).
- On a phone the cause line says "slopes rising" instead of the slope values (they are on the bars).
- The estimate's input stays between the two ends (no extrapolation in Explore).
- Test yourself: the concavity kind asks a fourth step, `both`; option wording evened out in three steps.

## Checks

Sweep `scripts/tools-v2/pcalc-rate-of-change-sweep.mjs`: 96 states per width and theme (every situation with 2, 3 and 4
intervals at the start, middle and end with short and wide widths; the estimate inside, at the ends, on concave up,
down and mixed intervals), first visit, "?" and #quiz; at 390 and 1440, light and dark: 388 states, 6184 checks,
0 failures. A real mouse drag (1440) and touch drag (390) of the start knob move it. `apprecalc-tool-rate-of-change`
5 tests pass.

## Not done, and what I am not happy with

- The situations are small drawings, not flagship scenes; the ball's building is decoration.
- On very flat curves (tea late on) the ramps lie almost on the curve and are hard to tell apart.
- Only the 390 and 1440 sweeps were run; no real phone, no screen reader pass.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/pcalc2-review-2026-12-23.md`. The split rate wording stays ("h is increasing and its rate
of change is decreasing"), as the course guide says.

- **S2, key length.** `means`: the key is "From x = a to x = b, h changes by an average of …" 42% of the time and "On
  average, h changes by … on [a, b]" otherwise; `ou`: the direction slip has a longer form half the time. By every count
  (markup, text, spoken text) the key is the only longest 40% (`means`) and 38% (`ou`) of the time (2000
  seeds), never the only shortest; the length test now checks both steps that way.
- **S7.** "11 − 9", not "11 − (9)": brackets only around a negative rate.
- **S8.** At 390 the ball card's tag no longer covers the ball: the ball is an obstacle, with tag places above it.
- **Scan for second true options.** An average rate of 0 (2% of `aroc`) made "a total change of 0" true too: b moves on
  until the rate is not 0. In `ou` and `conc` the direction slip ("increasing, so an underestimate"; "Concave up: h is
  increasing") carried the right verdict with a wrong reason when the two agreed: it now says the wrong verdict with a
  false picture ("the secant line lies below the graph"; "the values rise by smaller and smaller amounts"). Node test
  "only the key carries the right verdict".
- Checks: `apprecalc-tool-rate-of-change` 6 tests pass; sweep at 390 and 1440, light and dark: 388 states, 6184
  checks, 0 failures.
