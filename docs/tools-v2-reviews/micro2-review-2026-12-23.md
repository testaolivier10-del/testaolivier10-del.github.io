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
