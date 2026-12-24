# Tools v2: AP® Macroeconomics Forex lab (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/forex-lab.html` (Premium, rollout row 96, group E, wave 19).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-forex-lab.md`. Branch `claude/tools-v2-macro2` (with Reserves lab and PPC and trade).
Waiting for the independent review; not merged.

## The one idea, two screens
1. **Currency market**: when the demand or supply of one currency shifts, it appreciates or depreciates and the other
   currency moves the mirror way (its price is 1 ÷ the first's); trade follows the new rate.
2. **Balance of payments**: capital flows toward the higher real interest rate, the currency appreciates, net exports
   fall by as much: the current account mirrors the financial account (they sum to zero).

## Research (rule 10)
From the plan, not reopened (lean process): EconGraphs (Chris Makler; the home page fetched by the planner: grab a curve
and the labels follow), McGraw Hill's interactive graphs (as text: shift buttons off the graph, what not to do), the
Foundation for Teaching Economics' currency activity (as text: who buys which currency and why). Took: the curve is the
handle; who is trading is drawn as the countries, the ships and the money.

## The design
- **Countries.** Explore uses invented Valdor (the val) and Lumar (the lum), as the owner asked (searched in
  `macroeconomics/data` and the tool models first); 1 val = 1.20 lums at the start (teaching value).
- **Currency market.** A harbour across the top: each country's central bank and houses on its shore, a rate board on the
  pier ("1 val = 1.26 lums", "1 lum = 0.79 vals"), Valdor's export ship and Lumar's (Valdor's imports) with crates drawn by
  the rate (10 each way at the start; a dearer val sells fewer), a stream of notes when capital flows. Under it the market
  for vals (the price of the val in lums per val, kind `forex`) with knobs on demand and supply (whole exam steps; a drag
  snaps on release), beside its mirror, the market for lums (vals per lum), a drawn result. Demand for vals and supply of
  lums share one colour (the same trades), supply of vals and demand for lums the other. A phone shows one market at a
  time with a switch. Quiet on the picture: "What changes?" (eight events: real interest rates, incomes, prices, tastes,
  at home or in Lumar; relative prices move both curves) and Start over.
- **Balance of payments.** The same harbour; the knob is Valdor's real interest rate (1% to 5%; Lumar stays at 3%). A
  ledger draws the financial account (20 billion vals of capital per point of difference) and the current account as bars
  from a zero line with "Sum: +30 − 30 = 0"; on wide screens the market for vals beside it shows the demand shift.
- Cause line from the drawn crossing; the takeaway names 1 ÷ the rate.

### What is on screen (counted at 1440 and 390)
Outside the picture: two tabs, the purpose line (7 words), Show me how, the cause line (3 to 5 pills). On the picture:
Market: the event picker, Start over, the harbour (2 shores, board, 2 ships with labels), 2 graphs (one and a 2-button
switch on a phone), 2 knobs. Payments: Start over, the harbour, the rate track with its knob, the ledger (2 rows and the
sum), the graph on wide screens.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Currency market (opens here) | The cue "Drag a curve" | D and S knobs; What changes?; Start over; the market switch (phone) | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Balance of payments | The cue "Drag Valdor’s rate" | The rate knob; Start over | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Kind of problem" (five kinds) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmacro-tool-macro2-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Read the exchange rate | 240 | 200 | 132 | 120 |
| Shift the right curve (goods) | 424 | 350 | 80 | 70 |
| Shift the right curve (policy) | 340 | 280 | 80 | 70 |
| Net exports | 1,496 | 1,000 | 169 | 150 |
| Interest rates and capital flows | 1,494 | 1,000 | 38 | 30 |
| Balance of payments (new) | 1,387 | 1,000 | 739 | 500 |
Was 72, 56, 16 and 16 problems for the last four of the old kinds. Added: seven changes (tastes and incomes at home
falling, fewer tourists, travel abroad, lower rates abroad, a smaller deficit, the other central bank cutting), the mirror
price as a number step (1 ÷ the new rate), the price of a good abroad at the new rate, both countries' real rates in
numbers, a balance of payments step in capital flows, and the new kind: which account and which way for 16
transactions, the current account from its parts, the financial account that mirrors it and what that means. The fixed
steps (imports, flow, net exports) are shuffled now; keys are never the only longest or shortest more than 40%.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| "What changes?" dropdown (16 events, real currencies) | A quiet picker on the picture, 8 events with invented currencies; every one of the 23 changes is in Test yourself |
| Market for one currency beside its mirror | Kept; the mirror a drawn result |
| Curve handles under the graphs | Knobs on the curves |
| Trade panel (crates, notes, net exports and AD) | The harbour: ships with crates by the rate, notes for capital; AD in the cause line and "?" |
| Real pairs (dollar, euro, peso, pound, rupee) in Explore | Valdor and Lumar (owner: an invented currency); the drills already used invented ones |
| Drill kinds axis, shift, nx, flows | Kept, ids kept, deeper; a balance of payments kind added (`forex-lab:bop:<step>`) |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore uses invented Valdor and Lumar; the real-currency pairs left Explore (they stay in the model, unused).
2. "Prices rise faster" moves both curves in Explore (either is accepted on the exam); interest-rate events move one.
3. The ships show the rate's effect on trade alone, other things equal, even when the change itself came from trade
   (tastes, incomes); "?" says so (needs-author `macro-lean2-v2`).
4. Balance of payments: current + financial = 0 with the capital account at zero; teaching value 20 billion vals per
   point of rate difference.
5. A new drill kind and context `bop` (topic `balance-of-payments`).

## Build notes
- `macroeconomics/assets/tools/forex-lab.js`: `explore()` (two tabs, `window.__fxx`), `quiz()` with the bop kind's table.
- `macroeconomics/assets/tools/math/forex-lab.js`: `deal()`, new shocks, `genShift` with the mirror price, `genNx`,
  `genFlows` with the accounts, `genBop`; `TRADES`, `ACC`.
- Validator `scripts/lib/apmacro-tool-checks/forex-lab.mjs`: the new changes in its own table, bop recomputed by hand.
- Sweep `scripts/tools-v2/macro-forex-lab-sweep.mjs` (18 states; after them a real drag of demand one step).

## Review fixes (2026-12-23)
Review `docs/tools-v2-reviews/macro2-review-2026-12-23.md` (BLOCK). Fixed:
- M1 (owner log row): a change that starts in trade (tourists, tastes, incomes, prices) plays in two labeled steps.
  Step 1, at the old rate, the ship it acts on moves its way (Lumar's higher incomes: Valdor exports 10 → 13; the crates
  it adds are lighter, those it takes off are dashed outlines). Step 2, after a pause, the curves move and the rate
  trims or adds to that (13 → 12, imports 10 → 11; the rate's lost crates are outlines). The takeaway names both steps
  with the counts on the ships; reduced motion shows both at once. Every trade event ends with its ship still its own
  way (inc-f, tour 12; taste-h, inc-h 12; price-h exports 8, imports 11; price-f exports 11, imports 8). Interest rate
  events and curve drags show the rate's effect alone, as before. Model: 10 × (1 ± 0.3) × (1.20 ÷ rate)^±1.6. The sweep
  checks both steps of all six events: crates the change's way and the cause line's counts.
- M2: the shift kind accepts both curves for a relative price-level change (the named buyers' curve and the other side
  pushing the same way, `key.alt`); the mirror step then names whose change it asks about. Validator and depth test.
- S6: net exports start from a cause, one of the ten capital-flow changes (real rates, monetary policy, government
  borrowing), with "What happens to the value of the X?" first: 80 distinct stems (floor 40 in the depth test). Trade
  causes are left out, so exports move only through the rate.
- S7: the cause pills read "1 val = 1.20 lums" and "val ↑: 1 val = 1.26 lums", as the board does.
- S8: the phone menu reads "Pick a change". S9: "Capital in" / "Capital out" sits on Valdor's shore, inside the picture.

## Not done, and what I am not happy with
- The ships do not sail; the notes do not travel (they are drawn along their arc).
- The exchange rate's numbers are a teaching curve (1.20 × e^(0.1 × height − 0.5)).
