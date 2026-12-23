# Tools v2: AP® Macroeconomics AD-AS lab (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/adas-lab.html` (Premium, rollout row 126, group E, wave 19).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-adas-lab.md`. Branch `claude/tools-v2-macro1` (with Multiplier lab and Policy chain; the
first econ tools on the kit), cut from `claude/tools-v2-all`. Waiting for the independent review; not merged.

## The one idea, three screens
**A shock moves AD, SRAS or LRAS; the short run opens a gap; nominal wages close it in the long run.** One main
control per tab:
1. Short run: drag AD, SRAS or LRAS on the graph (or tap a drawn cause); the crossing moves and the gap against LRAS
   shows (CED 3.7 to 3.9).
2. Long run: in a gap with no policy, time runs and nominal wages move SRAS back to full employment (3.10).
3. Phillips curve: the same AD and SRAS moves seen as a move along SRPC or a shift of SRPC (5.2), shown once the
   `phillips` context is served (Unit 5).

## Research (rule 10)
From the plan, not reopened (lean process): EconGraphs short run fluctuations (drag the curve, the equilibrium
follows), the McGraw Hill AD-AS graphing exercise (as text: what to avoid, buttons beside the graph), PhET for scrubbing a
time process. Took: the curve grabbed on the graph itself, the old curve kept faint with subscript 1, the long run as a
time knob with Play.

## The design
A drawn town beside the AD-AS graph (stacked on a phone), tied number for number to the drawn crossing: a factory
whose lit windows and smoke grow with real GDP, a job center whose queue is one person per point of unemployment, a
shop's price level board, cars on the road, and in the long run a wage board on the factory gate. Each number is read
off the drawn crossing on every frame (teaching values in "?").
- **Short run.** Knobs ride AD and SRAS at the same height and LRAS at its foot (quiet); a drag is continuous and
  snaps to the nearest whole step on release, as the exam draws shifts; arrow keys move one step. Six drawn causes as
  tiles on the town: Confidence falls, Confidence rises, Oil shock, Cheaper oil, New technology (LRAS one step and
  SRAS two, so the economy stays at its new full employment), Spending boom. A cause adds one step to where the
  economy is, so causes stack. While a curve moves its own label waits; at rest E2, PL2 and Y2 are marked and the gap
  is shaded and named (the name sits wherever no graph label is). "Back to full employment" resets.
- **Long run.** Recessionary or Inflationary gap (two buttons on the town); the time knob on the picture and Play: the
  wage board moves, SRAS glides until it meets AD on LRAS; E1 (full employment), E2 (the short run, kept faint) and E3.
  The takeaway at the end: back at full employment on its own, only the price level changed.
- **Phillips curve.** The AD-AS graph and the Phillips curves side by side (stacked on a phone), the same AD and SRAS
  knobs; point A where SRPC meets LRPC, point B the economy; SRPC shifts the opposite way to SRAS.
- Cause line from the drawn state: the cause, each curve that moved and its way, real GDP and the price level, the gap
  (a phone: the pressed tile names the cause, moved curves share one pill, two rows at most).

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (7 to 9 words), Show me how, the cause line (2 to 5 pills). On the
picture: Short run: 6 cause tiles, the town (3 number signs), the graph with up to 6 curve labels, 4 axis marks and 2
point labels, 3 knobs, the gap's name, the reset. Long run: 2 gap buttons, the town with the wage board, the graph,
the time knob with Now and Long run, Play. Phillips: two graphs, 2 knobs, A and B.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Short run (opens here) | The cue "Tap a cause, or drag AD" | AD, SRAS, LRAS knobs: shift that curve; a tile: that cause; Back to full employment: reset; "?": help; Show me how: three callouts | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Long run | The cue "Drag time forward" | Time knob or Play; Recessionary or Inflationary gap | Tabs |
| Explore, Phillips curve | The cue "Drag AD or SRAS" | AD and SRAS knobs; Back to full employment | Tabs |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (five kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every old kind and record id kept (`adas-lab:<context>:<step>`; graph steps
  `adas-lab:<context>:graph`), plus a new kind **Long-run growth (LRAS)** in the shocks context (cause → LRAS which way,
  the graph step, full-employment output, the price level with AD unchanged). `?seed=` and `#quiz` kept.

## Pool sizes (`scripts/test/apmacro-tool-macro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Short-run shocks | 64 | 60 | 4 (AD or SRAS, each way: all come up) | 4 |
| Long-run growth | 1,491 | 60 | 18 (the "which other change" step varies) | 4 |
| Gaps in numbers | 1,256 | 500 | 232 | 150 |
| Long-run self-adjustment | 112 | 60 | 4 (the long-run price level step: higher, lower, the same) | 4 |
| The Phillips curve link | 60 | 60 | 6 | 4 |
Was 17 causes (one wording each) and 48 gap answer sets. Now 33 causes with two wordings each, 13 growth causes with two
openings, more gap sizes and rates. Length: for every choice step the key is the only longest option at most 33% of the
time and the only shortest at most 36% (the test caps both at 40%); the gap options are one length ("Recessionary gap",
"Inflationary gap"), the adjustment options were evened out.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| "Choose a shock…" dropdown of 16 causes | Six drawn causes on the town; all 33 causes in Test yourself (Short-run shocks) |
| AD and SRAS handles under the graph | Knobs on the curves themselves (same keys); LRAS added |
| Run the long run | The Long run tab's time knob and Play |
| Stack shocks (More options) | Causes add to where the economy is: tap one after another |
| Mark the gap and A, B, C (More options) | Always marked once the curves rest (E1, E2, E3; A and B on the Phillips curves) |
| AD-AS and Phillips tabs on a phone | The Phillips curve tab (stacked on a phone) |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. New technology moves LRAS one step and SRAS two, so the economy lands on its new full employment with a lower price
   level (needs-author `macro-lean1-v2`).
2. A drag snaps to whole steps on release (the exam's shift); the drawn town reads the crossing continuously.
3. A growth kind (LRAS) added to Test yourself, since Explore now moves LRAS.
4. The town's numbers are teaching values for an invented economy, said in "?".
5. The old curve is drawn faint and solid, not dashed (no ghost shapes), with its exam label (AD1).

## Build notes
- `macroeconomics/assets/tools/adas-lab.js`: `explore()` (three tabs), `quiz()` (drill, five kinds); `window.__adx` for
  the checks. `adas-lab.css`: `.adx-*` (Explore), `.adl-qfig` (drills).
- `macroeconomics/assets/tools/math/adas-lab.js`: 33 `SHOCKS` with `texts`, `GROWTH` and `genGrowth`, `state(a, s, l)`
  with the LRAS shift, phillips long run for both directions of expected inflation.
- Shared, opt in, used by all three tools (AP® Micro copies them): `ApMacroTools.kit2` (a copy of `ApHugTools.kit2`)
  and `ApMacroTools.econ` in `macroeconomics/assets/tools/mac-tools.js` (graph, map, knob, spread, boxes); the build's
  `t.kit2` branch in `scripts/build-apmacro.mjs`; `"kit2": true` on the three pages. The no-repeat block is unchanged.
- Validator `scripts/lib/apmacro-tool-checks/adas-lab.mjs` (its own cause table for the new causes and growth).
- Sweep: `scripts/tools-v2/macro-adas-lab-sweep.mjs` on `macro-lean-sweep-lib.mjs` (16 states).

## Checks run (2026-12-23, 2 core container, other agents running)
- Sweep at 390 and 1440, light and dark: 40 states, 750 checks, 0 failures each (also 768 and 1024 while building).
  After the states: a real drag of AD one step left, frames during the glide (no E2 until rest), the oil tile, the long
  run played to the end.
- Perf (CPU x4, a continuous AD drag): 390 median 16.7 ms, p95 33.4 ms; 1440 median 16.7 ms, p95 50.0 ms.
- Group checks: see `docs/tools-v2-apmacro-policy-chain-brief.md` "Checks run".

## Not done, and what I am not happy with
- The town is simple (flat buildings); the queue's people are small on a phone.
- The Phillips curves show B without its own axis marks (the renderer marks equilibria, not points).
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/macro1-review-2026-12-23.md` (BLOCK; both must fixes were in the other two tools).
- S5: self-adjustment leaves out the nominal wage and expected-inflation causes (`NO_SELF`), the Phillips kind leaves
  out the nominal wage causes (`NO_PH`; it keeps expected inflation, which its long-run step is about). The validator
  fails a wage or expected-inflation cause in self-adjustment.
- S8: Gaps in numbers ties cyclical unemployment to the output gap: same sign, 0.3 to 0.8 of the gap in percent
  (Okun's rule of thumb is about a half); more rates (0.6, 0.7, 0.9, 1.4, 1.6, 1.8) keep 232 answer sets. The validator
  checks the tie.
- S9: Long-run growth has 18 causes (health, people working longer, robots, fast internet, mines running dry,
  infrastructure crumbling, less schooling added), two wordings each. The rote "full-employment real GDP" step became
  "Which other change would also shift LRAS right/left?": another growth cause against a short-run AD shifter, a
  short-run SRAS shifter and a growth cause the other way. The wrong options leave out every cause a reader could argue
  builds capital (government spending, interest rates, investment, wages, subsidies), so there is no second defensible
  answer; the validator checks each option against its own tables. "AD shifts right only" became "Only AD shifts" (the
  left key was the only shortest 38% of the time). Floor 60 problems, 4 answer sets.
- S10: the self-adjust `unemp` step ("back at the natural rate" on every problem) became "compared with before the
  shock, the price level is…": higher or lower after an AD shock, the same after an SRAS shock, against "still rising
  every year". Two openings keep the pool above 60 with the smaller cause list. Floor 60 / 4.
- S11: on a phone the SRAS knob rides at height 4 (7.7 wide), clear of the SRAS labels at the top of the curve
  (`ApMacroTools.econ.knob` takes a level function).
- S14: the axis marks' subscripts (u with subscript N, Y with subscript F, PL with subscript 2) are set 11 px and
  dropped 4 under a 13 px letter in `ApMacroTools.econ.graph` (the renderer draws both at 12 px); marks keep 23.5 px
  apart on the y axis. Fixed in the shared econ, so AP® Micro copies the fixed version.
- S15: the queue is one person per whole point (floor): 5.5% shows 5; "?" says so.
- S17: the LRAS knob has an "LRAS" tag on hover, focus or a drag (adas-lab.css), never at rest (it sat on AD2's label).
- S18: an AD drag at 1440 with CPU x4 had a p95 frame of 50 ms. The town is three layers written only when they change
  (scenery, the counted things, the three signs), the graphs and the overlay are written only when they change, and the
  knobs move only when their value or the graph moved, before the frame's svg writes (each knob paint read the layer's
  size and forced a layout). Measured before the container got busy: p95 50.0 to 33.3 ms (median 16.7). Later runs
  under a load average near 5 on 2 cores scattered from 33 to 100 ms for the old and the new code alike; the layout
  reads during the same drag fell from 670 to 503.
- Shared: `ApMacroTools.econ.boxes()` now returns both axis titles too (S13).
- Checks: `node --test` on the apmacro tool tests and the depth test (52 pass), the apmacro content check, both builds
  `--check`, check-site, check-weight, check-legibility on the three pages, and this sweep at 390 and 1440, light and
  dark (0 failures).

### Recheck fixes (2026-12-23)
- N2: "Personal income taxes are cut / rise" left the short-run AD wrong options of the growth "also" step (a
  supply-side reader can argue a tax cut raises labor supply); five AD shifters stay each way. The validator's
  `ARGUABLE` list (taxes, government spending, interest rates, business expectations, subsidies, per-unit taxes,
  regulation, wages) fails any of them as an option, and the depth test checks 1,500 seeds.
- N5: self-adjustment says "No further fiscal or monetary policy is used" (a fiscal cause no longer reads as a
  contradiction).
- N6: Gaps in numbers keeps the actual unemployment rate at 2% or more (the validator checks it).

