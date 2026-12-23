# Tools v2: AP® Precalculus Vectors and matrices (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/vectors-matrices.html` (Premium, Unit 4 "beyond the exam",
rollout row 129, group G, wave 23, marked rework). Lean process: built 2026-12-23 with Polynomials and rationals on
branch `claude/tools-v2-pcalc3`; waiting for the independent review. Plan: `docs/tools-v2-plans/pcalc-vectors-matrices.md`.
Decisions are also in `docs/tools-v2-owner-log.md`; contested points in `docs/apprecalc-needs-author.md`
("pcalc-lean3-v2").

## The ideas (four tabs, one idea each)

1. **Vectors:** a vector is an arrow: its components, its length √(x² + y²) and its direction angle; u + v is one trip
   after the other (tip to tail); k·u stretches, shrinks or flips u along its line; u · v is the shadow of u on the line
   of v times |v| (its sign says whether the angle is less or more than π/2).
2. **Moving point:** the position at time t is the start plus t times the velocity; the changes Δx and Δy since t = 0
   over the time are the average rates (the same on every interval for a line).
3. **A matrix moves the plane:** the columns are where (1, 0) and (0, 1) land and every point follows; areas are
   multiplied by |det A| (flipped when det A < 0, squashed when 0); A⁻¹ moves everything back.
4. **Transition matrix:** each step the matrix moves shares between two states; the counts settle at the steady state.

Owner's bar: vectors as arrows (components, magnitude, direction, sum, scalar multiple, dot product as projection),
parametric motion along a line, matrices as transformations of the plane (a grid that bends, the determinant as the area
scale, inverses undoing a move), and transition matrices for states.

## Research (rule 10)

From the plan (read as text, not opened this session): PhET Vector Addition (drag the tips, the sum follows, components
shown: taken, plus tip to tail with the parallelogram); 3Blue1Brown, Essence of linear algebra ch. 3 and 6 (the grid
carried smoothly by the matrix, area scaled by the determinant: taken as the floor tiles and a house carried from I to
A); GeoGebra 2×2 matrix transformation (drag the columns rather than type entries: taken). The course's notes for 4.14
(`precalculus/data/notes/matrix-modeling.html`: bikes between two stations, "from" across the top) set the transition
tab's convention.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Vectors" (opens here) | purpose line, four mode buttons (Size and direction, u + v, k·u, u · v), Show me how; graph paper; u blue, v pink, results green; labels u ⟨3, 2⟩ etc.; cause line | drag the tip of u (loud) and of v (arrow keys one unit); in k·u a quiet k knob along the line of u (−3 to 3 by 0.5, k·u kept on the paper) | tabs; "Explore" in the top bar |
| Tab 2 "Moving point" | path picker (line, thrown ball, circle, clockwise, ellipse); the wake, time marks at t = 0, 1, 2, ..., a drawn boat, the legs Δx and Δy since t = 0 and the displacement; on the line the start and the velocity arrow at the boat; x(t), y(t) under the plane; Run on the paper | drag the boat along its path (t); Run plays t; on the line drag the start (t = 0; hidden while the boat sits on it) and the tip of the velocity arrow | tabs |
| Tab 3 "A matrix moves the plane" | matrix picker (shear, rotate, reflect, stretch, general, squash); A printed with its columns in their colors; the floor tiles and a house carried by A, the unit tile with "area 2", "area 1, flipped" or "area 0: squashed"; "Undo with A⁻¹" and "Carry the plane" on the paper | drag the two column tips (half units, to ±4); Carry the plane animates I to A; Undo with A⁻¹ animates back (A⁻¹ printed), "Do A again"; disabled "No inverse: det A = 0" when singular | tabs |
| Tab 4 "Transition matrix" | situation picker (bikes 400 and 100, bikes 100 and 400, phone plans); two racks of drawn bikes with their counts and stay chances, the moving arrows with their chances, T printed, a chart of the counts each step with both steady states | drag the day knob (0 to 12); Step through time (holds each step); drag the A to B and B to A chances (0.05 to 0.95); a one-step change shows the bikes that move riding across | tabs |
| "?" sheet | Show me how, how the pictures are drawn, what you see, Your own matrix (a, b, c, d; Use it), keys | Use it opens tab 3 with that matrix; close or Esc returns | |
| Test yourself | the shared drill, nine kinds; the "Beyond the exam" pill | as every AP® Precalculus drill | "Explore" |

## Design notes

- **One color per idea:** u and the first column blue, v and the second column pink, every result green (u + v, k·u,
  the shadow along v, the velocity, the unit tile, the steady states); x legs blue-grey, y legs amber; a shadow against v
  and a flipped tile orange.
- **The picture shows the concept:** the dot product is drawn as the shadow with its right angle and the angle arc; the
  matrix carries real tile lines (a grid that turns and slants) and a house, so a flip and a squash are seen; the bikes
  ride from rack to rack.
- **Animated changes:** a new matrix carries the plane from I (0.7 s), Undo carries it back; one day forward or back
  shows the moving bikes (0.65 s); drags are live. Reduced motion: a cross fade.
- **Numbers:** components and entries as typed (−1.5); magnitudes exact and decimal (√13 ≈ 3.606); angles as π
  multiples when exact, else three decimals; products bracketed when negative ("(−1.5)(0.5)").
- **Cause lines:** "u ⟨3, 2⟩ + v ⟨−1, 3⟩ → add the x's and the y's → u + v = ⟨2, 5⟩"; "u · v = 3(4) + 2(−1) = 10 →
  positive: θ < π/2 → u · v = shadow × |v|"; "t = 2 → x = 0, y = 0 → on [0, 2]: Δx/Δt = 1.5, Δy/Δt = −1"; "det A =
  2(2) − 1(1) = 3 → areas × 3"; "Day 2 → A: 0.8(350) + 0.3(150) = 325 → B: 175 → steady state 300 and 200".
- **Takeaways:** at the end of Run (a line's rates never change), of Carry the plane (columns and area), and at day 12.

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Views Motion / Vectors / Matrices (switch in the dock) | four tabs (Transition matrix new) |
| Motion: five paths, Play (key `apprecalc-vectors-matrices-play`), t slider, arrow keys | tab 2: the path picker, the boat dragged (key `-boat`), Run; the slider goes |
| x(t) and y(t) graphs beside the plane | x(t), y(t) written under the plane; the legs Δx, Δy since t = 0 with the average rates in the cause line. The two small graphs are dropped from Explore (logged); the drill's `param` and `prates` kinds and their figure keep them |
| Interval [t₁, t₂]: displacement, legs, secants | the interval starts at t = 0 and ends at the boat; a free t₁ moved to Test yourself (`prates`) |
| Vectors: drag u, v; u + v, u − v, k·u (slider) | tab 1: Size and direction (new), u + v, k·u (knob on the line), u · v (new); u − v moved to Test yourself's combinations and "?" (logged) |
| Matrices: six presets or your own 2×2, slider or Play carries every point, unit square to |det A|, "Undo with A⁻¹", a draggable point and its image | tab 3: the presets, the columns dragged, your own matrix in "?", Carry the plane, the unit tile and the house, Undo with A⁻¹; the single point and its image moved to Test yourself (`transform`, logged) |
| Test yourself: 5 contexts, ids `vectors-matrices:<context>:<step>`, `?seed=`, `#quiz` | kept, plus `line`, `direction`, `dotangle`, `markov` |

## Practice depth (counted by `scripts/test/apprecalc-tool-vectors-matrices.test.mjs`, 4000 seeds; floors in the test)

| Kind | What varies | Problems | Answer sets | Floor |
| --- | --- | --- | --- | --- |
| param | x linear, y quadratic, t₀, the interval on one side of the turn | 3939 | 1585 | 2000 / 800 |
| prates | the same paths, [t₁, t₂] | 3805 | 132 | 2000 / 100 |
| line (new, 4.4) | A in −5..5², the velocity, t₀ (incl. ½, 1.5, −2), the target x | 3982 | 3952 | 2000 / 2000 |
| vectors | u, v, k | 3638 | 3128 | 2000 / 1500 |
| direction (new, 4.8) | half from components (−9..9², the scaled vector's magnitude 2..10, x or y), half from |v| 2..12 and θ a multiple of π/6 or π/4 (and −v) | 1870 | 1831 | 1200 / 1000 |
| dotangle (new, 4.8) | u, v in −5..5² (a quarter perpendicular), never parallel | 3138 | 1361 | 1800 / 900 |
| transform | A, the point | 3908 | 2444 | 2000 / 1500 |
| inverse | A (a quarter singular) | 1872 | 206 | 1200 / 150 |
| markov (new, 4.14) | three situations, stay 0.5..0.95 and move 0.05..0.5 by 0.05, totals 400 to 1000, the split | 3125 | 1977 | 1800 / 1200 |

Quality checks (2000 seeds per kind): the key is never the only longest or shortest option in more than 40% (worst:
param `dir` 26%, dotangle `sign` shortest 23%); no option's verdict sets it apart; no misprinted forms. The validator
(`scripts/lib/apprecalc-tool-checks/vectors-matrices.mjs`) judges every option of the inverse and sign steps from the
matrix and the angle (exactly one true), recomputes every key (shoelace areas, elimination for A⁻¹, atan2 for angles,
stepping T 4000 times for the steady state). Typed forms accepted: exact roots (sqrt(13)), fractions, π (7pi/6, 7π/6),
cos expressions, three decimals rounded or cut.

Fixed on the way (the review's lessons): the inverse step "Does A have an inverse?" had one "Yes" and two "No" options
(or the mirror), so the lone verdict was the key: now four "det A = d, so A has (no) inverse" statements, two of each
verdict, only one true; the singular image step's options balanced in length; the old drill's "+ 0²" in magnitudes left
out.

## Decisions made for the owner

- Four tabs; the transition matrix tab is new (owner's bar); Unit 4 stays "beyond the exam" (pill and intro).
- Graph paper for vectors and matrices, a drawn boat on the path, drawn bikes in racks.
- The dot product drawn as a shadow (projection) with its signed length; the drill asks for it (see needs-author).
- The x(t) and y(t) mini graphs left out of Explore; u − v and the single mapped point moved to Test yourself.
- The velocity knob at the tip of the arrow drawn from the boat; the start knob hidden while the boat sits on it.
- Direction angles in radians in [0, 2π).
- Transition matrices with "from" across the top (the course's notes), a day knob to 12, chances 0.05 to 0.95.

## Checks

Sweep `scripts/tools-v2/pcalc-vectors-matrices-sweep.mjs`: 60 states per width and theme (four vector modes × four
vector pairs, five paths × three times and a dragged line, six matrices carried and half carried, undo, your own matrix,
three situations × four days), first visit, "?", #quiz, a real drag of u's tip and Undo with A⁻¹. See the Checks line at
the end of this file for the counts of the run handed in.

## Not done, and what I am not happy with

- Vectors and the matrix are on plain graph paper (no river or tiled room scene as the plan suggested).
- On a phone the vector tab's labels for |u| and θ sometimes find no room (the cause line has them).
- No real phone and no screen reader pass; only the 390 and 1440 sweeps.

Checks line (run handed in, 2026-12-23): sweep at 390 and 1440, light and dark: 240 states, 3824 checks, 0 failures;
`apprecalc-tool-vectors-matrices` 9 tests pass (all 73 apprecalc tool tests pass); `check-apprecalc-content` 0
failing; `build-apprecalc --check` and `build-apcalc --check` clean; `check-site` OK (the page description shortened to
140 characters); `check-weight` within budget; `check-tool-use` (local copy of the list) reports frame v2, one event of
each kind, nothing under automation; `check-legibility` on the page clean. Every Test yourself kind opened in a browser
at 390 with a wrong answer: figure, feedback, no console errors.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/pcalc3-review-2026-12-23.md` (BLOCK, must fixes M1 to M3 here).

- **M1, the k knob:** on entering k·u, after u moves in another mode and on a resize, |k| comes down by halves until k·u
  and its knob are on the paper (k = 1 always is, since u is). Sweep check: every lattice u the Size and direction tab
  (and u · v) allows, with k = 3, −3 and 2, then k·u: the knob at k·u and on the paper, at 390 and 1440.
- **M2, the racks:** one drawn icon stands for `per` of them, the smallest of 5, 10, 20, 25, 50, 100 … that lets the
  larger total fit a rack (one scale for both racks), and the scale is printed ("one drawn bike = 20 bikes"). The chance
  knobs moved up so their tags clear the count printed at the top of each rack; both counts always show. Sweep check:
  icons = count / per within one icon in both racks, both counts present and equal to Tⁿx₀, the scale printed, at
  every day and width.
- **M3, the purpose line:** "start plus t times the velocity" only on the Line; the other paths read "Position at time
  t is (x(t), y(t)); the legs show the change since t = 0." Sweep check on every path.
- **|v| in u · v (should 5):** |v| is drawn beside v when there is room and is always in the cause line ("u · v = shadow
  × |v|, |v| = √10 ≈ 3.162"). Sweep check: the value equals √(v₁² + v₂²).
- **Transition matrix (should 6):** phone plans are drawn as phones; T is printed as a 2 × 2 matrix with brackets, its
  columns (from A, from B) in the racks' colors, as tab 3 prints A. Sweep check: phones exactly for the phone plans, no
  "T = [" line.
- **Matrix tab (should 7):** a new matrix gets its own view (the range was read only on a resize, so Squash's (2, 4)
  sat on the paper's edge); the area label tries nine spots on the tile, then beside it, then beside the printed
  matrix. Sweep check: an area label in every state with the matrix fully carried.
- **Direction angles (should 4):** the brief is kept and the code follows it: θ is a multiple of π/6 or π/4 (12 angles;
  the odd multiples of π/12 needed the sum identities). The degree slip now asks for exact values a student knows.
  Depth 1870 problems, 1831 answer sets (floors 1200 / 1000). Node test.
- **dotangle sign step (should 3):** three statements (> 0, = 0 "exactly π/2", < 0), each true for some pair and exactly
  one true here; the always-false fourth is gone. Node test: every option text is the key for some problem.
- **k knob screen reader text (should 10):** "k = 2, so k·u = ⟨6, 4⟩", never another mode's cause line.
- **Trailing zeros (should 11):** approximations keep three places in Explore and the solutions (≈ −1.240); an exact
  decimal reads "=" (31/5 = 6.2). Node test on the solutions.

Checks line (fix round, 2026-12-23): sweep at 390 and 1440, light and dark: 240 states, 3828 checks, 0 failures;
`apprecalc-tool-vectors-matrices` 10 tests pass; `check-apprecalc-content` 0 failing; `build-apprecalc --check` and
`build-apcalc --check` clean; `check-site` OK; `check-weight` within budget; `check-legibility` on the page clean.

### After the recheck (2026-12-23)

- Exact values print with "=": the direction components, x and y, and the steady state use the three-place test
  (−1.5, 4.5, 562.5), as the projection did. A node test in both tools evaluates the expression before every "≈" over
  3000 seeds per kind and refuses any value within 1e-9 of three places (it caught the old code).
- The same-direction component reduces its fraction when |v| is whole (36/5 = 7.2, not 72/10); "√61 = √61" prints once.
- The day knob's screen reader text is its own ("Month 12: Plan A 661.592, Plan B 338.408"), right on opening the tab
  and after a situation switch. Phones are 10.5 tall on rows 15 apart; both "settles at" labels have six spots each.
  Sweep checks for all three.

Checks line (after the recheck): sweeps at 390 and 1440, light and dark: vectors 240 states, 3828 checks, 0 failures;
polynomials 184 states, 2936 checks, 0 failures; 77 apprecalc tool tests pass; content check 0 failing;
`build-apprecalc --check`, `build-apcalc --check` clean; `check-site` OK.
