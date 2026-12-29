# Biostatistics Chapter 16, many-variables: review (2026-12-29, no web)

Reviewer did not write the chapter. All 119 questions and both written problems were solved without the key, then compared.
**Wrong keys: none.** Recomputed in plain Python (SciPy, statsmodels, no course code): every t, p, F, R², G, likelihood, AIC, VIF, odds ratio and
interval in the questions and notes. The data behind the wound, gecko and root figures were read back from the SVG and refitted: they give the printed output.

## Changed
| Where | Change | Why |
|---|---|---|
| logistic-regression-idea, question 7 | "0.011 after day 10 and 0.038 after day 20" is now "0.012 after day 10 and 0.035 after day 19" | The printed model gives 0.0117. Day 21 lies outside the data (1 to 20 days). |
| logistic-regression-idea, trout set | each fish swims alone | Fish sharing one bath are not independent, which the course itself teaches. |
| logistic-regression-idea, notes | line at 6 km: 1.13, not 1.12 | The printed line gives 1.13. |
| categories-ancova, notes | "a gap of 3.14 mm before rounding" | 15.61 − 12.48 is 3.13; a careful reader would stop there. |
| categories-ancova, notes | names "least squares means" and "marginal means" | Other classes and programs use these for adjusted means. |
| choosing-a-model, figure caption | smooth curve misses by about 0.4 cm, not 0.5 | Typical error (root mean square) from the plotted points is 0.45 and 1.56; 0.445 before rounding. |
| multiple-regression, figure caption | says that the middle line is 5 cm² | That line had no label. |
| logistic-odds-ratios, notes | the interval 0.0063 to 0.0171 is "in the program, before rounding" | The printed coefficient and error give 0.0062 to 0.0172. |
| frq-logistic-frogs-skin-fungus | one frog at each of 320 ponds | Many frogs from few ponds would break independence. |

## Generality
Nothing marked wrong that another college teaches as right was found. VIF 5 or 10, AIC with or without the variance, G beside chi-square, and
number needed to treat 3.3 or 4 are all accepted or named.

## Overlap
An eight-word text comparison with every other course on the site, and with the rest of this course, found only stock phrases.

## Figures
All ten looked at. No wrong or touching labels.

## Needs a source
- Turtles: nest temperature decides sex in many species (standard; also in our Genetics course).
- "10% change" rule for confounding, 10 events for each coefficient, 10 to 20 units for each variable: all worded as rough guides.

## Lookalike search still to do
1. Fish oil and blood pressure, 120 adults (a common textbook setting, though ours is a survey).
2. Trout in a sleep bath, five doses.
3. Hikers and headache by altitude (the author searched it once).
4. Lake or pool swimmers and ear infections.
5. Bat bite force from skull length and width.
6. The frog written problem.
