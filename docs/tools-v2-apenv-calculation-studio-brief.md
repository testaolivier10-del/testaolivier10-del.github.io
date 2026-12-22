# Tools v2: AP® Environmental Science Calculation studio (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-apenv-lean3`, with Energy chain and Air pollution);
waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-calculation-studio.md`. Free, unchanged.
Decisions are also in `docs/tools-v2-owner-log.md`; contested points in `docs/apenv-needs-author.md` (lean group 3).

## The one idea
Set up a calculation by cancelling units step by step until only the unit you want is left (the exam's setup
point). One screen, four situations that teach the same idea (not tabs).

## Research (rule 10)
Lean process: the plan's research stands (AP Chem Units and sig figs v2: cards fly onto a chain, cancelled units
strike through; dmccreary dimensional analysis: tiles from a tray; Physics Classroom factor label: factors left to
right as written on paper). Taken: the card mechanism, the left to right order. Improved: real situations drawn beside
the chain, which show the quantity reached so far. Decision: the chain is not lifted into the kit as `K.setup` (no
shared kit change; the Chem tool and the kit2 weight budget stay untouched). Logged.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore (opens here; `?scene=plant`, `car`, `home`, `bulbs`) | Purpose line, Show me how; four scene buttons on the picture; the situation drawn (a coal plant with its meter, coal train and stack; a car with its miles sign, gas cans and exhaust; a house with its water meter and a tank; a classroom ceiling of bulbs and a kWh meter); a clipboard (beside the picture, under it on a phone) with the question and goal unit, the chain (start × cards = what it has reached) and the deck of factor cards; Undo, Start over and the cause line under the picture | a deck card: flies onto the chain, the units it cancels strike through in its pair's color; a placed card: turns over; its ×: off the chain; Undo, Start over; the quiet start knob under the meter (the picture and chain follow); a scene button: that situation, chain cleared; only the goal unit left: the takeaway | |
| Test yourself | the drill, 18 calculation types (unchanged ids), setup typed with brackets and units, then the answer and its unit in two boxes | as before | "Explore" (top bar) |
| "?" | Show me how; dimensional analysis, the exam setup for the situation written out with brackets and units, without a calculator, every factor card with its source | | close or Esc |

## The design (Explore)
- The chain logic is the model's (`chainState`, `keyOrder`, unchanged): units cancel in pairs as on paper, a card the
  wrong way up cancels nothing and lands tilted with its unit still bold (no red, no cross; Explore grades nothing), a
  true but useless card (the decoy) is said in the cause line, "true, but not needed".
- The picture shows every quantity the chain has passed through, from the chain's own running values (tons of coal on
  the train, tons of CO₂ as the stack's cloud, gallons a year as cans, kg of CO₂ a year from the tailpipe, liters a
  year in the tank, the bulbs lit once watts appear, the kWh meter). The sweep checks each pill against the chain.
- Numbers as a student would say them: commas, scale words from a million (53.9 billion BTU), units after a space.
- The coal plant now follows the real chain (EIA): kWh × 10,777 BTU/kWh (heat rate) × 1 ton coal / 19,000,000 BTU ×
  2.0 tons CO₂ / ton coal; the decoy is 3,412 BTU/kWh (true for the electricity, wrong for the coal burned), the same
  idea as the Energy chain tool. 5,000,000 kWh gives 5,672 tons, within 2% of EIA's 2.31 lb per kWh.

## Pool sizes (`scripts/test/apenv-tool-depth.test.mjs`, 1,200 seeds a context)
Every one of the 18 kinds has a floor on distinct problems and distinct final answers (the table is the test's);
the lowest: emissions 100 and 100, half-life 351 and 226 (amount steps 10 g and 2 mg/kg, were 40 and 8), biomag 254
and 251 (a starting level times one of nine factors), TFR 2,125 and 212 (three schedule shapes and a little spread per
age group, were 28), doubling 3,065 problems with 91 distinct doubling time and year pairs (the growth rates the rule
of 70 drills use). Context ids, step keys and record ids (`calculation-studio:<context>:<step>`) unchanged.

## Moved out of Explore (nothing dropped)
- Scenario chips: the four scene buttons on the picture. The "Start" slider behind More options: the quiet knob on
  the meter. The typed setup and "the result three ways" (Details): the "?" sheet (the setup with brackets and units,
  scale words and powers of ten); the drills still type setups.

## Decisions made for the owner
1. The coal plant chain by heat rate, coal energy and CO₂ per ton (EIA), replacing 0.9 kg CO₂ per kWh (the coal plant
   drill context keeps its stated 0.9, a given in the problem).
2. No `K.setup` in the kit: the chain stays in this tool.
3. Deeper half-life, biomagnification and TFR pools.

## Weak spots
- On a phone the clipboard sits under the picture; a four card chain wraps to two rows.
- The scenes are simpler than the other two tools' (the clipboard is the main object).

## Checks (builder, 2026-12-22)
See the shared paragraph in `docs/tools-v2-apenv-air-pollution-brief.md`.
