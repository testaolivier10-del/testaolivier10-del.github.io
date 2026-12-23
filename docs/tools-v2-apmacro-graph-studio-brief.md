# Tools v2: AP® Macroeconomics Graph studio (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/graph-studio.html` (free; the PPC, supply and demand and shift
or movement drills free, the other graphs' drills Premium). Standard: `docs/tools-v2-standard.md`; builder brief:
`docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/apmacro-graph-studio.md`. Branch
`claude/tools-v2-macro3` (with Indicators lab). Waiting for the independent review; not merged.

## The one idea
Each change shifts one curve (or moves the economy along one), and the new equilibrium follows; you draw and label the
exam's graphs (AD-AS with LRAS, money market, loanable funds, reserves, foreign exchange, Phillips curves, PPC, and
supply and demand) the way readers score them.

## Research (rule 10)
From the plan, not reopened (lean process): EconGraphs (grab any curve: free drag first), Columbia econpractice (search
result only: practice graphs with feedback, taken for Test yourself), the AP® exam's graph drawing (labels and the point
by point rubric). Also the macro1, macro2 and micro2 reviews (pattern guessers, numbers that agree with the picture).

## Explore (one screen)
- Quiet on the picture: the **Graph** picker (eight kinds), **What happens?** (that graph's scenarios: shifts, where
  the economy is, movements along a curve), **Start over**, **Practice drawing it** (opens Test yourself on that graph).
- **The scene** of the market (top band, or the left panel beside a single graph on a wide screen): a stall with bags
  (supply and demand), a town with lit windows (AD-AS), a bank and its vault of notes (money), the central bank and gold
  bars (reserves), savers, a bank and a building site (loanable funds), a job center's line (Phillips), a harbour with
  crates (forex), an island with two goods (PPC). Its two signs read the crossing drawn on the graph: an arrow only where
  E2 is higher or lower than E1 on that axis; its counts are twice the drawn quantity (graph steps, not real amounts).
- **The graph** (ApMacroGraph through `ApMacroTools.econ`), a knob on every curve (straight curves with `econ.knob`;
  the PPC along the diagonal, reserve demand's flat part up or down, reserve supply at 7 with `K.handle`), point X on
  the PPC and B on the short-run Phillips curve. A drag snaps to whole steps on release; E2, the marks and the labels
  appear when the curves settle.
- **Linked**: AD-AS beside the Phillips curves (an AD shift moves B along SRPC; SRAS shifts SRPC), the currency market
  beside its mirror; on a stage under 900 px a two-button switch.
- Cause line from the drawn state: the scenario, the curve and way, each axis's result; the takeaway the scenario's why.
- Counted at 1440: outside the picture the purpose line (8 words), Show me how, the cause line; on the picture 2
  pickers, 2 buttons, the scene (2 signs), 1 or 2 graphs, 2 to 3 knobs.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | The cue "Drag a curve" | Curve knobs; Graph; What happens?; Start over; Practice drawing it; the switch (narrow) | "Test yourself" and "Explore" in the top bar |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Any graph" picker and Kind of problem; the rubric strip | Each step's controls, Check, Hint, Show the answer; the finished card | "Explore" in the top bar |

## Test yourself (unchanged flow, ids kept)
`graph-studio:<context>:<step>`, problem codes, the rubric strip, the Premium gate per graph, the worked solution. New:
- curves start a whole step off the middle at random (`spec.start`; AD-AS and the Phillips curves together, so the
  economy starts at long-run equilibrium; never on the reserve market);
- every wrong label is marked on its own menu ("Not this one", red outline) and the note lists the others;
- a PPC drawn with its goods on the other axes is graded right (labels put back before grading);
- the result step draws one verb set per problem and each axis's key value sits in exactly two of four options;
- shift or movement: the four answers come up equally often.

## Pool sizes (`scripts/test/apmacro-tool-macro3-depth.test.mjs`, 1,500 seeds a kind)
| Context / kind | Problems | Answers | Scenarios | Floors |
| --- | --- | --- | --- | --- |
| PPC draw, shift | 108 | 7 | 17 | 86 / 7 / 16 |
| Supply and demand draw, shift | 1,488 | 180 | 21 | 1,190 / 140 / 20 |
| Shift or movement (S and D) | 125 | 6 | 25 | 100 / 4 / 22 |
| AD-AS draw, shift | 1,371 | 90 | 26 | 1,090 / 70 / 25 |
| AD-AS shift or movement | 27 | 6 | 27 | 21 / 4 / 20 |
| Money market | 1,413 | 179 | 12 | 1,130 / 140 / 11 |
| Reserves | 1,020 | 20 | 8 | 810 / 16 / 8 |
| Loanable funds | 1,388 | 180 | 11 | 1,110 / 140 / 10 |
| Phillips curves | 418 | 38 | 10 | 330 / 30 / 10 |
| Foreign exchange | 1,466 | 465 | 14 | 1,170 / 370 / 13 |
Scenarios 62 → 128. Answers count the keyed shifts, the starting curves and the result's wording: a graph's real answer
space is small (the reserve market has four moves), so the scenarios are the range. Worst pattern guesser over every
choice step: 38% (rank 1 or 2 on the money, reserve and Phillips result steps); before this pass 50 to 57%.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Graph select, "What happens" select, Show me | Quiet pickers on the picture; picking a change plays it |
| A picked scenario graded at once ("Right curve, right way") | Test yourself (Explore grades nothing) |
| Why box (cause, curve, direction, result) and Details (axes, shifters) | The cause line and takeaway; "?" holds the axes, the shifters table, shift vs movement and how grading works |
| Handle buttons and arrow keys under the graph | Knobs on the curves (arrow keys a whole step) |
| Linked Phillips and mirror market, phone switch | Kept |
| "Test yourself on this graph" | "Practice drawing it" on the picture |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore grades nothing; the scenario check moved to Test yourself.
2. 66 new scenarios; LRAS growth drilled as LRAS and SRAS together; capital flows accepted on either side of the
   currency market; prices rising faster at home keyed both ways (needs-author `macro-lean3-v2`).
3. Curves start a step off the middle; one verb set per result step; a swapped PPC accepted.

## Build notes
- `macroeconomics/assets/tools/graph-studio.js`: `explore()` (`window.__gsx`), `quiz()` (the old one with `start`,
  `ppcSwap`, `markLabels`). Model `math/graph-studio.js`: `VOCAB`, `outcomeChoice`, `startOf`, the move balance.
- Validator `scripts/lib/apmacro-tool-checks/graph-studio.mjs`: new shifters, `ALT`, `MULTI`, two-of-four check.
- Sweep `scripts/tools-v2/macro-graph-studio-sweep.mjs` (31 states, then a real drag of demand one step).
- Sweeps run at 390 and 1440, light and dark (lean round): 0 failures; legibility clean.

## Review fixes (2026-12-23)
Review `docs/tools-v2-reviews/macro3-review-2026-12-23.md` (BLOCK, four must fixes). Fixed:
- M3: both capital-flow shifts at once are accepted (`fx-rates` D right + S left, `fx-rates-abroad` S right + D left,
  `lf-deficit` DLF right + SLF left, `lf-surplus` DLF left + SLF right), in the data and the validator's `ALT`.
- M4: a second expectations-down scenario (`ph-expect-down-2`) and six more Phillips scenarios (four AD points, two supply
  shocks: 11 to 17); every draw or shift problem picks its keyed answer class first, then a scenario. A Phillips result
  still had only two possible keys (an expectations shift ends at the natural rate), so any wording left it at 50%: the
  result step is no longer asked on the Phillips curves, nor where two curves move and only one axis is graded (the
  currency's value). E2 is still marked and graded there.
- Money, reserves and forex result steps: the slips are the graph's own possible outcomes first (every single shift of a
  curve that sets the equilibrium), so no option can be ruled out by the graph's shape; with the class balance each key
  comes up about a quarter of the time.
- E2 by E1 (long-run growth): `mac-graph.js` puts E2 straight below its dot, between the two LRAS lines, when the left
  spot would sit by E1 (two lines; build-apmacro rebuilt, no generated page changed; build-apmicro byte-identical; every
  apmacro test passes). The LRAS label: the renderer places it clear; the shared label spreader then moves it down a line
  into SRAS₂, so Explore labels an unshifted LRAS (or LRPC) left of its line at the top. The drills keep the renderer's
  spot, which is clear.
- `useAlt` keeps the drawn verb set. LRAS alone, the right way, earns the long-run growth shift point (note: SRAS usually
  shifts with it; the next steps use both).
- The depth test gains the reviewer's guesser: how often each option's text, first word, first two words, last word or
  length is the key, learned on half the seeds and tested on the other half.

Pools after the fixes (1,500 seeds): Phillips 33 problems, 14 answer sets, 17 scenarios (no result step; floors 26 / 11 /
16); reserves 727 / 20 / 8; forex 1,177 / 482 / 14; AD-AS 1,314 / 90 / 26; the rest as above. Worst guesser on any result
step: 31% (AD-AS, text rate); 27% elsewhere.

## Not done, and what I am not happy with
- The scenes are simple drawings (one building or stall per market), below the AD-AS lab's town.
- The curve label LRAS can sit on SRAS₂ at the top of AD-AS (the shared renderer places it).
- Full ten-width sweep not run (lean round instruction: 390 and 1440 only).
