# Independent review: AP® Environmental Science lean group 1 (Cycles, Earth and climate, Population growth)

Branch `claude/tools-v2-apenv-lean1`, head 2301969ac. Lean process: content accuracy check, new user test, depth count,
browser at 390x844 and 1440x900, light and dark. Read only; no code changed.

## Verdict: BLOCK

Ten must fixes. Six change science content in the drills, one is a picture that shows the opposite of its words, two are
numbers on screen that disagree with each other or with the drills, and one is a depth count the test inflates.
Population growth's Explore and the El Niño tab came through clean.

## How it was checked

- Content: I generated over 1,000 problems per kind from the real model code (the `runtime()` sandbox the validators
  use) and checked them by hand: every process scene with every distractor it can be paired with (3,000 seeds per
  context), every human change direction question (all changes, reservoirs and years), all 174 noon sun cases, all 46
  launch sites, survivorship and r and K pools, and samples of budget, residence, seasons, rain shadow, El Niño,
  doubling, projection, logistic and overshoot problems.
- Explore: real taps and the test hooks (`__cyv`, `__ecv`, `__pgv`), at 390 and 1440, light and dark. I read the cards,
  pills and cause lines back from the DOM and recomputed them from the model.
- `node --test` on the three tool tests and `apenv-tool-depth.test.mjs`: 26 pass.
- Navigation: tabs, "?" opens and closes with Esc, Show me how starts the tour, Test yourself and back to Explore keeps
  the tab, a drill solved to its finished card (New problem, Full explanation, Review your steps, Read the lesson).
  Nothing was stuck and no button led to an empty panel.

## Must fix

M1. Seasons drill, wrong fact in the solution (content). `math/earth-climate.js:214` writes "Earth is farthest from
the sun in early " + the month asked. So the solution shows "Earth is farthest from the sun in early August" (or June),
and "closest to the sun in early December" (or November, February). The problem text above it correctly says "near
its farthest point (early July)" and "closest (early January)". The new months broke a line that used to be right
for July and January only. Fix: always write "early July" or "early January".

M2. Circulation cells, wrong keys for real places (content).
- "Sahara (about 30°N)" is keyed Ferrel cell, "Westerlies, from the southwest". `band(30)` falls on the Ferrel side,
  but the Sahara's surface wind is the northeast trades.
- `verticalAt` treats 20° to 40° as "sink", and the climate step then keys "Dry: sinking air ... clouds evaporate" for
  Tokyo (36°N, about 1,500 mm of rain a year), Kansas (38°N), Cuba (22°N) and Hawaii (21°N). All four are wet or
  semi-wet.
Fix: put the Sahara at about 23°N. Ask the sink and dry steps only of places that really are subtropical deserts
(Namib, Atacama, Kalahari, central Australia, Riyadh) and drop those steps for the others. The brief says sites sit
"clear of the cell edges", but the Sahara sits on one.

M3. Human change direction questions, "It stays about the same" with a false explanation (content). The why reads
"<change> barely touches <reservoir>: its flows in and out stay balanced" in these cases:
- Burning fossil fuels or clearing forests → ocean. The model sends 25% of emissions into the ocean, and the tool's
  own carbon question says so.
- Warming the climate → ice and snow. Melting is the change itself.
- Warming the climate → ocean. The tool's own question says melting land ice raises sea level.
- Warming the climate → atmosphere. Warmer air holds more water vapor.
- 20 years of pumping groundwater → groundwater. This contradicts the tool's own "lowers the water table".
These reservoirs gain or lose less than 0.5% only because they are huge. Their flows are not balanced. Fix: never offer
"about the same" for a reservoir the change feeds or drains directly. Otherwise word the answer as "changes by less
than 1% of its size" and give a true why ("it gains 0.3%: small next to 38,000 GtC").

M4. Releasing sewage drains land life in the model (content). Drill keys and the "?" line say that after 50 years of
releasing sewage, plants and animals shrink 66% and soil phosphate shrinks 56%. The 20 to 40 year questions say the
same. This happens because the sewage flow is a fixed outflow from `org`. It teaches that sewage strips phosphorus from
living things on land. Fix: feed the sewage flow from outside, as fertilizer is fed (a source, not a drain on `org`), or
drop `org` and `soil` from the sewage questions and the "?" line.

M5. Waterlogging → ammonium, the key flips with the years (content). The answer is "It grows (7%)" after 20 years and
"It shrinks (7 to 10%)" after 40 and 50. A student cannot reason their way to either. Fix: leave ammonium out of the
waterlogging direction questions.

M6. Name the process, two right answers (content).
- Lightning scenes ("A thunderstorm's lightning splits N₂...", "The heat of a lightning bolt...", "Rain after a
  lightning storm...") come with "Nitrogen fixation" as a wrong option. Lightning is atmospheric fixation, and the
  tool's own process text says "(atmospheric fixation)".
- Denitrification scenes (marsh mud, flooded field, wastewater plant tank, soggy wetland) come with "Denitrification
  in water" as a wrong option. Its agent is "bacteria in low-oxygen sediments", which fits marsh mud and a tank.
- "A puddle disappears on a hot afternoon" is keyed Evaporation (ocean → atmosphere) with "Evapotranspiration" as a
  wrong option. Its why says "not from ocean to atmosphere", but a puddle is not in the ocean.
Fix: in `genProcess`, keep `fix` out of the distractors for `light`, keep `wdenit` out of them for `denit`, and keep
`et` out of them for `evap`, and drop the puddle scene.

M7. Cycles water Explore: the picture shows the water table rising at the well (picture vs words). In
`cycles.js:576-579`, the curve's control point is `table + 18`, with `table = aq − 2 − year × 0.26`. At rest it already
dips 8 px with no pumping. As pumping runs, the dip shrinks and turns into a mound: at year 100 (1440 light) the water
table bulges up over the well. Meanwhile the cause line says "the water table near the wells drops" and "?" says "the
cone grows". Fix: flat at rest, and a dip that deepens with the years.

M8. Rain shadow Explore, two temperatures for the far side (numbers). The parcel's label on the far side is its
temperature at the mountain's foot, about 0.3 km up, but the cause line gives sea level. With a 3 km peak at 75%
humidity the label reads 32° while the cause line says "sinks, warms to 35 °C". With a 1 km peak at 40% humidity (no
cloud) the label reads 24° beside a 25 °C start, so a crossing without rain looks colder. Fix: end the parcel at sea
level, or label the foot temperature and use it in the cause line.

M9. Seasons "?" table, equinox numbers that contradict the drills (numbers). The table gives the September equinox as
"1°S", 49.0° and 11.9 h at 40°N, and the March equinox as "0.4°S", 49.6°, 12.0 h. The drills teach that the sun is
overhead at the equator with 12 hours of day everywhere. These numbers are Cooper's approximation on the tick days.
Fix: a better declination formula (Spencer), or table rows set at the equinox values (0°, 50.0°, 12.0 h). Check what
the Earth knob shows at those ticks too.

M10. Depth test counts the r and K pool by trait order (test and brief only). The key in
`apenv-tool-depth.test.mjs` joins `p.given.traits` in display order. It counts 916 problems; counted unordered there
are 114, from 18 species, against a stated floor of 300. The test's own header says never to count by order. Fix: sort
the traits in the key, set an honest floor (100), and correct the brief's table. 114 is still "dozens to hundreds", so
depth itself is acceptable once the claim is true.

## Should fix

S1. Seasons town picture: on June 21 at 40°N (1440) the ray from the house rises at 80.5°, while the 73.4° arc and the
"Noon sun 73° up" pill agree with each other. The ray starts at `hx + 30`, but the sun sits on an ellipse centred at
`hx` with x × 0.92. Start the ray at the arc's centre, or put the sun where the angle says.
S2. Process scenes that invite a defensible distractor:
- sedimentation scenes say "buried" with "Burial" offered;
- decomposition scenes are offered "Respiration", although the tool itself says decomposers release CO₂ by
  respiration.
Consider excluding these pairs.
S3. Fossil fuels: the drill says "about 1,000 GtC", while the card and "?" say 930. The card empties to 0 GtC at year
98, so label it "Fossil fuel reserves".
S4. Reservoir comparisons:
- "a factor of 105118 or more" (round it: "about 100,000 times");
- "1340 million km³" has no thousands comma;
- "Ice and snow holds", "Land plants holds" (agreement).
S5. During a carbon run the year label lags the amounts by about a year: "Year 51" shows atm 1,091 GtC, but the model
gives 1,088 at year 51; 1,091 is year 51.9.
S6. At 390x844 the Cycles time bar and cause line sit below the fold during a run (cause line bottom at 998 px; the page
is 1,014 px tall). The builder's screen fit check reports a pass here.
S7. Earth and climate shows "Drag the date and watch the noon sun climb and fall." on every tab: in the top bar at 1440
and at the foot of "?" at 390. It names the Seasons control on the Winds, Rain shadow and El Niño tabs.
S8. Winds:
- the right half of the stage is empty at 1440, and the bottom 170 px at 390 (rule 12, no empty bands);
- the polar easterly arrows are white on white ice and barely show.
S9. Rain shadow: the cloud is drawn at about 1.3 to 1.6 km, well above its own "cloud base 0.6 km" line.
S10. 390, Seasons at 75°N: the "Town at 75°N" pill is clipped at the right edge.
S11. Survivorship life tables for great apes. "A field team followed 1,000 newborn mountain gorillas" shows 995 alive at
10% of the life span, but wild infant losses are about 20 to 30%. Caption the tables "(invented data for practice)",
as El Niño and the logistic items do, or keep apes out of the table version.
S12. Noon sun at 89° (Nairobi, Singapore): the drill keys "Less: the beam is spread" for a factor of 1.0002. Widen
"directly overhead" to within about 3°.
S13. Thin pools:
- circulation cells (46) are one fixed problem per place, with the same two to four questions;
- process naming (30 to 38) is a fixed set.
More scenes and question variants (which way a cell's surface air moves, which latitude is wet or dry) would add real
depth.
S14. Seasons solution in winter: "In January the Southern Hemisphere leans toward the sun, so Cairo, Egypt has winter."
Say the Northern Hemisphere leans away.
S15. Test yourself figure at 390 (carbon budget): the "One year, in GtC" box covers the Atmosphere card.
S16. Survivorship purpose line "When in life each species loses its young": Type I loses its old. Try "When in life
each species dies".
S17. At 390 the tabs read "Nitro.", "Phos." and "Survival" (rule 15 wants full names). Shorter full words, or two rows.
S18. Growth with the crowding delay, year 9: the cause line says "Slowing: the meadow fills" while the curve up to year
9 is drawn in the Exponential color.
S19. Rain shadow drill (unchanged, existing before this branch): the Himalayas are given as a "2 km high range", and the
air sinks "to sea level on the north side". The Tibetan Plateau is about 4.5 km up.
S20. No limit, year 5: 448 deer with "1 deer drawn = 200,000", so the meadow is empty. Arguably that is the J-curve's
point; a short "too few to draw" note on the count pill would help.

## Contested points the builder logged (`docs/apenv-needs-author.md`, 2026-12-19)

| Point | Wrong for students? |
|---|---|
| Context id `kaibab` | No. The text is a generic plateau, labelled a model with invented numbers. |
| Great apes as Type I; robins, sparrows and chickadees as Type II | No for the type, which is the textbook and exam answer. The life table numbers are the problem: see S11. |
| r and K mice with a one year crowding delay | No. It is said in "?". |
| Water residence about 9 days and about 3,200 years | No. Both match the model (12,700 ÷ 486,000 km³ a year; 1,335 million ÷ 413,000). |
| N₂O "about 270 times" CO₂ | No. AR6 gives 273; older texts say about 300. Either is fine. |
| Fixed moist rate of 6 °C/km | No. It is said in "?". |
| El Niño Explore, trade winds set the anomaly | No. It is said in "?". |

## What is right

- Carbon, water and phosphorus numbers check out:
  - carbon stocks and flows (870, 450, 1,700, 38,000 GtC; 120, 60, 80 GtC a year) and 2.12 GtC per ppm;
  - the carbon run at year 100 (1,289 GtC, 608 ppm, ocean 38,233, plants 590, soil 1,840, every one recomputed);
  - the budget note (4.95 GtC → 2.3 ppm);
  - Trenberth water stocks and a balanced water budget;
  - residence times.
- Seasons numbers match the model and reality: 152.0 and 147.2 million km, 73.4°, 14.8 h, polar night at 75°N in
  December. Noon sun setups evaluate to their answers for all 174 place and date pairs. Day lengths are right to
  within refraction.
- Population growth Explore is consistent. Drawn deer × the scale matches the count within one drawn deer in every
  state I tried. The pill, curve and cause line agree. St. Matthew Island figures are correct (29, about 6,000, 42).
  The r and K flood plays as briefed: mice swing to about 128% and elephants reach 39 of 40 in 40 years.
- El Niño: thresholds, effects, the section drawing and the Neutral to El Niño changes are all right.
- r and K species traits and survivorship species are accurate. Dall sheep, hydras and gray squirrels are good
  classic choices.
- Navigation passes the new user test: every tab, "?" (Esc closes), Show me how (three step tour), Test yourself and
  back to the same tab, the finished card with named links. Dark mode reads well.

## Which must fixes touch content or numbers

M1, M2, M3, M4, M5 and M6 change science content in the drills (and M4 also changes the "?" text). M8 and M9 are numbers
shown in Explore and "?". M7 is the picture (water table). M10 is the depth test and the brief only. Under the lean
process, a recheck after the fix pass covers M1 to M9.
