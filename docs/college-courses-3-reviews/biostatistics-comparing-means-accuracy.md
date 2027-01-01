# Biostatistics Chapter 9, comparing-means: review (2026-12-29)

Reviewer did not write the chapter. No web tool was used. All 119 items were solved from the questions alone and then compared: **no wrong key.** Every
number in the questions, notes and both written problems was recomputed in SciPy, with no course code. All 12 figures were looked at.

## Changed
- `welch-t` 8: "Which steps would make the interval clearly narrower?" Pooling does make it narrower, so a second option was literally true. The question now
  asks for a narrower interval that can still be trusted.
- `two-sample-t-pooled` 7: "a city fox has more cortisol than a forest fox in most cases" was marked wrong, but these data give about 73% of pairs. Replaced by
  "The two groups do not overlap in cortisol", with a new explanation.
- `welch-t` 13: tolerance 0.1 to 0.2, so that 8 (df rounded down, as our notes advise) is accepted beside 8.18.
- `paired-t` 16: the interval ended at 0.001, which goes with p = 0.050 and not with the stated 0.051. Now 0.002.
- `welch-t` 9: 21% is "about four times" 5%, not "four times".
- `planning-sample-size` table: says that the power values come from the normal curve, and that a program with t prints values about 0.01 lower (0.28 for 0.29).
- `welch-t` lesson hook: "almost no mercury" did not fit the figure (lowest fish 0.22 µg/g). `effect-size-practical` misconception: "any difference" is now
  "even a tiny true difference".
- Figure `welch-t-false-alarms`: labels touched the axis, and dashed lines touched the labels. Moved apart.

## Recomputed simulations (own code)
- Welch and pooled false alarms: 21.2, 0.4, 5.3 and 5.1% pooled, 4.8 to 5.2% Welch. Agrees with the table.
- F-test on skewed data (exponential population, n = 20): 27%, median Levene 5%. Agrees. The notes do not name the population.

## Generality
Pooled or Welch, conservative df, z or t for sample size, and mean or median in Levene's test are each named in the question or accepted by the tolerance.

## Overlap
Phrases of nine words compared by script with AP® Statistics and our other science courses: just formulas and standard wording in common. No shared setting or data set seen.

## Needs a source (from general knowledge, not looked up)
1. Cohen's 0.2, 0.5 and 0.8 and his warning. 2. Levene used the mean, Brown and Forsythe the median. 3. Fmax critical value 4.79 (4 groups, 12 df).

## Lookalike search still to do, most important first
Coral fragments problem; snails with crab scent; histamine cream on two forearms; foxes and cortisol; silk (author searched titles only);
old and young mice; incubator variance; dormice; two-lake mercury.
