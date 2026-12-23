# Tools v2: AP® Human Geography Model studio (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/model-studio.html` (Free; Test yourself drills Premium
except the demographic transition, as before). Standard: `docs/tools-v2-standard.md`; builder brief:
`docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/aphug-model-studio.md`. Branch
`claude/tools-v2-hug2` (with Map reader), cut from `claude/tools-v2-all`. Waiting for the independent review.

## The one idea
**A model is a simple picture of where things go and why; real places bend it.** The owner's bar: each AP® HuG model
drawn so its assumptions and limits are visible, with a real place applied to it and where it fails. One screen.

## Research (rule 10)
From the plan, not reopened (lean process): the swilliams APHUG interactive von Thünen (seen in the plan's research:
drag land uses onto rings, then Check), PhET Build a Molecule (snap with feedback), the Gemini second opinion in
`docs/tool-visuals-2026-11.md` (Rostow as a staircase, world system as rings with flows, gravity as a band whose width
is the interaction). Took: the staircase, the rings with flows, the band; the drawn city instead of blank boxes. The
owner's newer bar (assumptions, a real place, where it fails) replaced the plan's drag-to-build as the main control.

## The design
The chosen model fills the stage as a place seen from above or as what it describes:
- **Seven place models from one engine** (`ApHugMath.modelStudio.sceneSvg`, shared with Test yourself): von Thünen (a
  plain with a market town, dairy plots and cows, forest, grain rows, grazing cattle), Burgess, Hoyt (rail line and
  lake), Harris and Ullman (river port, rail), the Latin American city (the avenue as the spine), the African city
  (grid CBD, market stalls, mine wedge on the rail, townships) and the Southeast Asian city (the port by the sea).
  Zones are textured with what is in them (towers, factories, three sizes of house, tin roofs, trees, fields).
- **Eight drawn for what they say**: central place (a hexagon lattice of city, towns and villages), Weber (mine, fuel
  pit, market city, the plant near the mine, the heavy ore load), gravity (two big cities and a small town joined by
  bands as wide as their interaction), Ravenstein (many short moves, steps to the city, a counterflow, one long move),
  Rostow (a staircase of five stages with farm, factory and tower drawings), Wallerstein (core, semi-periphery and
  periphery rings with raw goods in and products out), and the demographic and epidemiologic transitions as charts
  (the full road is in Population lab, linked in "?").

**Main control: the lens** under the picture (a knob on a track with three stops, also tappable by name): The model
(the four assumptions tagged on the picture), A real place (the place's layer moves in: Lake Michigan slides in and
halves Burgess's rings; the coast halves von Thünen's around Montevideo; Hoyt's city turns to Chicago's site), Where it
fails (a real case: Los Angeles' many centers, roses flown from Kenya, Paris's wealthy center, Seoul and Pyongyang's
closed border, Japan's deaths above births). The layers fade as the lens moves; labels and the cause line show only
when the lens rests on a stop ("Fits: Chicago, 1920s → Lake Michigan → half rings"). The takeaway at Where it fails,
once a real place has been seen: "A model is a useful simplification: … Real places break its assumptions, so use it
to compare, not to predict."

**Picking a model**: "Model: Burgess zones ▾" on the picture opens a shelf grouped by unit (Escape closes it and gives
focus back); arrows beside it step through the fifteen. `?model=` deep links.

### What is on screen in Explore (counted at 1440 and 390)
Outside the picture: the purpose line (9 words), Show me how, the cause line (a lead word and 3 pills). On the
picture: the picker and two arrows, the drawing, 3 to 6 zone labels, 4 assumption tags (The model only) or 2 place
pills, the lens with 3 stop names. One main control (the lens), one quiet picker.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | The cue "Drag the lens" beside the knob | Lens (drag, arrows, Home, End) or a stop name: the stop; Model ▾: the shelf; ‹ ›: previous or next model; "?"; Show me how: three callouts | "Test yourself" and "Explore" in the top bar |
| The shelf | Tap a model | A model: shows it at The model; × or Escape: closes | Closes back to the same Explore |
| "?" | Read: how to use it, the model's claim, assumptions, real place, case, limits; the formula for gravity; links to Population lab | Show me how | Close or Esc |
| Test yourself | "What to practice" (the 21 models; opens on Explore's model) | Build it, then Read the map or Apply it, then Where it fails or Find a limit; the finished card's links | "Explore" in the top bar |

## Explore against Test yourself
- Explore: free play, nothing graded.
- Test yourself: every old context, step and record id kept (`model-studio:<model>:<step>`, steps build, apply,
  apply2, rate, rule, rent, limits). New: **Read the map** (60% of apply steps for the seven place models: a fresh
  invented city or plain turned 0 to 330 degrees, ring widths varied, A marked well inside a zone; key = the zone under
  A, recomputed by the validator), **Where it fails** (65% of limits steps for the fifteen models: a real dated case,
  or an invented one labeled so, and the four assumptions as options; key = the one it breaks), **Rostow from data**
  (65%: an invented country's farm, industry and service jobs and investment share). The old authored questions stay in
  the mix. Distractors from a pool are picked so the key is neither the longest nor the shortest every time.

## Pool sizes (`scripts/test/aphug-tool-hug2.test.mjs`, 1,200 seeds a model; floors 300 problems, 12 answer sets)
| Model | Distinct problems | Distinct answer sets | Real cases | Zones read |
| --- | --- | --- | --- | --- |
| Von Thünen | 803 | 48 | 4 | 4 of 4 |
| Burgess | 782 | 42 | 4 | 4 of 4 |
| Hoyt | 760 | 30 | 3 | 4 of 4 |
| Multiple nuclei | 775 | 48 | 4 | 6 of 6 |
| Latin American city | 724 | 35 | 3 | 5 of 5 |
| African city | 709 | 35 | 3 | 6 of 6 |
| Southeast Asian city | 753 | 25 | 3 | 4 of 4 |
| Central place | 1,200 | 21 | 4 | |
| Weber least cost | 852 | 396 | 4 | |
| Gravity | 1,199 | 457 | 4 | |
| Ravenstein | 1,200 | 12 | 3 | |
| Rostow | 841 | 30 | 3 | |
| World system | 1,200 | 15 | 3 | |
| Demographic transition | 1,054 | 261 | 3 | |
| Epidemiologic transition | 1,137 | 20 | 3 | |
A problem counts as distinct by its build pieces, its drawn map (turn, widths, A) and every step's text and options.
Key length (sentences of more than two words, 600 seeds a model): the key is the only longest at most 25% and the
only shortest at most 36% of the time in every step (was 100% in nine limits steps and four apply steps). The six
models not drawn keep their old pools (diffusion 45, boundaries 36, galactic 20 distinct problems: thin; their deep
practice lives in Diffusion lab, Borders lab and City lab).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Model select (21 models) | The shelf on the picture (15 drawn); the six others in Test yourself and listed in "?" and the shelf |
| See it: Next place, Back, Show all, with why | The drawing labels every zone at once; why each zone sits there is in Read the map's feedback and "?" |
| Build it: tap or drag pieces, Check, Start over | Test yourself, step 1 of every problem (unchanged grading) |
| Why (core idea, assumptions, limits) | "?" and the tags on the picture |
| Test yourself on this model | Test yourself opens on Explore's model |
| Primate city switch on the rank-size figure | Test yourself (rank-size drill, unchanged) |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. One screen with the lens as the main control; building moves to Test yourself.
2. Fifteen models drawn; six stay in Test yourself only.
3. Read the map, Where it fails and Rostow from data added; old questions alternate with them.
4. Balanced distractors; seventeen long misreadings added to the limits pools.
5. Test yourself opens on Explore's model; Premium gating unchanged.
6. The page opts into the kit (`"kit2": true`); the adapter `ApHugTools.kit2` and `hug-tools.js` are unchanged.

## Build notes
- `human-geography/assets/tools/model-studio.js`: `explore()` (five stacked svg layers: paper and track, the model
  (its own layer so Hoyt's city turns as one piece), the real place, the case, the words), `quiz()`, `applyFig` draws
  `scene` figures; `window.__msx` for the checks. `model-studio.css`: `.msx-*` after the old `.ms-*`.
- `human-geography/assets/tools/math/model-studio.js`: `SZ` (the zone layouts), `zones`, `zoneAt`, `sceneSvg`,
  `readStep`, `failsStep`, `balanced`, `APPLY.rostowData`.
- `human-geography/data/tools/model-studio.json`: per drawn model `fails` (assume, tags, wrong, cases) and `explore`
  (zones, c0, fit, fail).
- Validator `scripts/lib/aphug-tool-checks/model-studio.mjs` (fails data shape, the read key from the zones, the fails
  key, Rostow stages); tests `aphug-tool-model-studio.test.mjs`, `aphug-tool-hug2.test.mjs`.
- Sweep `scripts/tools-v2/hug-model-studio-sweep.mjs` on `hug-lean-sweep-lib.mjs`.

## Checks run (2026-12-23, 2 core container, other agents running)
- `node --test scripts/test/aphug-tool-*.test.mjs` (the new group test included): 56 pass. `check-aphug-content`: 0 failing.
  `build-aphug --check`: clean. `aphug-build.test` (fixture `pages.json` synced): pass. `tools-no-repeat`: pass.
  `check-site`: no broken references. `check-weight --check`: within range. `check-legibility` on the two pages:
  nothing flagged. `check-tool-use`: pass (Borders lab is the old-frame sample); a local copy with both pages reports
  frame v2 for each.
- Sweep at 390 and 1440, light and dark: 108 states, 2,200 checks, 0 failures at each width (45 stop states, mid-lens
  states, the takeaway; a real drag of the lens, a stop tap, the shelf, the arrows, Escape).
- Perf (CPU x4, the lens across Burgess and Hoyt): 390 median 16.7 ms, p95 16.8 ms; 1440 median 16.7, p95 33.3.
- Reduced motion: the lens lands on a stop at once with a short cross fade.

## Not done, and what I am not happy with
- The real cases were written from memory (`hug-lean2-v2` in `docs/aphug-needs-author.md`); 3 or 4 cases a model is
  honest but small. The cities are drawn as the model expects, not as maps of the real places.
- The two transition charts are simple; Population lab is the full version.
- No real phone, screen reader or student test.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/hug2-review-2026-12-23.md` (BLOCK, four must fixes). Fixed:
- **M1** Epidemiological transition: "Medicine, not daily life, decides the stage" (it reversed Omran's classical model)
  is gone. The four assumptions are now "Infections that fade do not come back", "Everyone in a country moves through
  it together", "The change takes a century, as in Western Europe" (pace, like the demographic transition's England's
  pace) and "Getting richer moves a country through the stages" (Sri Lanka by 1990, Costa Rica in 2019). COVID and HIV
  key only the comeback assumption.
- **M2** Hoyt: the Paris case is dropped (Paris is a sector city). Houston is the Explore fail ("Houston, Texas" /
  "Several job centers", drawn as three tower clusters joined by freeways); Houston and Atlanta key "one main center".
- **M3** African city: Lagos's business districts are "spread across the city … far apart rather than side by side in
  one core"; Explore "districts far apart", drawn as four tower clusters far apart.
- **Depth** Every drawn model has 8 "Where it fails" cases, two for each assumption (so every assumption is keyed,
  including the ten that never were), 4 to 8 of them real and dated; the rest invented and labeled. Second defensible
  answers removed: gravity `flight` now says the model works again once cost or time replaces km; Latin American `gated`
  puts the gated communities in the middle ring, not at the edge; the Rohingya case keys "economic reasons" (fleeing
  violence) and no longer also says "almost none moved back". A case can name `clash` words: it is not picked when the
  apply step already used that case (von Thünen's river, the "change since then" question; Burgess's lake and "since
  the 1920s"). The validator requires 8 cases, two for each assumption, half real and dated (a year in the text).
- **Six undrawn models** now clear 300 problems and 12 answer sets (1,200 seeds): Malthus 1,019 and 153 (a second step:
  the gap between the lines in 2020), diffusion 926 and 16 (a generated case on Country A's real borders: hierarchical,
  contagious, relocation or stimulus, 70% of problems; two more limits), boundaries 844 and 15 (a generated invented
  border with its history, distractors only types it cannot be, Subsequent never offered), galactic city 896 and 869 (an
  invented metro: the beltway junction against three places it is not), bid-rent 1,200 and 315, rank-size 1,197 and 28.
  The authored flu case no longer marks the Southern Forest as bordering the Central Valley.
- Should fixes: fact wordings (Japan since 2007, Rohingya from August 2017, Kibera a few km, Singapore's squatters
  rehoused by the end of the 1980s, South Korea semi-periphery or core with classifications differing); Montevideo
  "rings cut by the coast" (Griffin 1973 in needs-author); African Read the map no longer asks the three small centers
  (`READ_SKIP`); the Latin American disamenity sector is drawn as shacks (`slum` texture); Rostow from data uses 10 to 14%
  investment at take-off and 15 to 20% in the drive to maturity; an arrow key moves the lens a whole stop (a keydown
  on the kit's range input, kit unchanged); the takeaway shows UNDER the cause line (a second `K.cause` element);
  header line and "?" about line rewritten (the header line is this tool's entry in `hug-tools.js` LEDE, the only
  place it lives; the no-repeat block is untouched); "Epidemiological transition" everywhere; multiple nuclei
  assumption "The business centers sit inside the city"; Chicago's pills sit in the middle of the lake at 390.
- Tests: `scripts/test/aphug-tool-hug2-review.test.mjs` (M1 to M4, 8 cases and every assumption keyed in practice, no
  clash repeat, the six floors with balanced key lengths, no key at a fixed position over 60%, the slip's wordings,
  Mercator flips). `aphug-tool-hug2.test.mjs` skips `READ_SKIP` zones.
- Open: the new real cases are from memory (`hug-lean2-v3` in `docs/aphug-needs-author.md`); no live source opened.
- Recheck (2026-12-23, `hug2-review` "Recheck"): M1 to M4 pass; its eight content replacements applied as worded (DTM
  `numbers`, Abuja, the Japan and Sri Lanka whys, the diffusion generator's capital rule and grammar, Physical for the
  49th parallel item and the plain boundary stem, Qatar, Rocinha, Bangkok, Dallas and Fort Worth), with node tests for
  the capital rule and the single `numbers` key (`aphug-tool-hug2-review.test.mjs`).
