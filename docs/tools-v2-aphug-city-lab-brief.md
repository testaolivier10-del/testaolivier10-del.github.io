# Tools v2: AP® Human Geography City lab (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/city-lab.html` (Premium, as before). Standard:
`docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/aphug-city-lab.md`. Branch `claude/tools-v2-hug3` (with Borders lab), cut from
`claude/tools-v2-all`. Waiting for the independent review.

## The one idea, four screens
**Where things go in a city comes from distance, travel and who can pay; cities change, with gains and costs.** The
owner's bar (newer than the plan): urban growth and density gradients, bid rent, urban models applied to a drawn city,
gentrification, sprawl and smart growth, informal settlements, census tracts read from a map, real cities named
carefully. The plan's tabs (von Thünen bid rent, central places, rank-size) did not meet it: von Thünen, central places
and rank-size stay as Test yourself drills (Model studio draws von Thünen and central places in Explore). Four tabs:
Bid rent, Census tracts, Sprawl or smart growth, Neighborhood change.

## Research (rule 10)
From the plan, not reopened (lean process): the swilliams APHUG von Thünen visual (seen in the plan's research: drag
land uses onto rings), UCL CASA's von Thünen simulation (transport cost as the setting) and Wikipedia's bid-rent
figure (lines and rings on one distance axis), all seen only as text here. Took: transport cost as the main setting and
the lines on one distance axis with the land use drawn above them. Improved: the setting is time (streetcar city to
today), so cheaper travel, the flattening bid lines, the city's spread and the density gradient are one motion; the
city is drawn as a skyline along one road on the same axis, so a tower stands where its line wins.

## The design (Explore)
- **Bid rent**: an invented city seen from the side along one road out of its center (towers, apartment blocks, houses,
  then farms with barns), over its bid-rent lines and its density gradient, all on one 0 to 30 km axis. Main control:
  the year knob (1920 to 2020) on a time bar under the graphs. Drag it: every line's slope falls with the era's travel
  cost (streetcars and walking, then cars and highways, then some new rail), the bands widen, the edge moves out
  (10 km, 20 km, 25 km), the density curve flattens (24,000 to 13,000 at the center). The thin line is farmland's rent:
  the city ends where no city use outbids farming. Each use is named on the skyline and on its line. Cause line: "1970:
  Cars and highways → edge 20 km → center 15,000 per km²". Takeaway from 2010.
- **Census tracts**: an invented city of 33 tracts (a center and four rings of eight, edges that wobble like surveyed
  tracts), a lake and a river. Four variable cards: Median income (a wedge), Year built (rings), Share renting (rings),
  College degree (three centers). A tap shades the tracts with the legend beside them; a tap on a tract names its value.
  "Lay a model on it": Rings, Wedge or Centers draws the model's outline and how much of the differences between tracts
  it explains (computed from the values, so a wrong model visibly fits poorly). Cause line: "Median income → high in one
  wedge → fits the sector model".
- **Sprawl or smart growth**: the edge of an invented city from above, to scale (5 km bar): the old city, a rail line,
  farmland, and 100,000 new people as a district around a new station. Main control: the plan knob from Sprawl (1,000
  people per km²: houses on cul-de-sacs) to Smart growth (10,000: blocks). The district's area is people ÷ density
  (100 km² to 10 km²), and the 800 m walking ring shows the share of homes near the station (2% to 20%). Cause line:
  "100,000 people: 2,500 people per km² → 40 km² built → 5% of homes near the station". Takeaway from 6,000.
- **Neighborhood change**: two scene cards and a year knob. Gentrification (invented, 2000 to 2025): a street of eight
  row houses and a corner shop; homes are repaired one by one, the shop becomes a café, the rent meter rises, and each
  long-time household (brown, round head) is replaced by newcomers (blue, square mark) when the rent passes what it can
  pay. Informal settlement (invented, 1985 to 2025): a hillside beside a city fills with self-built homes, then upgrading
  in place brings water taps (2008), paths (2010), power (2012) and titles (2015), and homes turn to brick. Both name a
  gain and a cost, with no verdict.

### What is on screen (counted at 1440 and 390)
Outside the picture: 4 tabs, the purpose line, Show me how, the cause line (a lead and 3 pills), the takeaway when
earned. On the picture: Bid rent the skyline with 3 to 4 use names, the edge, 2 graphs with axis titles and line names,
the time bar; Census tracts 4 cards, 3 model chips, the legend, 2 to 4 pills; Sprawl 4 pills, the scale bar, the plan
bar; Neighborhood change 2 cards, 2 to 3 pills, the meter or the hillside, the time bar.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Bid rent (opens here) | The cue "Drag the years" by the knob | Year knob (drag, arrows, Home, End); "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Census tracts | The cue "Tap a variable" | A card: that variable; a tract: its value; Rings / Wedge / Centers: lay or lift a model | Tabs |
| Sprawl | The cue "Drag toward smart growth" | Plan knob (drag, arrows) | Tabs |
| Neighborhood change | The cue "Drag the years" | A scene card: that scene, years run; year knob | Tabs |
| "?" | How to use each tab; bid rent and density; census tracts and the three models; sprawl and smart growth with dated real examples; gentrification and informal settlements with dated real examples | Show me how | Close or Esc |
| Test yourself | "What to practice" (nine kinds) | The steps, then the finished card's links | "Explore" |

`?ch=growth|tracts|sprawl|change` opens a tab; `?seed=` and `#quiz` as before.

## Explore against Test yourself
Explore is free play. Test yourself keeps every old context and record id (`city-lab:<context>:<step>`: farm, city,
places; steps place, change, bidU, bidV, wins, model, zones (concentric only), limit, people, open, order, expected,
pattern, why) and adds contexts density (density-land-use), data (urban-data), growth (urban-sustainability) and change
(urban-change-challenges). No step keeps a fixed option order.

| Kind | What a problem is | Steps |
| --- | --- | --- |
| rings | a plain with four fresh ring radii and a farm at a distance; six changes | place (model item), the farm's ring read from the map, the change's effect |
| bidrent | two uses with fresh numbers (seven uses, farm or city) and a distance | each bid, who gets the land |
| models | one of seven models from its signature clue and 1 or 2 more | the model, where a zone sits (four per model), the limit; concentric adds the zones item |
| density | a city's gradient in two years (flattening, return to the center, a crater) | what changed, a reading from the table, the cause |
| tracts | a fresh tract city: five variables, the patterns each can take, A on a tract of a chosen class | A's class, the pattern (which model), what a tract map cannot show (four keys) |
| growth | 40,000 to 200,000 people at two densities; 12 policies | land for sprawl, land saved, a smart growth or sprawl policy |
| change | 40 invented scenes (ten a process, each process in its own years) or 4 dated real cases | the process, then the gain or the cost the case itself names (against the case's other one, a plain fact from the case and a detail of another case) |
| central | a good with jittered range and threshold, a density | people within range, can it open, largest or smallest order (one good of the asked order offered) |
| ranksize | a country's four cities, rank-size or primate | the expected size, the pattern, why |

Keys are recomputed by the validator (`scripts/lib/aphug-tool-checks/city-lab.mjs`): the farm's ring from the drawn
radii, bids from the printed numbers, the model from its signature clue, the density change from the rows, the tract
class from its value and the pattern from how much of the spread rings or sectors explain (computed there), land from
people ÷ density, the policy from lists written there, the process from its template.

## Pool sizes (`scripts/test/aphug-tool-hug3.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems (floor) | Distinct answer sets (floor) | Every key comes up |
| --- | --- | --- | --- |
| rings | 1,200 (900) | 24 (20) | four rings |
| bidrent | 2,388 (1,000) | 2,244 (1,000) | |
| models | 1,186 (900) | 28 (24) | seven models |
| density | 1,187 (900) | 974 (500) | three changes |
| tracts | 1,200 (900) | 654 (600) | three patterns |
| growth | 1,188 (900) | 841 (500) | |
| change | 1,167 (1,000) | 88 (80) | four processes |
| central | 1,132 (900) | 685 (400) | |
| ranksize | 432 (300) | 32 (25) | both patterns |
Honest note: change problems count the year and the names; its genuinely different scenes are 40 templates and 4 real
cases. Key length: the key is the only longest at most 34% and the only shortest at most 28% of the time in every step.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Bid rent and rings scene, "Cost of transport" slider | Bid rent tab: the years set the travel cost; von Thünen's rings are Test yourself (rings, bidrent) and Model studio |
| "Price of milk and vegetables" slider | dropped from Explore; the dairy change is a Test yourself change (refrigerated trucks) |
| City models side by side | Test yourself (models, with zones and limits) and Model studio; Census tracts lays three of them on data |
| Central places (range and threshold controls) | Test yourself (central) and Model studio |
| Rank-size and primate city | Test yourself (ranksize) |
| Drills rings, bidrent, models, central, ranksize | kept and deepened; new density, tracts, growth and change kinds |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. The owner's urban bar replaces the plan's tabs; von Thünen, central places and rank-size move to Test yourself.
2. Bid rent's setting is time (three eras of travel), and the city is a skyline along one road on the graphs' axis.
3. Census tracts: invented city and data; "fits" is the share of the differences the model explains.
4. Sprawl: one fixed number of new people (100,000), area to scale, the walk share as homes within 800 m spread evenly.
5. Neighborhood change: two invented scenes (gentrification, an informal settlement upgraded in place); real places only
   as dated examples in "?" and four dated Test yourself cases; urban renewal and suburbanization in Test yourself.
6. The old concentric zone model item stays in Test yourself; the page opts into the kit; header line rewritten.

## Build notes
- `human-geography/assets/tools/city-lab.js`: `explore()` (four tabs, `window.__clx`), `quiz()`, `figure()` (rings with
  radii, bid lines, density with a table, the tract map with A, the range circle, rank bars, two plans to one scale).
  CSS `.clx-*`.
- `human-geography/assets/tools/math/city-lab.js`: `city(t)` and `ERAS`, `tractCity`, `classes` (breaks at data values,
  so no class is empty), `growthPlan`, the generators.
- Validator `scripts/lib/aphug-tool-checks/city-lab.mjs`; tests `aphug-tool-city-lab.test.mjs`, `aphug-tool-hug3.test.mjs`;
  sweep `scripts/tools-v2/hug-city-lab-sweep.mjs`.

## Checks run (2026-12-23)
- The aphug tool tests, content check, `build-aphug --check`, `check-weight`, `check-legibility` and `check-tool-use`
  as in the Borders lab brief.
- Sweep at 390 and 1440, light and dark: 66 states each, 1,204 checks, 0 failures (five years, four variables, three
  models laid on, six densities, nine change years; real drags of all three knobs, taps on every card and chip).

## Not done, and what I am not happy with
- Only 390 and 1440 swept; the other widths are for the integration round.
- The density model is a simple negative exponential (Clark's form); a crater appears only in Test yourself.
- Real cases from memory (`hug-lean3-v2`). No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/hug3-review-2026-12-23.md` (BLOCK, five must fixes). City lab's share:
- **M1 Census tracts, a wrong model "fits well"**: the fit is now the model's (`ApHugMath.cityLab.fit`), from fixed
  zones that never move to suit the data: the center and four rings, the center and eight sectors, or distance bands
  from three fixed centers (`NUCLEI`, the same centers the degree data gathers round). Explore's maps come from the
  model too (`exploreTracts`: fixed seeds, the fixed centers, a little more noise than practice, 0.2), so no fit reads
  100%. The twelve pairs (rings, wedge, centers): income 0, 94, 7; year built 88, 14, 27; renting 90, 12, 11; degree
  14, 44, 97. Only the matching model says "fits well"; the degree wedge "fits in part". A test checks the table and the
  same rule over 300 seeds, and that the page asks the model.
- **M2 Census tracts at 390**: the whole map sits inside the stage with a margin, and the legend is in two columns
  under it, above the cards. The sweep now checks that no legend swatch or line, button or knob covers a tract
  (sampled points inside each) and that no tract runs off the stage; labels on the map never take a tap (`.clx-top`).
- **M5 Central places**: "smallest" offers the bakery, the clothing store, the car dealership (now "A dealership
  selling new cars") and heart surgery; "largest" offers the bakery, the gas station, the clothing store and heart
  surgery, so one good of the asked order is offered; the slips name a service or a good correctly. A test checks it.
- **Depth (owner's rule, so blocking)**: change has 40 scenes, ten a process, each with its own gain, cost and plain
  fact; the second step asks for the gain or the cost the case names, so it needs the case (88 answer sets against 4).
  Each process has its own years: gentrification 1985 to 2019, urban renewal 1950 to 1972, informal settlements 1965
  to 2015, suburbanization 1946 to 1995.
- **Real cases**: urban renewal says cities used the Housing Act of 1949 to clear neighborhoods and, from 1956, the
  Federal-Aid Highway Act paid for highways through many of them; Dharavi, Levittown and the Mission District now name
  a gain and a cost each, dated, with no verdict.
- **Should fixes**: city model limits reworded so none names or echoes its model (a test checks each limit against its
  model's description words and region names); the tract "hides" key varies over four (households inside a tract,
  change since the census before, people the census missed, why values differ) and offers at most one of each near
  pair; the informal settlement's path stays on the hillside; the gentrification figures are green (long-time) and
  violet (newcomers), not skin tones (the density graph keeps its own colour); the kind count above says nine.
- Checks after the fixes: as in the Borders lab brief; sweep at 390 and 1440, light and dark, 66 states, 1,204 checks,
  0 failures.
- Open: the recheck the review asks for (must fixes 1 and 5, and the new scenes).

### Recheck fixes (2026-12-23)
- The change step's detail from another case is drawn only from scenes of other processes that share no content word
  (over three letters, not a stop word, plural and -ed endings cut) with the case (`contentWords`); the pool is never
  under three scenes. The validator checks the rule and the four pairs the recheck found.
- Two plain facts that read as costs are now dates ("The change began in {y}", "The settlement began in {y}").
- A legend class whose ends match shows one value ("12%", not "12% to 12%").
- Tests added for the content-word rule, the facts and the legends; checks and sweeps as in the Borders lab brief.

