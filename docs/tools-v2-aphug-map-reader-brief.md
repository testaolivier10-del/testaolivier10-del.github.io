# Tools v2: AP® Human Geography Map reader (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/map-reader.html` (Free). Standard: `docs/tools-v2-standard.md`;
builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/aphug-map-reader.md`.
Branch `claude/tools-v2-hug2` (with Model studio), cut from `claude/tools-v2-all`. Waiting for the independent review.

## The one idea, three screens
**Every map answers some questions and hides others.** The owner's bar: reading thematic maps (choropleth, dot
density, proportional symbol, isoline, cartogram), projections and their distortions (area, shape, distance,
direction), and data at the right scale, with the map drawn and the question needing the map.
1. Map types: the same data look different on each kind of map, and each kind hides something (CED 1.1, 1.2).
2. Projections: every flat map stretches the round Earth somewhere; each projection chooses what to keep (1.1).
3. Class breaks: where you cut a choropleth's classes changes the story; totals do not belong on a choropleth.
Data at the right scale is practiced in Test yourself (three maps of one measure at three scales), since Scale lab
already teaches the scales of analysis in Explore.

## Research (rule 10)
From the plan, not reopened (lean process): Penn State GEOG 160 3.2 (one data set as choropleth, proportional symbol,
dot density, isarithmic), the ArcGIS StoryMaps choropleth story and the UCGIS Body of Knowledge entry on thematic map
types (classification changes the look), The True Size Of (drag a country on Mercator; seen in the plan's research).
Took: one data set, many renderings; the class breaks as a thing you drag; Greenland against Africa. Projection
formulas: Mercator, Gall-Peters (cylindrical equal area at 45 degrees), Robinson's published table, the polar
azimuthal equidistant, and the inverse of Equal Earth (Šavrič, Patterson and Jenny, 2018) to turn the course's base
map back into longitude and latitude.

## The design
**Map types.** Country A (invented) drawn large with one invented data set (people, land, people per km²); six map
cards beside it (a column on a wide screen, two rows of three on a phone), each a small drawing of that kind. A tap
changes the map: shades fill (choropleth), dots appear (1 dot = 20,000 people), circles grow from each province (area
in proportion to people), lines draw across (travel time to the capital, clipped to the land), squares grow out of each
province and slide into a cartogram. Each kind is its own layer, so a change is a fade of whole layers. The legend is
drawn under the map; one line at the top says what this kind hides ("Hides: differences inside a province"); value
pills sit on the choropleth and symbol maps. Cause line: "Choropleth → people per km² → hides differences inside".

**Projections.** The world (Natural Earth outlines) on four projections. A tap on a projection card glides every
outline point to its new place (drawn on a canvas while it moves; the svg takes over when it lands). Orange circles of
equal ground size (1,000 km across) show what each projection stretches; Greenland (red) and Africa (blue) are shaded;
the shortest route from London to Los Angeles is drawn. Four badges say what the projection keeps: Mercator "Area:
Grows toward poles, Shape: True, Distance: Wrong, Direction: True"; Robinson "A little off" for all four; Gall-Peters
"Area: True, Shape: Stretched…"; the polar map "True from pole". Cause line, measured from the drawn outlines:
"Mercator → Greenland drawn as big as Africa → true: 14× → the shortest route bends".

**Class breaks.** Country A's choropleth with its legend drawn as a bar: four class bands, one tick per province at its
value, three break knobs (drag, arrows; they cannot cross). Provinces change shade as a break passes their tick.
Quiet beside it: Even widths, Equal counts, and Totals (the map then shades the number of people; the line "Totals: big
provinces look high" and the takeaway "A choropleth of totals makes big provinces look high. Shade a rate, and put
totals on a dot or symbol map"). Cause line: "Breaks 20 · 40 · 60 → 3, 2, 2, 1 per shade → top: Eastern Plains".

### What is on screen in Explore (counted at 1440 and 390)
Outside the picture: three tabs, the purpose line (8 to 9 words), Show me how, the cause line (3 or 4 pills). On the
picture: Map types: the map, 6 cards, the legend (2 to 5 items), the Hides line, up to 8 value pills. Projections: the
world, 4 cards, 4 badges, 4 names. Class breaks: the map, 8 value pills, the bar with its title, 3 knobs, 3 switches.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Map types (opens here) | The cue "Tap a map type" | A card: that kind; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Projections | The cue "Tap a projection" | A card: that projection | Tabs |
| Explore, Class breaks | The cue "Drag a break" | A knob: that break; Even widths, Equal counts: set the breaks; Totals: the data | Tabs |
| "?" | Read: the six kinds, the four projections and the circles, class breaks, what moved, how the maps are made | Show me how | Close or Esc |
| Test yourself | "What to practice" (eight kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

## Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: every old kind, context and record id kept (`map-reader:<context>:<step>`; kind, legend, pattern,
  breaks, limits, isoline). New kinds: **Projections and what they distort** (`projection-world`: name the projection
  from its circles, what it keeps, which shaded country looks larger on this map, which is larger on the ground; the
  true sizes from the equal-area base, the drawn ones from the projection, pairs at least 25% apart both ways) and
  **Data at the right scale** (`scale-three-maps`: three maps of one invented measure by country, province and
  neighborhood in shuffled order; which map answers the question, read it, could the larger unit have answered).
  Option lengths rebalanced in seven old steps.

## Pool sizes (`scripts/test/aphug-tool-hug2.test.mjs`, 800 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Name the map type | 790 | 110 | 6 (the kinds; category) | 6 |
| Read the legend | 1,600 | 250 | 860 | 40 |
| Name the pattern and the place | 1,218 | 200 | 215 | 30 |
| Spot a misleading map | 797 | 250 | 238 | 30 |
| What the map cannot show | 799 | 100 | 52 | 8 |
| Read an isoline map | 800 | 250 | 30 | 20 |
| Projections | 556 | 150 | 156 | 16 |
| Data at the right scale | 800 | 600 | 186 | 40 |
Every projection and every scale is keyed. Key length (sentence options, 400 problems a kind): the key is the only
longest or the only shortest at most 40% of the time in every step (was 100% in pattern, slip, why, fix, area, fast and
the gap step).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Map type select | Tab 1: six drawn cards on the picture |
| Base select (Country A, the world, four regions) | Test yourself (every drill draws the world and the regions) |
| Legend, Pattern, Limit chips and their notes | Test yourself (legend, pattern, limits drills); the Hides line on the picture |
| Tap a place for its value | Value pills on the choropleth, symbol and breaks maps |
| Breaks: Even, Uneven, Totals | Tab 3: drag the breaks; Even widths, Equal counts, Totals |
| "Why" text and the data table | The cause line, the pills, "?" |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Three tabs; data at the right scale in Test yourself.
2. Base picker, read chips and tap-to-read leave Explore (moved as above).
3. Two new Test yourself kinds; option lengths balanced.
4. `scripts/check-tool-use.mjs` samples Borders lab (with Premium answered yes) as its old-frame tool.
5. The page opts into the kit (`"kit2": true`); `hug-tools.js` unchanged.

## Build notes
- `human-geography/assets/tools/map-reader.js`: `explore()` (main svg, one svg layer per kind, a canvas for gliding
  outlines, the words on top), `quiz()`, `figure()` draws `svg` and `maps` figures; `window.__mrx` for the checks.
  Explore draws a lighter copy of the outlines (a point kept at least 1.1 degrees from the last; Africa to Greenland
  measures 13.85 on Gall-Peters with it, 13.90 with every point).
- `human-geography/assets/tools/math/map-reader.js`: the projections (`PROJS`, `project`, `eeInverse`, `worldLL`,
  `drawnArea`, `tissot`, `greatCircle`, `bend`, `worldSvg`), `GEN.projection`, `GEN.scale`; metro lines and stations
  are no longer valued units.
- Validator `scripts/lib/aphug-tool-checks/map-reader.mjs` (both new kinds recomputed); tests
  `aphug-tool-map-reader.test.mjs`, `aphug-tool-hug2.test.mjs`. Sweep `scripts/tools-v2/hug-map-reader-sweep.mjs`.

## Checks run (2026-12-23, 2 core container, load average about 4.5 from other agents)
- Tests, content check, `build-aphug --check`, check-site, check-weight, check-legibility, check-tool-use: as in the
  Model studio brief (shared run).
- Sweep at 390 and 1440, light and dark: 44 states, 908 checks, 0 failures at each width (every kind, every projection,
  five break states with totals; real taps on every card and a real drag of a break).
- Perf (CPU x4, four projection glides and four kind changes): 390 median 16.7 ms, p95 33.3 ms; 1440 median 16.7, p95
  50.0 (66.6 on one earlier run under load; the glide alone measured p95 33.4).
- Reduced motion: every change lands at once with a short cross fade.

## Not done, and what I am not happy with
- The 1440 perf sits at the limit on this shared machine; the glide is the heaviest part.
- The cartogram's squares slide from each province's center; there is no true shape morph (it would show impossible
  in between maps).
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/hug2-review-2026-12-23.md`. Fixed:
- **M4** Travel time to the capital: Explore now draws closed lines around the capital star (1 to 5 h, 0 at the star,
  rising outward; closer together toward the west and north where roads are poorer: `travelRings`, `roadSpeed` in
  `math/map-reader.js`), clipped to the land, with the star and "Capital" in the legend; each label sits on land, apart
  from the others; the card's drawing is rings around a star. The Test yourself isoline drill's straight lines no
  longer show travel time: that variable is now yearly rainfall (mm), with frost days and July temperature.
- Old steps that leaked the key: the isoline drill puts A and B in any two bands whose spacing differs at least 1.8
  times (A's band at every position) and mirrors the lines half the time (the tight lines in the west or the east);
  the "fast" options name only places ("Near A", "Near B", …), never the rule; the legend-gap step is no longer fixed,
  so "None" is shuffled; the pattern slip keys one of four wordings.
- Projections drill: 60% of Mercator problems are a pair Mercator flips (test: at least half); Saudi Arabia and Somalia
  left out of the pairs (their outlines measure about 10% and 24% under their true areas).
- Map types, Projections and Class breaks: the takeaway shows under the cause line instead of replacing it.
- "Where the United States is" (the limits drill names countries with "the" where English needs it; the solution
  no longer lowercases place names); "one tick per province"; no neighbors' border stub; the sea fades out away from
  the coast instead of ending in a straight-edged block; the breaks cue sits above the bar and the knobs carry no
  "Drag" chip, so no value is covered at 390.
- Projection glide: no array per point in the canvas frame, no per-country border stroke while moving, no
  `willReadFrequently` canvas. Measured at 1440 (CPU x4, load about 1.9): median 16.7 ms, p95 33.3 ms, the same as the
  previous code on this run (the review's 100 ms p95 was at load 4).
- Tests: `scripts/test/aphug-tool-hug2-review.test.mjs` (M4: closed, nested lines around the star, closer in the west,
  the drill never shows travel time; no key at a fixed position; slip wordings; Mercator flips).
