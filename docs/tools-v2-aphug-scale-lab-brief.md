# Tools v2: AP® Human Geography Scale lab (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/scale-lab.html` (Free, rollout row 86, group X, wave 22).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/aphug-scale-lab.md`. Branch `claude/tools-v2-hug1` (with Population lab and Diffusion lab), cut
from `claude/tools-v2-all`. Waiting for the independent review; not merged.

## The one idea, two screens
**Geographers use "scale" two ways.** Tab 1, Scale of analysis: the same data for smaller units reveal what the larger
average hides (CED 1.6). Tab 2, Map scale: a large scale map shows a small area in detail; a small scale map shows a
large area with little detail (1.6, skills). One main control per tab.

## Research (rule 10)
From the plan, not reopened (lean process): the modifiable areal unit problem (Wikipedia) and the IEEE VIS 2023 paper on
scalar effects of urban aggregation (as text): units split in place and recolor, no camera move; a teacher's APHUG
interactive set (seen in the plan's research); Google Maps' zoom with a scale bar (common knowledge): the ruler changes
as you zoom. Took: the split in place, the ramp that doubles as the range line, the honest scale bar.

## The design
**Scale of analysis.** One invented data set (six invented variables, such as the share who walk to work) on the real
world outlines (Natural Earth) for Global and Regional and on Country A (invented: coast, neighbors, rivers, a lake,
hills, eight provinces) for National and Local. Main control: the units knob under the map, four stops, with the four
names under it as taps (Global, Regional, National, Local). A change animates: the world's one shade splits into ten
regions, each recoloring to its own value; Country A's one shade cracks into its provinces (the province lines
strengthen with the split); between the world and Country A a cross fade. The color ramp under the map is also the range
line: one dot per unit at its value, in the color the unit is drawn in, so the one national dot fans out into eight.
Labels wait for the split: pills on the map (the world's value; the highest and lowest region; Country A's value; each
province's value), the title and the cause line ("Local: 8 values → 4% to 68% → the national 44% hid a 64 point gap").
"Other data" (quiet, top right of the ramp row) draws a new invented data set with a cross fade. Takeaway after Local:
"A pattern at one scale can vanish or appear at another".

**Map scale.** An invented town, Riverton, and its region drawn to scale in ground meters: houses, a street grid, a
park and a school, a river 80 m wide, the built-up patch, villages, fields and woods, ten towns, highways, a lake, a
border and the coast. Main control: the ratio knob under the map, log scale from 1:5,000 to 1:5,000,000 (the tag reads
a round ratio, 1:25,000). The map zooms on every frame: houses give way to streets, streets to a town patch, the town to
a dot; the river becomes a line when it is too thin to see. The ratio card ("1:25,000", "1 cm = 250 m"), the scale bar
(a round distance whose length is that distance times px per meter) and the cause line ("1:40,000 → 1 cm = 400 m →
streets and blocks show, not houses") come from the same number as the picture; while the map glides after a key press
the ratio shows the drawn value to three figures. The knob's ends read "Large scale: more detail" and "Small scale: more
area". Takeaway at either end.

### What is on screen in Explore (counted at 1440 and 390)
Outside the picture: two tabs, the purpose line (7 to 9 words), Show me how, the cause line (3 pills, about 12 words):
2 controls plus the link. On the picture: Scale of analysis: the title and the variable (2 lines), the map, up to 8
value pills, the ramp with 3 ticks and "Each dot: one value", Other data, the knob and 4 names. Map scale: the map, the
ratio card, the scale bar, up to 3 layer names or town names, the knob, 2 end labels.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Scale of analysis (opens here) | The cue "Drag to change the scale" beside the knob | Knob or a name: the scale; Other data: new invented numbers; "?": help; Show me how: three callouts; the tab Map scale | Tabs; "Test yourself" and "Explore" in the top bar |
| Explore, Map scale | The cue beside the zoom knob | Knob (drag, arrows, Home, End): the ratio; "?" | The tab Scale of analysis |
| "?" | Read; Show me how | | Close or Esc returns to the same screen |
| Test yourself | "What to practice" (five kinds) | The drill's Check, Hint, Next question; the finished card's links | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every old kind and record id kept (`scale-lab:<context>:<step>`): Name the scale of
  the data, One country, two scales, Links across scales, A source at the wrong scale, Map scale; `?seed=` and `#quiz`.

## Pool sizes (`scripts/test/aphug-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Name the scale of the data | 988 | 700 | 4 (the scales; all four come up) | 4 |
| One country, two scales | 1,200 | 1,000 | 266 | 200 |
| Links across scales | 40 | 38 | 40 | 38 |
| A source at the wrong scale | 406 | 220 | 12 | 10 |
| Map scale | 1,149 | 700 | 930 | 700 |
Was 47 maps (by text), 5 chains and 19 limit problems. Now: identify adds a one-value region map and three invented
variables; chains are real, dated multi-link cases (the 5 old contexts rewritten, 6 new: Chernobyl, Kerala, the Aral Sea,
Bangladesh garments, Punjab, the Suez Canal), and a problem asks for any two links at different scales, with four
sentences always (the key with every step; the chain backward; a true part that stops before the effect, or only the
cause; the map scale mix-up); limit questions are templates over the six variables, with four more sources. The
validator recomputes every key, refuses a second sentence that reaches the effect, and checks every chain is dated.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Scale chips in the dock | Tab 1: the units knob and its four names on the picture |
| The range line | Tab 1: the ramp is the range line, on the picture |
| New data set (behind More options) | Tab 1: Other data |
| Map scale ladder (six ratios) and its drawings | Tab 2: the continuous zoom; the ladder table in "?" |
| "Why" and "Details" text (what each scale hides, name the scale from the data, the numbers table, how the pattern changes) | The cause line, the pills, the dots; "?" (two meanings, what a larger unit hides, large and small) |
| Drill kinds and ids | Test yourself, unchanged ids, deeper pools |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Two tabs; the world for Global and Regional, Country A for National and Local, joined by a cross fade (never a zoom
   from the world into an invented country).
2. No large or small cutoff drawn; the ends of the knob compare (needs-author `scale-lab-v2`).
3. The on-screen ratio assumes 1 cm = 37.8 px, said in "?".
4. The old numbers table and gap list are gone from Explore.
5. Chains rebuilt for depth; limit questions templated; identify deepened.
6. The page opts into the kit; the adapter `ApHugTools.kit2` is unchanged.

## Build notes
- `human-geography/assets/tools/scale-lab.js`: `explore()` (both tabs), `quiz()`, `mapFig()` for the drills;
  `window.__slx` for the checks. `scale-lab.css`: `.slx-*` (Explore) after the old `.hug-sl-*` (drills).
- `human-geography/assets/tools/math/scale-lab.js`: `chain()` with `pairs()` and `chainLink()`, templated `limit()`,
  `region-one` in `CASES`, six `VARIABLES`, four more `SOURCES`.
- `human-geography/data/tools/scale-lab.json`: `chain` = `setup`, `place`, `nodes`, `steps`; the `limits` questions.
- `scripts/lib/aphug-tool-checks/scale-lab.mjs` (chains, region-one, templates); `scripts/test/aphug-tool-scale-lab.test.mjs`.
- Kept checks: `scripts/tools-v2/hug-scale-lab-sweep.mjs` on `hug-lean-sweep-lib.mjs` (one width per process).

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
- Sweep (`scripts/tools-v2/hug-scale-lab-sweep.mjs`, 16 states, light and dark, the 10 widths): 0 failures at every
  width (about 750 checks a width; 360, 390, 430, 600, 1280, 1440, 1920 in the first run; 768, 820 and 1024 rerun after
  the ratio card's line gap was widened and the dark ramp lightened). Includes a real drag of the units knob to Global,
  a tap on "Regional", frames through a split (no labels until it ends, every dot in its drawn color) and a real drag
  of the zoom knob.
- Perf (CPU x4): 390 median 16.7 ms, p95 33.3 ms; 1440 median 16.7 ms, p95 33.4 ms.
- Shots: `/mnt/user-data/outputs/hug-scale-lab-v2/shots/`; preview `/mnt/user-data/outputs/hug-scale-lab-v2/index.html`
  (the base maps are fetched, so the preview opened from disk shows no maps).

## Not done, and what I am not happy with
- The world map is small on phones (the world is wide); Country A takes the full width.
- Riverton's houses and streets are a regular grid; a real town is less tidy.
- No real phone, screen reader or student test; the chains need a teacher's read (`scale-lab-v2`).

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/hug1-review-2026-12-23.md` (BLOCK). Tests: `scripts/test/aphug-tool-hug1-review.test.mjs`.
- **M1** Map scale `detail` step: "streets of one town" only when `showsAt(larger)` shows streets or houses and `showsAt(smaller)` does not (1:50,000 or larger against 1:200,000 or smaller); otherwise "Which of the two maps shows a smaller area in more detail?" or "covers more ground". The why quotes Explore's words. `lod`, `showsOf` and `showsAt` moved into the model; the page and the validator use them.
- **M2** Link sentences: key, the same clauses backward, the same clauses with the last two swapped (one step apart: the cause with another step of the chain), and one short sentence (cut before the effect, or the cause with its reason). No map scale sentence. Validator: only the key ends at the effect, at most one sentence under 70% of the key. Key longest 28% (strict), was 87%.
- **Should fixes**: 1 (hide and limit options of one length; `hide` names the provinces, so the key changes); 6 (the ladder's words are `showsAt`'s, a "Detail on this screen" column and a line on printed 1:25,000 maps in "?"); 11 ("Streets" placed 700 m west, 500 m north of the center, on the blocks); 12 (the two regional pills never touch; French Guiana noted in "?"); 13 (scale step whys read "this is about …, so it is at the … scale"; garden variable "have a vegetable garden at home", matching its caption); 15 (with the knob at Global or Regional the cue sits to its right, "Drag the scale"); 16 (Kerala node note: the move crosses borders but the unit is one state of India). Should fix 16's eleven cases stay (real dated cases).
- Checks: aphug tests 171 pass; content check, `build-aphug --check`, check-site, check-weight, check-tool-use (Map reader is now its old-frame sample), check-legibility on the three pages: pass. Sweep 390 and 1440, light and dark: 0 failures.
