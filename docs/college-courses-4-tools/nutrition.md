# Nutrition (`nutrition`, `ntr`): tools plan

Planned 2026-12-30 under "Planner" in `docs/college-courses-4-tools.md`. Seven picks, not eight: nothing else passed both checks.
Every person, food brand and study in these tools is invented and says so. No tool asks the reader for anything about their own body or diet,
sets a target, ranks bodies, or counts calories.

## Status (builder and reviewer: one line per tool)
| Tool | State |
| --- | --- |
| `food-label-lab` | Built and reviewed 2026-12-30: PASS (`docs/tools-v2-food-label-lab-brief.md`) |
| `requirement-lab` | Built and reviewed 2026-12-30: PASS (`docs/tools-v2-requirement-lab-brief.md`) |
| `risk-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (two small fixes) (`docs/tools-v2-risk-lab-brief.md`) |
| `confounder-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (one small fix) (`docs/tools-v2-confounder-lab-brief.md`) |
| `water-sodium-lab` | Built 2026-12-30; independent review 2026-12-30: **BLOCK round 1, all fixes made by the reviewer, recheck PASS** (the "Up, down or the same" key ignored the sodium that sweat carries out and contradicted the tool's own model in 29% of problems; now keyed from the model. Four other fixes: the drag, the Check button, British spellings, label collisions) (`docs/tools-v2-water-sodium-lab-brief.md`). No drinking target; every case ends at the emergency line |
| `protein-pairs-lab` | Built 2026-12-30; independent review 2026-12-30: **PASS** (three fixes by the reviewer; `docs/tools-v2-protein-pairs-lab-brief.md`). Real USDA profiles and the published FAO/WHO patterns; the `protein-quality` notes' worked example was brought to the same real numbers (91%, not an invented 100%) and the question bank's invented table now says the pattern in it is invented too |
| `danger-zone-lab` | Built 2026-12-30; independent review 2026-12-30: **PASS** (four fixes by the reviewer; `docs/tools-v2-danger-zone-lab-brief.md`). Growth and cooling parameters sourced and checked against ComBase, whose appendix the reviewer opened and checked parameter by parameter |

**For the next builder.** `ntr-tools.js`, `ntr-tool-math.js`, `ntr-plot.js` and the validator frame were compared with Evolution's line by line: they work as forked and needed no change. Fixed:
`scripts/preview-nutrition.sh` (its default chapter was one of Genetics, and it stopped because an unpublished course has no path file). `food-label-lab.js` has code to copy: vessels that tilt and pour with a level
surface (`VES`, `level`, `tiltFor`, `frameOf`), jars that fill (`jar`, `grain`), the balance, the kitchen (`drawBg`), and a printed label in HTML (`paperHtml`). The site keeps text on phones at 12 px or more, so shrinking a font further does nothing.
`requirement-lab.js` has a hundred people with dyed shirts who hop and walk (`sprite`, `seats`, `people`), useful for `risk-lab` and `confounder-lab`, a squeezed ruler whose knob follows the finger (`knots`, `spot`), and labels that step aside (`flags2`).
`risk-lab.js` draws 2,000 people at 60 frames a second by baking everybody who stands still into one picture (`bake`). `confounder-lab.js` has terraces, walls with bars and the hillside. A longer sentence under the picture
makes the scene lower and lays it out again: give that line room for its longest text, and keep a drag alive across a new layout (`drag` in `risk-lab.js`; the same fault was fixed in `requirement-lab.js`).
Never let a function read a font size it has just set while a transition runs: with reduced motion the site delays every change by a frame (`transition: none` on what you measure).

## The picks, in build order

| # | Slug | Topic (also) | The one idea | Students struggle? | Teaches by doing? |
| --- | --- | --- | --- | --- | --- |
| 1, free | `food-label-lab` | `nutrition-facts-label` (`label-claims`) | Every number on a label is for one serving, so the amount and the serving size come first | Strong | Narrow pass |
| 2 | `requirement-lab` | `dietary-reference-intakes` | People's needs differ: the EAR covers half of a group, the RDA nearly all, and below the RDA is not the same as short | Thin for students, good for misuse by professionals | Strong |
| 3 | `risk-lab` | `evaluating-claims` (`nutrition-research`) | A relative risk means little until you know the risk it starts from | Good | Strong |
| 4 | `confounder-lab` | `nutrition-research` (`vegetarian-diets`) | A third thing linked to both the diet and the disease can make a link that the diet did not cause | Strong | Strong |
| 5 | `danger-zone-lab` | `food-handling` (`foodborne-illness`) | Germs multiply by doubling while food is warm, so how fast the middle cools decides the count | Strong | Strong |
| 6 | `protein-pairs-lab` | `protein-quality` (`vegetarian-diets`) | The essential amino acid in shortest supply sets the score, and a second food can fill that gap | Fair | Good |
| 7 | `water-sodium-lab` | `dehydration-overhydration` (`fluid-balance`, `fluids-exercise`) | Low blood sodium is mostly too much water, and water then moves into cells | Thin for students, good for runners | Good |

Reserve, build only if the lead wants an eighth: `lipoprotein-lab` (end of this file). If time is short, build 1 to 5.

What "opened" means below. **Driven**: controls worked. **Opened**: page and controls read, not driven. **Failed**: did not load, nothing claimed about it.

## 1. `food-label-lab` (free)
**Evidence, strong.** [Persoskie 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5621522/), read: 3,185 US adults and one ice cream label. 24% got the whole container wrong, 41% the
percent Daily Value, 42% the effect of leaving out a serving. Among people with a four-year degree only 53.9% got all four right. It also cites a study of over 500 college
students in which nearly 90% could not define serving size. Seen as search abstracts only: Hobin 2016 (unequal serving sizes cause the arithmetic errors, pmid 26771281) and Dallas 2015
(over 78% took serving size as advice on how much to eat, pmid 26278876).
**Check 2, narrow.** The division alone belongs in notes and questions. The tool earns its place through one act: the amount moves, the label stays still, and two packages with different servings are
brought to the same amount.
**Existing tools.**
- a. FDA [Interactive Nutrition Facts Label](https://www.accessdata.fda.gov/scripts/interactiveNutritionFactsLabel/overview.cfm): opened (overview, serving size page, quiz start). No second interactive tool turned up in the search.
- b. Smart: the label itself is the menu, and it says plainly that a serving is not a recommendation.
- c. To fix: every tap opens a page of text; the amount never changes; there is one label, so nothing to compare.
- d. Ours: the student serves the food and sees what the label does and does not say about that amount.

**Picture.** A kitchen counter with an invented package cut open, a bowl beside it, and the label on the package. Food really moves from package to bowl.
**Main control.** Drag the food out (0 to the whole package). The printed label never changes; a second column, "In the bowl", does.
**What moves.** Food, and jars for sodium, fiber, calcium and added sugars that fill toward the Daily Value line. A jar can pass 100%. Lead with these four; kcal is one quiet line, never a total for a day.
**Presets.** Iced tea bottle (2.5 servings); frozen pizza, half eaten; two cereals with different serving sizes; soup, sodium; dual column pint.
**Test yourself.** Amount in a portion; %DV from grams; servings that reach a given share of a DV; which of two foods has more per same weight; back from %DV to milligrams; is the claim on the front allowed
(only claims the topic teaches).
**Model.** amount = servings × label value; %DV = amount ÷ DV × 100, DVs exactly as in the topic's table (FDA, checked December 2026). Labels are rounded by law: generate labels from true values, round
them by FDA's rules, and accept answers from the printed values. The rounding rules (21 CFR 101.9) were not opened in this plan; the builder must.
**Nearest LevlPrep tool.** None. **Care:** no food is called good or bad, no "best choice", no day total.

## 2. `requirement-lab`
**Evidence.** Thin for students: no study of students was found. Good for misuse: a [review by DRI panel authors](https://pubmed.ncbi.nlm.nih.gov/24117790/) (abstract read) reports a growing number of cases where the wrong DRI was used or one was
used wrongly, and the [National Academies report](https://www.nationalacademies.org/read/9956/page/73) (chapter 4 read) spends pages on why the RDA cannot be a cut-off for a group.
**Check 2, strong.** Each need is hidden in real life. Here it can be drawn on every person, so the student sees who is short at an intake and why counting below the EAR works.
**Existing tools.** a. None found: one search returned only book chapters and papers. The best existing version is the report's scatter of intake against need, read, not interactive. b. Smart: people above the EAR who are
still short roughly cancel people below it who are fine. c. To fix: static, and written for professionals. d. Ours: each person carries a need, and the student moves the intake and watches who is covered.

**Picture.** A town square with 100 drawn people, each holding a glass whose fill line is their own need. Behind them the same people stand as a bell-shaped heap. Bodies are all alike in size: need is on the glass, never on the body.
**Main control.** The shared intake, dragged from 0 past the UL. Glasses fill together; covered glasses turn the "enough" color.
**Second tab, A real group.** Everyone eats a different amount. The student drags a cut line and compares "below the line" with "truly short". At the EAR they nearly agree; at the RDA the line counts far too many.
**Presets.** Vitamin C, women 19 to 30 (EAR 60 mg, RDA 75); vitamin C, men (75, 90); iron, women 19 to 50 (EAR 8.1 mg, RDA 18, long tail); invented nutrient with wide spread; only an AI (needs hidden, the line cannot be drawn).
**Test yourself.** EAR and SD to RDA; share covered at an intake; does this person fall short (certain, likely, cannot tell); share of a group at risk; which value to use for a person or a group; above the UL.
**Model.** Need ~ normal(EAR, CV × EAR), CV 10% unless the topic says otherwise; covered = Φ((intake − EAR) ÷ SD); RDA = EAR + 2 SD, published rounded value shown beside it. Iron needs a skewed curve and the
cut line fails there, which the report says too: show it as the exception. Group tab checked here by simulation (EAR 60, SD 6; intakes mean 70, SD 20): truly short 31.6%, below the EAR 30.9%, below the RDA 54.1%.
The cut-point method also needs intakes that vary more than needs and are not tied to them; say so under "?". Risk above the UL has no known curve: shade it, give no percent.
**Nearest LevlPrep tool.** AP® Statistics Distribution areas (normal areas, no needs or intakes). Dose and response is about toxicity.

## 3. `risk-lab`
**Evidence, good.** [Sheridan and Pignone 2002](https://pubmed.ncbi.nlm.nih.gov/11874195/), abstract read: 62 first-year medical students. 90% could say which drug worked better, only 61% could work out how much it changed the risk; with number needed to treat, 25% against 75% for the
other formats. One school, 46% response.
**Check 2, strong.** The same "50% higher" laid over two crowds, a rare disease and a common one, shows what a sentence cannot.
**Existing tools.**
- a. Cambridge [RealRisk](https://realrisk.wintoncentre.uk/): opened, with one of its finished examples and the first input screen. Michigan [Icon Array](https://www.iconarray.com/): opened. "Spinning the Risk" (understandinguncertainty.org): failed, site down.
- b. Smart: RealRisk insists on a baseline risk and ends in "about 4 in 100, about 7 in 100". Icon Array uses whole people.
- c. To fix: RealRisk is a nine-page form with the picture at the end, and a small change is a sliver on a 0 to 100% axis. Icon Array draws one number at a time and asks the user for it.
- d. Ours: move the starting risk and watch one headline stay the same while the number of people changes.

**Picture.** Two crowds of 1,000 rendered people in a park, same people, without and with the food. Extra cases step forward in their own color. The headline hangs above as a newspaper.
**Main control.** The starting risk (1 in 1,000 to 300 in 1,000, log track). Quiet control: the relative risk (0.5 to 3).
**What moves.** People step forward or back; the headline does not change, and that is the point.
**Presets.** Rare disease, doubled; common disease, up 10%; a protective food; "50% lower" from 2 in 1,000; the course's processed meat example only if its topic gives sourced figures with a date.
**Test yourself.** Relative risk to extra cases per 1,000; two rates to relative risk and difference; which headline matters more; number needed to treat or harm; what is missing from this headline; rewrite a headline (tap to build).
**Model.** risk₁ = risk₀ × RR, capped at 1; difference = risk₁ − risk₀; per 1,000; NNT or NNH = 1 ÷ |difference|. Whole people are drawn, exact values shown in "?". Relative risks only, no odds ratios.
**Nearest LevlPrep tool.** Microbiology Outbreak Lab has attack rates and AP® Statistics Probability trees flips conditions. Neither compares relative and absolute change. Never "your risk".

## 4. `confounder-lab`
**Evidence, strong.** [Seifert 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8755867/), read: 97 advanced psychology students. Before teaching, 34% could offer only one other explanation for a link; drawing causes raised the mean from 1.68 to 2.44, and it held a week later. It cites work where only
about a third of college students told causal from correlational statements apart, and where 63% of people drew causes from data that were not experimental. The students were not nutrition students.
**Check 2, strong.** Sorting the people by the hidden habit and seeing the link vanish is something to do, not to read.
**Existing tools.** a. No external tool was looked for with its own search (the budget was spent); the nearest are RealRisk (above, no confounding) and our own AP® Statistics [Design randomizer](../tools-v2-stat-design-randomizer-brief.md), whose brief was read, not driven.
**The builder must do rule 10 here first.** b. Smart in ours: chance deals the groups and balance becomes visible. c. Not there: any observational study, so no false link to take apart. d. Ours: the student finds the habit that made the link, then lets chance break it.

**Picture.** A town street seen from above a fence. Invented adults walk to one of two tables (eats the food, does not). A badge for a second habit can be switched on.
**Main control.** "Sort by": nothing, smoking, exercise, age. People walk into rows and each row shows its own risk in both diet groups. A second tab, "Let chance choose", runs the trial on the same town.
**Presets.** False link (the topic's own dessert and lung cancer study: 39 of 2,000 against 33 of 3,000); hidden link; a real effect that stays after sorting; wrong thing sorted, nothing changes; a small trial that is unlucky.
**Test yourself.** Risk in each group from counts; is this habit a confounder (linked to both, not a step between); does the link survive sorting; which design fits; what may the headline say; chance or cause in a small trial.
**Model.** Each person has habit C (share differs by diet), diet D, and risk = base × RRc^C × RRd^D. Counts are dealt from exact expected values so the lesson never depends on luck, except in the small trial. "?" says that real studies cannot
sort by what nobody measured. All towns invented.
**Overlap to settle.** Introductory Psychology or Sociology may plan a correlation and cause tool. This one is about sorting a cohort; the lead should keep only one of each kind.

## 5. `danger-zone-lab`
**Evidence, strong.** [Sawant 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6310449/), passages read: 348 biotechnology and microbiology students. Only 14.5% worked out a cell count after repeated doubling; in the third-year group 30.8% used straight-line growth. [Evans 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8391554/), passages read:
207 student dietitians. Leftovers were their weakest topic, and 19% trusted smell and taste as signs that food is safe. (The 59% in that table who would let food go cold first follows UK advice, so it is not an error count.)
**Check 2, strong.** Temperature, time and count change together, and depth of the pot is something to try.
**Existing tools.**
- a. USDA [ComBase Perfringens Predictor](https://combase.ars.usda.gov/Perfringens_Predictor.aspx): driven with a two-point cooling curve; it refused to predict with fewer than five points, so no result was seen. USDA Pathogen Modeling Program: failed. LevlPrep Growth Curve Lab: opened live and its code and brief read.
- b. Smart: ComBase takes any temperature history, not one fixed temperature. Growth Curve Lab links time, a close up and the curve on one drag.
- c. To fix: ComBase wants pH, salt and a typed table and shows no food. Growth Curve Lab has one warm flask and no temperature.
- d. Ours: choose how the soup is cooled and follow its middle through the zone while the count climbs.

**Picture.** A kitchen at night: a pot of soup cut open so the warm middle glows, a counter, a fridge with its door open, a thermometer probe, a round close up of the cells.
**Main control.** Time, dragged through the evening. Quiet choices: deep pot or shallow pans; counter, fridge or ice bath.
**What moves.** Steam fades, the warm core shrinks, cells divide in the close up, faster or slower by temperature. Reheating kills cells; a toxin already made stays, as the topic teaches.
**Presets.** Deep pot on the counter; deep pot in the fridge; shallow pans in the fridge; picnic at 95 °F; warm, chill, warm again (hours add up).
**Test yourself.** Count after a number of doublings; doublings from two counts; total time in the zone; which part cools last; is it within the two-hour rule; will reheating fix it.
**Model.** Cooling: heat conduction in a slab (time grows with depth squared), solved numerically. Growth: square-root (Ratkowsky) rate against temperature, zero outside its limits, with a lag. **No growth or cooling parameters were sourced in this plan:** the builder takes
them from a published fit for one named organism and checks against ComBase with five points or more. Rules shown are the course's: 40 to 140 °F, two hours, one hour above 90 °F.
**Nearest LevlPrep tool.** Growth Curve Lab is a flask at one temperature, read on a log graph. This is food with a changing temperature and a decision. It is not advice on whether to eat something: "?" sends readers to the USDA rule.

## 6. `protein-pairs-lab`
**Evidence, fair.** [Hughes 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4221835/), read: 136 Missouri dietetic association members (10% response). 93% agreed with combining plant proteins, yet 40% did not name human amino acid needs as part of protein quality, 25% called peanut protein complete and only 18% knew PDCAAS.
[Gutjahr 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10733519/), read: 55 nutrition undergraduates averaged 66% on protein knowledge; no item results, so it does not show this point.
**Check 2, good.** The limiting amino acid changes hands as the mix changes, and that is easiest to grasp by mixing.
**Existing tools.** a. MyFoodData [protein calculator](https://tools.myfooddata.com/protein-calculator): failed, the site refused the cloud browser; a second one in the search had been removed. So none was used. The builder should try MyFoodData in an ordinary browser. b to c. Nothing claimed. d. Ours: mix two
foods and watch which stave of the barrel is shortest.

**Picture.** A wooden barrel with one stave per essential amino acid, on a kitchen table between two foods. Water fills to the shortest stave and spills there.
**Main control.** The share of protein from food A and food B (0 to 100%). Staves grow and shrink; the spill moves when the limiting one changes.
**Presets.** Rice and lentils (the topic's numbers); wheat and peanut; corn and beans; soy alone; gelatin and wheat.
**Test yourself.** Name the limiting amino acid; score one food; score a mix; smallest share of beans that reaches 100%; PDCAAS from score and digestibility; must they share a plate (no, over the day).
**Model.** Mix = protein-weighted mean of mg per g; score = lowest ratio to the pattern, cut at 100%; PDCAAS = score × digestibility. Use the topic's pattern (lysine 51, methionine + cysteine 25); the other seven values and all food profiles must come from USDA FoodData
Central and the DRI report, not opened here. Checked with the topic's values: rice alone 75%, lentils alone 88%, half and half 100% (lysine 106%); 40 to 85% lentil protein reaches 100%.
**Nearest LevlPrep tool.** None. **Care:** never suggests that plant eaters must pair foods at each meal, and never asks what the reader eats.

## 7. `water-sodium-lab`
**Evidence.** Thin for students, good for runners: [Namineni 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9050964/), read: of 210 marathon runners 84% said they knew of exercise hyponatremia, 32% could name a symptom, under 5% gave drinking to thirst as prevention. [Winger 2011](https://pubmed.ncbi.nlm.nih.gov/20876587/), abstract read: 197 runners held
misconceptions about basic physiology that often echoed advertising.
**Check 2, good.** Amount of water, amount of sodium and concentration are three things, and pouring separates them.
**Existing tools.**
- a. VisualizeBiology [Osmosis Lab](https://visualizebiology.com/tools/osmosis-lab/): started and watched run. PhET [Membrane Transport](https://phet.colorado.edu/en/simulations/membrane-transport): opened to its start screen.
- b. Smart: arrows show net flow while levels change; a dial shows the pull of the salt.
- c. To fix: a bench chamber, not a body; nothing links drinking and sweating to blood; PhET has no water movement at all.
- d. Ours: one runner's drinks and sweat change the blood, and a brain cell beside it swells or shrinks.

**Picture.** An invented runner on a course, with two joined tanks in cut-away: outside cells and inside cells, sodium as counted grains, and a brain cell close up inside its skull.
**Main control.** Water drunk each hour. Quiet: sweat rate, what is in the bottle (water, sports drink). Time runs along the course.
**Presets.** Drinks to thirst; drinks far too much, slow and cool; sweats and does not drink; sports drink, still too much; salty sweat.
**Test yourself.** Sodium level up, down or same; water or sodium the cause; which way water moves; balance in liters; sweat from body mass (invented person); too much or too little from a short case.
**Model.** Sodium ≈ exchangeable (Na + K) ÷ body water, the simplified Edelman relation as given in [this open paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC8084789/) (read); both compartments keep equal concentration; urine up to about 1 L an hour, less when ADH stays high. Hand check: 40 L of body water at 140 mmol/L plus 3 L
kept with no losses gives 130. Under 135 is low. The invented runner's size is fixed and never a control.
**Nearest LevlPrep tools.** AP® Biology Osmosis (a cell in a beaker, brief read) and the A&P ADH loops (the order of a loop). Neither has intake, sweat or blood sodium. **Care:** education, no drinking plan, no first aid.

## Reserve: `lipoprotein-lab` (`lipoproteins`)
Idea: LDL and HDL are particles that carry cholesterol; a particle shrinks and gets denser as it drops off fat. [Biggerstaff and Wooten 2004](https://pubmed.ncbi.nlm.nih.gov/15319192/) (abstract read) says students take lipoproteins for kinds of cholesterol, but it is a teaching review with no student data in its abstract, and the full paper
would not open. The course's own pages already say it well. Check 2 would pass (a particle followed from gut to muscle to liver, receptors switched off). No existing interactive was found. Build it if better evidence turns up.

## Considered and dropped
| Candidate | Why |
| --- | --- |
| Blood glucose, insulin and glucagon | Evidence is real but general: in the [Homeostasis Concept Inventory study](https://researchdiscovery.drexel.edu/esploro/outputs/journalArticle/The-impact-of-instruction-on-undergraduates/991022040178204721) (abstract read) the idea that control only acts away from the set point survived teaching. But Biochemistry's Fuel Map Lab, the A&P loops and VisualizeBiology's free simulator (opened; its page lists a glycemic index experiment) already do this. It belongs to Human Physiology if anywhere |
| Glycemic index against load | No study of students misreading it was opened; one multiplication, which the notes and bank cover |
| Digestion and absorption along the gut | No college evidence opened that this is misunderstood, only that teachers call it hard to see. A good free simulator exists (VisualizeBiology digestive system, opened). It would be a tour, not an act |
| Iron with enhancers and inhibitors | The surveys found were of adolescents and pregnant women, not students. A meal model exists (Hallberg and Hulthén 2000, abstract read) but its equations were not opened, and single-meal effects overstate a whole diet ([PMC5533300](https://pmc.ncbi.nlm.nih.gov/articles/PMC5533300/)) |
| Calcium balance | No evidence searched for or found; the PTH loop is in A&P Feedback loops |
| Energy balance and weight change | The 3,500 kcal rule is a documented error, but the tool would turn eating into pounds. Dropped for the course caution |
| BMI, body composition, energy needs, eating disorders | Ruled out by the course caution |

## Limits of this plan
- 25 searches, the full budget. Papers marked "abstract" were not read in full.
- PubMed put a browser check in front of the cloud browser; it was left alone, and the abstracts were read through a page reader. MyFoodData refused the cloud browser and was not tried another way.
- Fuel Map Lab is Premium, so live it showed only the lock: its brief and code header were read instead.
- Numbers marked as not sourced (label rounding, growth and cooling, amino acid profiles) are the builders' first job.
