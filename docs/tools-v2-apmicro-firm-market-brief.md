# Tools v2: AP® Microeconomics Firm and market (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/firm-market.html` (Premium, rollout row 143, group E, wave
24). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmicro-firm-market.md`. Branch `claude/tools-v2-micro1` (with Cost lab and Elasticity lab).
Waiting for the independent review; not merged.

## The one idea, three screens
1. Short run: the market sets the price; the price-taking firm makes q where P = MC; profit or loss is the box
   (P − ATC) × q; the shutdown point (min AVC) and break-even point (min ATC) (CED 3.5 to 3.7).
2. Long run: profit brings entry, losses exit, market supply shifts until the price is minimum ATC and profit is zero
   (3.7).
3. Monopoly: MR below demand, Q where MR = MC, the price read up on demand, the deadweight loss (4.2).

## Research (rule 10)
From the plan, not reopened: EconGraphs market power graphs (the profit box drawn from the curves), the MCMR
interactive (as text), the flagship's time bar for the long run. Took: the box from the curves, the time knob with Play.

## The design
The market beside the firm (stacked on a phone), a street strip above: a row of stalls (one for every 10 firms) and our
firm's stall with crates (one for every 10 units it makes) and its cash box (profit or loss a day). One model for
everything drawn: the firm's MC = 4.5 − 0.12q + 0.003q², fixed cost $100 (min AVC $3.60 at q = 30, min ATC $6.00 at
q = 50); market supply is n firms' MC above minimum AVC (n = 100 at the start), so the market and the firm agree on
every frame; demand Q = 1,000 (A − P).
- **Short run.** Drag market demand (a knob on D): the price is carried across as d = MR = AR = P; q where P = MC; the
  box between P and ATC out to q, green (profit) or red (loss), its dollars inside; P and ATC marked on the axis; the
  two points named. Demand's range keeps the price above min AVC (a loss case says "P above min AVC: keep going").
- **Long run.** Demand rises or falls (two buttons on the street); drag time (or Play): the number of firms glides to
  where the price is $6.00 again; S1 stays faint; stalls arrive or close; the box shrinks to nothing; the takeaway at
  the end.
- **Monopoly.** Drag demand (MR follows, twice as steep): Q where MR = MC (a dot), an arrow up to demand and across to
  the price, the profit box, the deadweight loss between demand and MC out to where they meet, consumer surplus on a
  toggle. The shop: its price sign, those buying (one person for every 10 units) and, behind them, those priced out
  who value it above MC (the deadweight loss as people).
- Cause line, Short run: "Demand up → price $7.68 → q 58.2 (P = MC) → profit $91".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 11 words), Show me how, the cause line (3 or 4 pills). On the
picture: the street (stalls, our stall, 2 lines of text on wide screens), two graphs (axis titles, Market and Firm,
D, S, MC, ATC, AVC, d = MR = AR = P, the two point names, q, the price and ATC marks, the box label), the D knob,
Back to the start. Long run: two buttons, the time knob with Short run and Long run, Play. Monopoly: the shop panel,
the toggle, one graph (D, MR, MC, ATC, MR = MC, Q, profit, DWL, two price marks), the D knob.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Short run (opens here) | The cue "Drag demand" | The D knob; Back to the start; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Long run | The cue "Drag time forward" | Time knob or Play; Demand rises or Demand falls | Tabs |
| Explore, Monopoly | The cue "Drag demand" | The D knob; Show consumer surplus; Back to the start | Tabs |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (five kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmicro-tool-micro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| A price taker's output and profit | 1,500 | 1,000 | 969 | 700 |
| Profit, loss or shut down | 1,458 | 1,000 | 262 | 200 |
| The long run, link by link | 1,500 | 150 | 2 (demand up or down: the chain's two directions) | 2 |
| Monopoly: MR = MC, price from demand | 1,500 | 1,000 | 778 | 500 |
| Monopolistic competition | 1,500 | 150 | 2 (a profit then entry, or a loss then exit) | 2 |
Was: the long run 24 problems (2 causes each way, 6 goods) with the key the only longest option 100% of the time on the
long-run price step; monopolistic competition 5 problems, one direction, the key the only longest 100% of the time.
Now: 16 causes over 12 goods; 12 firms that start with a profit or a loss (the loss case asks what the firm earns, then
exit shifts demand right); every option has two or three wordings of different lengths, picked per problem, and the
key's wording is re-picked half the time when it comes out the only longest or shortest. Answer sets count the keyed
option by its meaning, since the wordings vary. No step's key is the only longest or shortest, or found by a majority or
reverse pick, more than 40% of the time.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Structure switch (three) | Tabs: Short run, Long run, Monopoly |
| "Choose a change" (demand rises or falls) | Short run: drag demand; Long run: the two buttons |
| Run the long run | The time knob and Play |
| Monopoly CS and DWL on request, demand slider | DWL always shaded; CS on a toggle; drag demand on the graph |
| Monopolistic competition in Explore | Test yourself (Monopolistic competition, now both directions) |
| Market and firm as two tabs on a narrow stage | Stacked on a phone, the price line carried across |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Market supply is drawn as n firms' MC above minimum AVC, so the market, the stalls and the firm always agree.
2. Demand's range in Short run keeps the price above minimum AVC; the shutdown point is marked and explained, and
   shutting down is practiced in Test yourself (with this model a market price below min AVC is not an equilibrium).
3. The long run is a constant-cost industry: the price returns to $6.00 and only the number of firms changes.
4. Monopolistic competition moved from Explore to Test yourself (three tabs instead of four).
5. The monopoly's priced-out buyers are drawn as people (one for every 10 units between the monopoly's Q and where
   demand meets MC).

## Build notes
- `microeconomics/assets/tools/firm-market.js`: `explore()` (three tabs, the model at the top: `market`, `qOfP`,
  `mono`), `quiz()` unchanged; `window.__fmx` for the checks. `firm-market.css`: `.fmx-*`.
- `microeconomics/assets/tools/math/firm-market.js`: `genLongRun` (16 causes, `vary()` wordings), `genMonocomp` (profit
  or loss); validator `scripts/lib/apmicro-tool-checks/firm-market.mjs` checks both directions.
- Sweep: `scripts/tools-v2/micro-firm-market-sweep.mjs` (15 states, then a real drag and Play to the end).

## Checks run (2026-12-23)
- Sweep at 390 and 1440, light and dark: 38 states, 682 checks, 0 failures each.
- Perf (CPU x4, a continuous demand drag): 390 median 16.7 ms, p95 16.8 ms; 1440 median 16.7 ms, p95 16.7 ms.
- Group checks: see `docs/tools-v2-apmicro-elasticity-lab-brief.md` "Checks run".

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/micro1-review-2026-12-23.md`.
- M1: monopolistic competition's short run is a choice for every loss and for half the profits, with P and ATC given
  as numbers and no conclusion in the stem; `now` and `cap` are shuffled, and so are the long run's `price`, `profit`
  and `lrq` steps (none is a scale), so no place holds the key more than 40% of the time.
- M2: the stem says "At the output where P = MC"; in the shut-down case the profit step asks "If it produces those q
  units, what is its economic profit?" and −TFC has a mistake line ("that is what it earns if it shuts down"); the
  solution says "Shut down: output 0, loss −TFC". (P − AVC) × q is kept from equalling −TFC so both keep their lines.
- Should 3: wheat, copper wire and honey are mass nouns ("is", "less"). Should 4: the long run's wrong options carry no
  direction words that rule them out; the demand option says "only because demand rose (fell)" both ways.
- Should 10: the carried price line stops short of the firm's price mark and starts again at its axis; the d = MR = AR
  = P label sits a little higher. Should 11: on a phone the monopoly's people are half as large again and "Show consumer
  surplus" sits above the graph, off the strip.
- Validator (`scripts/lib/apmicro-tool-checks/firm-market.mjs`) checks M1 and M2; the depth test checks both.

## Not done, and what I am not happy with
- The monopoly's deadweight loss is computed from the curved MC (Simpson's rule), so it is not a plain triangle; "?"
  says the region lies between demand and MC.
- On a phone the street strip leaves out the firm's two text lines (crates and cash box are drawn).
- No real phone, screen reader or student test.
