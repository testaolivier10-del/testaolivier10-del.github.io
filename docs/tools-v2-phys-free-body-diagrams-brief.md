# Tools v2: AP® Physics 1 Free body diagrams (brief and build notes)

Status file for the v2 rebuild of `physics/tools/free-body-diagrams.html` (free; rollout row 74, group B, wave 5).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-free-body-diagrams.md`; lean process (one
builder for three physics tools, `docs/tools-v2-builder-brief.md`). Branch `claude/tools-v2-phys-lean1`, cut from
`claude/tools-v2-all`. NOT merged: one independent review comes first. Decisions made for the owner are also one line
each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/free-body-diagrams.js`: Explore rewritten (the old eleven slider scenes, `CTL`, `DEF`,
  `fbdArrows`, `components` gone); Test yourself (the drawing builder and its grading) unchanged apart from passing the
  problem's object name to `labelsOf`. `.css`: the `.fb2` rules added; the Test yourself rules kept.
- `physics/assets/tools/math/free-body-diagrams.js`: depth (wider number lists, object names, see below); `solve`,
  `grade` and the agents unchanged.
- `physics/data/pages.json`: `"kit2": true` on free-body-diagrams.
- Tests: `scripts/test/apphys-tool-free-body-diagrams.test.mjs` (two new: pool depth per scene, renamed objects).
- Sweep: `scripts/tools-v2/phys-free-body-diagrams-sweep.mjs` (`--frames`), shared pieces in
  `scripts/tools-v2/phys-lean-sweep-lib.mjs`.

## Research (rule 10), from the plan
The Physics Classroom Free Body Diagrams interactive (pick a situation, add arrows by type; text only here), PhET Forces
and Motion: Basics (push a crate, friction answers, the pusher falls when the crate is too fast; known), Alchemie's
drag from a source (known). Taken: PhET's push and friction answering it, with the pusher letting go at a top speed;
the Physics Classroom's one arrow per force type with an agent; drawing by dragging out from the object.
What ours adds: the forces are drawn as a real FBD on the crate (dot, whole forces, type and agent on each label, one
scale), static friction visibly equal to the push until its limit, and the cause line as an equation
(push − friction → net → motion).

## Navigation map (every screen, every button, where it leads, how you get back)
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Push the crate (opens here) | purpose line, Show me how, the warehouse picture, cause line, Start over | push arrow's tip knob: the push 0 to 300 N; Load 20 / 40 / 60 kg (quiet, top right); Start over: push 0, crate stopped, 40 kg; Show me how: three callouts; tab 2 | top bar Explore / Test yourself; the tabs |
| Explore, 2 Draw it | the same crate, Situation menu (At rest, Pushed stuck, Pushed sliding, Pulled by a rope), the dot | drag out from the dot: a new arrow, then "What is this arrow?" (Gravity, Normal, Friction, Tension, Push, Net force, Remove); drag an arrow's tip knob to aim or size it; tap a label to rename or remove; New arrow (keyboard path); Show the forces / Hide the forces; Clear my arrows | Esc closes the menu; Hide the forces returns to editing; the tabs |
| "?" sheet | how it works, the numbers in the picture, keys, Show me how | its close button or Esc | same screen |
| Test yourself | the drawing builder (unchanged): palette, draw, label, Check my diagram, then Newton's second law and a number; finished card: New problem, Full explanation, Review your steps, Read the lesson | "Scene" picker on the stage (Any scene or one of eleven) | Explore in the top bar |

## The one idea and the screens
Each force has an agent that touches the object (or Earth), and the forces' balance decides the motion.
1. **Push the crate.** Purpose: "Push harder and see when the forces stop balancing." A worker in a hard hat and
   vest pushes a 40 kg wooden crate on a concrete warehouse floor (pallet racks behind). Main control: the push arrow's
   tip. F_g and F_N (392 N) are drawn from the crate's dot with F_A and friction, to one scale, each with a two line
   label ("F_N = 392 N", "floor on crate"). Static friction equals the push up to μs F_N (196 N), then the crate
   slides, friction drops to μk F_N (157 N) and the crate speeds up; a push equal to kinetic friction keeps a steady
   speed (a 2.5 N detent makes it reachable by hand); a smaller push slows it to a stop (takeaway: "Balanced forces:
   no change in motion. Unbalanced: it speeds up or slows down."). Above 6 m/s the worker cannot keep up and lets go
   (as PhET). The floor joints, the stripe and the racks slide past (the camera follows the crate); the speed reads
   in a chip with a small arrow, beside the diagram (never on it). Cause line: "Grip up to 196 N: push 120 N −
   static friction 120 N → net 0 → stays put"; "Sliding: push 250 N − kinetic friction 157 N → net 93 N right →
   speeds up".
2. **Draw it.** Purpose: "Draw every force on the crate, then compare." The same crate in one of four situations;
   the student drags arrows out from the dot, names each (a label names the agent, or says why that force is not
   here: "Tension, no rope here"; "Net force, not a force: no agent"; a second F_N: "twice?"). Nothing is graded.
   Show the forces lays the real forces (from the model, `solve('crate')`) under the student's own as wide light
   bands in each force's colour at the same scale, with their labels; the touching surface glows when a force names
   it. Cause line: "You drew: gravity + normal + push → compare: Show the forces", then "On the crate: gravity +
   normal + push + kinetic friction → net 63 N right → speeds up".

Colours, one per force everywhere (arrow, label, cause pill): gravity blue, normal green, friction vermillion, push
grey, tension purple (the course's force colours, dark variants in dark mode).

## What is on screen in Explore (1440, Push the crate, sliding)
Outside the picture: 2 tabs, the purpose line (9 words), Show me how, the cause line (a lead and 4 pills), Start over.
On the picture: the crate (with "40 kg"), the worker, 4 force arrows and their 4 labels, the dot, the push knob, the
Load chooser (3 buttons), the speed chip, "Concrete floor". Draw it: the Situation menu, the dot, the student's arrows
with a label and a tip knob each; Show the forces, New arrow, Clear my arrows under the picture.

## Explore against Test yourself (what moved; nothing dropped)
| Old Explore | Where it is now |
|---|---|
| Eleven scenes with sliders (book, bucket, sign, two ramps, crate, elevator, Atwood, car, spring, water) | Every scene is in Test yourself (the Scene picker); Explore keeps the crate, the one scene where the student's own push decides the motion |
| Tap a force for its readout; "Why?" with Newton's second law per axis | Each force's label shows its size; the cause line is ΣF along the motion; the per axis equations are Test yourself's second step |
| Components toggle (tilted axes on a ramp) | Dropped from Explore (an FBD shows whole forces only, the guide rule); components are worked in Test yourself's solutions |
| Run (the motion that follows) | The crate moves as soon as the forces do not balance |
| Net force inset (tip to tail) | The cause line's "net" pill (no net arrow on the diagram) |
| Test yourself: draw, label, check, law, number; ids `free-body-diagrams:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Depth (pool sizes, counted over 20000 seeds; the test counts 4000 and asks 100 or more per scene)
Test yourself already deals every scene; the thin kinds were deepened:
| Context: scene | Before | After | How |
|---|---|---|---|
| basic: table | 42 | 450 | 10 masses, 8 hand pushes, 5 books (book, textbook, dictionary, cookbook, novel) |
| basic: hang1 (at rest) | 6 | 50 | 10 masses, 5 buckets (bucket, pail, paint, sand, mop bucket) |
| basic, accel: incline | 40 | 480 | 8 masses, 10 angles (10° to 55°), 6 loads (block, box, crate, carton, toolbox, suitcase) |
| accel: hang1 | 48 | 600 | 10 masses, 6 accelerations, 4 motions, 5 buckets |
| accel: elevator | 119 | 175 | 6 accelerations |
| accel: atwood | 96 | 160 | 8 small masses, 5 ratios |
| friction: rough | 228 | 1368 | 6 loads |
| friction: crate | 8165 | 8165 | unchanged |
| spring: spring | 504 | 2517 | 5 objects (block, cart, box, puck, brick) |
| circular: car | 3497 | 3497 | unchanged |
| buoyancy: water | 96 | 160 | 10 volumes |
| basic: hang2 | 255 | 255 | unchanged |
Object names change only where the problem's picture can stand for them (a book on the table, a bucket on the
rope, a box shaped load on a ramp or a spring); the agents never change, so labels and grading are the same
(the test checks a renamed problem grades exactly as the bare one).

## Accuracy
- F_g = mg with g = 9.8 m/s² (the equations sheet); on a level floor with a level push F_N = mg; static friction
  f_s = push while push ≤ μs F_N; sliding: f_k = μk F_N against the sliding; a = (push − f_k)/m. Checked frame by
  frame by the sweep (`--frames`): every arrow's length is its force × the drawn scale, every label's number is its
  arrow's force, static friction equals the push and stays under its limit, and the cause line's numbers and
  result word come from the drawn arrows.
- μs = 0.50, μk = 0.40 for wood on concrete: plausible, values vary (said in "?"; listed in
  `docs/apphys-needs-author.md` "free-body-diagrams-v2").
- Draw it's real forces come from the model (`solve('crate')`): the rope at 30° lifts part of the weight
  (F_N = 292 N) and kinetic friction is μk F_N = 117 N.
- No net, centripetal or component arrows on the diagram; labels "F_N, floor on crate" (the guide's form, split on
  two lines).

## Decisions made for the owner
1. Explore keeps one scene (the crate) with a second tab where the student draws; the other ten scenes live in Test
   yourself.
2. The worker lets go above 6 m/s (as PhET's pusher falls), so a held push never runs away.
3. A 2.5 N detent sets a push equal to kinetic friction while the crate slides, so a steady speed is reachable by hand.
4. μs 0.50 and μk 0.40 for wood on concrete, said in "?".
5. Draw it is ungraded; Show the forces overlays the real forces as light bands at the same scale.
6. The Components toggle is dropped (whole forces only, the guide's rule).
7. Depth: object names and wider number lists on the thin scenes (pool sizes above).

## Checks (2026-12-17)
- Sweep, all ten widths light and dark: 24 states and about 233 checks per width, 0 failures. `--frames` at 390
  and 1440: about 3900 and 3000 frames, 0 failures.
- `node --test scripts/test/apphys-tool-free-body-diagrams.test.mjs`: 10 pass.

## Review fixes (2026-12-18)
Review: `/home/claude/review-phys-lean1/REVIEW.md` (one must fix, should fixes in the same pass).
- Must fix: Push the crate's cause line no longer goes stale after the crate comes to rest. The knob's `onStart` now clears
  the cache and repaints after `cause.take(null)`, and `take()` clears the cache. The sweep taps the knob after the
  worker lets go and the crate stops, and checks the line reads static friction 0 N, net 0, at rest (it failed on the old code).
- Draw it, a force drawn twice: "Earth pulls only once", "the rope pulls only once", "the floor pushes only once",
  "the worker pushes only once", "friction acts only once" (the verb follows the agent).
- Test yourself: each object is named only when the problem's mass fits it (`NOUN_FIT` in the math file: no 4.0 kg
  novel or cookbook; "stack of books" added for 2 to 4 kg; a puck up to 1 kg, a brick from 1.5 kg).
- "an" before a number said with a vowel sound (an 8.0 kg, an 80 kg, an 11 m, an 18 N) in every problem text, step and
  solution line; a cart rolls, never slides.
Checks after the fixes: `node --test scripts/test/apphys-*.test.mjs` 166 pass; content check 0 failing; `build-apphys.mjs --check` clean; the three sweeps at 390 and 1440, light and dark, 0 failures.
