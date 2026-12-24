# Tools v2: AP® Environmental Science Energy chain (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-apenv-lean3`, with Air pollution and Calculation
studio); waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-energy-chain.md`. Premium, unchanged.
Decisions are also in `docs/tools-v2-owner-log.md`; contested points in `docs/apenv-needs-author.md` (lean group 3).

## The one idea
Energy is lost as heat at every conversion step, so the source and the number of steps decide how much reaches your
outlet. Two tabs, one idea each: Energy flow (follow 100 units from the resource to a lamp) and CO₂ by source (the
same electricity puts out very different CO₂; natural gas is lower, not zero).

## Research (rule 10)
Lean process: the plan's research stands (PhET Energy Forms and Changes: energy chunks that move and shed heat at each
step; LLNL Sankey charts: widths to scale, rejected energy named; EIA heat rates). Taken: energy as one object that
physically shrinks as it moves, with heat drawn to the same measure. Improved over a Sankey: the chain runs through
drawn machines, not a chart (rule 12).

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Energy flow (opens here; `?ch=flow&src=coal`) | Tabs, purpose line, Show me how; a board of six sources on the picture's top (two rows of three on a phone); the chain as drawn machines on the ground (the resource, the plant's machines in a frame, the pylon, the house with its outlet and lamp; on a phone the plant on top, then right to left the lines, outlet, lamp); the gold packet with its number; heat (vermillion, or the wind that passes a rotor, blue) rising off each passed step with its number; names under each step and "n% kept" once passed | the knob on the track under the chain (drag, or arrow keys a step at a time): the packet moves and shrinks as it passes each step; a source on the board: its chain, packet back at the start; the lamp: incandescent (5% light) or LED (33%); reaching the lamp and letting go: the takeaway | |
| Explore, CO₂ by source (`?ch=co2`) | The house and its meter track (100 to 2,000 kWh a month); six plants on the ground, each with its pile of 25 kg CO₂ bags (the last part full) and a "n kg" pill | the meter knob: piles grow or shrink bag by bag; letting go: the takeaway (gas about 60% of coal, the clean ones 1% to 6%) | |
| Test yourself | the drill, 5 kinds (unchanged ids), each with its figure | as before | "Explore" (top bar) |
| "?" | Show me how; each step's loss and why (the old tap a step text), the lamp, the six sources table (plant efficiency, to the outlet, CO₂ at the plant, life cycle CO₂, capacity factor, can follow demand), CO₂ by source, sources | | close or Esc |

## The design (Explore)
- The packet's area is the energy it carries (radius R0 × √(units ÷ 100)); each heat blob uses the same measure, so
  what is drawn passed on plus what is drawn lost is always 100 (the sweep asserts it at every state). Crossing a
  step eases the packet over about 0.3 s; the number in the packet, the heat numbers and the cause line all read the
  eased value of that frame. Reduced motion: a cross fade and the result at once.
- The wind rotor's loss is wind that passes the blades ("passes by", blue), not heat (Betz).
- One number format everywhere (whole units from 10 up, one decimal below), so the packet, the heat labels and the
  cause line never round the same quantity two ways.
- CO₂ by source: life cycle CO₂ (IPCC AR5 medians) for the electricity made to deliver the meter's kWh (÷ 0.95 for
  the lines, said in "?"); one bag is 25 kg; bags drop in and fade out one at a time; wind, nuclear, hydro and solar
  always show at least a part bag and a number, never zero.

## Pool sizes (`scripts/test/apenv-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct final answers | Floor |
| --- | --- | --- | --- | --- |
| Efficiency of a chain | 753 | 600 | 176 totals | 150 |
| Fuel needed, kWh to BTU | 1,019 | 800 | 817 BTU | 600 |
| Heat rate to efficiency | 405 | 350 | 197 efficiencies | 150 |
| Carbon dioxide from kWh | 407 | 350 | 406 tons | 350 |
| Watts, hours and cost | 1,053 | 800 | 695 costs | 500 |
Was: 13 heat rate problems, 12 CO₂ problems, 60 fuel problems. Now: heat rates in 25 BTU steps over the U.S. range of
each fuel, a higher or lower heat rate asked either way; four users (home, apartment, school, store; family month or
year, school, factory) over ranges of kWh; seven devices with several wattages, 7, 30 or 365 days and prices $0.10 to
$0.25. The chain's "where" step asks the most or the least lost, worked out from the problem's own efficiencies (the
least only with one clear answer, at least 0.3 units of every 100 ahead of the next). Context ids, step keys and record
ids (`energy-chain:<context>:<step>`) unchanged; the validator rechecks every key.

## Moved out of Explore (nothing dropped)
- The power source select: the board of six on the picture. The "Compare" view's three measures: CO₂ per kWh is tab 2;
  efficiency is what tab 1 shows; capacity factor and following demand are the "?" table and the drills.
- Tap a step for what it loses: the names and "% kept" on the picture, the loss and why in "?".
- "Electricity used at home" (100 to 2,000 kWh) with fuel burned and CO₂: tab 2's meter (the fuel line moved to "?" and
  the fuel drill).
- Appliances: the lamp (incandescent or LED) at the end of the chain; the device wattages are in the Watts drill.

## Decisions made for the owner
1. The lamp at the end of the chain: incandescent 5% light (DOE: about 90% or more leaves as heat), LED 33% (same
   light from 9 W instead of 60 W).
2. Tab 2 shows life cycle CO₂ for every source (not at the plant), so the clean sources are never zero; the plant
   numbers stay in "?" and the CO₂ drill.
3. Bags of 25 kg; the meter's kWh is what the home uses, and the CO₂ is for the kWh made (÷ 0.95).
4. Deeper drills (above); "where" asks the most or the least lost.

## Weak spots
- On a phone the source board takes two rows of the picture; the chain is two rows (plant, then lines to lamp).
- The heat blobs of small losses (the generator's 0.7) are tiny by design (same measure); their numbers carry them.

## Checks (builder, 2026-12-22)
See the shared paragraph in `docs/tools-v2-apenv-air-pollution-brief.md`.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/apenv-lean3-review-2026-12-22.md`. Tests: `scripts/test/apenv-tool-lean3-review.test.mjs`.
- M1: coal and gas have one CO₂ figure each, the U.S. fleet's at the plant (EIA: 2.31 lb = 1,048 g and 0.96 lb =
  435 g per kWh), in the CO₂ tab, the "?" table and text, the takeaways and the drills. The CO₂ tab stacks coal and gas
  at the plant and the others over their life cycle (IPCC AR5), and says so in the cause line, the table column
  ("CO₂ in the bags per kWh", each value marked "at the plant" or "life cycle"), the "?" text and How it works. The
  AR5 coal and gas medians (820, 490) are gone (`life: null`; `E.co2Bag(id)` gives the figure and its basis). The
  takeaway reads "Natural gas puts out about 42% of coal's CO₂ at the plant: less than half", computed from the bags;
  the drill's whys now say "less than half" (42%), matching its "more than half" key. A test checks that no coal or
  gas figure takes two values across both tools' models, data, drills (400 seeds) and pages. Open for the author: a
  cited U.S. fleet life cycle value (needs-author).
- M2: the wind takeaway ends "the rest passes the blades or leaves as heat"; the intro says the same.
- Should fix 12: "the gas and steam turbines lose" (verb follows a plural step name); the fuel drill's solution gives
  the fuel energy to 6 figures both times. Should fix 13: the CO₂ drill says "Ignore the power lines here".
- Should fix 14: on a phone the CO₂ tab's tick labels sit below the meter knob. Should fix 16: the board's small
  plants were faint because the tile's `rect` rule also emptied the plant's own rects (now `> rect`), and they get
  stronger fills.
- Sweeps 390 and 1440, light and dark: 44 states, 676 checks, 0 failures each.
