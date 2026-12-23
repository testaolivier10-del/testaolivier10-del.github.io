# Tools v2: AP® Physics 1 Scaling drills (brief and build notes)

Status file for the v2 rebuild of `physics/tools/scaling-drills.html` (free; rollout row 108, group C, wave 7).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-scaling-drills.md`; lean process (one builder
for Lab design, Rotation lab and Scaling drills). Branch `claude/tools-v2-phys3`. NOT merged: one independent review
comes first. Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/scaling-drills.js`: Explore rewritten (`explore2`); Test yourself (the drill, its factor
  figure, unit columns and conversion pictures) unchanged. `.css`: the `.sd2` rules added.
- `physics/assets/tools/math/scaling-drills.js`: 21 more unit check expressions (44 in all) and wider factor sets.
- `physics/data/tools/scaling-drills.json`: the new expressions in their topics' contexts (Unit check now offered in
  five more contexts), the intro. `physics/data/pages.json`: `"kit2": true`.
- Validator: the base units of each new expression worked out by hand (`DIMS`). Tests: pool depth per kind, the six
  drawn relations' powers, keys by length. Sweep `scripts/tools-v2/phys-scaling-drills-sweep.mjs` (`--frames`).

## Research (rule 10), from the plan
PhET Gravity Force Lab (drag a mass or the distance, the force arrows resize; known), Khan Academy's proportional
reasoning exercises (known), PhET Unit Rates (known). None was opened this round. Taken: the handle on the drawn
quantity with the result redrawn at once. Ours adds: the result drawn in before sized units, so ×4 is four of them and ×¼
a quarter of one (the factor is counted, not read), and a Two changes tab where the factors multiply.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 One change (opens here) | purpose, Show me how; six situation chips (Gravity, Spring, Kinetic energy, Round track, Pendulum, Wrench) on the picture; the drawn situation with its factor label ("r ×2"); the before and now strip (the before bar, the now bar in before sized units, the pill "×¼"); cause line; Start over | the factor handle on the quantity (×½, ×1, ×2, ×3, ×4; arrow keys; the moon, the bob and the hand can be grabbed themselves); the chips | top bar; tabs |
| Explore, 2 Two changes | the same with a second, quiet handle (×½ to ×3) | both handles; the chips | top bar; tabs |
| "?" | Show me how, how the pictures work, the relations, keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (four kinds), unchanged | "Kind of problem" | Explore in the top bar |

## The one idea
When one quantity is multiplied, the result changes by that factor raised to its power in the equation; changes made
together multiply. Cause line: "r ×2 → Fg ∝ 1/r² → Fg ×¼"; Two changes: "v ×3 + m ×2 → 9 × 2 → K ×18". Takeaway after a
drag: "Squared in the denominator: square the factor and flip it." (one per power: squared, squared in the denominator,
in proportion, under a square root, in the denominator, not in the equation); Two changes: "Each change gives its own
factor; multiply them: 9 × 2 = 18."

The six situations (each relation and its powers from the course's equations sheet): two moons (F_g = Gm₁m₂/r²: r and
m₁), a stretched spring (F_s = kx: x and k, the coil's wire thicker for a stiffer spring), a pickup (K = ½mv²: v and m,
crates for the mass), a car on a round track seen from above (a_c = v²/r: v and r), a pendulum (T = 2π√(L/g): L and the
bob's mass, which changes nothing; it swings with its period to scale), a wrench on a bolt (τ = rF with the push at 90°:
r and F). A chip shows only once its topic is published.

## What is on screen in Explore (1440, One change)
Outside the picture: 2 tabs, purpose (9 words), Show me how, the cause line (3 pills), Start over. On the picture: 6
chips, the situation with 2 or 3 labels, 1 knob, the strip with 4 labels (the quantity's name, before, now, the pill).

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Relation picker (31 relations in 22 contexts) | 6 drawn relations as chips; all 31 in Test yourself |
| Three sliders in the panel | The factor handle on the drawn quantity (one or two) |
| Picture and Bars views | One picture with the before and now strip (the bars' job) |
| Reset to × 1 | Start over |
| Drills (One quantity scaled, Two changes at once, Unit check, SI conversions), ids `scaling-drills:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged (deeper pools) |

## Depth (3000 seeds per context and kind; the test asks the floors)
Different problems / different final answers: factor 506 / 29 (was 301 / 18), combo 1881 / 158 (was 593 / 68), unit
check 44 / 15 (was 23 / 13: one problem per expression, so 21 expressions were added), conversions 1799 / 49. No choice
key is the only longest option more than half the time.

## Accuracy
Each relation's power is the equations sheet's (the test checks the six drawn ones). The pendulum's period does not
depend on the mass (the Two changes tab shows ×1); the torque assumes the push at 90° to the wrench (said in "?"). The
sweep checks on every state and drag frame: the now bar is the factor's units long and the before bar one unit, one
divider per whole unit, the pill and the cause line print the factor, the factor labels on the picture, the
pendulum's drawn period √L times the ×1 period, the bar inside the stage.

## Decisions made for the owner
1. Explore draws six relations (gravity, spring force, kinetic energy, centripetal acceleration, pendulum period,
   torque); momentum and power from the plan, and the other relations, stay in Test yourself.
2. The result is drawn as a before and now strip in before sized units (the old Bars view's job) instead of resizing
   arrows inside each picture.
3. Factors snap to ×½, ×1, ×2, ×3, ×4 (×3 at most in Two changes so the strip stays readable on a phone).
4. Unit check gets 21 more expressions and Test yourself wider factor sets (×5, ×6, ×8, ×10, ×1.5, ×⅕ and more).

## Checks (2026-12-23, the three tools of this round)
- `node --test scripts/test/apphys-tool-*.test.mjs`: 110 pass. `check-apphys-content --check`: 0 failing;
  `build-apphys --check` clean.
- `check-site` (no broken local references) and `check-weight` (all budgets within range) clean.
- `check-legibility` on the three pages: no findings (after the off-picture text measurer is left empty).
- `check-tool-use` with a local copy of its list (the three pages added): one of each event per visit, frame v2,
  nothing under automation.
- Sweeps at 390 and 1440, light and dark (one width per process, as asked for this round): Lab design 48 states / 643
  checks, Rotation lab 81 / 949, Scaling drills 64 / 754 per width, 0 failures; the dark runs assert the page is dark.
  `--frames` at 390 and 1440: Lab design about 3000 frames (a timed reading on each bench, Take 6, an axis slide, a
  slip sliding in), Rotation lab about 2100 (Watch it, the race, a hand drag), Scaling drills 108 drag frames, 0
  failures. Not run this round: the other eight widths and the CPU throttled frame timing.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/phys3-review-2026-12-23.md`.
- Must fix 3: the second handle in Two changes is a full kit knob (no `quiet`), key `apphys-sd-b`, with a kit tag at the
  knob (`m₁ ×2`) and the side per scene (`tag2` in EXR). Mass and spring constant handles ride a four stop purple track
  beside the object (`trk2`); the old positions did not depend on the factor, so a drag always picked ×½. One time cue
  `apphys-sd-two-b` ("Now change m₁ too") at the second knob; its tag waits while the cue shows. The cause line names
  both changes. Sweep: `second()` in `scripts/tools-v2/phys-scaling-drills-sweep.mjs` (full knob with arrows, tag text,
  inside the stage, clear of and nearer to its own knob than the first, both names in the cause line) on every Two
  changes state, plus a first visit check of the cue and a real drag of the second knob.
- Should fixes: m ×½ draws a smaller pickup over a dashed ×1 outline; the wrench says bolt and push (`names`, `say`);
  "?" drops "the old Bars view"; wide stages draw the situation in a centered column (`ox()`, `cw()`); unit check
  contexts list their own and every earlier topic's expressions, half the problems on their own.
