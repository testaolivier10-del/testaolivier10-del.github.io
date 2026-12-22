# Tools v2: AP® Calculus AB Motion lab (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/motion-lab.html` (Premium, rollout row 94, group G, wave 16, marked
rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calc-motion-lab.md`. Branch `claude/tools-v2-calc-lean2` (with Area and volume). NOT merged: the
independent review comes first. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

On the kit through `ApCalcTools.studioKit2` (`"kit2": true`), with `K.tabs`, `K.head`, `K.handle`, `K.player`,
`K.cause`, `K.cue`, `K.tour` as they are. No shared file changed. The model (`tools/math/motion-lab.js`) is used as it is
(`MOTIONS`, `xAt`, `distTo`, `analyze`, `table`); only the "Changes of direction" generator has wider numbers (see
Depth). The Test yourself code (`quiz`, `figSpec`, `areaMarks`, `onTry`, `METHOD`) is the old file's, byte for byte.

## The one idea per tab

1. **Speeding up or slowing down:** the car speeds up when v and a have the same sign, slows down when they differ, and
   turns around where v changes sign (not wherever v = 0).
2. **Distance from velocity** (Unit 8): the signed area under v is the displacement; the area under |v| is the
   distance driven.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, tab 1 (opens here, or tab 2 if the remembered motion is velocity given) | tabs (tab 2 only once Unit 8 is published, the old check); purpose line, Motion picker, "Show me how"; the road (sky, hills, grass, asphalt, markers "x (m)") with the car, its v (blue) and a (green) arrows, the dot trail and a flag at each turn reached; v(t) and a(t) on graph paper, one time axis "t (s)", the time knob on it; the tint behind the knob (gold speeding up, gray slowing down); cause line; "Drive" | time knob (drag, keys, or press anywhere on the graphs): the moment; the car (drag): the nearest time on its current pass; Drive: plays to the end, holding at each turn, then the takeaway (reduced motion: "Next turn"); picker: the four position given motions | tabs are free; Start over in the menu restores the first motion |
| Explore, tab 2 | the same road; v(t) with its area from 0 to the knob (blue above the axis, orange below); two odometers, "net" and "driven"; cause line; Drive | the same controls; picker: the three velocity given motions | tabs |
| "?" sheet | the motion's formulas (or the graph's points and x(0)), every value now, turns and tint intervals, how to read it, keys, "Show me how" | "Show me how": this tab's tour (three steps) | close button or Esc |
| Test yourself | unchanged: "What to practice" (five kinds), the steps, the graph with each try drawn on it, the finished card | the frame's map | "Explore" in the top bar |

## The design

- **Picture:** a road seen from the side (sky, hills, grass, asphalt with a dashed center line), position markers under
  it on the motion's own nice scale ("x (m)"). The car (body, windows, wheels whose spokes turn with the distance
  driven, a headlight) faces the way it moves (it keeps its facing while v = 0); its brake lights glow while it slows
  down. Above it the v arrow (blue) and, in tab 1, the a arrow (green), each scaled to the motion's largest |v| and |a|,
  so "same direction" is "speeding up" at a glance. Dots every quarter second trace where it was (a new pass after a turn
  in a new colour); a red flag stands where it turned, named "turns". Below, graph paper: v(t) and a(t) (tab 1) or v(t)
  with its area (tab 2), one shared time axis with the knob on it and a cursor line through both sheets; a ring on v = 0 at
  each turn reached.
- **Opening state:** a third of the way through the first motion (the tints and the arrows show at once); the first Drive
  starts from t = 0.
- **Main control:** the time knob (`K.handle`) on the time axis; a press on either graph sheet brings it there and drags
  on; arrows step 0.05 s (Shift 0.5 s), Home and End; a turn between two steps is a stop on the way, and a drag snaps to
  a turn within 7 px. The car drags too: it walks along the motion from where it is, so on a back and forth motion it
  never jumps to the other pass, and through a turn it carries on forward in time.
- **Cause line (at the moment as printed: t snaps to 0.01 s or a turn):** tab 1 "v = −2.16 m/s → a = −3.18 m/s² → same
  signs → speeding up" (opposite signs → slowing down; at a turn "t = 1.00 s → v = 0, + to − → turns around"; v = 0
  without a sign change "v keeps its sign → no turn"; a = 0 "speed steady at this instant"). Tab 2 "+1.33 m above + −0.42
  m below → net 0.91 m → driven 1.75 m": net and driven are worked from the two printed areas, and the odometers say the
  same numbers.
- **Takeaways** (after Drive): "Speeding up means v and a share a sign, not a > 0." / "Displacement is the signed area
  under v; distance is the area under |v|."
- **Animates:** the knob glides on keys; Drive runs the car with every arrow, tint, area and odometer following each
  frame; a turn flag appears as the car reaches it; the brake lights fade in on the frame the state turns to slowing; a
  motion or tab change cross fades. Reduced motion: Drive goes turn by turn ("Next turn"), no glide.

## What moved (nothing dropped silently)

| Old Explore | Now |
|---|---|
| Motions (four position given, three velocity given), chips and a grouped picker | the Motion picker: tab 1 the position given four, tab 2 the velocity given three, same order |
| "Position given" / "Velocity given" (velocity only once Unit 8 is published) | the two tabs, the same check |
| Play | Drive (holds at each turn) |
| Drag across the graphs; the time slider | the time knob on the time axis; the slider goes (keys on the knob) |
| Graph switch "x only / x and v / Add a" | tab 1 always shows v and a; the road is the position (its markers read x) |
| x(t) graph | dropped from Explore: the road shows x at every moment, "?" gives x now and the formula; logged |
| Speeding up tint, slowing down hatch | gold tint and gray tint (both solid) |
| Direction changes marked | a flag on the road and a ring on v = 0 |
| Car facing, brake lights, dot trail, arrows | kept, redrawn |
| Displacement and distance counted (velocity given) | the two odometers and the cause line |
| Legend | the tints are named on the v sheet where they are wide enough; the cause line names the state |
| Why and Details (formulas, values) | "?" |
| Remembered motion (`apcalc_motionlab_motion`) | kept (it also picks the tab) |
| Test yourself, record ids `motion-lab:<context>:<step>`, `?seed=`, `#quiz` | unchanged in code |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: two tabs, the purpose line ("Speeding up: v and a have the same sign.", 8 words), the Motion picker,
"Show me how", the cause line (4 pills, about 9 words), "Drive": 2 controls besides the tabs and the link. On the
picture: the road, markers, the car, two arrows named "v" and "a", the trail, a flag "turns", two sheets with their
names, numbers and curves, the tints with their names, the time axis, the knob.

## Depth (Test yourself pools, owner 2026-12-16)

Distinct problems over 3,000 seeds per kind (text and keys; for the graph kind the graph itself); the validator
recomputes every key and passes; `scripts/test/apcalc-tool-motion-lab.test.mjs` asserts a floor per kind.

| Kind | Before | Now | Floor | How |
|---|---|---|---|---|
| Velocity and acceleration | 1,556 | 1,556 | 1,000 | unchanged |
| Speeding up or slowing down | 300 | 300 | 250 | unchanged |
| Changes of direction | 54 | 200 | 180 | v = k(t − p)ᵐ(t − q): p 1 to 5, a gap of 1 to 4, k ∈ {1, −1, 2, −2, 3}, a simple or a double zero |
| Displacement and distance | 932 | 932 | 700 | unchanged |
| Distance from a velocity graph | 2,998 | 2,998 | 2,000 | unchanged |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The picture is a road seen from the side with the graphs below on one time axis (PhET Moving Man layout); the car
  carries v and a arrows so the sign comparison is on the car itself.
- The x(t) graph and the graph switch leave Explore: the road is the position; "?" gives x now.
- Speeding up is gold, slowing down gray (the old colours), both solid tints.
- Explore opens a third of the way into the motion; the first Drive starts from 0.
- The car can be dragged; it stays on its pass.
- Units: meters and seconds on every number (the old Explore had none on its pills).
- "Changes of direction" pool widened (table above); old seeds of that kind give other problems of the kind.
- Page desc, blurb and lede reworded for the new Explore (`calculus/data/pages.json`), and the intro
  (`calculus/data/tools/motion-lab.json`); title and URL unchanged.

## Checks run (2026-12-19)

- Sweep `scripts/tools-v2/calc-motion-lab-sweep.mjs`: 53 states a width (both tabs, every motion at 0, the opening, a
  quarter, a half, three quarters, every turn and the end), all ten widths, light and dark: 0 problems. `--fit` at the
  five usual screens, light and dark: 0. `--frames` at 390 (light and dark) and 1440 (Drive in every motion, End by keys,
  leaving mid drive): 0.
- Frame times during Drive at CPU ×4 (shared machine): median 16.6 / p95 20.5 ms at 390, 16.7 / 25.3 at 1440.
- `node --test` apcalc and apcalcbc (239 pass), `check-apcalc-content --check` (0 failing), the three `--check` builds,
  `check-site`, `check-weight`, `check-legibility` (0 findings), `check-tool-use` with a local copy of its list (frame
  v2, nothing under automation).

## Weak spots (what I am not happy with)

- On a phone the tint names ("speeding up", "slowing down") rarely fit inside their bands, so only the cause line
  names the state there.
- The trail's later passes overlap the first one on the same row (they differ only by colour).
- The arrows are scaled to each motion's own largest |v| and |a|, so arrow lengths do not compare across motions
  (said in "?").

## Review fixes (2026-12-20)

Review: `docs/tools-v2-reviews/calc-lean2-review-2026-12-20.md`.

- **Must fix 3, the time knob's spoken value.** `aria-valuetext` is now built from `moment(t)` at the knob's new time
  (`partsOf` gives the cause line's pills for a moment, `partsText` reads them as the kit's `cause.text()` does), not
  read from the cause line, which still showed the previous moment. Checked in the browser at 390 and 1440: after
  ArrowRight, End, Home and PageUp the spoken text and the drawn cause line agree (End: "t = 4.20 s. v = 11.52 m/s,
  then a = 13.20 m/s², then same signs, then speeding up").
- **Should fixes.** The road's unit "x (m)" has two more places (the verge above the road at the left or right) when a
  tick label holds its spot, so it shows at 390 and in tab 2. Nothing is written on the car: the car's box counts in
  the free-space check and "a" has two more places beside the car. Tab 2's cause line reads "8.25 m above − 1.45 m
  below" (a minus join, no signs stacked).
- Checks: the motion-lab tests, the sweep at 390 and 1440 light and dark (106 states each, 0 problems),
  check-legibility.

