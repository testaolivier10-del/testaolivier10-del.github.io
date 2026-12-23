# Independent review: AP® Macroeconomics lean group 2 (Reserves lab, Forex lab, PPC and trade)

Date: 2026-12-23. Branch `claude/tools-v2-macro2`, head f4edb6386. Reviewer: independent (did not build).
Inputs: the three briefs (`docs/tools-v2-apmacro-{reserves-lab,forex-lab,ppc-trade}-brief.md`),
`docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/apmacro-authoring-guide.md` (ample reserves, the currency axis ratio, invented
countries), and `macro-lean2-v2` in `docs/apmacro-needs-author.md`. Local only (no web).

What I ran:
- `node --test` on `apmacro-tool-reserves-lab`, `apmacro-tool-forex-lab`, `apmacro-tool-ppc-trade` and
  `apmacro-tool-macro2-depth`: 24 pass, 0 fail.
- I read 15 generated problems for each of the 16 kinds (seeds `1000 + i × 7919`, i = 0 to 14), with every option, why
  and worked line.
- I checked some things by script over 3,000 seeds each, using my own arithmetic rather than the builder's validators:
  - Forex shift and policy kinds: the value, mirror and inverse steps against the graph key. I also checked the 23
    distinct change stems by hand.
  - Trade output, input and terms: the opportunity costs, absolute and comparative advantage (12,000 steps), what each
    country should make or export, whether the terms key is inside the band and every wrong option outside it, and the
    `get` numbers.
  - The tool steps of both reserve contexts: whether any second right tool is offered as a wrong option.
- In the browser (390 and 1440, light and dark) I read the drawn SVG geometry against the boards:
  - The reserve market crossing against the board, with the rate scale taken from two IORB positions.
  - Vault bars and notes against the banner and MS.
  - The val board against the drawn crossing, its inverse, and the crates against the rate.
  - The BOP ledger.
  - PPC workers, pills and events.
  - The advantage card in both views, and the trade consumption gains and ruler.
- Real input: mouse drags (PPC point, bond desk, BOP rate, terms knob to the end), the PPC point by keyboard, "?" open
  and Esc, Test yourself and back to Explore.
- Premium was stubbed true for the test only. I did not repeat the builder's sweep.

## Verdict: BLOCK

There are four must fixes, and all four touch content.

1. The Forex lab's ships contradict the cause line for every trade event.
2. Test yourself marks the two-curve answer wrong for relative-price changes, though Explore teaches exactly that answer.
3. The terms-of-trade key can be found by rank alone.
4. A worked line calls a loss of reserves "excess reserves".

Everything else in the economics holds:
- Ample reserves (IORB sets the flat part, bond trades in the flat part leave the rate, ON RRP and discount rate in "?").
- Limited reserves (open market operations, discount rate with borrowed reserves, reserve ratio, money multiplier
  1 ÷ ratio, X ÷ ratio for the most, sales and repayments as falls).
- The money market axes.
- The forex axis ratio ("Price of the val (lums per val)", mirror "vals per lum").
- All 23 currency change stems, which I checked one by one for demand vs supply, the actor and the mirror.
- Appreciation and depreciation with net exports, capital flows (with D left / S right both accepted), and BOP
  (CA + KA + FA = 0, FA as net inflow, every one of the 16 transactions in the right account and direction).
- PPC points and shifts (recession and strike inside, war and flood inward, skills and factories outward), opportunity
  cost per unit, bowed vs straight.
- Absolute and comparative advantage by both methods, export choice, and gains from trade.

## Explore numbers against the picture (all agree)

**Reserves lab, ample.** The scale is 22.6 px per point from IORB 3 and 4.
- The crossing on the flat part equals IORB at every R ≥ 4 units ($1.6T).
- On the steep part the crossing reads 6.00% at R 2, 6.75% at R 1.5, 3.75% at R 3.5 and 8.75% at IORB 5 / R 1.5. Each
  matches the board.
- Bars = R × 4 (28, 8, 6, 36, 16, 14).
- Loans = policy + 3.

**Reserves lab, limited.** I checked five states (bonds ±30 and ±15, discount 2.5 to 4.5, ratio 10 to 25%).
- Reserves = 90 + bonds + 10 + 5 per half point below 3.5.
- Banner = reserves × 1 ÷ ratio. Notes = MS ÷ 10.
- MS position is linear in the banner's figure (0.125 px per $1B).

**Forex lab.**
- The board equals 1.20 × e^(0.1 × height) read off the drawn crossing, for 1.26, 1.14, 1.33, 1.09, 1.47 and 0.98.
- The lum figure is 1 ÷ the val figure to 2 places.
- Crates equal 10 × (1.20 ÷ rate)^1.6 and its inverse.
- BOP: ±20 per point, and the sum reads 0.

**PPC and trade.**
- Pills are the next worker's pizzas ÷ 5 (0.8, 1.6, 2, 3.6). With technology: 8 ÷ 6 = 1.33.
- Kitchen totals are right for idle, more workers, disaster and straight.
- The advantage card's hours are 120 ÷ output, and both views give the same costs.
- Trade gains: 0.75 gives +4.5 / +4.5; 0.4 gives −1.8 / +10.8; 1.2 gives +12.6 / −3.6. Scenarios 2 and 3 also match.

## Must fix

**M1. Forex lab Explore: the ships run against the change for every trade event** (rule 14; misleading content). The
ships draw only the rate's effect, so for any change that starts in trade the crate count moves the opposite way to the
words beside it:

| Event | What the screen says | What the ships show |
| --- | --- | --- |
| "Incomes rise in Lumar" | "Lumar buys more Valdor goods" | "Valdor exports: 9 crates" (it was 10) |
| Lumar tourists | | exports 9 |
| "Valdor shoppers want Lumar goods" | | imports 9 |
| "Incomes rise in Valdor" | "Valdor buys more imports" | imports 9 |
| "Prices rise faster in Valdor" | "Lumar buys fewer Valdor goods" | exports 12 |
| Prices rise faster in Lumar | | imports 12 |

What is right: the side the change acts on moves the change's way. Lumar buying more Valdor goods means Valdor's exports
end up higher than at the start; the appreciation only trims the rise. The rate-only rule is fine for the interest rate
events and for a plain curve drag.

Smallest fix: for the six trade events, draw the acted-on ship with the event's own direction (net of the rate it is
still up for inc-f, tour and taste-h, and still down for price-h), and the other ship by the rate. The alternative is to
hold both ships at the start count and let the cause line carry trade. Either way, no frame may show crates moving
against the cause line. Touches content (picture numbers). I do not accept needs-author "Forex lab, the ships" as
written.

**M2. Forex lab Test yourself: two curves for relative prices is marked wrong** (second defensible answer; it
contradicts Explore). Seed 1 of `shifts`: "The price level in Ruvelle rises faster than in Korvania, so Korvanians buy
fewer of the now pricier Ruvellan goods." The key is only S of kors left.
- A student who does what Explore's "Prices rise faster" teaches (S left and D right) gets the shift point wrong, with
  "Here the change is in what Korvanians buy from Ruvelle… so it is the supply of kors."
- Ruvellans buying more Korvanian goods is the same price change, and both shifts push the kor the same way.

Fix: add `key.alt: [[{S, left}, {D, right}]]` (and the matching pair for the other three price-level stems:
`relatively higher prices at home` / `abroad`, either market). The one-curve answer stays right. Touches content (key).

**M3. PPC and trade, "Terms of trade that make both better off": the key is always the third smallest of the four
numbers** (3,000 of 3,000 seeds). The wrong options are always:
- one below the lower cost,
- the lower cost itself (the edge),
- one above the higher cost.

So sorted they always read below, edge, key, above. Example (seed 0): 0.5, 1, **1.5**, 3. A student who learns "second
largest" scores 100% with no opportunity cost.

Fix: vary the set. Use the upper edge on some seeds, two values on one side on others, and so on, so that the key's rank
among the sorted values is spread out. Add that to the depth test. Touches content (options).

**M4. Reserves lab: a fall in reserves is called "excess reserves"** (wording that teaches a misconception).
- On repayments and bond sales the worked line reads "All $12 billion is excess reserves, so the money supply can fall
  by up to 12 × 4 = $48 billion" (limited/tool seed 2). The `amount` mistake text reads "That is the change in
  reserves, all of it excess reserves" (limited/shift seeds 2, 3, 7, 9 to 11, 13).
- A repayment or a sale leaves banks short of required reserves. It does not give them excess.

What is right: "Banks lose $12 billion of reserves with deposits unchanged, a shortfall the banking system closes by
cutting deposits by up to 12 × 4 = $48 billion." Keep the current text for borrowing and purchases. Touches content
(wording).

## Should fix (no recheck)

1. **Reserves chain feedback.** The why for the AD link always says "…it shifts AD right, not SRAS", even when the
   wrong option said "AD shifts left" (ample/tool seed 1, option 2). Write the why per bad variant.
2. **Multiplier "Why is that a maximum" on a sale** (multiplier seeds 3, 8, 11, 13). The key ("…so less is lent and
   deposited again") and the distractors ("as lending grows") describe an expansion. Give sales their own wording
   (banks holding excess reserves need not cut lending).
3. **BOP `fa` mistake 0** reads "it must offset the current account, +41" when the answer is −41. Say "offset the
   current account of +41, so it is −41".
4. **PPC grammar** (count and mass nouns): "costs less shirts" and "less apples" (fewer), "more computers and less
   shirts", "one potatoe", "how many cheese are given up", "cheese fall".
5. **Terms, the `beyond` step** is "Beyond its PPC" in 3,000 of 3,000 seeds. Ask it sometimes at an edge or at
   out-of-band terms, so the answer varies.
6. **Forex net exports kind**: 16 distinct stems. The reasoning is just appreciate or depreciate; the depth is in the
   numbers. Give the change a cause (one of the 23 changes) so the student first works out the direction.
7. **Forex cause pill** "val 1 = 1.20 lums" (and "val ↑ 1 = 1.26 lums"): write "1 val = 1.20 lums" or "val ↑: 1 val =
   1.26 lums", as the board does.
8. **Forex at 390**: the event menu reads only "Pick one" (the "What changes?" label is gone), so a new user cannot
   tell what it picks. Keep a short label, or use "Pick a change".
9. **Forex Balance of payments**: "Capital into Valdor" / "Capital out of Valdor" sits above the picture, outside the
   scene (1440 and 390).
10. **Reserves limited at 1440**: the caption "Gold: reserves $100B · green: deposits, the money supply $1,000B ($10B
    each)" runs past the picture's right edge into the graph column. The "Bond desk" name sits under the knob and its
    Drag pill.
11. **Reserves limited bars round half amounts**: $105B shows 11 bars and $95B shows 10, under "one bar per $10
    billion". Either draw a half bar or keep bond steps at $10B with the discount steps.
12. **PPC tab on first open**: the cause line reads "20 robots, 78 pizzas → moving…" at rest, at both widths, until
    the first move. Show the resting pill or the cue text there.
13. **Trade at 390, terms dragged to the left end**: the knob's tag is cut ("wheat = 0.15 cloth") and the knob is half
    outside the stage. Avalon's "consumes 22, 2.7 (−6.3 cloth)" overlaps "makes".
14. **PPC island caption** ("Each worker makes 5 robots…") sits on the island's bottom border at 1440.
15. **Advantage cause pill** "Brio 1" is unclear. Write "Brio 1 wheat = 1 cloth".
16. **Test yourself, Points and shifts figure** (unchanged quiz code): when X is on the curve, the "X" mark collides with
    the "PPC" curve label (1440).

## Contested points (macro-lean2-v2), judged

- **Policy rate drawn equal to IORB.** Accept. That is the AP® reserve market graph, and "?" says the funds rate trades
  inside the range with ON RRP below.
- **Teaching values.** Accept: $0.4T a unit, 1.5 points per unit on the steep part, prime + 3, $90B + $10B at 3.5%, MS =
  reserves ÷ ratio labeled "the most, in the simple model". They are consistent everywhere I measured.
- **"Prices rise faster" moving both curves.** Accept for Explore, which is the fuller answer. Test yourself must then
  accept it too (M2).
- **BOP with the capital account at zero.** Accept. It is stated in every stem and table.
- **Segmented bowed PPC.** Accept. Each slope is a named worker's cost, and it teaches increasing cost better than a
  smooth arc.
- **Robot-only technology.** Accept. The pivot is drawn and labeled, and the drills keep "both goods" technology as an
  outward shift.
- **Ships as the rate's effect alone.** Reject for trade events (M1).

## Depth

| Kind | Problems | Distinct stems | Judgement |
| --- | --- | --- | --- |
| Read the exchange rate | 240 | 72 (8 without numbers) | Enough. It is a reading skill: five pairs, both directions, inverse and convert numbers. |
| Shift the right curve, goods | 424 | 104 | Enough. 13 change types across five pairs, with the home or foreign market changing the curve, so the reasoning differs problem to problem. |
| Shift the right curve, policy | 340 | 80 | Enough, for the same reason. |

The reserve kinds and the PPC kinds also clear the bar. Most of their variation is numbers on a few stems (ample/shift 4
stems, ppc-oc 1), but the reasoning in those kinds is a single rule applied to new numbers, which is what the student
practises. Net exports is the thin one (should fix 6).

## New user test

- Every tab, "?" (opens, Esc closes, same screen) and "Show me how" are reachable, and Test yourself returns to Explore
  where you left it (Reserves came back on Ample).
- The cues name the first move.
- The kind menus are plain.
- Controls are understood, with one exception: the phone "Pick one" menu (should fix 8).
- No dead ends or empty panels.
- There are no console errors at either width or theme.

## Not checked

- Phone touch through CDP (mouse only).
- Reduced motion.
- 360, 768 and 1024 widths.
- A full right-answer run to the finished card. My script's feedback reading was not reliable, and the frame is shared
  and enforced.

## Recheck (2026-12-23)

Head 373a82273. Independent recheck of the four must fixes with my own scripts and arithmetic, not the builder's tests or
sweep. Explore was driven through the real "What changes?" menu in Chromium at 390 and 1440 (Premium stubbed true for the
test only). Local only.

### Verdict: PASS (all four must fixes), with one new should fix at 390

**M1, Forex lab trade events: PASS.** For all six trade events at both widths I read the crates on each ship (plain,
lighter, outline), the ship labels, the board and the cause line or takeaway at three moments: step 1 (0.5 s), mid-move
(1.65 s) and settled (4 s).
- Step 1 holds the old rate (1.20) and moves only the acted-on ship the event's way: tour and inc-f give exports
  10 → 13; taste-h and inc-h give imports 10 → 13; price-h gives exports 7 (3 outlines) and imports 13; price-f gives
  exports 13 and imports 7.
- Step 2 is my own 10 × (1 ± 0.3) × (1.20 ÷ p)^±1.6 at the drawn rate, for example:
  - tour and inc-f at 1.26: exports 12, imports 11.
  - taste-h and inc-h at 1.14: exports 11, imports 12.
  - price-h at 1.09: exports 8, imports 11.
  - price-f at 1.33: exports 11, imports 8.
- The crates, the labels and the takeaway's "exports 13 → 12, imports 10 → 11" agree at every moment. Mid-move, the
  pills read "1 · exports 10 → 13 → moving…", which does not contradict the ships.
- The economics is right. The acted-on side ends up its own way, and the net export signs are right:
  - Foreign incomes, tourists and price-f raise Valdor's NX (+1, +1, +3).
  - Home incomes, tastes and price-h lower it (−1, −1, −3).
  - Relative prices are only partly offset by the nominal rate, which is the model's stated assumption.
- No console errors.

**M2, two-curve answer for relative prices: PASS.** I graded 100 price-level problems (prices-h and prices-f, out of 678
shift problems) with ApMacroGrade against all 8 shift combinations, each with E2 at the drawn crossing:
- Accepted: exactly the key curve, plus the pair with the other side pushing the same way.
- Refused: the other six combinations.
- Refused: the pair with E2 left at the old crossing.
- The mirror step names its actor ("Take Korvanians buying fewer Selunan goods…"), so it has one answer. My own
  derivation matched its key in 100 of 100.
- The value step matched too.

**M3, terms-of-trade key rank: PASS.** In 300 problems I recomputed both opportunity costs from the table.
- Every key is strictly inside the band.
- Every wrong term is at or below the lower cost, or at or above the higher one. 308 of the 900 wrong terms sit exactly
  on an edge, and no wrong term benefits both countries.
- The four options are always distinct.
- The key's rank among the sorted options is 71 / 75 / 75 / 79.
- Each why fits its value (below, at exactly, above).
- `get` is q × terms in 300 of 300.
- The `beyond` key matches where the terms sit: outside 180, on 65, inside 55.

**M4, sales and repayments: PASS.** I read 1,126 falls (limited/shift, limited/tool and multiplier sales, 1,500 seeds
each) and 518 more tight limited/tool problems.
- No mistake line, hint, worked line or solution calls a fall "excess reserves".
- Every worked line reads "Banks lose $X billion of reserves with deposits unchanged, a shortfall the banking system
  closes by cutting deposits by up to X × (1 ÷ ratio)", and the key equals X ÷ ratio in every problem.
- The hint reads "Lost reserves × money multiplier".
- "Excess reserves" appears only in the new "why a maximum" wording for a sale (banks already holding excess reserves can
  absorb the loss), which is right.

**Net exports, 80 stems: right.** 4,000 problems gave 80 distinct stems from the ten capital-flow causes. I keyed each
cause's direction myself: rate-h, rate-f-down, mp-h-tight, mp-f-easy and deficit-h appreciate the home currency; their
opposites depreciate it. For every problem the following match my table:
- value,
- the rate move,
- the price abroad (A × new rate),
- exports, imports, and NX with AD.

Each cause's link line is right: who buys which bonds, and which curve.

**15 problems of each other changed kind.** I read reserves ample/tool, ample/shift, limited/shift and multiplier
(chain whys per wrong link), forex policy/shift and flows, and PPC ppc-point, ppc-oc, output and input. The economics is
right. Nits, not blocking:
- "1 sels per kor", "1 kors" (forex inverse step, when a rate is exactly 1).
- "the opportunity cost of bicycles as the economy makes more of it" (should be "them").
- "1 unit of computers" (amt() for 1 with a count noun).

### New should fix

**Forex lab at 390: the 13th export crate sits on the exchange board.** At 390, inc-f, tour and price-f step 1 draw 13
export crates in rows of 4. The 4th row (top y 317) runs into the board, whose bottom is at y 332:
- The lighter crate covers the start of "1 lum = 0.83 vals".
- At step 2, the outline for the crate the rate took off is drawn under the dark board and cannot be seen.

1440 is fine: the ship is clear of the board.

Fix in `ship()`: use at most three rows, with
`per = Math.max(Math.floor((len * 0.78) / 13), Math.ceil(n / 3))`, then
`cs = Math.min(11, (len * 0.78) / per - 1.6)`.
13 crates then fit as 3 rows of 5.
