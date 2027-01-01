# Sociology: tools plan (planner, 2026-12-30)

## Status (builder and reviewer: one line per tool)
| Tool | State |
|---|---|
| `job-chairs-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (three small fixes) (`docs/tools-v2-job-chairs-lab-brief.md`) |
| `crime-count-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (one small fix) (`docs/tools-v2-crime-count-lab-brief.md`) |
| `third-variable-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (three small fixes) (`docs/tools-v2-sgy-third-variable-lab-brief.md`) |
| `income-wealth-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (five fixes) (`docs/tools-v2-income-wealth-lab-brief.md`) |
| `mobility-ladder-lab` | Built 2026-12-30, reviewed 2026-12-30: **PASS** (`docs/tools-v2-mobility-ladder-lab-brief.md`) |
| `neighborhood-moves-lab` | Built 2026-12-30, reviewed 2026-12-30: **PASS**, history now on the first screen of a phone too (`docs/tools-v2-neighborhood-moves-lab-brief.md`) |

**For the next builder.** `sgy-tools.js`, `sgy-tool-math.js` and the validator frame work as forked; nothing in them needed a change. Fixed: `scripts/preview-sociology.sh` (its default
chapter was one of Genetics, and it stopped because an unpublished course has no path file). Added: `"cast": true` on a tool in `sociology/data/pages.json` loads `assets/course/people/cast.js`, so a tool can
draw the rendered people sitting, writing, pointing. `job-chairs-lab.js` has code to copy: `frame()` and `dye()` (one person in one pose on a canvas, shirt recolored), `person()` with a walk made from the
standing picture. Give named people in problems a look from the seed, never a fixed one.
Sweeps of this course share `scripts/tools-v2/sgy-sweep-lib.mjs`. The preview needs the real chapter ids (`social-class`, `sociology-research`, `deviance-crime`). A drawing kept for reuse must be thrown away when the case changes. In Test yourself
the full screen button covers the picture's bottom right corner from 1000 px up. The lesson `income-wealth` was brought to the Fed's release of December 18, 2026 in the lab's review.
All six picks are built. In a tool whose stage grows and shrinks with the sentence below it, a new layout must not end a movement (`layout()` in the last two tools).

**Six picks, not eight.** Each passes both checks, the last one only just (its student evidence is thin and says so). Topic ids are from `docs/sociology-dependency-map.json`.
Web: 25 searches. Outside tools were opened in the cloud browser; "ran" means used, "opened" means looked at only. Pages were read through WebFetch, which gives a summary: the builder
reopens a source before quoting a number from it. Our own tools: Probability trees live; the locked ones from local previews of our own files.

| Order | Slug | Topic | Student evidence | |
|---|---|---|---|---|
| 1 | `job-chairs-lab` | `sociological-imagination` (also `poverty`, `labor-market`) | moderate | **free** |
| 2 | `third-variable-lab` | `variables-causation-soc` (also `reading-tables-soc`, `social-epidemiology`) | strong | |
| 3 | `crime-count-lab` | `crime-statistics` | strong that crime is misjudged, thin on why | |
| 4 | `income-wealth-lab` | `income-wealth` | strong for adults, not students | |
| 5 | `mobility-ladder-lab` | `social-mobility` | strong that people misjudge it, mixed on the direction | |
| 6 | `neighborhood-moves-lab` | `segregation` | thin | |

For all six: invented towns, or real figures with a source and a year on the picture. People vary in look and are never sorted by look; groups in a model are shown by the color of a door or a
ticket, never by skin, dress or name. "?" says what each model leaves out.

## 1. `job-chairs-lab` (free)
**Idea:** what a person does can decide who is left without a job; the number of jobs, and whether they fit, decides how many are left.
**Evidence (moderate).** [Norris 2013, Teaching Sociology 41(4)](https://www.asanet.org/sites/default/files/savvy/journals/TS/Oct13TSFeature.pdf): 83 introductory students, two colleges. Belief that effort
mostly decides success was neutral before a class game and turned to disagreement after (3.08 to 3.73, p < .001). That shows a belief a simulation can move, not a wrong answer on a test.
[Andrews, ASA TRAILS](https://trails.asanet.org/article/view/challenging-the-gospel-of-individualism-an-exercise): an instructor calls stratification hard to teach because of individualism (opinion).
| Rule 10 | Smart | Fix |
|---|---|---|
| [Musical Chairs of Poverty, simulator](https://confrontingpoverty.org/the-musical-chairs-of-poverty/labor-market-simulator/): set to 2020, livable wage, education; it gave 69 jobs for 100 seekers. **Play never became active** at either width, so the run itself was not seen | Chairs for jobs; real counts; who loses kept apart from how many lose | Three settings before anything moves; dots; tells you the conclusion first; cannot change the number of jobs; never shows a case where training does cut the number |

No second tool found that does this job. **Ours:** the student moves both levers, the person and the jobs, and sees when each one changes the total.
**Picture:** a hiring hall. Twenty drawn people, a row of work stations (bakery, bus, clinic, workshop), a bench by the door for those left. **Main control:** drag the number of jobs, 8 to 22.
Second, quiet: tap a person to train them. **Moves:** people walk to a station and sit; when one is trained, two people swap places; a new station rolls in.
**Presets:** Too few jobs. Jobs that need a certificate. Shop closes. Enough jobs.
**Test yourself:** How many are left (compute). Who or how many (which number does this change move). Trouble or issue (a case with counts and years). Which remedy reaches this. Make it happen (on the picture).
**Model:** 20 seekers, each trained or not; jobs open to all, and jobs that need training. Filled = the best possible match. Checked here: 14 open jobs leave 6 out whether 0, 4 or 8 people are trained.
12 open jobs and 8 that need training leave 6, 4, 2, 0 out as 2, 4, 6, 8 are trained. Both must be on screen: that is what keeps the tool from taking a side. Left out: pay, time, moving, luck, jobs created by skill.
**Nearest ours:** Microeconomics Factor lab (read in its code, not run): one employer hiring at a wage, with job seekers queuing at the gate under a minimum wage. It asks how many one firm hires, never who is left or whether the cause is the person or the number of jobs.

## 2. `third-variable-lab`
**Idea:** compare people who are alike in the third variable, and a gap can vanish, shrink, stay or turn round.
**Evidence (strong).** [97 advanced psychology students](https://link.springer.com/10.1186/s41235-021-00347-5): asked for other explanations of a correlation, 34% gave only one before teaching; the score for other
theories rose from 1.68 to 2.44 of 4. [Batanero and others](https://chance.dartmouth.edu/teaching_aids/IASE/15.Batanero.pdf) (19 first year students): the belief that an association must be causal was the one idea a computer course
did not shift. [Schneiter 2013](https://jse.amstat.org/v21n1/schneiter.pdf), a mild counterpoint: 53 of 60 could spot a reversal, but the authors say a table does little to show why it happens.
| Rule 10 | Smart | Fix |
|---|---|---|
| [Simpson's Paradox Model, Bilkent](https://cansi.bilkent.edu.tr/wp-content/themes/mac-academic-theme/assets/labs/simpsons-paradox.html), ran: 50.4% against 69.6% overall while A leads in both groups | Rates inside groups are fixed; only the mix moves | Four sliders, five number cards, two charts; no people; only the reversal case |
| [Simpson's Paradox applet, Utah State](https://www.usu.edu/math/schneit/ctis/sp/), opened | Real data sets; a slider for the mix | A line plot that itself needs teaching; a page of instructions |

**Ours:** the same drawn people walk from two crowds into rooms of like people, so the student sees that nobody changed, only who is compared with whom.
**Picture:** a town square with two crowds (gets a printed newspaper, does not), a raised hand for "voted". **Main control:** drag how unevenly age is spread between the crowds.
One switch, "Compare the same age", opens the doors of two rooms. **Moves:** people walk; the bracket that marks the gap grows, shrinks or flips.
**Presets:** The gap vanishes (newspaper and voting, the lesson's own case). It shrinks. It stays. It turns round (two clinics, mild and severe cases). Two towns, old and young (death rates: this is where age adjustment lives).
**Test yourself:** Which percent (choose the base, then read it). Gap before and after. What happened (vanished, shrank, stayed, reversed). Name a likely third variable. Third variable, reverse cause or chance. Weight to a standard town.
**Model:** exact counts, no noise. Newspaper: young 8 of 20 readers and 32 of 80 others vote (40% both), old 56 of 80 and 14 of 20 (70% both). Overall 64% against 46%, so a gap of 18 points that is 0 in each room; at an even mix it
is 0 outside too. Gap = difference in the share who are old × 30 points. Clinics: 18/20 and 40/80 (58%) against 68/80 and 8/20 (76%). All invented. "?" adds: controlling for the wrong thing (an effect of the cause) can hide a real one.
**Nearest ours:** Statistics Probability trees (flips "given" in one table) and Design randomizer (stops confounding before the data). Neither holds a third variable steady in data that already exist.

## 3. `crime-count-lab`
**Idea:** the police count can rise while crime stays the same or falls, because it is crime times reporting times recording.
**Evidence.** Strong on misjudging: [Vandiver and Giacopassi](https://www.ojp.gov/ncjrs/virtual-library/abstracts/one-million-and-counting-students-estimates-annual-number-homicides): of 323 introductory students almost half put yearly US murders at 250,000 or
more. [Gallup, October 2026](https://news.gallup.com/poll/716657/views-crime-remain-positive-years.aspx): 46% of adults said national crime was up, against federal figures that show a sharp fall in 2025. **Thin on this tool's exact point:** no study was found that tests whether
students mix up reported and real crime.
| Rule 10 | Smart | Fix |
|---|---|---|
| [FBI Crime Data Explorer](https://cde.ucr.cjis.gov/LATEST/webapp/#/pages/explorer/crime/crime-trend), opened | Draws the share of people covered beside the count. On 2026-12-30 the last months plunged as coverage fell to about half: the lesson in one picture | Never says so in words; opens on assault; long page of tables |
| [NCVS Dashboard, BJS](https://ncvs.bjs.ojp.gov/multi-year-trends/crimeType), opened | Victims' answers since 1993, with a filter for reported or not | Charts only; no police count beside it |

**Ours:** both counts of the same thefts stand side by side, and the student moves the one thing the headline leaves out.
**Picture:** a street with bicycles and parcels gone (thefts only). Slips travel to a police desk with a log book; a survey worker knocks on doors with a clipboard. **Main control:** the share of victims who call.
Second, quiet: how many thefts there were. **Moves:** slips fly to the desk or stay in a drawer; the two books fill; a newspaper headline prints from the log.
**Presets:** New phone line. More thefts. Fewer thefts, higher count. Cars against parcels. Officers record less.
**Test yourself:** Find the police count. Find the true number from count and rate. Crime, reporting or recording? Which source would show it. Fix the headline. Make it happen.
**Model:** log = thefts × share reported × share recorded, in whole slips. Last year 120 × 25% = 30. Phone line: 120 × 37.5% = 45, up half with no more theft. Fewer thefts: 100 × 45% = 45, up half while theft fell by a sixth. More thefts:
160 × 25% = 40, both up a third. Real anchors, [Criminal Victimization 2024](https://bjs.ojp.gov/document/cv24.pdf), Table 4: 25.4% of other thefts and 75.0% of car thefts reported. "?" lists what a survey misses (shops, murder, people it never reaches) and that a real one asks a sample.
**Limit:** thefts only. No violent or sexual crime, no offenders drawn, no neighborhood marked as bad.
**Nearest ours:** Statistics Sampling lab (bias in who is asked). It has no second source and no filter between event and record.

## 4. `income-wealth-lab`
**Idea:** income flows in, wealth is what has piled up, so the same paycheck can sit on very different ground.
**Evidence (strong for adults; no student sample).** [Eriksson and Simpson 2012](https://www.cambridge.org/core/product/21CE93711F71C23D9037A23A40CF63B7/core-reader): five online surveys. The same people judged wealth far more equal when asked for each fifth's percent than when asked for average
dollars, and 58% said they had not seen how the two questions connect. It warns us too: percent of a fifth is a hard format, so show households and coins first.
| Rule 10 | Smart | Fix |
|---|---|---|
| [Fed, Distributional Financial Accounts](https://www.federalreserve.gov/releases/z1/dataviz/dfa/distribute/chart/), opened | Real, current (to 2026 Q3); wealth by wealth or by income group | Trillions of dollars; the bottom half is a line too thin to see; no income beside it |
| [Income Comparator, World Inequality Database](https://wid.world/income-comparator/), first screen only | Keeps income and wealth as two questions | Asks for your own money (ours never does); one at a time, so never compared |

**Ours:** two households with one paycheck, side by side, through years and then through a layoff.
**Picture:** two kitchens in one building in cutaway. Pay comes in as a stream, spending runs out, savings stand as a tank under each floor, debt as a hole below the line. **Tab 1, Same pay:** drag the years. **Tab 2, A hundred
households:** drag along the line of households and read what share of the coins they hold; a switch turns income coins into wealth coins. **Moves:** level rises or drains; coins pour; the picture follows each month after a layoff.
**Presets:** Same pay, different start. Help with a home. Student debt. Both lose the job. High pay, nothing saved.
**Test yourself:** Income or wealth. Net worth from a list. Months a household can last. Wealth after some years. Read a share (bottom half, top tenth). True or false about two households.
**Model:** wealth next year = wealth × 1.04 + saving (4% real return, our choice, said on "?"). Saving $5,000 a year for 20 years gives $148,890; the household that began with $200,000 has $587,115. Months = savings ÷ monthly spending. Tab 2 uses the
lesson's own sourced figures (Census 2024 income, Fed 2026 wealth); the builder checks them and the match with the figure `hundred-households-hundred-coins`. No personal advice, no race labels in the picture; the lesson covers the racial wealth gap.
**Nearest ours:** Microeconomics Graph Studio, Lorenz curve (drag the curve). It never shows income turning into wealth. No Lorenz drawing here: link to that one.

## 5. `mobility-ladder-lab`
**Idea:** doing better than your parents and moving up the line are two different things.
**Evidence (strong that people get it wrong, mixed on which way).** [Davidai and Gilovich 2018](https://dlab.sauder.ubc.ca/sjdm/journal/17/17911b/jdm17911b.html): online samples guess about 1 in 6 poor children reach the top fifth, against about 1 in 20 in the data they use; 91% rank the US too high among
15 countries. [Cheng and Wen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6628797), 3,077 adults, national sample: the opposite error, people expect more persistence than exists (slope 0.65 against 0.34). So the tool must **never tell students they are too hopeful**. No study of
students mixing up absolute and relative was found.
| Rule 10 | Smart | Fix |
|---|---|---|
| [Opportunity Atlas](https://www.opportunityatlas.org/), opened; the map button stayed "pending", so not used | Real children followed to adulthood; place matters | Needs a place and a map skill; shows where, not what kind of mobility |
| New York Times, Make Your Own Mobility Animation | **Blocked in the cloud browser**, not seen; the builder must not claim it | |

**Ours:** one hundred children climb on a staircase that can itself rise, so both kinds of mobility move at once and are counted apart.
**Picture:** a wide outdoor staircase of five landings with parents standing on it; the whole hillside can lift. **Main control:** tap the landing where the children start (five), then their hundred walk to where they land. Second, quiet: how much all
incomes grew. **Moves:** children walk up, down or stay; the ground lifts under everyone; two counters, "earn more than parents" and "stand higher than parents".
**Presets:** United States, born 1980 to 1982. Everyone rises, nobody passes. Trading places, no growth. An even chance for all. New kinds of jobs open (structural).
**Test yourself:** Read the table (row, column, both ways). Absolute or relative. Structural or exchange. Within one life or between generations. Compute a share that moved up. What would an even chance look like.
**Model:** [Chetty and others 2014, Table II](https://eml.berkeley.edu/~pkline/papers/w19843.pdf), children by parents' fifth, percent landing in fifths 1 to 5. From 1: 33.7, 28.0, 18.4, 12.3, 7.5. From 2: 24.2, 24.2, 21.7, 17.6, 12.3. From 3: 17.8, 19.8, 22.1, 22.0, 18.3. From 4: 13.4, 16.0, 20.9, 24.4, 25.4. From 5: 10.9,
11.9, 17.0, 23.6, 36.5. Sums are 99.9 to 100.1; the reader summarized a PDF table, so check it against the page. Over all five, about 37% land higher, 28% the same, 35% lower. Growth must come from **invented** landing incomes, marked so: a real share who out-earn their
parents needs the full data, so show the lesson's sourced figures beside it, never as the model's output. Denmark (11.7%) and Canada (13.4%) use different samples: "?" only, with that warning.
**Nearest ours:** none. Population lab's Generations tab follows cohorts by age, not by position.

## 6. `neighborhood-moves-lab` (build last; the lead may drop it)
**Idea:** a sorted map does not tell you its cause: mild wishes can make one, and so can a rule that shuts a door.
**Evidence (thin).** [Su, dissertation, Arizona State](https://keep.lib.asu.edu/system/files/c7/Su_asu_0010E_22700.pdf): students tend to read a group pattern as somebody's plan, but with ants and natural selection and 28 teenagers, not with housing. [Levy and Wilensky 2008](https://ccl.northwestern.edu/testsite/2008/Levy&Wilensky_InventingMidlevel.pdf) points the
other way: nine of ten sixth graders kept person and group apart. It stays because check 2 is the strongest of all here (nobody predicts the result) and the lesson names the wrong idea it answers.
| Rule 10 | Smart | Fix |
|---|---|---|
| [Parable of the Polygons](https://ncase.me/polygons/), opened; its board did not run in this browser | One rule in one sentence; you move the first few yourself; starts from a sorted town too | A long page; shapes; wishes are the only cause on offer; ends with a moral |
| [NetLogo Web, Segregation](https://www.netlogoweb.org/launch#https://www.netlogoweb.org/assets/modelslib/Sample%20Models/Social%20Science/Segregation.nlogox), ran: at 30% wanted, alike neighbors went from 50.3% to 75.8% in 18 steps | One number tells the story | Lab controls; colored squares; nothing about barriers |

**Ours:** the same town, once sorted by wishes and once by a closed door, so the student learns that the map alone cannot say which.
**Picture:** a town from above, 12 by 12 lots, 126 houses with blue or yellow doors, empty lots with grass. **Main control:** how many like neighbors a household wants, 0 to 50%. A switch for the second case: a rule closes one side of town to
yellow doors, and wishes are set to 0. **Moves:** a van leaves an unhappy house for an empty lot; doors light when settled.
**Presets:** No wishes. A third. Half. Closed side, no wishes. Rule lifted (the map stays as it is).
**Test yourself:** Will this house move (count neighbors). Dissimilarity index of a small town. Same map, which cause: what evidence would tell. Person or pattern. What the model leaves out.
**Model:** Schelling moves, one household at a time to a random lot that suits it. Run here, 30 towns a setting, 12% empty: average share of like neighbors 50% at the start; 57% when a fifth is wanted, 77% at 0.3, 82% at 0.4, 87% at 0.5. Above 0.6 it stops settling, so the
knob ends at 0.5. Closed side with no wishes at all (200 towns): 85%, dissimilarity 0.63. [Clark and Fossett 2008](https://ccpr.ucla.edu/wp-content/uploads/2024/04/Understanding-the-social-context-of-the-Schelling-segregation-model.pdf): wishes alone can produce sorting, and the data cannot say how much each cause did.
**Must be on the picture, not only behind "?":** "In US cities, law, lenders and violence did much of this" with a link to the lesson. Otherwise the tool teaches the wrong idea the lesson corrects.
**Nearest ours:** Human Geography City lab (Census tracts, Neighborhood change). It shows patterns and one street over time, never households choosing or a barrier.

## Considered and dropped
| Candidate | Reason |
|---|---|
| Percentages in two way tables | Students do struggle ([Schield](https://ww2.amstat.org/meetings/proceedings/2012/data/assets/pdf/306663_76898.pdf): 19% read one table percent right), but Probability trees, "Flip the question", already does this well and is free. "Which percent" is a problem kind in pick 2; link the topic to that tool |
| Age standardized rates | Same idea as pick 2 with age as the third variable: a preset and a problem kind there. The only student source found has 24 students. Better as its own tool in Biostatistics |
| Demographic transition | Population lab, Transition tab, is already as good |
| Sampling bias | Sampling lab already has convenience and voluntary samples, with a sample size knob |
| Lorenz curve and Gini | Graph Studio has it; Gini goes in the notes |
| Social networks, weak ties | The closest to a seventh. A causal test exists ([LinkedIn, 20 million people](https://pubmed.ncbi.nlm.nih.gov/36107999/)) and adults [see more clusters than there are](https://www.heinz.cmu.edu/faculty-research/profiles/profiles/david-krackhardt/_files/2008obhdp-smallworld.pdf), but nothing found shows students struggle |
| Thresholds and crowds | [Granovetter 1978](https://www.gwern.net/doc/sociology/1978-granovetter.pdf) is a fine model (one changed person, 100 rioters or 1), but no student evidence found, and the usual case is a riot, against what the lesson teaches about crowds. Conformity is in Psychology's Social influence |
| Intersecting categories | Instructors write about it; no study of student error was found, only teaching guides. A table with four cells does the job, and it is close to pick 2 |
| Divorce rates | The "half of marriages" claim is common, but the [source opened](https://sites.lsa.umich.edu/qmss/2023/01/20/what-percentage-of-marriages-end-in-divorce/) cites no survey of what people believe. The lesson's figure shows it well |
