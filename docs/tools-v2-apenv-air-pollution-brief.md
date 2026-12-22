# Tools v2: AP® Environmental Science Air pollution (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-apenv-lean3`, with Energy chain and Calculation
studio); waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-air-pollution.md`. Premium, unchanged.
Decisions are also in `docs/tools-v2-owner-log.md`; contested points in `docs/apenv-needs-author.md` (lean group 3).

## The one idea
Pollutants are made and moved by what the air is doing. Two tabs: Smog day (sunlight turns morning exhaust into
afternoon ozone; an inversion holds it in the valley) and Acid rain (SO₂ and NOx make rain acidic; the rock under a
lake decides how much it hurts).

## Research (rule 10)
Lean process: the plan's research stands (Smog City: the city drawn, time of day as the thread, the inversion as a
lid; NetLogo Smog: molecules of each gas; EPA's chart of the lowest pH each animal lives in). Taken: time as the main
thread, each gas its own color, animals leaving at their own pH. Improved: the sun itself is the control.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Smog day (opens here; `?ch=smog`) | Tabs, purpose line, Show me how; a valley city (hills, buildings, a highway with cars) under a sky colored by the hour; NO (grey), NO₂ (brown) and ozone (violet) dots in the layer the air mixes through; three ppb pills; a weather station on a rooftop ("Inversion off/on"); the day's curves in a strip under the scene with the hour's cursor; "Watch the day" and the cause line under the picture | the sun (main): drag it along its arc, 5 a.m. to 9 p.m. (a quarter hour a step by keys); the weather station: the warm layer on or off; the quiet road knob: traffic 25% to 150%; "Watch the day": plays 5 a.m. to 9 p.m., then the takeaway | |
| Explore, Acid rain (`?ch=acid`) | A coal plant upwind, its smoke drifting to a cloud, rain tinted by its pH with a "Rain" pill, a lake with nine animals (EPA chart) and a "Lake" pill, granite or limestone under it, a pH ruler with both marks and "clean rain 5.6" | the smoke knob (main): SO₂ and NOx, 0% to 100% of a 1970s plant; the rock: granite or limestone; letting go high, or a tap on the rock: the takeaway | |
| Test yourself | the drill, 5 kinds (unchanged ids), each with its figure (smog curves, the problem's own balloon readings, pH scale with two lakes, the pollutant's source, the bars) | as before | "Explore" (top bar) |
| "?" | Show me how; smog chemistry, the dots, the inversion, acid rain and the rock, the EPA table, sources | | close or Esc |

## The design (Explore)
- Each gas's dot density is its concentration from the model at that hour: one dot per 0.5 ppb over the whole air
  box, times the share of the box the air mixes through (deep on a sunny afternoon, shallow at night, under the lid
  with an inversion). The pills and the cause line give the model's ppb at the same hour; the sweep checks the dot
  counts, that every dot sits in the layer, and the cursor.
- Ozone's color (violet) is not the climate change tool's stratospheric ozone color; the drill figures now use the
  same three colors as Explore.
- Acid rain: the rain and lake pH ease over about half a second when the smoke changes; pills, marks, animals and the
  cause line all read the eased (drawn) value; an animal fades out below its limit and comes back when the lake
  recovers, both ways.

## Pool sizes (`scripts/test/apenv-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct final answers | Floor |
| --- | --- | --- | --- | --- |
| Read the smog curves | 1,160 | 900 | 882 keyed answer sets | 500 |
| Thermal inversion | 1,147 | 900 | 13 layers (12 heights and "no inversion") | 13 |
| Acid rain and pH | 674 | 550 | 22 factors | 20 |
| Match the fix to the pollutant | 217 | 200 | 11 (6 fixes, 5 pollutants named back) | 11 |
| Percent change in emissions | 824 | 650 | 472 | 400 |
Was 9, 8, 44, 5 and 3 problems. Now: the smog day from its own traffic (60% to 140%) and sunlight (sunny or hazy),
curves in any order, the curve asked for is ozone, NO or NO₂, and three of seven questions (which curve, when ozone
peaks, which peaks first, primary or secondary either way round, after sunset, a 30% cut in exhaust, a cloudy day,
the last two with the model's numbers); the inversion from a balloon table of its own (warm layer at 100 to 400 m, 200
to 400 m thick, or none) at a real valley city, plus two of four concept questions; pH of rain or of a lake over 30
years, with "which animal could still live here" off EPA's chart; six pollutants (lead added) in three scenes in ten
cities, asked either way round; real EPA series or invented ones labeled "invented data for practice". Context ids,
step keys (old keys kept: `o3` is now "which curve is X", `secondary` asks primary or secondary either way; new `layer`, `animal`, `when`, `cars`, `cloud`) and record ids
(`air-pollution:<context>:<step>`) kept in form; the validator rechecks every key, reads the inversion table as a
student would, and refuses two defensible fixes (a catalytic converter also cuts CO, NOx and VOCs; a scrubber also
catches particulates).

## Moved out of Explore (nothing dropped)
- The clock slider and drag: the sun. Play the day: "Watch the day". Traffic slider: the quiet road knob. Inversion
  button: the weather station. The VOC curve: VOCs are named in the cause line and "?" (not drawn; the curve strip
  shows the three gases the exam asks to read). Cloudy: the drill's cloudy day question.
- Emissions slider: the smoke. Limestone or granite: the rock.

## Decisions made for the owner
1. The VOC curve is not drawn in Explore (named in the cause line and "?").
2. Dot density shows concentration (not dot count alone), so an inversion's trapped air looks as dense as it is.
3. The drill now asks inversions from a balloon table, adds lead to the fix question, and asks the fix either way.
4. Particulates are not asked primary or secondary (they are both).

## Weak spots
- The scene is busy at the morning rush (hundreds of dots); the pills carry the numbers.
- The lake's response to the rock is illustrative (said in "?").

## Checks (builder, 2026-12-22, all three tools)
- Results: all ten widths, light and dark, 0 failures: Energy chain 44 states and 676 checks per width, Air pollution 50 and 784, Calculation studio 38 and 574 (Energy chain 768 to 1024 rerun after a name fix). `node --test scripts/test/apenv-*.test.mjs` 207 pass; content check 0 failing; `build-apenv --check` clean; check-site OK; check-weight all budgets in range; check-legibility clean on the three pages; check-tool-use (local list) all three report frame v2 events, nothing under automation. Perf (CPU ×4, two cores shared with other agents): Energy chain p95 50.0 ms at 390 and 50.1 at 1440; Air pollution 33.4 and 50.1; Calculation studio 50.0 at 390, 66.7 at 1440 (its start knob rebuilds the board and picture each step; open).
- Sweeps `scripts/tools-v2/apenv-{energy-chain,air-pollution,calculation-studio}-sweep.mjs` (runner
  `apenv-lean-sweep-lib.mjs`), all ten widths, light and dark, one width per process: results in the status line of
  `docs/tools-v2-standard.md` and the reply; each tool's agree probe as described in its sweep's header, real taps and a
  real pointer drag after the states.
- `node --test` on the three tool tests and `apenv-tool-depth.test.mjs`; `check-apenv-content`; `build-apenv --check`;
  `check-site`; `check-weight`; `check-legibility` on the three pages; `check-tool-use` with a local copy of its list
  (frame v2).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/apenv-lean3-review-2026-12-22.md`. Tests: `scripts/test/apenv-tool-lean3-review.test.mjs`.
- M3: one inversion question, "Read the table: where, if anywhere, is the inversion layer?", with "No inversion: the
  air cools with height all the way up" always among the choices; the ranges are bare ("From 400 m to 600 m"), the
  reasons are in the whys (with the table's temperatures). Step key `layer` kept.
- Should fix 2: ground temperatures and the time of the sounding per city (`CLIMATE` in the model): winter mornings in
  Salt Lake City and Denver, the summer marine layer in Los Angeles, dry season mornings in Mexico City; no-inversion
  tables are breezy afternoons.
- Should fix 3: primary and secondary choices are bare names (smog `secondary`, reduce `kind`), reasons in the whys.
- Should fix 4: a second animal question, "which would die out FIRST", four animals with different EPA limits, keyed
  to the highest limit (snails, clams, bass, crayfish, mayflies are keyed now); the validator checks it.
- Should fix 10: a gas under 0.5 ppb that still has a dot reads "under 1 ppb"; at night the cause line says NO from
  traffic reacts with the ozone as fast as it comes out. Should fix 11: the station's "Inversion on" sits on a chip.
- Should fix 12: "Mayflies need", "VOCs, which come from", "Right: it is cut by a catalytic converter, …", "−65.0%".
- Should fix 15: the drill's morning rush peaks at 7:00, 7:30, 8:00 or 8:30 (`smogDay({ rush })`, given and figure
  carry it; Explore keeps 7:30).
- Sweeps 390 and 1440, light and dark: 50 states, 784 checks, 0 failures each.
