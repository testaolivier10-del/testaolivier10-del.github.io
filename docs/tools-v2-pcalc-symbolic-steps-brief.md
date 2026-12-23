# Tools v2: AP® Precalculus Symbolic steps (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/symbolic-steps.html` (Premium, rollout row 104, group C, wave 7).
Lean process: built 2026-12-22 with Rate of change and Polar graphs on branch `claude/tools-v2-pcalc2`; waiting for the
independent review. Plan: `docs/tools-v2-plans/pcalc-symbolic-steps.md`. Decisions for the owner are also one line each
in `docs/tools-v2-owner-log.md`; contested points in `docs/apprecalc-needs-author.md` ("pcalc-lean2-v2").

## The ideas (two tabs, one idea each)

1. **Same or not?** A rewrite is only equal to the original where both are defined: check it everywhere, not at one x.
2. **Solve step by step.** Every move must keep the same solutions (the crossings of the two sides): a move that adds a
   crossing brings an extraneous solution, one that removes a crossing loses a solution; each move names its rule.

The owner's bar for this tool (2026-12-22): equivalent forms and solving exponential, log and trig equations step by
step, each step's rule visible, domain kept (no lost or extraneous solutions). The plan had only idea 1; idea 2 was added
for the owner's bar and is the bigger tab.

## Research (rule 10)

From the plan (lean process, no new research pass; the three were read as text in the plan, not opened this session):
Desmos (graph both forms and see whether they overlap: taken, with the domain made visible, which Desmos hides when one
curve simply stops), Khan Academy equivalent expressions (forgiving input and a hint ladder: kept for Test yourself),
WolframAlpha simplify with conditions ("for x > 0": taken as the strip's words and the takeaway). What ours adds: the
two expressions as two ropes that braid where equal, so "equal" never reads as one curve; and for equations, the two
sides of every line of work drawn, so the solutions are crossings that a move keeps, adds or loses.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Same or not?" (opens here) | purpose line, the expression picker, Show me how; graph paper with two ropes (green the expression, orange the rewrite), the strip under the axis, the glass on the strip; cause line; Rewrite (three choices) and Type one | glass (loud, the knob on the strip): x across the window, both values read at the hairline; picker: one of 8 expressions; Rewrite: one of its 3 rewrites; Type one: opens a field, Enter compares a typed rewrite (an unreadable one keeps the old rope and says so) | tabs; "Explore" in the top bar |
| Tab 2 "Solve step by step" | purpose line, the equation picker (7), Show me how; a notebook (your work, one line per move with its rule as a tag, Undo, Start over, the next moves as buttons) beside graph paper with the current line's left side (green) and right side (orange), pins at the crossings, rings for lost solutions, a gray band where the original is undefined; cause line | a move: the line is written, the ropes morph to the new sides, pins say kept / extraneous / lost; a tempting move strikes its line red and offers only "Undo this move"; the last move checks in the original and ends on the takeaway, then "Solve it again" | tabs; Undo; Start over |
| "?" sheet | Show me how, how the steps are checked, what you see, the rules used, how to type, keys | close or Esc returns to the same tab | |
| Test yourself | the shared drill, nine kinds | as every AP® Precalculus drill | "Explore" |

## Design notes

- **Picture:** graph paper pinned to a desk with two tacks; ropes drawn as a dark outline, a colored core and a light
  twist; where equal they twist round each other (a braid, ramped at the ends of the stretch), where one is undefined
  its rope ends in a knot. The notebook is ruled paper with a red margin, line numbers and rule tags.
- **Strip:** computed by the model's `compareForms`; slivers under 0.8% of the window (a touch, a rounding tie) join their
  neighbor; equal neighbors merge. Its words are 1 to 3: "same", "not equal", "only the original", "only the rewrite".
- **Numbers:** a value prints "= 1.5" only when three decimals are exact, else "≈ 1.386"; a solution prints exactly
  when it is a whole number or a multiple of π/24 ("x = 5π/6"), else "x ≈ 1.099".
- **Animates:** a move morphs the ropes where both lines are drawn and fades where only one is, the y range glides,
  labels and pins wait for the picture; a new line writes in. Reduced motion: a short fade.
- **Cause lines:** "x = −2 → ln(x²) ≈ 1.386 + 2 ln x undefined → only the original here"; "Product rule → x < 0 is
  allowed now → x = −2 is extraneous: not a solution of the original"; "Cancel sin x → sin x = 0 is thrown away → lost
  x = 0, x = π". Long names shorten to "original" / "rewrite" on the cause line (the screen reader hears them whole).
- **Outside the picture:** tabs, purpose line, one picker beside Show me how, the cause line and the rewrite choices
  (tab 1). The moves are on the picture (the notebook).

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| "Is it the same?": type an expression and a rewrite (cue key `apprecalc-symbolic-steps-rewrite`) | tab 1: the expression from a picker of 8, the rewrite from 3 or typed (Type one); the glass keeps the cue key |
| Examples to tap | the picker and the three rewrites (every old example pair is among them or typeable) |
| Both graphed, the rewrite dashed | two solid ropes that braid where equal |
| The band, piece by piece | the strip, from the same `compareForms` |
| Typing the ORIGINAL expression | not kept in Explore: the original comes from the picker (typing it is a later idea; logged) |
| Test yourself: 8 kinds, ids `symbolic-steps:<context>:<step>`, `?seed=`, `#quiz` | kept, plus `trig-factor`; four kinds generated |

## Practice depth (counted by `scripts/test/apprecalc-tool-symbolic-steps.test.mjs`, 6000 seeds)

| Kind | What varies | Problems | Answer sets |
| --- | --- | --- | --- |
| single-power | base, power, both exponents, multiply or divide | 1260 | 495 |
| single-log | log base, coefficient, shift, constant, sign | 288 | 96 |
| exp-eq | e or base 2, 3, 5, coefficient, constant, k | 1318 | 72 |
| log-eq (generated now; was 12) | base and exponent (N = b^c), factor pair, shift; sum of logs (one root extraneous) or log of a quadratic (both stand) | 983 | 227 |
| quad-ex (generated now; was 10) | base e, 2 or 3; roots −5 to 9; 0, 1 or 2 solutions | 543 | 243 |
| inv-trig | function, value, inner and outer, 8 triangles (was 4) | 1313 | 475 |
| trig-eq (generated now; was 16) | sin, cos, tan; every special value; f(x) or f(2x); A f + B = C forms | 652 | 46 (the solution sets the unit circle allows) |
| trig-factor (new, topic `trig-identities`) | sin or cos; two roots of the quadratic (one outside [−1, 1] a quarter of the time); plain, split, Pythagorean or double-angle form | 435 parameter sets, 321 distinct statements | 60 |
| trig-id (deepened; was 54) | 8 identities, angle ax, π/K for 5 K, three cos(2θ) forms; tan-dbl and tan-pyth two forms each and a factor 1 to 4 (2026-12-23) | 132 distinct statements (was 90; the old 1681 counted unused parameters) | 126 |

Counts of solutions vary (never always the same number): log-eq 1 or 2, quad-ex 0 to 2, trig-eq 1, 2 or 4, trig-factor
1 to 4. The validator (`scripts/lib/apprecalc-tool-checks/symbolic-steps.mjs`) rebuilds every key from the parameters
without the model's algebra: equations by substitution and a fine scan for every root (touching roots included), trig
forms by evaluating the original against the claimed single function.

## Decisions made for the owner

- A second tab, Solve step by step, for the owner's bar (rules visible, no lost or extraneous solutions); 7 equations
  with tempting moves (add the insides of logs, cancel through a coefficient, take ln term by term, multiply into the
  base, divide by sin x, cos 2x = 2 cos x, equate exponents of different bases).
- In Solve, a tempting move can be made and is then only undone (never graded); its line is struck red.
- The check step ends on the original equation's graph, so the solutions are its crossings again.
- Typing the original expression in Explore is dropped (the picker holds 8); typing a rewrite stays.
- New drill kind `trig-factor` under topic `trig-identities` (it uses the Pythagorean and double-angle identities).
- The quadratic-in-a-power kind also uses 4ˣ = (2ˣ)² and 9ˣ; its title is now "Quadratic in a power".
- trig-eq includes f(2x) on [0, 2π) (four solutions): in scope for 3.10? (needs-author).

## Checks

Sweep `scripts/tools-v2/pcalc-symbolic-steps-sweep.mjs` (shared checks in `pcalc-lean-sweep-lib.mjs`): 101 states per
width and theme (every expression with every rewrite at two glass places, the takeaway, a typed rewrite, every equation
at every stage of the safe path, every tempting move, the finished check; a real tap on a move and Undo), first visit,
"?" and #quiz. At 390 and 1440, light and dark: 404 states, 6448 checks, 0 failures (one passed on a second look).
`apprecalc-tool-symbolic-steps` 8 tests pass (depth floors, clean exact forms, counts vary, choice keys not the single
longest or shortest option, every Explore equation: safe moves never lose a solution, tempting moves change the set,
the check ends on the original's solutions; every rewrite's takeaway agrees with its stretches).

## Not done, and what I am not happy with

- The ropes' braid is a drawn twist, not a 3D rope; the notebook's ruled lines do not line up exactly with the math.
- A typed rewrite's takeaway is generic ("equal on (0, 4)…") and only on the window shown.
- Tab 2's notebook is one column on a phone; with six lines the graph sits lower on the page.
- Only the 390 and 1440 sweeps were run (lean process brief for this batch); no real phone, no screen reader pass.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/pcalc2-review-2026-12-23.md` (BLOCK on M2 here and M1 in Polar graphs).

- **M2, cos(A) or cos(−A).** The `trig-id` last step now asks for the whole single function ("Type the whole cosine,
  like cos(2x + pi/5)"), keyed `cos(x-pi/12)` with form `trig` (one trig function, no trig inside), so the grader
  compares cos(A) against cos(key) by value: cos(π/12 − x) is right, as are sin(π − A) for a sine and tan(A + π) for a
  tangent; the slips are wrapped in the same function and stay wrong; typing the original back is refused by its form.
  Done in the tool's model only (the shared drill and `pcalc-expr.js` are untouched). An equal single sine typed for "a
  single cosine" is accepted too (it is equal and a single function; logged). Validator: the last step is a single
  function of the right name typed whole, k times it equals the original, and no slip is graded right. Node tests
  "symbolic-steps M2" (3000 problems) and a planted wrong key.
- **S1.** The cosine slip's why: "the sign inside is the opposite of the sign between the terms".
- **S3.** Two or more lost rings share one tag ("lost x = 0, x = π"); the ring at x = 0 sat on the window's edge and
  its own tag found no room.
- **S4.** "x ≈ −1.646, x ≈ 3.646 are not solutions" (and "are extraneous: not solutions of the original").
- **S5.** Depth table corrected (distinct statements, not parameter sets); tan-dbl gains (1 − cos 2θ)/sin 2θ, tan-pyth
  gains sin θ cos θ/(1 − sin²θ), both a factor 1 to 4 in front with a k step (24 statements each, was 3).
- **S8.** The phone picker is 244 px wide at most, so "log₂ x + log₂(x − 2) = 3" shows whole.
- **S9.** A trig equation picked in Solve after another equation kept the 0 to 6 ticks: the trig flag was set only at
  layout, now on every frame, so the axis reads 0, π/2, π, 3π/2, 2π with the pins.
- Scan of every choice step (single-log domain is the only one): no option is also true.
- Checks: `apprecalc-tool-symbolic-steps` 10 tests pass; sweep at 390 and 1440, light and dark: 404 states, 6448
  checks, 0 failures (one passed on a second look).
