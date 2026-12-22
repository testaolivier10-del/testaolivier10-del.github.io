# Independent review: AP® Environmental Science lean group 3 (Energy chain, Air pollution, Calculation studio)

Date: 2026-12-22. Branch `claude/tools-v2-apenv-lean3`, head b9cef0bd2. Reviewer: independent (did not build).
Inputs: the three briefs, `docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/apenv-authoring-guide.md`, the "lean group 3" section of
`docs/apenv-needs-author.md`, the lean group 1 and 2 reviews. Local only (no web): sourced figures were checked against
each other and against the cited values the docs quote, not against the live sources.

## Verdict: BLOCK

Six must fixes. Three are content or numbers students read: the coal CO₂ values in Energy chain contradict each other,
the wind takeaway says the lost wind "leaves as heat", and the inversion drill's question wording gives the answer
away. Three are in Calculation studio: the biomagnification "Show the answer" setup prints float noise, a turned-over
card shows a garbled unit, and the quiet start knob is broken. The rest holds up. Every numeric key in all three tools
recomputes independently (7,500 Energy chain and 15,600 Calculation studio problems, 0 wrong). Explore numbers agree
with the picture on every state checked, apart from must fix M2 and should fixes 10 and 14. Navigation works, and the
pictures teach.

## Must fix

| # | Tool, where | Exact case | Shown | Right | Touches |
|---|---|---|---|---|---|
| M1 | Energy chain: "?" table, tab 2, CO₂ drill | Coal row of "The six sources" table; tab 2 at any kWh; drill `co2` | Same table row: "CO₂ at the plant per kWh 2.31 lb" (1,048 g) and "Life cycle CO₂-eq per kWh 820 g". Life cycle includes the plant, so it cannot be smaller. Tab 2 takeaway: "Natural gas puts out about 60% of coal's CO₂" (490/820). The drill keys gas as "Fall by more than half" (0.96/2.31 = 42%). 1,000 kWh at home: tab 2 shows 863 kg of coal bags, the drill gives 2,310 lb (1,048 kg) | One coherent coal figure. Use a U.S.-fleet coal life cycle value of at least the stack's 1,048 g (harmonized coal medians near 1,000 g are for newer plants; author to pick and cite, see needs-author). Or say plainly beside the 820 that the AR5 median is for newer plants worldwide, below today's U.S. fleet stack figure, and give the 60% against the at-plant 42%. Re-word the takeaway to match | numbers, content |
| M2 | Energy chain: Explore, Energy flow, takeaway | Wind, knob to the lamp, let go (`{src:'wind', v:6, take:true}`) | "Wind: 39 of 100 units reach your outlet and 1.9 become light. Each step keeps only part; the rest leaves as heat." The picture at the same moment: "55 passes by" in blue at the rotor (the brief: "not heat (Betz)") | For wind: "the rest passes the blades or leaves as heat" (or a wind-specific line) | content |
| M3 | Air pollution: Test yourself, Thermal inversion, step `layer` | `genInv` (math/air-pollution.js 196 to 206). With no inversion (25% of problems) the step is "Read the table: is there a thermal inversion over the city?" and is keyed "No" every time. With an inversion it asks "between which heights", so it never asks whether there is one. Also, the keyed range is the only option that carries a reason: "From 400 m to 600 m: the air gets warmer with height there". The others read "From 0 m to 400 m" | The wording, or the option's length and reason clause, gives the key without reading the table | One wording for both cases ("Read the table: where, if anywhere, is the inversion layer?"), with "No inversion: the air cools with height all the way up" always among the options. Bare ranges in the options; the reason goes in the why | content |
| M4 | Calculation studio: Test yourself, Biomagnification, "Show the answer" on the setup | 2,400 of 2,400 problems (both contexts, seeds 1 to 1,200). Seen in the browser: "0.004000000001 ppm * 10^3" | The setup box fills with "0.000100000001 ppm * 10^4", "0.000150000001 ppm * 10^3" and so on, while the problem says 0.0001 ppm. Cause: `M.round(x, 12)` adds 1e-12 before rounding, and `raw()` prints 12 significant figures | "0.0001 ppm * 10^4". Round c0 to about 9 decimals, or print it with `nf`. Grading is fine: `appears()` matches within 1e-9 | numbers |
| M5 | Calculation studio: Explore, a card the wrong way up | Power plant, the heat rate card placed unturned (`placed:[{id:'hr', flipped:true}]`) | Chain result and cause line: "464 kWkWhh/BTU". `unitText` joins kW·h·kW·h and replaces only the first "kW·h" | "464 kWh·kWh/BTU" (or kWh²/BTU), like the car's readable "mi·mi/yr·gal". This is the case that teaches the wrong-way card | numbers |
| M6 | Calculation studio: Explore, the quiet start knob | Any scene. Real pointer drag across the whole track, and the arrow keys, at 1440 and 390 | It opens at input value 1 of 18 while the start reads 5,000,000. Dragging reaches only two values: Power plant 1,000,000 and 1,500,000; Commute 4,000 and 5,000. The first touch jumps the chain from 5,000,000 to 1,500,000. ArrowRight does nothing. At 390 the Commute knob sits at x = 413, off screen, and its tag "12,000 mi/yr" is cut ("12…", "24…" in the sweep shots). The kit keeps its own max of 1 from the `K.drag` options; `knobRange` only changes `input.max` | The knob covers the scene's whole range, by drag and keys, and opens where the start is. Its knob and tag stay on screen at 390 in every scene. The sweep should add a real drag of this knob (its perf action uses `set()`, so it never touches it) | code |

## Should fix

1. Calculation studio drill `coal-plant` (emissions) states "It releases 0.9 kg of CO₂ per kWh". The studio's own
   Explore chain gives 1.03 kg/kWh (5,672 tons per 5,000,000 kWh, from the EIA heat rate), and Energy chain gives
   2.31 lb = 1.05 kg. It is a given, and 0.9 is possible for an efficient plant, but a student who goes from Explore
   to the drill sees two values 13% apart. Use 1.0 kg (as the help text's example `5000 kWh * 0.9 kg CO2/kWh` should
   too), or write "This plant releases…".
2. Inversion drill realism: with no inversion the ground is 4 to 24 °C on "a still winter night" or "a cold, calm
   morning" (Salt Lake City 20.0 °C on a still winter night, seed 7). With an inversion, Mexico City goes down to −8.6 °C
   (seed 3). Set temperatures per city and season.
3. Smog drill step `secondary` ("Which of these is a PRIMARY/SECONDARY pollutant?"): each option carries its own
   answer ("it comes straight out of…", "it forms in the air…"). Reduce step `kind` does the same. Move the reasons to
   the whys.
4. Acid rain drill step `animal`: over 3,000 seeds the key is Frogs 46%, Perch 32%, Trout 12%, Salamanders 10%. It is
   never one of the five animals with limits of 5.5 or 6.0, because lake pH stays at or below about 5.4. Add lakes at
   5.6 to 5.9, or also ask "which disappears first".
5. Calculation studio drill 10% rule figure (pre-existing): every level's value is drawn before the answer
   (grasses 25,000, grasshoppers 2,500, meadowlarks 250, snakes "?"), so the answer is one ÷ 10 from what is shown.
   Hide the levels between the given and the asked one until the step is answered.
6. Calculation studio drill `scale`: "Which is 980 kWh per person in scientific notation (3 figures)?" keys
   "9.8 × 10²", which is 2 figures (9.80 × 10²). The solution writes "5 × 10⁹ / 5.1 × 10⁶" without brackets, against
   the authoring guide's bracket rule (that line evaluates to 9.8 × 10¹¹). Pre-existing.
7. Calculation studio drill `plant-input`: "Overall efficiency, then How many MWh of fuel energy…" has a capital H in
   mid-sentence.
8. Calculation studio drill Biomagnification, `mercury-chain`: the keyed why "The toxin is fat-soluble and not
   excreted" is not true of methylmercury, which binds to protein in muscle (lean 2 review should fix 6, same point).
   Say "persistent: it stays in tissue and is not excreted".
9. Calculation studio layout. At 390, Power plant: the "2,836 tons of coal" pill sits under the "5,000,000 kWh" knob
   tag, and the CO₂ cloud covers the Lights scene button. At 1440: the selected "Power plant" button reads
   "Power plan" (clipped by its hand icon), and the meter's pole runs through the coal cars. The "Electric meter" box
   shows no reading, and the knob is a bare ring with no label (new users find it only through Show me how). See also
   M6.
10. Air pollution, Smog day at 8 p.m. and 5 a.m.: the pill reads "NO 0 ppb" while one NO dot is drawn. At 8 p.m. the
    cause line says "NO uses it up" next to "NO 0 ppb". The chemistry is right (fresh NO is used up as fast as it is
    emitted), but say so, or show "under 1 ppb".
11. Air pollution: the "Inversion on" label is orange text drawn over the buildings and hard to read at 1440 light
    (sweep shot `s-inv-830`).
12. Wording: Energy chain `where` whys say "the gas and steam turbines loses". The fuel drill solution rounds the same
    quantity two ways ("15,670 kWh", then "15,666.7 kWh"). Acid rain drill: "Mayfly need". Reduce whys: "VOCs, which
    comes from", and "Right: a catalytic converter, which turns CO into CO₂ targets it" (missing comma). The CO₂
    drill why says "about half as much" where the key says "more than half" (42%). Percent change drill: hyphen minus
    in "-65.0%".
13. Energy chain CO₂ drill: "A family uses 1,975 kWh of its electricity … per kWh it generates" ignores the 5% line
    loss that tab 2 divides by. This is harmless as a given, but one clause ("ignore the power lines") would match the
    fuel drill.
14. Energy chain tab 2 at 390, 2,000 kWh: the knob covers the "2,000" tick label (as in lean 2 should fix 2).
15. Smog drill depth: NO always peaks at 8:30 a.m. and NO₂ at 9:12 to 9:42, so "which peaks first" and the NO curve
    never move. Vary the rush hour (7:00 to 8:30) by city or day.
16. Energy chain board at 1440: the unselected Coal and Natural gas tiles show their icons faint and cropped
    (first visit shot).

## Contested points (needs-author, lean group 3): judgment

| Point | Judgment |
|---|---|
| Lamp: incandescent 5% light, LED 33% (same light from 9 W instead of 60 W) | Acceptable. The two numbers are consistent with each other (60/9 × 5% = 33%) and inside the real range; "?" says so |
| CO₂ by source: IPCC AR5 life cycle medians | Not acceptable as shown for coal: 820 g sits beside the plant's 2.31 lb (1,048 g) in the same row (M1). Gas, nuclear, wind, hydro and solar values are the AR5 medians and are fine |
| Stage splits within each plant | Acceptable: coal 31.9%, gas 44.1%, nuclear 32.7% against EIA 31.7%, 44.0% and 32.7% (3,412 ÷ heat rate) |
| One-box smog model, "cut exhaust 30%" keyed "ozone falls" | Acceptable: the drill cuts both NOx and VOCs, so the key holds in NOx-limited and VOC-limited cities. The timing matches the classic profile |
| EPA animal limits (snails and clams 6.0; bass, crayfish, mayflies 5.5; trout and salamanders 5.0; perch 4.5; frogs 4.0) | Acceptable: these match EPA's chart. In Explore the animals match the lake pH at every state checked ("5 of 9 gone" at 5.0, "7 of 9" at 4.9); the lake's response to the rock is illustrative and labelled so in "?" |
| Particulate matter not asked primary or secondary; lead's fix is unleaded gasoline | Acceptable |
| Calculation studio coal chain: 10,777 BTU/kWh, 19 million BTU per ton, 2.0 tons CO₂ per ton | Acceptable: these give 1.13 lb coal and 2.27 lb CO₂ per kWh against EIA's 1.14 and 2.31. The values in the drill differ (should fix 1) |

## 1. Science accuracy

At least 15 problems per kind were read in full: text, options, keys, whys, solution and units. On top of that, I
recomputed every key in a whole pool with my own formulas (not the tool's recipes).

- Energy chain, 7,500 problems (1,500 seeds per context), 0 wrong:
  - Chain total is the product of the efficiencies × 100, and the energy delivered matches.
  - "Where" is recomputed from losses of every 100. When the least is asked, it is always 0.3 or more clear of the next.
  - Heat rate: 3,412 ÷ heat rate.
  - Fuel: kWh ÷ efficiency, then × 3,412.
  - CO₂: lb then tons.
  - Power: W × h × days ÷ 1,000, then × price.
  - No mistake value equals its key.
  - Heat rate ranges: coal 9,200 to 11,800, gas 6,400 to 8,800, nuclear 10,200 to 10,800 BTU/kWh, which are realistic.
  - Content in the whys is right (gas lower carbon, not zero; older plant less efficient).
  - Issues: M1, should fixes 12 and 13.
- Air pollution:
  - pH: 10^Δ is right on every problem in 3,000 seeds.
  - Animal: exactly one listed animal lives at the lake's pH, in all 561 animal items, and the pH never sits on a
    limit. Should fix 4.
  - Smog chemistry in the keys and whys is right:
    - NO with the rush.
    - NO₂ an hour later.
    - O₃ early afternoon, from NO₂ + light → NO + O, O + O₂ → O₃.
    - VOCs keep NO from titrating O₃.
    - Ozone falls after sunset by NO + O₃.
    - A cloudy day gives a lower peak.
    - The 30% cut gives a lower peak.
  - Inversion physics in the whys is right.
  - Granite against limestone buffering is right, and clean rain is 5.6 from CO₂.
  - Fix ↔ pollutant pairs are right, and no option set has a second defensible fix: catalytic converters are never set
    against NOx or VOCs, and scrubbers never against PM.
  - EPA power sector series (SO₂ 11.85 to 0.65 million tons, NOx 6.44 to 0.64) could not be checked without the web.
  - Issues: M3, should fixes 2, 3, 4, 10, 12 and 15.
- Calculation studio, all 18 kinds, 15,600 problems (400 seeds per context), 0 wrong keys. Every setup evaluates.
  Recomputed:
  - Percent change, percent of.
  - Rule of 70 and the year.
  - Natural increase (and with migration).
  - Compound and doubling projections (doublings = t ÷ (70/r)).
  - 0.1^n, GPP = NPP + R.
  - Half-lives.
  - Factor chains.
  - Per capita and density.
  - Chain efficiency and input = output ÷ efficiency.
  - Savings × period × price.
  - LD50 × mass.
  - c0 × f^n.
  - TFR = Σ × 5 ÷ 1,000.
  - Scale words.
  - Issues: M4, should fixes 1 and 5 to 8.
- Options: every choice key is at index 0 in the model, and the page shuffles them (`Q.shuffle`, no `fixed` step in
  these tools), so keys are not in one place on screen.

## 2. Explore: every number agrees with the picture at the same moment

The builder sweeps were rerun at 390 and 1440, light and dark: Energy chain 44 states and 676 checks, Air pollution
50 and 784, Calculation studio 38 and 574, 0 failures each. My own probes on top of that:

- Energy flow:
  - Coal to the lamp: heat 12 + 55 + 0.7 + 1.6 + 29 and light 1.5 add to 100.
  - Wind: 55 passes by + 1.8 + 2.2 + 2.1 + 37 + 1.9 = 100.
  - LED: 10 light of 30.3.
  - All six takeaways match the packet. M2 is the wind text.
- CO₂ by source, 100 to 2,000 kWh: bags = floor(mass ÷ 25) plus a part bag, and the pill = kWh ÷ 0.95 × g ÷ 1,000.
  The broken-looking piles in the sweep's `c-900` and `c-2000` shots are the 0.5 s CSS drop caught mid-fall
  (`busy()` does not count it). Settled piles are regular grids.
- Smog day, six states:
  - Dot counts are in the ppb ratio: 140 : 50 : 11 dots for 70 : 25 : 5 ppb at 1:45 p.m., and about 0.63 dots per ppb
    at 8:30 a.m. under the shallow mixing layer.
  - Pills, cause line and curve cursor agree.
  - Should fix 10 is the 0 ppb against one dot.
- Acid rain at 0, 0.5 and 1, granite and limestone: pills, ruler marks, animals and cause line agree.
- Calculation studio: the picture's pills match the chain's running values (2,836 tons of coal, 5,672 tons of CO₂,
  800 gal as 8 cans, 60 bulbs drawn as 4 × 14 + 4, 6,570 kWh/yr). The start knob does not work (M6).

## 3. New user test (390 and 1440)

Each tool opens with its purpose line, a cue on the main control and Show me how. Every tab can be reached and left.
"?" opens the reference sheet (Energy chain's has the six sources table and sources) and Esc closes it. Test yourself
shows the drill, every kind in "Kind of problem" renders (5, 5 and 18 kinds), and Explore returns. No console errors.

The wrong-way card in Calculation studio is understandable. It lands tilted with its unit still bold, and the cause
line says "that card did not cancel: tap it to turn it over". Show me how step 2 of 4 explains it, and the first
highlighted card is the heat rate card deliberately upside down. The garbled unit (M5) is the only thing that spoils
it. The quiet knob is explained only in Show me how step 3, and does not work (M6).

## 4. Depth

`node --test` on the three tool tests and `scripts/test/apenv-tool-depth.test.mjs`: 33 pass. The thin final answer
sets:

- Inversion, 13 layers: acceptable for a reading skill (1,147 distinct tables), once M3 is fixed. Base heights in
  50 m steps, or uneven row spacing, would widen it cheaply.
- pH, 22 factors: inherent to pH to one decimal over a 0.5 to 1.9 drop. Acceptable.
- Fix, 11 answers: inherent to six pollutants. Scenes, cities and both directions make 217 problems. Acceptable.
- The animal key spread (should fix 4) and the fixed NO timing (should fix 15) are thinner than the counts suggest.

## 5. Browser and performance

390 and 1440, light and dark, all screens viewed. Layout issues are in should fixes 9, 11, 14 and 16, and the
off-screen knob is in M6.

Calculation studio at 1440, CPU ×4, re-timed on a machine with load about 0.5:

| Run | Median | p95 |
| --- | --- | --- |
| Builder's `--perf` run 1 | 33.3 ms | 50.1 ms |
| Builder's `--perf` run 2 | 33.3 ms | 33.4 ms |
| Builder figure | | 66.7 ms |

This is under the 50.5 ms line, or at it.

A real pointer drag of the start knob ran at a p95 of 16.7 to 16.8 ms. That number says little, because the knob
reaches only one other value (M6), so re-time after M6 is fixed. Card taps and their fly animation stayed under 17 ms
at the 95th percentile.
