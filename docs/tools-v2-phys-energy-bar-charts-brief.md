# Tools v2: AP® Physics 1 Energy bar charts (brief and build notes)

Status file for the v2 rebuild of `physics/tools/energy-bar-charts.html` (Premium; rollout row 62, group P, wave 17).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-energy-bar-charts.md`; lean process (one
builder for three physics tools). Branch `claude/tools-v2-phys-lean1`. NOT merged: one independent review comes first.
Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/energy-bar-charts.js`: Explore rewritten; Test yourself (the drill and its bar chart
  builder) unchanged. `.css`: the `.eb2` rules added.
- `physics/assets/tools/math/energy-bar-charts.js`: depth only (the object or vehicle a problem names, `WHO`, `VEH`);
  `sim`, `ledger` and the generators' physics unchanged.
- `physics/data/pages.json`: `"kit2": true` on energy-bar-charts.
- Tests: `scripts/test/apphys-tool-energy-bar-charts.test.mjs` (three new: pool depth, renamed objects, the Explore
  runs' energy account on every step).
- Sweep: `scripts/tools-v2/phys-energy-bar-charts-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
PhET Energy Skate Park (drag the skater onto the track, live bar charts; known), The Physics Classroom energy bar
charts (LOL diagrams: before, work, after; known), Pivot Interactives (real footage; known). Taken: dropping the skater
anywhere and live bars beside her; the system choice and the work bar from the LOL diagrams (Friction tab). What ours
adds: the bars are glass tubes of liquid on one scale, read straight from the model's energy account, so they always
add up; a bar below the line is work that left the system.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Skate park (opens here) | the half pipe at dusk, the skater, tubes K, U_g, total; cause line; Let go / Pause / Play; Start over | the skater's knob (above her head): drag along the pipe to choose her start, let go to ride; Track: Valley, Hill, Drop (quiet); Let go starts, Pause stops | top bar; tabs |
| Explore, 2 Spring | wall, spring, block, floor and ramp; tubes U_s, K, U_g, total | the block's knob (above it): drag back to squeeze 5 to 45 cm ("x 30 cm"); Let go | top bar; tabs |
| Explore, 3 Friction | smooth 35° ramp onto a rough floor; tubes K, U_g, thermal (or W_friction), total | the block's knob: start height 0.5 to 3 m; Floor in the system: Yes / No (quiet); Let go, Run again | top bar; tabs |
| Explore, 4 Lift | hoist tower, motor, cable, box, a building going up; tubes W_cable, K, U_g, total | the stop marker's knob: 2 to 10 m; Speed 0.5 / 1 / 2 m/s (quiet); Let go, Run again | top bar; tabs |
| "?" | how it works, how the picture is drawn, keys, Show me how | close or Esc | same screen |
| Test yourself | the drill (eight kinds, the bar chart builder), unchanged | "Kind of problem" on the stage | Explore in the top bar |

## The one idea and the screens
Energy moves between kinds and the total stays, unless a force from outside the system does work.
1. **Skate park.** "Drop the skater and watch the energy trade places." A 50 kg skater, no friction. Cause line: "At
   3.3 m up: gravitational 1.62 kJ + kinetic 0 J → total 1.62 kJ → 0.0 m/s". After a few swings: "With no friction
   the total never changes: kinetic and gravitational energy just trade places."
2. **Spring.** "Squeeze the spring and follow the energy." 1 kg, k = 300 N/m, no friction: U_s to K to U_g and back.
3. **Friction.** "Slide a block onto rough ground: where does the energy go?" 2 kg, μk = 0.40 on the floor. Floor in:
   a thermal tube fills and the total stays. Floor out: friction's work is a bar below zero and the total drops by it.
4. **Lift.** "Lift a box: the cable's work becomes energy." 40 kg; the cable speeds the box up and slows it at
   1.5 m/s²; the cable is outside the system. Cause line: "cable did 490 J → gravitational 470 J + kinetic 20.0 J →
   power 392 W".

Colours: kinetic vermillion, gravitational blue, spring pink, thermal red, work purple, total grey (light and dark).

## What is on screen in Explore (1440, Skate park)
Outside the picture: 4 tabs, purpose (8 words), Show me how, the cause line (a lead and 4 pills), Let go, Start over.
On the picture: the pipe, decks, skater, her knob, the Track chooser; the tube panel: 3 tubes with a number above and a
name under each, the zero line.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Scenes Skater, Launcher, Ramp, Lift | Tabs Skate park, Spring, Friction, Lift |
| Start height slider, Play, Reset, Time slider | Drag the object itself; Let go / Pause; Start over. The time slider is gone (the run plays live; Pause holds a moment), logged |
| Masses, ramp height, k, compression, μ, lifting speed | Each tab one main handle; lift speed and the track are quiet choices; masses, k and μ fixed and said in "?" (Test yourself varies them) |
| g 9.8 or 10 | 9.8 in Explore, said in "?" |
| System toggles (Earth, spring, surface) | The Friction tab's floor in or out (the system idea on one screen); the other tabs keep everything inside, said in "?" |
| Ghost start bars, "start + W = now" line, readouts | The tubes and the cause line (the total pill is start + W) |
| Drills, ids `energy-bar-charts:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Depth (pool sizes over 20000 seeds; the test asks 300 or more over 3000, and 5 stories for the object kinds)
ke 9881 (car, pickup truck, minivan, motorcycle, city bus, each with its own masses), work 19964 (crate, sled, box,
cart, toboggan), friction 15298, spring 11258, bars 1551 (7 situations), speed 16959 (skater, skateboarder, in-line
skater, BMX rider, scooter rider), height 15819 (block, puck, box, cart, brick), power 16868 (box, crate, bucket of sand,
pallet of tiles, bag of cement).

## Accuracy
K = ½mv², ΔU_g = mgΔy, U_s = ½kx², W = Fd cos θ, P = ΔE/Δt; g = 9.8. The model integrates in 1 ms steps and sets the
speed from the energy account, so start + work = now exactly (test: 600 frames of every Explore run, both system
choices). The sweep checks each tube's value against the model's ledger for the drawn state, each liquid's height
against that value on the drawn scale, the totals (constant; start + friction's work with the floor out; the cable's
work in the lift) and the cause line's numbers, on every state and every frame. Thermal energy is qualitative (no
temperature), the CED's heat exclusion.

## Decisions made for the owner
1. One main handle per tab (the object itself, or the lift's stop marker); masses, k, μ fixed in Explore.
2. The time slider is gone: runs play live; Pause holds a moment.
3. The system choice lives on the Friction tab only (floor in or out); the other tabs keep every agent inside.
4. Frictionless runs (skate park, spring) keep going; their takeaway comes after a few swings.
5. The speed and height chip was dropped (it repeated the cause line).
6. Depth: objects and vehicles named per problem (see above).

## Known limits (for the review)
- Fixed 2026-12-18 (was: on a phone the Spring tab drew the block about 12 px): see Review fixes.

## Checks (2026-12-17)
Sweep, all ten widths light and dark: 26 states, 233 checks per width, 0 failures. `--frames` at 390 and 1440: about
1840 and 3050 frames, 0 failures. `node --test scripts/test/apphys-tool-energy-bar-charts.test.mjs`: 12 pass.

## Review fixes (2026-12-18)
- Spring tab on a phone: a camera about 3.6 m wide (`camOn()` and `fitView()` in `energy-bar-charts.js`). While the
  spring is squeezed it frames the wall, the spring and the block, and it holds still while you drag (the block stays
  left of the follow point); once the block runs past that point the camera follows it along the floor and up the ramp.
  At 390 the block is now about 40 px wide. Wider screens keep the whole world.
- Objects only with masses they can have (`WHO_FIT`): no 3 kg puck (puck up to 1 kg, brick from 1.5 kg); power: box up
  to 60 kg, bucket of sand up to 30 kg, bag of cement up to 45 kg, "stack of tiles" (was "pallet of tiles") up to 80 kg,
  crate any mass.
- "an" before 8, 80, 11, 18, 11000 (an 8.0 kg, an 11000 kg city bus); a cart rolls up the ramp, never slides.
Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 166 pass; content check 0 failing; `build-apphys.mjs --check` clean; the three sweeps at 390 and 1440, light and dark, 0 failures.
