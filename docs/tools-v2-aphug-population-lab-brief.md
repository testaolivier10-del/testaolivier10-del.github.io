# Tools v2: AP® Human Geography Population lab (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/population-lab.html` (Premium, rollout row 114, group P,
wave 22). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/aphug-population-lab.md`. Branch `claude/tools-v2-hug1` (with Scale lab and Diffusion lab).
Twin of AP® Environmental Science Age structure (owner: they stay separate; that tool sets fertility directly, this one
walks a country through the demographic transition). Waiting for the independent review; not merged.

## The one idea, two screens
**As a country moves through the demographic transition, its birth and death rates and its pyramid change shape
together** (CED 2.4, 2.5). Tab 1, Transition. Tab 2, Generations: a big or small generation moves up the pyramid as it
ages (2.3).

## Research (rule 10)
From the plan, not reopened: Annenberg Learner's demographic transition interactive (the stage as a place on the
curve), Our World in Data and the CPC pyramid simulator (a boom climbing year by year), dmccreary's DTM sim (a check of
shapes). Took: the stage as a place on a road under the curves; a generation that climbs.

## The design
**Transition.** Across the top: the model's birth and death rate curves (blue, red), the gap between them shaded as
natural increase, five stage bands, a legend row. Under the curves: a road from a farming village (stage 1) through a
village with a clinic, a town with a factory, a city, to a city of towers (stage 5). Main control: the country's knob on
the road (a slider along it; arrows, Shift, Page Up and Down jump a stage). The now line, two dots on the curves and
two pills ("Births 38 per 1,000", "Deaths 15 per 1,000") follow it. Under the road: a pyramid of people (each figure
0.5% of the people, males left and females right, five-year rows, colored by age group: under 15 green, 15 to 64 blue,
65 and over purple) with three brackets giving the shares; and a town whose schools, workplaces and care homes grow
from the ground or sink as those shares change. The pyramid is the stable shape for the stage's fertility and life
expectancy (interpolated between the stages' teaching values). Cause line: "Stage 2: deaths fall → RNI 2.3% → doubles
in 30 years" (or "shrinking"). Takeaway once the country has gone from stage 1 or 2 to the far end: "Deaths fell first
and births followed a generation later ...".

**Generations.** One pyramid of people (a stage 4 style population, TFR 1.9, life expectancy 78) and the same town. A
generation is marked (gold band): Baby boom (+50%) or Notch (−40%, a war, a famine or a policy that cut births), chosen
with two chips. Main control: the years knob (Today to +60 years): the marked generation climbs one row every five
years (smoothly between rows), its ages written on the band; a tap on any row marks the generation there (arrow keys
move it). Cause line: "+20 years: the boom is 20 to 29 → more jobs needed".

Every number, figure row, bracket and building count is computed from the drawn (eased) position on that frame.

### What is on screen in Explore (counted at 1440 and 390)
Outside the picture: two tabs, the purpose line (8 to 10 words), Show me how, the cause line (2 or 3 pills): 2 controls
plus the link. On the picture: Transition: legend (3), 5 stage names, 3 ticks, 2 pills, the road with 5 places and the
knob with its stage tag, the pyramid (17 rows, Males and Females, 3 brackets), the town (3 groups, 3 names). Generations:
2 chips, the pyramid with the age band, the years knob, the town.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Transition (opens here) | The cue "Drag the country" beside the knob on the road | Knob (drag, arrows, Page Up and Down: a stage); "?"; Show me how; the tab Generations | Tabs; "Explore" and "Test yourself" in the top bar |
| Explore, Generations | The cue "Drag the years" | Years knob; a tap on a row (or arrow keys) marks a generation; Baby boom or Notch | The tab Transition |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself (Premium) | "What to practice" (six kinds) | The drill's buttons and the finished card | "Explore" |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every old kind and record id (`population-lab:<context>:<step>`): rates, growth with
  migration, dependency, stage, shape, cohort; `?seed=`, `#quiz` and the Premium gate unchanged. The stage kind asks the
  RNI first (new step key `rni`), then the stage and the cause as before.

## Pool sizes (`scripts/test/aphug-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Rates | 1,478 | 1,200 | 62 | 55 |
| Growth with migration | 861 | 700 | 49 | 40 |
| Dependency | 320 | 250 | 58 | 45 |
| Stage | 489 | 400 | 44 (was 5) | 40 |
| Shape | 1,425 | 1,100 | 3 (the shapes; all three come up) | 3 |
| Cohort | 459 | 380 | 100 | 80 |
Every stage (1 to 5) and every shape is asked. Shape's answer is a category by nature: three shapes.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Views Pyramid and Birth and death rates | Transition: both on one picture |
| Stage chips 1 to 5 | Transition: the road; the stages are bands on it |
| TFR and life expectancy sliders | Set by the stage on the road; each stage's values in "?"; Test yourself works the numbers |
| Readouts for schools, jobs and care | The town's buildings |
| Tap a bar to read its group; the numbers table | The brackets; "?" |
| Migration (net migration rate) | Test yourself (growth with migration) and "?" |
| Drill kinds and ids | Test yourself, unchanged (stage adds `rni`) |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Two tabs as above; the sliders leave Explore (rule 8).
2. The Transition pyramid is the stable shape (said in "?").
3. The town's building rule (said in "?").
4. Stage drills ask the RNI first.
5. Stage 5 is drawn and called debated in "?"; the country is invented; "consistent with" a stage, never "is in".

## Build notes
- `human-geography/assets/tools/population-lab.js`: `explore()` (both tabs: `paintTrans`, `paintGen`, the people
  pyramid `paintPyr`, the town `paintTown`), `transSvg()` and `quiz()`/`figure()` for the drills; `window.__plx`.
- `population-lab.css`: `.plx-*` after the old `.hug-pl-*` (drills). Model: `math/population-lab.js` (stage `rni`
  step); validator `scripts/lib/aphug-tool-checks/population-lab.mjs` (rechecks it).
- Kept checks: `scripts/tools-v2/hug-population-lab-sweep.mjs` (one width per process).

## Checks run
Shared for the group (2026-12-22, 2 core container, other agents running; one width per process):
- `node --test scripts/test/aphug-*.test.mjs`: 163 pass (the new `aphug-tool-depth.test.mjs`; the build test's fixture
  copy of `pages.json` carries `kit2` for the three pages). `check-aphug-content`: 0 failing. `build-aphug --check`,
  `build-apcalc --check`, `build-apmacro --check`: clean. `tools-no-repeat`: pass (the adapter is unchanged).
  `check-site`: no broken local references. `check-weight --check`: all 665 budgets within range.
- `check-legibility` on the three pages (desktop and phone): nothing flagged.
- `check-tool-use` with a local, uncommitted copy of its list (the three pages as frame v2): each sends tool-open,
  tool-touch, tool-mode, tool-use; nothing under automation. The committed `scripts/check-tool-use.mjs` still uses
  Scale lab as its old-frame sample and now fails ("frame v2; expected old"): the integrator moves that sample to a
  HuG tool not yet rebuilt (Map reader, Borders lab or City lab). Not edited here (builder brief).
- Reduced motion: the splits, the glides and the family's walk land at once with a short cross fade. Leaving for
  Test yourself mid animation stops it; Explore comes back clean.
- Sweep (`scripts/tools-v2/hug-population-lab-sweep.mjs`, 19 states, light and dark, the 10 widths): 0 failures at
  every width (about 2,050 checks a width; the wide layout, chart and town left and the pyramid the full height right,
  was rerun at 768 to 1920 after the change). Every row of figures, bracket and building count against the model at
  each state; a real drag along the road, a tap on a row, a tap on Notch, a real drag of the years, and every frame of
  a glide after a key jump.
- Perf (CPU x4): 390 median 16.7 ms, p95 50.1 ms; 1440 median 16.8 ms, p95 50.0 ms (at the limit: the brackets and the
  town redraw each frame).
- Shots: `/mnt/user-data/outputs/hug-population-lab-v2/shots/`; preview `/mnt/user-data/outputs/hug-population-lab-v2/index.html`.

## Not done, and what I am not happy with
- The figures are small on phones (7 px wide) to fit 20 to a side in stage 2; they read as people only up close.
- Transition's pyramid changes at once with the rates (a stable population); the lag of a real pyramid is only told.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/hug1-review-2026-12-23.md` (BLOCK). Tests: `scripts/test/aphug-tool-hug1-review.test.mjs`.
- **M3** The road's curves, `roadAt(s)` (printed rates, RNI, doubling, stage) and `EDGES` live in the model. The stage is `transitionStage` of the printed rates, so the tag, the RNI sign and the drill agree at every position; the bands are drawn at `EDGES` (1.52, 2.53, 3.50, 4.50). New curve points put the crossing at 4.5 (9.5 and 9.5). Also should fix 14: stage 4 now starts at births 13, deaths 9.
- **M4** `genNeed(lo, kind)`: from a band reaching 65 the cause line says "many retiring: more pensions and care" (notch "fewer retiring: less pension and care cost"); 65 and over "more care needed".
- **Should fixes**: 1 (migrate, needs, cause, future and cause2 options of one length; key longest at most 39%); 5 (labor migration sex ratio 130 to 250; validator male bars above 1.2 times the female); 7 (`pct100` largest remainder for the three brackets; the town reads the printed percents); 10 (Generations at 1440: the years track 58 px above the card edge so the Drag chip is whole, rows up to 26 px tall so the pyramid fills its column, the town level with the pyramid's middle). Cohort floor raised to 1,000 problems and 500 answer sets.
- Sweep states added at s = 4.45 and 4.5 and at +58 and +60 years; the probe checks the stage against the printed rates, the RNI sign, the need words and that the brackets add to 100. 390 and 1440, light and dark: 0 failures.
