/* Scored example answers for the FRQ grader's prompt (docs/frq-grader.md).

   One part of one real question per course, with three authored answers:
   full credit, partial and none, each graded point by point the way the
   grader must grade. They teach the three things a model gets wrong most:
   applying the rubric's own wording (units "with units" means units), the
   quote rule (no exact words, no point), and context (a conclusion about
   the sample is not one about the population).

   These are LevlPrep's own authored answers, not College Board samples. The
   questions they use are left out of the accuracy eval
   (scripts/frq-eval/cases.mjs checks), so the eval never grades a question
   the prompt has already shown the answer to. Changing anything here changes
   GRADER_VERSION's prompt digest, so cached grades are not reused. */

export const CALIBRATION = {
  apbio: {
    id: 'frq-density-bands',
    question: 'Bacteria grown in light nitrogen (14N) were moved to heavy nitrogen (15N) and divided once per generation. Percent of DNA at each density: generation 1: light 2%, intermediate 96%, heavy 2%. generation 2: light 1%, intermediate 51%, heavy 48%.',
    parts: [
      { label: 'a', prompt: 'Calculate the expected percentages of light, intermediate and heavy DNA at generation 3 if replication is semiconservative.',
        rubric: ['Light 0%, intermediate 25%, heavy 75% (2 of 8 molecules keep an old light strand paired with a heavy one; 6 are fully heavy).'] },
      { label: 'b', prompt: 'Describe how the data for generation 1 rule out the conservative model.',
        rubric: ['Describes that the conservative model predicts half light and half heavy at generation 1, with no intermediate DNA, but 96% of the DNA is intermediate.'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { a: 'After 3 generations there are 8 molecules. 2 have one old light strand and one heavy strand, the other 6 are all heavy, so 0% light, 25% intermediate, 75% heavy.',
                b: 'In the conservative model the old molecule stays fully light and the copy is fully heavy, so generation 1 should be 50% light and 50% heavy with no hybrid band. But 96% of the DNA is intermediate.' },
        grade: { a: [{ quote: '0% light, 25% intermediate, 75% heavy', reason: 'Gives all three expected percentages for generation 3 correctly.', earned: true }],
                 b: [{ quote: 'generation 1 should be 50% light and 50% heavy with no hybrid band. But 96% of the DNA is intermediate', reason: 'States the conservative prediction and contrasts it with the 96% intermediate data.', earned: true }] } },
      { kind: 'partial',
        text: { a: 'Half of the DNA would be intermediate and half would be heavy, 50% and 50%.',
                b: 'The conservative model predicts some DNA stays light and some is heavy, but almost all of the DNA at generation 1 is intermediate (96%), so it is not conservative.' },
        grade: { a: [{ quote: '', reason: 'The student gave 50% intermediate and 50% heavy, which is generation 2, not the 25% and 75% expected at generation 3.', earned: false }],
                 b: [{ quote: 'The conservative model predicts some DNA stays light and some is heavy, but almost all of the DNA at generation 1 is intermediate (96%)', reason: 'Names the conservative prediction (light and heavy, no hybrid) and the 96% intermediate result; the exact 50/50 split is not required by the accepted answers.', earned: true }] } },
      { kind: 'no credit',
        text: { a: 'The DNA gets heavier each generation so it would be mostly heavy.',
                b: 'The conservative model is wrong because the bands at generation 1 look different.' },
        grade: { a: [{ quote: '', reason: '"Mostly heavy" gives no percentages, and the point needs 0%, 25% and 75%.', earned: false }],
                 b: [{ quote: '', reason: 'Says the bands "look different" without stating what the conservative model predicts or the 96% intermediate result.', earned: false }] } },
    ],
  },
  apchem: {
    id: 'frq-ethanol-hess',
    question: 'Reaction 1: C(graphite) + O2(g) → CO2(g), ΔH° = −393.5 kJ/mol. Reaction 2: H2(g) + ½ O2(g) → H2O(l), ΔH° = −285.8 kJ/mol. Reaction 3: C2H5OH(l) + 3 O2(g) → 2 CO2(g) + 3 H2O(l), ΔH° = −1366.7 kJ/mol. Target: 2 C(graphite) + 3 H2(g) + ½ O2(g) → C2H5OH(l).',
    parts: [
      { label: 'b', prompt: 'Calculate ΔH° for the target reaction.',
        rubric: ['Correct manipulation: Reaction 1 × 2, Reaction 2 × 3, Reaction 3 reversed, with each ΔH adjusted the same way. Also accept: 2(−393.5) + 3(−285.8) + 1366.7',
                 'Correct answer with units: −277.7 kJ/mol. Also accept: −278 kJ/mol'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { b: 'ΔH = 2(−393.5) + 3(−285.8) − (−1366.7) = −787.0 − 857.4 + 1366.7 = −277.7 kJ/mol' },
        grade: { b: [{ quote: '2(−393.5) + 3(−285.8) − (−1366.7)', reason: 'Doubles reaction 1, triples reaction 2 and reverses reaction 3, adjusting each ΔH.', earned: true },
                     { quote: '−277.7 kJ/mol', reason: 'Correct value with units.', earned: true }] } },
      { kind: 'partial',
        text: { b: '2(-393.5) + 3(-285.8) + 1366.7 = -277.7' },
        grade: { b: [{ quote: '2(-393.5) + 3(-285.8) + 1366.7', reason: 'The manipulation matches the accepted setup exactly.', earned: true },
                     { quote: '', reason: 'The value −277.7 is right but has no units, and this point requires the answer with units.', earned: false }] } },
      { kind: 'no credit',
        text: { b: 'Add them up: −393.5 − 285.8 − 1366.7 = −2046.0 kJ/mol' },
        grade: { b: [{ quote: '', reason: 'Adds the three reactions as written: nothing is multiplied and reaction 3 is not reversed.', earned: false },
                     { quote: '', reason: '−2046.0 kJ/mol is not −277.7 kJ/mol.', earned: false }] } },
    ],
  },
  apphys: {
    id: 'frq-u1-stopping-distance',
    question: 'A car moves at constant speed v0, the driver reacts for a time tr, then brakes with constant acceleration of magnitude a until it stops. Part (b) found D = v0·tr + v0²/(2a).',
    parts: [
      { label: 'c', prompt: 'Calculate the stopping distance for v0 = 24 m/s, tr = 0.75 s and a = 6.0 m/s².',
        rubric: ['Correct substitution into the expression from part (b), with units. Also accept: D = (24 m/s)(0.75 s) + (24 m/s)²/(2 × 6.0 m/s²)',
                 'D = 66 m, with a unit (63 m to 69 m accepted for rounding of intermediate steps).'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { c: 'D = (24 m/s)(0.75 s) + (24 m/s)^2 / (2 × 6.0 m/s^2) = 18 m + 48 m = 66 m' },
        grade: { c: [{ quote: 'D = (24 m/s)(0.75 s) + (24 m/s)^2 / (2 × 6.0 m/s^2)', reason: 'Substitutes every value, with units, into the part (b) expression.', earned: true },
                     { quote: '= 66 m', reason: 'Correct distance with a unit.', earned: true }] } },
      { kind: 'partial',
        text: { c: 'D = 24(0.75) + 24²/(2·6) = 18 + 48 = 66 m' },
        grade: { c: [{ quote: '', reason: 'The substitution is correct but carries no units, and this rubric point asks for the substitution with units.', earned: false },
                     { quote: '66 m', reason: 'Correct distance with a unit.', earned: true }] } },
      { kind: 'no credit',
        text: { c: 'The car goes 24 × 0.75 = 18 m before it stops.' },
        grade: { c: [{ quote: '', reason: 'Uses only the reaction distance; the braking term v0²/(2a) is missing.', earned: false },
                     { quote: '', reason: '18 m is outside 63 m to 69 m.', earned: false }] } },
    ],
  },
  apcalc: {
    id: 'frq-u4-table-medicine',
    question: 'C(t) is the concentration of a medicine in mg/L, t in hours; C is differentiable. Table: t = 0, 1, 3, 4, 6, 8; C(t) = 0, 7.4, 12.2, 12.0, 9.9, 7.3.',
    parts: [
      { label: 'a', prompt: "Use the data in the table to estimate C'(5). Show the computations that lead to your answer, and indicate units of measure.",
        rubric: ['A difference quotient on an interval that contains t = 5: (C(6) − C(4))/(6 − 4). Also accept: (9.9 − 12.0)/(6 − 4)',
                 "C'(5) ≈ −1.05 milligrams per liter per hour. Also accept: mg/L per hour; the units point needs the correct units with an answer"] },
    ],
    answers: [
      { kind: 'full credit',
        text: { a: "C'(5) ≈ (C(6) − C(4))/(6 − 4) = (9.9 − 12.0)/2 = −1.05 mg/L per hour" },
        grade: { a: [{ quote: '(C(6) − C(4))/(6 − 4)', reason: 'Difference quotient on [4, 6], which contains t = 5.', earned: true },
                     { quote: '−1.05 mg/L per hour', reason: 'Correct estimate with the correct units.', earned: true }] } },
      { kind: 'partial',
        text: { a: '(9.9-12.0)/2 = -1.05' },
        grade: { a: [{ quote: '(9.9-12.0)/2', reason: 'The accepted difference quotient with the table values.', earned: true },
                     { quote: '', reason: 'Gives −1.05 with no units; this point needs the units with the answer.', earned: false }] } },
      { kind: 'no credit',
        text: { a: "C'(5) is about 10.95 mg/L because it is halfway between 12.0 and 9.9." },
        grade: { a: [{ quote: '', reason: 'Averages two concentrations instead of computing a difference quotient.', earned: false },
                     { quote: '', reason: '10.95 mg/L is a concentration, not the rate −1.05 mg/L per hour.', earned: false }] } },
    ],
  },
  apstat: {
    id: 'frq-one-proportion-test',
    question: 'Three years ago 40% of a state\'s seniors did at least one hour of homework a night. This year a random sample of 600 of the 120,000 seniors gave p-hat = 0.355. H0: p = 0.40, Ha: p < 0.40, alpha = 0.05; part (c) found z = −2.25 and p-value = 0.0122.',
    parts: [
      { label: 'd', prompt: 'Justify a conclusion in the context of this study, using alpha = 0.05.',
        rubric: ['Compares the p-value with alpha and makes the decision: because 0.012 < 0.05, reject H0.',
                 'States the conclusion with evidence language about the parameter in context: there is convincing evidence that the true proportion of all the state\'s seniors who do at least one hour of homework a night is less than 0.40. "Proves", "accept", or a conclusion about the sample proportion does not earn this point.'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { d: 'Because the p-value of 0.0122 is less than alpha = 0.05, we reject H0. There is convincing evidence that the true proportion of all the state\'s seniors who do at least an hour of homework a night is less than 0.40.' },
        grade: { d: [{ quote: 'Because the p-value of 0.0122 is less than alpha = 0.05, we reject H0', reason: 'Compares the p-value with alpha and makes the decision.', earned: true },
                     { quote: 'There is convincing evidence that the true proportion of all the state\'s seniors who do at least an hour of homework a night is less than 0.40', reason: 'Evidence language about the population proportion, in context.', earned: true }] } },
      { kind: 'partial',
        text: { d: 'Since 0.0122 < 0.05 we reject the null. The proportion of seniors in the sample who do homework is lower than 0.40.' },
        grade: { d: [{ quote: 'Since 0.0122 < 0.05 we reject the null', reason: 'Compares the p-value with alpha and rejects H0.', earned: true },
                     { quote: '', reason: 'The conclusion is about the sample ("in the sample"), not the true proportion of all the state\'s seniors, and has no evidence language.', earned: false }] } },
      { kind: 'no credit',
        text: { d: 'We accept H0 because the p-value is small, which proves homework has dropped.' },
        grade: { d: [{ quote: '', reason: 'No comparison of the p-value with 0.05, and "accept H0" is the wrong decision.', earned: false },
                     { quote: '', reason: '"Proves" is not evidence language and the parameter is not described in context.', earned: false }] } },
    ],
  },
  apenv: {
    id: 'frq-irrigation-calc',
    question: 'A 120-hectare farm applies 9,000 m³ of water per hectare per season with furrow irrigation.',
    parts: [
      { label: 'a', prompt: 'Calculate the total volume of water, in cubic meters, the farm applies in one season with furrow irrigation. Show your setup with units.',
        rubric: ['Correct setup: the area times the water applied per hectare, with units that cancel. Also accept: an equivalent product that shows both values',
                 'Correct answer with units: 1,080,000 m³. Also accept: 1.08 × 10⁶ m³'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { a: '120 ha × 9,000 m³/ha = 1,080,000 m³' },
        grade: { a: [{ quote: '120 ha × 9,000 m³/ha', reason: 'Area times water per hectare, with units that cancel.', earned: true },
                     { quote: '1,080,000 m³', reason: 'Correct volume with units.', earned: true }] } },
      { kind: 'partial',
        text: { a: '120 x 9000 = 1,080,000' },
        grade: { a: [{ quote: '120 x 9000', reason: 'A product of both values, which the rubric also accepts as the setup.', earned: true },
                     { quote: '', reason: 'The number is right but has no units; this point needs m³.', earned: false }] } },
      { kind: 'no credit',
        text: { a: '9,000 / 120 = 75 m³' },
        grade: { a: [{ quote: '', reason: 'Divides instead of multiplying area by water per hectare.', earned: false },
                     { quote: '', reason: '75 m³ is not 1,080,000 m³.', earned: false }] } },
    ],
  },
  apmacro: {
    id: 'frq-real-nominal-short',
    question: 'Country Z reports nominal GDP of 500 billion dollars in Year 1 (the base year, deflator 100) and 600 billion dollars in Year 2, when its GDP deflator is 125.',
    parts: [
      { label: 'A', prompt: 'Calculate Country Z\'s real GDP in Year 2. Show your work.',
        rubric: ['480 billion dollars, with work shown: 600 / 125 x 100. Also accept: (600 / 125) x 100 = 480; 600 / 1.25 = 480'] },
      { label: 'B', prompt: 'Did Country Z\'s output of goods and services increase, decrease or stay the same from Year 1 to Year 2? Explain using your answer to part A.',
        rubric: ['Decreased, because real GDP fell from 500 (Year 1, the base year, where real equals nominal) to 480, even though nominal GDP rose. Also accept: decreased, with a real GDP consistent with the answer to part A that is below 500'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { A: 'Real GDP = 600 / 125 x 100 = 480 billion dollars.', B: 'Output decreased. In the base year real GDP is 500, and in Year 2 it is 480, so less was produced; nominal GDP rose only because prices rose.' },
        grade: { A: [{ quote: '600 / 125 x 100 = 480 billion dollars', reason: 'Correct value with the work shown.', earned: true }],
                 B: [{ quote: 'In the base year real GDP is 500, and in Year 2 it is 480', reason: 'Decrease, explained by real GDP falling from 500 to 480.', earned: true }] } },
      { kind: 'partial',
        text: { A: '600 / 1.25 = 480', B: 'It increased, because nominal GDP went from 500 to 600.' },
        grade: { A: [{ quote: '600 / 1.25 = 480', reason: 'Correct value with the work shown, a form the rubric accepts.', earned: true }],
                 B: [{ quote: '', reason: 'Uses nominal GDP; real output fell, so "increased" is wrong.', earned: false }] } },
      { kind: 'no credit',
        text: { A: '600 x 1.25 = 750', B: 'It stayed the same.' },
        grade: { A: [{ quote: '', reason: 'Multiplies by the deflator instead of dividing: 750 is not 480.', earned: false }],
                 B: [{ quote: '', reason: 'Real GDP fell from 500 to 480, so output decreased.', earned: false }] } },
    ],
  },
  apmicro: {
    id: 'frq-cost-table-short',
    question: 'A bakery sells every bagel at the market price of 3.20 dollars, a price it cannot change. Its total cost is 40 dollars at 0 bagels, 60 at 10, 75 at 20, 95 at 30, 120 at 40, 150 at 50 and 190 at 60.',
    parts: [
      { label: 'A', prompt: 'Calculate the marginal cost of a bagel when output rises from 20 to 30 bagels. Show your work.',
        rubric: ['2 dollars a bagel, with work shown: (95 - 75) / (30 - 20). Also accept: 20 / 10 = 2'] },
      { label: 'B', prompt: 'Identify the bakery\'s total fixed cost, and explain how the table shows it.',
        rubric: ['40 dollars, because total cost at zero output is the cost the bakery pays even when it bakes nothing. Also accept: 40 dollars: total cost when output is 0'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { A: 'MC = (95 - 75) / (30 - 20) = 20 / 10 = 2 dollars a bagel.', B: 'Total fixed cost is 40 dollars: at zero bagels the total cost is still 40, and that cost does not change with output.' },
        grade: { A: [{ quote: 'MC = (95 - 75) / (30 - 20) = 20 / 10 = 2 dollars a bagel', reason: 'Correct value with the work shown.', earned: true }],
                 B: [{ quote: 'at zero bagels the total cost is still 40', reason: 'The fixed cost, read from total cost at zero output.', earned: true }] } },
      { kind: 'partial',
        text: { A: '2', B: 'Total fixed cost is 40 dollars because the cost at 0 bagels is 40.' },
        grade: { A: [{ quote: '', reason: 'The value is right but the rubric asks for the work, and none is shown.', earned: false }],
                 B: [{ quote: 'the cost at 0 bagels is 40', reason: 'The fixed cost, read from total cost at zero output.', earned: true }] } },
      { kind: 'no credit',
        text: { A: '95 / 30 = 3.17', B: 'Fixed cost is 190 dollars, the most the bakery spends.' },
        grade: { A: [{ quote: '', reason: 'Divides total cost by output (an average), not the change in cost over the change in output.', earned: false }],
                 B: [{ quote: '', reason: 'Total fixed cost is total cost at zero output, 40 dollars, not the largest total cost.', earned: false }] } },
    ],
  },
  aphug: {
    id: 'frq-population-policy-none',
    question: 'A question with no stimulus, on population policies and fertility. Each part is worth one point.',
    parts: [
      { label: 'C', prompt: 'Explain why a country\u2019s population can keep growing for several decades after its TFR falls below replacement level.',
        rubric: ['Explains that a large number of young people from earlier high fertility are now at childbearing age, so births still exceed deaths for a time.'] },
      { label: 'G', prompt: 'Explain the degree to which a national TFR describes fertility in every region of a large country, such as India.',
        rubric: ['States a degree and explains that a national average hides differences between regions at the subnational scale.'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { C: 'Years of high fertility left a large young population. Now many of them are in their twenties and thirties having children, so births still outnumber deaths for decades even though each woman has fewer children (population momentum).',
                G: 'Only to a limited degree. The national TFR is an average, and it hides big differences between states: Bihar has a much higher TFR than Kerala, so you need data at the subnational scale.' },
        grade: { C: [{ quote: 'many of them are in their twenties and thirties having children, so births still outnumber deaths for decades', reason: 'Links the large young cohort from past high fertility to births exceeding deaths.', earned: true }],
                 G: [{ quote: 'Only to a limited degree. The national TFR is an average, and it hides big differences between states', reason: 'States a degree and explains that the average hides subnational differences.', earned: true }] } },
      { kind: 'partial',
        text: { C: 'Because the age structure is young: lots of young couples still have children, so there are more births than deaths for a while.',
                G: 'The national TFR hides differences between regions, because some states have high fertility and others low.' },
        grade: { C: [{ quote: 'lots of young couples still have children, so there are more births than deaths for a while', reason: 'Young age structure keeps births above deaths, a form the rubric accepts.', earned: true }],
                 G: [{ quote: '', reason: 'Explains the hidden differences but never states a degree, which an "explain the degree" point requires.', earned: false }] } },
      { kind: 'no credit',
        text: { C: 'Because the TFR is still above zero, so people are still being born.',
                G: 'To a large degree, India is one country.' },
        grade: { C: [{ quote: '', reason: 'Births above zero do not explain growth; no link to a large young cohort.', earned: false }],
                 G: [{ quote: '', reason: 'States a degree but gives no reason about regional differences, and the degree contradicts the point.', earned: false }] } },
    ],
  },
  appsych: {
    id: 'frq-sleep-ebq',
    question: 'Does losing sleep harm learning? Source 1: 48 students studied 40 word pairs at night, then were randomly assigned to sleep or to stay awake all night; three days later the sleep group recalled 31 pairs and the sleep-deprived group 24. Restricted terms include sleep, sleep deprivation and random assignment.',
    parts: [
      { label: 'B(i)', prompt: 'Support your claim using at least one piece of specific and relevant evidence from one of the sources.',
        rubric: ['Gives an accurate result (not a method or participant detail) from one source that supports the claim, and cites the source'] },
      { label: 'B(ii)', prompt: 'Explain how the evidence from B(i) supports your claim using a psychological perspective, theory, concept or research finding learned in AP® Psychology.',
        rubric: ['Explains how the evidence supports the claim (the sleep-deprived group learned less, so missing sleep harmed learning)',
                 'Applies a relevant psychology concept other than a restricted term, linked to the evidence (for example, consolidation theory)'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { 'B(i)': 'In Source 1, students who stayed awake all night recalled 24 of 40 pairs, but students who slept recalled 31.',
                'B(ii)': 'The group that missed a night kept fewer pairs, so losing sleep hurt their learning. Sleep helps consolidate new memories, and the awake group lost that night of consolidation.' },
        grade: { 'B(i)': [{ quote: 'In Source 1, students who stayed awake all night recalled 24 of 40 pairs, but students who slept recalled 31', reason: 'An accurate result with its source named.', earned: true }],
                 'B(ii)': [{ quote: 'The group that missed a night kept fewer pairs, so losing sleep hurt their learning', reason: 'Links the result to the claim.', earned: true },
                           { quote: 'Sleep helps consolidate new memories, and the awake group lost that night of consolidation', reason: 'Applies memory consolidation to the evidence.', earned: true }] } },
      { kind: 'partial',
        text: { 'B(i)': 'Source 1 found the sleep group remembered 31 pairs and the awake group remembered 24.',
                'B(ii)': 'The students who stayed up remembered less, which shows that missing sleep makes learning worse. This is because of sleep deprivation.' },
        grade: { 'B(i)': [{ quote: 'Source 1 found the sleep group remembered 31 pairs and the awake group remembered 24', reason: 'An accurate result with its source named.', earned: true }],
                 'B(ii)': [{ quote: 'The students who stayed up remembered less, which shows that missing sleep makes learning worse', reason: 'Links the result to the claim.', earned: true },
                           { quote: '', reason: 'The only concept named is sleep deprivation, which is a restricted term.', earned: false }] } },
      { kind: 'no credit',
        text: { 'B(i)': 'In Source 1, 48 students studied 40 pairs of words.', 'B(ii)': 'Sleep is important for everyone.' },
        grade: { 'B(i)': [{ quote: '', reason: 'These are participant and method details, not a result.', earned: false }],
                 'B(ii)': [{ quote: '', reason: 'Does not connect any evidence to the claim.', earned: false },
                           { quote: '', reason: 'Names no psychology concept.', earned: false }] } },
    ],
  },
  apprecalc: {
    id: 'frq-q2-exponential-depreciation',
    question: 'A used car is worth $24,000 one year after it was bought new and $14,500 four years after. Its value is modeled by C(t) = ab^t.',
    parts: [
      { label: 'B(i)', prompt: 'Find the average rate of change of C over the interval 1 ≤ t ≤ 4. Express your answer using correct units.',
        rubric: ['-3166.667 dollars per year, with the difference quotient and units'] },
      { label: 'C', prompt: 'Is the secant line estimate of C(3) an overestimate or an underestimate? Give a reason for your answer, using the concavity of the graph of C on the interval 1 ≤ t ≤ 4.',
        rubric: ['Overestimate', 'A reason from concavity on [1, 4]: C is concave up there, so the graph lies below the secant line'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { 'B(i)': '(14500 - 24000)/(4 - 1) = -3166.667 dollars per year',
                C: 'Overestimate. C is concave up on [1, 4], so its graph is below the secant line there.' },
        grade: { 'B(i)': [{ quote: '(14500 - 24000)/(4 - 1) = -3166.667 dollars per year', reason: 'Difference quotient, value and units.', earned: true }],
                 C: [{ quote: 'Overestimate', reason: 'Correct claim.', earned: true },
                     { quote: 'C is concave up on [1, 4], so its graph is below the secant line there', reason: 'The concavity reason the point asks for.', earned: true }] } },
      { kind: 'partial',
        text: { 'B(i)': '(14500 - 24000)/3 = -3166.667', C: 'It is an overestimate because the value of the car is decreasing.' },
        grade: { 'B(i)': [{ quote: '', reason: 'The value is right but the units, dollars per year, are missing.', earned: false }],
                 C: [{ quote: 'It is an overestimate', reason: 'Correct claim.', earned: true },
                     { quote: '', reason: 'Decreasing is not a concavity reason; it does not place the graph below the secant line.', earned: false }] } },
      { kind: 'no credit',
        text: { 'B(i)': '14500 - 24000 = -9500 dollars', C: 'Underestimate, because the car keeps losing value.' },
        grade: { 'B(i)': [{ quote: '', reason: 'A total change, not divided by the 3 years.', earned: false }],
                 C: [{ quote: '', reason: 'The estimate is too large, not too small.', earned: false },
                     { quote: '', reason: 'Gives no reason from concavity.', earned: false }] } },
    ],
  },
  apcalcbc: {
    id: 'frq-u10-geometric-tests',
    question: 'Series (b) is the sum from n = 1 to infinity of n^2/(3n^2 + 1). Series (d) is the sum from n = 1 to infinity of sqrt(n)/n^k, where k is a positive constant.',
    parts: [
      { label: 'b', prompt: 'Show that the series in part (b) diverges.',
        rubric: ['Limit of the terms: lim n→∞ of n^2/(3n^2 + 1) = 1/3',
                 'Conclusion: 1/3 ≠ 0, so the series diverges by the nth term test. Not earned for "the terms diverge" or "the series converges to 1/3"'] },
      { label: 'd', prompt: 'Find all values of k for which the series in part (d) converges. Justify your answer.',
        rubric: ['Rewrite as a p-series: sqrt(n)/n^k = 1/n^(k - 1/2), so p = k - 1/2',
                 'Answer k > 3/2, because a p-series converges exactly when p > 1. Not earned for k ≥ 3/2'] },
    ],
    answers: [
      { kind: 'full credit',
        text: { b: 'lim n->inf n^2/(3n^2+1) = 1/3. Since 1/3 is not 0, the series diverges by the nth term test.',
                d: 'sqrt(n)/n^k = 1/n^(k - 1/2), a p-series with p = k - 1/2. It converges when k - 1/2 > 1, so k > 3/2.' },
        grade: { b: [{ quote: 'lim n->inf n^2/(3n^2+1) = 1/3', reason: 'Correct limit of the terms.', earned: true },
                     { quote: 'Since 1/3 is not 0, the series diverges by the nth term test', reason: 'Correct conclusion with its test.', earned: true }],
                 d: [{ quote: 'sqrt(n)/n^k = 1/n^(k - 1/2), a p-series with p = k - 1/2', reason: 'Correct rewrite as a p-series.', earned: true },
                     { quote: 'It converges when k - 1/2 > 1, so k > 3/2', reason: 'Correct values with the p-series condition.', earned: true }] } },
      { kind: 'partial',
        text: { b: 'The limit of n^2/(3n^2+1) is 1/3, so the series converges to 1/3.',
                d: 'This is a p-series with p = k - 1/2, so it converges for k >= 3/2.' },
        grade: { b: [{ quote: 'The limit of n^2/(3n^2+1) is 1/3', reason: 'Correct limit of the terms.', earned: true },
                     { quote: '', reason: 'A nonzero limit of the terms means the series diverges; 1/3 is not its sum.', earned: false }],
                 d: [{ quote: 'This is a p-series with p = k - 1/2', reason: 'Correct value of p.', earned: true },
                     { quote: '', reason: 'Includes k = 3/2, where the series is harmonic and diverges.', earned: false }] } },
      { kind: 'no credit',
        text: { b: 'It diverges because the terms get bigger forever.', d: 'k > 0, because the terms go to 0.' },
        grade: { b: [{ quote: '', reason: 'No limit is found, and the terms approach 1/3 rather than growing without bound.', earned: false },
                     { quote: '', reason: 'The conclusion does not use a nonzero limit or the nth term test.', earned: false }],
                 d: [{ quote: '', reason: 'Does not write the series as a p-series.', earned: false },
                     { quote: '', reason: 'Terms approaching 0 does not show convergence, and the values are wrong.', earned: false }] } },
    ],
  },
};

export function calibrationText(course) {
  const c = CALIBRATION[course];
  if (!c) return '';
  const lines = ['SCORED EXAMPLES (authored by LevlPrep, scored by a teacher; they show the standard to apply, they are not this question):', '', `Example question: ${c.question}`];
  for (const p of c.parts) {
    lines.push(`Part (${p.label}): ${p.prompt}`);
    p.rubric.forEach((r, k) => lines.push(`  Point ${k + 1}: ${r}`));
  }
  for (const a of c.answers) {
    lines.push('', `Example answer (${a.kind}):`);
    for (const p of c.parts) lines.push(`<student_answer part="${p.label}">${a.text[p.label]}</student_answer>`);
    lines.push('Correct grading: ' + JSON.stringify({ parts: c.parts.map((p) => ({ label: p.label, points: a.grade[p.label] })) }));
  }
  return lines.join('\n');
}
