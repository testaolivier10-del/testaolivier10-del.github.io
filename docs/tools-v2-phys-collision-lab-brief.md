# Tools v2: AP® Physics 1 Collision lab (brief and build notes)

Status file for the v2 rebuild of `physics/tools/collision-lab.html` (Premium; rollout row 77, group P, wave 17).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-collision-lab.md`; lean process (one builder
for Fluids tank, this one and Oscillator lab). Branch `claude/tools-v2-phys-lean2`. NOT merged: one independent
review (with a physics accuracy check) comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/collision-lab.js`: Explore rewritten (sliders, Crash, the time slider, the bar and graph
  panels gone); Test yourself (the drill, its figures and the bar chart builder) unchanged; `cart()` kept for the
  figures. `.css`: the `.cl2` rules added.
- `physics/assets/tools/math/collision-lab.js`: depth only. Momentum or energy? draws from 44 situations (the 7
  original ones first and unchanged, then 37 more of the same kinds told with other objects); `run`, `outcome` and
  the other generators unchanged.
- `physics/data/pages.json`: `"kit2": true` on collision-lab.
- Tests: `scripts/test/apphys-tool-collision-lab.test.mjs` (new: pool depth for every kind, no "a 8", the situations
  and both answers of Momentum or energy?, the variety of bar charts).
- Sweep: `scripts/tools-v2/phys-collision-lab-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
PhET Collision Lab (drag the balls' velocity arrows, momentum vectors live; known, not opened this round), Pivot
Interactives air track footage (known), The Physics Classroom momentum pages and their momentum bar charts (known).
Taken: the velocity arrow's tip as the handle, the air track and gliders, the before / after bar charts (here drawn as
arrows tip to tail, so the total is where the last arrow ends). What ours adds: the ledger shows before and after the
moment an arrow is set (no need to run it first), the kinetic energy beside each row, and an Impulse tab where the
stiffness of a bumper changes the pulse's shape but never its area.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Collide (opens here) | purpose, Show me how; the ledger (before and after rows: A's arrow, B's arrow tip to tail, the total under them, p and K printed); the air track with gliders A (red) and B (blue), brass blocks, bumpers, the center of mass marker; velocity arrows; time bar "t = … s of … s", Watch it; cause line; Start over | each glider's velocity arrow tip (−1.5 to 1.5 m/s, steps 0.1; keys left and right); Bumpers: Velcro, Rubber, Spring; − and + beside each glider's mass (0.25 to 1.00 kg); the time bar (any moment); Watch it (real time, slowed 10 times while the bumpers touch); Back to the start (shown when the time bar is not at the start; the arrows and the blocks are set at the start) | top bar; tabs |
| Explore, 2 Explode | the same, the gliders touching with a squeezed spring and a pin | the squeeze knob right of glider B (0.5 to 4.0 cm; drag left to push B in); − and + masses; time bar; Watch it | top bar; tabs |
| Explore, 3 Impulse | the force on the glider against time graph (axes fixed while the stiffness changes); glider A and the end stop's long spring bumper; a stiffness slider with six notches | stiffness knob (50 to 1600 N/m; softer to stiffer); A's speed arrow (quiet, 0.4 to 1.4 m/s); − and + mass; time bar (the graph draws up to the moment shown); Watch it | top bar; tabs |
| "?" | Show me how, how the picture is drawn, keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (eight kinds, the bar chart builder), unchanged | "Kind of problem" | Explore in the top bar |

## The one idea and the screens
The total momentum is the same before and after every collision; kinetic energy is not always.
1. **Collide.** "Crash two gliders: what stays the same?" Cause line: "p before 0.400 → sticky → both 0.40 m/s, p after
   0.400 → K lost 0.080 J". Takeaway after Watch it: "Momentum is kept; 0.080 J of kinetic energy went into the Velcro
   as heat and sound." (springs: "… with spring bumpers kinetic energy is kept too"; apart: "They never meet").
2. **Explode.** "Let a spring push two gliders apart." "p before 0 → A −0.424 kg·m/s + B +0.424 = 0 → spring
   0.270 J → K 0.270 J". The lighter glider leaves faster; the center of mass stays put.
3. **Impulse.** "Change the bumper: what stays the same?" "contact 0.157 s, peak 10.0 N → area: impulse 1.000 N·s
   left → p +0.500 → −0.500 kg·m/s". Takeaway: "A stiffer bumper: a shorter, harder push, but the same area, so the
   same change in momentum."

Momentum is printed to 0.001 kg·m/s and energy to 0.001 J; the after row is rounded so its two parts add up to the
printed total, which equals the before total (masses are multiples of 0.25 kg and speeds of 0.1 m/s, so the before
momenta are exact). One momentum scale per ledger, zooming out at once only when a value needs it.

## What is on screen in Explore (1440, Collide)
Outside the picture: 3 tabs, purpose (6 words), Show me how, the time bar with its name, Watch it, the cause line (4
pills), Start over. On the picture: the ledger card (2 rows: name, p, K, 3 arrows each), the Bumpers choice, the air
track and 2 gliders with blocks and bumpers, the center of mass marker and label, 2 velocity arrows with labels and
knobs, 4 mass buttons with 2 mass labels.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Velocity sliders, drag a cart | The velocity arrows' tips |
| Mass sliders | − and + brass blocks (0.25 kg steps) |
| Bounce e slider (0 to 1) | Bumpers: Velcro (e 0), Rubber (e 0.5), Spring (e 1); logged |
| Collision / Explosion mode, spring energy | The Explode tab, the squeeze (energy ½kx², k = 600 N/m) |
| Bumper stiffness, F against t view | The Impulse tab (the stiffness is its main control) |
| Crash, Reset, Time slider | Watch it, Start over, the time bar; Back to the start |
| p and K bars (before vs now) | The ledger (before and after, at once) with K printed; K bars dropped |
| Center of mass | The marker on the track |
| Drills, ids `collision-lab:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Depth (different problems / different final answers to 4 significant figures, over 3000 seeds; the test asks 300 and 100)
sticky 2575 / 1628, onefinal 2853 / 1354, explode 1975 / 1596, ke 2805 / 2338, impulse 2735 / 564, cm 2649 / 1609,
choose 1506 different pairs from 44 situations (momentum keyed about half the time; the test asks 40 situations and
a 30 to 70% split), bars 801 problems with at least 40 different charts. Only Momentum or energy? needed more.

## Accuracy
Conservation of momentum with zero net external force on the air track; final velocities from the coefficient of
restitution e (0, 0.5, 1); J = area under F(t) = Δp; KE lost to the bumpers. The run is the model's closed form
(bumper springs of 1500 N/m, so even the fastest head-on crash squeezes them less than their 6 cm; the Impulse end stop
has a 24 cm spring bumper, enough for the softest spring). The sweep checks on every state and every frame of Watch
it: the printed sums (A + B = total before and after, after total = before total, K lost = K before − K after, K after
= the spring's ½kx² in Explode), each ledger arrow's length against its printed momentum, the gliders never closer
than the squeezed bumpers allow, the velocity arrows against the drawn velocities, the drawn pulse's area against the
printed impulse (2%), the cause line's numbers.

## Decisions made for the owner
1. The bounce slider becomes three bumpers (Velcro, Rubber 0.5, Spring); in-between values stay in Test yourself.
2. Before and after are shown at once in a ledger of arrows (tip to tail) instead of bars that fill during the run.
3. The kinetic energy bars are dropped; K before and after are printed on the ledger rows.
4. Speeds and masses are set at the start of a run only (Back to the start brings the knobs back).
5. The Impulse tab bounces the glider off a spring on the end stop (J = 2mv), with fixed graph axes per mass and speed.
6. Momentum or energy? gets 37 more situations of the same seven kinds (the original seven first, unchanged).

## Checks (2026-12-22)
Sweep, all ten widths light and dark: 88 states and 1034 checks per width, 0 failures (the dark runs assert the
page is dark). `--frames` at 390 and 1440: 5970 and 5936 frames (Watch it in each tab, an arrow drag), 0 failures. Perf, CPU ×4 at 390 and 1440, a full drag of the main
control: median frame 16.7 ms, p95 33.4 ms or less. `node --test scripts/test/apphys-*.test.mjs`: 171 pass; content
check 0 failing; `build-apphys.mjs --check` clean; `check-site` and `check-weight` clean; `check-legibility` on the three
pages: no findings; `check-tool-use` with a local copy of its list (the three pages added): one of each event per
visit, frame v2, nothing under automation.

## Review fixes (2026-12-22)

Review: `docs/tools-v2-reviews/phys-lean2-review-2026-12-22.md` (BLOCK; this tool had must fixes 2 and 4).

- **Must fix 2, Momentum or energy?** A situation can carry its own explanation (a third field in CHOOSE). The carts
  pushed apart by a spring name the spring's stored elastic energy; the cannon (now "at rest") the gunpowder's chemical
  energy; the firework the explosive's chemical energy; the rocket stage the energy of the separation; the nucleus the
  nuclear energy released. "muscles" stays only where a person pushes. Keys unchanged.
- **Must fix 4, Explode takeaway.** From the model's `explodeTake(mA, mB)`: equal masses "leave at the same speed";
  unequal ones "the lighter one moves faster".
- **Pre-existing should fixes.** Impulse: a setup is drawn again until the cart's change in speed and its final speed
  are 4 m/s or less (depth over 3000 seeds now 745 problems / 338 final answers). Is KE conserved?: the momenta before
  and after print the same to 3 figures, an elastic collision prints the same K before and after, and "K went down by
  K₀ − K₁ = ΔK" is the printed K before minus the printed K after (also in sticky and one final; one final's elastic
  cases print the same K).
- **Should fixes.** A "total" tag at the tip of each row's thin arrow (or "total 0" at the zero line), placed clear of
  the ledger's arrows. Impulse: "k 200 N/m" over the groove's middle, "softer" and "stiffer" under its ends, clear of
  the knob. The Collide takeaway says "became thermal energy (and sound)", the phrase Test yourself uses. Phone: the
  Collide cue sits above the knob, off glider A.
- **Tests** (`scripts/test/apphys-tool-collision-lab.test.mjs`): every CHOOSE situation and 4000 seeds of choose name
  the right source and keep "muscles" to people; `explodeTake` for equal and unequal masses and the page using it;
  over 4000 seeds the KE, sticky and one final worked lines hold as printed and impulse speeds stay at 4 m/s or less.

Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 179 pass; `check-apphys-content` 0 failing;
`build-apphys --check`, `check-site` and `check-weight` clean; `check-legibility` on the three pages clean; the
sweeps at 390 and 1440, light and dark, 0 failures.
