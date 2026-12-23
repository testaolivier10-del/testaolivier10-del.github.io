# Tools v2: AP® Microeconomics Elasticity lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/elasticity-lab.html` (free, rollout row 135, group E, wave 24;
the first AP® Microeconomics E tool). Standard: `docs/tools-v2-standard.md`; builder brief:
`docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/apmicro-elasticity-lab.md`. Branch
`claude/tools-v2-micro1` (with Cost lab and Firm and market). Waiting for the independent review; not merged.

## The one idea, four screens
1. Price and revenue: price elasticity by the midpoint method on a demand curve; total revenue rectangles show elastic
   (a price cut raises TR), unit elastic and inelastic (CED 2.3).
2. What makes it elastic: substitutes, necessity or luxury, share of the budget, time to adjust, with real goods (2.3).
3. Income and other prices: the sign of income and cross-price elasticity names the good (2.5).
4. Tax incidence: the less elastic side bears more of a per-unit tax (2.8).

## Research (rule 10)
From the plan, not reopened: EconGraphs elasticity graphs (drag a point, the revenue rectangle follows), MRU's
practice framing (as text), the tangent tracer's handle that never covers what it moves. Took: the rectangle is the
revenue; the point dragged on the curve itself.

## The design
- **Price and revenue.** A box office beside demand Q = 100 − 5P (tickets a show). Drag B (the new price; A, the start,
  is a quiet knob) along D in whole dollars: the price board, the queue (one person for every 5 tickets) and the till's
  two stacks (TR at A and at B, to scale: $500 is the most) follow. On the graph: the revenue kept (blue), lost (red)
  and gained (green) with their dollars, the unit elastic point at $10, the elastic and inelastic halves named; the
  card works the midpoint method: "%ΔQ = 10 ÷ 35 = 28.6%", "%ΔP = $2 ÷ $13 = 15.4%", "|Ed| = 28.6 ÷ 15.4 = 1.86:
  elastic". Cause line: "Price $14 → $12 → tickets 30 → 40 → |Ed| 1.86 elastic → revenue up $60".
- **What makes it elastic.** A shelf of seven real goods (insulin, table salt, gasoline this week, gasoline over
  years, restaurant meals, cruise vacations, one brand of cereal), each a button with a drawn icon. Tap one: its demand
  turns (on a log scale) to its elasticity at $10, the price rises 10% and an arrow shows how much less is bought; the
  basket under the shelf fades the units no longer bought; the card gives the reasons ("Many close substitutes ·
  Narrow market"). The elasticities are rounded teaching values chosen to keep a defensible order.
- **Income and other prices.** A switch (Income / Another good's price), three goods (cruises a luxury, bread a
  necessity, instant noodles inferior; tea a substitute, cream a complement, socks unrelated for coffee) and a knob
  from −20% to +20%. D1 stays faint, D2 shifts, the goods bought at $10 are drawn one for every 5, the card gives
  "Income +10% → cruises +20.0%" and "Income elasticity +2.0: luxury (normal)".
- **Tax incidence.** A $2 tax on sellers; drag D and S steeper (less elastic) or flatter: S + tax, the buyers' price,
  the sellers' price and $10 marked on the axis (spread so they never touch), the buyers' share (teal), the sellers'
  share (orange) and the deadweight loss; a card with a split bar ("Buyers $1.50 (75%) · Sellers $0.50 (25%)"),
  revenue and the deadweight loss; three presets with real goods (Gasoline: inelastic demand; One cereal brand:
  elastic demand; Equally steep). The price axis starts at $6 (an axis break drawn) so the areas can be seen.

### What is on screen (counted at 1440 and 390)
Outside the picture: four tabs (Price, Why, Income, Tax on a phone), the purpose line (7 to 9 words), Show me how, the
cause line (3 or 4 pills). On the picture: the box office (board, window, queue, two stacks and their labels) or the
shelf (7 buttons, the basket) or the switch, 3 goods and the knob, or the card and presets; the graph (2 axis titles,
ticks, D and its labels, A and B tags or the two price lines), the card (2 to 4 lines), one reset button.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Price and revenue (opens here) | The cue "Drag B to change the price" | B knob; A knob (quiet); Start again; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, What makes it elastic | The cue "Tap a good" | Seven goods | Tabs |
| Explore, Income and other prices | The cue "Drag to change income" | The knob; Income or Another good's price; three goods; No change | Tabs |
| Explore, Tax incidence | The cue "Drag D up or down" | D knob; S knob; three presets | Tabs |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (seven kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

### Explore against Test yourself
- Test yourself keeps the five old kinds and record ids (`elasticity-lab:<context>:<step>`) and adds two: **What makes
  demand elastic** (context `ped`: which of two real goods is more elastic, which determinant explains it, then
  %ΔQ = |Ed| × %ΔP) and **Tax incidence** (new context `tax`, topic 2.8: the price sellers keep, the buyers' share, who
  bears more and why, revenue and the deadweight loss from a market before and after a tax).

## Pool sizes (`scripts/test/apmicro-tool-micro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Elasticity from two points | 1,451 | 1,000 | 28 | 24 |
| The total revenue test | 1,475 | 1,000 | 96 | 80 |
| Elastic and inelastic ranges | 1,403 | 1,000 | 12 | 10 |
| What makes demand elastic (new) | 1,500 | 600 | 499 | 300 |
| Income elasticity | 1,478 | 1,000 | 24 | 20 |
| Cross-price elasticity | 1,414 | 1,000 | 17 | 14 |
| Tax incidence (new) | 1,500 | 1,000 | 1,481 | 1,000 |
Was: the class key ("Elastic: |Ed| is greater than 1") the only longest option about half the time in three kinds, the
range advice key the only longest 100% of the time. Now the class options are near one length ("Elastic: |Ed| is above
1", "Inelastic: |Ed| is below 1", "Unit elastic: |Ed| is 1", "Perfectly inelastic: |Ed| is 0"), the total revenue options
"move opposite ways" and "move the same way", and the advice step has three options, one per action (cut, raise,
keep), so no action word repeats (with four, "Raise" came twice and the reverse pick found the key half the time).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| View switch Price, Income, Cross price | Tabs: Price and revenue, What makes it elastic, Income and other prices, Tax incidence |
| Point A dragged, B one $2 step lower | A and B both knobs on D (B the main one), any two whole-dollar prices |
| Price at A slider in the panel | Removed: the A knob and the arrow keys do it |
| Starting values in the cause line, midpoint in More options | The midpoint method on the card (the starting values in "?"; every drill labels its method) |
| TR hill under the graph | The till's two stacks to scale, and the kept, lost and gained rectangles |
| Kind of good picker (Income), related good picker (Cross) | The row of goods on the Income tab, under the switch |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. The Price tab uses the midpoint method (owner's bar), with the starting values in "?".
2. The shelf's elasticities are rounded teaching values chosen for a defensible order, not estimates (needs-author).
3. Income and cross-price share one tab with a switch (one idea: the sign names the good).
4. Tax incidence is a fourth tab and a new Test yourself kind (topic 2.8); determinants are a new kind with real goods.
5. The Tax tab's price axis starts at $6 with an axis break, so the shares are large enough to see.
6. The price slider in the old panel was removed (the knobs repeat it).

## Build notes
- `microeconomics/assets/tools/elasticity-lab.js`: `explore()` (four tabs, the model at the top: `midpoint`, `taxOf`,
  `GOODS`, `INCOME`, `CROSS`), `quiz()` (seven kinds); `window.__elx` for the checks. `elasticity-lab.css`: `.elx-*`.
- `microeconomics/assets/tools/math/elasticity-lab.js`: `genDeterminants` (`DET`, `NOT_DET`), `genIncidence`; the even
  option wordings; validator `scripts/lib/apmicro-tool-checks/elasticity-lab.mjs` rechecks both new kinds by its own
  arithmetic and refuses a second determinant among the options. `microeconomics/data/tools/elasticity-lab.json`: the
  `tax` context; all three data files' intro and how-it-works describe the new tools.
- Sweep: `scripts/tools-v2/micro-elasticity-lab-sweep.mjs` (22 states, then a real drag of B).

## Checks run (2026-12-23, 2 core container, other agents running)
- Sweeps at 390 and 1440, light and dark: Elasticity lab 52 states, 914 checks; Cost lab 42 states, 748 checks; Firm
  and market 38 states, 682 checks; 0 failures each (first visit cue, screen fit, no clipping, 4 px between all svg
  text, 11 px minimum, the tool's agree probe, Test yourself shows the drill).
- Perf (CPU x4): 390 median 16.7 ms, p95 33.4 ms; 1440 median 16.7 ms, p95 33.4 ms.
- `node --test` on `apmicro-tool-*.test.mjs` (50 pass, the new depth test included); `check-apmicro-content --check`
  (0 failing); `build-apmicro --check`; `build-apmacro --check` (byte-identical); `check-site`; `check-weight`;
  `check-tool-use` with a local copy listing the three pages (each reports frame v2, nothing under automation; the
  shipped script unchanged and passing); `check-legibility` on the three pages (clean).

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/micro1-review-2026-12-23.md`.
- M6: "How many different firms sell it today" is replaced by "How many hours a day its factory runs" (never a demand
  determinant). M7: "a year of apartment rent" against toothpicks is replaced by kitchen remodels against toothpicks.
- Should 5: each time pair names its own adjustments (gasoline: cars that use less fuel, carpools, moving closer;
  electricity: efficient appliances, insulation, solar panels; heating oil: another furnace, insulation; bus rides: a
  bike or a car, moving closer). Should 6: the whys put the reason in brackets after the good, so no verb agrees with a
  plural name. Should 7: necessities are toothpaste and milk (bus passes and store-brand rice went). Should 8: "D as
  steep as S". Should 9: the coefficient's mistake line names the other method ("the elasticity by the midpoint method").
- The depth test deals 1,500 determinants problems and fails on any wrong option about firms, sellers, substitutes,
  need, budget, time or income, and on a budget pair whose elastic good is a necessity.

## Not done, and what I am not happy with
- The goods icons are small drawings; the shelf has seven goods, not a full store.
- The queue and the basket count in fives (said on the picture and in "?").
- No real phone, screen reader or student test.
