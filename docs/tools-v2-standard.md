# Tools v2: the standard for every tool

Owner approved on 2026-11-17 on the flagship, AP® Environmental Science Water pollution ("it's the standard").
This supersedes the frame only standard in `docs/tools-frame-2026-11.md`: the frame (top bar, modes, "?", "…")
stays, and these rules decide what goes inside it. The flagship's brief, with every owner round and the research
behind each rule, is `docs/tools-v2-water-pollution-brief.md`. The shared kit is `assets/course/tool-kit2.js` and
`.css` (opt in per page; its header is the API reference).

## The rules

1. Start from what the student should learn. One main idea per tool; the kind of interaction (drag, draw, build, sort, listen, tap, step through) is chosen to fit that idea.
2. The student does the thing, not watches it. Animation supports, never replaces.
3. Obvious what to do in 5 seconds: the thing acted on is the biggest thing on screen, looks actionable, and one small cue points at the first move and disappears once made.
4. Every action gets an immediate, visible result, and it is clear why.
5. Clear what you are looking at and what you learned: one short purpose line; labels of 1 to 3 words attached to what they name; one color per idea everywhere; a plain takeaway sentence when there is one.
6. Nothing extra on screen: no walls of text, no information side panels, no decoration that could be misread; depth and reference behind "?".
7. Two modes, each with one job: Explore is free play (nothing locked, graded or quizzed); Test yourself holds questions, hints and feedback.
8. Controls behave predictably: one control never moves another; extremes do something real; undo or reset always there.
9. The same frame everywhere: the interaction changes per tool, the layout, modes, "?", labels and cues do not.
10. Research the best existing version first: before rebuilding a tool, look at how the best tools anywhere handle that exact job, take what works and improve on it. Forgiving input always: never make the student enter something in a super specific way.
11. Balance: one main idea per screen with one main control. Controls connected to the same idea stay together (a secondary one stays visually quiet; never hide a connected control behind a step). A control gets its own tab or step only when it teaches a different idea. Fix or move anything that does not drive the screen's idea; preset cases that each show something; capped ranges; extras start hidden.
12. Visual standard: every tool's picture is a drawn scene at the level of the flagship. Material and depth; the real thing drawn as the real thing (a cell looks like a cell, water like water); the full width of the stage with no empty bands; no flat blocks and no bare dot diagrams. Put your shots side by side with the flagship's before calling it done.
13. Every change of state is animated, so the student sees it happen (grow, shrink, burst, flow, break, form). Nothing important just swaps, on a plain drag as well as in a replay. Motion only while something is really happening. Reduced motion gets a calm equivalent (a short cross fade and a still mark), never nothing.
14. The picture, the labels and the cause line never disagree, at any moment, including in the middle of a change.
15. Labels name exactly what is drawn (a tab that shows a red blood cell says "Red blood cell").

The test: a student who reads almost nothing knows what to do within 5 seconds, and doing it shows them the idea.

## Test yourself navigation (owner 2026-12-07, the same in every tool)

The owner's complaint on the resonance explorer: a finished card with "Next molecule", "Start over", "Full
explanation" (opened a blank panel) and "Check yourself, 6 questions" (nobody knew what it meant), and no way back
after Check yourself. Every tool's Test yourself follows this map; the shared frame (`assets/course/tool-studio.js`,
std frame) enforces the parts marked "frame", so a tool cannot get them wrong.

Screens and how you get between them:

| Screen | What is on it | Where each thing leads | How you get back |
| --- | --- | --- | --- |
| Explore (opens here) | the picture and its controls | "Test yourself" (top bar) to screen 2; "?" to the help sheet; the back arrow leaves the tool | |
| 2. Test yourself, a question | "What to practice" dropdown on the stage (only with two or more parts); the side panel: "Test yourself" with "Question n of m" (or "Molecule n of m") where the part is a set, the task, one line on what to do, the part's own buttons (Check, Hint, Next question) | the dropdown switches part; the part's buttons stay in it | "Explore" (top bar, every screen, a phone's second row) back to the picture as you left it |
| 3. Finished card | what happened, the takeaway, ONE main button that names what comes next ("Next question", "Next molecule"), then links that each name where they go | "Try this one again" (same item, fresh); "Full explanation" / "Worked solution" opens the explanation sheet (frame: shown only when that sheet has something in it); "Quiz: 6 questions" opens the quiz part; "Read the lesson: X" leaves the tool | "Explore" (top bar); the dropdown; a part reached from a link shows "Back to <part>" at the top of its side panel (frame) |
| 4. The quiz (a part, where the course has one) | start screen: "Quiz", what it covers, how many questions, Start; then "Question n of 6" with Next question; then the results | "Another round" starts again | results: "Back to <part you came from>" (or "Back to Explore"); every quiz screen: "Back to <part>" at the top when reached from a link, and "Explore" |
| "?" help sheet | reference, "Show me how" | | its close button or Esc returns to the same screen |

Rules (blocking in the new user test):
- Every button and link names what happens or where it goes ("Quiz: 6 questions", never "Check yourself, 6
  questions"; "Try this molecule again", never a bare "Start over" on a finished card, where it could mean the whole
  tool).
- Where a part is a set, the side panel says "Question n of m" (or the item's own word: Molecule, Problem).
- No button opens an empty panel: the frame drops a finished card link that opens an empty sheet.
- Every screen has a way back: "Explore" in the top bar always; a part reached from a finished card link carries
  "Back to <part>" (frame: `s.back`); the quiz results lead back to the part it came from.
- The same flow everywhere: a tool adds its own parts and buttons inside this map, never its own way around it.
- The same words everywhere on a finished card: "Full explanation" (opens the Explanation sheet), "Review your steps"
  (or "answers"), "Read the lesson: X", "Read the notes: X". Captions name the button as it reads ("under Explanation").
- Nothing a question needs is hidden in a scroll box: on a phone the stage takes its natural height; where a desktop
  stage scrolls inside itself, the frame fades its foot and shows "More below".

## Process per tool

Design brief with research on the best existing versions; build; look at it on desktop and phone; count what is on
screen; real students when possible.

**The owner does not review each tool** (owner, 2026-11-17: "i shouldnt have to ask for these things. this should
just be the standard for everything", "it will take way too long to critique every tool individually so just do all
of them"). In place of his look, each tool ships only after two checks:
1. The builder's own check against every rule above, with shots at 390, 768 and 1440, light and dark, compared with
   the flagship's.
2. An independent fresh eyes review against the full standard (the visual level and the animation included), by
   someone who did not build it. The reviewer may remove as well as add, and can block the tool.

Nothing a tool could do is silently dropped. It moves to Test yourself, to "?", or to a later separate tool, and it
is logged twice: in the tool's brief, and as one line in `docs/tools-v2-owner-log.md`, the running list of every
decision made on the owner's behalf, so he can skim it later and reverse any of them.

## Where things are

- Flagship (the worked example): `environmental-science/tools/water-pollution.html`,
  `environmental-science/assets/tools/water-pollution.js` and `.css`.
- Kit: `assets/course/tool-kit2.js`, `assets/course/tool-kit2.css`. A page opts in (for AP® Environmental Science,
  `"kit2": true` in `environmental-science/data/pages.json`); no other tool loads it until it is rebuilt.
  AP® Biology opts in the same way (`"kit2": true` in `bio/data/pages.json`); its adapter is `ApBioTools.studioKit2`
  in `bio/assets/tools/bio-tools.js` (a tool hands over its stage, its "?" reference and its Test yourself parts).
  The purpose line and the cause line are in the kit (`K.head`, `K.cause`).
- Organic Chemistry opts in with `kit2: true` on the tool in `ochem/assets/tools-registry.js` (the page builder
  then writes the kit's two files and `ochem/assets/tools/<slug>.css` into the page); its adapter is
  `OchemStudioKit.kit2` in `ochem/assets/tool-shell.js` (stage, "?" reference, Test yourself parts; the page's
  Check yourself quiz becomes the last part). First sweep test: `scripts/tools-v2/conformations-sweep.mjs`.
- One file preview of a tool page to open from disk: `node scripts/tool-preview.mjs <page.html> <out.html>`.
- `docs/tools-v2-owner-log.md`: decisions made on the owner's behalf, one line each.
- Write one brief per rebuilt tool under `docs/` (name it `tools-v2-<tool>-brief.md`) and list it here.

## Status

| Tool | State | Brief |
| --- | --- | --- |
| AP® Environmental Science, Water pollution | Shipped 2026-11-17 | `docs/tools-v2-water-pollution-brief.md` |
| AP® Biology, Osmosis | Built 2026-11-17, reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-osmosis-brief.md` |
| AP® Biology, Simpson's diversity index | Built 2026-11-18. Review PASS 2026-11-18; shipped to the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-simpson-diversity-brief.md` |
| AP® Biology, Water potential | Built 2026-11-18. Review PASS 2026-11-18; shipped to the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-water-potential-brief.md` |
| Organic Chemistry, Conformation Lab | Built 2026-11-17. Review PASS 2026-11-18; shipped to the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-conformations-brief.md` |
| AP® Biology, Energy flow | Built 2026-11-18. Review PASS 2026-11-18; shipped to the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-bio-energy-flow-brief.md` |
| AP® Biology, Hardy-Weinberg | Built 2026-11-18. Review PASS 2026-11-18 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-hardy-weinberg-brief.md` |
| AP® Environmental Science, Energy flow | Built 2026-11-18. Review BLOCK, then recheck 1 PASS 2026-11-18 (and a polish round); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-apenv-energy-flow-brief.md` |
| AP® Biology, Enzyme activity | Built 2026-11-18. Review PASS 2026-11-18 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-enzyme-activity-brief.md` |
| A&P, Graphs | Built 2026-11-18. Review PASS 2026-11-18 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-anp-graphs-brief.md` |
| A&P, Lab practical | Built 2026-11-18; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-18 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); first explorer (`K.spots`) | `docs/tools-v2-anp-lab-practical-brief.md` |
| AP® Chemistry, Units and significant figures | Built 2026-11-18; review round 1 blocked, fixed 2026-11-18. Review PASS 2026-11-18 (recheck 1, then polish); integrated on the collecting branch `claude/tools-v2-all` (not on main); the chemistry adapter `ApChemTools.studioKit2` | `docs/tools-v2-units-sig-figs-brief.md` |
| AP® Calculus AB, Tangent tracer | Built 2026-11-18; review round 1 blocked, fixed the same day, Review PASS 2026-11-18 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); first graph explorer (`K.handle`) and the calculus adapter | `docs/tools-v2-tangent-tracer-brief.md` |
| NREMT, Mnemonics | Built 2026-11-18; review round 1 blocked, fixed the same day. Review PASS 2026-11-18 (recheck 2, its should fix done); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-nremt-mnemonics-brief.md` |
| NREMT, Sound trainer | Built 2026-11-18; review round 1 blocked, fixed the same day. Review PASS 2026-11-19 (recheck 1, its should fix items done); integrated on the collecting branch `claude/tools-v2-all` (not on main); first sound tool (group S) | `docs/tools-v2-nremt-sound-trainer-brief.md` |
| Organic Chemistry, Resonance | Built 2026-11-18; review round 1 and recheck 1 blocked, both fixed the same day. Review PASS 2026-11-18 (recheck 2, its nit done); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-resonance-brief.md` |
| AP® Biology, Design drills | Built 2026-11-18; review round 1 and rechecks 1 and 2 blocked, each fixed the same day. Review PASS 2026-11-18 (recheck 3; the text collisions it found fixed); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-design-drills-brief.md` |
| A&P, Pathway tracer | Built 2026-11-18; review round 1 and rechecks 1 and 2 blocked, each fixed the same day. Review PASS 2026-11-18 (recheck 3); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-anp-pathways-brief.md` |
| NREMT, Body map | Built 2026-11-18 (the owner's favourite: the 3D body, Burns and all content kept; the frame, card on the picture and Burns' teaching rebuilt); review round 1 and recheck 1 blocked 2026-11-19, each fixed the same day. Review PASS 2026-11-19 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-nremt-body-map-brief.md` |
| Organic Chemistry, Arrow Pusher | Built 2026-11-18; review round 1 blocked, fixed the same day. Review PASS 2026-11-18 (recheck 1, its badge note done); integrated on the collecting branch `claude/tools-v2-all` (not on main); shares the electron pushing board with Resonance (`ochem/assets/push-board.js`) | `docs/tools-v2-arrow-pusher-brief.md` |
| A&P, Feedback loops | Built 2026-11-18; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-19 (recheck 2; the before tick removed); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-anp-feedback-loops-brief.md` |
| A&P, Predict the change | Built 2026-11-19; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-19 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-anp-predict-brief.md` |
| NREMT, Skill sheets | Built 2026-11-19; review round 1 blocked, fixed the same day. Review PASS 2026-11-19 (recheck 1, its should fix items done); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-nremt-skillsheets-brief.md` |
| Organic Chemistry, 3D Molecule Viewer | Built 2026-11-19; review round 1 and rechecks 1 to 3 blocked, each fixed the same day. Review PASS 2026-11-19 (recheck 4); integrated on the collecting branch `claude/tools-v2-all` (not on main); second explorer (`K.spots` over a turning molecule) | `docs/tools-v2-viewer-3d-brief.md` |
| NREMT, Protocol flowcharts | Built 2026-11-19; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-19 (recheck 2; gloves redrawn since); integrated on the collecting branch `claude/tools-v2-all` (not on main); first NREMT step and flow builder (two drawn calls beside a protocol card) | `docs/tools-v2-nremt-flowcharts-brief.md` |
| AP® Biology, Chi-square test | Built 2026-11-19; review round 1 blocked, fixed the same day. Review PASS 2026-11-19 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-chi-square-brief.md` |
| AP® Biology, Rates and percent change | Built 2026-11-19; review round 1 blocked, fixed. Review PASS 2026-11-23 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-rates-brief.md` |
| AP® Biology, Confidence intervals and error bars | Built 2026-11-23; review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-bio-confidence-intervals-brief.md` |
| AP® Biology, Descriptive statistics | Built 2026-11-24; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 2, its should fix done); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-bio-descriptive-stats-brief.md` |
| Organic Chemistry, Reaction Predictor | Built 2026-11-19 (Opus); review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-23 (recheck 2, polish since); integrated on the collecting branch `claude/tools-v2-all` (not on main); the reagent does its path to a 3D sketch of the molecule, products in a tray; shares the board's look (`push-board`) | `docs/tools-v2-reaction-predictor-brief.md` |
| A&P, 3D anatomy | Built 2026-11-19; review round 1 blocked, fixed. Review PASS (recheck 1, its should fixes done since); integrated on the collecting branch `claude/tools-v2-all` (not on main); K.spots for 3D viewers (`project`, `wait`) and opt in viewer hooks (fade, poster) | `docs/tools-v2-anp-anatomy-3d-brief.md` |
| NREMT, Scenario simulator | Built 2026-11-19; review round 1 and rechecks 1 to 4 blocked, all fixed. Review PASS 2026-11-23 (recheck 5); integrated on the collecting branch `claude/tools-v2-all` (not on main) | `docs/tools-v2-nremt-scenario-sim-brief.md` |
| AP® Psychology, Brain map | Built 2026-11-23; review round 1 blocked, fixed. Review PASS (recheck 1, two nits fixed since); integrated on the collecting branch `claude/tools-v2-all` (not on main); first AP® Psychology tool on the kit (adapter `ApPsychTools.kit2`); `K.spots` `under` | `docs/tools-v2-brain-map-brief.md` |
| AP® Psychology, Neuron | Built 2026-11-23; review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2; the dashed previous trace removed since); integrated on the collecting branch `claude/tools-v2-all` (not on main); on the brain map's adapter `ApPsychTools.kit2` | `docs/tools-v2-neuron-brief.md` |
| AP® Chemistry, ICE tables | Built 2026-11-23; review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); the chemistry adapter's `placed` parts (a drill in Test yourself) | `docs/tools-v2-chem-ice-tables-brief.md` |
| AP® Statistics, Interval capture | Built 2026-11-24; review round 1 blocked, fixed. Review PASS 2026-11-24 (recheck 1, its should fixes done since); integrated on the collecting branch `claude/tools-v2-all` (not on main); first AP® Statistics tool on the kit (adapter `ApStatTools.studioKit2`) | `docs/tools-v2-stat-ci-capture-brief.md` |
| AP® Physics 1, Torque balance | Built 2026-11-23 (Opus); review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2, its polish done); integrated on the collecting branch `claude/tools-v2-all` (not on main); the physics adapter `ApPhysTools.studioKit2` | `docs/tools-v2-phys-torque-balance-brief.md` |
| AP® Chemistry, Buffers | Built 2026-11-24; review round 1 blocked, fixed. Review PASS 2026-11-24 (recheck 1, its should fix items done); integrated on the collecting branch `claude/tools-v2-all` (not on main); two beakers (buffer and water) under HCl and NaOH droppers, the drill in Test yourself (`placed` part, as ICE tables) | `docs/tools-v2-chem-buffers-brief.md` |
| AP® Precalculus, Function lab | Built 2026-11-24 (Opus); review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); first AP® Precalculus tool on the kit (adapter `ApPrecalcTools.studioKit2`) | `docs/tools-v2-pcalc-function-lab-brief.md` |
| AP® Chemistry, Q vs K | Built 2026-11-24; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); a cylinder with a piston, a tray of particles, Q on a dial with K as a notch, the drill as Test yourself (`placed`) | `docs/tools-v2-chem-q-vs-k-brief.md` |
| AP® Environmental Science, Age structure | Built 2026-11-24; review round 1 blocked, fixed the same day. Review PASS 2026-11-24 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main); a pyramid of rows of people over a town square, the mother on the children per woman track as the main control, a stable population model with replacement that moves with life expectancy | `docs/tools-v2-apenv-age-structure-brief.md` |
| AP® Physics 1, Motion graphs | Built 2026-11-24 (Opus); review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2, its wording fix done); integrated on the collecting branch `claude/tools-v2-all` (not on main); second physics tool on the kit (`ApPhysTools.studioKit2`); the drill's `task` step (Match the graph) | `docs/tools-v2-phys-motion-graphs-brief.md` |
| AP® Human Geography, FRQ coach | Built 2026-11-24 (Opus); review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 2, its two small fixes done); integrated on the collecting branch `claude/tools-v2-all` (not on main); first AP® Human Geography tool on the kit (adapter `ApHugTools.kit2`) | `docs/tools-v2-hug-frq-coach-brief.md` |
| AP® Statistics, Design randomizer | Built 2026-11-24; review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); a greenhouse bench or a memory study, a hand deals A and B in chance order, the plants grow to scale, each estimate drops into its design's row (the design cards are the rows' heads) | `docs/tools-v2-stat-design-randomizer-brief.md` |
| AP® Calculus AB, Limit explorer | Built 2026-11-24 (Opus); review round 1 blocked, fixed. Review PASS 2026-11-24 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main); second calculus tool on the adapter `ApCalcTools.studioKit2`; two cars on a road close in on x = a, a magnifier follows them, Out to infinity on an axis squeezed by powers of ten | `docs/tools-v2-calc-limit-explorer-brief.md` |
| AP® Statistics, Chi-square lab | Built 2026-11-24; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 2, its sweep conditions done); integrated on the collecting branch `claude/tools-v2-all` (not on main); second AP® Statistics tool on the kit (`ApStatTools.studioKit2`); stacks of trays on counters, one per cell, with the expected count as a line | `docs/tools-v2-stat-chi-square-lab-brief.md` |
| AP® Calculus AB, Slope fields | Built 2026-11-24 (Opus); review round 1 blocked, fixed. Review PASS 2026-12-01 (recheck 1); integrated on the collecting branch `claude/tools-v2-all` (not on main); third calculus tool on the adapter `ApCalcTools.studioKit2`; a river seen from above, the field as current streaks, a leaf dropped on it floats along its solution, a calm line for each equilibrium | `docs/tools-v2-calc-slope-fields-brief.md` |
| AP® Calculus AB, Riemann sums | Built 2026-11-24 (Opus); review round 1 and recheck 1 blocked, each fixed. Review PASS 2026-12-01 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); third calculus tool on the adapter `ApCalcTools.studioKit2`; the strips are glass columns of water on the graph that pour into a tank, the exact amount a line in the tank, error regions orange (extra) and green (missed); More strips (a log knob 1 to 100) and Over or under (the four sums) | `docs/tools-v2-calc-riemann-sums-brief.md` |
| AP® Biology, Phylogenetic tree reading | Built 2026-11-24; review round 1 and recheck 1 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 2); integrated on the collecting branch `claude/tools-v2-all` (not on main); a drawn living tree with 19 drawn organisms, tap tips for the common ancestor, tap a node to swing it, trait ticks climb to their branch; Place the traits and Build a tree in Test yourself | `docs/tools-v2-bio-tree-reading-brief.md` |
| AP® Statistics, Data explorer | Built 2026-11-24; review round 1 and rechecks 1 and 2 blocked, each fixed the same day. Review PASS 2026-11-24 (recheck 3); integrated on the collecting branch `claude/tools-v2-all` (not on main); people on a plank that balances on a wedge at the mean, a flag at the median; the boxplot tab draws a crate, fence posts and rings on the outliers | `docs/tools-v2-stat-data-explorer-brief.md` |
| AP® Statistics, p-value explorer | Integrated 2026-12-08 (recheck 3 PASS); fifth AP® Statistics tool on the kit (`ApStatTools.studioKit2`); the null distribution as a heap of ballots, cards or batteries on a table with our result as a flag, the lit share the p-value; Errors and power as two shelves under one red rejection band | `docs/tools-v2-stat-p-value-explorer-brief.md` |
| AP® Calculus AB, Accumulation | Built 2026-11-30, finished 2026-12-07 (Opus); review round 1 blocked, fixed the same day; recheck 1 PASS, integrated 2026-12-08; fifth calculus tool on the adapter `ApCalcTools.studioKit2`; a garden with two pinned sheets on one x scale, the area under f as water, a pen drawing g and a rain barrel whose level is g; Net change with from and to knobs and a bracket on g | `docs/tools-v2-calc-accumulation-brief.md` |
| Organic Chemistry, Acid/Base Comparator | Built 2026-12-17 (lean process, with the Spectroscopy Lab); reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-acid-base-brief.md` |
| Organic Chemistry, Spectroscopy Lab | Built 2026-12-17 (lean process); reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-spectroscopy-brief.md` |
| AP® Statistics, Distribution areas | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), reviewed, fixed and integrated 2026-12-18; the heap under the curve drawn as what is measured, a post on a ruler, the lit share the probability; Binomial stacks lit by the words | `docs/tools-v2-stat-distribution-areas-brief.md` |
| AP® Statistics, Probability trees | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), reviewed, fixed and integrated 2026-12-18; a floor plan of halls whose widths are head counts, fork knobs, end rooms; the flip as a two way table of rooms with a Venn companion | `docs/tools-v2-stat-probability-trees-brief.md` |
| AP® Statistics, Regression lab | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), reviewed, fixed and integrated 2026-12-18; graph paper, points drawn as what was measured, the least squares line a steel rod on springs, the residual plot as the same springs; Beat the line with squares and piles of tiles | `docs/tools-v2-stat-regression-lab-brief.md` |
| AP® Physics 1, Free body diagrams | Built 2026-12-17 (lean round, one builder for three physics tools); reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-phys-free-body-diagrams-brief.md` |
| AP® Physics 1, Projectile lab | Built 2026-12-17 (lean round); reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-phys-projectile-lab-brief.md` |
| AP® Physics 1, Energy bar charts | Built 2026-12-17 (lean round); reviewed, fixed and integrated 2026-12-18 | `docs/tools-v2-phys-energy-bar-charts-brief.md` |
| AP® Calculus AB, Rule drills | Built 2026-12-17 (lean round, one builder for three calculus tools); reviewed, fixed, rechecked and integrated 2026-12-18 | `docs/tools-v2-calc-rule-drills-brief.md` |
| AP® Calculus AB, Curve analyzer | Built 2026-12-17 (lean round, one builder for three calculus tools); reviewed, fixed, rechecked and integrated 2026-12-18 | `docs/tools-v2-calc-curve-analyzer-brief.md` |
| AP® Calculus AB, Related rates | Built 2026-12-17 (lean round, one builder for three calculus tools); reviewed, fixed, rechecked and integrated 2026-12-18 | `docs/tools-v2-calc-related-rates-brief.md` |
| Organic Chemistry, Acid/Base Comparator | Built 2026-12-17 (lean process, with the Spectroscopy Lab); waiting for the independent review | `docs/tools-v2-acid-base-brief.md` |
| Organic Chemistry, Spectroscopy Lab | Built 2026-12-17 (lean process); waiting for the independent review | `docs/tools-v2-spectroscopy-brief.md` |
| AP® Statistics, Distribution areas | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), waiting for the independent review; the heap under the curve drawn as what is measured, a post on a ruler, the lit share the probability; Binomial stacks lit by the words | `docs/tools-v2-stat-distribution-areas-brief.md` |
| AP® Statistics, Probability trees | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), waiting for the independent review; a floor plan of halls whose widths are head counts, fork knobs, end rooms; the flip as a two way table of rooms with a Venn companion | `docs/tools-v2-stat-probability-trees-brief.md` |
| AP® Statistics, Regression lab | Built 2026-12-17 (lean process, branch `claude/tools-v2-stat-lean1`), waiting for the independent review; graph paper, points drawn as what was measured, the least squares line a steel rod on springs, the residual plot as the same springs; Beat the line with squares and piles of tiles | `docs/tools-v2-stat-regression-lab-brief.md` |
| AP® Precalculus, Unit circle | Built 2026-12-18 (lean process, branch `claude/tools-v2-pcalc-lean1`), reviewed, fixed, rechecked and integrated 2026-12-19; a wheel whose valve P turns, a tape for the arc, sine and cosine, tangent on a post at x = 1 | `docs/tools-v2-pcalc-unit-circle-brief.md` |
| AP® Precalculus, Sinusoid builder | Built 2026-12-18 (lean process, branch `claude/tools-v2-pcalc-lean1`), reviewed, fixed, rechecked and integrated 2026-12-19; four drawn situations beside graph paper, peak / next peak / midline knobs, points turn green | `docs/tools-v2-pcalc-sinusoid-builder-brief.md` |
| AP® Precalculus, Exponential and log lab | Built 2026-12-18 (lean process, branch `claude/tools-v2-pcalc-lean1`), reviewed, fixed, rechecked and integrated 2026-12-19; jars of coins, a fold along y = x, a slide rule, Straighten | `docs/tools-v2-pcalc-exp-log-lab-brief.md` |
| AP® Chemistry, Titration curve reader | Built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-19; a burette with a stopcock over a flask on a stir plate, a magnifier of drawn particles, the curve drawn as titrant lands | `docs/tools-v2-chem-titration-brief.md` |
| AP® Chemistry, Periodic trends and PES | Built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-19; atoms drawn to scale from the radius data with shells and a pull arrow, ions and the dips on the atom; a Spectrum tab on one fixed log axis | `docs/tools-v2-periodic-trends-brief.md` |
| AP® Chemistry, Particle diagrams | Built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-19; Before and After boxes whose atoms fly across and regroup, a salt crystal dissolving into hydrated ions, acids handing H⁺ to water | `docs/tools-v2-chem-particle-diagrams-brief.md` |
| AP® Statistics, Sampling lab | Built 2026-12-19 (lean process, branch `claude/tools-v2-stat-lean2`), reviewed, fixed, rechecked and integrated 2026-12-20; the population drawn and shaded by value, the method cards are the rows of the board of sample means, units light in the order picked and their mean drops into the row | `docs/tools-v2-stat-sampling-lab-brief.md` |
| AP® Statistics, Sampling distributions | Built 2026-12-19 (lean process, branch `claude/tools-v2-stat-lean2`), reviewed, fixed, rechecked and integrated 2026-12-20; three bands on one scale: a tank of tickets (or a jar of marbles), the tray, the pile of statistics; three tabs (means, proportions, differences) | `docs/tools-v2-stat-sampling-distributions-brief.md` |
| AP® Environmental Science, Cycles | Built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-20; follow the atom on a landscape cut open, the choices from its reservoir, a human actor per tab with the years on the time bar | `docs/tools-v2-apenv-cycles-brief.md` |
| AP® Environmental Science, Earth and climate | Built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-20; drag Earth round its orbit beside your town at noon, a balloon on the globe's cells, a mountain's peak with its air parcel, the trade winds over a Pacific section | `docs/tools-v2-apenv-earth-climate-brief.md` |
| AP® Environmental Science, Population growth | Built 2026-12-19 (lean process, branch `claude/tools-v2-apenv-lean1`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-20; an island herd with the fence as K, 100 newborns on the age road, a flood on mice and elephants | `docs/tools-v2-apenv-population-growth-brief.md` |
| AP® Calculus AB, Area and volume | Built 2026-12-19 (lean process, branch `claude/tools-v2-calc-lean2`, with Motion lab); reviewed, fixed, rechecked and integrated 2026-12-20; a woodworker's bench: the region a board on graph paper, the slice a slat, the axis a steel rod, the solid turned wood beside it; Area, Spin it, Cross sections | `docs/tools-v2-calc-area-volume-brief.md` |
| AP® Calculus AB, Motion lab | Built 2026-12-19 (lean process, branch `claude/tools-v2-calc-lean2`, with Area and volume); reviewed, fixed, rechecked and integrated 2026-12-20; a car on a road with v and a arrows, its velocity and acceleration sheets on one time axis below, the time knob on the axis; Distance from velocity with the area and two odometers | `docs/tools-v2-calc-motion-lab-brief.md` |
| AP® Environmental Science, Climate change | Built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22 | `docs/tools-v2-apenv-climate-change-brief.md` |
| AP® Environmental Science, Soil texture | Built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22 | `docs/tools-v2-apenv-soil-texture-brief.md` |
| AP® Environmental Science, Dose and response | Built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22 | `docs/tools-v2-apenv-dose-response-brief.md` |
| AP® Biology, Meiosis and nondisjunction | Built 2026-12-21 (lean process, branch `claude/tools-v2-bio-lean2`, with Operons), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22 | `docs/tools-v2-bio-meiosis-nondisjunction-brief.md` |
| AP® Biology, Lac and trp operons | Built 2026-12-21 (lean process, branch `claude/tools-v2-bio-lean2`, with Meiosis), reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22 | `docs/tools-v2-bio-operons-brief.md` |
| AP® Chemistry, Equilibrium and kinetics | Built 2026-12-21 (lean process, branch `claude/tools-v2-chem-lean2`); reviewed (accuracy check), fixed, rechecked and integrated 2026-12-22; a glass cylinder with a piston in a water bath or a furnace, the thermometer as the knob, a Q dial with K as a notch; Rate: the energy distribution with the tail past Ea magnified and a platinum gauze for the catalyst; three generated Test yourself kinds | `docs/tools-v2-chem-equilibrium-kinetics-brief.md` |
| AP® Chemistry, ICE tables (lean group 2 depth pass) | Checked 2026-12-21 against the depth bar (branch `claude/tools-v2-chem-lean2`): floors on problems and answers per kind added to the tests, no change to the tool; waiting for the independent review | `docs/tools-v2-chem-ice-tables-brief.md` |
| AP® Physics 1, Fluids tank | Built 2026-12-22 (lean process, branch `claude/tools-v2-phys-lean2`); waiting for the independent review (with an accuracy check); a tank on a lab bench under a spring scale, the water rising by the volume pushed aside; a tall tank with a probe and a jet; a pipe squeezed with dye streaks | `docs/tools-v2-phys-fluids-tank-brief.md` |
| AP® Physics 1, Collision lab | Built 2026-12-22 (lean process, branch `claude/tools-v2-phys-lean2`); waiting for the independent review (with an accuracy check); gliders on an air track, velocity arrows as handles, a ledger of momentum arrows before and after, bumpers Velcro / rubber / spring; Explode; Impulse with the pulse's area | `docs/tools-v2-phys-collision-lab-brief.md` |
| AP® Physics 1, Oscillator lab | Built 2026-12-22 (lean process, branch `claude/tools-v2-phys-lean2`); waiting for the independent review (with an accuracy check); a cart on a spring (or hanging) and a pendulum, each with a pen on a running paper tape and a stopwatch | `docs/tools-v2-phys-oscillator-lab-brief.md` |
