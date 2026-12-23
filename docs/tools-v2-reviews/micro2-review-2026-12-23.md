# Independent review: AP® Microeconomics Surplus lab, Externality lab, Factor lab (tools v2, micro2)

Branch `claude/tools-v2-micro2` at 33d271290. Lean review (docs/tools-v2-builder-brief.md "Lean process"): content
accuracy, Explore numbers against the drawing, the new user test and depth, at 390 and 1440, light and dark. No code
changed.

**Verdict: BLOCK.** Three must fixes: two choice steps whose key can be found from the option pattern (content), and
one phone layout fault on Trade. Everything else is should fix.

## What was run
- `node --test` on `scripts/test/apmicro-tool-{surplus-lab,externality-lab,factor-lab}.test.mjs` and
  `apmicro-tool-micro2-depth.test.mjs`: 20 pass, 0 fail.
- My own verifiers (not committed), on the generators through `scripts/lib/apmicro-tool-checks/_shared.mjs`: every
  numeric key recomputed from the problem's own text, legend or table for 1,500 seeds per kind (Surplus lab 10,500,
  Externality lab 21,000, Factor lab 12,000 problems): **0 wrong keys, 0 wrong-answer entries equal to the key.**
  Plus a read of every distinct option set of every choice step (400 to 600 seeds a step) and per-problem checks for a
  second defensible option, and pattern checks for keys (see must fixes 1 and 2).
- About 20 problems per kind read in full by hand (stems, options, feedback, hints), with the arithmetic redone:
  surplus (CS $1,350, PS $1,350 on D from $48, S from $12, 150 at $30), ceiling $21 (shortage 150, DWL $675), tax $6
  (P_B $33, P_S $27, Q 125, revenue $750, DWL $75, buyers' share $3), incidence (Qd = 180 − 4P, Qs = −60 + 4P, tax $16:
  $30 then buyers pay $38, even split), subsidy $6 (cost $1,050 on 175, DWL $75), free trade at $24 (imports 100,
  gain $300), tariff $6 on $18 (imports 100, revenue $600, DWL $300); externalities (gap $24 over 300 units: DWL
  $3,600, tax or subsidy $24 on the side that creates it, shifts S or D by the right steps); public goods (MSB of
  unit 3 = $48 against MC $58: efficient 2, each alone 0; ties counted as worth it, said in the feedback); hiring
  (MRP at P $9, wage $72: hire 5, MRP = wage counted as hired, said); monopsony (MFC $24 for worker 2, hire 5 at $32,
  competitive 6); least cost (2.5 vs 4 per dollar: capital); derived demand chains.
- Builder sweeps rerun at 390 and 1440 (light and dark each): Surplus 56 states 1,016 checks, Externality 48 and 810,
  Factor 44 and 734, **0 failures** each. Screenshots read: about 20 states.
- Own Explore checks against my arithmetic: ceiling $3.50 (Qs 31.25, Qd 65, shortage 34, CS $154, PS $39, DWL $32;
  3 buyers with bottles, 4 empty-handed), subsidy $2 (P_B $3.89, P_S $5.89, 61 bottles, cost $122 = 12 coins, CS
  $187, PS $149, DWL $11), tariff $1 on $2.50 (Qs 31.25, Qd 65, imports 34, revenue $34, DWL $6 + $5, CS $211, PS $39),
  quota 20 on $2.50 (price $4.11, rent $32, DWL $16 + $13, CS $173, PS $60; 6 buyers, 4 stands, 2 crates on the
  ship), pollution tax $1.50 at harm $3 (42.5 tons shown 43, harm to town $128, DWL $6, 9 puffs, 4 rolls), vaccines
  subsidy $1.50 (57.5 shots shown 58, pays $6.25, sellers $7.75, E* $8.50, DWL $6), public goods (sums $72, $54, $38,
  $24, $12; MC $25: alone 1, 0, 0, together 3), bakery (wage $70, MRP 120…8 at $4: hire 4), monopsony (16 at $14;
  minimum $22: 16 hired, 32 want work, bill $352, 8 and 8 figures), least cost (160, 186, 196, 190, 160; 0.70 = 0.70
  at 4 workers and 3 machines; 10 cars for 196). **All agree.**
- New user test at 390 (light) and 1440 (dark) by script: every tab, every knob by keyboard (value text and cause
  line follow), every switch, Back to the start, "?" opens and Esc returns to the same tab, Show me how (step 1 of 3
  with Skip and Next), Test yourself (kind menu: 7, 4 and 4 kinds; the Explore stage hidden), back to Explore on the
  same tab. No console errors.
- Frame time (CPU x4, the builder's perf drag), 1440: Surplus p95 66.7 ms then 33.4 ms (median 16.7), Externality
  66.7 then 33.4, Factor 33.4 then 16.8; Factor 390 p95 50.0. The first runs followed the sweeps on this 2-core box;
  treat 33 ms as the steady figure and the 66.7 ms runs as noise to watch, not a fault.

## Must fix
1. **Factor lab, The least-cost rule, step `next` ("Where should the next dollar go?"): the key is the input named in
   only one option.** The fourth option is always about the non-keyed input (by design, to avoid a defensible second
   answer), so in the non-equal problems that input is named twice and the keyed one once. Example (seed 0): "Hire
   more labor because it adds more output per dollar / **Rent more capital because it adds more output per dollar** /
   Neither… / Use more labor because it is the cheaper input per unit": labor twice, capital once. Picking the input
   named once finds the key in 68.8% of the non-equal problems (991 of 1,441, both contexts); when the fourth option is
   "Split…" a coin flip between the two inputs is left, so a test-wise guess wins about 84%. The depth test misses it
   because its majority vote does not split at "because". Right: no option pattern finds the key more than 40% of the
   time; for example let the fourth option name either input with a wrong reason (the keyed input under a stem that asks
   for the statement right "reason and all", as the other two-by-twos do), or always use an input-free distractor.
   Add an input-count check to the validator or the depth test. **Touches content.**
2. **Surplus lab, Who pays a tax, step `who`: the side named twice is never the key.** Every option set is one side
   twice and two sides once (B1 E1 S2 in 964 of 1,500, B2 E1 S1 in 536), and the keyed side is never doubled (on
   purpose, so no right side with a wrong reason is marked wrong). Dropping the doubled side and guessing between the
   other two finds the key 50% of the time, above the 40% bar. Right: vary which side is doubled (allow the keyed side
   with a wrong reason under a "reason and all" stem) or give four distinct claims (buyers, sellers, even, "whoever the
   law collects it from"). **Touches content.**
3. **Surplus lab, Trade on a phone (390), Tariff or Quota: the world price tag sits on the domestic price line.** With
   world $2.50 and a tariff of $1 the purple tag "World $2.50" is drawn on the purple $3.50 line (with a quota 20 on the
   $4.11 line, in light and dark), while the world price line is the green one at $2.50 with the knob below it. A
   student reads $2.50 on the line at $3.50 or $4.11. At 1440 the tag sits by the green line and reads right. Right:
   keep the tag on or beside the green world line (or drop it on a phone and let the axis mark and the cause line give
   $2.50). Layout only.

## Should fix
- Surplus lab, Price ceilings and floors, step `kind`: the wrong option "A shortage, because demand has risen above
  supply" (and "A surplus, because supply has risen above demand") reads close to the right reason, since at a ceiling
  quantity demanded does rise above quantity supplied; it is wrong only by the demand / quantity demanded wording.
  Keep the trap, but word it as a shift ("because demand increased"), as the other wording does.
- Externality lab, Vaccines: the scene says "58 with a shot; 30 more, ringed, shielded by neighbors" (phone "30
  ringed"). The contested note says the ring is an illustration from which no number is computed, but a count is shown
  and reads as a measured herd effect. Drop the count or say "ringed: two vaccinated neighbors (an illustration)".
- Surplus lab "?": say in one line that the surplus under a binding ceiling assumes the bottles go to the buyers who
  value them most (the contested note says so; the page does not).
- Docs out of step with the app (fix in the briefs and `docs/apmicro-needs-author.md`): the Externality brief's cause
  line example "Tax $1.50 < $3.00 → quantity 43 > 35 → DWL $14" (the app shows DWL $6, which is right: ½ × 7.5 × $1.50);
  "a shortage of 34 bottles shows 3 empty-handed buyers" (it shows 4: the count is the rounded Qd minus the rounded Qs).
- Factor lab, Derived demand, chain feedback: "The price does not change how much a worker makes" reads as wages; say
  "how much a worker produces".
- Factor lab, Monopsony on a phone: the "Minimum $22.00" tag covers the hire point (MRP = the minimum, 16 workers).
- Externality lab, Vaccines on a phone: the graph is crowded (E*, DWL $6, "S = MPC = MSC" and the Benefit tag within a
  few pixels of the market point); at 1440 "D + subsidy" is crossed by the Q_SUB line. Public goods at 1440: the "$38"
  bar label is crossed by the MC line at $40.
- Surplus lab fair signs read "$9.5", "$0.5" on a phone (two decimals at 1440).
- Depth gaps between Explore and Test yourself: no quota or export problem (Explore's Trade has both; the CED's trade
  topic covers quotas), and no monopsony minimum wage problem (Explore's Monopsony main control). Add a step or a
  context to the tariff and monopsony kinds.

## Depth per kind
Pools pass their floors (1,500 seeds): Surplus 1,174 to 1,500 distinct problems and 100 to 409 answer sets a kind;
Externality 946 to 1,500 problems a kind and context (answer sets 20 to 24 for the quantity kind and 30 for the fix
kind, whose answers are ideas or the per-unit amount; 587 to 1,102 otherwise); Factor 1,234 to 1,499 problems, 97 to
724 answer sets. Every choice step is shuffled; no step's key is the only longest or shortest, nor found by the test's
majority or reverse pick, more than 40% of the time. Two pattern leaks the test does not measure are must fixes 1 and 2;
the other two-by-twos (ceiling kind, externality compare, DWL direction, free rider, derived firm and chain) are
balanced (each head and each reason in exactly two options). The externality fix step's four options are the same
text within a context (the key is the kind's policy); fine, as the kind varies by context and the amount and the graph
step carry the depth.

## The contested points (micro-lean2-v2), judged
- The fair's people in tens: fine; the graph and cause line are exact (correct the "3 empty-handed" example above).
- Consumer surplus under a ceiling with the highest-value buyers served: the exam's convention, fine; say it in "?".
- The steepness knob about the market point: fine, and incidence follows it (tested: steeper demand, buyers pay more).
- Quota rent to the license holders: fine and neutral.
- Gain from trade hatched only in Free trade and with exports: fine.
- Protected neighbors on Vaccines: fine as a picture, not with a count on it (should fix above).
- Smoke a puff per 5 tons and harm = harm a ton × tons: fine (it is the external cost at the market quantity).
- Explore draws two of the four kinds: fine; all four are drilled.
- The bakery as one of many employers: fine and said in "?".
- The least-cost table whose outputs add: an accepted simplification; numbers check (196 at 4 and 3, 0.70 each).
- Minimum wage knob from none to $10: fine.
- "Reason and all" two-by-twos: sound where balanced; the incidence and least-cost steps' "never the keyed side
  twice" rule is what leaks the key (must fixes 1 and 2).

## Which must fixes touch content or numbers
Must fixes 1 and 2 change generated option sets (content, not numbers): a recheck of those two steps only (the option
read and the pattern counts). Must fix 3 is layout only.

## Recheck (2026-12-23)
Head f533ecdf0. Own scripts and arithmetic (not committed, not the builder's tests); no code changed. The builder's
four tests were also rerun: 20 pass.

**Must fixes: M1 PASS, M2 PASS, M3 PASS.** Three new option-pattern leaks over the 40% bar (N1 to N3) are found by
guessers the depth test does not have (stem echo, a single word only the key has, the odd one out by opening words).
They are the same kind of fault as M1 and M2, so the verdict stays **BLOCK** until they are fixed: content only, small.

### M1, least cost (300 problems: 150 bakery, 150 car wash)
- Each option read as input × reason by my own classes; the key recomputed from the stem (MPL ÷ wage against MPK ÷
  rent): exactly one option right reason and all in all 300 (46 equal cases keyed "neither"/"keep this mix"), labor
  and capital each named twice, neither once, both numeric steps right. 0 faults.
- Guessers against the key: input named once 15%, named twice 21%, reason class rarest 15% / most common 21%, each
  length rank 16 to 24%, word overlap highest 31% / lowest 4%, odd connector 26%, odd or common opening 18 to 21%,
  "per dollar" without "same" 38%, no absolute 20%. All under 40%. (Picking between the two "per dollar" options is
  42%, but that is knowing the rule, not a pattern.)
- Note, not a fault: in 69% of the unequal problems the keyed input also has the larger MP, so "larger MP, rule
  wording" finds the key 59%. Only a student who already picks the rule wording gains; draw a few more problems where
  the input with the smaller MP wins per dollar if the pool allows.

### M2, who pays a tax (300 problems)
- Key recomputed from Qd = a − bP, Qs = c + dP (buyers' share d ÷ (b + d)); p0 and pb steps recomputed: 0 wrong.
  Exactly one option right reason and all in all 300 (74 even splits); buyers and sellers each named twice, "evenly"
  once, in every problem.
- Guessers: side named once 25%, twice 19%, word overlap highest 19% / lowest 36%, length ranks 14 to 28%, odd
  connector 25%, no absolute 24%. The doubled-side leak is gone.
- **N4 (should fix): the word "elastic".** "Pick an option with the word elastic and no always or whatever" finds the
  key 59% (1,500 seeds: the even key always says "equally elastic", and the side key says "less elastic" 70% of the
  time against 51% for the other side's elasticity option). Choosing between the elasticity-reason options by meaning
  alone is 46%, which is knowing the concept. Fix: in each problem give both sides' elasticity options the same form
  ("less elastic" or "responds less to price"), and give the even key a "respond equally to price here" form half the
  time.

### M3, world price tag (390 and 1440, light and dark; 25 tariff and 15 quota states, plus free trade)
- 390: in every binding tariff and quota state the tag "World $x" is centred on the green world line (within 1 px)
  and on no domestic price line. Screenshots read (tariff $1 and quota 20 on $2.50, light and dark). PASS.
- **N7 (should fix, layout): the same fault at 1440.** The tag sits above the knob, 37 px up, which is on the purple
  domestic line whenever that line is about $1 above the world price: world $2.50 with a tariff of $1 ("World $2.50"
  drawn on the $3.50 "World + tariff" line, light and dark), quota 30 and 40 on $2.50; 11 of 50 states. Fix
  (`microeconomics/assets/tools/surplus-lab.js` line 194): drop `Gm.phone &&` from `tagSide`, so the tag goes left on
  the green line at every width. Tried in the browser only (not committed): 11 states become 2, both quotas that barely
  bind (domestic price within 8 px of the world line, where any tag on the green line touches both), and no curve or
  area label is covered.

### New content: 200 exports, 200 import quotas, 200 monopsony minimum wages
- **Exports (200):** from the legend (D and S intercepts, P_E and Q_E, P_W): Q_D and Q_S at the world price, exports
  Q_S − Q_D, gain ½ × exports × (P_W − P_E), the shade key, P_W above P_E always: 0 wrong.
- **Import quotas (200):** schedules checked straight from every table row; P where Q_D − Q_S = quota, quota rent
  (P − P_W) × quota, deadweight loss as the two triangles, every quota binding, P below the no-trade price and always a
  table row, licenses free in every stem, no listed mistake equal to its key: 0 wrong. The rent-who key is the license
  holders in all 200.
- **Monopsony minimum wage (200, 100 a context):** MFC of the asked worker, monopsony hiring, hiring with the minimum
  and the wage bill all recomputed by profit maximization over the table (cost = workers × the larger of the minimum and
  the supply wage, ties hired): 0 wrong. Effect step: exactly one right option in all 200; guessers 25 to 31%.
- **Teaching gap (should fix): yes.** Employment rises in 200 of 200: the minimum is the competitive wage in 127 and
  strictly between in 73, so a student drilled here learns "a minimum wage always raises monopsony employment", while
  Explore's knob goes past the competitive wage (minimum $22 there: 16 hired). The "falls" options are never the key,
  so after two problems the direction is known. Exact extension in `genMono`
  (`microeconomics/assets/tools/math/factor-lab.js`): about 2 in 5 minimum-wage problems take `mw` above
  `rows[res.hire - 1].mrp` (the MRP of the monopsony's last worker) and at most the table's largest MRP, kept only if
  `monopsony(mw, m).hire` is at least 1 and below `res.hire`. Then the firm hires the workers whose MRP is at least the
  minimum (fewer than before and fewer than the competitive number), the bill is hire × `mw`, and the hiring mistakes
  are `res.hire` (no minimum) and `supAt` (willing to work, but MRP below the minimum). The effect step becomes the
  same two-by-two in every minimum-wage problem: {rises, falls} × {"because MFC drops to the minimum wage", "because
  the minimum wage is above the MRP of some workers it hired before"}. The key is rises + MFC in the present range and
  falls + above-MRP in the new one, so both reasons are in every problem, the direction varies, and each case has one
  defensible answer ("MFC drops" is false once the minimum is above the old MFC of the last worker; "above the MRP" is
  false at or below the competitive wage). Validator: the same profit-maximizing recount, and the direction from
  hire with the minimum against hire without.

### New problems in the steps the pattern test forced, and two more (my guessers, 300 seeds a kind and context)
- **N1 (must fix, 40% rule): Tariffs, quota, step `rent-who`: the key is the only option that echoes the stem.** The
  stem says the licenses go "free to a few importers"; the key always names the importers or license holders, and no
  distractor uses a stem word ("import", "licenses"): stem echo finds it 100% (125 of 125). Shown: "The importers who
  hold the licenses" against government, domestic buyers, domestic producers. Fix: two distractors echo the stem too,
  for example "The government, which issues the import licenses" and "Domestic buyers of the imported units, through a
  lower price".
- **N2 (must fix, 40% rule): Free trade, step `who` (imports and exports): the key is the only option with "lose".**
  Its "gain more than … lose" wording finds it 100% (887 import and 613 export problems); naming both producers and
  consumers finds it 50% (exports) and 42% (imports). Shown (exports): "Domestic producers gain more than domestic
  consumers lose" against "consumers gain from buying from sellers around the world", "both come out ahead", "total
  surplus falls since buyers buy fewer units". Fix: replace the "gain from the world" distractor with the reversed
  comparison ("Domestic consumers gain more than domestic producers lose" for exports; the mirror for imports) and word
  the total-falls distractor "Total surplus falls, since domestic consumers lose more than domestic producers gain"
  (mirror for imports). Then three options say "lose" and three name both groups, and all three distractors stay false.
- **N3 (must fix, 40% rule): Externality lab, DWL step `point`: the odd opening is the key 48%.** Each option draws its
  own wording frame ("It narrows to a point at …", "Its tip is at …", "Tip at …; $x tall at …"); the key takes "Its
  tip" 46% of the time against 27% for distractors, and in the 1-1-2-2 pattern (1,060 of 1,500) the key is a singleton
  86% of the time. Same in all four contexts. Fix: one frame per problem for all four options. The policy step `fix`
  has the same odd-frame effect, 45% (mill) and 46% (music) with "A tax on producers for each unit" against "A
  per-unit …"; the same fix applies (the key is fixed per context there anyway, as the first review accepted).
- Economics read, no second defensible answer: externality comparison (two-by-two of more or less by "leaves out" or
  "includes" the external cost or benefit; right for costs and benefits), the DWL two-by-two (tip at the efficient
  quantity, the whole external amount tall at the market quantity: right for a constant per-unit externality), factor
  firm (supply of workers falls, so the wage rises and the firm moves along its MRP; balanced) and chain (MRP, not MP;
  labor demand, not supply; balanced), subsidy why (the extra units cost more than they are worth to buyers). All right.
- Should fix, wording: the DWL `point` feedback says "the social and private curves meet at the efficient quantity".
  With a constant per-unit externality MSC and MPC (or MSB and MPB) are parallel and never meet. Say "the social cost
  curve and demand meet" (negative) or "the social benefit curve and supply meet" (positive).
- Minor: the subsidy `why` key never says "subsidy" while the three distractors do (the option least like the stem is
  the key 93%). It is a reverse cue, so the risk is low; "The subsidy adds units whose cost exceeds their value to
  buyers" removes it. Its softer distractor "The government spends money on the subsidy" is a true fact, not a wrong
  reason. Keep only the "every dollar … is lost to society" form.

### Vaccines (a look, no count)
The scene reads "58 with a shot; ringed: helped by neighbors' shots" (phone: "58 shots; ringed: helped"). There is no
count on the ring now, and it reads as a picture. Fine.
