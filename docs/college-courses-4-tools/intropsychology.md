# Introductory Psychology: tool plan (2026-12-30)

Seven picks in build order, the first free. 24 web searches. Rules: `docs/college-courses-4-tools.md`. Prefix `ips`.
**Status (builder and reviewer, one line per tool)**
- `third-variable-lab`: Built and reviewed 2026-12-30: PASS. Brief: `docs/tools-v2-third-variable-lab-brief.md` (its "Model" section is for Sociology and Nutrition).
- `two-draws-lab`: Built and reviewed 2026-12-30: PASS. Brief: `docs/tools-v2-two-draws-lab-brief.md`.
- `visual-field-lab`: Built 2026-12-30, reviewed 2026-12-30: **PASS** (the line under the picture was wrong for a thing on the dot; fixed). Brief: `docs/tools-v2-visual-field-lab-brief.md`.
- `change-blindness-lab`: Built 2026-12-30, reviewed 2026-12-30: **PASS** (at most 2 flashes a second by itself, 3 with hurried taps; Beck’s 78% corrected). Brief: `docs/tools-v2-change-blindness-lab-brief.md` (safety limits and how they are measured).
- `regression-mean-lab`: Built 2026-12-30, reviewed 2026-12-30: **PASS** (a tour step and the picture’s height fixed). Brief: `docs/tools-v2-regression-mean-lab-brief.md`.
- `false-memory-lab`: Built 2026-12-30, reviewed 2026-12-30: **PASS** (loose words that did fit a theme, and one story, fixed; nothing doubts memories of harm). Brief: `docs/tools-v2-false-memory-lab-brief.md`.
- `twin-lab`: Built 2026-12-30, reviewed 2026-12-30: **PASS** (lopsided answers and lucky wrong ones fixed). Brief: `docs/tools-v2-ips-twin-lab-brief.md`.

**For the next builder.** The forked adapter works unchanged (`IpsTools.mount`, `IpsMath.<camelSlug>`, records, page events `intropsychology-*`). `scripts/preview-intropsychology.sh` did not run on
an unpublished course and is fixed. Preview: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-intropsychology.sh research-methods`. Sweeps share `scripts/tools-v2/ips-sweep-lib.mjs` (server, real drags,
overlap checks, wrong then right answers). In Test yourself from 1000 px up the frame's full screen button covers the picture's bottom right corner: keep labels out of it.

All seven tools of this course are built. Several builders share this checkout: before a commit look at `git diff` of the shared files (owner log, `course-homes.json`) and stage only your own lines.

**The AP® Psychology tools were opened first** (run from this repo, with the statistics and evolution ones named below): Conditioning, Memory, Sensation, Neuron, Brain map and Stats lab
already do classical conditioning, schedules, reinforcement and punishment, signal detection, Weber, cones and afterimages, the action potential, spacing and interference well. None of
that is repeated. The picks go to ideas those tools do not reach.
**Every tool:** invented people only; no score of the reader's own memory, attention or mind; nothing that reads like a test of the person; no diagnosis.

| # | Slug | Topic (also) | The one idea | Check 1, students struggle | Check 2, a tool helps |
|---|---|---|---|---|---|
| 1, free | `third-variable-lab` | `correlational-research` (`confounds-bias`) | One cloud of dots can come from three stories; hold the third thing still and see which survives | Strong, psychology students | Strong |
| 2 | `two-draws-lab` | `experimental-design` (`sampling-people`) | Chance at the door decides who the result is about; chance between groups decides if you may say cause | Strong, statistics students | Strong |
| 3 | `visual-field-lab` | `split-brain` (`seeing-light`) | The brain sorts by side of the view, not by eye | Good, one teacher's exam numbers | Strong |
| 4 | `change-blindness-lab` | `attention-perception` | We miss big changes when something hides the moment of change | Strong, introductory psychology students | Strong, it has to be felt |
| 5 | `regression-mean-lab` | `confounds-bias` (`therapy-effectiveness`) | Pick people at their worst and they improve with no help at all | Good, introductory psychology students | Strong |
| 6 | `false-memory-lab` | `memory-errors` | Memory fills in what fits, so a word nobody showed can feel remembered | Good, but in the public | Good |
| 7 | `base-rate-lab` | `judgment-heuristics` | A description that fits is not enough: count how many of each there are | Strong, undergraduates | Good; closest to tools we have |

---
## 1. `third-variable-lab` (free)
**Evidence (strong).** Seifert and others 2021, read: https://link.springer.com/article/10.1186/s41235-021-00347-5. 97 advanced students in a psychology methods course: 48% rated correlational studies as supporting
a cause; on another study 63% called a decision built on that mistake a good one. Drawing other causes helped (37% a week later). Same paper: 28% error in an introductory class, 7% by the end of term.
**a. Existing, used.** McCreary "Correlation vs. Causation" (dmccreary.github.io/theory-of-knowledge/sims/correlation-causation/main.html): Reveal Confound pressed. rpsychologist.com/correlation: opened (r slider,
points you can drag). Spurious Correlations (tylervigen.com): browsed. **b. Smart.** Color shows the hidden variable on the same dots; real, funny pairs; dots move smoothly with r.
**c. Fix.** Reveal only recolors and prints a sentence over the axis label, nothing is held still, so you must believe it; rpsychologist never mentions cause; Vigen's pairs are mostly chance, a different idea.
**d. Ours** lets the student hold the third variable still and watch the link vanish, or stay.
**Picture.** A valley of 60 drawn towns, small villages to cities. Each town also stands on a big scatterplot field: library books out one way, accidents the other.
**Main control.** A gate on town size: drag it from "all sizes" to "one size". **Moves.** Towns outside the gate sink into mist, the rest stay, the trend line swings flat or holds, r counts along.
Second tab, "Step in": set A yourself for half the towns by coin toss; B follows, or does not. This is the only thing that settles direction, so it is its own idea.
**Presets.** Library books and accidents (town size); Fire engines and damage (size of the fire); Shoe size and reading in school (age); Practice and wrong notes (a real cause); Lamps lit and darkness (B drives A).
**Test yourself.** Predict r inside the gate; name the third variable that fits the sign; which of three arrow diagrams still fits; what can be claimed from this study; fix a headline; choose the check that would settle it.
**Model.** Standard normal scores: X = aZ + e, Y = bZ + cX + e. Third variable story: r = ab, and 0 once Z is held (a = b = 0.9 gives 0.81, then 0). Partial r = (rxy − rxz·ryz)/√((1 − rxz²)(1 − ryz²)). r shown is
always computed from the towns drawn. All data invented and labeled so. "?" says: holding one thing still cannot rule out others nobody measured, and a narrow gate leaves few towns, so r wobbles.
**Nearest.** AP® Psychology `stats-lab`, Correlation tab: drag r, tap "Third variable" and a label appears. Nothing is held still there. Statistics `regression-lab` is about the line.

## 2. `two-draws-lab`
**Evidence (strong).** Study of 125 introductory statistics students, before and after a unit made for this: https://icots.info/10/proceedings/pdfs/ICOTS10_8C3.pdf, read. Before, 40.0% thought random assignment makes
people represent the population (14.4% after). Afterwards 23.2% said a result cannot be generalized because assignment was not random, up from 9.6%: the mix-up survives good teaching.
**a. Existing, used.** Rossman and Chance, Randomizing Subjects (rossmanchance.com/applets/2021/randomassignment/Subjects.html): 200 runs, then hidden variables revealed; difference in share of men centered near 0
(mean −0.022). Their sampling applets are separate pages (list seen, not used). **b. Smart.** Hidden variables balance too, and you can check. **c. Fix.** Tables, small boxes, wider than its window;
assignment and sampling never meet on one screen, which is the confusion. **d. Ours** puts both draws in one building, so each fixes its own error and not the other.
**Picture.** A town square, a study hall with a front door, and two rooms inside. 200 drawn townspeople; how keen each one is shows as a scarf color. A hat with names stands at the front door and at the inner door.
**Main control.** Move the hat: front door, inner door, both, neither. Without a hat, volunteers walk in, or people choose their own room. **Moves.** People walk; scarves pile up unevenly or mix;
two meters settle: "Looks like the town?" and "Rooms alike?". Quiet: run again, run 100.
**Presets.** Neither hat (an online poll with self chosen groups); Front only (a good survey); Inner only (most lab experiments); Both (rare and best); Tiny groups (chance can still be unlucky).
**Test yourself.** Read a study: which draws were random; what may be concluded (cause, whole town, both, neither); which flaw explains this wrong answer; move one hat to fix a claim; true effect against found effect.
**Model.** Keenness M ~ N(0,1). Volunteer chance and chance of choosing the course are logistic in M. Outcome = 50 + 5M + T·(4 + 3M) + noise, so the town's true effect is 4: volunteers alone shift whose effect you find,
choosing alone adds a false gap. Our invented numbers; "?" says so. Simplified: one hidden trait, no dropout.
**Nearest.** Statistics `sampling-lab` (samples of houses) and `design-randomizer` (blocks and pairs in a greenhouse), both opened. Each covers one draw; neither shows the difference.

## 3. `visual-field-lab`
**Evidence (good, small).** A psychology teacher reports about 50% right on the module exam and about 20% on the final; after a drawing worksheet 69% against 25% without it:
https://community.macmillanlearning.com/t5/psychology-blog/teaching-the-split-brain-not-easy/m-p/4401, read. Not a controlled study. Motz and others 2012 (can.lab.indiana.edu, read): 46.8% on a six item pretest
before teaching with their Lateralizer, 82.8% after; the pretest is not only about this idea. Drawing the path is what helped, which is what a tool can do.
**a. Existing.** Lottering, Optic Pathway and Visual Fields (view.genially.com/653061a7b892400010e4ad31): opened, first page looked at, its lesion text read. Nobel Prize split brain game: opened, needs Flash, does not
run. Macmillan "Visual Fields and Hemispheres": would not load. **b. Smart.** Two colors, one per side of the view, run from the view to the back of the brain. **c. Fix.** Static; you tap plus signs to
read clinical text; far too much detail for this course; no split brain. **d. Ours** lets a candle be carried across the view and its light followed through both eyes, with an eye closed or a path cut.
**Picture.** A person seen from above at a table, eyes, crossing (optic chiasm), both hemispheres and the bridge between them drawn as living tissue; beside it, what this person sees and says.
**Main control.** Drag the candle left and right across the view. **Moves.** Light enters both eyes, half the fibers cross, one hemisphere glows; the bridge passes it on; the person speaks or the left hand draws.
Quiet: cover an eye; tap one of four places to cut. **Presets.** One eye covered (both halves still arrive); Bridge cut, candle left; Bridge cut, candle left and boot right; Crossing cut; One nerve cut.
**Test yourself.** Which hemisphere gets it; what does the person say and what does the left hand pick; where is the cut, from what is missing; one eye closed; let the eyes move, what changes; same trial, bridge whole.
**Model.** Logic, checked case by case. Left field: inner (nasal) half of the left retina, crosses; outer half of the right retina, stays; both end in the right hemisphere. Left nerve cut: left eye blind. Crossing cut
down the middle: outer half lost in each eye. Right path behind the crossing cut: left field lost in both. Bridge cut: nothing lost to sight, but a left item cannot be named if speech is on the left. The builder takes
field widths from a named source. Simplified: speech on the left (notes: 4% of strong right handers differ), the far edge seen by one eye, no sparing of the center. Say that split patients act as one person in daily life
and that newer work (Pinto 2017, not opened here: the builder reads it) questions how split awareness is.
**Nearest.** AP® Psychology `brain-map`, Split brain tab (opened): tap a side, a word flashes, then hands and speech. It is good, so ours does not redo it: the eyes, the crossing, the covered eye and the other cuts are new.

## 4. `change-blindness-lab`
**Evidence (strong).** Beck, Levin and Angelone 2007, read: https://faculty.lsu.edu/becklab/files/becklevinangelone20071.pdf. Introductory psychology students: 83% expected to notice a change they were not told to look for, 38% did.
It cites Levin 2000: 83% predicted, 11% found. Simons and Chabris 2011, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC3149610/. 78% of US adults think people notice unexpected things, and schooling hardly changes it.
**a. Existing.** Oxford, Wolfe Sensation and Perception 4e (learninglink.oup.com/public/files/cdn/wolfe4e/wa07.05.html): opened, demo 1 started. Utrecht's demos: stopped by a bot check. Indiana's: down.
**b. Smart.** The same kind of change with a flicker, without one and as a slow fade: that comparison is the idea. **c. Fix.** Eight separate small photos; no control; no prediction first; you never point at what
you found; flashing with no warning. **d. Ours** is one scene where the student sets what hides the change, says first if they would notice, then finds it.
**Picture.** A busy market street, drawn large. One thing alternates: an awning, a dog, a window, a hat. **Main control.** What hides the change: nothing, a blink, a cart rolling past, a film cut, a slow fade.
**Moves.** The street lives calmly while the hidden thing swaps; when found, a ring marks it and both versions wipe back and forth. Quiet: "Show me where to look".
**Presets.** Nothing hides it (it pops out); A blink; A cart rolls past; It fades slowly; Told where to look.
**Test yourself.** Change or inattentional blindness, from a scene; which condition will be found faster; read a predicted against found chart; what would help this driver, guard or film editor; which claim goes too far.
**Model.** No model of the reader. Timing only: each view at least 1 s, cover 0.1 to 0.5 s in a mid tone. **Safety, blocking:** never more than one change of brightness a second, no white flash; reduced motion uses a
"Next look" button. Charts use the published numbers above with names and years. Show time to find as "this time", never as a rating, and say missing it is normal. At least 24 change spots so it can be replayed.
Keyboard and screen reader path: the same comparison told as a story with the data chart.
**Nearest.** AP® Psychology `sensation` has nothing on attention. No LevlPrep tool does.

## 5. `regression-mean-lab`
**Evidence (good, older).** Nisbett, Krantz, Jepson and Kunda 1983, read: https://deepblue.lib.umich.edu/bitstream/handle/2027.42/92168/TheUseOfStatisticalHeuristics.pdf?sequence=1. Michigan introductory psychology
students read about a star first impression that did not last; 31% of those without experience in the field (n = 88) chose the chance explanation, 57% of those with it (n = 69).
**a. Existing.** OnlineStatBook, Regression Toward the Mean (onlinestatbook.com/2/simulations/regression_toward_mean): opened, its long instructions read, the simulation itself not run. The Colorado State tutorial: gone (404).
No third one found. **b. Smart.** Drag a cutoff and follow the same people to a second test; true score and luck kept apart. **c. Fix.** Eleven paragraphs first; seven colors; two graphs; test scores
only, no treatment, so the lesson for psychology is missing. **d. Ours** sells a useless cure and shows it "working".
**Picture.** A hillside path with 100 drawn people standing at the height of today's headache score; a stall sells lucky socks. **Main control.** Drag the rope: only people above it get socks.
**Moves.** A week passes, everyone's luck is dealt again, the chosen group walks down toward the middle, their average drops. Quiet: how steady the measure is (all luck to all lasting).
Second tab, "Add a comparison group": half of the chosen get no socks, and only the gap between the halves counts; switch the socks for something that works.
**Presets.** Worst headaches; Everyone gets socks (no drop); Praise the best, scold the worst (it looks as if scolding works); A steady measure (height); A cure that does work.
**Test yourself.** Predict the second average; cure, chance or both, from two groups; who will drop most; which design would tell; spot it in a story (rookie, exam, clinic); how steady must the measure be.
**Model.** Score = lasting part + luck, reliability ρ = lasting variance / total. Expected second score = mean + ρ(first − mean): mean 5, ρ 0.5, first 8 gives 6.5. Our invented scores. Simplified: no natural recovery and no
placebo effect, both named on "?" because in life they add to this.
**Watch.** Headaches or grades, never depression or a real treatment's name. Never say that therapy works only this way.
**Nearest.** None. Statistics `regression-lab` fits lines; no tool in the repo mentions this idea.

## 6. `false-memory-lab`
**Evidence (good, in the public).** Simons and Chabris 2011 (link above): 63% of US adults say memory works like a video camera, still 47% of those with graduate school; 0 of 16 memory professors agree. Not measured
item by item in students. Kowalski and Taylor 2009, read (faculty.weber.edu/eamsel, TA Practicum papers): 65 introductory psychology students got 30% of misconception items right before the course, 64% after.
**a. Existing.** King University DRM task (king.edu/tools/embed/false-memory-drm-task): opened, would not start without a name, so not run; its description read. PsyToolkit address: 404. **b. Smart.** Four
short lists, seen words mixed with new ones and the missing word. **c. Fix.** Asks for a name; 5 to 10 minutes; ends in a table of rates; never lets you change the list, so why it happens stays hidden.
**d. Ours** shows the net of related words lighting up the one that was never shown, and lets the student weaken it.
**Picture.** A cork board of word cards joined by threads, in a warm room; an empty pin in the middle. **Main control.** Drag cards to set how many of 15 belong to the theme, from 0 to 15.
**Moves.** Cards turn over one at a time, light runs along the threads, the empty pin glows as related words add up; then the student says which words they saw, and the missing word turns over.
**Presets.** All 15 fit; Half fit; None fit; Warned before the list; Warned only after it.
**Test yourself.** Which word is most likely to be falsely remembered; which list pulls harder; is confidence proof; source mix-up, misinformation or filling in; read a chart; what a fair interviewer should do.
**Model.** Real group results only. Known: the missing word was recalled 40% of the time in Roediger and McDermott's first study, more with longer lists; a warning before the lists helps, after them does not (from Wikipedia's
summary). False recall rises with the number of related words (Robinson and Roediger 1997, abstract read on profiles.wustl.edu). **The builder must open both papers for the curve; if the numbers cannot be read, show
order only and no percentages.** Write our own lists. Never score the reader: "many people pick it" and nothing on their memory.
**Watch.** Nothing on abuse or recovered memories, not even on "?". Say that word lists do not show how often whole events are invented, and that central details are often kept.
**Nearest.** AP® Psychology `memory-lab` (opened): recall by position, spacing, old and new codes. Nothing on memories of what never happened.

## 7. `base-rate-lab`
**Evidence (strong).** West and Brase 2023, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC10429283/. 399 undergraduates: 0 to 1.5% right with percentages, 27 to 29% with counts. Weber, Binder and Krauss 2018, read:
https://pmc.ncbi.nlm.nih.gov/articles/PMC6194348/: 180 students, 20% and 36%; it cites a meta-analysis at 4% and 24%. These are medical style problems, not descriptions of people: the same error, one step away.
**a. Existing, used.** Seeing Theory, Bayes (seeing-theory.brown.edu/bayesian-inference): tested and sorted the population. No tool on descriptions of people was found. **b. Smart.** Dots fall one by one into two piles, so
false alarms are seen. **c. Fix.** Starts from a formula; answers in decimals; says "you" may have a disease; nothing on why intuition fails. **d. Ours** starts from the guess: the student bets on a description, then the crowd walks in.
**Picture.** A town hall full of drawn cooks and a few magicians; those the description fits step onto a stage. **Main control.** Drag how many of the 1,000 are magicians. **Moves.** People change trade, the stage refills, the bet and the count part ways.
Quiet: how well the description fits each trade. **Presets.** The notes' case; Half and half (now the guess is right); A perfect description; A useless description; Both at once (two facts are never likelier than one).
**Test yourself.** Which is likelier and by how much; count the stage; which fact is missing; what would change your mind; spot the shortcut (looks the part, comes to mind, first number); two facts or one.
**Model.** Share = m·f₁/(m·f₁ + c·f₂). With 10 magicians, 990 cooks, fit 50% and 10%: 5 against 99, so 4.8%. All invented. Jobs and hobbies only, never race, sex, religion or illness.
**Nearest, and why last.** Statistics `probability-trees` (opened) has a screening test with 10,000 patients; Developmental Psychology plans `positive-screen-lab`. Both teach reading a test result. Ours is about judging a person by how
well they fit a type, which neither does. If the lead wants fewer, drop this one first.

---
## Considered and dropped
| Idea | Why |
|---|---|
| Negative reinforcement or punishment | Students do mix them up (Gantly 1996 thesis, University of Victoria, read: teachers' reports, no measured rate). AP® `conditioning-lab`, Consequences, already lets you move a thing in or out and see the behavior change |
| Conditioning curves; schedules | Same AP® tool, tabs 1 and 2, already good. No study of students struggling was found |
| Signal detection, thresholds, color, afterimages | AP® `sensation`, seven tabs, already good |
| Action potential; drugs at the synapse | AP® `neuron`, four tabs, already good |
| Spacing, serial position, interference | AP® `memory-lab`, already good |
| Heritability | Real confusion (biology students, Batzli 2014, PMC4152203), but Developmental Psychology's `twin-lab` is the home and Evolution's `breeder-lab` moves the same number. Link to it from `genes-behavior` and `intelligence-differences` |
| p values and p-hacking | All 44 psychology students in one German study held a wrong belief (Haller and Krauss 2002, as cited in a 2019 student paper, read), but the belief is about p, which Statistics `p-value-explorer` covers. For p-hacking only its use was found (15% changed a hypothesis afterwards, PMC6117074), not trouble understanding it |
| Depth, size and shape illusions | No evidence of struggle looked for or found within the limit; a labeled picture does it |
| Conformity, obedience, bystanders | AP® `social-influence` |
| Random assignment alone | Inside pick 2, with sampling, because the mix-up is the problem |

## For the lead
- The AP® tools belong to another course's Premium. A student here does not get them. If conditioning, neuron and sensation should exist in this course, that is a decision to reuse them, not a reason to build new ones.
- Not opened, so not evidence: Levin 2000, Roediger and McDermott 1995, Robinson and Roediger 1997 (abstract only), Pinto 2017, Haller and Krauss 2002. Builders read what they quote.
