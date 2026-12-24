# Tools v2: AP® Microeconomics Factor lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/factor-lab.html` (Premium, rollout row 142, group E, wave 24).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmicro-factor-lab.md`. Branch `claude/tools-v2-micro2` (with Surplus lab and Externality lab).
Waiting for the independent review; not merged.

## The one idea, three screens
1. Wage taker: the labor market sets the wage; the firm hires while the next worker's MRP = MP × P is at least the wage
   (MRP = MRC); a higher product price raises MRP, so labor demand is derived (CED 5.2, 5.3).
2. Monopsony: the only employer faces the upward labor supply, so MFC lies above it; it hires where MRP = MFC and pays
   the wage read from supply: fewer workers at a lower wage than a competitive market; a minimum wage (5.5).
3. Least cost: the cheapest mix of inputs has the same output per dollar from each (MP/P equal across inputs) (5.4).
   The plan put the least-cost rule in "?"; the owner's bar asks for it drawn, so it is a tab.

## Research (rule 10)
From the plan, not reopened: EconGraphs' labor market graphs (opened for the plan: market and firm side by side, the
wage carried across), MRU's hiring-from-a-table practice (as text), the A&P graphs brief for two panels on a phone. Took:
the two panels with the wage carried across; added the table drawn under the workplace so hiring and the table are one.

## The design
- **Wage taker.** Rise Bakery beside two graphs: the market for bakers (in tens: demand W = 150 − N, supply W = s + N;
  the main control drags supply, wages from $30 to $130 a day) and the bakery (MRP at each baker, joined; W = MRC flat,
  carried across). Eight stations with ovens; each hired baker stands at one with a rack of loaves (one per 2 loaves of
  MP); the table drawn under the stations (baker, MP, MRP) lights the hired columns; those not hired wait at the door. A
  quiet knob on the first MRP point is the price of a loaf ($2 to $6).
- **Monopsony.** Pine Ridge's mill (supply W = 6 + 0.5L, MFC = 6 + L, MRP = 30 − 0.5L): MRP = MFC at 16 workers, an arrow
  down to the wage on supply ($14), the wage bill shaded, the competitive point (24 at $18) marked. The main control: a
  minimum wage line dragged up; hiring rises to 24 at $18, then falls; job seekers queue outside the gate (a figure per
  2 workers).
- **Least cost.** Sparkle Car Wash with $200 an hour (a worker $20, a machine $40): drag the mix along the budget (0 to 8
  workers, 5 to 1 machines); a balance weighs the last worker's and the last machine's cars per dollar and tips toward
  the heavier; the bars give the cars washed for each mix, the most (196) where both are 0.70.
- Cause line, Wage taker: "Wage $70 → baker 4: MRP $72 ≥ wage → baker 5: $56 < wage → hire 4".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 11 words), Show me how, the cause line (3 or 4 pills). On the
picture: Wage taker: the bakery (two heading lines, 8 stations, the 3-row table, the door), two graphs (D and S with the
wage mark; MRP with its points, W = MRC, the hire mark, two panel names), the supply knob and the loaf knob; Monopsony:
the mill scene (three lines), one graph (SL, MFC, MRP, the minimum wage line, the wage bill, three points, two price
marks, two quantity marks), the minimum wage knob; Least cost: the balance (three lines), the wash, the cars, the
budget knob, one bar chart (five bars, five values, the machines under each); Back to the start on each.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Wage taker (opens here) | The cue "Drag supply of bakers" | The supply knob; the loaf knob; Back to the start; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Monopsony | The cue "Drag up a minimum wage" | The minimum wage knob (down to none); Back to the start | Tabs |
| Explore, Least cost | The cue "Drag to change the mix" | The mix knob; Back to the start | Tabs |
| "?" | Read (the bakery's table is in it); Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (four kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmicro-tool-micro2-depth.test.mjs`, 1,500 seeds a kind and context; the table counts)
| Kind (per context) | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| MRP and how many to hire (bakery, car wash) | 1,499 each | 1,200 | 540 | 430 |
| The least-cost rule (bakery, car wash) | 1,395 each | 1,100 | 97 | 75 |
| Derived demand (orchard, print shop) | 1,234 each | 900 | 299 | 240 |
| Monopsony (mill, clinic) | 1,371 each | 1,000 | 724 | 550 |
Was (800 seeds, table not counted): 306, 482, 308 and 10 problems; the derived-demand chain and firm keys the only
longest 100%; the least-cost key found by majority 48%, and its fourth option could name the keyed input for a wrong
reason (a defensible answer). Now: ten product prices, wider monopsony tables, the chain a two-by-two of links (MRP or
MP by labor demand or labor supply) with the same start and end, the firm step a two-by-two (the wage's direction by a
move along MRP or a shift), the least-cost fourth option always about the other input, and wordings re-picked when the
key alone is longest or shortest.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Hiring table beside the graph (tabs on a phone) | The table drawn under the stations (each column one baker); the full table also in "?" |
| Price of a loaf slider, daily wage slider | The quiet loaf knob on MRP; the wage comes from the market for bakers (drag its supply) |
| Monopsony: MFC, wage bill, minimum wage slider | Tab 2: drag the minimum wage line; wage bill shaded; job seekers drawn |
| Details: the least-cost rule worked | Tab 3 (drawn), and "?" |
| Four drill kinds, ids `factor-lab:<context>:<step>`, `?seed=`, `#quiz`, Premium gate | Kept |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. The wage is set by dragging the market's labor supply (not the wage line), so the bakery is shown as a wage taker.
2. The loaf price moves only this bakery's MRP; the town's demand for bakers stays put (said in "?").
3. The least-cost rule is its own tab (the owner's bar), on a table whose outputs add, with a fixed $200 budget.
4. The minimum wage knob's first arrow step from none is $10 (below $14 it changes nothing).
5. `scripts/check-tool-use.mjs` now samples AP® Microeconomics Game lab as its old-frame tool (Factor lab is frame v2).

## Build notes
- `microeconomics/assets/tools/factor-lab.js`: `market`, `hire`, `mono`, `mix`, `explore()`, `quiz()` unchanged;
  `window.__flx` for the checks. `factor-lab.css`: `.flx-*`.
- `microeconomics/assets/tools/math/factor-lab.js`: `words()`, `cross()`; `genDerived`, `genMono` (wider), `genLeast`
  reworked; the validator checks the chain (one option with every link), the firm key and the least-cost options.
- Sweep: `scripts/tools-v2/micro-factor-lab-sweep.mjs` (18 states; hired bakers, lit columns, the door, the wage on both
  axes; mill figures and the wage bill; workers, machines, cars and the balance's tilt; a real drag; each tab's cue).

## Checks run (2026-12-23, the group)
- Sweeps at 390 and 1440, light and dark, 0 failures: Surplus lab 56 states and 1,016 checks, Externality lab 48 and
  810, Factor lab 44 and 734 (each width).
- Perf (CPU x4, a continuous drag): Factor lab 390 median 16.7 ms, p95 49.9 ms; 1440 median 16.7 ms, p95 16.8 ms.
- `node --test` on the apmicro tool tests and the new depth test: 58 pass, 0 fail; `check-apmicro-content`: 0 failing;
  `build-apmicro --check` and `build-apmacro --check`: byte-identical; `check-site`: OK; `check-weight`: all 665 budgets
  in range; `check-tool-use` (Game lab sample): OK, and a local copy with the three pages reports them as frame v2;
  `check-legibility` on the three pages: no findings.

## Not done, and what I am not happy with
- On a phone Wage taker is a tall stack (bakery, market, bakery graph); it fits a 390 × 844 screen from the scene down.
- The bakery's upper wall is plain on a desktop.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/micro2-review-2026-12-23.md` (must fix M1 and should fixes). Decisions are rows in
`docs/tools-v2-owner-log.md`.
- **M1, least cost.** Five options: labor and capital each named twice, once with the rule (more output per dollar)
  and once with a reason that is not the rule (the larger marginal product, or the lower price when the marginal
  products are equal), plus "neither"; about one problem in six has equal per-dollar figures. Stem: "Pick the
  statement that is right, reason and all." The validator checks each input is named in exactly two options, one with
  the rule, and the key gives the rule for the right input. (Replaces the "fourth option always about the other
  input" rule above, which let the input named once find the key 69%.)
- **Option patterns** (depth test, `scripts/lib/apmicro-tool-checks/_patterns.mjs`, 40%): the firm step's options no
  longer say "hires more" (beside "the wage falls" it told the key from options whose directions matched); the chain's
  MRP wording no longer contains "MP"; wordings picked by `balanceWords` (even length ranks).
- **Chain feedback** says "how much a worker produces", not "makes".
- **Monopsony on a phone.** The minimum wage knob has no tag (it covered the hire point); the line's "Minimum" label
  and the cause line give the value.
- **Depth.** About 1 in 5 monopsony problems adds a minimum wage between the monopsony and the competitive wage: hire
  with it (MFC is the flat minimum wage up to those who will work for it), the wage bill, and why employment rises (a
  two-by-two of rises or falls by the MFC reason or "labor costs more"). These replace the wage and graph steps. The
  validator recomputes the hiring with its own table.

Pools now (1,500 seeds; floors unchanged): hire 1,499 / 540; least cost 1,494 / 192; derived demand 1,193 / 306;
monopsony 1,411 / 948 (minimum wage alone 312 / 308, floor 250 / 240). Checks: see the Surplus lab brief's "Review
fixes"; sweeps 44 states, 734 checks, 0 failures at 390 and 1440, light and dark.

## Recheck fixes (2026-12-23)
- **Monopsony minimum wage, both ways** (as the recheck wrote it). About a quarter of monopsony problems add a minimum
  wage (391 of 1,500 seeds); in 2 in 5 of those (155 of 391) it is above the MRP of the monopsony's last worker, so the
  firm hires only the workers whose MRP is at least the minimum (at least two kept when the table allows) and
  employment falls; otherwise it lies between the monopsony and the competitive wage and employment rises. The effect
  step is the same two-by-two in all ({rises, falls} by "MFC drops to the minimum wage" or "the minimum wage is above
  the MRP of some workers it hired before"). The validator recounts the hiring by profit (each worker paid the larger
  of the minimum and the supply wage) and checks the direction against the range; the depth test checks "falls" is
  keyed in 25% to 55% of these problems.
- Two-by-twos (chain, firm, least cost) share one wording per part; derived demand's floor fell to 700 distinct
  problems (885 now, 1,193 before) because the wordings no longer vary option by option.
Worst guesser rates now (1,500 seeds): least cost 34% (stem echo), firm 27%, chain 28%, minimum wage effect 32% (stem
echo). Pools: hire 1,499 / 540, least cost 1,436 / 193, derived 885 / 300, monopsony 1,419 / 998 (minimum wage 391 /
385).
