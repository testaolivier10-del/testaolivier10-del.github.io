# Tools v2: AP® Physics 1 Fluids tank (brief and build notes)

Status file for the v2 rebuild of `physics/tools/fluids-tank.html` (Premium; rollout row 73, group P, wave 17).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-fluids-tank.md`; lean process (one builder for
three physics tools: this one, Collision lab and Oscillator lab). Branch `claude/tools-v2-phys-lean2`. NOT merged:
one independent review (with a physics accuracy check) comes first. Decisions made for the owner are also one line
each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/fluids-tank.js`: Explore rewritten (the five scene picker, its sliders, the Forces and Graph
  views gone); Test yourself (the drill and its figures) unchanged; the old drawing helpers stay for the figures.
  `.css`: the `.ft2` rules added; the old dark theme rule fixed (it never matched).
- `physics/assets/tools/math/fluids-tank.js`: depth only (more materials, sizes and depths; blocks as well as cubes in
  Buoyant force; "an 8 cm cube"); a third step on Hole in a tank, `range` (where the jet lands, record id
  `fluids-tank:flow:range`). The Explore physics (`settle`, `sim`, `submerged`, `pressure`, `pipe`, `hole`) unchanged.
- `scripts/lib/apphys-tool-checks/fluids-tank.mjs`: reads blocks and "An", checks the new range step.
- `physics/data/pages.json`: `"kit2": true` on fluids-tank.
- Tests: `scripts/test/apphys-tool-fluids-tank.test.mjs` (new: pool depth for every kind, no "a 8").
- Sweep: `scripts/tools-v2/phys-fluids-tank-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs` (one additive
  line: the `.ft2-sub` and `.cl2-sub` subscripts are skipped by the 11 px text rule, as `.pl2-sub` was).

## Research (rule 10), from the plan
PhET Buoyancy and Density and Under Pressure / Fluid Pressure and Flow (known; not opened this round), The Physics
Classroom fluids pages (known). Taken: lowering a block into a pool on a spring scale with the water level answering
(PhET's scale), a pressure gauge on a probe, a pipe whose narrow part you squeeze. What ours adds: the scale's reading
is the cause line's subtraction written out (weight − buoyant force), the water pushed aside is drawn as the band the
level rose by, and a light block's string goes slack exactly where the buoyant force reaches its weight.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Buoyancy (opens here) | purpose line, Show me how; the lab: tank of liquid on a bench, a stand with a spring scale, the object on a string, force arrows F_g, F_b, scale (or floor, or hand) with labels, the start level tick and "water rose x cm"; Object and Liquid choices on the picture; cause line; Let go; Start over | the hook's knob (drag down to lower, up to lift; keys up and down); Object: Wood block, Ice cube, Aluminum block, Hollow ball; Liquid: Water, Light oil, Salt water; Let go (the string is released: it falls, bobs, settles) which becomes Hang it on the scale; after Let go the knob is your hand on the object (hold it under or up; let go and it moves) | top bar; tabs |
| Explore, 2 Pressure | a tall tank kept full by a tap, a probe on a rod with its dial, a depth ruler, a hole in the side and its jet landing on the floor | the probe's knob (0 to 1.60 m deep); the hole's knob (quiet, 0.10 to 1.50 m above the floor); Liquid | top bar; tabs |
| Explore, 3 Flow | a full pipe that narrows, dye streaks moving at the local speed (100× slow motion, said on the picture), gauges on the wide and the narrow part, speed arrows | the narrow wall's knob (2.0 to 6.0 cm); the wide part's speed (quiet, 0.5 to 2.0 m/s) | top bar; tabs |
| "?" | Show me how, how the picture is drawn (equations, densities, the slow dye), keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (eight kinds, figures), unchanged apart from depth | "Kind of problem" | Explore in the top bar |

## The one idea and the screens
An object floats once it has pushed aside its own weight of liquid: F_b = ρ_liquid V_under g = F_g.
1. **Buoyancy.** "Lower the block into the water: when does it float?" The tank is 40 × 25 cm inside, so the water
   rises by the volume under ÷ 0.10 m² (a band above the start level tick). The scale reads F_g − F_b. Cause line,
   as printed (ice cube in water): "40% under: buoyant force 2.01 N → scale 4.60 − 2.01 = 2.59 N"; slack (wood block): "50% under: buoyant force
   4.90 N → = weight 4.90 N → string slack: it floats". Let go: "It floats once it has pushed aside its own weight
   of water." (or "It sinks: …", "It hovers: …"). While it moves the cause line has no numbers ("Moving: buoyant force
   more than weight → rises"); the arrows' labels follow every frame.
2. **Pressure.** "Move the probe down: how does pressure grow?" Gauge ρgh on the dial; "0.60 m deep → ρgh 5.9 kPa →
   with the air 105.9 kPa". The jet leaves at √(2gh) and lands v√(2y/g) out (labels "v 4.85 m/s", "1.39 m out").
3. **Flow.** "Squeeze the pipe: what happens to the water?" "area 25% of the wide part → speed 1.00 → 4.00 m/s →
   pressure 200 → 192.5 kPa". P₁ is 200 kPa (absolute) so the narrowest pipe at the fastest flow still reads 40 kPa.

Every printed force is rounded to 0.01 N first and every sum is made of the rounded numbers (scale, floor, hand), so
what is printed always adds up. Arrows use one scale per object and liquid, set so the largest force (weight, or the
buoyant force fully under) fits, and so the weight arrow stays in the picture when the object sits on the floor.

## What is on screen in Explore (1440, Buoyancy)
Outside the picture: 3 tabs, purpose (9 words), Show me how, the cause line (2 or 3 pills), Let go, Start over. On
the picture: wall, bench, tank and liquid, stand, clamp, spring scale with its pointer and reading, string, object,
2 to 3 force arrows with labels, the start level tick and its label, the Object and Liquid choices, one knob.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Scenes Float or sink, Spring scale, Pressure, Pipe flow, Hole in a tank | Tabs Buoyancy (float and scale together: the scale is how you lower it), Pressure (pressure and the hole), Flow |
| Drop it in, Push it under, drag the object | Let go (from the scale), then drag the object (your hand holds it under; let go and it rises) |
| Lower the object (hook depth) | The hook's knob, the main control |
| Object and fluid dropdowns | Object and Liquid choices on the picture |
| Probe depth; water level and hole height | The probe's knob; the hole's knob (the tank is kept full by a tap: the level does not change) |
| Speed in the wide part, narrow diameter | The wide part's speed (quiet) and the narrow wall (main) |
| Rise of the narrow end (Bernoulli with height) | Test yourself (Bernoulli problems rise up to 3 m) and "?"; logged |
| Views Tank, Forces, Graph (F against depth, P against depth, energy per volume bars) | Force arrows on the object; the graphs dropped (the scale's reading and the gauge are the graph's numbers); logged |
| Drills, ids `fluids-tank:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged; one new step id `fluids-tank:flow:range` |

## Depth (different problems / different final answers to 4 significant figures, over 3000 seeds; the test asks 300 and 100)
density 2956 / 1279, pressure 324 / 178, buoyant 1720 / 124, float 378 / 264, apparent 378 / 358, continuity 440 / 203,
bernoulli 1064 / 554, hole 555 / 195. Changes: 8 more materials (balsa, maple, paraffin wax, copper, lead, glass,
titanium, zinc); cubes of 2 to 40 cm; blocks a × b × c for the buoyant force; more depths, tank heights, pipe
diameters and speeds; the hole at any 5 cm step and its landing distance.

## Accuracy
F_b = ρVg; floating fraction ρ_object/ρ_liquid; P = P_atm + ρgh with P_atm = 100 kPa (the drill's 1.0 × 10⁵ Pa);
A₁v₁ = A₂v₂; P + ½ρv² constant in a level pipe; v = √(2gh) at a hole; landing x = v√(2y/g); g = 9.8 m/s². Densities
(kg/m³): wood block 500, ice 917, aluminum 2700, hollow ball 1000 overall; water 1000, light oil 800, salt water 1025.
The plan's "oil about 900" stays the model's light oil 800 (the drill's figures key on it). The sweep checks on every
state: the printed sums, each arrow's length against its printed force, the drawn surface at H₀ + V_under/A, the
object inside the tank, the floating share ρ_o/ρ_f, the gauge ρgh, the jet's landing point, continuity and Bernoulli,
the cause line's numbers; `--frames` checks every frame of a fall in each object and of a hand drag.

## Decisions made for the owner
1. Five scenes become three tabs; the spring scale is how the object is lowered (float and scale on one screen).
2. The rising pipe leaves Explore (its effect is small at drawn scale); Test yourself keeps it.
3. The force, pressure and energy graphs are dropped; the arrows, the scale and the gauges carry the numbers.
4. The pressure tank is kept full by a tap, so the hole's speed is √(2gh) for the level shown.
5. Dye in the pipe is drawn 100 times slower than the water (said on the picture and in "?").
6. P₁ in the pipe is 200 kPa (was 150) so no setting gives a negative pressure.
7. A third step on Hole in a tank: where the jet lands (new record id `fluids-tank:flow:range`).
8. The cause line says "weight" and "buoyant force" in words; the arrows keep F_g and F_b.

## Checks (2026-12-22)
Sweep, all ten widths light and dark: 121 states and 1428 checks per width, 0 failures (the dark runs assert the
page is dark). `--frames` at 390 and 1440: 2095 and 1575 frames (a fall of each object, a hand drag), 0 failures. Perf, CPU ×4 at 390 and 1440, a full drag of the main
control: median frame 16.7 ms, p95 33.4 ms or less. `node --test scripts/test/apphys-*.test.mjs`: 171 pass; content
check 0 failing; `build-apphys.mjs --check` clean; `check-site` and `check-weight` clean; `check-legibility` on the three
pages: no findings; `check-tool-use` with a local copy of its list (the three pages added): one of each event per
visit, frame v2, nothing under automation.

## Review fixes (2026-12-22)

Review: `docs/tools-v2-reviews/phys-lean2-review-2026-12-22.md` (BLOCK; this tool had must fixes 3 and 5).

- **Must fix 3, Buoyant force.** The step label and the mistake's why say "block" for a block and "cube" for a cube;
  the stray comma before "(ρ = …)" is gone.
- **Must fix 5, the moving cause line.** The forces set the acceleration, not the direction of motion. The model's
  `motionWords(Fg, Fb, v, a)` gives the comparison ("weight more than buoyant force", "buoyant force more than
  weight", or "in the air: only its weight") and what the object does, from the simulation's own v and a: "moving down,
  speeding up", "moving up, slowing down", "moving down, the water's drag slows it" (when the weight-buoyancy difference
  points along the motion), "at rest for an instant, about to move up". "sinks" and "floats" are kept for where it ends.
  The sim now exposes `acc()`.
- **Should fixes.** The picture names the liquid ("oil rose 0.3 cm", "salt water level"); the purpose is "Lower it
  into the liquid: when does it float?"; the tour says "the deeper the object". The hook stops 1.2 cm above the liquid
  as it stands with the object all under, so the spring scale is always in air; the string is long enough that the
  object is still all under there, and the F_g arrow no longer reaches the bench. The hook knob's screen reader text
  gives the object's height above the liquid while it is in the air. Hole in a tank asks "and where does the jet
  land?". The pressure ruler has a tick every 0.1 m and "0.5 m", "1.0 m", "1.5 m" left of the wall.
- **Tests** (`scripts/test/apphys-tool-fluids-tank.test.mjs`): 5000 seeds of Buoyant force (block or cube words, no
  stray comma), Hole in a tank's stem; every frame of five let-go runs (wood above water and salt water, ice in oil,
  aluminum, the ball) checks the moving words against v and a·v, covering the cases the old line got wrong, and the
  page uses `motionWords`.

Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 179 pass; `check-apphys-content` 0 failing;
`build-apphys --check`, `check-site` and `check-weight` clean; `check-legibility` on the three pages clean; the
sweeps at 390 and 1440, light and dark, 0 failures.
