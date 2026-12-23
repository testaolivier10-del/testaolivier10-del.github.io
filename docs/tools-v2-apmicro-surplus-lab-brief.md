# Tools v2: AP® Microeconomics Surplus lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/surplus-lab.html` (Premium, rollout row 145, group E, wave 24).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmicro-surplus-lab.md`. Branch `claude/tools-v2-micro2` (with Externality lab and Factor lab).
Waiting for the independent review; not merged.

## The one idea, three screens
1. Price controls: consumer and producer surplus at the market price; a binding ceiling (below $5) or floor (above $5)
   leaves a shortage or a surplus, moves surplus between the sides and loses the deadweight loss (CED 2.8).
2. Tax or subsidy: the wedge between the price buyers pay and the price sellers keep, tax revenue (or the subsidy's
   cost) and the deadweight loss; who pays more follows elasticity (2.8, incidence).
3. Trade: a world price below $5 brings imports, buyers gain more than sellers lose; a tariff or a quota takes part
   back with two lost triangles; above $5 the country exports (2.9).

## Research (rule 10)
From the plan, not reopened: MRU's surplus practice (as text: the areas named in their own colors), EconGraphs'
surplus graphs (opened for the plan: the policy line dragged, the areas follow). Took: the policy dragged on the graph,
each area shaded in its own color with its value on it. Added what neither does: the market drawn as people, so a
shortage, a surplus and imports are counted, not just read.

## The design
One market in dollars and bottles (iced tea at a street fair): demand P = 10 − 0.10Q, supply P = 1 + 0.08Q, so 50
bottles sell at $5.00 (CS $125, PS $100). Every area is a polygon; its number is the polygon's area, so the shading and
the number cannot disagree. Beside the graph (above it on a phone) the fair: ten buyers in order of what they would pay
(each 10 bottles, a sign with their top price, a blue bar of surplus) and ten stands in order of cost (a gold bar);
buyers with a bottle are the quantity sold, empty-handed ones the shortage, unsold crates the surplus, a jar of coins
the tax revenue (a coin per $10), a ship of crates the imports.
- **Price controls.** The main control: the price line (a knob at its right end); the quiet switch Price ceiling or
  Price floor. Not binding: the market price stays and the line fades.
- **Tax or subsidy.** The main control: the moved supply curve (S + tax, or S − subsidy) dragged away from S; a quiet
  knob on demand turns it steeper or flatter about the market point (incidence follows); the quiet switch Tax or Subsidy.
  Brackets on the wedge show the buyers' and the sellers' part; a subsidy's cost is hatched over CS and PS.
- **Trade.** The main control: the world price line; the quiet switch Free trade, Tariff or Quota, each with its own
  quiet knob (the tariff on the line above the world price; the quota as the price where imports equal it).
- Cause line, Tax: "Tax $2.00 → buyers pay $6.11, sellers get $4.11 → 11 fewer bottles → DWL $11".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 11 words), Show me how, the cause line (3 or 4 pills). On the
picture: the switch (2 or 3 buttons), Back to the start, the fair (two rows of ten, two line headings, the price sign
or the jar or the ship with up to three short lines), one graph (axes, D, S, the policy line or the moved curve, up to
five shaded areas each with its label, two to four price marks, one to three quantity marks), one main knob and up to
two quiet ones.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Price controls (opens here) | The cue "Drag the price line" | The price knob; Price ceiling or Price floor; Back to the start; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Tax or subsidy | The cue "Drag supply up: a tax" | The tax knob; the steepness knob; Tax or Subsidy; Back to the start | Tabs |
| Explore, Trade | The cue "Drag the world price" | The world price knob; Free trade, Tariff or Quota; the tariff or quota knob; Back to the start | Tabs |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "Kind of problem" (seven kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmicro-tool-micro2-depth.test.mjs`, 1,500 seeds a kind; the problem's table counts)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Surplus at equilibrium | 1,174 | 900 | 100 | 80 |
| Price ceilings and floors | 1,499 | 1,200 | 268 | 200 |
| Taxes | 1,270 | 1,000 | 267 | 200 |
| Who pays a tax | 1,500 | 1,200 | 186 | 150 |
| Subsidies | 1,499 | 1,200 | 409 | 320 |
| Free trade | 1,499 | 1,200 | 136 | 110 |
| Tariffs | 1,409 | 1,100 | 72 | 60 |
Was (800 seeds, table not counted): 575 to 800 problems and 14 to 95 answer sets; the control step's key was the only
longest 50% of the time and found by majority 50%; the subsidy and trade "why" keys were the only longest 100%; the
incidence key 62%. Now: 18 scales (from 7), policy sizes of 1 to 2.5 steps, wordings of two or three lengths re-picked
when the key alone is longest or shortest; the price-control step is a two-by-two (shortage or surplus by the
quantities compared or a curve said to have moved); no wrong option names the keyed side for a wrong reason. No step's
key is the only longest or shortest, found by a majority or reverse pick, or at one place more than 40% of the time.
The surplus and tariff answer sets are smaller because the engine's graph is in whole and half steps.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Policy picker (none, ceiling, floor, tax, subsidy, world price, tariff) and one level slider | Three tabs, each with its switch; the level is the line or curve dragged on the graph |
| Value chips under the graph | Each value on its area; the jar, ship and signs in the fair |
| Tap an area to show it alone | Gone from Explore (every area is labeled); shading one area at a time is Test yourself's shade steps; said in "?" |
| "Who pays a tax" (its own linear market) | Tab 2's steepness knob (incidence on the same market) |
| Seven drill kinds, ids `surplus-lab:<context>:<step>`, `?seed=`, `#quiz`, Premium gate | Kept |
| (none) | A quota, exports and the fair are new |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. One street-fair market, drawn as ten buyers and ten stands (each 10 bottles) above or beside the graph.
2. Tapping an area to show it alone left Explore; every area carries its own name and size.
3. Quotas and exports added to Trade (the old tool had a tariff only, exports only as a world price above home).
4. The steepness knob turns demand about the market point, so incidence changes without moving the start.
5. A subsidy's cost and the gain from trade are hatched over the surpluses they overlap.

## Build notes
- `microeconomics/assets/tools/surplus-lab.js`: `solve(o)` (every polygon and value), `explore()` (three tabs),
  `quiz()` unchanged; `window.__slx` for the checks. `surplus-lab.css`: `.slx-*`.
- `microeconomics/assets/tools/math/surplus-lab.js`: `dealW` (wordings), wider SCALES and sizes; validator
  `scripts/lib/apmicro-tool-checks/surplus-lab.mjs` checks the reworded keys and that no second option reads as the key.
- Sweep: `scripts/tools-v2/micro-surplus-lab-sweep.mjs` (24 states; drawn area against the model for every area, the
  counts in the fair, the cause line; a real drag and a glide; each tab's first-visit cue).

## Checks run (2026-12-23)
- Sweep at 390 and 1440, light and dark: 56 states, 1,016 checks, 0 failures each.
- Perf (CPU x4, a continuous drag of the price line): 390 median 16.7 ms, p95 50.0 ms; 1440 median 16.7 ms, p95 33.4 ms.
- Group checks: see `docs/tools-v2-apmicro-factor-lab-brief.md` "Checks run".

## Not done, and what I am not happy with
- The phone graph is crowded on Trade with a tariff or quota (five areas and three lines); the line names move to the
  knobs' tags on a phone.
- The fair's counts round to tens (a shortage of 34 shows 4 empty-handed buyers: 7 buyers want one, 3 stands sell); the cause line gives the exact number.
- p95 frame time at 390 is right at the 50 ms bar on this shared machine.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/micro2-review-2026-12-23.md` (BLOCK; two must fixes here, M2 and M3, and the should
fixes). Decisions are rows in `docs/tools-v2-owner-log.md`.
- **M2, Who pays a tax.** Five options: buyers and sellers each named twice (the elasticity reason, or who sends the
  tax or which price is posted) plus "evenly" (equally elastic here, or "whatever the elasticities"); the stem asks for
  the statement right "reason and all". The validator checks each side is named twice and only the key gives the
  elasticity reason for its side.
- **M3, Trade on a phone.** With a tariff or quota the world price tag sits beside its knob, on the green line (it was
  above the knob, on the domestic price line).
- **Option patterns.** Every choice step faces `scripts/lib/apmicro-tool-checks/_patterns.mjs` in the depth test
  (subject named once or twice, verdict counts, majority and minority, each length rank, only longest or shortest,
  number rank) at 40%. Wordings are picked by `balanceWords` so the key's length rank is spread evenly (the price
  control key sat second longest 73%). The subsidy key no longer shares "buyers" and "more" with one distractor only.
- **Ceiling step.** The curve trap reads as a shift ("because demand increased", "the demand curve shifted to the
  right", "the ceiling made demand increase and shift right"), not "demand has risen above supply".
- **"?"** now says the surplus under a binding ceiling assumes the bottles go to the buyers who value them most.
- **Fair signs on a phone** show two decimals without "$" (9.50; 14 from 10 up): "$9.50" did not fit the sign.
- **Depth.** Free trade deals exports about 2 in 5 times (exports, the gain shaded and computed, who gains); Tariffs
  deals an import quota about 2 in 5 times, as a table of straight-line schedules (the engine's tariff graph labels the
  higher price "P(W + t)"): the price at home where imports equal the quota, the quota rent (licenses given free to
  importers), the two triangles, and who gets the rectangle. The validator recomputes both in closed form.
- **Docs.** The fair shows 4 empty-handed buyers for a shortage of 34 (7 want one, 3 stands sell), here and in
  `docs/apmicro-needs-author.md`.

Pools now (1,500 seeds; floors unchanged): surplus 1,174 / 100; ceilings and floors 1,500 / 400; taxes 1,270 / 267; who
pays 1,500 / 191; subsidies 1,498 / 401; free trade 1,500 / 264 (exports alone 626 / 132, floor 500 / 100); tariffs
1,466 / 593 (quotas alone 626 / 521, floor 500 / 400).
Checks: `node --test` on the three tool tests (17 pass) and the depth test (3 pass); the apmicro content check (0
failing); build-apmicro and build-apmacro `--check`; check-site; check-weight; check-legibility on the three pages; the
sweeps at 390 and 1440, light and dark (56 states, 1,016 checks, 0 failures each).

## Recheck fixes (2026-12-23)
The recheck (`docs/tools-v2-reviews/micro2-review-2026-12-23.md` "Recheck") passed M1 to M3 and found N1 to N4 and N7.
- **N1, quota "who gets the rectangle".** Every option echoes the stem: the government "which issues the import
  licenses", domestic buyers and producers "of (competing with) the licensed imports"; the key stays the license
  holders (the validator reads it by its opening).
- **N2, free trade "who".** The reversed comparison ("Domestic producers gain more than domestic consumers lose" for
  imports, the mirror for exports) and "X lose more than Y gain, so total surplus falls" replace "gain from the world":
  three options say "lose", all four name both groups; the key and its reverse share one wording.
- **N4, who pays a tax.** Both sides' elasticity options take one form a problem ("less elastic" or "responds less to
  price"); the "equally" option says "split it equally" in every problem, and the even key matches the form ("equally
  elastic" or "responds equally to price").
- **N7.** The world price tag goes beside its knob, on the green line, at every width with a tariff or quota.
- **Subsidy "why".** The key names the subsidy; the true-fact distractor is gone.
- **Ceiling step.** The two quantity readings share one wording, the two curve readings another.
- **Test.** The option-pattern test gained stem echo, odd or common opening and a word only one option has (across
  problems; the subsidy "why" and quota "who" steps, one fixed claim each, skip that guesser).
Worst guesser rates now (1,500 seeds): ceiling 34% (minority), who pays 27%, subsidy why 38% (common opening), free
trade who 37% (rank 3), quota who 33% (stem echo). Pools: ceilings 1,500 / 390, who pays 1,500 / 190, subsidies
1,497 / 369, free trade 1,500 / 469 (exports 626 / 228), tariffs 1,466 / 570 (quotas 626 / 498).
