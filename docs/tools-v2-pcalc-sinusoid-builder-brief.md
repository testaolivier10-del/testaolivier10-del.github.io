# Tools v2: AP® Precalculus Sinusoid builder (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/sinusoid-builder.html` (Premium, rollout row 120, group G, wave 20).
Lean process: built 2026-12-18 with the unit circle and the exponential and log lab on branch
`claude/tools-v2-pcalc-lean1`; waiting for the independent review. Plan: `docs/tools-v2-plans/pcalc-sinusoid-builder.md`.
Decisions for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## The one idea

A sinusoid that fits a periodic situation is set by four things you read off the data: the midline, the amplitude,
the period and the shift. One screen, one main control (the peak), two quiet controls on the same idea.

## Research (rule 10)

From the plan (lean process): Desmos Ferris wheel modelling (the scene beside its graph on one vertical scale: taken),
PhET Trig Tour (time running in the scene and on the graph together: taken as "Run the clock"), GeoGebra sinusoid
fitting (handles at the peak and midline, no sliders: taken). What ours adds: the measured points turn green as the
curve passes through them, so "fits the data" is seen point by point, and the cause line names which reading of the
data set which number.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore (opens here) | purpose line, Situation picker, Show me how; the scene (Ferris wheel, tide at a harbour wall, weight on a spring, thermometer through a day) beside graph paper with the measured points, your green curve, the midline, brackets for a and the period, the coloured formula and a count of points on the curve; the cause line; sin / cos; Run the clock | PEAK knob (loud): up and down sets a, sideways sets when the peak comes; NEXT PEAK knob: sideways sets the period; MIDLINE knob: up and down sets d; keys on each (arrows, Shift four steps); Situation: a new scene, the curve back to its start; sin / cos: the same curve written the other way (only c changes); Run the clock: the scene moves in time and the cursor walks the graph (reduced motion: a quarter cycle per press) | "Explore" in the top bar |
| "?" sheet | Show me how, the situation's story, how a sinusoid is built, the five key points of one cycle of the real situation, the keys | close or Esc returns to the same state | |
| Show me how | four callouts: peak, next peak, midline, Run the clock | | closes in place |
| Test yourself | the shared drill (unchanged): five kinds, Question n of m, Check, Hint, Show the answer, the finished card | | "Explore" |

## Design

- **Picture:** a panel with the situation drawn (sky, grass, an A-frame Ferris wheel with eight gondolas, the rider's
  green; a stone harbour wall with a painted depth gauge, water with waves and a moored boat; a beam, a coil spring and
  a brass weight beside a ruler; a thermometer under a sky that turns to night, with the sun or moon and a clock);
  graph paper beside it (below it on a phone). The scene's marked point (seat, water line, weight, thermometer top) is
  always the real value at the clock's time; on a wide screen a level line joins it to the graph.
- **Main control:** the peak (`K.handle`, cue key `apprecalc-sinusoid-builder-fit` kept). The next peak and midline
  knobs are quiet (small, no pulse) until needed.
- **Animates:** the curve follows the knobs; points turn green (they grow a little); Run the clock moves the wheel,
  the tide, the spring or the day and walks the cursor; a new situation or form fades in.
- **Cause line:** a count first ("4 of 9 points fit:"), then the last change: "peak 20 m above the midline → a = 20 +
  peak at t = 5 → c = −2.5"; "next peak 10 min later → period 10 → b = 2π/10 = π/5"; "midline at 25 m → d = 25".
- **Takeaway:** when every point is on the curve: "h(t) = 20 sin(π/5(t − 2.5)) + 25 fits every point: midline 25,
  amplitude 20, period 10."
- **Outside the picture:** the purpose line (12 words), the picker, Show me how, the cause line, sin / cos, Run the
  clock: 3 controls and the link.

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Four scenes as chips | Situation picker |
| One slider plus a "which parameter" choice (cue key `apprecalc-sinusoid-builder-fit`) | gone: the three knobs set every value; the cue key is the peak's |
| Handles on the graph (peak, midline, next peak) | the same three, the peak loud |
| Brackets, coloured formula, points turning green | kept |
| Play | Run the clock |
| "your wheel" ghost on the Ferris wheel | dropped from the picture (the curve and the points carry it); logged |
| Why, Details (key points, sine or cosine, the answer) | "?" (key points of the real situation, the form note); sin / cos is a quiet toggle |
| Test yourself, ids `sinusoid-builder:<context>:<step>`, `?seed=`, `#quiz` | unchanged |

## Practice depth (counted by `scripts/test/apprecalc-tool-sinusoid-builder.test.mjs`, distinct problem texts in 4000 seeds)

| Kind | What varies | Different problems |
| --- | --- | --- |
| transform | sine or cosine, a (with sign), b as π/q or a whole number, c, d | 2520 |
| context | Ferris wheel (also by frequency), tide, spring; heights, periods, start | 1075 |
| points | situation, which two of the five key points | 898 |
| rate | situation, which quarter interval | 1881 |
| table | a, d, period, start, offset | 1728 |

No change to the generators was needed: every kind already had hundreds to thousands of genuinely different problems.
The test also proves each Explore situation can be fitted exactly on the knobs' steps, in sine and in cosine form.

## Decisions made for the owner

- The peak knob carries the next peak with it (the period does not change) and the midline knob carries both peaks
  (the amplitude does not change): the knobs ride, as the function lab's round pin does.
- On a phone the scene is above the graph with its own vertical scale (a Ferris wheel 40 m across does not fit beside
  the graph at the graph's scale); on a wide screen they share one scale and a level line.
- The shortest period a knob allows keeps the two peaks at least 48 px apart on the screen.
- Axis numbers under a knob or the peak's tag are hidden while covered.
- The Ferris wheel's dashed "your wheel" ghost is not drawn (the curve and the green points show the fit).

## Checks

The sweep `scripts/tools-v2/pcalc-sinusoid-builder-sweep.mjs` (shared checks in `pcalc-lean-sweep-lib.mjs`, Premium
answered yes in the test only): 34 states per width and theme (every situation: opening, fitted in sin and in cos with
the clock part way, the peak at the left edge, the shortest and longest periods, a tall amplitude, a low midline; the
clock run to its end), first visit, "?" and #quiz. One width per process at all ten widths, light and dark: 680 states,
10780 checks, 0 failures (scene 67 to 87 percent of the tool). Nine states at 820 and 1280 failed a first probe and
passed 300 ms later ("second look": a knob measured mid relayout, or a label 3 px close to the tag); listed by the
sweep. `apprecalc-tool-sinusoid-builder` tests 6 pass (one new: depth and exact fits).

## Not done, and what I am not happy with

- On a 360 px phone the temperature graph is crowded (17 points) and labels sometimes sit away from their bracket.
- The tide's boat is a simple shape; no gulls or harbour detail beyond the wall.
- No real phone, no screen reader pass, no real students; the independent review is next.

## Review fixes (2026-12-18)

Review: `docs/tools-v2-reviews/pcalc-lean1-review-2026-12-18.md` (pass, should fixes only). Done:

- Should 6: the rate kind's wrong option explanation now uses the guide's wording ("over equal steps in t, the
  successive average rates of change increase / decrease").
- Should 7: the "?" keyboard line names the three handles on the graph (the sliders are gone).
- Should 8: the temperature clock shows minutes (t = 14.4 reads 14:24), and the sun's path is as tall as the panel
  allows, so at 2 pm the sun is high.
