# Tools v2: AP® Macroeconomics Reserves lab (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/reserves-lab.html` (Premium, rollout row 116, group E, wave 19).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-reserves-lab.md`. Branch `claude/tools-v2-macro2` (with Forex lab and PPC and trade).
Waiting for the independent review; not merged.

## The one idea, two screens
1. **Ample reserves**: reserve demand is flat at the interest on reserves (IORB), so the policy rate moves with the
   administered rate; buying or selling bonds moves reserve supply inside the flat part and leaves the rate alone. Drag
   reserve supply far left and the crossing reaches the steep part: reserves are scarce and their quantity sets the rate
   (the limited reserves graph, for contrast, on the same picture).
2. **Limited reserves**: every tool works through the quantity of reserves or the multiplier: open market operations,
   the discount rate (borrowed reserves) and the reserve requirement; the money supply is reserves × the money
   multiplier (1 ÷ the required ratio) on the money market graph, the AP way.

## Research (rule 10)
From the plan, not reopened (lean process): Chair the Fed (Federal Reserve Bank of San Francisco; one lever, the economy
answers), a money creation tool and NetLogo's Bank Reserves model (both as search text only: banks and reserves drawn as
places). Took: one main lever per screen, reserves you can see in a vault. The science follows the authoring guide's
"ample reserves framework" (decision 7) and the old model's effect table, unchanged.

## The design
- **Ample reserves.** The central bank's building with a rate board (IORB rate, policy rate, a bank loan rate 3 points
  above it), three banks with vaults of gold bars (one bar per $0.1 trillion of reserves), and the reserve market drawn by
  ApMacroGraph (kind `reserves`) with two tinted bands, Scarce and Ample. Main control: the knob on the flat part of
  reserve demand (IORB, 1.5% to 5% by 0.25). Quiet: the knob on reserve supply (reserves $0.6T to $3.6T: buy or sell
  bonds). The board's policy rate is read off the drawn crossing.
- **Limited reserves.** The bond desk in front of the central bank (main control: buy or sell up to $30 billion in $5
  billion steps), two quiet signs on the building (the discount rate 2.5% to 4.5%: banks borrow $10 billion at 3.5% and $5
  billion more per half point lower; the required reserve ratio 10%, 20%, 25%). Banks' vaults hold one gold bar per $10
  billion of reserves beside one green note per $10 billion of deposits, so the multiplier is seen. A banner: "Reserves
  $110B × money multiplier 10 = money supply $1,100B". The money market (kind `money`): the money supply shifts by what
  the tools did; the nominal interest rate where it meets money demand.
- Every change glides; the old curve stays faint and solid with subscript 1 (the exam's drawing), labels wait while a
  curve moves. Cause line from the drawn state; a takeaway when it rests.

### What is on screen (counted at 1440 and 390)
Outside the picture: two tabs, the purpose line (9 words), Show me how, the cause line (3 or 4 pills). On the picture:
Ample: the building, the board (3 rows), 3 banks and vaults, one label, the graph with 2 knobs. Limited: the banner and
its sub line, the building, the desk with its knob, 2 signs with knobs, 3 banks with vaults and notes, one label, the
graph.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Ample reserves (opens here) | The cue "Drag IORB up or down" | IORB knob; reserves knob (quiet); "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Limited reserves | The cue "Drag the bond desk" | Desk knob; discount rate and reserve ratio knobs (quiet) | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Kind of problem" (three kinds) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded. `?ch=ample` and `?ch=limited` open a tab.
- Test yourself: the shared drill, every kind and record id kept (`reserves-lab:<context>:<step>`; the shift step still
  records as `shift`); `?seed=` and `#quiz` kept. New steps have new keys (`size`, `policy`, `amount`).

## Pool sizes (`scripts/test/apmacro-tool-macro2-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Ample: pick the tool | 1,500 | 1,000 | 38 | 30 |
| Ample: shift the right graph | 1,404 | 1,000 | 72 | 60 |
| Limited: pick the tool | 1,500 | 1,000 | 141 | 120 |
| Limited: shift the right graph | 1,171 | 900 | 73 | 60 |
| The money multiplier | 1,436 | 1,000 | 203 | 150 |
Was 144, 4, 635, 6 and 18 problems. Every kind now draws a situation from numbers (inflation, unemployment against its
natural rate, the IORB rate, bond amounts, ratios 5% to 25%) and has a number step: the new IORB rate (ample tool), the new
policy rate (ample shift: the IORB rate after an IORB move, unchanged after a bond trade), the most the money supply can
change or the new money multiplier (limited), sales as well as purchases (multiplier). Options are dealt in several
wordings so the key is the only longest or shortest option under 40% of the time on every step (was 100% on two). The
chain step is written link by link; its wrong chains share their faults (a majority pick finds the key 25% of the time,
chance level).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Framework switch | Two tabs |
| IORB raise / lower | The knob on the flat part of reserve demand |
| ON RRP raise / lower | "?" (the central bank moves it with IORB as the floor); never keyed in the drills (it was not before) |
| Open market operations in ample reserves (no rate change) | The quiet reserves knob on tab 1 |
| Discount rate and reserve requirement in ample reserves (no rate change) | "?" and Test yourself (wrong options with their reason) |
| Limited: bonds, discount rate, reserve requirement | Tab 2: the desk, two signs |
| Three linked graphs (reserve market, money market, AD-AS) | Tab 1 reserve market, tab 2 money market; AD-AS and the full chain to output in Policy chain and in Test yourself's figure |
| Chain under the graphs | The cause line |
| Details table of every tool, money multiplier worked | "?" |
| Drill | Test yourself, ids kept, deeper pools |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. AD-AS left Explore (Policy chain draws the whole chain); the reserve market shows both worlds as bands on one graph.
2. The ON RRP rate is in "?" only; Explore's administered-rate knob is the IORB rate.
3. Teaching values: the policy rate equals IORB on the flat part; prime = policy rate + 3; reserves $0.4T per graph unit;
   limited: $90B non-borrowed reserves, $10B borrowed at 3.5%, money supply = reserves ÷ ratio (needs-author `macro-lean2-v2`).
4. Drill situations are numbers (unemployment against the natural rate), "the central bank", no named country.

## Build notes
- `macroeconomics/assets/tools/reserves-lab.js`: `explore()` (two tabs, `window.__rlx`), `quiz()` unchanged apart from
  the multiplier figure (a sale shows reserves down, bonds up, MS left).
- `macroeconomics/assets/tools/math/reserves-lab.js`: the drills rewritten (`deal()`, `chainOpts()`, `situation()`,
  `limitedNumber()`); `effect()`, `classes()`, `specs()` unchanged.
- Validator `scripts/lib/apmacro-tool-checks/reserves-lab.mjs`: the stance from the numbers, the number steps recomputed.
- Sweep `scripts/tools-v2/macro-reserves-lab-sweep.mjs` (14 states; after them a real drag of IORB and of the desk).

## Checks run (2026-12-23)
See `docs/tools-v2-apmacro-ppc-trade-brief.md` "Checks run for the group".

## Review fixes (2026-12-23)
Review `docs/tools-v2-reviews/macro2-review-2026-12-23.md` (BLOCK). Fixed:
- M4: a sale of bonds or a repayment of discount loans is a loss of reserves, never "excess reserves". The limited drills'
  number step (mistake lines, hint, worked line) and the multiplier kind's sale say "Banks lose $X billion of reserves
  with deposits unchanged, a shortfall the banking system closes by cutting deposits by up to X × (1 ÷ ratio)".
  Purchases and borrowing keep the excess-reserves wording. Depth test: no "excess reserves" on any fall in reserves.
- S1: the chain's why is written per wrong link: "AD shifts the wrong way" and "SRAS shifts" have their own lines, and so
  do "output and prices the wrong way" and "output stays the same".
- S2: "Why is that a maximum" on a sale has its own options (banks holding excess reserves can absorb the loss, so
  deposits fall by less), with distractors in the same direction.
- S10: the limited caption is pulled inside the picture when it does not fit under the banks; "Bond desk" sits below
  the knob.
- S11: half a bar (and half a note) for $5 billion: $105 billion is 10½ bars. The sweep counts halves; two new states
  (bonds ±$15 billion).

## Not done, and what I am not happy with
- The buildings are schematic; the bars are counted, not animated from the desk to the vaults.
- No real phone, screen reader or student test.
