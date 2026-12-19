# Tools v2: AP® Calculus AB Related rates (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/related-rates.html` (Premium, rollout row 95, group G, wave 16,
marked restyle). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process);
plan: `docs/tools-v2-plans/calc-related-rates.md`. Branch `claude/tools-v2-calc-lean1` (with Rule drills and Curve
analyzer). NOT merged: the independent review comes first. Decisions made for the owner are also in
`docs/tools-v2-owner-log.md`.

On the kit through `ApCalcTools.studioKit2` (`"kit2": true`), with `K.head`, `K.handle` (two), `K.tap`, `K.player`,
`K.cause`, `K.cue`, `K.tour` as they are. No shared file changed. The model's scenes (`SCENES[id].at`, `chain`,
`meaning`, `ends`) are used as they are; only its Test yourself generators have wider numbers (see Depth). The old
scene drawings (`ART`) stay for the Test yourself figures.

## The one idea

When two quantities are linked by an equation, their rates are linked too: move one, and the other's rate follows from
the equation at that moment.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore (opens here) | purpose line, Scene picker, "Show me how"; the scene with the moving part's knob, the blue given rate arrow with its quiet knob at its tip, the crimson watched rate arrow, names on the picture; cause line, "Run" | the moving part (drag, or press anywhere on the scene): picks the moment; the blue arrow's tip (drag or keys): the given rate, from its least (negative: the quantity shrinks) to its most; a gray underlined name: watch that quantity (the crimson arrow moves to it); "Run": time passes at the given rate to the end of the picture, then the takeaway and "Run again"; with a given rate of 0 Run says why nothing moves; picker: the five scenes | all free; Start over in the menu restores the first scene |
| "?" sheet | this moment's chain of equations, what it means, every quantity and rate now, how to read the picture (arrow scales, negative rates, differentiate first), the ladder's stop, keys, "Show me how" | "Show me how" starts the tour | close button or Esc |
| Test yourself | unchanged: "What to practice" (five scenes), the steps, the figure from the problem's numbers, the gauge of typed rates, the finished card | the frame's map | "Explore" in the top bar |

## The design

- **Scenes (drawn as the real thing, one scale for lengths in each):** a wooden ladder (two rails, eleven rungs)
  against a red brick wall on a plank floor, the angle θ marked at the foot; a cone tank (tip down, metal) on a stand
  under a pipe, the water a blue cone with its surface ellipse and the stream falling while water flows in; a walker
  under a streetlight at night (stars, the lamp's glow, a ray from the lamp past the head to the shadow's tip, the
  shadow on the pavement); a ripple on a pond (reeds, the stone, the ring and its area lightened); a balloon (envelope,
  basket, rope) over a field with an observer 500 ft away, the line of sight and θ at the observer.
- **Main control:** the moving part's knob (`K.handle`): the ladder's foot, the water's surface, the walker's feet, the
  ripple's edge, the balloon's rope under the basket (so the balloon stays in view). Keys step; a key jump glides.
- **The arrows:** blue on the given quantity (dx/dt at the foot, dV/dt on the pipe, dx/dt at the walker, dr/dt at the
  ring, dh/dt by the balloon), crimson on the watched one (dy/dt at the ladder's top, dθ/dt along the angle's arc, dh/dt
  and dr/dt at the surface, ds/dt and the tip's speed, dA/dt and dC/dt at the ring, dθ/dt and ds/dt at the balloon).
  An arrow's length is its rate's size, on one scale per unit in a scene (so two ft/s arrows compare directly); a rate
  of 0 draws no arrow; a negative rate points back. Each rate is named beside its arrow's tip ("dy/dt = −0.833 ft/s"),
  or in a top corner of the scene in the arrow's colour when there is no room by the tip.
- **Second control (quiet):** the blue arrow's tip: drag it longer or shorter (or keys) to set the given rate in the
  old slider's steps and range.
- **Watching:** the driver and the watched quantity are named with their values ("x = 5 ft", "y = 12 ft"); the others
  are gray underlined names ("θ", "r") that are tap targets; tapping one moves the crimson arrow and the cause line to
  it.
- **Cause line:** "x = 5 ft → y = 12 ft → dy/dt = −(x/y)·dx/dt = −0.833 ft/s" (each scene's own form: "dh/dt =
  (dV/dt)/(πr²)", "ds/dt = (2/3)·dx/dt", "dA/dt = 2πr·dr/dt", "dθ/dt = 500·(dh/dt)/(500² + h²)", …). Takeaway after
  Run: the end of the picture ("The tank is full.") and "The rates are linked by the equation, not by a fixed ratio."
- **Animates:** the scene follows the drag; a key jump glides (0.26 s); Run moves time at the given rate with every
  arrow and number following each frame; a scene change cross fades. Reduced motion: results at once; Run goes to the
  end in one step.
- **Ranges in Explore:** the ladder's foot 0.6 to 12 ft (the top stops at 5 ft: nearer the floor dy/dt grows without
  bound; said in "?" and at the end of Run), the cone 1.5 to 9.6 ft deep, the walker 0 to 24 ft from the post, the
  ripple 0.5 to 14 ft, the balloon 0 to 800 ft high, so the arrows' one scale keeps every rate visible.

## What moved (nothing dropped silently)

| Old Explore | Now |
|---|---|
| Five scenes as chips | the Scene picker, same five, same order |
| Drag the moving part (or arrow keys) | the main knob on the moving part |
| Driver rate slider | the blue arrow's tip (quiet knob), same range and steps |
| Play | Run |
| Every quantity and its rate read beside the scene | the driver and the watched quantity on the picture; every quantity and rate in "?" ("Every quantity now") |
| Watched quantity choice | tap a gray name on the picture |
| Blue given arrow, crimson caused arrow | kept, now drawn to scale |
| Why (chain of equations with this moment's numbers) | "?" |
| Details: the watched rate against the driver (a graph) | dropped from Explore: the arrow's length as the knob moves shows it; the numbers are in "?"; listed here as moved, not silently |
| Test yourself, record ids `related-rates:<context>:<step>`, `?seed=`, `#quiz` | unchanged in code |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: the purpose line ("Linked quantities have linked rates.", 5 words), the Scene picker, "Show me
how", the cause line (3 pills, about 12 words), "Run": 2 controls besides the link. On the picture (ladder): the wall,
floor, ladder, θ arc, the two arrows with their rates, "x = 5 ft", "y = 12 ft", the tappable "θ", two knobs. First
visit: the cue "Drag the moving part".

## Depth (Test yourself pools, owner 2026-12-16)

Distinct problems over 4,000 seeds per scene (before → now); the validator recomputes every key and passed at 3,000
seeds per scene; `scripts/test/apcalc-tool-related-rates.test.mjs` asserts a floor per scene.

| Scene | Before | Now | How |
|---|---|---|---|
| Ladder | 120 | 347 | every Pythagorean ladder to 30 ft (3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29 and multiples, either leg down), eight speeds, either end given |
| Ripple | 60 | 280 | radius 2 to 15 ft, ten speeds, the moment given by the radius or by the area |
| Shadow | 168 | 1,021 | thirteen light and walker heights, eight speeds, ten distances |
| Cone | 603 | 603 | unchanged |
| Balloon | 132 | 566 | the observer 200 to 1,200 ft away, seven heights in proportion, nine speeds |

Old `?seed=` links still open a problem of the same scene; for the deepened scenes it is a different problem.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- Explore ranges are shorter than the model's (ladder to x = 12 ft, cone from 1.5 ft, walker to 24 ft, balloon to 800
  ft) so the arrows can share one honest scale per unit and stay visible.
- The balloon's knob holds the rope under the basket, not the balloon, so the knob never covers the main object.
- A rate label with no room beside its arrow goes to a top corner of the scene in the arrow's colour.
- The old Details graph (watched rate against the driver) is not in Explore: the arrow's length shows it as the knob
  moves; "?" holds every number.
- Test yourself pools widened (table above).

## Checks run (2026-12-17)

- Sweep `scripts/tools-v2/calc-related-rates-sweep.mjs`: all ten widths, light and dark, 56 states a width (every
  scene at its start, both ends and the middle, watching each quantity, the given rate at its least, most and 0):
  0 problems. `--fit`: 0 problems at all five sizes. `--frames` at 390 and 1440 (Run in every scene, leaving mid run
  for Test yourself): 0 problems.
- Unit tests: `scripts/test/apcalc-tool-related-rates.test.mjs` (7 pass, depth included); validator at 3,000 seeds per
  scene: OK.

## Review (2026-12-18, `docs/tools-v2-reviews/calc-lean1-review-2026-12-18.md`)

Verdict BLOCK, fixed the same day. Must fix 5: every number in Explore is computed at the moment as shown. The moment
snaps to its printed places (0.1 ft; 1 ft for the balloon) on keys and drag, and while the picture moves (Run, a
glide) the words are computed at the snapped moment. Values carry enough places for the chain to check by hand to the
printed 3 figures: y to 3 places, the cone's r to 2 (exact: r = 0.4h), the ripple's A to 1, the balloon's s to 2
(`PREC` and `snap` in the model; a node test runs every scene over its range; the sweep checks the cause line).
Should fixes done: arrows still one scale per unit but set by the usual sizes, a rare larger rate drawn to the room
with a break mark; the cone's depth bracket; the shadow's knob under the walker's feet and a lower phone scene; a
larger, centred balloon; negative given rates turn the verb ("Bottom moves in at 3 ft/s (dx/dt = −3)"); "= 12" when
exact; the cone solution prints 1/π; the "?" sheet is "Numbers & setup".
