# Tools v2: AP® Physics 1 Lab design (brief and build notes)

Status file for the v2 rebuild of `physics/tools/lab-design.html` (Premium; rollout row 89, group P, wave 21). Standard:
`docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-lab-design.md`; lean process (one builder for Lab design,
Rotation lab and Scaling drills). Branch `claude/tools-v2-phys3`. NOT merged: one independent review (with a physics
accuracy check) comes first. Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/lab-design.js`: Explore rewritten (`explore2`); Test yourself (the drill and its bench figures)
  unchanged. `.css`: the `.ld2` rules added.
- `physics/assets/tools/math/lab-design.js`: `bench` (the Explore benches: readings, axis pairs, fits, slips) added; the
  drill deepened (six slips per experiment, the pulley's fifth graph, shorter variable names in two option lists).
- `physics/data/tools/lab-design.json`: the intro. `physics/data/pages.json`: `"kit2": true`.
- Validator `scripts/lib/apphys-tool-checks/lab-design.mjs`: an independent simulation of each new slip.
- Tests `scripts/test/apphys-tool-lab-design.test.mjs`: pool depth, the slips' effects, the Explore bench (real data
  scatter, straight pairs give back the hidden value, every slip moves the result the way it says), keys by length.
- Sweep `scripts/tools-v2/phys-lab-design-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
QuarkNet's linearizing guide (T against √L, T² against L; known as text), Pivot Interactives (reading off a real
apparatus; known), PhET Curve Fitting (a best fit line that follows the points; known). None was opened this round.
Taken: the axis choices as the control that straightens the curve, the reading taken off the drawn apparatus, the least
squares line. Ours adds: each reading is a timed run the picture plays back with the time measured, the points keep
their identity and slide when an axis changes, and a Mistakes tab that slides the same readings to where a slip puts
them.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Straighten (opens here) | purpose, Show me how; the bench (pendulum on a clamp stand with a meter stick and a photogate, or a cart on a 5° track with a gate at the bottom, or a spring with a hanger of 50 g masses and a gate) with "set L", "measure T", the photogate timer; graph paper on a clipboard with the points, the axis name buttons, the best fit line, its slope and the quantity; cause line; Start over | the setting: drag the bob, the cart or the hanger (or its knob; arrow keys), let go to take a reading; Pendulum / Ramp / Spring (quiet chips); Take 6; the axis buttons (tap to cycle L, √L, L² and T, T²) | top bar; tabs |
| Explore, 2 Mistakes | the same bench at one setting with the slip drawn on it; eight readings already taken; the right line (grey) and the slip's line (red) with a two line key | No mistake and three slips per bench (on the paper); the bench chips | top bar; tabs |
| "?" | Show me how, how the bench works, your readings (a table per bench), keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (six experiments), unchanged | "Experiment" | Explore in the top bar |

## The one idea and the screens
Plot the right quantities and the readings fall on a straight line whose slope means something.
1. **Straighten.** "Plot it so the readings make a straight line." Cause line: "set L → measure T → 2 points: 3 make a
   line", then "T against L → the points curve → tap an axis name", then "T² against L → straight, slope 4.06 → g =
   4π²/slope = 9.73 m/s²". Takeaway (after six readings on a straight pair, or after an axis tap that straightens):
   "Square the period, plot it against length, and the slope gives g." (ramp: the time and the acceleration; spring:
   the spring constant, and the line misses the origin because of the spring's own mass).
2. **Mistakes.** "See what a measuring slip does to the result." "Big swing → steeper → g 9.06 m/s² → too small". A slip
   that adds the same amount to every reading moves the line but not its slope; one that scales them changes the slope.

Every reading comes from `bench.reading`: the setting scatters by its scale's error (1.5 mm, 1 g), the time by the
release and the gate (2 ms), rounded to the photogate's 1 ms; repeat readings differ slightly. The run is played back
with that very time (one swing, one bounce, the run to the gate). Axis ranges are fixed per bench and axis pair, so a
new reading never rescales the paper. Slope and quantity to 3 significant figures.

## What is on screen in Explore (1440, Straighten)
Outside the picture: 2 tabs, purpose (8 words), Show me how, the cause line (3 pills), Start over. On the picture: 3
bench chips, Take 6, the apparatus with 3 labels (set, measure, photogate timer) and the timer, the knob; the
clipboard with the points, 2 axis buttons, the tick numbers, and (once straight) the line with 2 labels.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Experiment picker (6 benches) | 3 bench chips in Explore; Atwood, pulley and buoyancy (and the stretched spring) in Test yourself and "?" |
| Variable slider, Take a reading | Drag the setting on the picture; letting go takes a timed reading |
| Take 6, Clear data | Take 6 on the bench; Start over |
| Bench and Graph views | One screen: bench beside the paper (stacked on phones) |
| Plot choice select | The axis name buttons (tap to cycle) |
| Best-fit line button | The line draws itself on a straight pair with 3 readings |
| Data table | "?": Your readings |
| Pendulum: vary the bob's mass or the release angle | "?" (period independent of mass, slightly longer above about 15°); Mistakes: Big swing; Test yourself's slips |
| Instrument scatter note | "?" |
| Drills, ids `lab-design:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged (deeper pools) |

## Depth (3000 seeds per experiment; the test asks the floors)
Every experiment: 3000 different problems of 3000 (data scatter), 549 to 2073 different results from the slope (ramp
898, spring 868, Atwood 1660, pulley 2073, pendulum 549, buoyancy 684), six slips each with all three effects (too
large, too small, unchanged), each slip's effect checked by an independent simulation in the validator. Keys: no
variable, instrument or graph key is the only longest option more than half the time (the pendulum and buoyancy
variable names were the longest every time, the pulley's graph too; fixed with shorter names and a fifth graph).

## Accuracy
T = 2π√(L/g) with the small angle series (8° release, so g from the slope is about 0.2% low, honestly so); d = ½at²
from rest with a = 0.97 g sin 5° (a low friction cart); T = 2π√((m + m_s/3)/k) for a spring of 30 g, k = 20 N/m (the
intercept on T² against m is real data, the slope still 4π²/k). Slips and their effects: offsets leave the slope,
scale errors change it, a large release angle lengthens every period. The sweep checks on every state and frame: one
drawn point per reading at its place, the line and its printed slope and quantity are the least squares fit's, no line
on a curved pair, the timer never past its reading, the slip's points and printed result, the cause line.

## Decisions made for the owner
1. Explore keeps three benches (pendulum, ramp, spring oscillating); Atwood, pulley and buoyancy stay in Test yourself.
2. The spring bench times oscillations (T² against m) rather than the old static stretch (which is already straight).
3. Each reading is a timed run played back on the picture; Take 6 runs six of them in a row.
4. The best fit line draws itself on a straight pair (no button); curved pairs say "the points curve".
5. A Mistakes tab (three slips per bench) shows what a slip does to the slope and the result.
6. The pendulum's mass and angle variables leave Explore (to "?", the Big swing slip and Test yourself).
7. Test yourself gets six slips per experiment (was three), the pulley a fifth graph, shorter variable names.

## Checks (2026-12-23)
See the round's commit message and the checks section of `docs/tools-v2-phys-scaling-drills-brief.md` (one run for
the three tools).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/phys3-review-2026-12-23.md`.
- Must fix 1: Atwood slip "tilt" now reads "tilted 2° downhill toward the pulley" and is keyed too large, with the physics
  in its explanation. `scripts/lib/apphys-tool-checks/lab-design.mjs` simulates a = [mg + (M_total − m)g sin 2°]/M_total.
- Must fix 2: `sqrtm|T` is a line on the spring bench (`ref: 'm|T2'`). `bench.analyse` fits the twin pair on the same
  readings; the graph, the cause line, the screen reader title and the live text print, for example, "k = 20.9 N/m, a little high" and
  "T² against m gives 20.0". The takeaway and "?" say why (the spring's own mass).
- Should fixes: ramp "From the front" 8 cm (matches the drawn bar) and its chip label above the ramp; takeaway per pair;
  spring scale leaves room for the 0.45 kg stack, "measure T" above the gate; pendulum g varies by place (Test yourself
  answers: hundreds of distinct values); Test yourself figure uses a row of the table (no "m = 52 g").
- Tests: three new cases in `scripts/test/apphys-tool-lab-design.test.mjs` (tilt by hand simulation and the validator
  catching the old key; √m line numbers from the plotted data; pendulum depth).
