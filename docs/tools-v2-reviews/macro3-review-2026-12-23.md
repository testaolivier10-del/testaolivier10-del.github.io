# Independent review: AP® Macroeconomics lean group 3 (Indicators lab, Graph studio)

Date: 2026-12-23. Branch `claude/tools-v2-macro3`, head 6934274a6. Reviewer: independent (did not build).
Inputs: `docs/tools-v2-standard.md`, `docs/apmacro-authoring-guide.md`, the two briefs
(`docs/tools-v2-apmacro-{indicators-lab,graph-studio}-brief.md`), `macro-lean3-v2` in `docs/apmacro-needs-author.md`,
and the macro2 review for format. Web: WebSearch only. The searches for AP® scoring guidelines returned titles and no
text, so the AP rubric points below come from my own knowledge of them.

What I ran:
- `node --test` on `apmacro-tool-indicators-lab`, `apmacro-tool-graph-studio` and `apmacro-tool-macro3-depth`:
  14 pass, 0 fail. `build-apmacro --check` (46 topics, 195 files) and `build-apmicro --check` (40 topics, 183 files)
  both pass.
- I read both models and every generator. I listed all 128 scenarios and checked each one's curve and direction by hand.
- Graph grading by script (`Grade.graph` on the key and on each `alt`). I tried the keyed answer, the alt, both capital
  flows at once, LRAS alone and unequal LRAS/SRAS sizes.
- My own option guessers over 3,000 seeds for every choice step, with options shuffled first because the model keys
  option 0. The guessers: key rate by whole option text, first word, first two words, last word and length (trained on
  half the seeds, tested on the other half); longest; shortest; stem echo; majority and odd one out by shared words;
  position on fixed steps. I also counted outcome keys by class.
- Both sweeps at 390 and 1440, light and dark, with screenshots: Graph studio 70 states and 954 checks, Indicators lab
  56 states and 794 checks, 0 failures. I read the pictures against the numbers. I also drove Test yourself in a
  browser at 390 (a wrong numeric answer, and the Graph studio drill loads), with no page errors.

## Verdict: BLOCK

There are four must fixes. All are small: two data edits, one model rule and one pool balance. The economics is
otherwise sound, and the record ids are kept: `indicators-lab:<ctx>:<step>` with the old step keys, and Graph studio's
contexts are unchanged. Indicators lab adds the context `rates` (`irate`) and the kind `natural` in `jobs`.

## Must fix

1. **GDP jars draw the wrong number of coins (Indicators lab, Explore).**
   - One coin is $10B, and `indicators-lab.js:197` draws `Math.round(t.amt / 10)` coins per tag. But `AMT` in
     `math/indicators-lab.js` deals $25 exports and $15 or $25 imports.
   - So a $15 import shows 2 coins in C and 2 in −M, and a $25 export shows 3. Seen at 1440: C reads $55B but the jar
     holds 6 coins, and −M reads −$15B but holds 2.
   - Almost every new economy has an import ($15 or $25 two thirds of the time), so this is common.
   - Fix: `AMT = { … X: [20, 30, 40], CM: [10, 20, 30], IM: [10, 20] … }`, or draw a half coin.
2. **A transfer payment is offered beside "a financial transaction" (Indicators lab, what counts in GDP).**
   - McConnell, Brue and Flynn, a common AP® text, files public and private transfer payments under "purely financial
     transactions" (from my own knowledge; my search returned no text to confirm it). So for a transfer key, "Not
     counted: a financial transaction" is a second defensible answer.
   - It appears in 212 of 1,094 transfer steps (19%).
   - Fix in `optsFor` (`math/indicators-lab.js`): extend the M/abroad rule, so `ok(c)` also rejects
     `(key === 'transfer' && c === 'fin') || (key === 'fin' && c === 'transfer')`.
3. **Both capital flows at once are marked wrong, with a note that contradicts the answer (Graph studio).**
   - `fx-rates` with D right and S left gets "…so the demand for the garv shifts", though demand was shifted.
     `fx-rates-abroad` with S right and D left gets "Only supply shifts here; demand stays put", though its own why says
     less demand is scored right.
   - `lf-deficit` and `lf-surplus` behave the same way.
   - Both shifts together are consistent: the value is still determined, and only the quantity depends on the sizes.
   - Fix in `macroeconomics/data/tools/graph-studio.json`:
     - add a both-curve alt to the four scenarios: `fx-rates` `[D right, S left]`, `fx-rates-abroad`
       `[S right, D left]`, `lf-deficit` `[DLF right, SLF left]`, `lf-surplus` `[DLF left, SLF right]`;
     - `specOf` already drops the indeterminate axis;
     - add the alts to the validator's `ALT` table.
4. **The Phillips result step can be guessed (Graph studio).**
   - Only `ph-expect-up`, `ph-expect-up-2` and `ph-expect-down` reach the outcome step, so "inflation rises,
     unemployment stays the same" is the key 65% of the time it appears (813 of 1,244).
   - My text-rate guesser scores 63% on draw and shift, over the 40% bar.
   - Fix: add a second expectations-down scenario (for example, "After years of stable prices, people expect inflation
     to stay low and build that into wages"). Or, in `generate`, pick the keyed outcome class first, as the `move` kind
     already does.

## Should fix

- **The LRAS label sits on SRAS₂ (confirmed).**
  - In `adas-oil` (SRAS left, the most common AD-AS shift), the orange SRAS₂ line runs through the "S" of "LRAS" near
    the top of the graph.
  - The label is still readable, and the sweep's legibility check passes (it checks text against text, not text against
    lines), but it is visibly crossed.
  - The same placement is in the drills. In the shared renderer, move the LRAS label away from any curve crossing (for
    example to the bottom, beside LRAS₁).
- **The E₂ label sits beside E₁ in `adas-tech-growth`.** "E₂" is drawn under the E₁ dot and on LRAS₁, about 30 px from
  the E₂ dot, which is lower right. A student can read it as naming E₁.
- **Money and reserves result steps: my text-rate guesser gets 51% and 50%.** The cause is that one slip can never be
  true on that graph:
  - In the money market, MS is vertical, so the rate and quantity never move the same way. The two same-direction
    options are never the key.
  - In the ample reserves market, one axis always stays the same, so the "same" option is the key half the time.
  - The elimination rests on economics, so this is not a surface pattern. But the both-wrong slip (`c` in
    `outcomeChoice`) could read an outcome that is possible on that graph.
- **The forex result step is at 41 to 45%.** The supply-right scenarios outnumber the rest. Use the same class
  balancing as must fix 4.
- **Stem echo by kind in what counts.** The overall rate is 34%, but two kinds are much higher:
  - "Not counted: unpaid work at home": 100%, because the stem says "at home… unpaid";
  - "Not counted: a used good": 62%, because the stem says "used".
  - Reword those two stems (for example "cooks dinner for the family; no one is paid") or the two option names.
- **`useAlt` loses the drawn verb set** (`graph-studio.js:770`). It calls `outcomeChoice(…, sp2.names)` without
  `vocab`, so after an alt answer the result step always reads "rises / falls / stays the same". Pass `oc.vocab`.
- **LRAS alone for long-run growth is marked wrong.**
  - The key is defensible: the stem says "today and at full employment", and the note "SRAS shifts too" is clear.
  - But AP® rubrics usually award the growth point for LRAS right alone.
  - Consider accepting LRAS alone on the shift step (with the note kept). Otherwise, state in needs-author that the
    drill is stricter than a reader.
- **Indicators `irate`, "set" variant: the nominal-rate step has no hint.** The Hint row reads "Hint 0 of 0" in the DOM.
  Add the formula hint the other steps have.

## Accuracy (both tools)

**Contested points I was asked to judge:**
- **Capital flows accepted on either side:** right, and AP® scoring accepts either. But see must fix 3, which asks for
  both at once to be accepted too.
- **Relative inflation keyed as both shifts:** right. Either shift alone is accepted, and the quantity is not graded.
  Both shifts plus either alone score correctly by script.
- **LRAS growth keyed with SRAS:** defensible given the stem's wording. Unequal sizes (LRAS 1, SRAS 2) are accepted.
  See the LRAS-alone note under should fix.

**Indicators lab, all correct:**
- GDP counting:
  - imports are counted in C or I and subtracted as M;
  - intermediate goods, used goods (including the 1995 house), transfers (public and the grandparent's gift),
    financial assets, unpaid home work and production abroad are all left out;
  - a new house and unsold inventory are investment, and a foreign tourist's hotel stay is an export.
- `gdp-calc` leaves out transfers and stock or bond purchases.
- CPI:
  - basket cost, CPI = cost ÷ base cost × 100, and inflation from the earlier CPI;
  - Explore, checked: base 2023, the 2025 CPI is 115.5, and inflation from 2024 is 4.4% whatever the base year.
- Real GDP and the deflator:
  - real = nominal ÷ deflator × 100, and deflator = nominal ÷ real × 100;
  - 2024: nominal $5,075, real $4,060, deflator 125, nominal +5.4%, real −6.0%, and the bars are in a 0.80 ratio;
  - nominal growth minus inflation is marked as an estimate, which is right for a growth rate computed from data.
- Labor force:
  - discouraged workers, retirees and students are outside the labor force;
  - part-time workers who want full-time work, and graduates working below their skills, are employed;
  - the unemployment and participation rates are right;
  - Explore, checked: 58 + 5 = 63, the unemployment rate is 7.9%, the natural rate 3 ÷ 63 = 4.8%, and the 37 outside
    the labor force are split 19, 10, 6 and 2.
- Natural rate:
  - natural = frictional + structural, and cyclical = actual − natural, negative when actual is below natural;
  - the gap answer follows the sign.
- Real interest rates:
  - real = nominal − inflation, and nominal = real + expected inflation;
  - inflation above expectations helps borrowers, below helps lenders;
  - Explore, checked: nominal 6% with inflation 8% gives real −2%, planned 3%, "Borrowers gain".
- The `utype` templates are each unambiguous (no seasonal unemployment is used).

**Graph studio, all correct:**
- All 128 scenarios: PPC in, out, inside, on and outside; supply and demand, including inferior goods and sellers'
  expectations; AD-AS; the money market with limited reserves; ample reserves (IORB moves the flat part, bond trades
  in the ample range move supply and leave the rate); loanable funds, including the capital-flow cases; the Phillips
  curves (AD moves along SRPC, a supply shock or expectations shift SRPC, the LRPC scenario is not drilled); and forex.
- Every axis label and the currency ratio ("Price of the garv (nells per garv)").
- The linked views: LRAS right moves LRPC left, SRAS right moves SRPC left, and the mirror market shows the matching
  shift.

## Option patterns (my guessers, 40% bar)

| Step | Worst guesser | Result |
| --- | --- | --- |
| What counts in GDP, t1–t3 | rate-text 39%, echo 35% | Pass. Per-kind echo is high for home and used. |
| Who counts | 27% | Pass |
| Natural rate gap, who gains (fixed) | 35%; positions 32 / 35 / 33 | Pass |
| S and D, AD-AS, loanable funds results; both move steps | 27 to 29% | Pass |
| Money result | 51% (rate-text) | Should fix |
| Reserves result | 50% (rate-text) | Should fix |
| Forex result | 45% (rate-text) | Should fix |
| Phillips result | 63% (rate-text) | Must fix 4 |

The builder's depth test reports 38% worst. It does not include a cross-problem option-text guesser, which is the one
that finds these.

## Depth

The floors pass, and my reading matches the brief's table:
- What counts: 1,500 problems and 759 answer sets.
- Natural rate: 728 problems and 80 answer sets.
- Interest rates: 717 problems and 402 answer sets.
- Graph studio: 128 scenarios, 8 to 27 per graph.
- Phillips is the thinnest (418 problems, 10 scenarios), and only 3 scenarios feed its result step (must fix 4).

## Pictures, feedback, new user, widths

- Pictures:
  - Every Explore number I checked agrees with its picture, except the GDP coins (must fix 1).
  - The Graph studio scene signs agree with the crossing (sweep probe and my reading).
- Feedback is visible under each step, with "Not yet", a note and Show the answer.
- Explore and Test yourself are both reachable from the top bar, and the first-visit cue passes at both widths.
- 390 and 1440, light and dark: 0 sweep failures. Dark mode reads well.

## Recheck (2026-12-23)

Head f2fdf6424, using my own scripts from the first pass.

**Runs:**
- All 11 `apmacro-tool-*` tests: 65 pass, 0 fail.
- `build-apmacro --check` (46 topics, 195 files) and `build-apmicro --check` (40 topics, 183 files) both pass after the
  `mac-graph.js` change.
- Both sweeps at 390 and 1440, light and dark: Graph studio 954 checks, Indicators lab 794 checks, 0 failures.

**Verdict: PASS.**

### Must fixes
1. **Coins: fixed.** `AMT` is now whole $10B amounts. At 390 and 1440 every jar holds exactly its total ÷ $10B: C $50B
   is 5 coins, −M −$10B is 1, Not in GDP $60B is 6.
2. **Transfer beside financial: fixed.** Over 4,000 seeds, 0 of 1,094 transfer steps offer "a financial transaction".
3. **Both capital flows: fixed.** These are graded right by the both-curve alt: `fx-rates` D right + S left,
   `fx-rates-abroad` S right + D left, and `lf-deficit` DLF right + SLF left. The page picks the passing spec, so the
   note is "Right curve, right way". `useAlt` then asks the result for the value or rate alone, because the quantity is
   indeterminate.
4. **Phillips and two-curve forex result steps: removed instead of balanced. I accept this.**
   - On the Phillips curves, an expectations shift always ends at the natural rate, so the result has two possible keys.
     Any wording leaves it at 50% for a student who knows half the idea.
   - On forex, `fx-inflation-home` was the only two-curve scenario, and only the value was graded, so its key was always
     "depreciates".
   - E2 is still marked and graded in both, and the scenario "why" lines state the result.
   - The new Phillips depth is 33 problems and 17 scenarios. Problems fell because the result wording is gone, but the
     real range rose from 10 to 17 situations. That is thin but honest for a graph with this few moves.
   - The six new Phillips scenarios are accurate:
     - `ph-expect-down-2`: SRPC left;
     - `ph-confidence` and `ph-rate-cut`: up and left along SRPC;
     - `ph-exports-fall` and `ph-gov-cut`: down and right along SRPC;
     - `ph-drought`: SRPC right, stagflation, LRPC unchanged;
     - `ph-oil-down`: SRPC left.

### Should fixes
- **E₂ label: fixed.** For long-run growth E₂ now sits straight below its dot, between LRAS₁ and LRAS₂, clear of E₁.
- **LRAS label in Explore: fixed.** In `adas-oil` it now sits left of its line at the top, and no curve crosses it (390
  and 1440).
- **Result steps under 40% with my text guesser:**

| Step | Worst guesser |
| --- | --- |
| Money result | 25% |
| Reserves result | 26% |
| Forex result | 25% |
| AD-AS result | 34% |
| Every other choice step | 36% or less |

- **Stem echo in what counts in GDP: fixed.** "Unpaid work at home" is down to 24% and "used good" to 25%; overall 23%.
- **`useAlt` vocab: fixed.** It passes `oc.vocab`.
- **LRAS alone: accepted.** It earns the shift point for the three capacity scenarios, both ways, and the note says
  SRAS usually shifts with it. I read this in `graph-studio.js` but did not drive it in a browser. The model-level
  grader still marks LRAS alone wrong, which is intended because the page decides.
- **Interest hints: added.** All three numeric `irate` steps now have a formula hint.

### Remaining items
None that block. Optional: one browser drive of LRAS alone in a growth drill, to see the curve redraw with SRAS before
the E2 step.
