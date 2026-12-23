# Tools v2: AP® Human Geography Borders lab (brief and build notes)

Status file for the v2 rebuild of `human-geography/tools/borders-lab.html` (Premium, as before). Standard:
`docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/aphug-borders-lab.md`. Branch `claude/tools-v2-hug3` (with City lab), cut from
`claude/tools-v2-all`. Waiting for the independent review.

## The one idea, four screens
**Where a border runs, and how a state holds together, comes from history, the land and the people.** The owner's bar:
boundary types by origin and by form drawn on a map so the history is visible; state shapes and what each means;
sovereignty, devolution, centripetal and centrifugal forces, disputes stated neutrally and dated; the sea zones drawn
to scale. Four tabs, one idea each: Boundary types, State shapes, Holding together, Sea zones.

## Research (rule 10)
From the plan, not reopened (lean process): the UN and Tufts maritime zone diagrams and GRID-Arendal's zones over the
sea floor (seen only as text in the plan: the ship sailing out through named bands, the shelf under the water), and the
Gemini second opinion in `docs/tool-visuals-2026-11.md` (forces on real geography, shapes with the capital and its
reach). Took: the ship through bands, the side view of the seabed, the capital with its reach, forces as arrows on the
land. Improved: the strip is to scale with the first 30 nautical miles enlarged under it (so the 12 and 24 nm zones are
readable and the scale stays honest); the border draws itself at its year on a time bar, so antecedent and subsequent
are read from the order of events, not from a label.

## The design (Explore)
- **Boundary types**: an invented borderland (Country A north, Country B south) filling the stage. The main control is
  the year knob on a time bar under the map (1700 to 2000, with "Farms", "Border" and "Joined" marked at their years).
  Drag it: farm towns pop up from their year, the border draws itself at its year (before or after the farms), a relict
  line turns grey with old customs posts once the countries join. Five history cards beside the map (Antecedent,
  Subsequent, Consequent, Superimposed, Relict; a tap runs the years by themselves) and a quiet form switch with only the
  forms that history can take (River, Straight line; Language divide for a consequent line). The two invented peoples
  are blue with a dot and amber with a square (never color alone), named on the map. Cause line: "1900: Farms 1790 →
  Border 1870 → Subsequent · Physical"; the type appears only once the map shows it. Takeaway after three histories.
- **State shapes**: five invented states (the model's own outline generator, fixed seeds), each with its capital and
  rings every 300 km (straight line, clipped to the land) that grow out from the capital; the farthest point is marked
  with its distance. Five thumbnail cards. Cause line: "Elongated → Far end 2,000 km away → hard to reach".
- **Holding together**: Country A (the course's invented base map) with six features to tap, each a ringed icon:
  national railway, national team (pull together), mountain wall, Bessan speakers, jobs gap, Country B's claim (pull
  apart). A tap adds green arrows in to the capital or orange arrows out, the province tints, and the count line on top
  says how many pull each way. On a phone the six names are chips under the map. Cause line: "Bessan speakers → ask for
  self-rule → Centrifugal: Ethnic separatism". Takeaway once four are on (devolution named there).
- **Sea zones**: the sea out from Country A's coast to 260 nautical miles, to scale; the first 30 enlarged under it;
  a side view of the seabed (shelf, slope, an oil rig, fishing boats). Drag the ship along the strip: its zone, and what
  Country A may do there, on the picture and in the cause line ("150 nm out → EEZ → Its fish, oil and gas; ships pass").
  A quiet "Country B across the sea" switch adds a coast 320 nm away: the overlap of the two EEZs, the halfway line,
  Country B's own zones. Takeaway once the ship passes 200 nm.

### What is on screen (counted at 1440 and 390)
Outside the picture: 4 tabs, the purpose line (8 to 10 words), Show me how, the cause line (a year and 3 pills) and,
when earned, the takeaway. On the picture: Boundary types 5 cards, 1 or 2 form chips, the time bar with 2 or 3 events,
2 country names, 1 feature name, the line's name, 0 to 2 people names; State shapes 5 cards, 3 or 4 pills; Holding
together 6 feature icons (named, or 6 chips on a phone), the count line, the capital, 0 to 6 verdict colors; Sea zones
the strip, the enlargement, the side view, 6 to 9 limit or zone words, the ship's pill, the Country B switch.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Boundary types (opens here) | The cue "Drag the years" over the knob | Year knob (drag, arrows, Home, End); a history card: that history, years run; a form chip: that form, years run; "?"; Show me how | Tabs; "Test yourself" and "Explore" in the top bar |
| State shapes | The cue "Tap a shape" | A card: that state, rings grow out | Tabs |
| Holding together | The cue "Tap a feature" | A feature (or its chip): switches its force on or off | Tabs |
| Sea zones | The cue "Drag the ship" | Ship knob (drag, arrows); "Country B across the sea": a second coast | Tabs |
| "?" | How to use each tab, origin and form terms, real boundaries "often classed as", shapes with their usual examples, forces, governance terms, dispute types with two dated real disputes, the UNCLOS zones | Show me how | Close or Esc |
| Test yourself | "What to practice" (six kinds) | The steps, then the finished card's links | "Explore" |

`?ch=types|shapes|forces|sea` opens a tab; `?seed=` and `#quiz` open Test yourself as before.

## Explore against Test yourself
Explore is free play. Test yourself keeps every old context and record id (`borders-lab:<context>:<step>`: boundaries,
sea, forces; steps when, extra, function, shape, challenge, force, factor, outcome, zones, ship, overlap) and adds
contexts `disputes` (boundary-functions) and `governance` (forms-of-governance). Every step's options are shown in a
fresh order (no fixed order anywhere).

| Kind | What a problem is | Steps |
| --- | --- | --- |
| boundary | a new invented history (six histories, their forms, nine invented peoples, five empires, seven rivers, four ridges, parallels 38 to 49, survey lines, years 1700 to 1990 (antecedent farms from 1780, so the border is never before 1700), four kinds of relict trace) drawn on the map with its time bar | when (antecedent or subsequent), form (geometric, physical, cultural), extra (consequent, superimposed, relict; only when the story has one), function |
| shape | a freshly generated outline (turned in 30° steps, flipped, fitted to the box) with its capital | shape, challenge, a real state often classed that way |
| dispute | an invented case from 40 templates, ten a type (names, rivers, years, areas), or one of two dated real cases | type (definitional, locational, operational, allocational), the neutral sentence against two near misses from the same case (the neutral sentence with a verdict added, and a sentence leaning one way) and one general slip |
| forces | a scene from 33 templates on Country A's provinces, dated | centripetal or centrifugal, then the CED 4.10 consequence or the CED 4.8 factor |
| governance | a scene from 40 templates, eight a term (years, names, former rulers, provinces, counts) | the term, then who holds one power the scene names (national, regional, a union above the states, the new state's own government, the state that ruled it before) |
| sea | a distance in any zone (1 to 420 nm), four ships, a sea 210 to 395 nm wide | the zones (model item), what Country A may do, the EEZ overlap |

Keys are recomputed by the validator (`scripts/lib/aphug-tool-checks/borders-lab.mjs`) with its own code: years for
when; the line's words for form; clue words for the other type (at most one); the outline measured with its own hull,
principal axes and solidity for the shape; the matching template for disputes, forces and governance; the zone from
UNCLOS limits written in the validator. Pairs that could read into each other are never offered together (cultural
cohesion and ethnonationalism; "National government" beside a new state's own government). No real country is ever
shown a verdict, not even as a wrong option: the real cases' near misses name the place and the date, never a country.

## Pool sizes (`scripts/test/aphug-tool-hug3.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems (floor) | Distinct answer sets (floor) | Every key comes up |
| --- | --- | --- | --- |
| boundary | 1,197 (900) | 11 (11: every history with every form it can take) | both origins, three forms, three other types |
| shape | 1,200 (900) | 15 (15) | five shapes |
| dispute | 1,143 (1,000) | 1,039 (900) | four types |
| forces | 1,117 (700) | 9 (9: every factor and consequence) | five factors, four consequences |
| governance | 1,149 (1,000) | 10 (10: every term with every holder it can have) | five terms |
| sea | 1,151 (900) | 268 (150) | every zone for every ship |
Honest note: problems count the year and place as a change; the genuinely different scenes are 33 (forces), 40
(governance) and 42 (disputes: 40 templates and 2 real cases). Key length: in every step with options longer than
two words, the key is the only longest at most 27% and the only shortest at most 37% of the time.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Scenes Boundary types, State shapes, Forces, Sea zones | the four tabs, redrawn |
| Real cases scene (four boundaries on region maps) | "?" (six real boundaries, worded "often classed as", dated) |
| Year slider and Play | the year knob; a history card runs the years |
| Type chooser including geometric | five origin cards; geometric is a form (the form switch) |
| State shape views | State shapes tab with rings and distances |
| Forces layers (claimed land, railway, Bessan region) | Holding together's six features |
| "Ship's distance from the baseline" slider | the ship knob on the to-scale strip |
| Drills boundary, shape, forces, sea | kept and deepened; new dispute and governance kinds |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Four tabs; the Real cases scene moves to "?".
2. Origin and form taught apart: five origin cards and a form switch that offers only forms the history can take.
3. State shape rings are straight-line distance (said in "?"); the old travel-path reach was dropped.
4. Disputes (definitional, locational, operational, allocational) and governance (sovereignty, unitary, federal,
   devolution, supranationalism) added to Test yourself; real disputes only as two dated cases with no verdict.
5. Sea zones drawn to scale with the first 30 nautical miles enlarged; a Country B switch for overlapping EEZs.
6. The page opts into the kit (`"kit2": true`), its header line is rewritten (`hug-tools.js` LEDE; the no-repeat block
   untouched); `check-tool-use.mjs`'s old-frame sample moves to AP® Microeconomics Factor lab.

## Build notes
- `human-geography/assets/tools/borders-lab.js`: `landAt` (the borderland at a year, shared with Test yourself),
  `shapeSvg`, `explore()` (four tabs, `window.__blx` for the checks), `quiz()`, `figure()`. CSS `.blx-*`.
- `human-geography/assets/tools/math/borders-lab.js`: `history`, `story`, `outline`, the template banks (`banks`),
  `EXPLORE_HISTORIES`, the generators.
- Validator `scripts/lib/aphug-tool-checks/borders-lab.mjs` (exports `shapeOf`); tests `aphug-tool-borders-lab.test.mjs`,
  `aphug-tool-hug3.test.mjs`; sweep `scripts/tools-v2/hug-borders-lab-sweep.mjs` on `hug-lean-sweep-lib.mjs`.

## Checks run (2026-12-23, 2 core container, other agents running)
- `node --test` on the aphug tool tests, `tools-no-repeat` and `aphug-build` (fixture `pages.json` synced): 87 pass.
  `check-aphug-content`: 0 failing. `build-aphug --check`: clean. `check-weight --check`: within range.
  `check-legibility` on both pages: nothing flagged. `check-site`: no broken references. `check-tool-use`: pass with the new old-frame sample; a local copy
  with the two pages reports frame v2 for each.
- Sweep at 390 and 1440, light and dark: 104 states each, 2,026 checks, 0 failures (every history and form at 1800,
  1880 and 2000, every shape, every feature alone and all on, the ship in every zone with and without Country B; real
  drags of the year knob and the ship with the words checked at every step, taps on every card and feature).

## Not done, and what I am not happy with
- Only 390 and 1440 were swept (the task's limit on a shared 2 core machine); the other eight widths are for the
  integration round.
- The real cases (boundaries, disputes, shape examples) are from memory (`hug-lean3-v2` in `docs/aphug-needs-author.md`).
- No real phone, screen reader or student test; no frame timing run under CPU throttling (the sweep's `--perf` exists).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/hug3-review-2026-12-23.md` (BLOCK, five must fixes). Borders lab's share:
- **M3 Forces, two right answers**: the equal-spending scene is now "schools and clinics", so no equality scene names
  transport (`CP.equality`); a test checks every equality scene against transport words and every transport scene
  against equal spending.
- **M4 Dispute neutral step**: every invented case now has two near misses from the same case and date (the neutral
  sentence itself with a verdict added, and one of two sentences leaning one way, written per template), plus one
  general slip; the real cases' near misses name the place and the date but no country. Measured over 1,500 seeds: the
  key is the only option with a year 0% of the time and the option sharing the most words with the case 8%. The
  validator now checks that every wrong option takes a side or misstates the case.
- **Depth (owner's rule, so blocking)**: disputes 40 templates (ten a type) and two real cases; governance 40 scenes
  (eight a term). Governance's second step is now "who holds this power" for one power the scene names, and every term
  has scenes where it sits at a different level (a federal state, devolution and a union split powers; a unitary
  state's councils run what the ministries direct; a new state's own government against the state that ruled it), so
  the step needs the scene. Tests: 40 or more scenes each, at least two holders per term, 50 or more neutral keys per
  dispute type.
- **Real case**: the Blue Nile dam is dated with no verdict: building from 2011, talks on and off, broken down in late
  2023 with no agreement, the dam inaugurated in 2025.
- **Should fixes**: perforated example "South Africa" with no bracket (the note stays in the explanation and "?");
  antecedent farms start in 1780, so the border is never before the time bar's 1700; the ship's guide line skips the
  enlarged first 30 nm (the sweep checks it); the sea quiz figure puts "Coast" under the strip and keeps the ship's
  label inside the figure; on Boundary types the time bar has more room, so the year tag clears the cards and the knob
  clears the event labels (the sweep checks the knob and its tag against every card, chip and label); the perforated
  reach line picks the farthest point the capital sees past the state inside (with room to spare); the side view has a
  flat continental shelf to 60 nm and a slope to 110 nm, labeled, with the oil rig on the shelf; "?" defines
  supranationalism with the other governance terms; the smuggling answer reads "Nothing under customs law: that reach
  ends at 24 nautical miles"; the kind count above says six.
- Checks after the fixes: the aphug tool tests 74 pass (new: M3, M4, depth floors, should fixes); content check 0
  failing; `build-aphug --check` clean; `check-site`, `check-weight`, `check-tool-use`, `check-legibility` on both pages
  clean; sweep at 390 and 1440, light and dark, 104 states, 2,026 checks, 0 failures.
- Open: the recheck the review asks for (must fixes 3 and 4, and the new scenes); other widths at integration.

### Recheck fixes (2026-12-23)
Recheck in the review's "Recheck (2026-12-23)" section; applied with its wording:
- M4: the neutral-plus-verdict twin is gone; an invented case offers both of its leaning sentences and one general
  slip. The real cases offer two near misses that name the countries but misstate the case (the recheck's four
  sentences) and one verdict near miss that names no country, so the key is not the only option naming a country. The
  validator rejects a wrong option that starts with the key. Measured over 1,500 seeds: key the only dated option 0%;
  the key shares 1.5 times the case words of every other option about 45% of the time (the leaning sentences are
  shorter than the neutral one; the recheck judged that acceptable).
- Definitional template 10 is now a dispute over the word "watershed" (rain divide against the highest peaks), so it
  cannot read as locational.
- Sovereignty scenes start in 1946, so no scene names the UN before it admitted members (validator and test).
- Unitary council questions ask who carries the task out, as the ministries direct, and the note says the councils
  act only as the national government directs and can be overruled.
- Tests added: no option is the key with a tail; real cases name a country in two or more options; no UN before 1946;
  no definitional template mentions a survey. Checks: aphug tool tests, `aphug-build`, `tools-no-repeat` 96 pass;
  content check 0 failing; `build-aphug --check` and `check-site` clean; sweeps at 390 and 1440, light and dark, 0
  failures.
- Second pass (coordinator, 2026-12-23): all 80 leaning sentences rewritten so each restates the case's facts (place,
  year, what each side says) in other words before it leans; exactly one neutral option remains. Over 1,500 seeds a
  context the key is the unique top in case-word overlap 22% of the time (test limit 35%) and shares 1.5 times the case
  words of every other option 0% (limit 10%). Checks: 96 tests pass, content check 0 failing, `build-aphug --check`
  clean, Borders lab sweep at 390 and 1440, light and dark, 0 failures.

