# Tools v2: AP® Microeconomics Externality lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/externality-lab.html` (Premium, rollout row 141, group E, wave
24). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmicro-externality-lab.md`. Branch `claude/tools-v2-micro2` (with Surplus lab and Factor lab).
Waiting for the independent review; not merged.

## The one idea, three screens
1. Pollution (a negative production externality): the market makes more than is efficient; a per-unit tax equal to the
   harm a unit brings it to the efficient quantity and the deadweight loss disappears (CED 6.1, 6.3).
2. Vaccines (a positive consumption externality): the market makes less; a per-unit subsidy equal to the benefit to
   others fixes it (6.1, 6.3).
3. Public goods: each unit serves everyone, so marginal social benefit is the vertical sum of everyone's benefit; each
   alone buys too few, or none (the free rider) (6.2).

## Research (rule 10)
From the plan, not reopened: EconGraphs' externality graphs (opened for the plan: drag the tax, the loss shrinks), the
Federal Reserve externalities lesson (as text), PhET's scene style (pollution drawn, not a number). Took: the tax
dragged on the graph, the triangle that shrinks to nothing and opens again past the fix.

## The design
Straight lines in dollars and units, one model per tab, drawn with `ApMicroTools.draw`.
- **Pollution.** A paper mill upwind of a town: MPB = MSB P = 12 − 0.1Q, MPC P = 2 + 0.1Q (50 tons at $7), MSC = MPC +
  the harm a ton ($1 to $5, a quiet knob on MSC; $3 at the start: efficient 35 tons). The main control: S + tax dragged
  up. The scene: a puff of smoke for every 5 tons (bigger with the harm a ton) drifting over the town, a paper roll for
  every 10 tons, the river browner with output, "Harm to the town $X a day". When the tax equals the harm the two
  curves are labeled once, "MSC = S + tax", and the loss is gone.
- **Vaccines.** A town of 100 people beside a clinic: D = MPB P = 12 − 0.1Q, S = MPC = MSC P = 2 + 0.1Q, MSB = MPB + the
  benefit to others (quiet knob). The main control: D + subsidy dragged up. Each person is one shot; a person without a
  shot is ringed as protected when two neighbors have one; the clinic's sign shows what a person pays.
- **Public goods.** Three neighbors and a street at night: drag the number of lights (0 to 5) along the road; the graph
  stacks each light's three benefits (Ana's, Ben's, Cy's) into its MSB against MC (a quiet knob on the MC line); Each
  alone draws the three benefit steps separately and says how many each would buy.
- Cause line, Pollution: "Tax $1.50 < $3.00 → quantity 43 > 35 → DWL $6"; at the fix "Tax $3.00 = harm → quantity
  35 = efficient → no deadweight loss".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 12 words), Show me how, the cause line (3 pills). On the
picture: the scene (two or three short lines), Back to the start, one graph (axes, four curves and their names, the
deadweight loss with its label, E* and the market point, one or two price marks, one or two quantity marks), the main
knob and one quiet knob; Public goods: Each alone, the lights knob, the MC knob, 15 bars, the MSB steps, MC.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Pollution (opens here) | The cue "Drag supply up: a tax" | The tax knob; the harm knob; Back to the start; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Vaccines | The cue "Drag demand up: a subsidy" | The subsidy knob; the benefit knob; Back to the start | Tabs |
| Explore, Public goods | The cue "Drag to add lights" | The lights knob; the MC knob; Each alone (then Together); Back to the start | Tabs |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (four kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmicro-tool-micro2-depth.test.mjs`, 1,500 seeds a kind and context; the table counts)
| Kind (per context) | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Market vs efficient quantity (mill, flu, bees, music) | 1,468 each | 1,100 | 20 to 24 | 16 |
| Shade and size the deadweight loss | 1,453 each | 1,100 | 967 to 1,102 | 700 |
| The corrective tax or subsidy | 946 each | 700 | 30 | 24 |
| Public goods (lights, fireworks) | 1,500 each | 1,100 | 587 | 450 |
Was (800 seeds): 36, 18, 18 and 76 problems; the type and policy steps were fixed (the key always at one place), the
compare key the only longest 100%, the free-rider key the only longest 100%. Now: five stories a context (all the same
kind of externality: a cement plant, a tannery, a feedlot…; measles shots, boosters, smoke detectors…), dollars a step
from $1 to $15 and 8 quantity scales, every choice step shuffled, the compare, direction and free-rider steps balanced
two-by-twos in wordings of different lengths, and stems that ask for the statement right "reason and all". Small answer
sets are kinds whose answers are ideas (the kind, which point, which way) or the per-unit amount.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Externality type picker (four kinds, contexts mill, flu, bees, music, fireworks) | Explore draws two (Pollution, Vaccines); all four kinds and contexts are in Test yourself |
| External cost per unit slider | The quiet knob on the social curve |
| Corrective tax or subsidy slider, old curve faded | The main knob: the private curve dragged (no faded copy) |
| Public goods, three residents' MB stacked against MC; MC slider; together vs alone | Tab 3, the street drawn, MC as a quiet knob, Each alone |
| Four drill kinds, ids `externality-lab:<context>:<step>`, `?seed=`, `#quiz`, Premium gate | Kept |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore draws two kinds of externality (the mill's smoke, a neighbor's vaccine); the other two are practiced in Test
   yourself.
2. Protection on Vaccines is shown as a ring on people with two vaccinated neighbors: an illustration, not a model.
3. The scenes show the numbers (a puff per 5 tons, a person per shot); the harm to the town is harm a ton × tons.
4. Test yourself's stories are variants in the data (`variants`), all the same kind of externality per context.

## Build notes
- `microeconomics/assets/tools/externality-lab.js`: `ext(kind, policy, e)` and `pub(n, mc)`, `explore()`, `quiz()`
  unchanged; `window.__xlx` for the checks. `externality-lab.css`: `.xlx-*`.
- `microeconomics/assets/tools/math/externality-lab.js`: `variant()`, `words()`, `genQuantity`, `genDwl`, `genFix`,
  `genPublic` reworked; `microeconomics/data/tools/externality-lab.json` gains `variants` and wider `pk`, `qk`; the
  validator checks the reworded keys, that no step is fixed and that no second option reads as the key.
- Sweep: `scripts/tools-v2/micro-externality-lab-sweep.mjs` (20 states; the drawn loss against the model, smoke, rolls,
  shots, lamps and bars; a real drag; each tab's first-visit cue).

## Checks run (2026-12-23)
- Sweep at 390 and 1440, light and dark: 48 states, 810 checks, 0 failures each.
- Perf (CPU x4, a continuous drag of the tax): 390 median 16.7 ms, p95 49.9 ms; 1440 median 16.7 ms, p95 50.0 ms.
- Group checks: see `docs/tools-v2-apmicro-factor-lab-brief.md` "Checks run".

## Not done, and what I am not happy with
- The night street's sky is a large dark band on a desktop; the houses and posts sit in its lower half.
- On a phone the deadweight loss label can sit away from its triangle (with a leader).
- p95 frame times are right at the 50 ms bar on this shared machine.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/micro2-review-2026-12-23.md` (should fixes here). Decisions are rows in
`docs/tools-v2-owner-log.md`.
- **Vaccines count.** The scene no longer counts the ringed ("58 with a shot; ringed: helped by neighbors' shots");
  the ring stays as a picture of the external benefit (a person ringed when two of four grid neighbors have a shot).
- **Labels.** The two points' labels and the price marks are placed before the curve labels, and the quantity guides
  are kept clear, so "D + subsidy" is no longer crossed by Q_SUB; on a phone the benefit (or harm) knob has no tag
  (the cause line gives it), which cleared the market point; on Public goods the bar labels keep clear of the MC line
  (the "$38" bar label sat on MC at $40).
- **Option patterns** (the depth test, `scripts/lib/apmicro-tool-checks/_patterns.mjs`, 40%): the kind and policy
  steps come in three wordings each (the key's length rank was fixed per context, 50%); the comparison names buyers
  and sellers in every option (the key alone did: 44%); the deadweight-loss step is now "Which describes the
  deadweight loss triangle?", a two-by-two of where the tip is by its height at the wide end (the whole external
  amount or half), every option naming both quantities (the "back to zero" options named one, so "the two naming
  both" held the key).
- **Docs.** The cause line example reads DWL $6 (½ × 7.5 × $1.50).

Pools now (1,500 seeds; floors unchanged): quantity 1,498 to 1,499 problems, 90 to 108 answer sets; deadweight loss
1,482 problems, 1,063 to 1,179; fix 1,482 to 1,486 and 90; public goods 1,500 and 592. Checks: see the Surplus lab
brief's "Review fixes"; sweeps 48 states, 810 checks, 0 failures at 390 and 1440, light and dark.

## Recheck fixes (2026-12-23)
- **N3.** The DWL step uses one frame for all four options in a problem ("Its tip is at …" or "It narrows to a point at
  …"), with the height worded on its own ("$3 tall", "as tall as $3"); the kind and policy steps likewise ("A negative
  externality in production / from producing the good / from making it"; "A per-unit tax on producers / the firms that
  make it / …"), so the openings match and lengths still vary.
- **Feedback.** The DWL step says "the social cost curve (MSC) and demand meet" (or "the social benefit curve (MSB) and
  supply meet") at the efficient quantity; the private and social curves are parallel and never meet.
- The comparison and public-goods options share one wording per part (no wording word of one option alone).
Worst guesser rates now (1,500 seeds): kind 34%, comparison 36%, DWL 34%, policy 35%, free rider 27% (all length
ranks). Pools: quantity 1,493 to 1,495 / 90 to 108; DWL 1,387 / 1,162 to 1,265; fix 1,433 to 1,440 / 120; public
1,500 / 615.
