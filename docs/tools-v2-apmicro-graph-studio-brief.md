# Tools v2: AP® Microeconomics Graph studio (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/graph-studio.html` (free; PPC and supply and demand drills free,
the other graphs' drills Premium). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md`
(lean process); plan: `docs/tools-v2-plans/apmicro-graph-studio.md`; pattern: AP Macro's Graph studio
(`docs/tools-v2-apmacro-graph-studio-brief.md`, review `docs/tools-v2-reviews/macro3-review-2026-12-23.md`). Branch
`claude/tools-v2-micro3` (with Game lab). Waiting for the independent review; not merged.

## The one idea
You draw and label the exam's micro graphs from a scenario, graded point by point the way readers score them: axes,
curves, the shift, the new equilibrium, the point or line, the shaded area, and what is true at E2.

## Research (rule 10)
From the plan and Macro's brief, not reopened: EconGraphs (grab any curve), Columbia econpractice (practice graphs with
feedback, as text), MRU's surplus practice (areas named), the AP exam's graph rubrics. Plus the macro3 review (the
cross-problem guesser, result steps with two possible keys removed, wrong labels marked one by one).

## Explore (one screen)
- Quiet on the picture: **Graph** (eleven: PPC, supply and demand, surplus and policy, cost curves, perfect
  competition, monopoly, monopolistic competition, labor market, monopsony, externalities, Lorenz curve), **What
  happens?** (that graph's scenarios: a curve shifts, where a point is, a price line, an area), **Start over**,
  **Practice drawing it** (Test yourself on that graph).
- **The scene** (top band, or the left panel beside a single graph at 900 px and up): a street market (supply and demand,
  policy), a mill on a river with smoke or not (externalities), workers and a firm (labor, monopsony), an island (PPC),
  firms (costs, perfect competition as a row of identical stalls, one monopoly, a street of different shops), houses
  (Lorenz). Its signs read what the graph draws: the way the price (wage) and quantity moved at the crossing, the
  firm's profit or loss (ApMicroMath.graphStudio.readout), more or less equal.
- **The graph**: ApMicroGraph through `ApMicroTools.econ` (two panels drawn side by side, or stacked under 760 px), a
  knob on every curve the student can move (followers move with their leader: MR with D, MFC with S_L, AVC with MC;
  MSC and the line of equality fixed). A drag snaps to whole steps; E2 appears once the curves settle. A scenario plays
  its shift, then its point, price line or shaded area, with the takeaway its scenario gives.
- Counted at 1440: outside the picture the purpose line, Show me how, the cause line; on the picture 2 pickers, 2
  buttons, the scene (1 or 2 signs), 1 or 2 graphs, 1 to 4 knobs.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | The cue "Drag a curve" | Knobs; Graph; What happens?; Start over; Practice drawing it | "Test yourself" and "Explore" in the top bar |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Any graph" picker and Kind of problem; the rubric strip | Each step's controls, Check, Hint, Show the answer; the finished card | "Explore" in the top bar |

## Test yourself (flow and ids unchanged: `graph-studio:<context>:<step>`, problem codes, rubric strip, Premium gate)
New in the model and page:
- curves start a step off the middle (`spec.start`) on supply and demand, labor, monopsony and externality graphs and a
  PPC a step in (not on the policy market, whose areas the validator checks by hand on the centred graph), kept only where the checker passes and the key still grades full;
- each kind picks its keyed answer class first (shift and way, point, area, line), then a scenario;
- the result step draws one verb set (as Macro) with slips from the graph's own possible outcomes, and is not asked
  where only two keys are possible (every tax and subsidy shift, a corrective tax or subsidy, firms entering);
- every wrong label is marked on its own menu ("Not this one" / "Choose one") and the note lists the others; a PPC with
  its goods on the other axes is graded right;
- the seven reason steps carry two or three wordings per option, drawn so the key's length rank is spread evenly, and
  were rewritten so no subject or opening marks the key;
- 92 new scenarios (75 to 167: ppc 16, sd 23, policy 32, costs 14, pc 13, monopoly 15, monocomp 11, labor 9,
  monopsony 13, externality 13, Lorenz 8), five to eight more name sets per graph, Lorenz countries; the Lorenz shade
  kind dropped (one possible area: the Gini shade stays in Draw it).

## Pool sizes (`scripts/test/apmicro-tool-micro3-depth.test.mjs`, 1,500 seeds a kind)
| Context / kind | Problems | Answers | Scenarios |
| --- | --- | --- | --- |
| PPC draw / shift / mark | 285 / 162 / 126 | 24 / 18 / 6 | 16 / 9 / 7 |
| S and D draw, shift / move | 1,490 / 207 | 687 / 21 | 19 / 23 |
| Surplus draw, shade | 63 | 3 | 7 |
| Controls draw / shift / shade / mark | 264 / 54 / 380 / 54 | 14 / 5 / 5 / 4 | 17 / 6 / 5 / 6 |
| Trade draw, shade | 212 | 7 | 8 |
| Costs draw / shift / mark | 105 / 64 / 41 | 9 / 5 / 4 | 14 / 8 / 6 |
| Perfect competition draw / shift / mark | 278 / 56 / 422 | 9 / 4 / 5 | 13 / 7 / 6 |
| Monopoly draw / shift / shade / mark | 221 / 32 / 32 / 317 | 15 / 4 / 4 / 7 | 15 / 4 / 4 / 7 |
| Monopolistic competition draw / shade / mark | 168 / 40 / 213 | 10 / 4 / 6 | 11 / 5 / 6 |
| Labor draw / shift / mark | 611 / 397 / 527 | 81 / 45 / 36 | 9 / 6 / 3 |
| Monopsony draw / shift / shade / mark | 690 / 284 / 144 / 521 | 97 / 36 / 18 / 45 | 11 / 4 / 2 / 5 |
| Externality draw / shift / mark | 117 / 54 / 63 | 63 / 36 / 27 | 13 / 6 / 7 |
| Lorenz draw / shift | 64 / 56 | 8 / 7 | 8 / 7 |
(Measured before two monopsony shade scenarios were added; the policy contexts after their starting offsets were dropped, so they are thinner: surplus has only three correct areas.) Floors are 80% of these. Was (600 seeds): 1 to 24
problems in most kinds, 1 to 7 scenarios. Answers count graph keys and starting curves: a cost curve, monopoly or
Lorenz graph has only a few correct drawings, so the scenarios and words are the range there. Worst guesser on any
choice step: 40% (the natural monopoly reason step's length rank before its third wording; 39% elsewhere).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Graph chips, What happens select, Show me | Quiet pickers on the picture; picking a change plays it |
| A picked scenario graded at once (pills, caption) | Test yourself |
| Free graph: drag any curve, tap any area to hear its name | Knobs on every movable curve; the areas are named when a scenario shades them, and in Test yourself's shade steps (decision 2) |
| Why box, Details (axes, shifters, named areas) | The cause line and takeaway; "?" holds the axes, shifters, shift vs movement and how grading works |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore grades nothing; scenario checks moved to Test yourself.
2. Tapping any area to hear its name left Explore (areas appear with the scenarios that shade them).
3. 92 new scenarios; Lorenz "shade it" kind removed (one answer); result steps with two possible keys removed.
4. Reason steps' fixed claims are left out of the cross-problem guessers (as micro2's two fixed-claim steps) but face
   every per-problem guesser with varied wordings.

## Build notes
- `microeconomics/assets/tools/graph-studio.js`: `placed()` (one or two panels through `T.econ.graph`), `explore()`
  (`window.__gmx`), `quiz()` with `ppcSwap` and `markLabels`; `graph-studio.css` (`.gmx-*`, `.gs-bad`, `.gs-lbad`).
- Model `math/graph-studio.js`: `VOCAB`, `outcomeChoice` with `possible`, `startOf`/`startOk`, `keyClass`, `checkWords`.
- Validator: new shifters in `SHIFTER`.
- Sweep `scripts/tools-v2/micro-graph-studio-sweep.mjs` (44 states: every graph at the start and shifted, 21
  scenarios; then a real drag).

## Not done, and what I am not happy with
- The scenes are simple (one or a few buildings or a stall), below the flagship.
- On phones the two-panel graphs stack and the stage is long.
- Full ten-width sweep not run (lean round: 390 and 1440, light and dark).

## Checks run (2026-12-23)
`node --test` on the micro3 depth test (2 pass) and every apmicro tool test (60 pass); the apmicro content check (0
failing); build-apmicro and build-apmacro `--check`; check-site; check-weight; check-legibility on both pages (clean);
check-tool-use (Game lab reports frame v2); sweeps at 390 and 1440, light and dark: Game lab 62 states and 1,000
checks, Graph studio 96 states and 1,432 checks, 0 failures each.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/micro3-review-2026-12-23.md` (BLOCK; must fix 5 here, and the should fixes).
- **M5, reason steps.** `pc-loss` (and `pc-loss-2`), `msy-hire`, `natural-fair` and `ceiling-cs` rewritten: every
  pc-loss option has an absolute word or none asks for one ("all of its variable cost" in the key), the msy-hire slips
  reuse the key's nouns (one more worker, the wage of every worker) with wrong reasons, natural-fair's key no longer
  shares the most words, and ceiling-cs's four options pair two verdicts with two readings. `_patterns.mjs` gained
  `hits2` (no-absolute, word-majority), kept out of `hits()` so the earlier groups' tests are unchanged; the micro3
  depth test runs it on every reason step (and the cartel verdict) at 40%.
- **Should fixes.**
  - Monopoly: five shift causes (a cheaper substitute, more buyers, a cheaper complement, higher wages, a per-unit
    subsidy) and shade-only profit and total cost scenarios. A shade-only loss scenario is not added: the monopoly
    graph's cost curves give a profit at its profit maximum, so its areas have no loss region.
  - Surplus keeps the centred graph: the shaded cells only approximate a triangle whose corners leave the grid (12.0
    against 12.5 for consumer surplus one step off), so a general area check against the hand formula is not sound
    without the cell polygons; it has 7 scenarios and its 3 areas.
  - Controls: two more causes (a sugar tax, a subsidy for local farms). The stale monopsony shade floor is now 80% of
    286 / 18 / 4, and every floor was re-measured.
  - Wording: `costs-min-mc` "Diminishing marginal returns set in."; `mono-revenue-2` "earn as much revenue as it can";
    the `world-gain` reason step's slip "the old equilibrium quantity demanded and supplied" names both quantities.
  - Layout: stacked perfect competition (and labor) panels drop the market's price line carried right toward a firm
    panel that is now below; the knobs carry no tag (the curve's own label names it, so MC is no longer labelled twice).
  - Labor: `ApMicroGrade.graph`'s outcome point is graded from the curves drawn, as E2 is (`mic-grade.js`, one line;
    the apmicro graph and core tests pass), so labor demand alone keeps it when the market result is right.
- Scenarios now 176.

## Recheck fixes (2026-12-23)
- `pc-loss` and `pc-loss-2`: the No options use the key's nouns (variable cost, fixed cost) with wrong reasons;
  `labor-hire` reworded the same way; `msy-hire` "each extra worker". `hits2` also runs without its stop list on
  every reason step (`hits2(step, { stop: false })`).
- The test fixture `scripts/test/fixtures/apmicro-data/pages.json` is a copy of `microeconomics/data/pages.json`.
