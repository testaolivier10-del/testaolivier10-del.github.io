# Tools v2: AP® Environmental Science Cycles (brief and build notes)

Status: built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`, with Earth and climate and Population
growth); waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-cycles.md`. Standard:
`docs/tools-v2-standard.md`. Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.
Free, unchanged.

## The one idea
**An atom is never used up: it moves between reservoirs by named processes, and people speed some flows.** Four tabs,
one cycle each (CED 1.4 to 1.7): Carbon, Nitrogen, Phosphorus, Water.

## Research (rule 10)
Lean process: the plan's research stands (dmccreary carbon cycle and biogeochemical cycles sims: boxes, flux arrows and
sliders in a panel; Lawrence Hall of Science: students move tokens between reservoirs; CLEAN carbon cycle Excel model:
years run after a change; all as text in the plan). Taken: the atom as a token that travels (Lawrence Hall), flux
numbers (dmccreary), the time bar after a human change (CLEAN). Improved: the reservoirs are drawn as the places
themselves on one landscape cut open, and only the processes that can move the atom on are labelled at a time.

## Why "follow the atom" (a change from the plan)
The plan had every process as a tappable arrow (up to 6 per tab). On a phone six labelled arrows and six reservoir cards
crowd one picture, and tapping one arrow at a time does not show that an atom keeps going. Here the atom sits in a
reservoir; the two or three processes that leave it are the only labelled arrows (bold, element color); tap one and the
atom travels along it, and the next reservoir's choices appear. Every other process of the cycle stays a quiet line, so
the whole network shows. All of the model's processes are reachable (12 carbon, 10 nitrogen, 8 phosphorus, 10 water).
Where nothing natural moves it on quickly (fossil fuels without burning; ice without warming), the cause line says so
and "Start a new atom" is there.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore (opens on Carbon; `?ch=nitrogen` etc.) | Tabs (Carbon, Nitrogen, Phosphorus, Water); purpose line, Show me how; the landscape (sky, forest and field, soil, rock, ocean and its floor; the cycle's own features: coal seam and limestone; root nodules and lightning; phosphate rock; snowy mountain, lake, river and aquifer); a card per reservoir with its name and amount; the atom (C, N, P or H₂O) beside the card it is in; its choices as labelled pills on bold arrows; the human actor drawn with its sign (Burn fossil fuels, Add fertilizer, Mine phosphate, Pump groundwater); the cause line; "Start a new atom" after the first move | a choice pill: the atom travels along it (1.1 s; reduced motion: a cross fade) and the next choices appear; the actor: the change on, the 100 years run on the time bar (Year n, Watch it happen); its flow appears as a vermillion arrow with moving dots and every card's amount follows the model; the actor again: the change off; Start a new atom: the atom back to its start (air, air, phosphate rock, ocean); a tab: that cycle as it was left | |
| Test yourself | The drill, unchanged in kind: "Kind of problem" (Name the process, Nitrogen in order, Reservoirs, Human changes, Carbon budget, Residence time), steps, the landscape figure, finished card | as before | "Explore" (top bar) to the tab as left |
| "?" | Show me how; the balance note; every process of the cycle (from → to, who, flow); every reservoir; the carbon budget (GtC and ppm) or the nitrogen order or the phosphorus note or residence times; the other human changes with their effect after 50 years in the model | Show me how closes "?" and starts the tour | close or Esc |

## The design (Explore)
- Reservoir cards placed per cycle (separate positions for a tall phone picture), never overlapping (a push apart pass
  checked in the sweep). Amounts: carbon in GtC (and ppm on the atmosphere), water in km³, nitrogen and phosphorus
  relative (100 = before; during a change the card adds its change, "+80%").
- Arrows: a quadratic curve between cards, bowing to the right of travel, so a two way pair separates; width from the
  log of the flow. Choice pills sit on their curve where they clear every card, sign, the atom and each other (along
  the curve, then nudged off it).
- Human change: `ApEnvMath.cycles.simulate` for 100 years, interpolated. Drawn change: haze in the carbon sky with the
  air's carbon, the coal seam thinning, algae on the water (nitrogen, phosphorus), the water table's cone near the well
  growing with the years of pumping (local; the card gives the global groundwater change, about −2% in 100 years).
- Cause line: the last process → into what → the flow or who ("Photosynthesis → into land plants → 120 GtC a year");
  during a change: the change → its flow → the result at the drawn year; the takeaway at the end of a run.

## Pool sizes (Test yourself depth, `scripts/test/apenv-tool-depth.test.mjs`, distinct in 1,200 seeds, per cycle)
| Kind | Carbon | Nitrogen | Phosphorus | Water | How (tools v2 additions) |
|---|---|---|---|---|---|
| Name the process | 45 | 42 | 36 | 45 | scenes: 4 to 6 situations per process ("A deer breathes out CO₂...") beside the old "moves from A to B"; no option that is also right (review M6) |
| Reservoirs | 756 | 30 | 30 | 392 | which holds more (from the model's amounts), sink or source with numbers (carbon), 12 more fact questions |
| Human changes | 188 | 162 | 82 | 118 | which way a reservoir goes after 20 to 50 years of a change: only the pairs in the hand-checked table `DIR`, keyed from the model's run (review M3 to M5) |
| Residence time | 102 | | | 210 | ranges written out; ocean water and soil carbon added |
| Carbon budget | 732 | | | | unchanged |
| Nitrogen in order | | 72 | | | the "who" step asks about any of the four, a new "form" step (the form after a process) |
Floors in the test: process 40 (phosphorus 33), reservoir 100 (carbon, water) and 30 (nitrogen, phosphorus), human 40,
residence 60 / 100, budget 200, nitrogen 40. Old contexts and step keys are unchanged; the nitrogen problem gains a
`form` step (record id `cycles:nitrogen-order:form`); the validator (`scripts/lib/apenv-tool-checks/cycles.mjs`)
rechecks every new key.

## Moved out of Explore (nothing dropped)
- Tapping any process anywhere: now the processes from where the atom is; all are in "?" (table) and reachable.
- Human changes other than one per tab (Clear forests, Plant forests, Plant legumes, Waterlog the soil, Clear land,
  Release sewage, Pave land, Warm the climate): "?" lists each with its 50 year effect; the human change drills.
- The years slider in More options: the time bar (0 to 100) once the change is on.
- "Undo every change": tapping the actor again.

## Decisions made for the owner
1. Follow the atom (choices from the current reservoir) in place of six tappable arrows per tab.
2. One human actor per tab (power plant, fertilizer, phosphate mine, well); the rest in "?" and Test yourself.
3. The water table cone near the well is drawn local and grows with the years; the card states the global change.
4. Nitrogen and phosphorus amounts relative (100 = before), as the model.
5. New scenes, comparisons, direction questions and a nitrogen "form" step for depth.

## Weak spots
- On a 360 phone the quiet network lines cross a lot (water and nitrogen); the bold choices stay readable.
- The fossil fuel card empties in about 98 years of burning at 9.5 GtC a year (the model's stock is reserves).
- Process naming pools are at the low end of "dozens" (36 to 45): processes are a fixed set; the scenes vary them.
- Before year 12, warming's extra rain on land briefly lowers the model ocean, although melting adds to it; the direction
  questions ask 20 to 50 years only, where the model and the table agree (tested from year 15 to 60).

## Checks (builder, 2026-12-19)
- Sweep `scripts/tools-v2/apenv-cycles-sweep.mjs` (runner `apenv-lean-sweep-lib.mjs`), all ten widths, light and dark, one
  width per process: 60 states and 962 checks per width, 0 failures at every width (clipping, 4 px label gaps, text at
  least 11 px, taps act on what is drawn, the picture against the words, cause line at most two rows and one height on
  phones, screen fit at 390x844, 1024x768 and 1280x800, first visit cue, Test yourself shows the drill).
- Perf (CPU x4, the tool's drag through its range): p95 at or under 50 ms at 390 and 1440.
- Reduced motion: every run ends at once with a cross fade. `node --test scripts/test/apenv-*.test.mjs` 190 pass
  (new `apenv-tool-depth.test.mjs`), `check-apenv-content`, `build-apenv --check`, `check-site`, `check-weight`
  pass; `check-tool-use` with a local copy of its list reports frame v2.

## Review fixes (2026-12-20)
Independent review `docs/tools-v2-reviews/apenv-lean1-review-2026-12-20.md` (BLOCK, 10 must, 20 should). Cycles' part:
- M3 to M5, human change directions. `DIR` in `math/cycles.js` is a hand-checked table of the real direction of each
  reservoir under each change, with a true why. `dirQ` asks only those pairs and keys from the model's run; options are
  "It grows", "It shrinks", "It does not change" ("about the same" is gone). A change under 1% of a reservoir's size
  is still keyed grows or shrinks, with "by only 0.3%: ... small next to its 38,000 GtC". Left out: waterlogging and
  ammonium (turns with the years), forest clearing or planting and soil, ocean under pumping, paving or planting, warming
  and the air (the model's 0.25% is far below real vapor gains), soil and lakes under warming. Sewage is now a `source`
  flow (phosphate from outside the landscape): it adds to the water and no longer drains land life and soil. The "?"
  list of other changes shows only table pairs. Validator and `apenv-tool-lean1-review.test.mjs` check every pair against
  a second hand table and the model at every year from 15 to 60.
- M6, two right answers. `CLOSE` pairs are never offered for each other, as names or as agents: lightning and fixation,
  the two denitrifications, decomposition and respiration, sedimentation and burial, evaporation and
  evapotranspiration, the two precipitations, runoff and river flow, infiltration and groundwater flow, weathering and
  runoff (agents), photosynthesis and respiration (agents); "Death and waste" and its agent "Organisms" never appear.
  The puddle scene is gone; two scenes reworded so no option's own word is in them (the test checks every scene against
  every option it can meet).
- M7, the water table: flat at rest, the cone deepens with the years (`waterTableDip`, a quadratic's control point at
  twice the dip below the table).
- S3: "about 930 GtC" everywhere; the card is "Fossil fuel reserves". S4: comparisons read "About 38,000 GtC is in the
  ocean...", "about 7,400 times as much", billions with commas. S5: amounts at whole years, as the year label.
- S6: at 390x844 the phone scene height counts the space above it (440 to 640 px), so the time bar and the cause line
  of a run end at 822 px on the first screen; the actor's sign moves beside the actor if a card comes down to it, and is
  drawn above the process lines.
- S2: decomposition is no longer offered "Respiration", sedimentation no longer "Burial". S15: on a phone the budget
  ledger sits in a band under the figure. S17: full tab names on a phone (numbers hidden under 480 px).
- Depth: 15 more scenes; process floors 40 (phosphorus 33).

Checks (2026-12-20): `node --test scripts/test/apenv-*.test.mjs` all pass (new `apenv-tool-lean1-review.test.mjs`),
`check-apenv-content`, `build-apenv --check`, `check-site`, `check-weight`, `check-legibility` on the three pages
(0 findings); sweep at 390 and 1440, light and dark: 60 states, 962 checks, 0 failures each.
