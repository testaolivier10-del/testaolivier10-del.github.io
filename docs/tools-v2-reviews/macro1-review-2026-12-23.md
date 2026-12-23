# Independent review: AP® Macroeconomics lean group 1 (AD-AS lab, Multiplier lab, Policy chain)

Date: 2026-12-23. Branch `claude/tools-v2-macro1`, head 1f60f0278. Reviewer: independent (did not build).
Inputs: the three briefs (`docs/tools-v2-apmacro-{adas-lab,multiplier-lab,policy-chain}-brief.md`),
`docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/apmacro-authoring-guide.md`, and `macro-lean1-v2` in
`docs/apmacro-needs-author.md`. Local only (no web).

What I ran: `node --test` on `apmacro-tool-adas-lab`, `apmacro-tool-multiplier-lab`, `apmacro-tool-policy-chain` and
`apmacro-tool-macro1-depth` (20 pass). I read 15 generated problems for each of the 15 kinds (seeds `1000 + i × 7919`,
i = 0 to 14) with every option and why, read the full `SHOCKS` (33) and `GROWTH` (11) tables, and scanned 1,500 seeds
of Write it out for a key cue. In the browser I checked 390 and 1440, light and dark, through the `__adx`, `__mlx` and
`__pcx` hooks. I also did a real mouse drag of AD, a real CDP touch drag of the Policy chain lever and time bar at 390,
the lever by keyboard, and Test yourself (a wrong and a right answer, then back to Explore) on all three tools at both
widths. I timed frames at 1440. Premium was stubbed true for the test only. I did not repeat the builder's ten width
sweep.

## Verdict: BLOCK

There are two must fixes. One is a drill whose key can be found without any economics. The other is an Explore banner
whose printed sum does not match the numbers drawn beside it.

The economics holds up. Every AD, SRAS and LRAS shifter in the tables is keyed the mainstream AP® way. So are the gap
types, self-adjustment through nominal wages, the Phillips curve moves and shifts, all the multipliers (spending, tax,
transfer, balanced budget, divide the gap), the money multiplier and money creation in all four cases, every monetary
chain (ample reserves through IORB, bonds, discount rate, reserve ratio), crowding out through loanable funds, and all
four open economy cases. I recomputed every numeric key I sampled. I found no second defensible answer offered and
marked wrong:

- In crowding out, government borrowing is always demand for loanable funds. The trap is the opposite supply move
  ("savers lend more"), which is wrong in either textbook convention.
- In the open economy, each trap is false in its own case. When rates abroad rise, the trap is "demand for the home
  currency increases". When rates abroad fall, it is "demand decreases". When home rates rise, it is "supply
  increases". When home rates fall, it is "supply decreases". The true "demand decreases" (rates abroad rise) is
  never shown.

In Explore, the AD-AS town (GDP, unemployment, price level, wage board) matched the drawn crossing on all 16 a/s/l
states and on 6 long run times I checked. The rounds banners add up. The gap lever, the tick and the meter agree. In
the Policy chain the carried rate is level across the graphs (i₁ = r₁, i₂ = r₂ at 1440), and every chain draws the
right shifts with E2 at rest. Navigation works: every tab and Test yourself is reachable and has a way back, and the
Policy chain works by touch on a phone.

## Must fix

| # | Tool, where | Exact case | Shown | Right | Touches |
|---|---|---|---|---|---|
| M1 | Policy chain: Test yourself, Write it out (`math/policy-chain.js` `sentence()` and the write options) | Every problem. Over 1,500 seeds, picking the option that shares the most links with the other three finds the key **100%** of the time. Seed 0 (crowding, deficit shrinks): three of the four options contain "the government borrows less…", three contain "the real interest rate falls", three contain "private investment rises", so the option agreeing with the majority at every link is the key | Each wrong sentence is the key with exactly one edit (one link flipped, one link dropped, one link swapped for a trap), so the key is the "centre" of the four | Make the wrong sentences share their errors, so no option wins every link. For example, two distractors carry the same flipped link (one of them also drops a link) and the third swaps a different link. Then re-run the majority-vote scan (add it to `apmacro-tool-macro1-depth.test.mjs`, cap 40%) | content (options) |
| M2 | Multiplier lab: Explore, Money creation (the banner, `multiplier-lab.js` money stage, the `Shown … + later … =` text) | All four cases at both widths. 390, Fed buys, 10%: the labels are "+$1,000M", "$1,000M", "$900M". 1440, Cash deposit, 10%: the labels are "Cash $1,000M", "Deposit $900M", "$810M", "$729M", "$656M" | 390: "Shown $2,710 + later $7,290 = $10,000M". 1440: "New money shown $3,686". The labels are deposits, but the banner sums each drawn bank's loan, including the last bank's, which is not labeled anywhere (1,000 + 900 + 810; 900 + 810 + 729 + 656 + 590). A student adding the drawn numbers gets $1,900 or $3,095 | Make the printed sum add up from the labels on screen. Either label each green (lent) part with its amount, or sum the new-money deposits that are drawn and move the last loan into "later". The Spending rounds tab already does this right ("Rounds shown" is the sum of the stack labels) | numbers (display) |

## Should fix

Content and wording:
- S1 Policy chain, fiscal links: the key repeats the prompt's direction noun and the flipped option contradicts it. For
  example, the prompt says "cuts transfer payments", the key says "…times the cut in transfers" and the flip says
  "…times the rise in transfers"; purchases work the same way. Matching the noun gives the key. Use "the change in
  transfers / purchases" in both.
- S2 Policy chain, open economy: the proper noun is lowercased after "so" in the whys, and also inside the Write it
  out options themselves: "→ pellar’s exports get cheaper abroad…", "so kestan’s exports…". Keep the country's
  capital.
- S3 Policy chain, discount rate: "Banks borrow less reserves" should be "fewer reserves" (or "borrow less from the
  central bank").
- S4 Policy chain, ample reserves: "the policy rate (the federal funds rate)" sits in invented countries (Country N,
  Z). Either say "the policy rate" alone or accept the US term as the course's own (the CED uses it). Same call for
  "Fed buys" in Money creation: I judge it acceptable (the AP® course teaches the Federal Reserve), so
  `tool-audit-2026-11` can close for this tool.
- S5 AD-AS lab, Long-run self-adjustment and the Phillips long run: the causes include nominal wage and expected
  inflation shocks. That gives "Unions … agree on large nominal wage increases… Over time, nominal wages … fall", and
  "expect prices to rise more slowly … inflationary gap … nominal wages rise". This is correct in the model but reads
  as a contradiction. Leave `wages-*` and `expect-*` out of the self-adjust pool, or say "after the one-time rise…".
- S6 Multiplier lab, A change in spending or taxes, step `m` ("The size of the multiplier for this change"; this
  predates the rebuild): for a tax or transfer, typing −4 (the tax multiplier the sibling kind teaches "type its sign")
  gets "The size is right but the sign is wrong… a tax increase … is negative". Accept the magnitude with either sign
  here, or give a why that says "size means without the sign".
- S7 Multiplier lab, Close the output gap, step `kind`: the key is the only option that shares both the repeated type
  word and the repeated number (for example "Recessionary: $20 billion below" is next to "Inflationary: $20 billion
  above" and "Recessionary: $1,180 billion below"). This is the same majority cue as M1, in one step. Vary which
  distractor repeats what.
- S8 AD-AS lab, Gaps in numbers: the unemployment and output gaps are drawn independently. One case has a 1% output gap
  with −2.5 points of cyclical unemployment, another a 10% gap with +0.5. The arithmetic is right, but tie the
  cyclical rate loosely to the gap (same sign and rough size).

Depth (counted with the builder's test; floors below):
- S9 Long-run growth (44 problems, 2 answer sets): once the direction is known, steps 2 to 4 are rote. "It rises, but
  only in the short run" and "falls to zero" are throwaway options, so each step is really a choice of two. Add causes
  (at least 16, with 2 wordings each) and one step whose answer varies, for example the unemployment rate at the new
  long run equilibrium, or a "which change would not shift LRAS" item. Floor 60 / 2 (4 with a varying step).
- S10 Long-run self-adjustment (64 problems, 2 answer sets): the `unemp` key is "Back at the natural rate" on every
  problem. Replace it with "Compared with before the shock, the long-run price level is…": lower or higher after an
  AD shock, back where it started after an SRAS shock. That is a real AP® distinction, and it doubles the answer sets.
  Floor 60 / 4.
- Short-run shocks 64 / 4, Phillips 64 / 6, crowding out 316 / 2, and the Multiplier and Policy chain kinds: the depth
  fits the concept, so keep the builder's floors. Crowding out has only 2 answer sets because the idea has two
  directions, and the situations are only surface variety. Add the M1 majority-vote cap (40%) to every Write it out run
  and to the S7 step.

Explore and layout:
- S11 AD-AS lab at 390: the SRAS knob covers the SRAS curve label in the Short run and the Phillips tab
  (`adas-390-*-tab0/2`).
- S12 Multiplier lab at 390: on a first visit the cue runs off the right edge ("Pull t…" on Close a gap, "Drag the
  vau…" on Money).
- S13 Policy chain at 1440, the investment graph: the dotted carried rate line and "r₂" run through the "Real interest
  rate" axis title (limited reserves, contractionary, end). Also, before the lever is first pushed, the reserve market
  and AD-AS curves have no labels (DR, SR, AD, SRAS, LRAS). They appear once the chain runs. Label them at rest.
- S14 AD-AS lab, Phillips tab: the axis mark renders as a small raised "u" and a full size "N". It should be u with
  subscript N. This is in the shared econ renderer path, so fix it there.
- S15 AD-AS lab, Long run: the queue rounds half points up (5.5% shows 6 people, 4.5% shows 5), against "one person
  per point" in "?". Use floor, or a half person.
- S16 Policy chain, Test yourself on a phone: the station row shows 4 dots while the text says "Answer the 3 steps"
  (the dots are chain nodes, the steps are links). Number the links, or drop the first dot's number.
- S17 AD-AS lab: the LRAS knob is a bare hollow circle with no chip. A cold user does not know it drags. Give it the
  same chip as AD and SRAS on hover or focus.
- S18 Perf at 1440 with CPU ×4: during an AD drag, median 16.7 ms, p95 50.1 ms, max 100 ms (the Multiplier MPC drag
  and the Policy chain scrub were p95 33.4). At ×1 all three hold 16.7 ms. The AD-AS lab is right at the limit: cache
  the town layer, as the Policy chain now does for its markets.

## Contested points (`macro-lean1-v2`), judged

1. New technology moves LRAS 1 and SRAS 2 in Explore, while the drill grades LRAS alone: acceptable. "?" says so,
   and the drill uses the exam's usual graph.
2. The growth drill's price level falls with AD unchanged: correct, and the condition is stated in the question.
3. One-time cost shocks fade back to the starting inflation, while a change in expected inflation moves the long run
   point: correct and standard. Treating a nominal wage rise as a one-time shock is fine, but see S5 for the self-adjust
   wording.
4. Transfers use MPC ÷ MPS with the tax's opposite sign: standard. Keep.
5. The discount rate and reserve ratio second links: correct (S3 is grammar only).
6. Rates abroad rise, keyed on supply: acceptable. I checked all four open economy cases: no true statement is ever
   offered as a wrong answer.
7. One rate carried from the nominal to the real graph: acceptable with the "?" note (constant expected inflation).
8. The town's teaching values: fine, apart from S8 and S15.
9. The invented names: fine.
10. "Fed buys": acceptable (S4).

## Shared pieces (the pattern for later econ tools)

`ApMacroTools.econ` (graph, map, knob, spread, boxes) works across all three tools: labels, E points and shift arrows
were right on every state I checked. Things to fix before AP® Micro copies it: the u-subscript-N mark (S14), and
`boxes()` missing the axis title (S13). `ApMacroTools.kit2` is another copy of `ApHugTools.kit2`, so it will drift
from the other copies over time.

## Checks not done

I did not repeat the ten width sweep, and I did no reduced-motion run. There was no real phone or screen reader.
I compared against `origin/main` only through the briefs' "What moved" tables, not by opening the old pages.

## Recheck (2026-12-23)

Head 98e4bfc1f. Reviewer: independent (did not build). Local only. My own scripts (a vm loader of the tool math and
Playwright on a local server, Premium stubbed true for the test only), not the builder's tests.

### M1 Policy chain, Write it out: PASS

300 problems (seeds 987654 + i × 104729), all four options each. The option sharing the most links with the other
three is never the only top scorer; counting ties as a share it finds the key 37 of 300 (12%). The reverse pick (fewest
shared links) is also 12%; the option with the most links of its own 38%; the most links 29% (chance 25%). The key is
the only longest 19 of 300 (6%) and the only shortest 16 (5%). No duplicate options. Every wrong option carries at
least one link that is not in the key (a link the wrong way or a trap); none is only a shortened key. I read all 200
distinct wrong links (every family, variant and direction) and 15 whole problems with their whys: each wrong link is a
real error (open economy traps are false in their own case, crowding out never offers a true supply move, ample
reserves traps move reserve supply or the reserve ratio). No second defensible chain. "The policy rate (the overnight
interbank rate)" is an accurate neutral name for the federal funds rate in invented countries.

### M2 Multiplier lab, Money creation banner: PASS (arithmetic), with N1 at 390

Browser, 390 × 844 and 1440 × 900, the Money tab clicked, every case clicked (Cash, Fed buys from a bank, Fed buys
from the public, Fed sells to a bank) at every ratio (10%, 20%, 25%): 24 of 24 states hold. The banner's "shown" equals
the sum of the drawn new-money labels (every redeposited loan, plus bank 1 only when the Fed buys from the public),
shown + later equals the total, the total is my own X(1 − rr)/rr for cash and ±X/rr otherwise (cash 10%: $9,000M;
Fed buys 25%: $4,000M; Fed sells 20%: −$5,000M), and the sub line's "1 ÷ rr = 1/rr" is right. The banner fits the stage
in every state. No page errors.

### New content: economics

- Growth, 18 causes: all keyed right (capital, human capital, labor, technology, infrastructure, resources and their
  losses shift LRAS). "Which other change would also shift LRAS": the key is always another same-way cause; the
  opposite-way cause, the SRAS cost shocks and most AD shifters are clearly wrong. One exception, N2.
- Self-adjustment long-run price level: right on 3,000 seeds for all 28 causes in the pool: higher or lower after an
  AD shock, the same after an SRAS shock. No wage or expected-inflation cause remains.
- Cyclical unemployment: on 5,000 seeds it has the gap's opposite sign in rate terms and 0.30 to 0.80 of the output gap
  in percent; actual minus natural always equals the keyed answer.
- Phillips pool: no nominal wage causes; expected-inflation causes kept; 15 read, keys right.
- Size steps: the `m` step (both kinds) now answers a negative multiplier with "Size means the multiplier without its
  sign…". Its sibling `size` step does not: N3.
- Close the output gap, kind step: majority pick (type word and amount) 0 unique, 8.7% as a tie share over 500.

### New problems

| # | Tool, where | Exact case | Shown | Right | Fix |
|---|---|---|---|---|---|
| N1 | Multiplier lab, Money creation at 390 | Fed buys, 10%: labels "+$1,000M", "$1,000M", "$900M", banner "Shown $1,900". Cash, 10%: "$1,000M", "$900M", "$810M", "Shown $1,710"; From public, 10% has the same three labels and "Shown $2,710" | Bank 1's word ("Cash", "reserves") is dropped when the label is too wide, so on a phone nothing says why bank 1 is left out of "Shown" (the brief says the 390 label reads "+$1,000M reserves"; it does not) | Bank 1's label says what it is on every width | When the short fallback fires for bank 1, draw its word ("cash", "reserves") as a second small line above the amount, or draw bank 1's amount in the muted class with "not new money" on the sub line. Should fix before merge |
| N2 | AD-AS lab, Long-run growth, step `also` | `SR_AD` holds `tax-cut` / `tax-up`: "Personal income taxes are cut" offered as wrong for "Which other change would also shift LRAS right?" (and "rise" for left) | Marked wrong | A supply-side reader can argue a lower income tax rate raises labor supply and shifts LRAS right; the brief says arguable options were left out | Drop `'tax-cut'` and `'tax-up'` from `SR_AD` in `math/adas-lab.js` (five AD shifters stay each way) |
| N3 | Multiplier lab, Close the output gap, step `size` ("type the size, in billions") | Typing the negative of the size, for example −33.3 when taxes should rise by $33.3 billion, or a cut typed with a minus | "The size is right but the sign is wrong. Check the direction: a tax increase, a contraction or a deficit is negative." (the generic fallback) | The same why as S6: the step asks for the size | Add `{ value: -need, why: 'Size means the amount without its sign, so type ' + n(need) + '; the step before chose the direction.' }` to `sizeMist` in `math/multiplier-lab.js` |
| N4 | Multiplier lab, `SIZE_SIGN` | "The size of the spending multiplier", typing −4 | "…(The tax multiplier itself is negative; the step that asks you to type its sign wants the minus.)" | Nothing about taxes on a spending step | Pass the tool and leave the parenthetical out when it is G. Nit |
| N5 | AD-AS lab, Long-run self-adjustment text | Shock `transfers-up`, `gov-*`, `tax-*`: "The government raises pension … payments … No fiscal or monetary policy is used." | Reads as a contradiction (as S5 did); predates the fixes | | "No further fiscal or monetary policy is used." Nit |
| N6 | AD-AS lab, Gaps in numbers | Natural rate 3.5% with 2.5 points of cyclical unemployment in an inflationary gap: actual rate 1.0% (162 of 5,000 problems below 2%) | Arithmetic right, unlikely rate | | Optional: keep the actual rate at 2% or more. Nit |

### Verdict

Both must fixes PASS. N1 to N3 are small should fixes (N1 before merge if the phone banner is meant to be added up
from the labels); N4 to N6 are nits. No new block.
