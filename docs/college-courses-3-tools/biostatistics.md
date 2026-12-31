# Biostatistics (`biostatistics`, `bst`): tools plan

Planned 2026-12-30 under "Planner" in `docs/college-courses-3-tools.md`. Eight picks; 1 to 6 are built, 7 and 8 were dropped on 2026-12-31 (see Status).
All patients, animals and studies in the tools are invented and "?" says so. No tool asks readers about their own health.

## Status (builder and reviewer: one line per tool)
| Tool | State |
| --- | --- |
| `survival-lab` | Built 2026-12-31. Independent review 2026-12-31: **PASS**, no fixes needed (KM, median, shortcuts and expected share re-implemented and about 2,200 problems re-solved with 0 disagreements; sweep 748 checks and 11 tests pass). Brief: `docs/tools-v2-survival-lab-brief.md` |
| `true-n-lab` | Built 2026-12-31. Independent review 2026-12-31: **PASS**, no fixes needed (its table simulated again from scratch and reproduced cell by cell; 1,272 problems re-solved with 0 disagreements; sweep 1,004 checks and 10 tests pass). Brief: `docs/tools-v2-true-n-lab-brief.md` |
| `shuffle-lab` | Built 2026-12-31. Independent review 2026-12-31: **PASS**, no fixes needed (every deal of all five examples enumerated again and matched to the digit; 2,400 problems re-solved with 0 disagreements; sweep 2,160 checks and 9 tests pass). Brief: `docs/tools-v2-shuffle-lab-brief.md` |
| `odds-lab` | Built 2026-12-31; independent review 2026-12-31: **PASS** (all seven kinds redone over 2,800 problems, 0 disagreements; two fixes by the reviewer: the labels, pills, pegs and line ran ahead of the birds, and a wrong-answer reason that answered another question). Brief: `docs/tools-v2-odds-lab-brief.md` |
| `cutoff-lab` | Built 2026-12-31. Independent review 2026-12-31: **PASS** (4,000 problems solved again; one key and one kind of feedback fixed). Brief: `docs/tools-v2-cutoff-lab-brief.md` |
| `many-tests-lab` | Built 2026-12-31. Independent review 2026-12-31: **PASS** (3,500 problems solved again, no wrong key; two small faults fixed). Brief: `docs/tools-v2-many-tests-lab-brief.md` |
| `f-ratio-lab`, `interaction-lab` | **Dropped 2026-12-31** (lead's decision): the evidence that students struggle is thin for the first and mixed for the second, where a study found moving graphs no easier. Their plans stay below in case better evidence turns up |

All six picks that stand are built. `cutoff-lab.js` has rendered people with dyed shirts and an outline, and a ROC curve; `many-tests-lab.js` has drawers, stakes under a beam, a field of 100 plants, and real buttons laid over a canvas.

**For the next builder.** The forked adapter works unchanged (`BstTools.mount`, `BstMath.<camelSlug>`, records, page events `biostatistics-*`; compared line by line with Introductory Psychology's). `BstCalc` (t, chi-square,
normal, log-rank, pooled t) is already on every tool page: use it, do not write statistics again. Fixed: `scripts/preview-biostatistics.sh` (it stopped on an unpublished course and named a Genetics chapter) and the Genetics
words in `biostatistics/data/pages.json`. Preview: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-biostatistics.sh survival-analysis,study-design`; its lines about `build-paths` are harmless. Sweeps share
`scripts/tools-v2/bst-sweep-lib.mjs`. `K.handle`'s `keys()` must return a value, not null, or arrows and space scroll the page. `survival-lab.js` has code to copy: walking, sitting and leaving people from the cast strips, a stone wall. `true-n-lab.js` has plants, fish, mice and lab things drawn on canvas, a layout that fits any number of boxes and things, and trays that fill with 100 studies.
`shuffle-lab.js` has a pile of tiles on a scale with gates, things that fly from place to place, and one shared pile code for counted and exact results. The preview needs the tool's own chapter in its list (`assumptions-nonparametric`, `rates-risk-screening`), or the page is not built. With motion off, call `jump()` in `layout()` and `run()`, or a resize leaves old sizes. `odds-lab.js` has two flocks (gulls, terns, ducks) that sit down, fly in and leave, one bird size for both groups, a log ruler with pegs, and four knobs over two tabs.
A full sweep of one tool takes 15 to 25 minutes: run it in the background, `--reduced` is about four times as fast. Commit the shared `scripts/lib/course-homes.json` with your own entry only (`git update-index --cacheinfo`), others edit it too.

## The picks, in build order
| # | Slug | Topic (also) | The one idea | Students struggle? | Teaches by doing? |
| --- | --- | --- | --- | --- | --- |
| 1, free | `survival-lab` | `kaplan-meier` (`censoring-life-tables`, `log-rank`) | Someone who leaves makes no step, but makes every later step bigger | Strong | Strong |
| 2 | `true-n-lab` | `randomization-replication` (`nested-random-effects`) | n counts what got the treatment, not what was measured | Strong | Strong |
| 3 | `shuffle-lab` | `permutation-tests` (`p-value-meaning`, `p-value-misreadings`) | A p-value is how often chance alone does this well | Strong | Strong |
| 4 | `odds-lab` | `odds-odds-ratio` (`risk-ratio-difference`, `cohort-case-control`, `logistic-odds-ratios`) | One odds ratio means a smaller and smaller risk ratio as the outcome gets common | Strong | Strong |
| 5 | `cutoff-lab` | `roc-likelihood-ratios` (`sensitivity-specificity`, `predictive-values`) | Moving the line trades missed cases for false alarms; only a better test cuts both | Good; thin for the cutoff itself | Strong |
| 6 | `many-tests-lab` | `multiple-testing` (`p-hacking-reproducibility`, `post-hoc-planned`) | Look often enough and chance hands you a "finding" | Fair | Strong |
| 7, dropped | `f-ratio-lab` | `anova-idea` (`anova-table-f`) | F weighs the gaps between groups against the scatter inside them | Thin | Strong |
| 8, dropped | `interaction-lab` | `interaction-effects` (`two-way-anova`, `blocking-factorial-designs`) | An interaction is a gap that changes, and a main effect can hide it | Fair | Good, with a warning |

**Source used by several picks.** Windish, Huot and Green 2007, JAMA, [full text](https://biostat.jhsph.edu/courses/bio624/misc/JAMA%20Biostatistical%20Knowledge_1010.pdf), results table read through a page summary: 277 medicine residents in Connecticut, about 41% right
overall. Right by item: Kaplan-Meier 10.5%, confidence interval with significance 11.9%, Cox regression 13.0%, power 30.3%, odds ratio in a regression 37.4%, plain odds ratio 39.0%, when to use ANOVA 47.3%, sensitivity and
specificity 56.7%, meaning of P < .05 58.8%, relative risk 81.6%. They are doctors in training, not undergraduates; about 69% had some training in biostatistics.

What the words below mean. **Driven**: controls worked in the cloud browser. **Opened**: seen, not driven. **Failed**: did not load. Sources were read as page summaries unless noted.

## 1. `survival-lab` (free)
**Evidence, strong.** Windish: 10.5% could read a Kaplan-Meier result, the lowest score of all items. One item, so it does not say which part fails.
**Existing tools.**
- a. [Kaplan-Meier Explorer](https://dmccreary.github.io/public-health/sims/kaplan-meier-explorer/main.html), McCreary: driven (censoring 20 to 25 to 50%). [Survival Curve Builder](https://cttir.github.io/tutorials/shiny/11-survival-curve-builder.html), CTTIR: opened; the app
  itself must be run in R, the page has one row picker. Coatless Survival Analysis Visualizer: failed.
- b. Smart: two groups, median lines dropped to the axis, ticks for censoring; the second says in words that a censored person changes the next denominator.
- c. To fix: every slider move draws new random people, so the medians jump (A went 28.8, 22.6, 33.7 months) and the effect of censoring cannot be told from luck. No single patient is ever seen.
- d. Ours: the same ten patients stay; the student changes what happened to one of them and sees which steps move and why.

**Picture.** A riverside path, time from left to right, ten people walking it, each on a lane. An event: the walker stops at a drawn marker. Censored: the walker turns off through a gate and is lost to sight. Above, on the same time scale, a
stone staircase is the curve; each step's height is cut from it as the event happens.
**Main control.** Drag one walker's end along the lane; tap it to switch event or left early. **Quiet.** Play time; tab 2.
**Moves.** Walkers, the step, the share "4 of 5 get past", the number at risk.
**Presets.** The kidney stones of the notes (0.900, 0.675, 0.540, 0.405; median 13 months); one leaves early (before and after an event); nobody leaves (the curve is the plain share); median not reached; drop the leavers (the wrong way, shown
beside the right one).
**Tab 2, Two groups** (own idea): at each event, expected against observed; the log-rank piles grow. Presets: apart, crossing curves (log-rank sees little), late gap from three people.
**Test yourself.** Next step's height; read share at a time; median or "not reached"; number at risk; what one departure changes; which shortcut was used and which way it errs; which curve belongs to these patients.
**Model.** S(t) = product of (1 − d/n); events before censored times on a tie; log-rank with the hypergeometric variance. The notes' worked table is the test case. Simplified: leaving has nothing to do with the outcome; say so, it is the assumption that matters.
**Nearest LevlPrep tool.** None on survival data (searched all courses' tool scripts for Kaplan, survival curve). **Care:** events are a new kidney stone, relapse, a hatched egg, a dead battery; no counting of dying patients.

## 2. `true-n-lab`
**Evidence, strong.** Undergraduates: Deane and others 2014, [BEDCI](https://pmc.ncbi.nlm.nih.gov/articles/PMC4152214/), 580 biology students; one independent sampling item was the hardest, 24.1% right before and 37.9% after teaching, the other stayed near half. The article does not
describe their wrong ideas. Scientists: Lazic and others 2018, [PLoS Biology](https://pmc.ncbi.nlm.nih.gov/articles/PMC5902037): of 200 animal studies 46% counted the wrong unit, 32% did not say enough, 22% were right.
**Existing tools.** a. None found in two searches (they returned papers, R packages and sample size apps). Opened: Mayo [Sample Size Matters](https://rtools.mayo.edu/size_matters/), menu only, no clusters. So rule 10 rests on the ideas in Lazic's three tests: dealt separately, treated separately, no
influence on each other. c. Nothing to fix. d. Ours: nothing works, and yet the wrong n finds an effect one time in three.

**Picture.** A greenhouse with growth chambers, plants inside, lamps that differ a little from chamber to chamber (the light is seen). The treatment is a pack put on whole chambers and does nothing.
**Main control.** How the same 60 plants are spread: 1, 2, 3, 5, 15 or 30 chambers a side. **Quiet.** How different chambers are (share of the scatter between chambers, 0 to 0.5).
**Moves.** Plants grow, the two answers appear side by side (count plants, count chambers); "Run 100 times" drops a mark for each run in two trays and false alarms light up.
**Presets.** One chamber each; five each; one plant per chamber; chambers all alike; fish in tanks; mice in litters.
**Test yourself.** What is n (random stories: litters, wells, tanks, classrooms, repeated readings of one person); average first, then t; choose which design to pay for; can this design be tested at all; biological or technical replicate; find the slip in a methods text.
**Model.** value = chamber effect + plant effect, both normal; ICC = between ÷ total; pooled t on plants against t on chamber means. Planner's simulation, 1,500 runs each, α = 0.05, 30 plants a side, false alarms when plants are counted:

| Chambers a side | ICC 0 | ICC 0.1 | ICC 0.3 |
| --- | --- | --- | --- |
| 1 | 5% | 33% | 61% |
| 2 | 6% | 21% | 45% |
| 5 | 6% | 12% | 24% |
| 30 | 5% | 5% | 6% |

Counting chambers stays near 5% throughout; with one chamber a side there is no test. The builder reruns this with more runs. ICCs are teaching values.
**Nearest LevlPrep tools.** Statistics Design randomizer (opened): deals treatments to plants in rows and compares designs; every plant is a unit there. AP® Biology Design drills (brief read): more plants, never plants inside a box.

## 3. `shuffle-lab`
**Evidence, strong.** Windish: 58.8% knew what P < .05 means. For this method: Tintle and others 2012, [SERJ](https://www.stat.auckland.ac.nz/%7Eiase/serj/SERJ11%281%29_Tintle.pdf): after a course built on shuffling, students kept more of what they knew about tests four months later (72% against 64%). Not
randomized; about 40% of each class answered.
**Existing tools.**
- a. Rossman/Chance [Comparing Groups](https://www.rossmanchance.com/applets/2021/comparegroups/CompareGroups.html): driven (groups on, 1 shuffle, then 500). StatKey: not opened, seen in search results only.
- b. Smart: one shuffle first, then many; the last shuffle is marked in the pile; the statistic can be changed.
- c. To fix: opens with a table of raw data; the values change in a list but nothing is seen to move; the student must type 5.267 into a box to get the p-value; four panels at once.
- d. Ours: the names on the pots are lifted off, mixed and put back, and our own result stands as a gate that few shuffles pass.

**Picture.** A garden bench of 16 named pots (8 with the feed, 8 without), each plant at its real height. Labels fly up, mix, land on other pots; plants never move. The new gap drops as a tile on a pile with our gap marked at both ends.
**Main control.** Shuffle (one, then "100 more"). **Quiet.** One or two sides; drag a plant's height to make the real gap larger.
**Presets.** Clear effect; no effect; same gap, wild scatter; three against three (only 20 deals, so p cannot be below 0.10 on two sides); one odd plant.
**Test yourself.** p from a pile; smallest p a design can give; which pile belongs to which data; what a p of this size says (true and false sentences, the misreadings of 8.8); count every deal for a tiny study; what changes p.
**Model.** Difference of means; exact p by listing all deals when there are few (3 and 3: 20; 8 and 8: 12,870), so the pile can be checked against the exact value; for a random pile (hits + 1) ÷ (deals + 1), said in "?".
**Nearest LevlPrep tools.** Statistics p-value explorer (opened, both tabs): a ready curve for one proportion or mean; where the curve comes from is not shown. Nutrition Confounder Lab has one problem kind that quotes 1,000 reshuffles, never done by the student. AP® Psychology Stats
lab, Significance (brief read): drag a gap, read p.

## 4. `odds-lab`
**Evidence, strong.** Windish: 39.0% read an odds ratio rightly, 81.6% a relative risk. Kim and others 2012, [Korean J Fam Med](https://pmc.ncbi.nlm.nih.gov/articles/PMC3383504): 22 of 122 articles took an odds ratio for a relative risk. George and others 2020, [Cureus](https://pmc.ncbi.nlm.nih.gov/articles/PMC7515812), cites 26% of 151 and
23.2% of 62 studies in two other fields (those two papers not opened).
**Existing tools.**
- a. Prytherch, Colorado State, [Odds ratio vs relative risk](https://csu-statistics.shinyapps.io/OR_and_RR/): driven (baseline 0.10 to 0.98 at OR 3: relative risk 2.5 to 1.01). No second good one found; search gave calculators.
- b. Smart: hold the odds ratio still and move the baseline. That is the right control.
- c. To fix: six formulas in a heading, two graphs with four axes, "P(present | non-exposed)", rounding that breaks (0.00700000000000001); no people.
- d. Ours: the same control on two crowds that can be counted, and a second tab that shows why anyone uses odds at all.

**Picture.** Two flocks of 100 birds on a shore, one that met a germ and one that did not; the ill sit down. Under each, two stacks: ill against well (odds) and ill against all (risk).
**Main control.** How common the illness is without exposure (1 to 90 in 100). The odds ratio is held. **Quiet.** The odds ratio, 0.2 to 10.
**Tab 2, Start from the cases** (own idea): choose 1 to 10 controls per case; the "risk" read from the table slides about, the odds ratio stands still.
**Presets.** Rare (OR 3 is about RR 2.94 at 1%); 10% (2.5); half (1.5); protective; the pillow trial of the notes (RR 1.5, OR 3); the pigeon keepers (OR 6).
**Test yourself.** Risk to odds and back; OR and RR from a table; which may this design give; OR to risk at a given baseline; is the headline right ("3 times as likely"); which is farther from 1; what more controls change; an odds ratio from a logistic table.
**Model.** odds₁ = OR × p₀ ÷ (1 − p₀), p₁ = odds₁ ÷ (1 + odds₁), RR = p₁ ÷ p₀. Draw whole birds, print the exact values, and say so where they differ. Tab 2 draws controls in the true exposure shares.
**Nearest LevlPrep tool.** Nutrition Risk Lab (opened): starting risk with a fixed **risk** ratio, crowds of 1,000; its brief says no odds ratios. Take over its crowd code (`bake`) and log ruler; new scene, new idea. Link to it for number needed to treat.

## 5. `cutoff-lab`
**Evidence, good, but thin for the cutoff itself.** Windish: 56.7% on specificity. Whiting and others 2015, [systematic review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4521525/): health professionals mostly recognize the definitions, only 17% in one study could define LR+, and right answers for the chance after a result ran from
0 to 61%. The review found almost no study of ROC curves, so "students struggle with cutoffs" is our guess.
**Existing tools.**
- a. Sarma, [Sensitivity and specificity](https://anishsarma.github.io/senspec/index.html): driven (threshold to both ends). Bajaj, [ROC 1D demo](https://nikeshbajaj.github.io/teaching/demos/ML/roc_v3.html): opened.
- b. Smart: line and ROC point move together; a second slider makes the test itself better.
- c. To fix: the line runs from −50 to 50, so the two curves shrink to a spike; the axis carries specificity as "1 − false positive rate"; the other has an A₀/E₀ table, a dial, four sliders and six buttons. No people, no reason to prefer one kind of mistake.
- d. Ours: a line drawn through a queue of people with a cost on each side.

**Picture.** A clinic corridor; people stand along a floor scale at their test score, ill in one shirt, healthy in the other, stacked where many share a score. A rope across the floor is the cutoff; those past it get a card. On the wall a frame draws the ROC curve as the rope moves.
**Main control.** The rope. **Quiet.** How well the test tells the groups apart.
**Tab 2, Who comes in?** (`predictive-values`): the same rope, but the share of ill people in the queue moves; sensitivity and specificity stand still, the share of real positives does not. This adapts the Developmental Psychology Positive Screen Lab's idea to general screening; needed here because
`predictive-values` is a core topic and that tool speaks only of pregnancy.
**Presets.** Sleep apnea score (notes: 4 or more has the best Youden index); do not miss any; no false alarms; useless test (diagonal); better test.
**Test yourself.** Sensitivity and specificity from the floor; move the rope to a target; which way for this cost; match rope and ROC point; LR+ and LR−; chance after a result through odds; what changes with prevalence and what does not; area as pairs.
**Model.** Two normal score curves cut into whole people, so counts and rates agree exactly; area = Φ(d ÷ √2) for equal spread (d 1, 1.5, 2.5 gives 0.76, 0.86, 0.96), "?" says the drawn area comes from the people. Invented scores.
**Nearest LevlPrep tools.** Positive Screen Lab (opened: age and prevalence, fixed test, no cutoff). Statistics Probability trees (opened: fixed rates, flips the table).

## 6. `many-tests-lab`
**Evidence, fair.** Zgraggen and others 2018, [CHI](https://dspace.mit.edu/handle/1721.1/137892), abstract page: people explored made up data with a known truth, and over 60% of the "insights" they reported were false. The page does not say who took part. How far it goes: Stefan and Schönbrodt 2023, [simulations](https://pmc.ncbi.nlm.nih.gov/articles/PMC9905987) (first half read):
about 40% false positives with ten unrelated outcomes. No study of students on corrections was found.
**Existing tools.**
- a. Montagnese, [Multiple comparisons](https://marcellamontagnese.github.io/teaching-open-science-lab/multiple_comparisons_simulation.html): driven (20 tests, one false positive at p = 0.031). Stefan and Schönbrodt, [ShinyPHack](https://shiny.psy.lmu.de/felix/ShinyPHack/): opened; twelve strategies in a menu.
- b. Smart: tests turn up one by one and the red one comes as a small shock.
- c. To fix: the squares hold no study, so nothing is discovered; it ends at the problem and shows no correction; the other starts with pages of text.
- d. Ours: the student hunts for the finding, writes the headline, then sees the drawer of studies that failed and tries three ways to be fair.

**Picture.** A laboratory wall of 20 drawers, each a small study of one jelly color, herb or gene, with a tiny two group plot. Opening one plays the study. A newspaper takes the first "significant" one.
**Main control.** Open drawers (one, or all). **Quiet.** Number of tests (1 to 100); how many effects are real.
**Tab 2, Be fair:** p-values as pegs in order on a board; a bar is laid over them: none, Bonferroni (flat), Holm (steps), Benjamini-Hochberg (a ramp). Real effects are uncovered last, so the student sees what each bar misses and lets in.
**Presets.** Nothing is real; three real of twenty; the skin cream (Bonferroni 1, Holm 4); the ten markers (none 6, BH 3); hidden outcomes.
**Test yourself.** Chance of at least one; expected number of false alarms; apply each method to a list; which method for this aim; what m is in this report; spot the hidden tests; adjusted p against α.
**Model.** 1 − (1 − α)^m for independent tests (5: 23%, 14: 51%, 20: 64%, 50: 92%); null p-values uniform; real ones from a t-test with a set effect. The notes' two lists are test cases. Say that real outcomes are correlated, which lowers the chance.
**Nearest LevlPrep tools.** p-value explorer, tab 2 (one test, its Type I error). None on many tests.

## 7. `f-ratio-lab` (dropped 2026-12-31)
**Evidence, thin.** Trumpower and Fellus, [Naïve statistics](https://www.academia.edu/72233664/Na%C3%AFve_Statistics_Intuitive_Analysis_of_Variance): 20 University of Ottawa students used both kinds of spread but leaned on the gap between means, and rated a wide gap with wide scatter above a small gap with a better ratio.
Small, no date on the page. Windish's 47.3% is about when to use ANOVA. For the pick: the topic is in 16 of the texts the map compared, and check 2 is strong.
**Existing tools.**
- a. University of Melbourne, [Partitioning of variability](https://www.geogebra.org/m/djVO5hUR): opened, its canvas could not be driven. UVM/BPS [One-way ANOVA](https://www.uvm.edu/~rsingle/applets/BPS4/applets/anova.html): text only, the applet no longer runs. Macmillan's version: failed.
- b. Smart: drag means and scatter apart from each other; one bar of total variation split into two colors.
- c. To fix: tiny rings, no F and no p on the first screen, two check boxes to find the point.
- d. Ours: two real weights on one balance, so the ratio is felt.

**Picture.** Four ponds with fish on a length board, each pond at its mean. A balance beside them: one pan holds the between mean square, the other the within mean square, as sand that pours when a pond moves.
**Main control.** Drag a pond's mean. **Quiet.** Scatter inside the ponds; fish per pond.
**Presets.** Same means; wide gap and wide scatter; small gap and tight scatter (the larger F, the case students got wrong); one pond apart; more fish.
**Test yourself.** Which set has the larger F; finish the ANOVA table; what a change does to F; degrees of freedom; what a small p does and does not say (some pond differs, not which); move the ponds to pass the critical F.
**Model.** Equal n; MSB = n × variance of the means, MSW = mean of the variances; F and p from the drawn fish. Fixed deviations are scaled, so dragging never redraws luck.
**Nearest LevlPrep tool.** AP® Biology Confidence intervals and error bars (opened): two groups, overlap of bars. None on F.

## 8. `interaction-lab` (dropped 2026-12-31)
**Evidence, fair.** Hood, Graber and Brase 2020, [Frontiers](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.02986/pdf): 128 undergraduates; interaction questions were answered worse than main effect questions, overall above chance but poor. Ali and Peebles 2013, [abstract](https://pure.hud.ac.uk/en/publications/the-effect-of-gestalt-laws-of-perceptual-organization-on-the-comp/): line graphs were misread more
often than bar graphs. **Warning:** Hood found interactions hard in every graph format, moving ones too. A graph that only moves will not do; the tool must have the student build the gap and predict the fourth cell.
**Existing tools.**
- a. Prytherch, [Factorial ANOVA](https://csu-statistics.shinyapps.io/ANOVA_factorial_data_generator/): driven (interaction to 0: the lines went parallel). UVM Graphing Interactions: text only, the applet no longer runs.
- b. Smart: one slider takes the interaction away and leaves the main effects alone.
- c. To fix: nine sliders, four plots, factors named 1 and 2 with levels A, B, C, P, Q.
- d. Ours: set the last hive, and see how far it stands from what adding would give.

**Picture.** Four bee hives in a two by two yard: warm or cold, with or without mites (the notes' example). Bees thin out with the losses. Above, posts with two ropes between them are the interaction plot; a ghost post shows the additive prediction.
**Main control.** Drag the fourth hive's mean. **Quiet.** Swap which factor lies across; bars or lines (Ali and Peebles).
**Presets.** Just adding (30, 42, 34, 46); the hives (70, so 24 more); home and away (both main effects near nothing, lines cross); less than the sum; doubling (an interaction in differences, none in ratios).
**Test yourself.** Predict the fourth cell; interaction as a difference of differences; which main effects are there; which sentence fits the plot; same data, other axis; may the main effect be reported alone; set it yourself.
**Model.** Cell means; simple effects; interaction = (d − c) − (b − a); SE from σ and n as in 13.3. The F-test stays in "?" and in the notes.
**Nearest LevlPrep tools.** None. Calculus partial slopes (brief read) is another idea.

## Considered and dropped
| Idea | Why | Link instead |
| --- | --- | --- |
| Confidence interval meaning | Real trouble (11.9%), but our tool does it well: 100 intervals, level knob, capture rate | Statistics Interval capture |
| p-value as a tail area, Type I and II, power | Same; two tabs, n and α beside the picture | Statistics p-value explorer |
| Planning a sample size for two groups | The formula belongs in notes and questions; the idea is in the tool above | p-value explorer, tab 2 |
| Residuals, leverage, influence | Drag a point, springs, residual plot: done | Statistics Regression lab |
| Sampling distributions, CLT, standard error | Done, free | Statistics Sampling distributions |
| SD, mean and median, box plots | Done, free | Statistics Data explorer |
| Error bars that overlap | Done | AP® Biology Confidence intervals and error bars |
| Chi-square | Done three times | Statistics Chi-square lab |
| Bayes and trees | Done | Statistics Probability trees; `cutoff-lab` tab 2 |
| Relative risk against starting risk, number needed to treat | Built for Nutrition; a copy would add nothing | Risk Lab |
| Confounding, Simpson's paradox, adjusting | Built three times for the other college courses; the act (sort, watch the link go) would be the same with new clothes | Nutrition Confounder Lab |
| Regression to the mean | Built; `correlation-traps` is one section here | Introductory Psychology Regression to the Mean Lab |
| Choosing a test | Residents are weak at it (chi-square 25.6%, t 58.1%), so the need is real. But it is naming a case, with nothing to move: a question set does it as well | Practice questions by design and data type |
| Hazard ratio, Cox | 13.0% right, but it needs `survival-lab` first; a third tab would crowd it. The best ninth tool | `survival-lab` |
| Age adjusted rates | Good picture (swap the age mix), no evidence looked for; close to the confounder tools | Notes 5.2 |

**Before linking:** Risk, Confounder, Positive Screen and Regression to the Mean are Premium tools of other courses and their courses are hidden today. A link would meet a wall; the lead decides whether to link, or to say nothing.

## For the builders
- Reuse: crowds and `bake` (Risk Lab), walking people and rope (Regression to the Mean), counts of people (Positive Screen), terraces and bars (Confounder). They are on `claude/college-courses-4`, not on this branch: read them in the other checkout and copy what you need under `bst` names.
- Shared statistics (t, F, chi-square, normal, exact permutation) belong in `bst-tool-math.js` or `bst-calc.js` once, with a test against tables; look there first.
- Numbers must match the notes: 17.2 (kidney stones), 3.4 (chambers), 5.4 (pigeons, pillow), 5.7 (sleep apnea), 12.4 (two lists), 13.3 (hives, home and away).

## How this was researched
21 web searches. Statistics tools (all but Distribution areas), Risk, Confounder, Positive Screen, Regression to the Mean, AP® Biology error bars and AP® Psychology Stats lab were opened from local copies in Chrome; some were moved, none was tested to the end. The live p-value explorer shows only its Premium card.
Not opened and not relied on: Holcomb 2001, StatKey, Ali's thesis (refused).
