# Tools v2: AP® Physics 1 Oscillator lab (brief and build notes)

Status file for the v2 rebuild of `physics/tools/oscillator-lab.html` (Premium; rollout row 79, group P, wave 17).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-oscillator-lab.md`; lean process (one builder
for Fluids tank, Collision lab and this one). Branch `claude/tools-v2-phys-lean2`. NOT merged: one independent review
(with a physics accuracy check) comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/oscillator-lab.js`: Explore rewritten (the system picker, the variable picker and its sliders,
  Play, the x, v and a graphs and the energy bars gone); Test yourself (the drill and its figures) unchanged; the art
  helpers stay for the figures. `.css`: the `.ol2` rules added.
- `physics/assets/tools/math/oscillator-lab.js`: depth only (more masses, spring constants, lengths, periods,
  amplitudes; What changes the period also asks ×25, ×1/9 and ×1/16). One wording fix found on the way: a quantity
  in the denominator made a quarter as large was written "√(1/4) = 2.00" in the worked solution; it now reads
  "1/√(1/4) = 2.00" (and the same for every factor). The model's `step`, `measure`, `period` are unchanged.
- `physics/data/pages.json`: `"kit2": true` on oscillator-lab.
- Tests: `scripts/test/apphys-tool-oscillator-lab.test.mjs` (new: pool depth for every kind, no "a 8").
- Sweep: `scripts/tools-v2/phys-oscillator-lab-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
PhET Masses and Springs and Pendulum Lab (pull the mass and let go, a period timer; known, not opened this round), the
strip chart recorder on a cart and the sand pendulum (classroom demos, known). Taken: drag and let go (no Play), a
stopwatch for the period, the pen and paper tape as the x against t graph that is part of the picture. What ours adds:
the trace's spacing is the period you can see change, and the cause line names what changed and what did not.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Spring (opens here) | purpose, Show me how; Mass (− 0.50 kg +), Spring Soft / Stiff, Set up Track / Hanging on the picture; the wall, the coil spring, the cart with brass blocks, the pen and the paper tape running under it (lines 0.5 s apart, "earlier ↓"), the rest line, the stopwatch; cause line; Start over | the cart's knob (drag and let go, ±0.20 m; ±0.12 m hanging; each arrow key pulls a step farther and lets go); − and +; Soft / Stiff; Track / Hanging | top bar; tabs |
| Explore, 2 Pendulum | Bob Light / Heavy and On Earth / Moon / Mars on the picture; the clamp, the string, the bob, a ruler of the length, the tape under the bob, the stopwatch | the bob's knob (drag and let go, up to 15°); the ruler's knob (quiet, 0.50 to 2.00 m); Bob; On | top bar; tabs |
| "?" | Show me how, how the picture is drawn (the tape, both formulas, the small angle model, the stopwatch), keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (five kinds), unchanged | "Kind of problem" | Explore in the top bar |

## The one idea and the screens
Mass and stiffness set a spring's period (length and g a pendulum's); how far you pull it does not.
1. **Spring.** "Pull the cart and let go: what sets the period?" ("Pull the mass down and let go" when hanging). Cause
   line: "m 0.50 kg + k 20 N/m → T = 2π√(m/k) = 0.99 s → amplitude 0.12 m changes nothing"; after a change: "m 1.00 kg
   + k 20 N/m → period 0.99 → 1.40 s". The stopwatch counts from the release and stops after one full swing, showing
   the period. A change of mass or spring lets it go again from the same pull, so the new spacing follows the old one
   on the tape.
2. **Pendulum.** "Pull the bob and let go: what sets the period?" "L 1.00 m + g 9.80 m/s² → T = 2π√(L/g) = 2.01 s →
   the bob and the swing change nothing". The tape runs just under the bob at the same paper speed for every length.

The motion is x = A cos(2πt/T) from the release (cart 0.25 kg plus 0.25 kg blocks; springs 20 and 80 N/m; g 9.8,
1.62, 3.71 m/s²). The pen adds each frame's drawn position to the tape, so the spacing of the trace is measured from
the drawing (the sweep checks it within 1%). Reduced motion: letting go draws the tape's whole window at once.

## What is on screen in Explore (1440, Spring)
Outside the picture: 2 tabs, purpose (9 words), Show me how, the cause line (3 or 4 pills), Start over. On the picture:
3 choice groups, the wall, the spring and its k label, the cart with blocks and wheels, the pen arm, the tape with
its lines, the trace and the rest line, "earlier ↓", "lines 0.5 s apart", the stopwatch and its label, "rest
position", one knob.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Systems Spring ↔, Spring ↕, Pendulum | Tabs Spring (Track / Hanging) and Pendulum |
| Drag the mass or bob; Play; Release again | Drag and let go; it swings at once; Start over |
| Mass, k, amplitude, length, angle sliders | Mass − / +, Soft / Stiff springs (20, 80 N/m), the pull itself; the ruler's knob; the bob's pull up to 15° |
| Planet picker | On Earth / Moon / Mars (Jupiter stays in Test yourself) |
| Pendulum mass slider | Bob Light (0.10 kg) / Heavy (1.00 kg) |
| x, v and a graphs | The tape is the x against t graph; v and a graphs dropped from Explore (Where speed and acceleration peak, and Read an x–t graph, in Test yourself; "?" says where each is largest); logged |
| Energy bars (K, U) | "?" and Test yourself (Energy at a point); logged |
| Slow motion checkbox, the numbers panel | Dropped (the stopwatch and the cause line carry the numbers); logged |
| Large angles (to 60°) and their longer period | The pull stops at 15° in the small angle model; "?" says a real pendulum is about 0.4% slower there; logged and in needs-author |
| Drills, ids `oscillator-lab:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Depth (different problems / different final answers to 4 significant figures, over 3000 seeds; the test asks 300 and 100)
period 2223 / 133, change 951 / 115, points 916 / 129, energy 736 / 347, graph 2877 / 108.

## Accuracy
T = 2π√(m/k) for the horizontal and the hanging spring (the hanging one oscillates about the point stretched mg/k);
T = 2π√(L/g) in the small angle model; x = A cos(2πt/T). The sweep checks on every state: the cart, mass or bob drawn
where x puts it and the pen on it; the trace's crossings of the rest line one period apart on the tape's scale; the
stopwatch (elapsed time, then the period); the cause line's period. `--frames`: a real drag, release and 4.5 s of
frames in each tab.

## Decisions made for the owner
1. The x against t graph is the paper tape under the cart (and under the bob); v and a graphs leave Explore.
2. Energy bars, slow motion and the numbers panel leave Explore ("?" and Test yourself keep the ideas).
3. The pendulum uses the small angle model of the equation sheet and stops at 15°; the old large angle option is gone.
4. Two springs (20 and 80 N/m) and 0.25 kg steps of mass replace the sliders; Jupiter leaves the planet choice.
5. A change of mass, spring, length, bob or planet lets it swing again from the same pull.
6. The hanging spring is a choice in the Spring tab (Track / Hanging); its tape runs sideways.

## Checks (2026-12-22)
Sweep, all ten widths light and dark: 82 states and 970 checks per width, 0 failures (the dark runs assert the
page is dark). `--frames` at 390 and 1440: 5170 and 4547 frames (a real drag, release and 4.5 s in each tab), 0 failures. Perf, CPU ×4 at 390 and 1440, a full drag of the main
control: median frame 16.7 ms, p95 33.4 ms or less. `node --test scripts/test/apphys-*.test.mjs`: 171 pass; content
check 0 failing; `build-apphys.mjs --check` clean; `check-site` and `check-weight` clean; `check-legibility` on the three
pages: no findings; `check-tool-use` with a local copy of its list (the three pages added): one of each event per
visit, frame v2, nothing under automation.

## Review fixes (2026-12-22)

Review: `docs/tools-v2-reviews/phys-lean2-review-2026-12-22.md` (BLOCK, five must fixes; this tool had must fix 1).

- **Must fix 1, Read an x-t graph.** Given values print every figure they have (`fg`: 1.25 s stays 1.25, 0.20 stays
  0.20), so "k = 4π² × 0.60 / 1.25² = 15.2 N/m" holds as written; the marked time prints exactly (0.9375 s), and the
  v_max line shows 2π × A / T. The same rule now runs through the other kinds: f = 1/T is worked from the printed T
  ("1/0.700 = 1.43 Hz"), K = E − U from the printed E and U and v from that K, and the factor 1/3 prints as a fraction
  (0.33 × 0.60 would not give 0.200). Keys are unchanged (the exact values, within the cells' tolerance).
- **Should fixes.** "the amplitude of the oscillation"; g changes by taking the pendulum to another planet "where the
  gravitational field strength g is one ninth as large as before"; pendulum periods in What changes the period are
  0.60 s or more (no 2 cm strings). Phone: the Spring cue sits to the knob's right ("Drag, let go"), clear of the
  choice pills. Hanging: the stopwatch sits by the pen's end of the tape, next to the spring and the mass, and "rest
  position" is shown at rest (right of the knob where there is room, just above the mass on a phone).
- **Suggestion taken: an energy meter** on the Track spring, left of the tape: two bars, K and U as shares of ½kA²,
  from the drawn motion (U/E = cos²φ, K/E = sin²φ), no numbers. All U at the ends, all K passing the rest position.
  Not on the hanging spring or the pendulum (their potential energy includes gravity; a two-bar meter would blur it).
  "?" says what it shows.
- **Tests** (`scripts/test/apphys-tool-oscillator-lab.test.mjs`): over 5000 seeds the graph kind's period, amplitude,
  k line, v_max line and marked time hold as printed (T = 1.25 s drawn over 100 times); What changes the period's new
  period and frequency lines hold, pendulums are 0.60 s or more and the old wording is gone; over 3000 seeds Period's
  1/T and Energy's E − U and v lines hold.
- Seen, not fixed (pre-existing, not in the review): after some changes during a run the tape's oldest segment can
  run a short way past the tape's bottom edge for a frame.

Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 179 pass; `check-apphys-content` 0 failing;
`build-apphys --check`, `check-site` and `check-weight` clean; `check-legibility` on the three pages clean; the
sweeps at 390 and 1440, light and dark, 0 failures.
