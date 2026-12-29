# Biostatistics Chapter 17, survival-analysis: review (2026-12-29, no web)

Reviewer did not write the chapter. All 68 questions and the written problem were solved without the key, then compared.
**Wrong keys: none.** Recomputed in plain Python (no course code): every Kaplan-Meier estimate and Greenwood error (nails, stones, dogs), the three log-rank tests
(catheters 5.60, migraine 3.76, elbow strap 5.87), the strap's Cox ratio (0.21, 0.05 to 0.84), all hazard ratios and intervals, the life tables
(the years lived agree with the numbers alive at each age), and that the three period ratios average to the overall 0.95.

## Changed
| Where | Change | Why |
|---|---|---|
| kaplan-meier, notes | adds that some programs print the middle of a stretch that is level at exactly 0.5 | A class that uses software may see another median. No question depends on it. |
| hazard-ratio-cox, question 15 | feedback for the answer 0.9 | Halving the risk of 20% is the likeliest slip, and it had no feedback. |

## Generality
Named in the notes and accepted: half of the censored units in an actuarial table, event before censoring at a tie, log-rank with the variance or the
simpler sum. Each question says which one to use. The other classes' answers are not marked wrong.

## Overlap
An eight-word text comparison with every other course on the site, and with the rest of this course, found only stock phrases.

## Figures
All seven looked at. Curves, steps, ticks and numbers at risk match the data and the alt texts. No touching labels.

## Needs a source
- Kaplan and Meier 1958, Cox 1972: right as far as the reviewer knows; the papers were not opened.
- Everything else is standard method or invented data.

## Lookalike search still to do
1. Coated and plain catheters, time to infection (textbooks use a catheter infection data set; ours is smaller and has other numbers).
2. Migraine, new and old drug, six in each group (the author searched it once).
3. Elk and road density, Cox regression.
4. Elbow strap written problem.
5. Crossing curves, surgery or drug.
