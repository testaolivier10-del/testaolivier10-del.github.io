# Brief: chapter author (Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition)

Everything in `docs/college-courses-3-author.md` applies (general not one college's course, not a copy of what the site has, own folder, terms, format, counts, checks,
commits), with these changes. Branch `claude/college-courses-4`. Self reports: `docs/college-courses-4-reviews/<key>-<chapter>-self.md`. Doubts for a person:
`docs/college-courses-4-needs-author.md`. Set each topic's `practices` in the map (1 to 6) when you write it.

| Course | Topic(...) | Recipes: header of | Reader |
|---|---|---|---|
| Calculus | `Topic('collegecalculus','ccl',chapter,id)` | `collegecalculus/assets/ccl-calc.js` | algebra and trigonometry, perhaps rusty; no calculus |
| Introductory Psychology | `Topic('intropsychology','ips',chapter,id)` | `intropsychology/assets/ips-calc.js` | a first year student; nothing assumed |
| Sociology | `Topic('sociology','sgy',chapter,id)` | `sociology/assets/sgy-calc.js` | a first year student; nothing assumed |
| Developmental Psychology | `Topic('developmentalpsychology','dvp',chapter,id)` | `developmentalpsychology/assets/dvp-calc.js` | no psychology assumed: a term from intro psychology is explained again |
| Nutrition | `Topic('nutrition','ntr',chapter,id)` | `nutrition/assets/ntr-calc.js` | no college biology or chemistry assumed |

**Overlap to watch:** AP® Calculus AB and BC, AP® Psychology, AP® Human Geography (population, cities), Biostatistics, Human Physiology, Biochemistry, A&P, and the two psychology
courses here with each other. Run `python3 scripts/college_overlap.py <key> <chapter>`. New functions, settings, studies told in new words, new data.

**Calculus.** `expr(...)` takes a typed derivative, antiderivative or other expression and accepts every equivalent form: give `lhs="f'(x) ="`, a `domain` where the key is real, and
`mode='constant'` when + C is needed. Use it for most "find the derivative or integral" questions. Name each theorem's conditions. Radians. Idea on a graph before symbols; every
curve is computed from its real equation. Notation: teach Leibniz and prime notation both. Where books differ (shape words for concavity, log for ln), accept both.

**Introductory Psychology.** Name the study, its people and its limits. Say plainly when a classic was criticized or did not replicate (Stanford prison study, ego depletion, facial
feedback, learning styles). Disorders by the current DSM-5-TR, in our own words, never its criteria copied. Person first wording. Cases are invented adults.

**Sociology.** Every statistic has a source and a year (Census Bureau, BLS, Pew, UN, World Bank). Each theory in its strongest form, then its main criticism. On contested political
questions describe the positions fairly and take no side; a question never has an opinion as its key. Patterns in groups, never claims about a person.

**Developmental Psychology.** Ages are typical ranges, and say so. CDC milestone ages follow the current CDC list, dated. Say which culture and cohort a finding comes from. No
parenting or medical advice. Maltreatment: what it is, its effects and how to report it, no descriptive detail.

**Nutrition.** General science only, never advice to the reader. Reference values with source and year (DRI tables, the current Dietary Guidelines, FDA Daily Values). Never call a food good
or bad. No diets, meal plans, fasting schedules, calorie targets or "how to lose weight" steps: `weight-management` covers what trials found. Energy questions use invented adults, never
the reader's own numbers. Supplements: evidence and safety, never a dose to take. Infant feeding and formula follow CDC or AAP, dated.

**Eating disorders, suicide, substance use (all three courses).** Warning signs in general words, causes, treatment that works, how to help, and where to get help (988 in the US). Never
weights, calorie amounts, methods, or tips that could be copied; no data sets, calculations or cases built on them. If a safety check stops you, skip the topic and say so.

**Web (2026-12-30, 12:20; replaces every earlier web rule):** at most 15 WebSearch calls an author. A helper's search returns only titles and addresses, so **open the page with WebFetch**: only an address
your own search returned, exactly as returned, at most 20 pages. If a page is refused or declined, use another source or list the fact as not confirmed; use no other web tool. Never put a source line under a
number you did not read there: give the number without a precise source, soften it, or make the data invented and marked so. Health facts, statistics and study results first. Keep 2 searches for lookalikes.
**Shared folder:** ten authors commit here at once. Commit only your own paths, never `git add -A`, never push, stash, reset or switch branches. Never add, rename or reorder a topic: ask in your reply.
Map edits go through `concepts(...)` (it locks the file) or a short script holding the same lock.
**Outline file:** read `docs/college-courses-4-reviews/<key>-outline.md` before you write: the points each topic must fold in, the order traps and the dated reference facts. Its `everydayWords` are
allowed in the map only when the word is a concept's term or alias there; otherwise a plain word needs no entry.

## Notes for Calculus
(first author, chapters 1 and 2, 2026-12-30; the scripts of those chapters are gone, their JSON is the example)
- **Graphs:** `scripts/college_calculus.py` (header is the guide): `Graph(x0, x1, y0, y1, box)` with grid, axes, curve, dot (open or filled), line, under, label. Every curve comes from its real equation.
  Keep the box top at 54 or more so the y label misses the heading. Browsers draw ² ³ θ π √ −, but not a raised minus one: write "the inverse", not f⁻¹, in a picture.
- **Second working:** `check('collegecalculus', topic, {item number: value or expression})` compares every typed or numeric key with an answer you worked out another way. Use it on each topic.
- **`expr` items count as problems.** Exact numbers are `expr` too: key `pi/3` or `-sqrt(2)/2`, with "Give the exact value" in the question (a rounded decimal gets its own hint). `num` takes one typed number or a/b.
- **The grader accepts any equal form, so the starting form is "right" as well.** If the question gives a formula and asks for a simpler one, add `forbid=['(']`, `['|','abs']`, `['ln','log']`:
  an equal answer that still holds one of these is sent back, not marked. Otherwise ask for something the question does not show.
- `domain` must keep the key real and finite. Several variables: `vars=['x','h']`. Typed `log` is accepted for ln with a note, `log2(x)` and `log_2(x)` work, and a phone's capital X is read as x.
- Limits that are infinite or do not exist: use `one` or `fill`, no typed answer. A key of 0 needs `tol`.
- In notes write `\lt` and `\gt` inside math (a bare < is read as a tag by the word count). Use raw strings for notes.
- Formulas do not count toward the 700 words of a notes page, so a page that looks long can fail.
- Numeric keys: `R('value', 'arctan(x)', 0.5)` evaluates any expression at a number, and arguments nest.
- (chapters 6 and 7) Typed answers read `sinh(x)`, `sinh^-1(x)` and the other hyperbolic names; in math write `\sinh`, `\cosh`, `\tanh`, `\coth`, and `\operatorname{sech}`. `G.implicit(F)` draws F(x, y) = 0.
  On an implicit curve the grader compares formulas in x and y as they stand, so ask for forms that follow from differentiating, not ones simplified with the curve's equation.
- (chapters 16 and 17) `n!` works in typed answers and recipes (`R('partialSum', '1/n!', 0, 5)`); use `vars=['n']`, a positive domain and `forbid=['!']` when factorials have to go. `(-1)^n` has no value between whole
  numbers: ask for the size or for a sum. In the frames and options of `fill` write aₙ, rⁿ and √, since `^` and `_` show as typed. Partial sums as dots: `G.dot` in a loop.

## Notes for Developmental Psychology
(first author, chapters 1 and 2, 2026-12-30)
- **Helper:** `scripts/college_developmental.py` (header is the guide): people of any age drawn to scale, plots from data, text sets (`t.passage`), `done(t)` for all checks, and the commit.
- **Taught in chapters 1 and 2, so use them and do not claim them again** (one line of reminder is enough): plasticity, the period names, critical and sensitive period, mean-level change and rank-order
  stability, cohort, SES, correlation, experiment words, the four designs, attrition, assent; Freud's and Erikson's stage names ("trust versus mistrust" and the rest are aliases of psychosocial stages);
  conditioning, reinforcement, punishment, observational learning, self-efficacy; Maslow's and Rogers's terms; schema, assimilation, accommodation and Piaget's four stage names; zone of proximal development,
  scaffolding, private speech; sensory, working and long-term memory, processing speed; the five systems; imprinting; dynamic systems theory.
- **Left for later chapters, in plain words here:** attachment, temperament, identity, object permanence, conservation, egocentrism, theory of mind, executive function, habituation, self-concept, rehearsal, metacognition.
- **Length:** the content check allows the right option to be the longest in 40% of the single-answer items, and first drafts run at 70%. Write the key short and give one wrong option the extra words.
- **Avoid "all", "only", "must", "cannot", "never", "always" in wrong options** (the bank limit is 2.4%), "last answer" and "last choice" in explanations, and a `setup` mistake without an operation the parser can evaluate.
- A slot explanation in `fill` needs 20 characters or more. A set has 3 to 5 items.
- Fixed: preview boxes were looked for under another course's class name in `scripts/lib/developmentalpsychology-map.mjs`.
- Practices: 1 explain, 2 apply, 3 evaluate a study, 4 data, 5 compare ages, 6 variation or warning sign. Use 5 and 6 where the topic allows; chapters 1 and 2 have few of them.

## Notes for Sociology
From the first author (chapters 1 and 2). Nothing in the engine needed more than two small repairs: passages are now read by the order check, and preview boxes use the class `sgy-preview`.
- **Half problems, 40% in sets, with little to calculate:** any item in a set counts as a problem. Each topic has three sets of 3 or 4 items (10 or 11 of 17 items) and 6 or 7 items alone. Usual mix:
  one small table with a percent, a gap or a ratio (3 or 4 `num` a topic), then "what does this show", "what does it not show" and "what would X say"; one real table with its source;
  one passage. 14 of the 17 or more are apply or analyze.
- **A passage set:** `T.set(title, 'Read the passage. Then answer the questions.', kind='text', passage='...', source='Invented passage for practice')`. A text set needs `source`, not `invented`. Field notes,
  two columns, a letter or two reports on one event work well: ask which idea fits, what the last line adds, what it cannot show. For quotes inside a passage use ‘ ’.
- Useful recipes: `pct`, `pctChange`, `sub`, `div`, `mul`, `average`, `ratePer`. `prob` is off in `num`. Say "percentage points" when two percents are subtracted.
- **Terms owned by chapters 1 and 2** (use them, do not claim them): society, social structure and social pattern (1.1; 2.1 repeats the first two in a line), empirical evidence (1.5), social institution
  (2.1), power, capitalism, social class, class consciousness (2.3), definition of the situation (2.4), patriarchy, standpoint theory, intersectionality (2.5), reciprocity, free rider (2.6), discourse (2.7).
  The Thomas theorem is described in 2.4 without its name: 5.5 owns the name. False consciousness, rationalization, alienation, anomie, agency, norm, status and role are not used in chapters 1 and 2.
- `everydayWords` has the outline check's list plus culture, group, inequality, discrimination, organization, symbol, wealth, poverty, household, unemployment and labor union. The topic that owns one still teaches it.
  A term with a bracket, such as "power (sociology)", is not scanned: use it when the bare word has a daily sense.
- Settings already used: marriage age, dining halls, unemployment, a closed child care center, Manchester, crime beliefs (Gallup and BJS), a farmers' market, a bakery, union membership, a beach path, weekly pay by race and
  gender, a shared garden, a pool, a cafeteria, a volunteer fire company, a night bus.
- `written(...)` lists absolute words in wrong options: keep them at zero, since the bank limit is 2.4%. Its "longest" note may stay for at most 4 in 10 single items.

## Notes for Introductory Psychology
From the first author (chapters 1 and 2, 2026-12-30).
- **Helper:** `scripts/college_psych.py` (header is the guide): `skills` sets the practices, `frq` writes a written problem, `done` saves and lists problems, and `person`, `arrow`, `circ` and others draw.
- **What worked:** three or four sets of 3 or 4 items (10 to 14 of 17) and 5 to 7 items alone; 2 to 4 `num` a topic with `pct`, `pctChange`, `sub`, `div`, `mul`, `average`, `median`, `ratePer`, `zscore`; about
  800 words of notes in short sections. A table of cases ("who said what") makes a good set with no arithmetic.
- **Length of options:** first drafts fail the 40% rule. Write the right option short, and give one wrong option the extra words.
- **Taught in chapters 1 and 2: use them, do not claim them again.** 1.1 behavior, mental processes, empirical evidence, levels of analysis, nature and nurture; 1.2 introspection, the seven schools, cognitive
  revolution; 1.3 the seven perspectives, biopsychosocial approach; 1.4 basic and applied research, clinical, counseling, school, health and I-O psychologist, psychiatrist; 1.5 hindsight bias, overconfidence,
  confirmation bias, anecdote, Barnum effect, pseudoscience, peer review; 2.1 theory, hypothesis, falsifiable, variable, operational definition; 2.2 case study, survey research, naturalistic observation, self-report,
  social desirability bias, wording and observer effect; 2.3 population, sample, random and stratified sampling, convenience sample, sampling bias, WEIRD; 2.4 correlation, <i>r</i>, scatterplot, third variable,
  directionality, illusory correlation; 2.5 independent and dependent variable, groups, random assignment, within-subjects design, quasi-experiment; 2.6 confound, placebo effect, demand characteristics, experimenter
  bias, blinding, attrition, regression toward the mean; 2.7 central tendency, variability, standard deviation, normal and skewed curve, z score, percentile; 2.8 null hypothesis, <i>p</i> value, significance, effect
  size, confidence interval, false positive and negative, power; 2.9 reliability, validity (internal, external), replication, publication bias, p-hacking, preregistration, meta-analysis; 2.10 IRB, informed consent,
  assent, confidentiality, debriefing, Belmont Report, animal committee.
- **Free for later chapters to claim:** test-retest and rater agreement, kinds of test validity, deception, unconscious processing (1.1 to 1.3 use "unconscious" or "outside awareness" in plain words), conditioning, ESP.
- "Mean", "median", "mode" and "range" are not map terms, since the words have everyday uses; 2.7 defines them under central tendency and variability.
- **Told already, so do not tell again at length:** H.M. (2.2, briefly: chapter 7 owns him), Milgram and the Stanford prison study (2.10, ethics only: chapter 13 owns the findings), facial feedback and ego depletion
  (2.9: replication record with numbers), learning styles (1.5), Rosenthal's rats (2.6).
- **Fixed in this course's files:** preview boxes were looked for under another course's class name; passages (`kind='text'`) were not read by the order check; the preview script's default chapter was a Genetics one.

## Notes for Nutrition
From the first author (chapters 1 and 2, 2026-12-30).
- **Units.** A typed "Calories", "Cal" or "kcal" is one unit; "cal" stays the small calorie. mcg is the same as μg, oz the same as ounces. In a `setup`, units are optional labels
  ("26 g * 4 kcal/g" works). They never convert: 1 g is not turned into 1,000 mg.
- **Recipes that work:** `kcal(carb, protein, fat, alcohol)`, `pctKcal(g, kcal per g, total)`, `gramsFor(pct, total, kcal per g)`, `dailyValue`, `density(amount, kcal, 100)`, `riskRatio(a, n1, b, n2)`, `pctChange(from, to)`.
  A `setup` mistake that is one plain fraction does not evaluate: write `9*1/6`, not `9/6`.
- **Longest option.** The check counts characters and wants the right option strictly longest in at most 40% of single items. Write the key short from the start.
- **Rerun your earlier topics at the end.** A term that a later topic claims makes an earlier topic fail. Claim narrow terms: "dietary balance", not "balance".
- **`everydayWords` in the map** hold what a food label or the news teaches (sodium, fiber, saturated fat, vitamin C, gluten, celiac disease, molecule). Add one only if a reader surely knows it, or define it in place.
- **Taught in chapters 1 and 2, so use them freely:** nutrient, essential nutrient, macronutrient, vitamin, mineral, kilocalorie, Atwater factors, hunger and appetite, study designs, risk ratio, confounder,
  registered dietitian, subclinical deficiency, 24-hour recall, EAR, RDA, AI, UL, CDRR, AMDR, added sugars, whole and refined grain, Daily Value, serving size, nutrient density.
- **Quote guidelines with their years.** Current: Dietary Guidelines for Americans, 2025-2030 (January 2026). Protein 1.2 to 1.6 g per kg is in the guidelines; the RDA is still 0.8. Daily Values: FDA table
  in `nutrition-facts-label`. A DV is not an RDA. MyPlate was not formally ended, and the new pyramid has replaced it as the lead picture.
**From the first authors:** `college_overlap.py` prints mostly stock phrases: read the longest runs first. The content check does not read written problems of unpublished chapters: run `checkFrq` and the
term order scan on yours directly. If a map or check file has another author's uncommitted edit, commit only your paths and leave it. A second author's term that you need: use plain words.
