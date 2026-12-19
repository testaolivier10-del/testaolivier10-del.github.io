# Tools v2: AP® Precalculus Unit circle (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/unit-circle.html` (free, rollout row 121, group G, wave 23). Lean
process (`docs/tools-v2-builder-brief.md`): built 2026-12-18 with the sinusoid builder and the exponential and log lab on
branch `claude/tools-v2-pcalc-lean1`; waiting for the independent review. Plan: `docs/tools-v2-plans/pcalc-unit-circle.md`.
Standard: `docs/tools-v2-standard.md`. Decisions for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## The one idea (two tabs)

1. **Sine and cosine:** as P turns through θ radians (the arc length on a circle of radius 1), its height is sin θ and
   its across is cos θ; unrolling the turn draws their graphs.
2. **Tangent:** tan θ is the slope of OP, read where the line OP meets the post x = 1; undefined where OP is vertical.

## Research (rule 10)

From the plan (no new research pass, lean process): PhET Trig Tour (drag a point on the circle, the graph traces beside
it: taken), Desmos unit circle activities (the legs coloured as the two functions: taken), Mathigon "Circles and Pi" (a
wheel that lays its arc flat: taken, as a tape, see decisions). What ours adds: the arc is a measuring tape marked in
radii, wrapped on the rim AND lying flat on the θ axis, so "θ radians = arc length" is seen, not stated; on a wide
screen the paper uses the wheel's own scale, so a level line runs from P to the sine bar.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Sine and cosine" (opens here) | purpose line, Show me how, the wheel on its stand with P (the valve), the tape, the reference triangle, the graph paper with sin and cos grown to θ and two value pills, the cause line, "Unroll one turn" | drag P (or press the rim, or the paper, to grab it there); keys on P: arrows next special angle, Shift one degree, Page Up/Down a quarter turn, Home/End 0 and 2π; "Unroll one turn" turns P to 2π holding at each quarter turn (reduced motion: one quarter turn per press, "Next quarter turn") and ends on the takeaway; tab 2 | the tab bar; "Explore" in the top bar from anywhere |
| Explore, tab 2 "Tangent" | the same wheel, a beam through O and P to the post x = 1, the purple segment tan θ on the post with its pill, the tangent graph to θ with "undefined" lines | the same P and keys; "Unroll one turn" | tab 1 |
| "?" sheet | Show me how, the table of the 17 special angles (radians, degrees, cos, sin, tan; tap an angle and the sheet closes and P glides there), how it works, what you see | close or Esc returns to the same tab and angle | |
| Show me how | three callouts: P, the tabs, Unroll one turn; Next / Skip / Esc | | closes in place |
| Test yourself | the shared drill (unchanged frame): "What to practice" with six kinds, Question n of m, Check, Hint, Show the answer, the finished card | as every AP® Precalculus drill | "Explore" (top bar) |

## Design

- **Picture:** a bicycle wheel (tire with tread, silver rim, 24 laced spokes, hub) on a stand against a wall, its rim
  the unit circle; the wall's x and y axes painted through the hub; the 16 special angles as dots on the rim. Graph
  paper pinned beside (below on a phone). The wheel turns with P (spokes, tread and valve rotate).
- **Main control:** P, the valve (`K.handle`, cue key `apprecalc-unit-circle-drag` kept). A drag snaps to a special
  angle within about 9 px, else to whole degrees, so every shown angle reads exactly (degrees whole, radians to three
  decimals, values exact at special angles and ≈ three decimals elsewhere).
- **Animates:** the wheel turns and the tape wraps and unrolls under a drag; a key, a table row or a tab glides
  (200 to 520 ms); Unroll one turn; reduced motion: each change at once with a short fade.
- **Cause line:** "θ = 30° → arc π/6 ≈ 0.524 → sin θ = 1/2 + cos θ = √3/2"; tab 2 "θ = 30° → slope of OP = sin θ ÷ cos θ →
  tan θ = √3/3", at 90° and 270° "OP is vertical → tan θ undefined".
- **Takeaways:** "Sine is the height and cosine the across, for an arc of θ on a circle of radius 1." / "tan θ is the
  slope of OP, sin θ ÷ cos θ: undefined where OP is vertical."
- **Outside the picture:** 2 tabs, the purpose line (about 12 words), Show me how, the cause line, Unroll one turn: 3
  controls and the link.

## Explore against Test yourself, and what moved

| Old | Now |
| --- | --- |
| Drag P, the slider, ± buttons, arrow keys | P on the wheel (and the rim, and the paper); the keys; the slider and ± buttons are gone (rule 11) |
| "sin, cos" / "tan" view switch | the two tabs |
| Arc in green, reference triangle, graphs unrolling, the tan line x = 1 | kept, drawn as tape, legs, the post and its beam |
| Play: Unroll one turn | "Unroll one turn" (secondary) with quarter turn holds |
| Why, Details (table of special angles, labels, degrees) | "?" (the table rows still move P); degrees are on P's tag and in the cause line |
| Test yourself: 5 kinds, record ids `unit-circle:<context>:<step>`, `?seed=`, `#quiz` | kept, plus a sixth kind (below); ids of the old five unchanged |

## Practice depth (counted by `scripts/test/apprecalc-tool-unit-circle.test.mjs`, 6000 seeds per kind)

| Kind (context) | What varies | Different problems |
| --- | --- | --- |
| radian | 12 non-axis special angles × 8 radii | 96 |
| coords | all 15 nonzero special angles, as given or one turn either way, in radians or degrees | 90 |
| ray | 14 Pythagorean triples (3-4-5 to 33-56-65, scaled ones too) × swap × 4 quadrants | 112 |
| values | 12 angles × sine or cosine × 7 radii | 168 |
| graphs | sine or cosine × 12 angles × 4 quarter intervals | 96 |
| degrees (new, topic `sine-cosine-tangent`) | 12 non-axis special angles from one turn back to two turns on, degrees to radians or radians to degrees; coterminal angle, quadrant, reference angle | 96 |

Every special angle appears in coords in both degrees and radians; all four quadrants and every reference angle
appear in degrees. A slip that lands on the answer itself is dropped (for example "θ itself" when θ is already in one
turn). The validator (`scripts/lib/apprecalc-tool-checks/unit-circle.mjs`) recomputes every key of the new kind.

## Decisions made for the owner

- The wheel stays put and a tape unrolls from it, instead of the plan's wheel rolling along the axis: a wheel rolling
  to the right turns clockwise, against the counterclockwise direction of θ, and its valve would trace a cycloid, not
  the sine graph.
- On a phone the graph paper is a smaller copy (its own scale, below the wheel); on a wide screen it uses the wheel's
  scale and a level line joins P to the sine bar. "?" says so.
- The tangent graph shows −2.5 to 2.5 on the paper's height (its own vertical scale); the post uses the wheel's scale
  and shows an arrow and "off the post above/below" past its ends.
- Explore runs from 0 to 2π (one turn); coterminal and negative angles are practised in Test yourself (coords,
  degrees).
- A drag snaps to whole degrees between special angles.
- A new practice kind, "Degrees, radians and coterminal angles", and coords widened to every special angle in degrees
  and coterminal forms; ray got nine more triples, radian two more radii.
- On a desktop the scene is no taller than the wheel, the post and the paper need (no empty bands).

## Checks run (2026-12-18)

See "Checks" in the batch summary at the end of `docs/tools-v2-pcalc-exp-log-lab-brief.md` for the shared runs; this
tool's sweep: `scripts/tools-v2/pcalc-unit-circle-sweep.mjs` (shared checks in `pcalc-lean-sweep-lib.mjs`): 49 states per
width and theme (every special angle and six whole degree angles in both tabs, both unrolls to the takeaway), first
visit, "?" and #quiz. Run one width per process at 360x740, 390x844, 430x932, 600x960, 768x1024, 820x1180, 1024x768,
1280x800, 1440x900, 1920x1080, light and dark: 980 states, 15600 checks, 0 failures (scene 61 to 76 percent of the
tool). Eight states at 768 and 820 failed a first probe (P measured 33 px off the rim) and passed 300 ms later ("second
look"); not seen at the other widths, not reproduced alone. A motion run (keys, Unroll one turn to its takeaway, tab
switch, Page Down to 270°) gave no errors. `apprecalc-tool-unit-circle` tests 7 pass (two new: depth and degrees).

## Not done, and what I am not happy with

- The tangent post uses the wheel's scale, so in a wide layout it shows only about −1.3 to 1.3; larger values leave it
  with an arrow (the graph beside shows −2.5 to 2.5).
- On a 360 px phone the graph paper is small (about 50 px per radian).
- No real phone, no screen reader pass, no real students; the independent review is next.

## Review fixes (2026-12-18)

Review: `docs/tools-v2-reviews/pcalc-lean1-review-2026-12-18.md` (pass, should fixes only).

- Should 9: under 480 px wide the first visit cue is "Drag P around the wheel", clear of the screen's edge at 390.
- Should 10 (skip the last few problems seen) not done: each problem is made from its own seed, which is also its
  "Link to this problem" code, so remembering recent problems would have to live in the shared drill
  (`pcalc-tools.js`), not in this tool. Logged in `docs/tools-v2-owner-log.md`.
