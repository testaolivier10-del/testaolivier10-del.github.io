# Tools v2: AP® Environmental Science Soil texture (brief and build notes)

Status: built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`, with Climate change and Dose and
response); waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-soil-texture.md`. Premium; this page
now opts in to the kit (`"kit2": true` in `environmental-science/data/pages.json`, fixture resynced), as do Climate
change and Dose and response. Decisions also in `docs/tools-v2-owner-log.md`; contested points in
`docs/apenv-needs-author.md`.

## The one idea
A soil's mix of sand, silt and clay names it and decides how water moves through it (Texture); soil forms in layers
from the top down (Horizons).

## Research (rule 10)
Lean process: the plan's research stands (USDA NRCS texture calculator: official classes, typed input; the Soil
Texture Wizard: reading lines parallel to each side; the jar and percolation classroom demos: a column of soil with
water). Improved: drag the point instead of typing, and the same water poured on the soil each time.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Texture (opens here; `?ch=texture`) | Tabs, purpose line, Show me how; a cork board with the USDA triangle pinned to it (12 classes in soft earth colours, their names where they fit), the knob with the class name as its tag, three dashed reading lines with "n% clay", "n% silt", "n% sand"; four sample cards (Beach sand, Garden loam, Pottery clay, River silt); a garden with a glass column of that soil on a stand, a watering can, a beaker, a magnifier "Seen up close" on the grains | the knob: whole percents read off the drawn point, always adding to 100 (arrow keys: left and right trade sand and silt, up and down clay; Home, End the corners); let go: the same water is poured, soaks in at the class's speed (sped up, rate named), the column keeps what it can and the rest drips into the beaker (pills "Keeps n%", "n% drained" once the pour ends), then the takeaway; a sample card: the point jumps there and pours | |
| Explore, Horizons (`?ch=horizons`) | A road cut through a wooded hillside: O, A, E, B, C, R drawn as what they are (litter, dark topsoil with roots and worms, a pale leached band, reddish subsoil, broken rock, cracked bedrock), a ruler in cm, the corer | drag the corer down (0 to 200 cm): the horizon it is in is outlined, its letter appears on the ruler side, a card names it with what is in it; at the bottom the takeaway | |
| Test yourself | the drill, 6 kinds, unchanged in kind | as before | "Explore" (top bar) |
| "?" | Show me how; reading the triangle, particle sizes, porosity and permeability, the class table (water enters, pore space, water held), horizons and where E is missing | | close or Esc |

## The design (Explore)
- Class polygons and names come from the model's USDA rules (`POLYS`, `classify`), the same the drill keys.
- Water: water held after draining is the class mean of Rawls, Brakensiek and Saxton (1982) (`S.TABLE`); the pour is
  30% of the column's volume; kept = min(pour, held), the wet front reaches pour ÷ held of the column, the rest
  drains. Speeds from the class's typical rate (`INFIL`) on a log scale, sped up.
- Magnifier: up to 16 sand grains (by area), 110 silt particles and 160 clay flakes, shown in proportion to the
  percents (one element each, made once; only their visibility changes).
- Words come from the class table, never from the animation; result pills wait for the pour to end; a fast drag
  across classes empties the column at once.

## Pool sizes (`scripts/test/apenv-tool-depth.test.mjs`)
| Kind | Distinct problems | Floor | Distinct final answers | Floor |
| --- | --- | --- | --- | --- |
| Read the triangle | 370 | 300 | all 12 classes | 12 |
| The missing percent | 670 | 500 | 75 | 60 |
| Porosity and permeability | 1,197 | 800 | 656 keyed samples | 500 |
| Soil horizons | 441 | 350 | 30 ordered pairs | 30 |
| Erosion and conservation | 1,182 | 800 | 227 (new step e3) | 180 |
| Percolation test | 463 | 350 | 245 | 200 |
New: porosity step p1 compares two or three generated samples (drainage, water held, or pore space, keyed only with a
clear margin in the class table; porosity only sand or loamy sand against a fine class); each horizon has four clues;
six more erosion questions and step `e3` (years until the topsoil is gone, cm to mm). Context ids and step keys kept
(`soil-texture:<context>:<step>`); `e3` is a new record id.

## Moved out of Explore (nothing dropped)
- The three sliders that moved each other: removed (typed percents stay in Test yourself).
- The property bars: the pour (kept, drained, speed) and the class table in "?".
- Tap a horizon in a column: the corer in the road cut.

## Decisions made for the owner
1. One control on the triangle; sample cards on the board. 2. The pour replaces the bars. 3. Porosity p1 generated from
a class table; new step e3.

## Weak spots
- Sand and loamy sand names do not fit their slivers on most widths; the knob's tag names them.
- The water column's speed is not to scale (sand 20 cm/hr, clay 0.06: 333 times); the rate is named.

## Checks (builder, 2026-12-21, all three tools)
- Sweeps `scripts/tools-v2/apenv-{soil-texture,dose-response,climate-change}-sweep.mjs` (runner
  `apenv-lean-sweep-lib.mjs`), all ten widths, light and dark, one width per process, final round on the head commit:
  Soil texture 48 states and 744 checks per width, Dose and response 52 and 728, Climate change 48 and 664; 0 failures
  at every width (clipping, 4 px label gaps, text at least 11 px, taps act on what is drawn, each tool's agree probe of
  picture against words and numbers, cause line at most two rows and one height on phones, screen fit, first visit
  cue, Test yourself shows the drill, a real tap on a sample card, a bottle and the sea ice).
- Perf (CPU x4, a drag through the main control): on a quiet machine Dose and response 390 p95 16.8 ms, 1440 p95
  50 ms; Climate change 390 p95 33 ms, 1440 p95 50 ms; Soil texture 390 p95 33 ms. Soil texture at 1440 measured p95
  66 to 100 ms while another agent's sweep shared the two cores (the integrated Population growth measured p95 150 ms
  in the same minute), after these fixes: the moving parts on their own svg layer, class names worked out once per
  layout, no forced knob placement per frame, grain fades 0.2 s. A quiet machine recheck is open.
- `node --test scripts/test/apenv-*.test.mjs` 200 pass (depth test with floors on distinct problems and distinct
  final answers for all 15 kinds); `check-apenv-content`, `build-apenv --check`, `check-site`, `check-weight` pass;
  `check-legibility` on the three pages: no findings; `check-tool-use` with a local uncommitted copy of its list: the
  three pages send tool-open, tool-touch, tool-mode and tool-use on the v2 frame, nothing under automation.

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/apenv-lean2-review-2026-12-22.md`.
- M1: a comparison is keyed only when the keyed sample also wins by the course's rule: most sand and least clay for
  "drains fastest", least sand and most clay for "holds the most water" and "more pore space" (points redrawn until it
  holds; scanned over 5,000 seeds, no fallback used). Silt is out of the drainage comparisons (no Rawls rate), and the
  classify drill's "slower than a loam" for silt no longer uses its rate. Reasons name the sand and clay ("it has the
  most sand and the least clay of the samples, so its pores are the biggest ..."), true for every keyed set. The
  validator checks the rule on every generated problem.
- Should fix 9: the horizon is read at the depth as printed (whole cm): tag, card and cause line agree at 6 cm.
- Should fix 10 (perf at 1440, CPU x4): grains switch on and off with no fade (286 fading grains kept the lens repainting),
  only grains that change are touched, the three reading lines move by attribute, ticks and axis names are rebuilt only
  when they change, the soil colour and lens caption only when needed. Same run, old and new files alternated (own
  bench, the sweep's perf loop of 41 points): before p95 100.0, 116.6, 100.1 ms (median 50 to 67), after p95 50.0, 33.4,
  16.8 ms (median 16.7); paint and raster time per loop 2.6 s to about 1.1 s.

Checks after the fixes (2026-12-22, two cores shared with another reviewer): `node --test scripts/test/apenv-*.test.mjs`
204 pass (new `apenv-tool-lean2-review.test.mjs`: one test per must fix); `check-apenv-content`, `build-apenv --check`,
`check-site`, `check-weight` pass; `check-legibility` on the three pages: no findings; sweeps at 390 and 1440, light and
dark: Climate change 132 states, 2,136 checks; Soil texture 96, 1,488; Dose and response 104, 1,456; 0 failures.
