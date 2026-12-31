# Human Physiology (`humanphysiology`, `hph`): tools plan

Planned 2026-12-30 under "Planner" in `docs/college-courses-3-tools.md`. Seven picks, not eight. Two more are in reserve because no source opened shows students struggling with that exact idea.
Every patient is invented and says so. No tool asks for the reader's own numbers, names a dose or tells anyone what they have. Units follow the notes (mmHg; mL/min; mOsm/L).

## Status (builder and reviewer: one line per tool)
| Tool | State |
| --- | --- |
| 1 `blood-flow-lab` (free) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (model and all nine problem kinds redone over 18,000 problems, 0 disagreements; two fixes by the reviewer: the first cue sat on a knob, and solving "set it on the picture" never said the answer was right): `docs/tools-v2-blood-flow-lab-brief.md` |
| 4 `blood-pressure-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (circulation re-solved by the reviewer's own solver at 600 settings, 0.0 difference, and all seven problem kinds redone over 10,500 problems with 0 disagreements; one fix: the first cue covered the cut buttons at 1024 by 768): `docs/tools-v2-blood-pressure-lab-brief.md` |
| 2 `acid-base-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (model and all seven problem kinds redone over 3,500 problems and 7,242 Explore states, 0 disagreements; two fixes by the reviewer: the sentence ran ahead of the easing picture by up to 0.066 pH, and 77 of 500 `fit` problems named a first disorder the pH contradicted): `docs/tools-v2-acid-base-lab-brief.md` |
| 3 `lung-matching-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (the two-compartment lung written again by the reviewer and checked over 800 settings, and all seven kinds redone over 2,100 problems, 0 disagreements; one fix: the sentence named the final arterial PO₂ all through the animation): `docs/tools-v2-lung-matching-lab-brief.md` |
| 5 `heart-loop-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (heart redrawn by the reviewer; blue left atrium, mirrored valves, two-answer load problems and pictures that were not the problem's beat fixed; 4,200 problems redone, 0 disagreements): `docs/tools-v2-heart-loop-lab-brief.md` |
| 6 `loop-of-henle-lab` (Premium) | Built and redrawn 2026-12-31. Independent review 2026-12-31: **PASS** (two problem kinds could not be solved from their words and were rebuilt, the blood vessels' exchange corrected, cases start from a running loop; 0 disagreements after the fixes): `docs/tools-v2-loop-of-henle-lab-brief.md` |
| 7 `filtration-lab` (Premium) | Built and redrawn 2026-12-31. Independent review 2026-12-31: **PASS** (3,600 problems redone, 0 disagreements; four fixed "which arteriole" problems made endless, cases ease in, labels name the right kidney; no key depends on the afferent filtration fraction): `docs/tools-v2-filtration-lab-brief.md` |

**For the next builder of this course** (first builder, 2026-12-31). The forked `scripts/preview-humanphysiology.sh` needed the same two fixes as the other courses of this round: an empty `assets/path/humanphysiology.json` written before the build, and `build-paths` and `build-videos` allowed to stop without killing the run. Its published argument takes **chapter** ids (`blood-vessels`), not topic ids. The forked adapter (`HphTools`, `HphMath`, `HphCalc`, the Tool Studio and `LevlKit2`) needed no change at all: `T.mount`, `T.studioOf`, `s.task`, `s.hints`, `s.done`, `T.record` and `T.dataTable` all work as in Nutrition and Genetics. New shared drawings live in `humanphysiology/assets/tools/hph-body.js` (a heart that beats, lungs, six organs, an arteriole whose muscle thickens as it tightens, red cells, a round gauge); a tool page loads it with `"body": true` in `humanphysiology/data/pages.json` (the generator was given that one line). The sweep harness is `scripts/tools-v2/hph-sweep-lib.mjs`, forked from Introductory Psychology's with a `number()` helper for a typed answer; run it with `SITE=/tmp/prev-<slug>/site node scripts/tools-v2/<slug>-sweep.mjs 390,1440 [--dark|--reduced|--land]`.

## The picks, in build order

| # | Slug | Topic (also) | The one idea | Students struggle? | Teaches by doing? |
| --- | --- | --- | --- | --- | --- |
| 1, free | `blood-flow-lab` | `blood-flow-resistance` (`arterioles-blood-flow-control`, `regional-circulations`, `circulation-design`) | Organs sit side by side, so opening or closing one changes the total resistance and, through it, everyone else | Strong | Strong |
| 2 | `acid-base-lab` | `acid-base-disorders` (`buffers-henderson-hasselbalch`, `renal-acid-excretion`) | pH follows the ratio of bicarbonate to CO₂; the other organ moves its own value the same way to bring the ratio partly back | Strong for new doctors, fair for undergraduates | Strong |
| 3 | `lung-matching-lab` | `ventilation-perfusion` (`oxygen-transport`, `alveolar-gas-equation`) | Blood from good and bad alveoli mixes by oxygen content, so good alveoli cannot make up for bad ones | Strong for the parts, none found for the whole | Strong |
| 4 | `blood-pressure-lab` | `baroreceptor-reflex` (`venous-return`, `hemorrhage-shock`) | Pressure is output times resistance; the reflex moves both and wins back most of a change, not all of it | Strong for the parts, none found for the reflex | Strong |
| 5 | `heart-loop-lab` | `pressure-volume-loops` (`contractility-afterload`, `frank-starling`, `heart-failure`) | Filling, load and strength each move a different side of the loop | Thin | Strong |
| 6 | `loop-of-henle-lab` | `loop-of-henle-countercurrent` (`adh-urine-concentration`) | A small difference at every level, plus flow that turns back, adds up to a large gradient | Fair: teachers' reports, no scores | Strong |
| 7 | `filtration-lab` | `gfr-autoregulation` | A squeeze before the filter and a squeeze after it lower blood flow alike, but move the filter's pressure opposite ways | Fair, by one step of inference | Strong |

If time is short, build 1 to 4. In reserve: `breathing-pressures-lab`, `hormone-axis-lab` (end of this file).

What the words mean below. **Driven**: controls worked. **Opened**: page read, controls not worked. **Failed**: would not load, nothing claimed about it.
**Our own tools:** Calculators, Feedback loops and Membrane Potential Lab were opened live. A&P Graph reader and Predict the change, Biochemistry Oxygen Binding and Buffer, and College Physics Circuit Lab are Premium, so they were
opened from this checkout with the lock switched off in the test browser, as our own sweep scripts do. One knob was moved with the keys on the A&P screens; the last three were looked at, and the Oxygen Binding brief was read.

## 1. `blood-flow-lab` (free)
**Evidence, strong.** [A survey of 348 medical, nursing and biology students](https://pubmed.ncbi.nlm.nih.gov/23464839/) (abstract read): 95 to 99% were wrong on what more resistance does to flow, 69 to 73% on parallel resistance and removing a limb, 80 to 98%
on left against right output. Lectures did not help most of these. [Versteeg 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7409498) (read): 161 first-year medical students got 34 to 36% on flow, pressure and resistance before a text and 57 to 59% after it.
[The Leiden interviews of written answers](https://scholarlypublications.universiteitleiden.nl/access/item%3A3146443/view) (156 students, read; no percentages) name the wrong ideas to aim at: blood splits evenly, all of it takes the easy path, total flow stays the same when a
branch closes, a narrowing acts only on the spot. [Breckler 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3671653) (read): about 7% first knew that half the radius means 16 times the resistance.
**Check 2, strong.** Closing one gate and seeing the other five organs gain is hard to believe on paper.
**Existing tools.**
- a. [zmondai circulation simulator](https://zmondai.com/p/vrc.html): driven (resistance 1.5 to 1.9, then 30 steps: pressure went from 124/98 to 142/118). Our College Physics Circuit Lab: opened. No free tool with organs in parallel turned up.
- b. Smart: zmondai shows blood really shifting between artery and vein, beat by beat. Circuit Lab numbers every branch.
- c. To fix: zmondai has one resistance for the whole body, nine small graphs and terse labels. Circuit Lab has a battery that never changes its push; a heart is not that.
- d. Ours: six organs on one supply, and a switch for what stays the same, the pressure or the heart's output.

**Picture.** A body cut open as a loop: heart, one large artery, six organs side by side (brain, heart muscle, kidneys, gut, muscle, skin and the rest), veins, and the lungs in line, so that all the blood passes them. Red cells move at the true relative flow.
**Main control.** Drag the arteriole of any organ open or shut (radius 0.6 to 1.6 times rest, or closed). **Quiet choice.** "Hold the pressure" or "Hold the output".
**What moves.** Cells crowd or thin out in each branch, the pressure gauge, a bar for total resistance. The lungs' flow always equals the heart's.
**Presets.** Rest; a meal (gut opens); running (muscle opens wide); a clamp on one leg; everything squeezed a little.
**Test yourself.** Flow after a change of radius; radius needed for a flow; total resistance of branches; does the total rise or fall when a branch closes; share of output to an organ; who gains and who loses; flow through the lungs.
**Model.** G = flow ÷ (P − 3), G scales with radius⁴, TPR = 1 ÷ ΣG. Checked here with 5.0 L/min at 93 mmHg (brain 750, heart 250, kidneys 1000, gut 1400, muscle 1000, rest 600 mL/min): TPR 18.0; muscle closed gives 22.5, so 4.0 L/min at
held pressure or 116 mmHg at held output; muscle radius × 1.5 gives TPR 9.9, so 9.1 L/min, or 53 mmHg. The builder must source the organ flows and match the numbers in the `regional-circulations` notes. Simplified: steady flow, no autoregulation, no reflex (tool 4).
**Nearest LevlPrep tool.** A&P Predict the change, Arteriole: one arteriole, end pressures fixed, "Radius × 1.3, resistance × 1/2.9". It is good, so the fourth power is not our main idea here. Nothing there has a second organ.

## 2. `acid-base-lab`
**Evidence, strong for new doctors.** [Audit of 120 participants](https://pmc.ncbi.nlm.nih.gov/articles/PMC11687335/) (junior doctors, read): 83% named acidemia or alkalemia and 82% told respiratory from metabolic, but 47% judged compensation rightly. [A second, 55 doctors](https://pmc.ncbi.nlm.nih.gov/articles/PMC12317739/) (read): 68%, and 42% for
compensation. [Leehey and Daugirdas](https://pmc.ncbi.nlm.nih.gov/articles/PMC4792613) (review, read) report that fellows ranked acid-base the hardest part of nephrology. For undergraduates only a teachers' statement was found
([Physiological Society abstract](https://www.physoc.org/abstracts/teaching-acid-base-homeostasis-using-human-patient-simulation/), read). So the tool aims at compensation, not at naming the first disorder.
**Check 2, strong.** The student is the organ that answers, and feels that it can go too little, enough or too far.
**Existing tools.**
- a. [Grogono's sea level diagram](https://acid-base.com/sea-level-diagram): driven (dragged to PCO₂ 75, base excess −5.9: pH 7.10, with a sentence naming both parts). Our Biochemistry Buffer Lab: opened.
- b. Smart: every point on the map gets a plain sentence, and the shaded zones show what bodies really do.
- c. To fix: base excess, which most physiology courses do not use; no lungs or kidneys; no time; the point jumps to a disorder without a cause. Buffer Lab is a closed beaker, where CO₂ cannot leave.
- d. Ours: first a cause strikes, then the student moves the organ that answers, and sees when the two values fit one disorder and when they need two.

**Picture.** An open torso: lungs blowing off CO₂ on the left, a kidney holding or making bicarbonate on the right, and between them a balance whose tilt is the pH. A small map (bicarbonate against pH, as in the notes) keeps the path.
**Main control.** The answering organ's value: breathing for a metabolic cause, the kidney for a breathing cause. **Quiet choices.** The cause and its size; "first hours" or "after days".
**What moves.** CO₂ leaves with each breath, bicarbonate crosses the tubule, the balance tips and comes partly back; the expected range is a soft band that appears after the first try.
**Presets.** Diarrhea; untreated diabetes; long vomiting; slow breathing after a sedative; a week at altitude. No values from real people.
**Test yourself.** pH from the two values; name the first disorder; expected answer of the other organ; does the answer fit, or are there two disorders; hours or days; anion gap, high or normal; which organ is answering.
**Model.** pH = 6.1 + log₁₀(HCO₃⁻ ÷ (0.03 × PCO₂)); the notes' expected answers: 1.5 × HCO₃⁻ + 8 ± 2; + 0.7 mmHg per mmol/L; 1 and 4 (up), 2 and 4 to 5 (down) mmol/L per 10 mmHg. Checked: HCO₃⁻ 12 with PCO₂ 40 gives 7.10, with the expected 26
gives 7.29; PCO₂ 60 gives 7.26 in the first hours (26) and 7.35 after days (32). Accept 3.5 or 4 for chronic respiratory acidosis, as the notes do. The original papers behind these rules were not opened (PubMed failed twice): the builder should.
**Nearest LevlPrep tool.** A&P Predict, Breathing: rate to CO₂ to pH, one direction, no kidney answer. A&P scenarios give arrows without numbers. **Care:** "?" says that a blood gas alone is not a diagnosis.

## 3. `lung-matching-lab`
**Evidence, strong for the parts.** [About 700 undergraduates](https://www.sciencegate.app/document/10.1152/advances.1999.277.6.s127) (abstract read): nearly 90% held a wrong idea of how arterial PO₂ and hemoglobin saturation relate, 66% thought raising alveolar oxygen lowers alveolar CO₂, about 60% were wrong on how rate and
depth change. No study of V/Q itself was opened; engineering students' reports about a teaching model turned up in the search and were not used.
**Check 2, strong.** Two alveoli and one mixing vessel show why the average of 130 and 50 mmHg is not 90.
**Existing tools.**
- a. [UF simplified alveolar gas equation](https://vam.anest.ufl.edu/websims/AGE/AGE_JS/AGE_JS.html): driven (inspired oxygen 0.21 to 0.29: alveolar PO₂ 100 to 160, saturation 98 to 100%). [Johns Hopkins gas exchange lung model](https://oac.med.jhmi.edu/LungModel4.2/), the best match by its description (V/Q, shunt, diffusion): failed, withdrawn
because it needs Java. Our Oxygen Binding Lab: opened.
- b. Smart: UF makes each term of the equation the control for that term, and marks the point on the curve as it moves.
- c. To fix: UF treats the lung as one perfect alveolus, "arterial equals alveolar", which is just the idea that fails here, and shows an equation, not a lung.
- d. Ours: block the air or the blood of one half, see what each half sends on, and try to rescue it with oxygen.

**Picture.** Two large alveoli, each with its airway and its capillary, joined into one vein. Red cells arrive dark, leave bright or not, and mix in a vessel at the bottom. The saturation curve stands beside it with three points: good half, bad half, mixture.
**Main control.** The airway of the left half, open to shut. **Quiet choices.** The blood of that half; room air or pure oxygen.
**What moves.** Air, cells, their color, the three points. The good half creeps along the flat top of the curve while the bad half slides down the steep part.
**Presets.** Matched; mucus plug (shunt); half shut airway; clot (dead space); standing lung, top and bottom.
**Test yourself.** Content from hemoglobin, saturation and PO₂; mix two streams; PO₂ of the mixture from the curve; shunt fraction; will pure oxygen help much; high or low V/Q from alveolar gases; dead space or shunt.
**Model.** Each half solves V/Q × (PIO₂ − PAO₂) = 8.63 × (end capillary content − venous content), with Hill saturation and content = 1.34 × Hb × S + 0.003 × PO₂. A first version run here (P50 26.8, n 2.7, Hb 15, venous 40 mmHg) gave PAO₂ 101 at V/Q 0.84, 69 at 0.4,
135 at 3, near the notes' 100, and 130 at 3. Mixing 120 and 50 mmHg gives 65, not 85. A 30% shunt gives 63 on air and only 107 on pure oxygen; a half with V/Q 0.1 goes from 45 to 230, so oxygen helps low V/Q but not shunt. The builder must use the course's own P50 (27) and source the CO₂ side, which
was only a rough line here. Simplified: two halves, not a spread; venous blood held constant; hypoxic narrowing off, named under "?".
**Nearest LevlPrep tool.** Oxygen Binding Lab: one air sac, unloading in muscle, curve shifts. We link to it for shifts and do not rebuild them. Calculators, Breathing: tidal volume, rate and dead space, already good, so left out.

## 4. `blood-pressure-lab`
**Evidence, strong for the parts, none for the reflex.** The studies under tool 1 cover output, resistance and pressure. For loops: [a test of 210 high school and college biology students](https://doi.org/10.1187/cbe.21-04-0092) (read) found feedback items harder when the condition had to be turned round
and when the link was indirect; both happen here (pressure falls, so sensors fire less, so the heart goes faster). [Fifteen faculty](https://pmc.ncbi.nlm.nih.gov/articles/PMC5002438) (read) rated the sensor and the control center the hardest parts of homeostasis. A published e-learning class on this reflex reports only satisfaction.
**Check 2, strong.** Cutting the reflex and repeating the same bleed shows what it was doing, which no healthy person can feel.
**Existing tools.**
- a. zmondai (above): driven, no reflex. Our A&P Feedback loops: opened, one loop at a time, parts light in order; its baroreceptor loops are for ordering cards. No free working reflex simulator turned up; the builder should try once more (the search budget was spent).
- b. Smart: zmondai lets you change volume, resistance or strength and see all pressures settle. Our loops light the part that is acting.
- c. To fix: in zmondai nothing ever answers. In our loops the value always comes home, and no number shows that the correction is partial.
- d. Ours: a push, an answer over seconds, and the same push again with one link cut.

**Picture.** An invented person on a tilt table with a glass chest and neck: carotid sensors firing as pulses along a nerve, the brainstem, nerves to the heart and to the arterioles, blood pooling in the legs. A strip chart of pressure runs beside it.
**Main control.** The push: tilt, bleed, or a squeeze of all arterioles, by one knob. **Quiet choice.** Cut one link (sensor nerve, heart nerves, vessel nerves).
**What moves.** Pulses thin out or crowd, the heart speeds or slows within a beat or two, arterioles close over 5 to 20 seconds, the trace dips and climbs most of the way. A faint second trace shows the run with the reflex off.
**Presets.** Stand up; lose 500 mL; a drug that opens arterioles; the same after the nerves are cut; high pressure for months (the set point has moved).
**Test yourself.** Mean pressure from output and resistance; firing up or down; which of rate, strength and resistance the reflex moved from before and after numbers; size of the correction and gain; which link is cut; what a reset sensor does.
**Model.** MAP = HR × SV × TPR + venous pressure; the notes' gain: a 36 mmHg fall held to 9 is a gain of 3. Firing is a sigmoid from about 60 to 180 mmHg. Vagal effects within a beat, sympathetic ones 5 to 20 s. Trap found here: the notes' standing example (rate 60 to 78, stroke volume 80 to 56, mean pressure 90 to **92**) is not what a gain of 3 at heart level gives.
Without the reflex, 60 × 56 mL at the old resistance gives 63 mmHg; a gain of 3 brings that to about 83. The neck sensors sit above the heart when standing, so they read low; model that height or keep tilt numbers separate, and never print both as one case. Gains and time constants must be sourced.
**Nearest LevlPrep tool.** Feedback loops (order of parts) and Predict (arrows for `standing-up`, `hemorrhage-l4`, `carotid-pressure`). Neither has size, time or a cut link. **Care:** no advice on fainting or blood pressure medicine.

## 5. `heart-loop-lab`
**Evidence, thin.** [Hopper 2018](https://scholarworks.indianapolis.iu.edu/server/api/core/bitstreams/df4db868-4231-4e88-8a25-37c94f72e865/content) (read): the authors saw in earlier exams that medical students often lacked an adequate grasp of these loops, and expect most to miss the lost upright sides in leaking valves; no scores
from before. After their exercise 175 students averaged 79% on matched items. The makers of [CLabUZH](https://pmc.ncbi.nlm.nih.gov/articles/PMC3041719) give no data on difficulty.
**Check 2, strong.** The loop is a path of a beating chamber; it means nothing until the point and the ventricle move together.
**Existing tools.**
- a. [Columbia Heart Simulator](https://ccnmtl.columbia.edu/projects/heart/sim.html): opened; its page shows four sliders, a loop and a lower, same or higher exercise, but the simulator itself failed (the link now leads to another site). [Cornell Cardiosimulator](https://cardiosimulator.bme.cornell.edu/examples/): opened, recordings of a download. zmondai: driven, its loop is a
thumbnail.
- b. Smart: Columbia asks for a prediction on five values and keeps the old loop faint behind the new one.
- c. To fix: no heart in view, abstract sliders side by side, exercise text that says what to look for; Cornell has a wall of traces.
- d. Ours: the student grabs the loop itself by the side that each influence moves, and the drawn heart obeys.

**Picture.** A left ventricle cut open, valves working, beside its loop on the same volume scale: the wall's inner edge and the point on the loop move as one.
**Main control.** One influence at a time, by a handle on the loop: the right edge (filling), the top (aortic load), the tilt of the end line (strength). The old loop stays faint.
**What moves.** The heart beats, valves open and close at the corners, blood moves; the ejected volume fills a glass.
**Presets.** Rest; more filling; high aortic pressure; adrenaline; weak heart; leaking mitral valve.
**Test yourself.** Read EDV, ESV, SV and ejection fraction; which valve moves at this corner; which influence changed; new stroke volume from E and V₀; stroke work; put the four phases in place; which valve fault.
**Model.** ESV = V₀ + P ÷ E, as in the notes (E 2.0, V₀ 10: 90 mmHg gives 65 mL, 120 gives 50, E 3.0 at 120 gives 70). For linked changes, P = Ea × SV: with Ea 100 ÷ 70 and EDV 120, E 2 gives SV 64 at 92 mmHg; EDV 150 gives 82 at 117; E 3 gives 75 at 107; E 1.2 gives 50 at 72; Ea 2 gives 55 at 110.
Show under "?" that "same at first, then EDV rises" (the notes' table) is not in the simple model. The filling curve and all valve cases need sourced parameters.
**Nearest LevlPrep tools.** A&P Graph reader, Heart: the pressure trace over time with a beating heart, nothing to change; it also has one fixed loop to read. A&P Predict, Heart: filling to stroke volume, no loop, load or strength.

## 6. `loop-of-henle-lab`
**Evidence, fair.** [Grow the Gradient](https://qubeshub.org/publications/2581/?v=1) (page read): the authors list wrong ideas they expect (salt and water leave everywhere along the loop, urine is made concentrated in the loop) and say students got stuck on the sums; 92 students gained no more from their board game than from a lecture.
[Katz 1998](https://scispace.com/pdf/some-teaching-tips-on-the-mechanisms-of-urinary-1og6e5odrx.pdf) (read) says why the climb from small steps frustrates students, and warns that the usual stepwise model is flawed. No scores in either. The null result matters: moving pieces and doing sums by hand is not enough.
**Check 2, strong.** The gradient is made by repeating two moves. The machine does the arithmetic; the student decides the moves.
**Existing tools.**
- a. [NetLogo Kidney Reabsorption](https://ccl.northwestern.edu/netlogo/models/KidneyReabsorption): driven (set up and run: 27 of 100 water and 28 of 300 salt taken up when stopped). Grow the Gradient: rules read, a printed board game. No free working multiplier turned up in two searches.
- b. Smart: NetLogo shows water and salt with separate chances to leave. The game splits the process into "pump" and "flow".
- c. To fix: NetLogo has one straight tube, so no turn, no neighbor and no gradient. The game needs a table, cards and mental sums.
- d. Ours: pump and flow alternate under the student's thumb, the tissue colors with depth, and any one feature can be taken away.

**Picture.** A wedge of kidney from cortex to tip with one loop drawn in it, pumps on the way up, water channels on the way down, the tissue tinted by saltiness, a collecting duct beside it.
**Main control.** One lever: pull for "pump", release for "flow"; hold it to run. **Quiet choices.** Loop length; pumps on or blocked; water let through the rising limb (a "what if").
**What moves.** Salt crosses out, water follows out of the other limb, fluid moves on by a step, the tint deepens from the tip.
**Presets.** Fresh start; short loop; long loop; pumps blocked (what a loop diuretic does, no dose); fast blood flow washes it out; ADH off, dilute urine.
**Test yourself.** Next step at one level; what leaves this limb; highest value after n rounds; which change flattens the gradient; urine with and without ADH; where in the loop is the fluid most dilute.
**Model.** The notes' two moves: a 200 mOsm/L step at each level, then flow by one box of new 300. Code here gives the notes' own numbers for two levels (400/200, then 500 and 350/150). **Trap:** left running, it does not stop at 1200: the tip settles at 300 + 200 per level (1100 with 4, 1500 with 6), and with a step of 100 and six levels at 900.
Flow leaving at the top also returns to 300 there, not the 100 of a real loop. So the builder adds the loss to blood vessels and collecting duct, sourced, and tunes to the notes' 1200 and 100. "?" must say what Katz says: the real inner medulla has no pump in its thin limb, urea does about half, and this part is still argued.
**Nearest LevlPrep tool.** A&P Predict, Kidney: ADH, water channels and urine, very good, with the salty tissue taken as given. Ours explains where it comes from. A&P's nephron osmolarity graph is only read.

## 7. `filtration-lab`
**Evidence, fair, by inference.** No study of students on arterioles and GFR was found in two searches. What was opened: the Leiden answers (tool 1) show students who think a narrowing acts only on the spot and leaves the pressure upstream alone, which is exactly why an efferent squeeze surprises.
[A 2026 meeting abstract](https://julnet.swoogo.com/iamse2026/session/4198990/filtering-out-the-confusion-in-renal-physiology-a-physical-model-innovation) (read): quiz means went from 73% (2024) to 81% (2025) after a physical model of the two arterioles came in, different years, no control group.
**Check 2, strong.** Two taps and one leak; the hand learns it in a minute, and the table in the notes has 16 entries to memorize.
**Existing tools.**
- a. None that works was found online. [A model corpuscle for class](https://visualize.jove.com/40493906) (page read) and the model above are physical. Our A&P Calculators, Kidney: opened.
- b. Smart: a physical model lets you squeeze before or after the filter and see the drip change.
- c. To fix: a model in a room has no numbers and cannot show protein getting crowded. Our calculator starts from urine and plasma numbers and shows no pressure.
- d. Ours: two arterioles to squeeze, with flow, pressure, drip and protein in one picture, including the point where a hard efferent squeeze turns against you.

**Picture.** One glomerulus, large, as a ball of clear vessels in its cup: blood in on one side, out on the other, clear drops through the wall, proteins crowding toward the exit, a tube below that fills.
**Main control.** Squeeze or open the efferent arteriole; the afferent is its twin. **Quiet choice.** Arterial pressure, with autoregulation on or off.
**What moves.** Cells slow, the ball swells or slackens, drops come faster or slower, proteins crowd.
**Presets.** Rest; afferent squeezed; efferent squeezed a little; efferent squeezed hard; ureter blocked; low blood protein.
**Test yourself.** Net pressure and GFR; which arteriole changed, from flow and GFR; filtration fraction; filtered load; what happens to flow, pressure, GFR and fraction (same, up, down); new GFR after a pressure change.
**Model.** Two resistances in series around a leaking capillary; filtration along it with protein concentrating (Landis and Pappenheimer oncotic pressure); solved for the glomerular pressure. Tuned here to 55 mmHg, plasma flow 600 and GFR 120 mL/min: efferent radius × 0.9 gives GFR 146, × 0.8 gives 148, × 0.7 gives 119, × 0.5 gives 43, so it rises and then falls,
as the notes say. Fraction 0.20, 0.30, 0.39, 0.44, 0.49. Afferent × 0.9 gives 66: too sharp a fall to call typical, so give the handles a narrow range, source Kf and the pressures, and compare with animal data. Its fraction also falls (0.20 to 0.14) where the notes' table says "about the same": the builder must settle that with a source and, if the notes are too simple, tell the lead.
**Nearest LevlPrep tool.** Calculators, Kidney: clearance as a volume of plasma, already good; so clearance is not a tool here. A&P's `ur-afferent-constricts` and `ur-efferent-constricts` give arrows only.

## Reserve (build only if better evidence turns up or the lead wants an eighth)
- `breathing-pressures-lab` (`ventilation-pressures`, `lung-compliance-surfactant`, `spirometry-airway-resistance`). Idea: chest moves first, pressure falls, air follows, and flow stops when the pressures are equal. Evidence is indirect: in [2,445 written answers](https://lifescied.org/doi/10.1187/cbe.20-01-0003) (read) the commonest wrong idea was that high
pressure, not a difference, drives flow, and about 30% of upper division students still reasoned below the top level at the end of term. But the items were about blood and sap, not air. Hopkins [Statics Lab](https://oac.med.jhmi.edu/res_phys/StaticsLab/Open20.html) (driven, 20% and 80% of capacity) is still images; its Disease States lab (opened) is a picture set.
Sums tried: 0.5 L in a 4 s cycle, compliance 0.2 L/cmH₂O, resistance 2 cmH₂O·s/L gives alveolar −0.8 and pleural −5 to −7.5 cmH₂O; stiff lungs reach −15 with the same alveolar pressure; narrow airways (8) need −3.1.
- `hormone-axis-lab` (`hypothalamus-pituitary-axes`, `thyroid-hormones`, `adrenal-cortisol-stress`). Idea: read two hormones together to find the broken gland; a "normal" TSH can be wrong. Evidence is general (feedback items with turned round conditions are harder, tool 4). A&P Feedback loops and Predict already hold the thyroid and cortisol loops and gland removal, with arrows.

## Considered and dropped
| Candidate | Why |
| --- | --- |
| Membrane potential against ion gradients | Cell Biology's Membrane Potential Lab (opened live) does both halves well: channels, gradients, Nernst, Goldman, driving force. **Link to it** from `resting-potential-ghk`, `nernst-equilibrium-potential` and `driving-force-conductance` |
| Action potential phases | A&P Graph reader, Axon, and AP® Psychology's Neuron. Link |
| Oxygen curve shifts | Biochemistry's Oxygen Binding Lab. Link from `oxygen-transport`. What it lacks, content and mixing, is tool 3 |
| Clearance | Calculators, Kidney, shows it as a volume of plasma. No evidence of difficulty found. Link from `renal-clearance` |
| Alveolar ventilation, rate and depth | Students do struggle (tool 3's source, about 60%), but Calculators, Breathing, and Predict, Breathing, cover it. Link from `alveolar-ventilation` |
| Length and tension | A&P Graph reader, Sarcomere, is as good as we would make it. Link from `length-tension-force-velocity` |
| Force and velocity | One search found no study of students, and the notes' equation with a few questions carries it |
| Menstrual cycle hormones | One search found no study of students' difficulty, only case studies and quizzes. A&P has the 28 day graph and the feedback loops. Dragging a day along four curves is reading, not doing |
| Buffers | Biochemistry's Buffer Lab and AP® Chemistry's. The open system is in tool 2 |
| ADH and urine | A&P Predict, Kidney. Link from `adh-urine-concentration` |
| Venous return curves | [The simulator's paper](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10981291/) (read) has no student data, and the free tool exists |
| Fed and fasted states | Biochemistry's Fuel Map Lab |

## Limits of this plan, and for the next builder
- Searches: 25, the whole budget. "Abstract read" means the full paper was not. Most pages were read through a page reader that summarizes, so open a source again before quoting a number on a page.
- VisualizeBiology refused the cloud browser (403) and was left alone; other plans name it as having body simulators, so a builder should look at it in an ordinary browser before tools 3, 4, 6 and 7.
- The numbers marked "here" come from short throwaway scripts, to show that each idea works and where it breaks. They are not sourced models; sourcing is each builder's first job.
- Tools 1 and 4 share a heart, vessels and gauges, and tools 6 and 7 a kidney: build each pair with one builder. Tool 1 has no reflex and says so; tool 4 has no single organs.
