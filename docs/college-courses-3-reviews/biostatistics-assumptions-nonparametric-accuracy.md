# Biostatistics Chapter 10, assumptions-nonparametric: review (2026-12-29)

Reviewer did not write the chapter. No web tool was used. All 102 items were solved from the questions alone and then compared: **no wrong key.** The numbers
were recomputed in SciPy, with no course code, apart from the two listed at the end. All 11 figures were looked at; none needed a change.

## Changed
- `mann-whitney` 9: study 4 (two independent groups, strong skew) also called for a Mann-Whitney test, so two answers were defensible. The question now says that
  the team uses a t-test wherever the data or their logs look normal, and the table says that the logs of study 4 do.
- `frq-earplugs-ten-sleepers`: its data gave the same ranks, sums (4 and 51) and decision as the sheep set in `sign-signed-rank`. New differences: sums 5 and 50,
  mean 7.0, exact p = 0.020, bootstrap interval 1.0 to 9.5 (200,000 resamples, and three runs of 10,000).
- `bootstrap-intervals` set 1: used the same five values as the figure in the notes, and list W was the figure's first resample with its median printed.
  New values 1, 4, 6, 7, 10; items 1 to 4 changed to match.
- `checking-assumptions` 12: "should worry you most" with "select all" did not fit together. Now "a strong reason to doubt its p-value".
- `mann-whitney` set 2: the SD of U, 59.2, is the value without a correction for ties, and such ratings have many ties. The table now says so.
- `data-transformations` notes: the brass mean is 128.5, printed as 128. Now 129.

## Recomputed simulations (own code)
- False alarms: skew 10.0% (n = 10), 5.7% (n = 100), 4.3% (two groups); clustered fish 33%, tank means 5%. Shapiro-Wilk at n = 10: 45%. All agree.
- Coverage of the bootstrap: 78, 86, 90 and 93% with 20,000 samples a row, against 77, 87, 90 and 93 in our table (4,000 samples). Within chance.

## Generality
W or V or T, zeros dropped, U as the smaller value, plus 1 in a simulated p-value, swapped axes and other plotting areas are each named. The 15 and 40 guide is called a guide.

## Overlap
Phrases of nine words compared by script with AP® Statistics and our other science courses: just standard wording in common. Itching is the setting of three sets in
chapters 9 and 10 (histamine cream, rash creams, insect bite sprays), with different designs and numbers. Left as it is.

## Not checked
The interval for two hospitals in the bootstrap notes (−2 to 22) and the mussel toxin percentiles: the raw data are not given, so they cannot be recomputed.

## Needs a source (from general knowledge, not looked up)
1. The 15 and 40 guide for t-tests. 2. The signed-rank test needs about 5% more pairs with normal data. 3. Efron 1979 (author saw the title only).

## Lookalike search still to do, most important first
Earplugs problem (new data); mussel plastic problem; bean seedlings under two lamps (4 against 4); leg cramps; birds with a splint; door handles; owl call and voles.
