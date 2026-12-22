# Tools v2: AP® Environmental Science Earth and climate (brief and build notes)

Status: built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`, with Cycles and Population growth);
waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-earth-climate.md`. Standard:
`docs/tools-v2-standard.md`. Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`.
Premium (`data-premium="tools"`), unchanged.

## The one idea
**The sun's uneven heating drives Earth's climate.** Four tabs, one idea each: Seasons (tilt, not distance, CED 4.7),
Winds (where air rises and sinks, 4.5), Rain shadow (rising air cools and rains, sinking air warms and dries, 4.8),
El Niño (weaker trade winds let the warm water slosh east, 4.9).

## Research (rule 10)
Lean process: the plan's research stands (NAAP Seasons and Ecliptic simulator: drag Earth round its orbit, the beam
spreading; PALS MountainSim and dmccreary rain shadow: a parcel with its temperature; NOAA CPC ENSO cycle and NASA SVS:
the Pacific cross section with the thermocline; all as text in the plan). Taken: one drag moves every view (NAAP), the
parcel's temperature on it (PALS), winds, warm pool, thermocline and clouds in one section (NOAA).

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, Seasons (opens here; `?ch=sun`, old `#scene=sun`) | Tabs; purpose line, Show me how; space: the sun, the orbit (seen from above at an angle) with Mar 20, Jun 21, Sep 22, Dec 21, Earth lit on its sun side with its axis (north end an arrowhead) tilted the same way all year, the date and Earth's distance from the sun; your town at noon: sky, ground, a house, the sun on its arc at the noon height, the angle, the house's shadow, the beam spread on the ground, a 24 hour daylight bar; the town's quiet latitude knob; cause line; Play a year | the knob beside Earth (or Earth itself): the date; latitude knob: −80° to 80°; Play a year: the orbit in about 7 s (reduced motion: a step per press); takeaway at the end | |
| Explore, Winds (`?ch=winds`) | The globe with parallels at 0°, ±30°, ±60°, forest at the equator, deserts at 30°, ice caps; the air drawn thick on the right limb with the six cells (loops with arrows aloft and at the surface), clouds at 0° and ±60°, a sun at ±30°; the surface winds as arrows on the globe; the balloon; its reading | the balloon knob: latitude −88° to 88°; its cell, its surface wind (named) and its weather light up | |
| Explore, Rain shadow (`?ch=shadow`) | Ocean, a mountain (green and wet on the ocean side, brown on the far side), towns with trees and a cactus, the height scale; cloud base line and clouds with rain when the peak is above it; the air parcel (a bubble with its temperature); start, top and far side temperatures as they are reached; the quiet humidity knob on the sea | the peak knob: 0.5 to 5 km, the profile changes at once; on release the parcel climbs and comes down (3.6 s; reduced motion: the end); humidity knob: 30% to 95% | |
| Explore, El Niño (`?ch=enso`) | The equatorial Pacific in section: Australia and Indonesia at the left, Peru and the Andes at the right; warm surface water over the thermocline (deep west, shallow east), cold deep water; rain clouds over the warmest water with the high level return arrow; upwelling arrows, fish and a boat off Peru; the trade wind arrow with three named ticks (La Niña, Neutral, El Niño) and the Niño 3.4 reading | the trade wind knob (the arrow's tail): strong to very weak; the warm water, the thermocline, the clouds, the upwelling and the fish move together | |
| Test yourself | The drill, unchanged in kind: 5 kinds, steps, figures, finished card | as before | "Explore" (top bar) |
| "?" | Show me how and the tab's reference: Seasons (numbers now, formulas, distance, the four dates table), Winds (three cells, Coriolis, drawn thick), Rain shadow (now, the rates, the starting temperature), El Niño (the three states side by side, how NOAA calls it) | Show me how closes "?" and starts the tour | close or Esc |

## The design (Explore)
- Every number is the model's (`ApEnvMath.earthClimate`): declination, noon angle, day length, distance from the sun
  (eccentricity 0.0167, perihelion about January 3), `band`, `verticalAt`, `rainShadow`, `enso`.
- Seasons: the knob rides just outside the orbit beside Earth, so it never covers Earth; a press on Earth drags too.
  The beam's ground footprint is its width ÷ sin(angle); the shadow is the house's height ÷ tan(angle).
- Rain shadow: the starting temperature (25 °C) is in "?"; the parcel's label is its temperature at its height (dry
  10 °C/km to the cloud base, moist 6 °C/km in cloud, dry 10 °C/km down).
- El Niño: the knob sets the Niño 3.4 anomaly (−2.5 to +2.5 °C) through the trade winds (a teaching link, said in "?").

## Pool sizes (Test yourself depth, `scripts/test/apenv-tool-depth.test.mjs`, distinct in 1,200 seeds)
| Kind | Distinct | Floor | How (tools v2 additions) |
|---|---|---|---|
| Noon sun angle | 174 | 150 | 58 places (was 15), the September equinox added |
| Seasons | 239 | 150 | 6 months around the solstices (was July and January) × places |
| Circulation cells | 111 | 100 | 53 launch sites checked against their real climate, with questions by kind (rising and wet, desert, polar front, polar desert, or wind and cell), which winds meet, where sinking air goes, which way the surface air flows, which belts are wet or dry (review M2, S13) |
| Rain shadow | 397 | 150 | unchanged |
| El Niño | 1,102 | 150 | unchanged |
Old contexts, step keys and record ids are unchanged; the old items are inside the new pools.

## Moved out of Explore (nothing dropped)
- Jump to a date (four buttons): the four dates are ticks on the orbit and rows of the table in "?".
- The insolation by latitude chart (wide screens): the beam spread and the daylight bar show the same two causes; the
  formulas are in "?".
- "Send the air over": releasing the peak or humidity knob sends it.
- Starting temperature (More options): fixed at 25 °C, named in "?"; the drills vary it.
- La Niña / Neutral / El Niño chips: ticks on the trade wind track. Side by side: the table in "?".

## Decisions made for the owner
1. The Earth knob sits beside Earth outside the orbit (never covering it); a press on Earth drags too.
2. The orbit is drawn as a near circle seen at an angle with the sun in the middle; the distance is a number, not an
   exaggerated ellipse.
3. Starting temperature fixed at 25 °C in Explore.
4. The trade winds set the anomaly in Explore (a one way teaching link).
5. More places, months and launch sites for the drills' depth.

## Weak spots
- The cells are drawn as loops on one limb of a side view globe; the surface wind arrows are flat on its face.
- The rain shadow's moist rate is a fixed 6 °C/km (the course's rounding); real rates vary with temperature.
- Circulation cells pool is 46, just over its floor: the question rests on the place's latitude.

## Checks (builder, 2026-12-19)
- Sweep `scripts/tools-v2/apenv-earth-climate-sweep.mjs` (runner `apenv-lean-sweep-lib.mjs`), all ten widths, light and dark, one
  width per process: 74 states and 1082 checks per width, 0 failures at every width (clipping, 4 px label gaps, text at
  least 11 px, taps act on what is drawn, the picture against the words, cause line at most two rows and one height on
  phones, screen fit at 390x844, 1024x768 and 1280x800, first visit cue, Test yourself shows the drill).
- Perf (CPU x4, the tool's drag through its range): p95 at or under 50 ms at 390 and 1440.
- Reduced motion: every run ends at once with a cross fade. `node --test scripts/test/apenv-*.test.mjs` 190 pass
  (new `apenv-tool-depth.test.mjs`), `check-apenv-content`, `build-apenv --check`, `check-site`, `check-weight`
  pass; `check-tool-use` with a local copy of its list reports frame v2.

## Review fixes (2026-12-20)
Independent review `docs/tools-v2-reviews/apenv-lean1-review-2026-12-20.md`. Earth and climate's part:
- M1: the seasons solution always says farthest in early July, closest in early January. S14: it names the place's own
  hemisphere and says it leans toward or away from the sun.
- M2: `BANDS` is a checked list of 53 sites, each with a kind. Sinking and dry are asked only at real subtropical deserts
  (Sahara at 23°N, Egypt's Western Desert, Riyadh, the Empty Quarter, Namib, Atacama, central Australia, Kalahari) and
  polar deserts (northern Greenland, the Antarctic ice sheet, McMurdo). Rising and wet only near the equator (Manaus,
  Congo, Singapore, Borneo, Gulf of Guinea, Jakarta) and at the polar front (Bergen, Juneau, Gulf of Alaska, Drake
  Passage). The wind step only at places whose real surface wind is the cell's, at least 4° from a cell edge; Tokyo,
  Kansas, Lima, Khartoum, the Arabian Sea, northern Norway, the Siberian coast and the Antarctic Peninsula are out.
  New question forms: which surface winds meet (equator, 60°), where sinking air goes (deserts), which way the surface
  air flows (wind sites), which belts are wet or dry. The validator checks each site's kind against its latitude.
- M8: the rain shadow parcel ends at sea level on the far side (`parcelTrip` in the model; on a phone the last leg had
  a negative length and the trip ended 0.3 km up the slope), so its label equals the cause line's temperature.
- M9: the declination is a quarter sine between the equinoxes and solstices (0° on March 20 and September 22, ±23.44°
  on the solstices, within 1° of Spencer's series), and the "?" table and the orbit ticks use days 79 and 265: 0°,
  50.0° and 12.0 h at 40°N on both equinoxes.
- S1: the sun sits on a circle around the angle's corner, so ray, arc and pill agree (73.4° on June 21 at 40°N).
- S7: the page's lede is "Four views of one planet: seasons, winds, rain shadows and El Niño."
- S8: a "Wet and dry belts" card with checked example places fills the empty right half (wide) and the bottom (phone),
  the current belt lit; the polar easterly arrows are dark on the ice.
- S9: the clouds' flat bottoms sit on the cloud base line. S10: the latitude knob leaves room for its tag on a phone.
- S12: within 3° of overhead the spread step keys "The same". S19: the Himalayas left the rain shadow ranges (the
  Tibetan Plateau is 4.5 km up); the Southern Alps and the Canterbury Plains took their place.

Checks (2026-12-20): tests, content, build, site, weight and legibility as in the cycles brief; sweep at 390 and 1440,
light and dark: 74 states, 1,082 checks, 0 failures each.
