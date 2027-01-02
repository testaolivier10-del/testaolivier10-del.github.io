# Developmental Psychology: tool plan (2026-12-30)

Seven picks in build order, the first free, plus one held until better evidence turns up. 23 web searches. Rules: `docs/college-courses-4-tools.md`.
**What the evidence is.** Almost nobody has studied what students of this course get wrong. The best studies test parents, nurses, midwives or students of other
courses on the same idea. Each pick says who was tested. A builder repeats that honestly in the brief and does not write "students struggle" where parents were tested.
**Every tool:** invented people only; no box takes a reader's own (or their child's, or their pregnancy's) data; no diagnosis; no body, baby or age ranked as better.

**Status (one line per tool).**
- `growth-chart-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS. `docs/tools-v2-growth-chart-lab-brief.md`.
- `positive-screen-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (five small fixes; Snijders 1995 still not opened). `docs/tools-v2-positive-screen-lab-brief.md`.
- `sudden-confusion-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (three small fixes). `docs/tools-v2-sudden-confusion-lab-brief.md`.
- `cohort-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (one fix). `docs/tools-v2-cohort-lab-brief.md`.
- `first-weeks-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (buds and arches of the embryo rendered again, layout at 768). `docs/tools-v2-first-weeks-lab-brief.md`. Its embryo is rendered, not drawn: `scripts/scene-art/embryo.py` writes the 24 frame sprite sheet `developmentalpsychology/assets/tools/first-weeks-embryo.webp` and the frame places to `/tmp/first-weeks-embryo.json`, which are pasted into the page as `STRIP`. Rerun it only if the model changes.
- `twin-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (street laid out again, problem faults fixed). `docs/tools-v2-twin-lab-brief.md`. Its model is scene free, for Introductory Psychology to adapt.
- `milestone-window-lab`: Built 2026-12-30, reviewed 2026-12-30: PASS (bars, two presets and wording fixed). `docs/tools-v2-milestone-window-lab-brief.md`. Judged against the notes' bar chart and built, not dropped: WHO publishes eleven percentiles per milestone, so the tool can say how many of fifty healthy babies have reached each one at any age, and show all six at once on the same babies; the chart has two ends, four milestones and no people. The full paper was not needed: the ages between the published points are interpolated and nothing is read outside a window.

**For the next builder.** The forked adapter works unchanged: `DvpTools.mount`, `DvpMath.<camelSlug>`, page keys, records and the `developmentalpsychology-*` events (compared line by line with Evolution's on
2026-12-30). What needed a fix was `scripts/preview-developmentalpsychology.sh`: it stopped because an unpublished course has no path file; it now starts from an empty one, and a line about
`build-paths` stopping at another course is harmless. Name your chapter: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug>/site scripts/preview-developmentalpsychology.sh prenatal`.
who.int, PubMed and others are closed to the shell but open to the fetch tool. Presets as a row of buttons, with Play and the toggles beside them on a desktop and on the picture on a phone: copy from `growth-chart-lab`.
The line under the picture: `K.cause().say(X.line(...))`, sentences written in the model so the test can read them. Test yourself's scaffolding (form, hints, finished card, records) is the same code in both tools.
The preview builds several chapters at once: `late-adulthood-physical-cognitive,studying-development`. `sudden-confusion-lab.js` cuts the seated older man into head, trunk and legs, so he can lean, nod and doze; `cohort-lab.js` recolors the shirts of the standing people.
A tool's row in `scripts/lib/course-homes.json` (`tools`), its cover and `index.json`, and its line in `docs/tools-v2-standard.md` are part of finishing it.

| # | Slug | Topic (also) | The one idea | Check 1 | Check 2 |
|---|---|---|---|---|---|
| 1, free | `growth-chart-lab` | `infant-growth` (`school-age-growth`) | A percentile is a place in line, and the path says more than one dot | Strong, in parents | Strong |
| 2 | `positive-screen-lab` | `genetic-counseling` (`genetic-chromosomal-conditions`) | How many positives are real depends on how rare the condition is | Strong, undergraduates and midwives | Strong |
| 3 | `sudden-confusion-lab` | `dementia` | How fast it began and how it swings tell delirium from dementia | Strong, in nurses | Good |
| 4 | `cohort-lab` | `development-designs` (`midlife-intelligence`) | A gap between ages can come from birth year or from who stayed | Thin for students | Strong |
| 5 | `first-weeks-lab` | `teratogens` (`germinal-embryonic`, `maternal-factors`) | Parts form on their own days, many before a pregnancy is noticed | Strong, women 18 to 24 | Good |
| 6 | `twin-lab` | `twin-adoption-studies` (`gene-environment-interplay`) | Heritability describes a group in its surroundings, so changing the homes changes it | Fair, biology students | Strong |
| 7 | `milestone-window-lab` | `infant-motor` | A milestone is a wide window, and an average is not a deadline | Fair, adults and older student data | Fair |
| Held | `life-table-lab` | `life-expectancy` | Every birthday reached changes the years ahead | Thin, one teacher's report | Good |

---
## 1. `growth-chart-lab` (free)
**Evidence (strong, but parents).** Ben-Joseph 2009, abstract read: https://pubmed.ncbi.nlm.nih.gov/19786446/. Of 1,000 US parents 96% knew the word percentile and 56% could pick its
meaning; up to 77% misread height and weight charts shown together. A review also finds poor understanding (17875018, seen as a search abstract only).
**a. Existing.** InfantChart, weight for age (infantchart.com/weight-for-age): opened, its worked example read (boy, 6 months, 7.8 kg, 44th). PediTools: stayed on a bot check, not used.
**b. Smart.** Dot on the real WHO curves; says a percentile is a rank and that the path matters. **c. Fix.** One dot at a time, so the path is only told in text; the big label
"average range" reads as a mark; asks for a real child's dates; long page. **d. Ours** shows the 100 babies behind the number and lets the student draw the path.
**Picture.** A clinic room: 100 babies the same age on a long mat, lightest to heaviest, the invented baby among them; the chart hangs on the wall behind. Never colored good or bad.
**Main control.** Drag the baby's dot at each visit (2, 4, 6, 9, 12 months). **Moves.** The baby changes places in the line, the line grows with age, the path draws itself.
Quiet second control: weight or length. **Presets.** Small and steady; Big and steady; Crossing down (the notes' Ines); Catching up after an illness; Settling in the first months.
**Test yourself.** Place in line from a percentile and back; percentile or percent; which of two paths needs a closer look; weight and length together; read a point; make a path that fits a story.
**Model.** WHO Child Growth Standards, z = ((X/M)^L − 1)/(L·S), percentile = Φ(z). The builder takes the L, M, S tables from who.int, not from a calculator site. "A closer look"
means a question for a nurse, never a diagnosis; take the wording for faltering growth from a named guideline and cite it. Simplified: term babies, no measuring error.
**Nearest at LevlPrep.** Statistics `distribution-areas` (a normal area, one moment). Ours is rank among real babies and change over time.
**Watch.** Nutrition may want growth charts too. This is the home for the idea; Nutrition should link here. Leave BMI out.

## 2. `positive-screen-lab`
**Evidence (strong).** West and Brase 2023, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC10429283/. 399 psychology undergraduates: with percentages 0 to 1.5% found the right answer for a prenatal
screen, with counts of people 27 to 29%. Bramwell 2006, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC1526944/. 86% of answers wrong; 0 of 42 midwives right, 43% of obstetricians.
**a. Existing.** UNC cell-free DNA calculator (med.unc.edu/mfm/nips-calc): age moved from 20 to 44; trisomy 21 went from 80% to over 99%, trisomy 13 from 11% to 86%. The Perinatal
Quality Foundation calculator did not open. **b. Smart.** One slider, three conditions, says it is not a diagnostic test. **c. Fix.** A table of percentages with no people in it, which is the
format that fails; no reason given; old brand names. **d. Ours** pours a whole town of pregnancies through the test, so the few false alarms from a huge group are seen piling up.
**Picture.** A river of tiny lit windows (100,000 pregnancies) passing a lab bench; those with a positive result gather in one room as people, two calm colors, counted.
**Main control.** How common the condition is, set by dragging the mother's age or the condition. **Moves.** The windows flow, the room refills, the share in it changes.
Second tab: "What next?" (screen, then CVS or amniocentesis, each with what it can and cannot say). It is a different idea, so it gets its own tab.
**Presets.** Age 25; Age 40; Trisomy 13; An older blood test (more false alarms); A negative result.
**Test yourself.** Count true and false positives; share that is real; detection rate or predictive value; which group has the higher share; what a negative means; screen or diagnosis.
**Model.** TP = N·p·sensitivity, FP = N·(1−p)·(1−specificity), PPV = TP/(TP+FP). Course numbers for trisomy 21: 99.7% and 0.04%, 1 in 86 at 40, giving 96.7%. The builder opens the
primary sources: the cell-free DNA meta-analysis for each trisomy and an age risk table (UNC cites Snijders 1995). Simplified: one pregnancy, one test, "no result" left out.
**Nearest.** Statistics `probability-trees` (used; it has a Screening test scene with 10,000 patients). That one teaches multiplying and flipping; ours holds the test fixed, changes only how
rare the condition is, uses real tests, and goes on to what a counselor says.
**Watch.** Neutral words: "has trisomy 21", never "abnormal" or "bad news". No choice is praised. The decision stays with the family, as in the notes.

## 3. `sudden-confusion-lab`
**Evidence (strong, nurses).** Fick 2007, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC2247368/. Of 29 nurses 83% knew dementia in a written case, 41% the quiet form of delirium, 21% quiet
delirium on top of dementia. Hoch 2022, passages read: https://pmc.ncbi.nlm.nih.gov/articles/PMC9675220/. 115 nurses: 44% saw quiet delirium. Against it: 206 nursing students knew the signs in a true or
false quiz (83%; https://pmc.ncbi.nlm.nih.gov/articles/PMC7183703/). So facts are not the gap; recognizing a patient over time is, and that is what the tool must train.
**a. Existing.** BCcampus Nursing Virtual Case Studies, case 2 (opentextbc.ca/nursingcasestudies): briefing and first quiz question read, the branching scenario opened but not played.
CAN-Sim's case stopped at a bot check. **b. Smart.** A real morning shift, a wife who knows how he usually is. **c. Fix.** One patient, hours of reading first, nothing shows the course over days.
**d. Ours** lets the student move through days and hours and see the same person clear at breakfast and lost at night.
**Picture.** A hospital room with an older person, a daughter in the chair, a window with day and night. **Main control.** A time road: drag from two years ago to now, stretched in the last three
days. **Moves.** Light, posture, gaze, answers to two simple questions; a trace of attention below. **Presets.** Slow decline; Quiet delirium after surgery; Restless at night; Both at once;
Low mood after a loss.
**Test yourself.** Which course is this; which sign decides; new or usual for this person; spot the quiet one; what to report first; choose the visit time that tells you most.
**Model.** Three hand set curves (attention, memory, mood) over time, called a sketch behind "?". Facts from the Merck Manual overview, read: delirium begins suddenly, lasts days to weeks, mainly hits
attention and is usually reversible; dementia is slow and mainly hits memory; up to 49% of inpatients with dementia get both; exceptions are not rare. The builder opens a source for depression.
**Nearest.** None shows a course over time. NREMT `scenario-sim` treats patients on one call.
**Watch.** Dignity in every drawing and line. No score for the reader's memory. The low mood case never mentions self-harm.

## 4. `cohort-lab`
**Evidence (thin for students).** No study of students was found. Read instead: Rudolph and others 2020, https://pmc.ncbi.nlm.nih.gov/articles/PMC7471586/: age, period and birth year effects are often mixed up
in popular writing **and in research**. Hayes 2024 (pubmed 38241825), passages read: people can use a stated selection, yet struggle when the bias comes from their own sampling. The builder
looks once more for student data; check 2 carries this pick.
**a. Existing.** DDQX Learning's retention explorer (page "cross-sectional and longitudinal studies"): prediction answered, sliders unlocked. Rudolph's CTMA app (shinyapps.io): ran on its default
values. **b. Smart.** DDQX: predict first; nobody's score changes and the mean still jumps from 78 to 84. **c. Fix.** Sliders under a long text and no birth year in the
picture; CTMA is five number boxes and tables for researchers. **d. Ours** makes the student run the study, then shows the lives that were really lived.
**Picture.** A town street through the decades, families born in different years walking along it and aging. A camera is a snapshot, a film reel follows one group.
**Main control.** Place and aim the camera (year and who). **Moves.** People walk and age, the study's line draws, then "Show their lives" lays the true paths over it.
Second tab, "Who stayed?": the same people, some leave, the mean of those left climbs while each person falls.
**Presets.** Vocabulary (birth year only); Reaction speed (age only); Both; Everyone changed in one year (period); The healthy stay.
**Test yourself.** Name the design from a grid of ages; split a gap into age and birth year; real loss among those who stayed; which claim is allowed; which study answers this question; repair a study.
**Model.** score = a(age) + c(birth year) + p(test year) + person + practice, all invented and labeled so. Age = test year − birth year, so the three cannot be fully separated without an assumption;
the period preset must show that even a sequential design needs one. Leaving: chance rises as score falls.
**Nearest.** AP® Psychology `development` (its brief read; Premium wall live) has a Studying age drill that only names designs. Statistics `design-randomizer` assigns treatments. Neither has birth years or leaving.

## 5. `first-weeks-lab`
**Evidence (strong for timing).** CDC 2008, abstract read: https://pubmed.ncbi.nlm.nih.gov/18185493/. Of US women aged 18 to 24, 61% had heard of folic acid and 6% knew when it should be taken. For drugs, people
and professionals rate risk above what is known (pubmed 11267734, search abstract only); the builder opens it.
**a. Existing.** mysimulator.uk teratogen explorer: exposure marked at week 5. MotherToBaby critical periods chart: opened and read, no dates entered. **b. Smart.** First: drag a week, windows light up.
Second: careful words, two clocks, an all or none period, "not every baby will be affected". **c. Fix.** First: a "cumulative risk 6.26" that means nothing and frightens, no embryo, no clock named. Second: made for
desktop, asks for personal dates. **d. Ours** shows the embryo building itself while the calendar on the wall still says nobody knows.
**Picture.** Split scene: a kitchen with a wall calendar and a person's ordinary days; beside it the embryo, large, at true stage. **Main control.** Drag the day, 0 to 60, then weeks.
**Moves.** The tube folds and zips shut, the heart starts, limb buds grow, fingers part; the calendar turns, the missed period and test appear. Switch: weeks from conception or from the last period.
**Presets.** Before anyone knows; The neural tube closes; Hands take shape; A late exposure; Folic acid started today.
**Test yourself.** Change clocks; what is forming on this day; could this exposure have disturbed that part (yes, no, cannot say); when must folic acid start; form or function; order the events.
**Model.** Day table from the notes (tube closed about day 28, beat about day 22, limb buds weeks 4 to 5, fingers week 7 or 8). The builder checks each day in an open embryology source and draws from
that stage. No risk number, ever: "forming now" or "formed". Dose, genes and chance are named in the cause line.
**Nearest.** No LevlPrep tool shows an embryo over time; A&P has notes and cards on it.
**Watch.** No blame: the notes' line that most causes are never found belongs on "?". No abortion or viability content. No reader's dates.

## 6. `twin-lab`
**Evidence (fair).** Batzli 2014, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC4152203/. Teachers dropped the heritability calculation because college biology students read a low value as "no genetic basis". The wider
misreadings are described by scholars (Moore and Shenk 2016, pubmed 27906501, abstract only), not measured in students.
**a. Existing.** "Twin Study Heritability" on app.getsupers.com: opened twice. Harvard's ACE module: 404. **b. Smart.** Twins together and apart side by side, the formula with live numbers.
**c. Fix.** You set heritability yourself, so it looks like a fixed dial of the trait; set to 0.58, its 500 pairs gave 0.39 and 0.38 with no word on why; dots only. **d. Ours** never gives a heritability knob:
the student changes the homes and watches the number move while no gene does.
**Picture.** A street of houses with twin pairs at the doors, alike or not in height, a garden for each home. **Main control.** How different the homes are, from all alike to very unequal.
**Moves.** Pairs grow taller or shorter, the two likeness lines tighten or loosen, the bar of genes, shared home and the rest slides. Quiet button: "Better food for everyone" (the mean rises, heritability stays).
**Presets.** All homes alike; Very unequal homes; Better food for all; Two towns (each heritable, the gap from the water); Raised apart.
**Test yourself.** Three shares from two correlations; predict the change when homes change; concordance rates, not counts; which sentence is allowed; can this gap be called genetic; find the broken assumption.
**Model.** V = A + C + E; r(MZ) = (A+C)/V, r(DZ) = (A/2+C)/V, h² = 2(r(MZ) − r(DZ)). A = 50, C = 30, E = 20 gives 0.80, 0.55 and 0.50, the notes' problem; C = 0 lifts h² to 0.71. Deal pairs so the shown
correlations match. Simplified: genes add up, equal environments, no link between genes and homes (said on "?").
**Nearest.** Evolution `breeder-lab` (brief read; Premium wall live): slope of young on parents, to predict selection in plants. Ours splits likeness in human pairs and is about what the number cannot say.
**Watch.** Height and invented traits only in the picture, no intelligence and no real groups. Two towns, never two peoples.

## 7. `milestone-window-lab`
**Evidence (fair).** Rikhy 2010, read: https://pmc.ncbi.nlm.nih.gov/articles/PMC2859399/. Of 1,443 Alberta adults 47% placed walking at 12 to 18 months; errors leaned too early. Shaner 1985, abstract read:
https://pubmed.ncbi.nlm.nih.gov/3984814/: 280 US university students both over and underestimated. Old, and about ages, not about reading a range.
**a. Existing.** CDC Milestones, 1 year page: opened and read, checklist not filled in. No interactive picture of the spread was found. **b. Smart.** Photos of each skill; says 75% or more do it by that age.
**c. Fix.** One age per skill hides the spread; lists only. **d. Ours** shows a whole room of healthy babies the same age doing different things.
**Picture.** A big playroom with 50 babies. **Main control.** Drag their age, 3 to 19 months. **Moves.** One by one they sit, crawl, pull up and walk; a few never crawl; each window fills below.
**Presets.** All sitting; The widest spread; The ones who skip crawling; First and last walkers; The CDC line.
**Test yourself.** Inside or outside the window; how many of 100 by this age (only at the published points); average, 75% line or 99%; the order; same baby at two visits; what to say to a worried parent.
**Model.** WHO 2006, abstract read (https://pubmed.ncbi.nlm.nih.gov/16817682/): 816 children, 1st and 99th percentiles in months: sitting 3.8 and 9.2, standing with help 4.8 and 11.4, crawling 5.2 and 13.5,
walking with help 5.9 and 13.7, standing alone 6.9 and 16.9, walking alone 8.2 and 17.6; 4.3% never crawled on hands and knees. The ages in between need the full paper; if it cannot be opened, say the
curve between is a sketch and ask nothing about it.
**Nearest.** None. `growth-chart-lab` is rank and path; this is the spread of a first time. **Build last, and drop it if the reviewer finds the notes' bar chart does the job.**
**Watch.** Outside a window means "have it checked", never a diagnosis; a lost skill is always checked. Children with disabilities are not drawn as failures.

## Held: `life-table-lab`
**Why held.** The only student evidence opened is one teacher's report (https://www.sapiens.org/archaeology/life-expectancy-measure-misperception/): college students often think 20 was old in the Middle Ages. Build only if
a study of the misreading is found. **a. Existing.** FlowingData "Years You Have Left to Live, Probably": opened and read, not run. **b.** Many possible lives, not one number. **c.** Asks for your own age; no history.
**d.** Ours would walk 100 invented people through life in two centuries. **Picture and control.** A long road from birth to 110; drag to an age, those who reached it walk on, the years ahead are counted again.
Presets: 1900, today, a town that saves its infants, already 65. **Problems.** Average from a small table; age at death expected at 65; which change moved the average. **Model.** SSA 2023 period table, read
(https://www.ssa.gov/oact/STATS/table4c6.html): men 75.79 years at birth and 18.12 more at 65 (79,084 of 100,000 get there); women 81.06, 20.66 and 87,399. It differs from the CDC figures in the notes; name the source.
A 1900 table is still to be opened. **Nearest.** Environmental Science `population-growth` (its survivorship screen compares species).

## Considered and dropped
| Idea | Why |
|---|---|
| Habituation and looking time | Check 1 fails: what was found is a debate among researchers over what looking means, nothing on students. The best of the dropped ideas; bring back with evidence |
| Conservation, seen by the child | No evidence that college students struggle; AP® Psychology `development` already draws the tasks |
| False belief | Same: no evidence found, and a well told story in the notes does it |
| Strange Situation coding | Misunderstanding is real among professionals (Forslund 2022, https://pmc.ncbi.nlm.nih.gov/articles/PMC7619454/, passage read), but it is about calling insecure attachment harm, which notes fix; coding needs training; the AP® tool plays the scene |
| Scaffolding | Not searched on its own. A judgment about talk, better as cases in the bank |
| Fluid and crystallized change | A preset in `cohort-lab`; the AP® tool has the two bars |
| Survivorship in aging studies | The second tab of `cohort-lab` |
| Gene and environment interplay | Folded into `twin-lab`; correlation types are cases for the bank |
| Finding a child's rule from answers (Siegler's balance) | Evidence is about future mathematics teachers, search abstracts only |
| Correlation is not cause | Belongs to Introductory Psychology or Statistics; nothing special to this course |
| Inheritance odds | Genetics `cross-builder` and `pedigree-solver` do it |
| Apgar scoring | EMT reference cards already have drawn newborns |
| Childhood adversity, abuse, teen depression, eating disorders, stages of grief | Not tool material (course caution), whatever the evidence |

## For the lead
- Bot checks stopped PediTools, CAN-Sim and one prenatal calculator; none was worked around. Premium walls stopped the live AP® `development` and `breeder-lab`, so their briefs were read instead.
- Tools marked "opened" above were not fully worked. Each builder still does rule 10 in full.
