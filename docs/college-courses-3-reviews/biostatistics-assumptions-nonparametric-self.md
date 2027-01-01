# Biostatistics Chapter 10, assumptions-nonparametric: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| checking-assumptions | 17 | 9 | 3 |
| data-transformations | 17 | 10 | 1 |
| sign-signed-rank | 17 | 12 | 1 |
| mann-whitney | 17 | 11 | 2 |
| permutation-tests | 17 | 12 | 2 |
| bootstrap-intervals | 17 | 11 | 2 |

Written problems: `frq-plastic-in-mussels` (10 points), `frq-earplugs-ten-sleepers` (9 points). Every topic passes the content and map checks. Every
figure was looked at. Every key was printed beside its explanation and agrees. Rank tests, permutation counts and bootstrap percentiles were
also worked out in SciPy and NumPy, outside the course code. Critical values of W and U were found by listing all cases.

## Sources
- All study data are invented and marked so. Our own simulations, labeled as such: false alarms with skew (100,000 runs) and with clustered fish (20,000),
  how often Shapiro-Wilk notices skew at n = 10 (1,000), coverage of bootstrap intervals (4,000 samples a row).
- Bradley Efron, bootstrap, 1979: the title of the paper in The Annals of Statistics was seen in a web search.
- From general knowledge, not looked up: the 15 and 40 guide for t-tests, and the signed-rank test needing about 5% more pairs with normal data.

## Conventions chosen (the other one is named in the notes)
- Signed-rank: W is the smaller rank sum, zeros dropped, ties averaged. U is the smaller U, and "small means extreme" is said each time.
- Mann-Whitney is a test of medians only when both shapes are alike. Many books say "medians" without that.
- Quantile plot: data on the vertical axis, areas (i − 0.5)/n. Some programs swap the axes or use other areas; both are named.
- Simulated p-value: count divided by shuffles; adding 1 to both is named and accepted.
- Bootstrap: the percentile interval is taught, BCa is named only.

## Open points
- The arcsine transformation is named as an older method. Methods for counts and proportions are pointed to without naming later topics.
- Levene's test and equal spread are in 9.5; this chapter points back to Welch.
- Originality: web searches (result titles only, pages not opened) for the mussel problem and the snail and hen shuffles showed no match. The other sets
  were not searched.
