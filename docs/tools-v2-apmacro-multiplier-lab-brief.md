# Tools v2: AP® Macroeconomics Multiplier lab (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/multiplier-lab.html` (Premium, rollout row 132, group P,
wave 19). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-multiplier-lab.md`. Branch `claude/tools-v2-macro1` (with AD-AS lab and Policy chain).
Waiting for the independent review; not merged.

## The one idea, three screens
**New spending is spent again and again, each round the MPC share of the last.**
1. Spending rounds: the spending multiplier 1 ÷ MPS, the tax multiplier −MPC ÷ MPS, both together (CED 4.? fiscal
   multipliers, the course's topic `multipliers`).
2. Close a gap: direction first, then divide the gap by the multiplier (`fiscal-policy`).
3. Money creation: banks lend excess reserves and loans come back as deposits (limited reserves, `banking-money-supply`).

## Research (rule 10)
From the plan, not reopened (lean process): D. McCreary's money multiplier sim and a money creation tool (as text:
banks in a row), PhET style (the setting on the picture), Nicky Case's explorables (a chain you can watch and replay).
Took: the rounds drawn as money passing hand to hand, the split on the first stack as the control, Watch the rounds.

## The design
- **Spending rounds.** A street of shops. The first person gets the new money: a stack of notes whose green part (the
  MPC share) is spent at the next shop and whose gold part goes into a jar at their feet; the next person's stack is
  the green part, and so on down the street, each stack drawn to scale. The MPC knob is the split line on the first
  stack (stops at 0.5, 0.75, 0.8, 0.9, the course's four-function values). The change (Purchases rise, Taxes cut, Both
  rise) and its size ($10B to $100B) sit on the picture. A tax cut starts with a stack of income that is not spending
  (pale), so spending starts one round later: the tax multiplier is one smaller. Both rise draws two streets, the tax
  rise's in the lost colour: +$kX − $(k−1)X = +$X. The banner adds the rounds drawn and the later rounds, so the
  numbers on screen add up to the printed total ("Rounds shown $83.22 + later $16.78 = $100B"); under it the multiplier
  formula. Watch the rounds replays them one at a time with the banner counting.
- **Close a gap.** The Capitol with a lever (its slot has a tick at the change that closes the gap), a gap meter and
  the AD-AS graph. The lever's change times the multiplier moves AD that share of one step (one step is the whole gap);
  the meter reads the gap left, "Gap closed" at gap ÷ multiplier, and past it an inflationary gap ("Past full employment
  by $40B"): what multiplying instead of dividing does. Recessionary or Inflationary, Purchases or Taxes, the MPC.
- **Money creation.** Banks along a street, each with a vault: the required share stays in the vault (grey), the rest
  is lent (green) and lands as the next bank's deposit. The reserve ratio knob is the line in the first vault that
  keeps a required share (bank 2 when the Fed trades with bank 1); four cases (Cash deposit, Fed buys from a bank, Fed
  buys from the public, Fed sells to a bank). The banner adds the banks drawn and the later ones to the most the money
  supply can change.
- Cause line: MPC → multiplier → the change → real GDP (or the gap, or the money supply), from what is drawn.

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line, Show me how, the cause line (3 or 4 pills). On the picture: Rounds:
3 change buttons, 5 size buttons, the banner and the formula, 8 rounds (4 on a phone) with amounts and round numbers,
"and on", the knob, Watch the rounds. Close a gap: 2 + 2 + 4 buttons, the Capitol and lever with its tick, the meter
and its words, 2 lines of numbers, the graph. Money: 4 case buttons, 5 banks (3 on a phone) with deposits, the banner
and the multiplier, the knob, Watch the rounds.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Spending rounds (opens here) | The cue "Drag the split: the MPC" | Knob: the MPC; the change and size buttons; Watch the rounds; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Close a gap | The cue "Pull the lever" | Lever; the gap, tool and MPC buttons | Tabs |
| Explore, Money creation | The cue "Drag the vault line" | Knob: the reserve ratio; the four cases; Watch the rounds | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Problem type" (four kinds) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every kind and record id kept (`multiplier-lab:<context>:<step>`); the stage
  figures (the AD-AS gap, the rounds, the bank's balance sheet and banks) unchanged. `?seed=` and `#quiz` kept.

## Pool sizes (`scripts/test/apmacro-tool-macro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| The multipliers from the MPC | 144 | 120 | 72 | 60 |
| A change in spending or taxes | 833 | 600 | 216 | 180 |
| Close the output gap | 1,188 | 600 | 154 | 120 |
| Money creation | 168 | 150 | 160 | 140 |
Was 48, 215, 807 and 72 problems. Added: 18 amounts, investment up, exports up and down, transfers up and down (MPC ÷
MPS, the opposite sign of a tax), 14 bond amounts. The gap's kind options now say "Recessionary: $X billion below full
employment" and "Inflationary: … above" (one length); "Lower taxes" and "Raise taxes" are one length. The key is never
the only longest or shortest option.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| View switch Multiplier, Close a gap, Money | Three tabs |
| MPC chips | The split on the first stack (same four values) |
| The change picker (purchases rise or fall, tax cut or rise, both) and size | Purchases rise, Taxes cut, Both rise, five sizes; the falls and the tax rise are in Test yourself |
| The cascade of rows and the Saved tank | The street of stacks and jars; the banner's sum |
| Gap meter, AD-AS graph | Close a gap (the lever, the tick, the meter) |
| Money: scenario, reserve ratio, banks, balance sheet, money market graph | Money creation (cases, knob, banks); the balance sheet stays in Test yourself's figure; the money market graph is in the Policy chain and the Reserves lab |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore draws increases only (purchases rise, a tax cut, both rise); decreases are in Test yourself.
2. The money market graph left Explore (shown in Policy chain and Reserves lab).
3. Transfers added to the drills with the tax multiplier's size and the opposite sign.
4. One AD step on the gap graph is the whole gap, so a change moves AD in proportion.

## Build notes
- `macroeconomics/assets/tools/multiplier-lab.js`: the new `explore()` (three tabs); the old drawing helpers
  (`cascade`, `banksSvg`) stay for the Test yourself figures; `window.__mlx` for the checks.
- `macroeconomics/assets/tools/math/multiplier-lab.js`: `AMTS`, the new total cases, the gap kind wording.
- Validator `scripts/lib/apmacro-tool-checks/multiplier-lab.mjs`: its own case table (transfers).
- Sweep: `scripts/tools-v2/macro-multiplier-lab-sweep.mjs` (17 states; after them a real drag of the MPC knob to 0.9
  and of the lever to the tick).

## Checks run (2026-12-23)
- Sweep at 390 and 1440, light and dark: 42 states, 638 checks, 0 failures each.
- Perf (CPU x4, the MPC knob dragged up and down): 390 median 16.7 ms, p95 33.3 ms; 1440 median 16.7 ms, p95 49.9 ms.
- Group checks: see `docs/tools-v2-apmacro-policy-chain-brief.md` "Checks run".

## Not done, and what I am not happy with
- The stacks stand over the shop fronts; a drawn hand passing a note would read better.
- "Fed buys" in Money creation keeps the open point `tool-audit-2026-11` (a named central bank).
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/macro1-review-2026-12-23.md`.
- M2 (must fix): the Money creation banner adds up from the labels on screen. `ApMacroMath.multiplierLab.street(scn,
  rr, X, count)` gives each drawn bank's label (rounded as drawn) and whether it is new money: every redeposited loan,
  and bank 1's deposit only when the Fed buys from the public (cash in a checking account and the Fed's reserves are
  not new money). "Shown" is the sum of those labels; the last drawn bank's loan, never labeled, is in "later". 390, Fed
  buys, 10%: bank 1 reads "+$1,000M" with "reserves *" on a small line above it (muted: not new money), then "$1,000M",
  "$900M", and the banner "Shown $1,900 + later $8,100 = $10,000M" with "* reserves are not money" on the line under
  it (wide screens write "+$1,000M reserves" in one label). The page draws
  the labels from the same function. Test: the banner's sum is the sum of the new-money labels plus later, for every
  case, ratio, three amounts and one to five banks.
- S6: the size steps (A change in spending or taxes, Close the output gap) answer a negative multiplier with "Size means
  the multiplier without its sign…" instead of "the sign is wrong" (still marked wrong: the step asks for the size).
- S7: Close the output gap's kind step draws its three wrong options from four (other type same number, same type the
  level of real GDP, other type the level, no gap) in sets where the key shares no more features than another option.
  Majority pick (type word and dollar amount as the parts) finds the key 8% of the time, capped at 40% by the test.
- S12: on a phone the Close a gap cue sits left of the lever over the Capitol (a picture), and Money's says "Drag the
  line" with its arrow on the vault's right edge; both are whole inside the stage at 390 (same keys as the wide cues).
- Checks: as in the AD-AS lab brief; this sweep at 390 and 1440, light and dark, 0 failures.

### Recheck fixes (2026-12-23)
Recheck: "Recheck (2026-12-23)" in the review file (M1 and M2 pass).
- N1: where a narrow street drops bank 1's word to fit, the word ("cash", "reserves", "deposit") is a small line above
  the amount; when bank 1 is not new money its amount and word are muted and marked "*", and the line under the banner
  says "* cash was already money" or "* reserves are not money". The sweep checks at every width that bank 1 carries
  its word and that the not-new-money note is there.
- N3: Close the output gap's size step answers the size typed with a sign with "Size means the amount without its
  sign…; the step before chose the direction."
- N4: the size steps' sign why mentions the tax multiplier only on a tax step.
- Checks: the apmacro tool tests and depth test (53 pass), content check, both builds `--check`, check-site, the three
  sweeps at 390 and 1440, light and dark (0 failures).

