# Tools v2: AP® Microeconomics Cost lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/cost-lab.html` (Premium, rollout row 140, group E, wave 24).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmicro-cost-lab.md`. Branch `claude/tools-v2-micro1` (with Firm and market and Elasticity lab;
the first AP® Microeconomics tools on the kit), cut from `claude/tools-v2-all`. Waiting for the independent review;
not merged.

## The one idea, three screens
**As a firm hires, marginal product rises then falls, so marginal cost falls then rises and crosses AVC and ATC at
their lowest points.** One main control per tab:
1. Hire bakers: the bakers knob (0 to 8) on the bakery floor; per-unit curves MC, ATC, AVC, AFC (CED 3.1, 3.2).
2. Total cost: the same knob; TC, TVC and TFC, and MC as the slope of TC (3.2).
3. Change a cost: the rent (a fixed cost) and the flour (a cost per loaf), each a knob on its sign (3.2, the lump-sum
   tax trap).

## Research (rule 10)
From the plan, not reopened (lean process): Wolfram's short-run cost curves (sliders beside curves: what to avoid),
D. McCreary's cost curves visualizer (as text), EconGraphs firm theory (curves from one cost function, minimums
marked). Took: every curve from one function, the minimums marked, the reached part of each curve solid.

## The design
A bakery with one oven (the fixed plant) beside the cost graph (stacked on a phone). Output is one production function,
Q(L) = L (60 + 9L − L²) ÷ 2 loaves a day (0, 34, 74, 117, 160, 200, 234, 259, 272), each baker $100 a day, rent $150 a
day, flour $0 a loaf unless changed. The table rows and the curves come from the same function: the curves are drawn
in L (TVC = wL + mQ, MC = w ÷ MP(L) + m), so MC meets AVC and ATC exactly at their minimums; each row's AVC, ATC and
AFC sit exactly on their curves; each row's MC (ΔTC ÷ ΔQ for the rise to that row) sits on the MC curve where the
curve has that height, inside the row's quantities (the mean value theorem). Every number on screen is computed from
what is drawn at that frame.
- **Hire bakers.** Drag the knob: each new baker walks in from the door and their rack fills with the loaves they add,
  the rack's height to scale (marginal product), labeled +34, +40, +43, +43, +40, +34, +25, +13. The graph's curves
  are faint, solid up to the output reached; each hired row's four dots land on them; the minimums of AVC and ATC are
  rings named "min AVC" and "min ATC". The card: "The 5th baker adds 40 loaves (MP): 200 a day", "MC = $100 ÷ 40 =
  $2.50 (the change in cost ÷ the change in loaves)", AVC, ATC, AFC. The price axis grows or shrinks smoothly when
  the costs need room (never a jump).
- **Total cost.** TFC flat, TVC from zero, TC = TVC + TFC; the last baker's step on TC is drawn (ΔQ across, ΔTC up)
  and the card says MC = ΔTC ÷ ΔQ.
- **Change a cost.** All eight bakers; the rent sign and ten flour sacks (one filled for each 10 cents a loaf) carry
  their knobs; the old curves stay faint with subscript 1, the new ones get 2; the card and the cause line name what
  moved (rent: ATC and AFC up or down, MC and AVC stay; flour: MC, AVC and ATC up).
- Cause line: "Baker 5: +40 loaves → MC $2.50 (rising) → MC = AVC: AVC at its lowest".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 11 words), Show me how, the cause line (2 to 4 pills). On the
picture: the bakery (door, oven, up to 8 bakers and racks with their MP labels), the knob with its tag and 0 and 8 at
its ends, the graph (2 axis titles, ticks, 4 curve labels, 2 minimum labels), the card (2 or 3 lines). Change a cost:
the rent sign and the flour sacks with their knobs, the reset button.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Hire bakers (opens here) | The cue "Drag to hire bakers" | The knob: hire or let go one at a time; "?": help and the full table; Show me how: three callouts | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Total cost | The cue "Drag to hire bakers" | The same knob | Tabs |
| Explore, Change a cost | The cue "Drag the rent" | Rent knob; flour knob; "Back to rent $150, flour $0" | Tabs |
| "?" | Read; Show me how; the cost table | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (five kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every old kind and record id kept (`cost-lab:<context>:<step>`, graph steps
  `cost-lab:<context>:graph`); `?seed=` and `#quiz` kept.

## Pool sizes (`scripts/test/apmicro-tool-micro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| MP and MC from a labor table | 1,489 | 1,000 | 420 | 300 |
| MC and averages from total cost | 1,498 | 1,000 | 1,249 | 900 |
| The minimums of AVC and ATC | 1,499 | 1,000 | 60 | 40 |
| Fixed cost or per-unit cost | 1,500 | 1,000 | 501 | 400 |
| Shutdown and break-even prices | 1,499 | 1,000 | 900 | 600 |
The minimums kind's "why" step was the same question with the same key every time; it now asks about ATC or AVC,
before or after its lowest point (four keys), and its wrong reasons no longer share a clause with the key (the
majority-vote scan). Length: no choice step's key is the only longest or shortest more than 40% of the time; no
majority-vote or reverse pick finds it more than 40% of the time.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Hire worker button, one row at a time | The bakers knob (drag or arrow keys, both ways) |
| Table beside the graph (wide), one row under it (phone) | The row on the card; the full table in "?" |
| Tap a table row to light its points | Drag the knob to that row |
| Fixed cost and materials sliders | Change a cost: knobs on the rent sign and the flour sacks |
| Points landing on the curves, the reached part solid | Kept |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. A bakery (one oven) is the drawn factory; output is one smooth production function so the table and the curves
   agree exactly.
2. Each row's MC dot sits where the MC curve has the row's value (inside the row's quantities), not at the midpoint
   quantity, so the dot is on the curve and shows the table's number.
3. Total cost became its own tab (TC, TVC, TFC with MC as the slope), since the owner's bar names TC, VC and FC.
4. The shutdown and break-even prices stay in Test yourself here; Firm and market marks them on the firm's graph.
5. The table moved to "?"; the row being shown is on the card.

## Build notes
- `microeconomics/assets/tools/cost-lab.js`: `explore()` (three tabs, its model at the top: `Qc`, `rows`, `curveAt`,
  `minOf`), `quiz()` (drill, unchanged API); `window.__clx` for the checks. `cost-lab.css`: `.clx-*` (Explore), the
  old `.cl-*` (drills).
- `microeconomics/assets/tools/math/cost-lab.js`: the minimums kind's why step both ways; validator
  `scripts/lib/apmicro-tool-checks/cost-lab.mjs` checks it.
- Shared, opt in: `ApMicroTools.kit2` and `ApMicroTools.econ` (copies of Macro's, with the fixes), `ApMicroTools.draw`
  (numeric graphs: axes, text with measured boxes, label placement that never overlaps), the build's `t.kit2` branch
  in `scripts/build-apmicro.mjs`, `"kit2": true` on the three pages. The no-repeat block is unchanged.
- Sweep: `scripts/tools-v2/micro-cost-lab-sweep.mjs` on `micro-lean-sweep-lib.mjs` (17 states).

## Checks run (2026-12-23, 2 core container, other agents running)
- Sweep at 390 and 1440, light and dark: 42 states, 748 checks, 0 failures each. After the states: a real drag of
  three stations, frames while the bakers walk in.
- Perf (CPU x4, a continuous knob drag): 390 median 16.7 ms, p95 33.4 ms; 1440 median 16.7 ms, p95 33.4 ms.
- Group checks: see `docs/tools-v2-apmicro-elasticity-lab-brief.md` "Checks run".

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/micro1-review-2026-12-23.md`.
- M3: Change a cost's card and cause line come from `costDirs` in the page's pure block (`PURE-BEGIN` to `PURE-END`):
  each curve up, down or staying, from its own change; a lower rent with a flour cost gives "ATC shifts down (or up) at
  most outputs", judged over 34 to 272 loaves, and the cause line adds the crossing ("up past 267 loaves") on wide
  screens. On a phone the rent and flour are one part so the line keeps to two rows.
- M4: row 1's cause line is "First baker: MC = AVC, both from zero" (`rowTail`); "at its lowest" only at the lowest AVC.
- M5: the price axis for the opening tab is set before the first paint (`topOf`), so `?ch=total` opens with TC in view;
  the sweep reloads on `?ch=total` and checks it.
- Should 1: the 390 card's second line uses " · ". Should 2: the fixed or per-unit change drill's table and change are
  per week ("Total cost a week, before the change"; "$40 a week").
- Tests: `apmicro-tool-micro1-depth.test.mjs` runs the page's pure block: the card and cause words against the curves
  at all 286 knob settings (M3), row 1 (M4), the axes (M5); key place under 40% for every step (M1).

## Not done, and what I am not happy with
- The bakers are simple figures; the racks show loaves as a pattern, not countable loaves (the MP label counts them).
- The graph's numbers are teaching values for an invented bakery (said in "?").
- No real phone, screen reader or student test.
