# Tools v2: AP® Environmental Science Population growth (brief and build notes)

Status: built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`, with Cycles and Earth and climate);
waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-population-growth.md`. Standard:
`docs/tools-v2-standard.md`. Pattern: Age structure (`docs/tools-v2-apenv-age-structure-brief.md`) and the flagship.
Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`. Premium (`data-premium="tools"`),
unchanged.

## The one idea
**A population grows toward what its habitat can hold.** Three tabs, one idea each, kept apart on purpose (the
exam's r and K vs survivorship mix-up): Growth (J, S, overshoot), Survivorship (when individuals die), r and K (who
recovers after a disaster).

## Research (rule 10)
Lean process: the plan's research stands (HHMI Population Dynamics on LabXchange: r, K and N₀ and a graph only; OUP
Living Graph: K as a line you grab; dmccreary: sliders beside a chart; all as text in the plan). Taken: the three
settings and their ranges, K grabbed on the picture. Improved on all three: the herd is drawn, and the fence is the
carrying capacity.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, Growth (opens here; `?ch=growth`) | Tabs; purpose line, Show me how; an island in the sea: the meadow with the herd drawn (one deer for a named number), grass tufts that thin as the herd grazes, bare patches after overgrazing, the fence across the island with its knob (K = 2,000), the sign "Slow to feel crowding" on the fence, the doe and her fawns with a quiet knob (Grows 35% a year); the count pill (Year 40: 2,000 deer) and "1 deer drawn = 20"; the 40 year curve in phase colors (graph card beside the island on wide screens, under it otherwise); the time bar (Year n) and "Watch it happen"; the cause line | the fence knob: K from 500 to 4,000, its far end "No limit" (the fence goes, the J-curve); the sign: toggles the 2 year delay (overshoot and dieback); the doe's knob: r 0.05 to 0.60; the time bar: the herd and the curve at that year; Watch it happen: the 40 years run from year 0 (Pause stops); after any setting the whole curve redraws and the picture shows year 40 | |
| Explore, Survivorship (`?ch=survivorship`) | Three drawn species cards (Elephants, Songbirds, Oysters); the age road (birth, 25%, 50%, 75%, 100%) with 100 newborns as a block; "n of 100 alive"; the log graph with the three curves | a card: the 100 walk the road for 3.6 s and fade where that species loses them; the chosen curve draws as they go (the other two stay faint); tapping the card again replays | |
| Explore, r and K (`?ch=rk`) | Field mice in a meadow, elephants on a savanna, both at K, their counts; the river across their feet ("River"); the share of K graph; the time bar (off until the flood) | the river: the water rises over both, 80% of each is lost, the water goes down, then the 40 years after run by themselves; the time bar scrubs them; Start over (beside the cause line once flooded): back to before the flood (shown with a cross fade; the flood never heals on a drag back) | |
| Test yourself | The drill, unchanged in kind: "Kind of problem" (6 kinds), steps, figure, finished card | as before | "Explore" (top bar) to the tab as left |
| "?" | Show me how; growth equations, rule of 70 for the current r, overshoot as a teaching model (St. Matthew Island); survivorship types; the r and K trait table; the r and K screen's model | Show me how closes "?" and starts the tour | close or Esc |

## The design (Explore)
- Growth: the model is the drill's `simulate` (yearly steps; logistic, lagged logistic with K' falling to 55% after the
  herd passes K, or exponential), start 100 deer (fixed; in "?"). The meadow's width is K (the fence's place is linear
  in K), so more meadow means more deer. The herd: one element per drawn deer, kept between frames (new deer fade in,
  removed deer fade out); drawn deer × the named scale = the count within one drawn deer (the scale is chosen per run
  so at most 110 deer, 70 on a phone, are drawn). The curve is the drill's `growthSvg` (phase colors, phase names,
  "off the chart" on the J). Cause line: setting → the phase at the drawn year → the count ("K = 2,000 deer → At K:
  births = deaths → Levels off at 2,000"; after the crash "Settles at a lower K"). Takeaway when a run ends.
- Survivorship: survivors of 1,000 at a share of the longest life span from the drill's `CURVES`, log interpolated;
  newborn k dies at the age where survivors drop below 10k. The walkers still standing are what the pill and the cause
  line count.
- r and K: elephants logistic at r = 0.12 a year; mice every half year with a one year delay in feeling crowding, so
  they swing to about 128% of K in year 4 and settle by year 15. 1 mouse drawn = 5 mice, 1 elephant drawn = 1.
- Outside the picture: tabs, purpose line, Show me how, time bar with Watch it happen (Growth, r and K), cause line,
  Start over (r and K after a flood).

## Pool sizes (Test yourself depth, `scripts/test/apenv-tool-depth.test.mjs`, distinct problems in 1,200 seeds per
context, by what changes the question)
| Kind | Distinct | Floor | How |
|---|---|---|---|
| Doubling time and the year | 2,886 | 150 | generated (unchanged) |
| Projecting exponential growth | 1,563 | 150 | generated (unchanged) |
| Reading a logistic curve | 1,090 | 100 | generated (unchanged) |
| Overshoot and dieback | 220 | 40 | generated (unchanged) |
| Survivorship curves | 1,620 | 300 | new: three pool contexts `surv-type-1/2/3` (6 species each), half the time a field team's life table drawn around the type with a new first step `die` (how many of 1,000 died before 10% of the life span) |
| r- and K-selected traits | 114 | 100 | new: two pool contexts `rk-r-more` (7 species), `rk-k-more` (7 species), 3 or 4 of each species' traits (counted as a set; the old 916 counted trait order, review M10) |
The five old survivorship contexts and four old r and K contexts, their items and record ids are unchanged; the pool
contexts are new ids (`population-growth:surv-type-1:curve`, `...:die`, `...:rk-r-more:rk`).

## Moved out of Explore (nothing dropped)
- The Exponential / Logistic / Overshoot chips: now the fence (No limit at its far end) and the sign on it.
- The start size (deer released, 20 to 400): fixed at 100, named in "?" (the drills vary it).
- The N against K gauge: the count pill on the island and the fence; the phase is in the cause line and on the curve.
- The rule of 70 mark on the J-curve: in "?" for the current r (and the doubling drills).
- "Who lives that way" lists: in "?" and the survivorship drills.

## Decisions made for the owner
1. No limit is the fence knob's far end (exponential), not a separate chip.
2. Start size fixed at 100 in Explore.
3. The r and K mice use a one year crowding delay so the boom and swing past K shows (a teaching model, said in "?").
4. Survivorship picks three species, one per type (elephants, songbirds, oysters).
5. New pool contexts for survivorship and r and K, so each kind has hundreds of problems; old contexts unchanged.

## Weak spots
- The deer are small at 360 (one deer per 20 to 50); counts are honest but the herd reads as a texture.
- A 100 walker block on a phone overlaps itself (rows 8 px apart); the count and the curve carry the reading.
- The r and K flood plays a fixed scenario (80% loss); its size is not a control.

## Checks (builder, 2026-12-19)
- Sweep `scripts/tools-v2/apenv-population-growth-sweep.mjs` (runner `apenv-lean-sweep-lib.mjs`), all ten widths, light and dark, one
  width per process: 52 states and 774 checks per width, 0 failures at every width (clipping, 4 px label gaps, text at
  least 11 px, taps act on what is drawn, the picture against the words, cause line at most two rows and one height on
  phones, screen fit at 390x844, 1024x768 and 1280x800, first visit cue, Test yourself shows the drill).
- Perf (CPU x4, the tool's drag through its range): p95 at or under 50 ms at 390 and 1440.
- Reduced motion: every run ends at once with a cross fade. `node --test scripts/test/apenv-*.test.mjs` 190 pass
  (new `apenv-tool-depth.test.mjs`), `check-apenv-content`, `build-apenv --check`, `check-site`, `check-weight`
  pass; `check-tool-use` with a local copy of its list reports frame v2.

## Review fixes (2026-12-20)
Independent review `docs/tools-v2-reviews/apenv-lean1-review-2026-12-20.md`. Population growth's part:
- M10: the depth test counts the r and K traits as a sorted set: 114 distinct, floor 100 (the table above corrected).
- S11: life tables are introduced with "Suppose a field team..." and captioned "(invented data for practice)".
- S16: purpose line "When in life each species tends to die".
- S17: "Survivorship" in full on a phone. S18: each curve segment takes the colour of the year it ends at, so the curve
  up to year 9 matches the cause line's phase. S20: a herd smaller than one drawn deer reads "Too few to draw: 1 deer
  drawn = 200,000".

Checks (2026-12-20): sweep at 390 and 1440, light and dark: 52 states, 774 checks, 0 failures each; tests as in the
cycles brief.
