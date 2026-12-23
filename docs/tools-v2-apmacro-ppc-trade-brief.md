# Tools v2: AP® Macroeconomics PPC and trade (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/ppc-trade.html` (free, rollout row 102, group E, wave 19).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-ppc-trade.md`. Branch `claude/tools-v2-macro2` (with Reserves lab and Forex lab).
Waiting for the independent review; not merged.

## The one idea, three screens
1. **The PPC**: each extra robot costs more pizzas along a bowed PPC (increasing opportunity cost, the slope); a straight
   PPC is constant cost; inside is idle resources, outside unreachable; shifts versus moves.
2. **Who has the advantage**: from a table of output or of hours (input), absolute advantage is more output or fewer
   hours, comparative advantage the lower opportunity cost.
3. **Gains from trade**: specializing by comparative advantage and trading on terms between the two opportunity costs
   lets both countries consume beyond their own PPC.

## Research (rule 10)
From the plan, not reopened (lean process): SERC's Ricardian Explorer and D. McCreary's comparative advantage sim (both
as search text only: gains shown as consumption outside the PPC; controls off the picture to avoid), EconGraphs'
scarcity topic (a point dragged along the PPC, the cost read off). Took: the point on the curve is the control, the cost
drawn as the slope, consumption drawn beyond the PPC.

## The design
- **The PPC.** An island of ten workers between a pizza kitchen and a robot factory. Each worker makes 5 robots, or the
  pizzas under their feet (4, 5, 6, 7, 8, 10, 12, 14, 16, 18). The PPC is built from them: moving the point right moves
  one worker to the factory, the one who gives up the fewest pizzas first, so each segment's slope is that worker's
  opportunity cost. The step drawn at the point (+5 robots across, the pizzas down) and its pill ("+5 robots cost 12
  pizzas: 2.4 each") are the next worker's cost. Workers walk between the buildings; idle ones sit on the bench; the
  output under each building is drawn one pizza (or robot) per 5. A press inside the curve leaves workers idle; a press
  outside says "Out of reach with these workers". Quiet: Bowed or Straight (all workers make 10 pizzas), events (better
  robot technology: 6 robots a worker, the curve pivots out on the robot axis; two more workers; a disaster loses two; a
  recession idles three) and Start over. The old curve stays faint and solid as PPC₁.
- **Who has the advantage.** Avalon and Brio's straight PPCs for wheat and cloth on one graph; the four ends are knobs
  (10 to 60 tons in AP-friendly steps). A card on the picture shows the table as output or as hours (120 hours each, so
  hours = 120 ÷ output, whole numbers), each opportunity cost, and absolute and comparative advantage named with the
  numbers; equal costs say "no comparative advantage". A legend names each slope.
- **Gains from trade.** The model's three scenarios. Each country's PPC on its own graph; "On their own" puts both at the
  middle of their PPC; "Specialize and trade" sends production to each corner and draws the trade line with the terms as
  its slope; each consumption point is labeled with its gain over the PPC (a green bar up, or red down when the terms lie
  outside). The terms knob rides a ruler with the band between the two opportunity costs marked "both gain".

### What is on screen (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (9 to 13 words), Show me how, the cause line (3 or 4 pills). On the
picture: PPC: 2 + 5 buttons, the island (2 buildings, a bench, 10 workers with numbers, the output piles on wide
screens), the graph with the point, the step and its pill. Advantage: 2 buttons, the graph with 4 knobs and the legend,
the card (table, the rule, 3 or 4 result lines). Trade: 3 + 2 buttons, 2 graphs, the shipments, the ruler and its knob.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, The PPC (opens here) | The cue "Drag the point along the curve" | The point (drag, or keys: left/right a worker, down/up idle); Bowed/Straight; 4 events; Start over | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Who has the advantage | The cue "Drag an end of a PPC" | Four end knobs; Output / Hours | Tabs |
| Explore, Gains from trade | The cue "Pick Specialize and trade" | The scenario; Alone / Trade; the terms knob | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Problem type" (five kinds) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

## Pool sizes (`scripts/test/apmacro-tool-macro2-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Points and shifts on a PPC | 1,480 | 1,000 | 144 | 120 |
| Opportunity cost from a PPC table | 504 | 400 | 96 | 80 |
| Comparative advantage from output | 898 | 700 | 1,300 | 1,000 |
| Comparative advantage from inputs | 917 | 700 | 1,358 | 1,000 |
| Terms of trade that help both | 1,499 | 1,000 | 1,341 | 1,000 |
Was 75, 40, 603, 608 and 1,442 problems. Added: 7 goods pairs, 7 events (factories, skills, war, emigration, idle
factories, a strike, moving workers), absolute advantage steps (output and hours, with "neither" when equal), the gains
step (what the exporter gets at the terms, and whether its consumption is outside its PPC). The shape steps' key was
the only longest option 100% (points) and 52% (table): now dealt in several wordings, under 40%.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| View switch PPC, Trade | Three tabs (advantage from tables is its own screen) |
| Robots slider in the panel | The point on the curve |
| Tap the graph to put the economy anywhere | A press inside leaves workers idle; outside says out of reach |
| Events (technology, workers, disaster, recession, full employment) | Robot technology (a pivot), more workers, a disaster, a recession; Start over brings full employment back |
| Old curve kept faded | Kept, faint solid, PPC₁ |
| Scenario, specialize, terms slider | Tab 3, the terms on a ruler with the band |
| Drill | Test yourself, ids kept (`ppc-trade:<context>:<step>`), deeper; new steps `abs`, `get`, `beyond` |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. The bowed PPC is built from ten workers (a polyline whose segments are each worker's cost), not a smooth circle.
2. "Better technology" became better robot technology (a pivot), so the numbers stay whole.
3. Input tables use 120 hours per country, so the hours are whole numbers and both tables describe one country.
4. Absolute advantage and gains-from-trade steps added to the drills.

## Build notes
- `macroeconomics/assets/tools/ppc-trade.js`: `explore()` (three tabs, `window.__ptx`, `crew()`, `frameG()`), `quiz()`
  unchanged.
- `macroeconomics/assets/tools/math/ppc-trade.js`: `deal()`, more pairs and events, `absStep()`, the gains steps.
- Validator `scripts/lib/apmacro-tool-checks/ppc-trade.mjs`: the new events, absolute advantage, gains recomputed.
- Sweep `scripts/tools-v2/macro-ppc-trade-sweep.mjs` (23 states; after them a real drag of the point two workers and of
  the terms into the band).

## Checks run for the group (2026-12-23, 2 core container, other agents running)
- `node --test` on the apmacro tool tests (with the new `apmacro-tool-macro2-depth.test.mjs`), `tools-no-repeat` and
  `apmacro-build`: 80 pass, 0 fail.
- `check-apmacro-content --check`: 0 failing. `build-apmacro --check` clean; `build-apmicro --check` clean (Micro
  untouched).
- Sweeps at 390 and 1440, light and dark: Reserves lab 72 states, 1,004 checks; Forex lab 88 states, 1,200 checks; PPC
  and trade 108 states, 1,524 checks; 0 failures each.
- `check-site`: clean (one British spelling in the Forex lab's takeaway fixed first). `check-weight --check`: all 665
  budgets within range. `check-legibility` on the three pages (desktop and phone): nothing flagged. `check-tool-use` with a
  local, uncommitted copy of its list (the three pages, frame v2): tool-open, tool-touch, tool-mode, tool-use each, nothing
  under automation; the committed script is not edited.
- Perf (CPU ×4, a drag of each main knob): 1440 median 16.7 ms, p95 16.8 (Reserves), 50.0 (Forex), 33.4 (PPC); 390 p95
  16.8, 16.8, 33.4. Each picture is three layers (scene, words, graph) rebuilt only when their markup changes; a drag on a
  graph moves the curve with the finger.

## Review fixes (2026-12-23)
Review `docs/tools-v2-reviews/macro2-review-2026-12-23.md` (BLOCK). Fixed:
- M3: the terms-of-trade options are dealt so the key's rank varies: the key sits a quarter, half or three quarters of
  the way across the band, and the three wrong terms are k at or below the lower cost and 3 − k at or above the higher
  (each side's edge and two beyond it), k from 0 to 3. Over 1,500 seeds each rank is about 25%; depth test: no rank over
  40%, every wrong term outside the band or on its edge.
- S5: the gains step is asked at the keyed terms (beyond the PPC, 60%), at the exporter's own cost (on it, 20%) or at
  terms below it (inside, 20%).
- S4: count and mass nouns ("fewer shirts", "less cheese", "one potato", "how much cheese is given up", "cheese falls").
- S12: the PPC tab opens with its resting cause line. S13: the phone's terms ruler is inset so the knob and its tag stay
  whole at either end, and the exporter's consumption label moves clear of "makes" (new sweep state at 0.15). S14: the
  island caption sits inside the island. S15: "Brio 1 wheat = 1 cloth". S16: a drill point on or outside the curve keeps
  away from 45 degrees, where the "PPC" label is.

## Not done, and what I am not happy with
- The island's workers are simple figures; they glide between places but do not walk.
- The trade tab's shipments are words, not ships.
- No real phone, screen reader or student test.
