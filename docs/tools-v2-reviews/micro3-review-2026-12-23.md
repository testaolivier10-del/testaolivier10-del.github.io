# Independent review: AP® Microeconomics Game lab and Graph studio (tools v2, micro3)

Branch `claude/tools-v2-micro3` at c519a088f. Lean review: economics accuracy, second defensible answers, option
patterns at the 40% bar, Explore numbers against the drawing, the new user test and depth, at 390 and 1440, light and
dark. No tool code changed. Web: WebSearch only (titles, no text; the AP framing below is from my own knowledge).

**Verdict: BLOCK.** Five must fixes: one wrong Explore takeaway, one missing problem condition, one choice step whose
key is the only self-consistent option, one text collision in the Test yourself tree, and the reason steps' option
patterns. The economics is otherwise sound and the record ids are kept.

## What was run
- `node --test scripts/test/apmicro-tool-*.test.mjs` (includes the micro3 depth test): 60 pass, 0 fail.
  `build-apmicro --check` (40 topics, 183 files) and `build-apmacro --check` (46 topics, 195 files) pass.
- Builder sweeps at 390 and 1440, light and dark: Game lab 124 states, 2,000 checks; Graph studio 192 states, 2,864
  checks; 0 failures each. About 15 screenshots read.
- My own scripts (not committed):
  - Game lab: the cartel (1,200 problems) and sequential (1,200) keys recomputed from the matrix: 0 wrong. Holds is
    the same as "keeping is dominant", breaks the same as "cheating is dominant", and the Nash set agrees. The edge is
    never negative; it is 0 exactly when the tree ends at the Nash cell (696 of 1,200).
  - A consistency guesser on the cartel `holds` step (see must fix 3).
  - Graph studio: every choice step (400 seeds a context and kind) against `_patterns.mjs` plus two guessers of my own:
    "no absolute word" (all, every, any, only, at once, never) and word majority (the option sharing the most words
    with the others). The seven reason steps were measured per scenario.
  - Graph grading by `Grade.graph` on alternatives: labor shifts with DL or MRP alone, an externality subsidy to buyers
    drawn on S, a double-size tax shift, a monopoly MC shift on its own.
  - All 167 scenarios listed and each curve, direction, point and area checked by hand.
- In a browser (own Playwright script): Explore Cartel at fines 15, 20 and 25; Moves first on every game with both
  leaders; Test yourself at 390 light and 1440 dark, the sequential and cartel kinds. No console errors.

## Must fix
1. **Explore, Cartel at a fine of 20: the takeaway is false.** The Explore cartel (`CARTEL` in
   `math/game-lab.js`: 30/30, 80/10, 10/80, 60/60) has both gains equal to 20, so a fine of 20 (the knob steps by 5)
   makes every comparison a tie. The board then shows four "Nash" pills (all four cells are weak Nash equilibria), but
   the takeaway says "The fine is bigger than one gain and smaller than the other, so each firm keeps the deal only if
   its rival does: both cheating and both keeping are Nash equilibria." There is no between band in this game.
   Fix in `microeconomics/assets/tools/game-lab.js` (the `else` branch at lines 310 to 311): add a tie case when
   `G2.keep === 0 || G2.cheat === 0` ("At a fine of 20 cheating adds nothing either way: neither firm gains by
   switching from any cell, so all four are weak Nash equilibria"), and write the between text from `N` (in a
   symmetric game it can be the two off-diagonal cells, not only both cheat and both keep). Add fine 20 to the sweep.
2. **Cartel drill: the deal is never shown.** The page captions a problem with its last sentence (`studioAsk`,
   `mic-tools.js` line 1233), so "The two firms agree to both play X, the cell with the largest combined payoff." is
   cut. The panel shows only "Nothing stops either firm from cheating." or "They also agree that a firm that cheats
   pays the other 25 thousand dollars." (the "also" points at nothing). In the ads, output and launch contexts the
   student cannot tell which strategy is "the deal" (Don't advertise, Produce less, Wait) or which is cheating.
   Fix in `genCartel` (`math/game-lab.js` line 411): put the deal and the fine in the last sentence, for example
   "The firms agree to both play Wait (cheating is Release), and a firm that cheats pays the other 25 thousand
   dollars." / "...; nothing stops either firm from cheating." Same check for `genSequential`: its last sentence
   ("The tree and the matrix show the same payoffs, X's first.") drops "X moves first, and Y sees its choice"; fold
   that in.
3. **Cartel drill, step `holds`: the key is usually the only self-consistent option.** The four options are a two by
   two (right numbers or a slip's, verdict holds or breaks down), with the verdict written separately from the
   numbers. A student who knows the rule (holds when keeping pays more in both cases) but does not read the matrix
   drops every option whose verdict does not follow its own numbers: the key is then the only one left in 836 of
   1,200 problems and one of two in the rest, so this guesser finds it **85%** of the time. The `[right numbers,
   wrong verdict]` option is always inconsistent. The dominant `proof` step avoids this (each argument draws the
   conclusion its own numbers give). Fix in `genCartel` (lines 384 to 408): build the step as `proofStep` does, four
   number sets (the key and three slips from `cands`), each option's verdict computed from its own numbers, slips whose
   numbers give no clear verdict skipped; add the consistency guesser to the depth test.
4. **Test yourself tree: the follower's branch labels collide.** In `treeSvg` (`game-lab.js` around line 520) the two
   labels under each follower node overlap: at 390 "Low faHigh fare", at 1440 "Produce Produce less". At 1440 the tree
   is also small (labels about 10 px) in a large empty stage. Fix: put the follower's choice words at the lower ends of
   the branches (or stagger them as Explore's `branch(..., at)` does on a phone), give the tree the stage width, and add
   the quiz tree to the sweep's overlap probe.
5. **Graph studio reason steps: option patterns over 40%.** Measured per scenario (these steps were left out of the
   depth test's cross-problem guessers; these are per-problem guessers):
   - `pc-loss` and `pc-loss-2`, "Should the firm keep producing?": the key never has an absolute word, while options
     2 and 3 ("any firm ... at once", "every firm") and 4 ("all of its costs", "every cost") do. "Skip the options with
     an absolute" finds the key **59% and 61%**.
   - `msy-hire` (why MFC is above supply): word majority **72%** (the key shares worker, wage, firm and more with the
     others). `natural-fair`: **63%**. `ceiling-cs`: **50%**.
   Fix in `microeconomics/data/tools/graph-studio.json` (their `check` options): drop "any", "every", "all", "at
   once" from the pc-loss slips (or give the key one, such as "covers all of its variable costs"); for the others,
   reword so each slip reuses the key's nouns (for msy-hire, slips about the wage of every worker with a wrong reason).
   Add both guessers to `_patterns.mjs` and run them on the `check-` steps.

## Should fix
- **Game lab, Test yourself matrix: every column firm payoff is underlined** (the `ApMicroMatrix` colour cue), while
  Explore now teaches the underline method, where an underline means a best reply. A student reads 4 underlined payoffs
  as 4 best replies. Use colour only for the column firm in this tool's drill matrix (`game-lab.css`, `.glq` scope).
- **Moves first, Sale week:** the takeaway says only "moving first settles it at (Week 2, Week 2)". Here the leader is
  worse off: Mega Mart leading gets 25, Shop Hub leading gets 15, a second-mover advantage. Say so (the "?" claim
  about one Nash equilibrium is right and stays).
- **Depth, the thinnest pools** (1,500 seeds):
  - Monopoly shift 32 problems, 4 answers, 4 scenarios; monopoly shade 32 / 4 / 4. Four keyed shifts are all a
    monopoly graph allows (D either way, MC either way), so the range has to come from causes: add four to six
    (cheaper substitute, more buyers, a wage rise, a per-unit subsidy, a fall in a complement's price), and shade-only
    profit and loss scenarios (Premium context).
  - Surplus 63 / 3 / 7: three areas on one centred graph. Let it take starting offsets with a general area check in the
    validator (cells from `G.areas` against the hand formula on the shifted lines), or accept and say so in the brief.
  - Controls shift 54 / 5 / 6: acceptable (every tax or subsidy is one curve one way); add two causes.
  - The monopsony shade floor `[115, 14, 1]` is stale (now 286 / 18 / 4): raise it to about 80%.
- **Wording:** `costs-min-mc` "As output grows, each extra worker adds less than the one before" describes where MC
  already rises; write "Diminishing marginal returns set in." `mono-revenue-2` "sell as much revenue as it can": "earn
  as much revenue as it can". `world-gain` check: the key is the one option that combines two others (demanded minus
  supplied) and its length rank 2 sits at exactly 40%; reword one slip to mention both quantities.
- **Graph studio layout:** at 390 (perfect competition, stacked panels) the market's price line runs off the market
  panel's right edge toward a firm panel that is now below it. At 1440, monopolistic competition long run, the knob
  tags "MC" and "ATC" sit on their curves beside the curve labels, so MC is labelled twice and its label is half under
  the knob.
- **Labor shift with DL alone:** the market E2 and the wage and employment it implies are right, but the outcome point
  is marked wrong ("follows from the right shift"). Grade the outcome from the curves drawn, as the E2 point is.
- **Visual level:** the buildings, plants and scenes are simple, below the flagship (the builder says so). Not blocking.

## Accuracy findings
- **Dominant strategies, Nash, best responses, joint best, tax or subsidy:** right in every problem read (about 20 a
  kind) and in the validator; random drill games have no ties, so strict and weak Nash never differ there. Explore
  treats a knob-made tie as no strict gain (weak Nash, no arrow, "either (tie)"): correct and honest.
- **Backward induction and the first-mover claim:** solved correctly. "With one Nash equilibrium in the game played at
  once, moving first never leaves the leader worse off" is true when the follower's replies are strict (the drills
  exclude ties): the leader can always pick its Nash strategy and get the Nash payoff. Recomputed edge never negative.
- **Cartel and the fine (contested, `micro-lean3-v2`):** I accept the rival-payment model as a teaching model, with the
  "?" note that no court enforces a cartel. In this model "holds" means keeping is dominant (fine above both gains)
  and "breaks down" means cheating is dominant (fine below both); the drill never uses the band between, so a
  government-fine textbook would agree with every drilled verdict. The only fault is the Explore tie (must fix 1).
- **Graphs:** every scenario's curve, direction, point and area checked. Right: tax and subsidy shifts sized to the
  tax, revenue PB to PS out to QT, buyers' share, subsidy cost out to the new quantity, ceiling and floor sides and
  their DWL, CS with a binding ceiling, PS at a floor "assuming sellers make only what buyers buy", world price and
  tariff areas, perfect competition firm and market (profit, loss, shutdown at min AVC, break-even at min ATC, entry
  back to min ATC), monopoly with MR (MR = MC priced from demand, allocative D = MC, revenue max at MR = 0, fair return
  D = ATC on a natural monopoly), monopolistic competition long run (tangency, excess capacity, P above MC), labor
  (product price and productivity move DL and the firm's MRP; more workers move SL), monopsony (MFC above SL, hire at
  MRP = MFC with the wage on SL, DWL between MRP and SL), externalities (all four types; corrective tax or subsidy closes
  the whole gap on the right side), cost curves (MC through the bottoms of AVC and ATC; a fixed cost moves ATC only, a
  per-unit cost moves MC, AVC and ATC), Lorenz and Gini, PPC.
- **Sellers' expectations (`sd-expect-sellers`, S left)** and **regressive tax away from equality** (after-tax
  income named): accept, both the common AP framing.
- **Graph grading:** a buyers' subsidy drawn on S is marked wrong with a note that names demand; a tax shift of the
  wrong size keeps the shift point but loses E2 (fair); DL or MRP alone loses the shift point with a note naming the
  other curve. No correct graph found marked wrong except the outcome point in the DL-alone case (should fix).

## Kept
Record ids `game-lab:<context>:<step>` with every old step key (new: plan, end, edge, holds) and
`graph-studio:<context>:<step>`; contexts unchanged except Lorenz losing its shade kind (its Gini shade stays in Draw
it; a deep link to that kind falls back to a random kind). Explore plus Test yourself on both pages, "?" and Show me how
present, feedback visible.
