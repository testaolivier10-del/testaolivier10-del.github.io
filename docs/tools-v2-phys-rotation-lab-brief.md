# Tools v2: AP® Physics 1 Rotation lab (brief and build notes)

Status file for the v2 rebuild of `physics/tools/rotation-lab.html` (Premium; rollout row 92, group P, wave 21).
Standard: `docs/tools-v2-standard.md`; plan: `docs/tools-v2-plans/phys-rotation-lab.md`; lean process (one builder for
Lab design, Rotation lab and Scaling drills). Branch `claude/tools-v2-phys3`. NOT merged: one independent review (with
a physics accuracy check) comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`.

## Files
- `physics/assets/tools/rotation-lab.js`: Explore rewritten (`explore2`); Test yourself unchanged (its figures still
  drawn by `figure`). `.css`: the `.rl2` rules added.
- `physics/assets/tools/math/rotation-lab.js`: `explore` (the wheel, `spin`, `race`, `skater`) added; the drills
  deepened (wider pools, the race's rotational energy in J, the stool's and ellipse's choice asked before the last
  number, the orbit's scaling choice shown in any order, option texts whose key is not the longest).
- `physics/data/tools/rotation-lab.json`: intro and about. `physics/data/pages.json`: `"kit2": true`.
- Validator: the race's new step recomputed. Tests: pool depth per kind, the Explore models (τ, α, ω, L; L kept; the
  race's shares), keys by length. Sweep `scripts/tools-v2/phys-rotation-lab-sweep.mjs` (`--frames`).

## Research (rule 10), from the plan
PhET Torque and Ladybug Revolution (ω and α on a turntable; known), the classic hoop, disk and sphere race and the
spinning stool demo (known), PhET Gravity and Orbits (known). None was opened this round. Taken: the instant response
of a turntable to a torque, the race of shapes, the skater. Ours adds: one wheel used in two tabs (spin it up, then race
it), every quantity drawn to its number at once (the force and its lever arm for τ, the weights for I, the slope of an ω
against t strip for α, the turning and a curved arrow for ω, a second curved arrow for L that grows only while the
torque acts), and the skater's L arrow that never changes size while the ω arrow follows the spin.

## Navigation map
| Screen | What is on it | Each control | Back |
|---|---|---|---|
| Explore, 1 Spin it up (opens here) | purpose, Show me how; the wheel on its stand (rim, spokes, four brass weights), the hand's push arrow on the rim, R; the ω and L curved arrows; the ω against t strip with the push band; time bar "t = … s of 3.00 s", Watch it; cause line; Start over | the push arrow's tip (0.5 to 2.5 N, keys); the weights (quiet, 6 to 18 cm, keys); time bar; Watch it; Back to the start | top bar; tabs |
| Explore, 2 Skater | the skater on ice from a little above, the hands' path on the ice, L over the head, ω round the skate, I and K | the hands' path knob (0.20 to 0.80 m; keys) | top bar; tabs |
| Explore, 3 Rolling race | the wheel and a solid disk on two lanes of one ramp, the finish line, times; two pairs of energy tubes (moving, spinning) | the weights on the wheel (0 to 18 cm, keys); time bar; Race; Back to the start | top bar; tabs |
| "?" | Show me how, how the pictures are drawn, keys, the course's How it works | close or Esc | same screen |
| Test yourself | the drill (five kinds), unchanged | "Kind of problem" | Explore in the top bar |

## The one idea per tab
1. **Spin it up.** "A push makes torque: watch ω and L grow." Cause line: "τ 0.300 N·m → I 0.0350 → α 8.57 rad/s² →
   after 1.0 s ω 8.57 rad/s → L 0.300 kg·m²/s". Takeaway after Watch it: "The torque acted for 1.0 s: L = τt = 0.300
   kg·m²/s. Once the push stopped nothing changed L, so ω stayed 8.57 rad/s."
2. **Skater.** "Pull the arms in: what stays the same?" "I 1.74 → L 15.0 kept → ω 8.62 rad/s → K 64.7 J"; takeaway when the
   hands are in: I smaller, L the same, ω larger, K up (the arms did work).
3. **Rolling race.** "Where the mass sits decides who rolls faster." "weights 0.18 m out → β 0.857 → 46% of K spinning →
   1.48 s vs 1.33 s → disk first"; takeaway after the race.

## What is on screen in Explore (1440, Spin it up)
Outside the picture: 3 tabs, purpose (7 words), Show me how, time bar with its name, Watch it, cause line (4 pills),
Start over. On the picture: the wheel with 4 weights, the push arrow and hand, the lever arm, 2 curved arrows, 7 labels
(τ, F, R, I, ω, L, α), the strip graph with its axes and ticks, 2 knobs.

## Explore against Test yourself (nothing dropped)
| Old | Now |
|---|---|
| Rolling race: racers picker (hoop, disk, sphere, block), ramp angle, Race | Rolling race: your wheel against a solid disk, the weights as the control; hoop, sphere and block in Test yourself (Rolling race, Rolling down a ramp) |
| Energy shares bars | The moving and spinning tubes |
| Spinning stool: dumbbells slider, Arms out, Spin, bars of I, ω, L, K | Skater (arms in and out, I, ω, L and K on the picture); the stool with dumbbells in Test yourself |
| Orbit: launch speed, Launch, K, U, E columns | Test yourself (Circular orbit, Elliptical orbit) and "?" |
| (new) | Spin it up: τ, I, α, ω and L on one wheel |
| Reset | Start over; Back to the start |
| Drills, ids `rotation-lab:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged (deeper pools; one new step, `race` `Kr`) |

## Depth (3000 seeds; the test asks the floors)
Different problems / different final answers: race 2142 / 91, speed 1089 / 169, stool 1955 / 1772, orbit 638 / 214,
ellipse 343 / 237 (before: race 698 / 3, stool 779 / 1, orbit 264 / 3, ellipse 64 / 1). Keys: the race's winner, the
stool's energy source and the ellipse's energy choice were the only longest option (74% to 100%); the orbit's scaling
key was always the second option. All fixed.

## Accuracy
The wheel: I = m_rim R² + 4 m_w r² (spokes massless; said in "?"); τ = RF with F along the rim; α = τ/I; ω = αt; L = Iω =
τt; a free bearing after the push. The skater: I = I_body + 2 m r² with the arms as 3.0 kg at each hand (a model, said in
"?"); L kept, K = L²/2I rises (the arms do work). The race: rolling without slipping, a = g sin θ/(1 + β), the spinning
share β/(1 + β), static friction does no work. The sweep checks on every state and frame: τ, I, α, ω, L printed as the
model at the drawn moment, the ω and L arcs' sweeps to their scales, the graph dot at (t, ω), the push arrow only while
the push acts and to scale, the skater's L arc constant, the hand path at r, the racers at their model positions on
their lanes, the tubes filled to their energies, the finish times, the cause line.

## Decisions made for the owner
1. A new first tab, Spin it up (τ, I, α, ω and L on one wheel), as the owner's bar asks.
2. The spinning stool becomes a skater in Explore (the stool stays in Test yourself).
3. The rolling race is your wheel (weights in or out) against a solid disk; hoop, sphere and block stay in Test yourself.
4. The orbit scene leaves Explore (Test yourself keeps both orbit kinds).
5. Test yourself: wider pools, the race's rotational energy in joules added as its last step, two choices asked before
   the last number, option texts reworded so the key is not the longest.

## Checks (2026-12-23)
See the checks section of `docs/tools-v2-phys-scaling-drills-brief.md` (one run for the three tools).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/phys3-review-2026-12-23.md` (no must fixes for this tool).
- Race: the back lane is a plank on two posts and the front lane a wedge, both ending at the finish line; on a phone the
  tubes shorten so "moving" and "spinning" both fit above the bench.
- Spin it up on a phone: the stand stands on a shelf above the graph's card; ω and L sit higher, clear of the card.
- Skater: two legs (one tucked); the boards sit above the head.
