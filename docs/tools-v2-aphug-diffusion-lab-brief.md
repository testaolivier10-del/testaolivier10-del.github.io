# Tools v2: AP® Human Geography Diffusion lab (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/diffusion-lab.html` (Premium, rollout row 130, group P,
wave 22). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/aphug-diffusion-lab.md`. Branch `claude/tools-v2-hug1` (with Scale lab and Population lab).
Waiting for the independent review; not merged.

## The one idea, two screens
**How something spreads, and why people move, depends on who carries it and what is in the way.** Tab 1, Diffusion:
relocation, contagious, hierarchical and stimulus diffusion from a hearth (CED 3.5). Tab 2, Migration: push, pull and
what lies on the way (2.10 to 2.12).

## Research (rule 10)
From the plan, not reopened: NKU's LEAPS diffusion lab (summary only), MIT CSAIL's diffusion on networks (hops between
big nodes against a wave to neighbors), and the old tool (the visuals review: "the animation is the idea"). Took: a wave
for contagious, hops down the sizes for hierarchical, and a time bar the student drags instead of Play only.

## The design
**Diffusion.** Country A (invented) drawn from its base map: provinces, coast, rivers, the lake, hills, its 36 places
sized by population, and roads from each place to its nearest larger place. A hearth glows gold. Four carriers are
drawn beside the map (a column on wide screens, a row under the map on narrow ones): Relocation (movers with a truck),
Contagious (two neighbors talking over a fence), Hierarchical (a plane and a hop), Stimulus (a recipe card with a line
crossed out and rewritten). Main control: tap a carrier; then drag the time bar or press Play (Steps 1 to 4). Places
light as the model reaches them: a gold wave spreads from the hearth (contagious), lines run from the capital to every
big city and down the sizes (hierarchical), a truck drives the movers' arrows to two far cities while the places between
stay dark (relocation), teal diamonds for changed versions inside a teal wave (stimulus). Cause line: "Hierarchical →
Step 3: then the towns → 14 of 36 places". Takeaway at the end of a run.

**Migration.** One family (drawn, with a bundle) on a road through Country A from a dry farming village in the Western
Uplands to a port city on the South Coast. Push at home (a cracked field: "Push: drought"), an obstacle on the way (a
snowy mountain pass: "Obstacle: mountain pass"), pull at the city (a factory and a university: "Pull: jobs, a
university"). Main control: drag the family along the road (the walked part darkens). A tap on the town on the road
gives it new jobs (an intervening opportunity): the family stops there and the rest of the road grays. Two chips: Step
migration (they live in the town for two years first) and Chain migration (relatives already in the city). Cause line
by where they are: "Push: drought, few jobs → pull: jobs in the city → they decide to move", "Intervening obstacle →
the mountain pass costs time and money", "Push: drought → intervening opportunity: jobs in the town → they stay".

### What is on screen in Explore (counted at 1440 and 390)
Outside the picture: two tabs, the purpose line (8 to 11 words), Show me how, the cause line; on Diffusion also Play and
the time bar: 2 to 4 controls plus the link. On the picture: Diffusion: the map, 36 places, the hearth label (and
"Movers settle" for relocation), 4 carriers. Migration: the map, the road, the family and its knob, 3 to 5 tags, the
town tap, 2 chips.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore, Diffusion (opens here) | The cue "Tap a carrier" | A carrier: the kind; Play or the time bar: the steps; "?"; Show me how; the tab Migration | Tabs; "Explore" and "Test yourself" |
| Explore, Migration | The cue "Drag the family" | The family knob; a tap on the town: new jobs there; Step migration, Chain migration | The tab Diffusion |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself (Premium) | "What to practice" (five kinds) | The drill's buttons and the finished card | "Explore" |

### Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: the shared drill, every old kind and record id (`diffusion-lab:<context>:<step>`): Diffusion types,
  Mixed diffusion, Push, pull and obstacles, Kinds of migration, Ravenstein's laws; `?seed=`, `#quiz` and the Premium
  gate unchanged.

## Pool sizes (`scripts/test/aphug-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Diffusion types | 1,200 | 900 | 16 | 16 |
| Mixed diffusion | 1,200 | 900 | 8 (was 4, with one fixed answer) | 8 |
| Push, pull and obstacles | 1,198 | 900 | 40 | 35 |
| Kinds of migration | 969 | 800 | 8 (the kinds) | 8 |
| Ravenstein's laws | 683 | 550 | 69 | 55 |
Mixed maps are now hierarchical then contagious or relocation then contagious (the validator rereads the map), and the
third step asks why the first places got it, so no step has the same answer every time.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Type picker (relocation, contagious, hierarchical, stimulus, mixed) | The four carriers; mixed maps in Test yourself |
| Play and the Step slider | Play and the time bar |
| Six migration scenes (push and pull, obstacle, opportunity, step, chain, Ravenstein) | One journey with the town tap and the two chips; Ravenstein's laws in "?" and Test yourself |
| Step captions and "Why" text | The cause line, the tags; "?" (kinds table with real cases, why people move, forced and voluntary, Ravenstein) |
| Drill kinds and ids | Test yourself, unchanged ids (mixed deepened) |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Two tabs; carriers choose the kind; the mixed option leaves Explore.
2. One journey replaces the six scenes; Ravenstein to "?" and Test yourself.
3. Mixed drill deepened (relocation then contagious; the Step 2 question).
4. Neutral migration words throughout; the family, its places and Country A are invented.

## Build notes
- `human-geography/assets/tools/diffusion-lab.js`: `explore()` (`paintSpread`, `paintMove`, `carrierArt`), the old
  drawing helpers kept for the drills (`fit`, `country`, `dot`, `arrow`, `tag`, `spreadSvg`), `quiz()`/`figure()`;
  `window.__dlx`. `diffusion-lab.css`: `.dlx-*` after the old `.dl-*` (drills).
- Model: `math/diffusion-lab.js` (`spread('mixrel')`, `HEARTHS.mixrel`, `genMixed`); validator
  `scripts/lib/aphug-tool-checks/diffusion-lab.mjs` (both mixes).
- Kept checks: `scripts/tools-v2/hug-diffusion-lab-sweep.mjs` (one width per process).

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
- Sweep (`scripts/tools-v2/hug-diffusion-lab-sweep.mjs`, 36 states, light and dark, the 10 widths): 0 failures at every width (2,340 checks a width; 360 to 768 rerun after the phone cue moved over the carriers).
  Every place lit exactly when the model reaches it, the counts and steps in the cause line, the tags on the journey;
  a tap on each carrier, Play to the end, a real drag of the family along the road and a tap on the town.
- Perf (CPU x4): 390 median 16.7 ms, p95 33.3 ms; 1440 median 16.7 ms, p95 33.3 ms.
- Shots: `/mnt/user-data/outputs/hug-diffusion-lab-v2/shots/`; preview `/mnt/user-data/outputs/hug-diffusion-lab-v2/index.html`.

## Not done, and what I am not happy with
- The hearth for each carrier is fixed (one per kind, as before); choosing a hearth is not in Explore.
- The family moves at the same speed over the pass; the obstacle is told by the tag and the cause line, not felt.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/hug1-review-2026-12-23.md` (BLOCK). Tests: `scripts/test/aphug-tool-hug1-review.test.mjs`.
- **M5** `EXCLUDE`: step migration and rural-to-urban are never dealt as each other's distractors (village to town to capital is both). Validator checks it on every problem.
- **M6** The environmental intervening opportunity is plainly environmental ("the rains have not failed and the wells are full"); a test bars farmland, jobs, pay and rent from every environmental factor.
- **Should fixes**: 2 (32 kinds scenes, four per kind, real situations; the depth test requires every scene); 3 (one text for both mixed maps, "arrows, if any, show people moving"; the four "why" reasons of one length for both maps; no "Yes. Right."); 4 (transhumance in the Western Uplands or Northern Hills, or no province); 8 (time bar: an arrow moves a quarter step, PageUp and PageDown a whole step); 9 (the town tap carries a dashed "Tap: new jobs here" label until the jobs are on); 13 (contagious Step 4 reads "still spreading outward"). The validator's scene clues now accept every new refugee and asylum wording.
- Sweep 390 and 1440, light and dark: 0 failures; the time bar keys checked in a real browser (1 → 1.25 → 1.5 → PageUp 2 → 1.75 → PageDown 1).
