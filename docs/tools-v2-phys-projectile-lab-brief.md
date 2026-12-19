# Tools v2: AP® Physics 1 Projectile lab (brief and build notes)

Status file for the v2 rebuild of `physics/tools/projectile-lab.html` (Premium; rollout row 90, group P, wave 21).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-projectile-lab.md`; lean process (one builder
for three physics tools). Branch `claude/tools-v2-phys-lean1`. NOT merged: one independent review comes first.
Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/projectile-lab.js`: Explore rewritten (the old three views, sliders, Keep as A and the Launch
  button gone); Test yourself (the drill and its figures) unchanged. `.css`: the `.pl2` rules added.
- Model `physics/assets/tools/math/projectile-lab.js` unchanged (Explore draws `launch`, `strobe`, `cartLaunch`).
- `physics/data/pages.json`: `"kit2": true` on projectile-lab.
- Tests: `scripts/test/apphys-tool-projectile-lab.test.mjs` (two new: pool depth, the strobe Explore draws).
- Sweep: `scripts/tools-v2/phys-projectile-lab-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
PhET Projectile Motion (drag the cannon's barrel, a time marker on the path; known), The Physics Classroom projectile
simulator (horizontal and vertical components as separate arrows; known), the classroom drop and throw and ball from a
cart demos. Taken: the barrel as the handle (here its launch velocity arrow, so length is speed), the components on
the ball, the two demos as their own tabs. What ours adds: the ball's shadows on the ground and on a wall at equal
times, so "constant vx, changing vy" is seen as even and growing steps, and the cart tab's "Seen from the cart".

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Launch (opens here) | purpose line, Show me how, the cliff, wall, meadow and cannon; time bar with "t = 0.9 s of 3.1 s"; Watch it; cause line; Start over | launch arrow's tip knob (angle 0 to 85°, or −30° from a cliff; speed 5 to 30 m/s; tag "18 m/s, 35°"); cliff top knob (quiet, 0 to 40 m); time bar (any moment); Watch it (plays the flight; slow motion under 1.5 s); Start over (the first launch) | top bar; tabs |
| Explore, 2 Drop and throw | the same cliff, two balls | the throw arrow's tip (1 to 25 m/s); cliff top (quiet, 5 to 40 m); time bar; Watch it; Start over | top bar; tabs |
| Explore, 3 Moving cart | rails, posts, the cart and its tube | the cart's arrow tip (0 to 8 m/s); the ball's up arrow tip (quiet, 2 to 12 m/s); Seen from Ground / Cart; time bar; Watch it; Start over | top bar; tabs |
| "?" | how it works, how the picture is drawn, keys, Show me how | close or Esc | same screen |
| Test yourself | the drill (seven kinds), unchanged | "Kind of problem" on the stage | Explore in the top bar |

## The one idea and the screens
Horizontal and vertical motion are independent: vx stays, vy changes by 9.8 m/s every second.
1. **Launch.** Purpose: "Launch a ball and watch its motion split in two." The whole flight draws at once as about
   twelve images at equal times (the model's `strobe`); under each, its shadow on the ground (even steps, "ground
   shadow: even steps"); beside each, its shadow on the brick wall (growing steps, "wall shadow"); the landing flag
   with the range. The ball at the time bar carries v (ink), vx (blue) and vy (green) to one scale with the launch
   arrow, small enough that the landing velocity fits the picture. The camera zooms out at once to keep the flight in
   view and eases back in. Cause line: "vx stays 14.7 m/s + vy changes 9.8 m/s each second → 3.10 s in the air →
   lands 45.6 m out"; at a moment, "At 0.93 s: vx 14.7 m/s + vy +1.2 m/s → 13.7 m out, 20.4 m up". After Watch it:
   "The ground shadow never speeds up; only the falling one does."
2. **Drop and throw.** Purpose: "Drop one ball, throw another: which lands first?" Thin level lines join each pair
   of images. Cause line: "both start with vy 0 → same 20.0 m fall → both land at 2.02 s → thrown one 24.2 m out".
3. **Moving cart.** Purpose: "A cart fires a ball straight up: where does it land?" Strobe images of the ball with a
   tick on the ground under the cart at each image (the ball is always right above it). Seen from the cart: the
   ball goes straight up and down and the posts slide back. Velocities add in one dimension only (the CED scope).

## What is on screen in Explore (1440, Launch)
Outside the picture: 3 tabs, purpose (9 words), Show me how, the time bar with its name, Watch it, the cause line (4
pills), Start over. On the picture: wall, cliff, cannon, about 12 ball images, their ground and wall shadows, the path,
the flag, the ball's 3 velocity arrows, the launch arrow, 2 knobs with a tag, labels "vx", "vy", the range, "cliff",
"ground shadow: even steps", "wall shadow".

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Views One ball, Compare, Moving cart | Tabs Launch, Drop and throw, Moving cart |
| Angle, speed and height sliders; drag the barrel; cliff drag | The launch arrow's tip (angle and speed together) and the cliff's top knob |
| Launch button, real-time flight | Instant: the whole flight drawn at once; Watch it plays it |
| Keep as A (a ghost of a previous shot) | Dropped (no ghost paths); comparing two balls is Drop and throw |
| Read the flight at time t | The time bar |
| Components at each strobe dot | The ball's vx, vy and v at the time bar; vx and vy also in the cause line |
| Seen from the cart | Seen from Ground / Cart on the cart tab |
| g picker 9.8 / 10 | Explore uses 9.8 (said in "?"); the drill keeps its g per context |
| Seven drills, ids `projectile-lab:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Depth (pool sizes, different launches over 20000 seeds; the test asks 300 or more over 3000)
components 532, flight 5459, range 492, maxh 7451, first 14409, vxconst 18634, relative 4921. The kinds already vary
the launch speed, angle, height (and for "first" the pairing, for "relative" the cart, truck or skateboarder), so no
model change was needed.

## Accuracy
x = vx t, y = h + vy t − ½ g t², g = 9.8 m/s², no air resistance (said in "?"). The sweep checks on every state and
every frame of Watch it: one image per strobe time up to the time bar; ground shadows spaced vx Δt; wall shadow gaps
growing by g Δt²; the velocity arrows' lengths vx, vy, v times the drawn scale and inside the picture; Drop and throw's
balls level at every image; the cart's ball over the cart's tick at every image (straight up seen from the cart); the
cause line's numbers the drawn launch's.

## Decisions made for the owner
1. The launch arrow at the muzzle is the handle (direction aims, length is speed); the sliders are gone.
2. Keep as A dropped; Drop and throw is the comparison.
3. One velocity scale per picture, set so the landing velocity fits above the picture's bottom (arrows shrink for a
   fast or high launch).
4. The camera zooms out at once and eases back in, so nothing leaves the picture mid drag.
5. Explore uses g = 9.8 only (the drill keeps 10 where its context says so).

## Checks (2026-12-17)
Sweep, all ten widths light and dark: 31 states, 292 checks per width, 0 failures. `--frames` at 390 and 1440: 1306
and 1422 frames, 0 failures. `node --test scripts/test/apphys-tool-projectile-lab.test.mjs`: 10 pass.

## Review fixes (2026-12-18)
- Upward launches: the takeaway now says "The ground shadow never changes speed; the wall shadow slows going up and
  speeds up coming down."; the tour step says the wall shadow's steps shrink going up and grow coming down; "?" says
  the wall shadows close up on the way up and spread out on the way down.
- The picture's spoken title says "an 8.0 meter cliff" (and an 11, an 18) where it should.
Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 166 pass; content check 0 failing; `build-apphys.mjs --check` clean; the three sweeps at 390 and 1440, light and dark, 0 failures.
