# Tools v2 pipeline status

Where every tool in the rebuild stands, so a fresh session (or the hourly check) can continue without the chat.
Rules and process: `docs/tools-v2-standard.md`, `docs/tools-v2-builder-brief.md`. Order: `docs/tools-v2-rollout.md`.
Owner decisions: all 145 tools; no per tool owner review; nothing merges to `main` until every tool is done
(one merge at the end, owner approves it); finished tools collect on `claude/tools-v2-all` after an independent
review PASS; builders run on Opus when the Fable limit is reached.

States: building, review, fixing, recheck, PASS (waiting to integrate), integrated.

| Tool | Branch | Worktree | State | Notes |
|---|---|---|---|---|
| APES water pollution | (on main) | | live | flagship |
| AP Bio osmosis | claude/tools-v2-osmosis | wt-osmosis-v2 | integrated | |
| AP Bio Simpson diversity | claude/tools-v2-simpson-diversity | wt-simpson-diversity | integrated | |
| AP Bio water potential | claude/tools-v2-water-potential | wt-water-potential | integrated | |
| Ochem conformations | claude/tools-v2-conformations | wt-conf-v2 | integrated | |
| AP Bio energy flow | claude/tools-v2-bio-energy-flow | wt-bio-energy-flow | integrated | |
| AP Bio Hardy Weinberg | claude/tools-v2-hardy-weinberg | wt-hardy-weinberg | integrated | its practice part folded onto the Simpson mechanism (one dropdown) |
| AP Bio enzyme activity | claude/tools-v2-enzyme-activity | wt-enzyme-activity | integrated | |
| A&P graphs | claude/tools-v2-anp-graphs | wt-anp-graphs | integrated | |
| AP Calc tangent tracer | claude/tools-v2-tangent-tracer | wt-tangent-tracer | integrated | |
| AP Chem units and sig figs | claude/tools-v2-units-sig-figs | wt-units-sig-figs | integrated | |
| APES energy flow | claude/tools-v2-apenv-energy-flow | wt-apenv-energy-flow | integrated | |
| NREMT mnemonics | claude/tools-v2-nremt-mnemonics | wt-nremt-mnemonics | integrated | first NREMT tool on the kit; adapter `nremt/assets/nremt-kit2.js`, loaded only by this page |
| Ochem resonance | claude/tools-v2-resonance | wt-resonance | integrated | |
| AP Bio design drills | claude/tools-v2-design-drills | wt-design-drills | integrated | adapter: a part can carry its own stage (`stage` on a part) |
| A&P pathways | claude/tools-v2-anp-pathways | wt-anp-pathways | integrated | |
| A&P lab practical | claude/tools-v2-anp-lab-practical | wt-anp-lab-practical | integrated | first explorer: kit `K.spots`; kit2 weight bucket `assets/course/kit2` |
| Ochem arrow pusher | claude/tools-v2-arrow-pusher | wt-arrow-pusher | integrated | shares `ochem/assets/push-board.js` and `.css` with Resonance; registry `css` field (build-tool-pages) |
| NREMT sound trainer | claude/tools-v2-nremt-sound-trainer | wt-nremt-sound-trainer | integrated | second NREMT tool on `nremt/assets/nremt-kit2.js` (unchanged) |
| A&P feedback loops | claude/tools-v2-anp-feedback-loops | wt-anp-feedback-loops | integrated | |
| A&P predict | claude/tools-v2-anp-predict | wt-anp-predict | integrated | Explore in its own weight bucket `anatomy-physiology/predict-explore` (34 KB); anp spec decision 104 (103 was taken) |
| NREMT skill sheets | claude/tools-v2-nremt-skillsheets | wt-nremt-skillsheets | integrated | third NREMT tool on `nremt-kit2.js` (unchanged); Explore `nremt/assets/skill-explore.js`, the run is Test yourself |
| Ochem 3D viewer | claude/tools-v2-viewer-3d | wt-viewer-3d | integrated | second explorer (`K.spots` over a turning molecule); Handedness opens with the H in front and reads R or S after "H to the back" (brief rule 8) |
| NREMT flowcharts | claude/tools-v2-nremt-flowcharts | wt-nremt-flowcharts | integrated | fourth NREMT tool on `nremt-kit2.js`; Explore `nremt/assets/flow-explore.js` (two drawn calls); Read, Build it and Drill me are Test yourself |
| NREMT body map | claude/tools-v2-nremt-body-map | wt-nremt-body-map | integrated | Explore `nremt/assets/body-map-v2.js` (The body, Burns); four additive hooks in `assets/body3d/viewer.js` (budget 17 KB); A&P 3D anatomy and lab practical still pass |
| AP Bio chi square | claude/tools-v2-chi-square | wt-chi-square | integrated | choice chamber of pill bugs; kept sweep, frames, perf and interact scripts in `scripts/tools-v2/chi-square-*` |
| AP Bio rates | claude/tools-v2-rates | wt-rates | integrated | three tabs (rate over time, at a moment, percent change); sweep `scripts/tools-v2/rates-sweep.mjs` (`--frames`, `--perf`) |
| AP Bio confidence intervals | claude/tools-v2-bio-confidence-intervals | wt-bio-ci | integrated | bean trays and a clipboard of mean ± 2 SE; sweep `scripts/tools-v2/bio-confidence-intervals-sweep.mjs` (`--frames`, `--perf`) |
| AP Bio descriptive stats | claude/tools-v2-bio-descriptive-stats | wt-bio-desc | integrated | radish tray, mean and median lines, clipboard plank; sweep `scripts/tools-v2/bio-descriptive-stats-sweep.mjs` (`--frames`, `--perf`) |
| Ochem reaction predictor | claude/tools-v2-reaction-predictor | wt-reaction-predictor | integrated | 3D sketch of each path (`sequence()`), every frame unit tested as a real structure; three accuracy fixes in `mixture()`; sweep and perf scripts |
| A&P anatomy 3d | claude/tools-v2-anp-anatomy-3d | wt-anp-anatomy-3d | integrated | five regions on the shared viewer; viewer.js taken from the NREMT body map's branch (byte for byte) plus opt in hooks, so integrate the body map first; K.spots `project`; anp spec decision 105 |
| NREMT scenario sim | claude/tools-v2-nremt-scenario-sim | wt-nremt-scenario-sim | integrated | Explore `nremt/assets/scenario-explore.js` (own weight shell); the run is Test yourself; monitor pause/resume and `pinsFor` added; the shared NREMT drawn patient `nremt/assets/patient-draw.js` (flowcharts moved onto it); shell `nremt/kit2` |
| AP Psych brain map | claude/tools-v2-brain-map | wt-brain-map | integrated | first AP Psych tool on the kit: adapter `ApPsychTools.kit2`; `K.spots` `under`; kept sweep, frames and perf in `scripts/tools-v2/brain-map-*` |
| AP Psych neuron | claude/tools-v2-neuron | wt-neuron | integrated | four tabs; on the brain map's `ApPsychTools.kit2` (brain map branch merged in); sweep `scripts/tools-v2/neuron-sweep.mjs` (`--frames`, `--perf`) |
| AP Chem ICE tables | claude/tools-v2-chem-ice-tables | wt-chem-ice | integrated | flask of molecules, x knob, clipboard ICE table, Q gauge; drill as Test yourself (`placed` part); sweep `scripts/tools-v2/chem-ice-tables-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats interval capture | claude/tools-v2-stat-ci-capture | wt-stat-ci | integrated | first AP Stats tool on the kit: adapter `ApStatTools.studioKit2`, `"kit2": true` for this page only; sweep `scripts/tools-v2/stat-ci-capture-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats design randomizer | claude/tools-v2-stat-design-randomizer | wt-stat-design | integrated | second AP Stats tool on the kit (reuses `ApStatTools.studioKit2`); sweep `scripts/tools-v2/stat-design-randomizer-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats chi-square lab | claude/tools-v2-stat-chi-square-lab | wt-stat-chi | integrated | second AP Stats tool on the kit (same adapter, unchanged); sweep `scripts/tools-v2/stat-chi-square-lab-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats data explorer | claude/tools-v2-stat-data-explorer | wt-stat-data | integrated | third AP Stats tool on the kit (reuses `ApStatTools.studioKit2`); two tabs; sweep `scripts/tools-v2/stat-data-explorer-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats p-value explorer | claude/tools-v2-stat-p-value-explorer | wt-stat-pval | integrated 2026-12-08 (recheck 3 PASS) | fifth AP Stats tool on the kit (same adapter, unchanged); two tabs; sweep `scripts/tools-v2/stat-p-value-explorer-sweep.mjs` (`--frames`, `--perf`) |
| AP Stats Distribution areas | claude/tools-v2-stat-lean1 | wt-stat-lean1 | review | lean process (one builder, three AP Stats tools); sweep `scripts/tools-v2/stat-distribution-areas-sweep.mjs` (runner `stat-lean-sweep-lib.mjs`, `--frames`) |
| AP Stats Probability trees | claude/tools-v2-stat-lean1 | wt-stat-lean1 | review | lean process; free; sweep `scripts/tools-v2/stat-probability-trees-sweep.mjs` (`--frames`) |
| AP Stats Regression lab | claude/tools-v2-stat-lean1 | wt-stat-lean1 | review | lean process; sweep `scripts/tools-v2/stat-regression-lab-sweep.mjs` (`--frames`) |
| AP Physics 1 torque balance | claude/tools-v2-phys-torque-balance | wt-phys-torque | integrated | first physics tool on kit2: adapter `ApPhysTools.studioKit2` (Test yourself stays on the shared drill); sweep `scripts/tools-v2/phys-torque-balance-sweep.mjs` (`--frames`, `--perf`) |
| AP Chem buffers | claude/tools-v2-chem-buffers | wt-chem-buffers | integrated | buffer and water beakers, droppers, meters from the drawn particles (`ApChemMath.bufferMeter`); drill as Test yourself (`placed` part); sweep `scripts/tools-v2/chem-buffers-sweep.mjs` (`--frames`, `--perf`) |
| AP Chem titration curve reader | claude/tools-v2-chem-lean1 | wt-chem-lean1 | review | burette stopcock (Drip, Flow, Fast), flask with indicator, meter, magnifier, curve drawn as titrant lands; drill as Test yourself (`placed`); sweep `scripts/tools-v2/chem-titration-sweep.mjs` on `chem-lean-sweep-lib.mjs` |
| AP Chem periodic trends and PES | claude/tools-v2-chem-lean1 | wt-chem-lean1 | review | main group table coloured by a trend, atoms to scale with a pull arrow, ions, dips ringed; Spectrum tab on a fixed log axis; drill as Test yourself; sweep `scripts/tools-v2/chem-periodic-trends-sweep.mjs` |
| AP Chem particle diagrams | claude/tools-v2-chem-lean1 | wt-chem-lean1 | review | React (Before and After boxes, atoms fly and regroup), Dissolve (ions with oriented water), Acids (H⁺ to water); Build the after box and Pick the picture in Test yourself; sweep `scripts/tools-v2/chem-particle-diagrams-sweep.mjs` |
| AP Precalc function lab | claude/tools-v2-pcalc-function-lab | wt-pcalc-fn | integrated | first AP Precalc tool on the kit: adapter `ApPrecalcTools.studioKit2`, `kit2` links in `build-apprecalc.mjs`; kept sweep, frames and perf `scripts/tools-v2/pcalc-function-lab-*.mjs` |
| AP Precalc unit circle | claude/tools-v2-pcalc-lean1 | wt-pcalc-lean1 | review | lean process (one builder, three AP Precalc tools); wheel, tape and graph paper, two tabs; sweep `scripts/tools-v2/pcalc-unit-circle-sweep.mjs` (shared `pcalc-lean-sweep-lib.mjs`); sixth practice kind `degrees` |
| AP Precalc sinusoid builder | claude/tools-v2-pcalc-lean1 | wt-pcalc-lean1 | review | lean process; Premium; four drawn situations beside graph paper, peak / next peak / midline knobs, points turn green; sweep `scripts/tools-v2/pcalc-sinusoid-builder-sweep.mjs` |
| AP Precalc exp and log lab | claude/tools-v2-pcalc-lean1 | wt-pcalc-lean1 | review | lean process; Premium; four tabs (jars of coins, tracing paper fold, slide rule, Straighten); two new practice kinds; sweep `scripts/tools-v2/pcalc-exp-log-lab-sweep.mjs` |
| AP Chem Q vs K | claude/tools-v2-chem-q-vs-k | wt-chem-qk | integrated | cylinder with a piston, tray of particles (3 per press), Q dial and arrow from what is drawn; drill as Test yourself (`placed`); sweep `scripts/tools-v2/chem-q-vs-k-sweep.mjs` (`--frames`, `--perf`) |
| APES age structure | claude/tools-v2-apenv-age-structure | wt-apenv-age | integrated | pyramid of rows of people, the mother on the children per woman track, quiet life expectancy knob, replacement mark from the life table (`ApEnvMath.ageStructure.stable`); drill unchanged; sweep `scripts/tools-v2/apenv-age-structure-sweep.mjs` (`--frames`, `--perf`) |
| AP Physics 1 motion graphs | claude/tools-v2-phys-motion-graphs | wt-phys-motion | integrated | Drive it and Set v and a on one cart and track over three stacked graphs; Match the graph in Test yourself through the drill's new `task` step; sweep `scripts/tools-v2/phys-motion-graphs-sweep.mjs` (`--frames`, `--perf`) |
| AP Physics 1 free body diagrams | claude/tools-v2-phys-lean1 | wt-phys-lean1 | review | lean round (one builder, three physics tools); Push the crate and Draw it on one warehouse crate, Test yourself unchanged and deeper; sweep `scripts/tools-v2/phys-free-body-diagrams-sweep.mjs` (`--frames`), shared `phys-lean-sweep-lib.mjs` |
| AP Physics 1 projectile lab | claude/tools-v2-phys-lean1 | wt-phys-lean1 | review | lean round; Launch (shadows on ground and wall at equal times), Drop and throw, Moving cart (Seen from Ground or Cart); time bar and Watch it; drill unchanged; sweep `scripts/tools-v2/phys-projectile-lab-sweep.mjs` (`--frames`) |
| AP Physics 1 energy bar charts | claude/tools-v2-phys-lean1 | wt-phys-lean1 | review | lean round; Skate park, Spring, Friction (floor in or out), Lift, glass tube bars from the model's ledger; drill unchanged and deeper; sweep `scripts/tools-v2/phys-energy-bar-charts-sweep.mjs` (`--frames`) |
| AP HuG FRQ coach | claude/tools-v2-hug-frq-coach | wt-hug-frq | integrated | first AP HuG tool on the kit: adapter `ApHugTools.kit2`, `kit2` links in `build-aphug.mjs`; booklet with a verb ladder; Write a part in Test yourself; kept sweep, frames and perf `scripts/tools-v2/hug-frq-coach-*.mjs` |
| AP Calc limit explorer | claude/tools-v2-calc-limit-explorer | wt-calc-limit | integrated | two cars on a road, magnifier, Close in, Fill the hole, Out to infinity on a squeezed axis; model and quiz unchanged; sweep `scripts/tools-v2/calc-limit-explorer-sweep.mjs` (`--dark`, `--fit`, `--frames`), `-perf.mjs`, `-interact.mjs` |
| AP Calc slope fields | claude/tools-v2-calc-slope-fields | wt-calc-slope | integrated | a river seen from above, current streaks, a leaf that floats along its solution, calm lines, k and room knobs, a mug; model and quiz unchanged; sweep `scripts/tools-v2/calc-slope-fields-sweep.mjs` (`--dark`, `--fit`, `--frames`), `-perf.mjs`, `-interact.mjs` |
| AP Calc riemann sums | claude/tools-v2-calc-riemann-sums | wt-calc-riemann | integrated | glass columns of water pour into a tank with an exact line; More strips (log knob 1 to 100), Over or under (the four sums); model and quiz unchanged; sweep `scripts/tools-v2/calc-riemann-sums-sweep.mjs` (`--dark`, `--fit` incl. 375x667 and 360x740, `--frames`), `-perf.mjs`, `-interact.mjs` |
| AP Calc accumulation | claude/tools-v2-calc-accumulation | wt-calc-accum | integrated 2026-12-08 (recheck 1 PASS; open should fixes at 360: Enlarge covers part of "50 liters" in Test yourself, "slope" label sits away from the pen) | build finished 2026-12-07; review round 1 BLOCK (reduced motion g scale, poles in your own f, tank labels on phones), all must and should fixes done 2026-12-07, waiting for recheck 1; a garden: two sheets on one x scale, the area under f as water, a pen drawing g, a rain barrel whose level is g; Net change with from and to; model and questions unchanged; sweep `scripts/tools-v2/calc-accumulation-sweep.mjs` (`--dark`, `--fit`, `--frames`), `-perf.mjs`, `-interact.mjs` |
| AP Calc rule drills | claude/tools-v2-calc-lean1 | wt-calc-lean1 | review | built 2026-12-17 (lean round, one session with curve analyzer and related rates); assembly line of machines opened outside in, f′ on a ticket with green holes; depth: rewrite/power 355, product 1,120, quotient 2,356, chain 1,175, inverse trig 365, mixed 186, higher 195; sweep `scripts/tools-v2/calc-rule-drills-sweep.mjs` (`--dark`, `--fit`, `--frames`) |
| AP Calc curve analyzer | claude/tools-v2-calc-lean1 | wt-calc-lean1 | review | built 2026-12-17; road and hiker with f′ and f″ strips filling where walked, Best size with box, fence, can to scale; depth: incdec 2,274, extrema 2,817, optimize 143; sweep `scripts/tools-v2/calc-curve-analyzer-sweep.mjs` |
| AP Calc related rates | claude/tools-v2-calc-lean1 | wt-calc-lean1 | review | built 2026-12-17; five drawn scenes, arrows to scale per unit, given rate on its arrow, watch by tap, Run; depth: ladder 347, ripple 280, shadow 1,021, balloon 566; sweep `scripts/tools-v2/calc-related-rates-sweep.mjs` |
| AP Bio tree reading | claude/tools-v2-bio-tree-reading | wt-bio-tree | integrated | drawn living tree, organisms as SVG symbols (`ApBioTreeArt` in the tool's file), tap tips for the ancestor, node swing, trait ticks; Place the traits and Build a tree as docked parts; sweep `scripts/tools-v2/bio-tree-reading-sweep.mjs` (`--frames`, `--perf`) |
| Ochem acid base | claude/tools-v2-ochem-lean1 | wt-ochem-lean1 | review | lean batch with spectroscopy; Explore `acid-base-explore.js` (pull the H off, ARIO series on a knob, pKa ruler); new part Which side wins? (1,306 reactions); sweep `scripts/tools-v2/acid-base-sweep.mjs` |
| Ochem spectroscopy | claude/tools-v2-ochem-lean1 | wt-ochem-lean1 | review | Explore `spectroscopy-explore.js` (IR scan knob and stretching bond; ¹H NMR tap a signal, neighbours, splitting tree); new drills Name the band, Read the signal, Degrees of unsaturation (1,224 formulas); Reference in "?"; sweep `scripts/tools-v2/spectroscopy-sweep.mjs` |

2026-11-19: `main` merged in after PR #228 (ochem frame cleanup: chipPicker, scrollChips and .ls-chips-hidden gone; the v2
conformations, resonance and arrow pusher kept, kit2 kept). Ochem viewer 3d had `main` merged
into it before integration (PR #228 rewrote `viewer-3d.js` and `viewer-3d.html` on main). Its sweep (and the reaction predictor's) needs playwright 1.63 (`/opt/npm-tools`); the 1.49 under the repo's
`node_modules` fails `waitForFunction` under the page CSP (no unsafe-eval), so run it without that link.

Owner 2026-11-19: the hidden legacy controls cleanup for the other 13 course kits (NREMT, A&P, Bio/Chem/Physics,
Calc/BC/Precalc/Stats, APES/Psych, Macro/Micro/HuG; plan in `docs/tools-frame-2026-11.md` "Cleanup (2026-11-19)")
is folded into the final merge: do it on `claude/tools-v2-all` (after each course's rebuilds, to avoid conflicts),
never straight to `main`. Nothing else goes live before the one final merge.

## Paused (owner 2026-11-24, until the usage limit resets Monday 2026-11-30)

48 of 145 done (water pollution live plus 47 on this branch). Resume from here:
- AP Calc Riemann sums: resumed 2026-11-30 and integrated 2026-12-01.
- AP Calc slope fields: resumed 2026-11-30 and integrated 2026-12-01.
- AP Stats p-value explorer: recheck 3 PASS and integrated 2026-12-08.
Reviews live in /home/claude/review-calc-riemann and /home/claude/review-calc-slope (may be gone after a machine reset;
the review findings are summarised in each tool's brief once fixed).

## Batches from 2026-12-07 (owner 2026-11-30)

50 tools went live on main 2026-11-30 (PR #239). The owner needs his usage for finals, so work now runs in batches:
each batch starts when the weekly limit resets (Monday about 5pm Pacific), spends about 20% of the week's usage, then
stops and reports. A new batch starts only when the owner says so in chat after the last one finished.
- Usage: Claude cannot see the account meter. Each finished agent reports its token count; log every one in
  docs/tools-v2-usage.md and stop starting new work when the batch total reaches the budget there. At the end, ask the
  owner what % his usage page shows, and correct the budget for the next batch.
- Order: (1) the shared Test yourself navigation fix for every tool (plain labels, "Question n of m", a way back from
  every screen, no empty panels, the same flow everywhere); (2) the new user test and the range check on the live
  tools, fixing only what fails (start with the arrow pusher's range and the resonance explorer's Test yourself);
  (3) new tools by use, under the new rules in the builder brief.
- (1) done 2026-12-07 on `claude/tools-v2-nav-fix`: the map is in `docs/tools-v2-standard.md` ("Test yourself
  navigation"); the frame drops links to empty sheets, adds `s.back` and `count`; ochem's quiz is "Quiz: 6 questions"
  with a way back; decisions in the owner log. Walked: resonance (to the end and back), one tool per adapter.
- Unfinished from 2026-11-30: AP Stats p-value explorer (`claude/tools-v2-stat-p-value-explorer`, d9a5f8dd, round 1
  fixes done, recheck 1 not done); AP Calc accumulation (review 1 fixes done 2026-12-07, waiting for recheck 1).

Small fixes found in batch 1 (do with the next shared frame pass): the shared "Copy link to this setup" copies the bare page URL though its message says it reopens this setup (tool-studio.js); AP Calc tangent tracer's About text shows raw TeX in the help panel.

Before the final merge:
- Time the skill sheets bleeding station's Blanket and Transport taps on a quiet machine or a real phone (p95 is
  above budget under load). If still over 50 ms, find the cause.
- Time flowcharts after the glove polish on a quiet machine (p95 at CPU x4 was 66 to 133 ms under load).
- Re-time the reaction predictor's single frames at a flask change on a quiet machine.
- Test the A&P anatomy 3d frame rate on a real phone.
- Re-time the Precalc function lab drags at 390 on a quiet machine (recheck 2 saw about 20 to 30% more script time
  than round 0 under load, likely the leader search).
- Re-time AP Calc slope fields drags at 1440 on a quiet machine (recheck 1 saw p95 67 to 83 ms under load 4.5).
- Re-time AP Chem buffers at 1440 and Q vs K piston drag on a quiet machine.
- Re-time the AP Stats p-value explorer's n zoom at 1440 on a quiet machine (p95 66.7 ms under load, the flagship 100 ms).
- Time the scenario sim at 390 and 1440 on a quiet machine (under load its p95 swings above the
  flagship's; on the quiet machine in recheck 1 both were under 50 ms).
- `node scripts/build-body-figures.mjs --check` reports "stale" on main, on tools-v2-all and on the scenario sim
  branch alike (the reviewer checked all three, 2026-11-23): older than the scenario sim, either stale data or a render
  that differs between machines. CI does not run it (no workflow or `scripts/ci-local.sh` calls it, nor
  `build-pose-figures.mjs`), so it cannot block a merge; not a regression.

Plans (owner 2026-11-23): every remaining tool has a ready plan in `docs/tools-v2-plans/<course>-<tool>.md`
(113 plans; difficulty lists in `README-core.md`, `README-econ.md`, `README-sci.md`, `README-soc.md`,
`README-math.md`). A builder starts from its tool's plan and still opens the research links before building.
Simpler tools first; Psych has its adapter now (the brain map, integrated); the first tool of a course without kit2 adds its adapter.

Next by use (rollout table): rows 20 to 26 are all integrated; next comes from the plans above.

## Batch 2 (owner said continue, 2026-12-16)

Owner: tools meant to feel unlimited must have depth in every kind of problem, not one example each (arrow pusher has
only a few SN1 problems). Rule added to the builder brief ("Depth, not just breadth"). Order:
1. Arrow pusher: a generated pool per mechanism type (dozens to hundreds each), then review plus ochem accuracy check.
2. Depth audit of every live tool that is skill practice: count problems per kind, list the thin ones, fix them.
3. Released live 2026-12-17 (PR #269): p-value explorer, accumulation, nav fix, A&P and NREMT audit fixes, ochem depth, AP depth. Done 2026-12-16: nav fix (recheck PASS, should fixes in, integrated) and A&P fixes (PASS, integrated). Waiting: nav fix round 2 (`claude/tools-v2-nav-fix`, 2717863c), A&P audit fixes
   (`claude/tools-v2-fix-anp`, a45adf1e), NREMT sound trainer recheck (`claude/tools-v2-fix-nremt`, dae8ab06).
   Then integrate and release (PR #244 holds p-value explorer and accumulation; refresh it from main).
Open after merging the NREMT fixes with the nav fix (2026-12-16): in mnemonics Test yourself at 360 and 390 the "Check my answers" button sits below the screen (the nav fix's natural height stage pushes the panel down); the mnemonics sweep fails 2 checks at 360 and 390. Assigned to the NREMT depth builder.
Batch 2 ended 2026-12-16 at about 6.9M counted agent tokens (resumed agents counted in full, so the real figure is lower). Integrated onto tools-v2-all in batch 2: nav fix, A&P fixes, NREMT fixes, ochem depth (reaction predictor, resonance, 3D viewer), AP depth (design randomizer, chi-square lab, limit explorer, units sig figs). Not yet on main: PR #244 is stale; a release needs the owner's OK.
Carried to batch 3 (batch 2 past its stop line): independent review plus ochem accuracy check of the arrow pusher library (`claude/tools-v2-ochem-arrow-range` f194d7c1c, 1,601 problems, 28 types; open points under ap-depth in docs/ochem-needs-author.md), then integrate; targeted recheck of the NREMT depth must fixes (`claude/tools-v2-depth-nremt` 2259fdad2: upper back entry dropped, scald stories only on small front/top burns, monitor flags unchanged by any shift), then integrate; fix round for `claude/tools-v2-depth-bio` (bd67e40a3) from /home/claude/review-depth-bio/REVIEW.md (4 must fixes: whole numbers in APES pyramids of numbers, "an oak wood", realistic counts per hectare and mouse biomass, neuron synapse labels hidden until answered and REFLEX[4] grammar; plus should fixes). The review notes live in the container; the must fixes are listed here in case it is replaced. HuG FRQ coach depth needs its own authoring pass. Also: the shared `ApChemMath.sig` helper still rounds exact halves down (2.315 to 2.31); grep the chem tools that print through it and fix it decimal-safe (units sig figs no longer uses it).
4. Bio and Chem audit fixes (docs/tools-v2-audit-2026-12.md sections 3, 4, 10, 14, 15 and the rest), then new tools.
- 2026-12-17: tangent tracer page fails check-legibility (svg-line-through: the tangent line crosses its own "tangent" label at 390 and 1280); same on main before #269, so not a regression; fix the label placement in calculus/assets/tools/tangent-tracer.js lineLabel.

## Carried to batch 4 (batch 3 ended 2026-12-18 at about 6.3M counted)

Integrated in batch 3 (not yet live): ochem acid base and spectroscopy; AP Stats distribution areas, probability trees, regression lab; arrow pusher depth; NREMT depth; Bio, APES, Psych depth. Live since 2026-12-17 (PR #269): the batch 1 and 2 work.
- AP Calc rule drills, curve analyzer, related rates (`claude/tools-v2-calc-lean1` 8f73895c9): review BLOCK (5 must fixes: incdec merged interval graded wrong, rule named before step 1, can keyboard stuck at best radius, Walk across starts mid-domain, Explore numbers rounded inconsistently); notes in docs/tools-v2-reviews/calc-lean1-review-2026-12-18.md; fix round by a fresh agent, recheck fixes 1, 2, 5, then integrate.
- AP Physics free body diagrams, projectile lab, energy bar charts (`claude/tools-v2-phys-lean1` fa74c5872): built, one lean review needed (plus check-tool-use, which the builder did not run).
- Shared ApChemMath.sig half-rounding; HuG FRQ coach depth (authoring pass); tangent tracer label crossing.
- Next new tools: plans in docs/tools-v2-plans/, most-used first, lean process.

## Release 4 (2026-12-19)

Live via PR #270 (owner OK in chat 2026-12-19): ochem acid base and spectroscopy; AP Stats distribution areas, probability trees, regression lab; AP Physics free body diagrams, projectile lab, energy bar charts; AP Calc rule drills, curve analyzer, related rates; AP Precalc unit circle, sinusoid builder, exp and log lab; AP Chem titration curve reader, periodic trends and PES, particle diagrams; arrow pusher, NREMT and Bio depth. 69 of 145 tools live.
Open: Chem radius set differs from the notes and two questions (needs-author trends-explore item 5); tangent tracer label; shadow scene "tip =" label; unit circle repeat skipping (shared drill); ApChemMath.sig halves; HuG FRQ coach depth.

## Release 5 (2026-12-21)

Live via PR #280 (owner "do all that", 2026-12-21): AP Stats sampling lab, sampling distributions; APES cycles, earth and climate, population growth; AP Calc area and volume, motion lab; no-repeat guard in every course drill; Chem radii match the periodic trends tool (tin 163 pm metallic, bronze option reworded). 76 of 145 tools live.

## Release 6 (2026-12-22)

Live via PR #289 (owner "Yep do that"): APES climate change, soil texture, dose and response; AP Bio meiosis and nondisjunction, lac and trp operons; AP Chem equilibrium and kinetics; ICE tables depth floors and N2O4 small K fix. 82 of 145 tools live.

## Finish everything (owner 2026-12-22: "dont do a batch just complete them all and then make them live")

No more batches or stop lines; build every remaining tool, then one release at the end (the 8 integrated tools wait for it).
Same quality process per group: lean builder, independent review (accuracy check for science and math), fix round, targeted content recheck, integrate. Up to 3 agents at once (2 cores).
Queue (groups by course; tick when integrated):
- [x] psych1: appsych-development, appsych-conditioning-lab, appsych-memory-lab
- [x] hug1: aphug-scale-lab, aphug-population-lab, aphug-diffusion-lab
- [x] calcbc1: calcbc-integration-methods, calcbc-parametric-motion, calcbc-polar-lab
- [x] bio4: bio-cell-cycle-checkpoints, bio-signal-transduction-amplification
- [x] phys3: phys-lab-design, phys-rotation-lab, phys-scaling-drills
- [x] pcalc2: pcalc-symbolic-steps, pcalc-rate-of-change, pcalc-polar-graphs
- [x] psych2: appsych-article-studio, appsych-evidence-builder, appsych-sensation
- [x] calcbc2: calcbc-series-lab, calcbc-taylor-lab, calcbc-euler-logistic
- [x] hug2: aphug-model-studio, aphug-map-reader
- [x] macro1: apmacro-adas-lab, apmacro-multiplier-lab, apmacro-policy-chain
- [x] pcalc3: pcalc-poly-rational, pcalc-vectors-matrices
- [x] psych3: appsych-social-influence, appsych-stats-lab
- [x] hug3: aphug-borders-lab, aphug-city-lab
- [x] micro1: apmicro-cost-lab, apmicro-firm-market, apmicro-elasticity-lab
- [x] macro2: apmacro-reserves-lab, apmacro-forex-lab, apmacro-ppc-trade
- [x] micro2: apmicro-surplus-lab, apmicro-externality-lab, apmicro-factor-lab
- [x] macro3: apmacro-indicators-lab, apmacro-graph-studio
- [x] micro3: apmicro-game-lab, apmicro-graph-studio
- [x] chem3: chem-buffer-drills — already done: buffer-drills is the AP Chem Buffers page (rebuilt, integrated 2026-11-24); the queue listed it twice. A new calculation page (`buffer-calculations`, branch claude/tools-v2-chem3, 516c2320b) was built by mistake; parked, not integrated, offered to the owner as an optional extra
- [x] ochem3: ochem-reagent-roadmap, ochem-synthesis
- [x] anp2: anp-calculators, anp-word-roots
- [x] nremt3: nremt-formulary, nremt-reference-cards
Macro and micro groups never run at the same time (shared econ code, byte-identical builds).
