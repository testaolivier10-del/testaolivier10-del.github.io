# Independent review: AP® Microeconomics lean group 1 (Cost lab, Firm and market, Elasticity lab)

Date: 2026-12-23. Branch `claude/tools-v2-micro1`, head b8ee99724. Reviewer: independent (did not build).
Inputs: the three briefs (`docs/tools-v2-apmicro-{cost-lab,firm-market,elasticity-lab}-brief.md`),
`docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/apmicro-authoring-guide.md`, and `micro-lean1-v2` in
`docs/apmicro-needs-author.md`. Local only (no web).

What I ran:
- `node --test` on `apmicro-tool-cost-lab`, `apmicro-tool-firm-market`, `apmicro-tool-elasticity-lab` and
  `apmicro-tool-micro1-depth`: 19 pass, 0 fail.
- I read at least 15 generated problems for each of the 17 kinds, with every option, why, mistake line and solution.
- I wrote my own checkers. They read only what the student sees (the problem text and the printed table), recompute every
  numeric key and the keyed option from the economics, and run 600 to 800 seeds a kind. All three tools came back with
  0 disagreements. The checks: MP, TVC, MC and AVC from a labor table; TFC, MC, ATC and AFC from a TC table; the minimum
  rows with no ties, the printed AVC, ATC and MC columns, and the why key's direction; the fixed or per-unit change (MC
  key, which curves shift, the new ATC, no negative MC); shutdown and break-even prices and the decision, with no price
  within $0.25 of a boundary; the price taker's q, TR and profit, with no tie in profit and never a case that should shut
  down; profit, TFC and the decision in Profit, loss or shut down; the monopoly's MR, Q, P and profit, with no tie;
  starting-value and midpoint elasticities, with the points on the drawn demand; the TR test; the midpoint and range
  advice; income and cross-price signs and the shift direction; the determinants' %ΔQ; and tax incidence (seller price,
  shares, who bears more, revenue, deadweight loss).
- Explore, through the `__clx`, `__fmx` and `__elx` hooks and the real sliders by keyboard: every Hire bakers row
  (0 to 8) at 390 and 1440 against my own Q(L), MP, MC, AVC, ATC and AFC; Change a cost; Total cost; Short run (four
  demand positions); Long run (both directions at t = 0, 0.5 and 1); Monopoly (three positions); every Price and revenue
  pair I set; Why (three goods); Income (two goods); Tax (three presets). For Firm and market I checked against an
  independent model I wrote: my own solver for P = MC, the market equilibrium, MR = MC and a fine-grid DWL.
- New user pass at 390 and 1440, light and dark: every tab, opened by click and by its `?ch=` link; "?" opened and
  closed with Esc, landing back on the same tab; Show me how; Test yourself (kind list, Check, back to Explore). I also
  ran the builder's sweeps at 390 and 1440: 0 failures. Premium was stubbed true for the test only.

## Verdict: BLOCK

There are seven must fixes. Two are drill keys that can be found without economics (M1). One drill step marks a
defensible answer wrong (M2). Three are Explore text that contradicts the picture beside it (M3, M4) or a screen that
opens empty (M5). Two are determinant options that a teacher could argue the other way (M6, M7). No must fix changes
a number: every numeric key I recomputed is right, and every number in Explore matched my independent model.

The economics is otherwise sound, and it is mainstream AP®. That covers MP rising then falling and MC as its mirror;
MC through the minimums of AVC and ATC; fixed against per-unit costs (only the per-unit cost moves MC); shutdown at
minimum AVC and break-even at minimum ATC; d = MR = AR = P; profit and loss boxes; entry and exit to zero profit in a
constant-cost industry; MR below demand, MR = MC with the price read off demand; the deadweight loss between demand and
MC; monopolistic competition ending tangent with excess capacity; the midpoint method; the TR test; elastic above and
inelastic below the midpoint of a linear demand; income and cross-price signs; and incidence by relative elasticity.

## Must fixes

**M1. Monopolistic competition: two steps always put the key first.** In `genMonocomp`
(`microeconomics/assets/tools/math/firm-market.js`), `cap` and `now` are `{ fixed: true }` with `correct: 0`, so the
options are never shuffled.
- `cap` ("Where is the firm's long-run output compared with the minimum of ATC?"): the key "To the left of the minimum
  of ATC: excess capacity" is the first option in 1,000 of 1,000 seeds.
- `now` (the loss case): "A loss: P is below ATC…" is first in every loss problem (486 of 486). The stem also gives the
  answer away: "its price, read from its demand at the output where MR = MC, is below its average total cost".
- Shown: key in place 1 every time. Right: shuffle both steps (neither is a scale). Give the loss case's stem facts
  without the conclusion: P and ATC as numbers, or "demand for its kind of product fell".
- The depth test missed this because it checks length and majority but not the position of fixed steps. Add a position
  check for every `fixed` choice step (no place holds the key more than about 60% of the time).

**M2. Profit, loss or shut down: in the shut-down case the profit step marks the firm's real profit wrong.** Example
(T-shirts): "market price of $4. At its profit-maximizing output, 80 T-shirts, its average total cost is $10 and its
average variable cost is $6."
- Shown: key −$480, which is (P − ATC) × q. The stem calls 80 the profit-maximizing output.
- Right: at P below AVC the profit-maximizing (loss-minimizing) output is 0, so what the firm earns is −TFC = −$320.
  The decision step and the solution say the same ("Shut down (loss −$320)"). A student who enters −320 is marked wrong
  with no mistake line.
- Fix: stem "At the output where P = MC" (the table caption already says this). Label for this case: "If it produces
  q, what is its economic profit?" Then either add −TFC as a mistake line that explains the "if it produces" wording, or
  ask for the shut-down loss as its own step.

**M3. Cost lab, Change a cost: the card says "Moved up" when a cost moved down.**
- Rent $70 (down from $150), flour $0. Shown on the card: "Moved up: ATC, AFC · MC and AVC stay". Drawn: ATC₂ and AFC₂
  below ATC₁ and AFC₁. The cause line says "ATC and AFC down".
- Rent $70 and flour $0.30. Shown on the card: "Moved up: MC, AVC, ATC, AFC". Cause line: "MC, AVC and ATC up (AFC
  down)". Drawn: ATC₂ below ATC₁ at most outputs (at 117 loaves ATC goes from $3.85 to $3.46; only near 272 loaves is it
  about the same, $3.49 to $3.50).
- Right: name each curve's direction from the sign of its change. When the two changes pull ATC opposite ways, say so
  ("ATC down at low outputs, up at high"). `moved()` and `causeUnit()` in `cost-lab.js` always print "up".

**M4. Cost lab, Hire bakers, 1 baker: the cause line says AVC is at its lowest.**
- Shown: "Baker 1: +34 loaves → MC $2.94 → MC = AVC: AVC at its lowest". Drawn: AVC $2.94 is the highest AVC in rows 1
  to 7. The min AVC ring is near 181 loaves at $2.49.
- Right: the first baker's MC equals AVC because both start from zero output. Say that ("First baker: MC = AVC, both
  from zero") rather than "at its lowest". The test `r.mc` ≈ `r.avc` should apply only from row 2 on. (Row 5's "MC = AVC:
  AVC at its lowest" is defensible: rows 4 and 5 tie at $2.50.)

**M5. Cost lab, Total cost opened by its link draws an empty graph.** `?ch=total` is what the tab itself writes to the
address bar, so a reload on that tab reproduces it.
- Shown: price axis $0 to $8 (`st.stop` 8, the per-loaf scale) with only "$0" on it. TC, TVC, TFC and the ΔQ/ΔTC step
  are drawn far off the plot, so the graph looks blank, while the card says "TC $450 = TVC $300 + TFC $150".
- Clicking the tab works (`stop` 1000). Seen at 390 and 1440, light and dark.
- Right: set `top`/`stop` for the opening tab before the first paint.

**M6. What makes demand elastic: "How many different firms sell it today" is a wrong option that can be defended.**
- In the substitutes pairs (one brand of jeans against clothing, one station's gasoline against gasoline, one airline
  on a busy route against air travel), the other firms selling the same thing *are* the close substitutes. A firm's
  demand is more elastic the more competitors it has, which is how the course itself teaches market structure. A
  student who picks it has a case.
- Shown: marked wrong ("about supply or production"). Right: take it out of `NOT_DET`, or at least never deal it with a
  `subs` pair. The other five non-determinants are fine.

**M7. What makes demand elastic: "a year of apartment rent" against "toothpicks" has two determinants pointing opposite
ways.**
- Shown: rent is keyed more elastic (budget share). But housing is a necessity with few short-run substitutes, a
  textbook inelastic good, and toothpicks are not a necessity. The needs-author note says the two determinants "do not
  point opposite ways"; I judge they do.
- Right: drop the pair, or use a large-budget good that is not a necessity (new cars, furniture sets and big-screen TVs
  already work).

## Which must fixes touch content or numbers

- Content (wording or option lists): M1 (shuffle, and the loss-case stem), M2 (stem and label wording, plus a mistake
  line or step), M6 (the `NOT_DET` list), M7 (the `budget` pairs).
- Explore text only: M3 (direction words), M4 (the first-baker cause line).
- Code only: M5 (the axis for the opening tab).
- None changes a number: every numeric key and every Explore number is right as it stands.

## Should fixes

1. **Cost lab, 390 card.** Line 2 runs together: "MC = $100 ÷ 13 = $7.69   AVC $2.94" reads as one phrase because the
   spaces collapse. Use " · " as the separator.
2. **Cost lab drill, Fixed cost or per-unit cost.** The text adds a "monthly rent" or a "yearly license fee" in full to
   a TC table that has no period ("Total cost before the change"). Give the table a period (the mc kind says "a week")
   and match it ("weekly rent", "a weekly fee").
3. **Firm and market drill, the long run, mass nouns.** "Incomes rise and wheat are a normal good"; "copper wire are";
   "buyers want fewer honey", "fewer copper wire". Give each good a count flag, or use "less", "is" and "more of".
4. **Firm and market drill, the long run, distractors that are wrong by direction.** When demand fell, the lrprice
   option says "Above the minimum of ATC, at the new higher price" (or "where it rose to"); when demand rose, "Below…,
   where it fell to"; when demand fell, the entry option says "New firms enter because demand itself rose". Each can be
   ruled out by its direction words alone. Separately, "Firms enter, as the demand curve moved" is ambiguous, since "as"
   can mean "after". Use "only because the demand curve moved".
5. **What makes demand elastic, the time pairs.** The why says "time to adjust: new cars, other fuels, moving closer"
   for electricity, heating oil and bus rides too. Give each good its own adjustments.
6. **What makes demand elastic, grammar.** Names are capitalized into sentences that assume a singular: "Sports cars is
   a luxury", "Designer handbags is…", "Big-screen TVs takes…".
7. **Income elasticity drill, goods that send mixed signals.** "Bus passes" is a necessity (+0.4) while "bus rides" in
   the same pool is inferior (−0.6). "Store-brand rice" is a necessity, but store brands are the usual textbook
   inferior good. The numbers set the key, so nothing is wrong, but pick goods without a conflicting textbook label.
8. **Elasticity lab, Tax, Equally steep preset.** The cause line says "D as steep than S". It should say "as steep as".
9. **Elasticity drill, the coefficient kind.** One mistake line reads "That is the starting-value value".
10. **Firm and market, Short run.** The carried price line strikes through the price mark on the firm's axis ("$4.23"
    with the teal line through it) at every price. Stop the line at the mark or lift the mark.
11. **Firm and market, Monopoly at 390.** The buyers and the priced-out people (one per 10 units) are about 8 px tall and
    hard to count, and "Show consumer surplus" sits on the strip beside them.
12. **The depth test.** Add the fixed-step position check from M1.

## The contested points (micro-lean1-v2), judged

- **The MC dot placement (on the curve where it has the row's value, inside the row's quantities).** Accept. It is exact
  (mean value theorem), the dot shows the table's number, and "?" says "it is drawn on the MC curve between that row's
  output and the one before". Midpoint plotting would also be fine. The Hire bakers card and every row matched at 390
  and 1440.
- **The bakery's numbers (MP 34, 40, 43, 43, 40, 34, 25, 13).** Accept. Q(L) gives exactly these values. The 43/43 tie
  makes rows 3 and 4 share MC $2.33 and rows 4 and 5 share AVC $2.50. Fix the first-row cause line (M4).
- **Market supply never below minimum AVC in Explore.** Accept. Demand's range (A from 8 to 14) keeps the price at $4.23
  or above, so the market solve never reaches the $3.60 corner where n × q would disagree with Q. Shutting down is
  practiced in Test yourself (fix M2 there).
- **The constant-cost long run.** Accept. The price returns to $6.00, firms go 100 → 140 (demand up) and 100 → 60
  (demand down), and both match my solver at t = 0, 0.5 and 1.
- **The curved-MC deadweight loss (Simpson's rule).** Accept. It is the exact area between demand and MC from Q to where
  they meet. It is 4 to 6% above a straight-sided triangle (DWL $166 against $158 at the start), and that is the more
  correct figure. "?" describes the region correctly.
- **Monopolistic competition, the loss case asked as a choice.** Accept the idea, but fix M1. As built, the choice is
  first every time and answered in the stem.
- **The shelf's rounded elasticities.** Accept the order and the "about" wording. Two are at the edge: gasoline this week
  (0.25) above table salt (0.2), and restaurant meals at 1.6. Both are defensible as teaching values. Showing only the
  order would also be fine.
- **The Determinants drill's list.** Accept the design (each pair differs in one determinant; the wrong options are not
  demand determinants), except M6 (the number of firms is a defensible answer for the substitutes pairs) and M7 (rent
  against toothpicks).
- **The Price tab's method.** Accept. The card's midpoint arithmetic matched every pair I set (for example $14 → $7:
  73.7% ÷ 66.7% = 1.11, revenue +$35, rectangles −$210 and +$245). On a linear demand the midpoint class always agrees
  with the TR test, so the card and the rectangles never disagree.
- **Tax incidence presets.** Accept. Gasoline (D steeper) gives buyers $1.43 (71%); one cereal brand gives buyers $0.40
  (20%). The wedge, the shares, revenue $89 and $84, and the deadweight loss match ½ × $2 × ΔQ.

## Depth per kind

The depth test's floors hold, and my reading agrees with them. Each kind has real variety: firms, goods, tables, prices
and causes. Answer sets are small only where the answer is a direction by design (long run 2, monopolistic competition
2) or a class (the ranges kind, 12), which is acceptable. The cost lab's why step now has four keys. The long run has 16
causes over 12 goods. Determinants have 19 pairs. Tax incidence has 1,481 answer sets. Once M1 is fixed, monopolistic
competition is no weaker than the others.

## Explore agrees with what is drawn

Everything matched except M3, M4 and M5:
- Cost lab: rack labels, card, dots and table, for all 9 rows at both widths; the Total cost step ΔQ 43, ΔTC $100,
  MC $2.33.
- Firm and market: the carried price on both graphs; q at P = MC; the profit box against P, ATC and q (for example
  $8.03, $6.16, 59.7, profit $112); stalls (one per 10 firms); crates; entry until zero profit; MR = MC, the price off
  demand, MC under it, profit, DWL and the priced-out count.
- Elasticity lab: the queue and stacks against TR; kept, lost and gained areas; the midpoint card; the shelf's −1%,
  −7% and −35% at +10%; the income card (cruises 60, noodles 47.5); the tax bar against the wedge.

No console errors. No sideways scroll at 390.

## New user test

- Every control has a label and a cue. Every tab is reachable by click and keyboard, and each `?ch=` link opens the
  right tab. The one exception is Cost lab's Total cost link, which opens empty (M5); Elasticity lab's Income tab is
  `?ch=shift`.
- "?" opens the reference sheet, and Esc returns to the same tab.
- Show me how runs.
- Test yourself shows the kind list (five, five and seven kinds) and Check, and "Explore" in the top bar brings the
  stage back.

## Recheck (2026-12-23)

Head a53258df9. Same reviewer, targeted recheck of M1 to M7 with my own scripts and reading (not the builder's tests),
local only, Premium stubbed true for the test only.

**Verdict: PASS on all seven must fixes.** Two small wording slips remain (below); neither changes a key.

- **M1 PASS.** 300 monopolistic competition problems: no choice step is `fixed`. In 229 the short run is asked as a
  choice with P and ATC as numbers (all 157 losses and about half the profits). My key from the stem's two numbers
  agreed with the keyed option in 229 of 229, there was never a tie, and no wrong option fits the numbers. The stem
  gives only "it charges $P … its average total cost there is $A", with no conclusion. The entry, long run and capacity
  keys were right in 300 of 300. The key's place with my own shuffle: `now` 70/79/80, `cap` 94/100/106, `entry`
  72/69/75/84, `lr` 86/75/69/70.
- **M2 PASS.** 300 Profit, loss or shut down problems: profit = (P − ATC) × q and TFC = (ATC − AVC) × q agreed with
  the keys every time. The stem says "At the output where P = MC". In all 95 shut cases the label is "If it produces
  those q units, what is its economic profit?", −TFC has its own mistake line ("what it earns if it shuts down …"),
  and the solution ends "Shut down: output 0, loss −TFC". In 3,000 seeds no two of the answer and its mistake values
  were equal. The decision step was keyed right in 300 of 300 (114 profit, 91 loss, 95 shut).
- **M3 PASS.** On Change a cost at 390 and 1440 I tried 12 settings: lower rent alone, higher rent, flour alone,
  both up, and eight mixed (rent $0 to $140 with flour $0.05 to $1). Each time the card and the cause line agree with
  the drawn ATC₂ against ATC₁ (I sampled 41 x-positions along the paths) and with my own ATC = (100L + mQ + F) ÷ Q at
  the 8 rows. Examples: rent $70, flour $0.30 gives "ATC shifts down at most outputs", and on wide screens "up past
  267 loaves" (the curve is below at 38 of 41 positions and the crossing is at Q = 80 ÷ 0.3 = 267). Rent $70, flour $1
  gives "up at most outputs, down below 80 loaves". The words "Moved up" are gone.
- **M4 PASS.** Baker 1: "First baker: MC = AVC, both from zero". Baker 5 still says "MC = AVC: AVC at its lowest"
  (the tie at $2.50, accepted). Bakers 2 and 4 say "MC below AVC: AVC falling", which is right.
- **M5 PASS.** I opened `?ch=total` fresh, and also clicked the Total cost tab and then reloaded. At 390 and 1440, in
  light and dark, the axis runs $0 to $1000, TC, TVC and TFC sit inside the plot, and the card reads "TC $450 = TVC
  $300 + TFC $150". (A reload needs service workers blocked in the test so that the Premium stub still applies; this is
  a test artifact, not a page bug.)
- **M6 and M7 PASS.** I read every pair and every option. The "det" step always deals the pair's own determinant
  and three from `NOT_DET`, so a second real determinant can never appear among the options. The six in `NOT_DET`
  (production cost, factory hours, supply slope, shipping weight, distance from the factory, workers to make it) are
  none of them demand determinants. In every pair the elastic good is elastic on any other determinant too: kitchen
  remodels against toothpicks, new cars against salt, furniture sets against matches, TVs against shoelaces. The
  necessity pairs also differ in budget share in the same direction. "Both are equally elastic" can never be argued.
- **Reworded long-run options (15 read).** None can be ruled out by its direction words. "Firms enter (exit) only
  because demand rose (fell)" and its why read cleanly both ways. Mass nouns are right ("honey is", "less copper
  wire").
- **Time pairs.** Each good names its own adjustments: gasoline (fuel-saving cars, carpools, moving closer),
  electricity (efficient appliances, insulation, solar), heating oil (another furnace, insulation), bus rides (a bike
  or a car, moving closer). All fine.
- **Income goods.** Toothpaste (+0.4) and milk (+0.2) are fair normal necessities, with no conflicting textbook label.
- **15 problems read per changed kind:** monopolistic competition, shutdown, long run, determinants, income,
  coefficient (the mistake line now names "the elasticity by the midpoint method / the starting values", and I checked
  both numbers), and the cost lab's fixed or per-unit kind (weekly table and weekly change, consistent).

New small problems (wording only; no key is wrong):
1. **Income drill label, mass nouns.** `elasticity-lab.js` line 249, `'So ' + gd.g + ' are:'`, shows "So milk are:",
   "So toothpaste are:" and "So electricity are:". Milk and toothpaste are new in this round; electricity was there
   before and I missed it. Fix: add `mass: true` to toothpaste, milk and electricity in `GOODS.necessity` and use
   `'So ' + gd.g + (gd.mass ? ' is:' : ' are:')`.
2. **Determinants solution, agreement.** Line 341, `cap(el) + ' is more elastic.'`, shows "Kitchen remodels is more
   elastic.", "Designer handbags is …" and "Concert tickets is …". Should fix 6 fixed the whys but not this line. Fix:
   `'More elastic: ' + cap(el) + '.'`.
