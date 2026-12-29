# Biostatistics Chapter 9, comparing-means: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| one-sample-t | 17 | 11 | 2 |
| paired-t | 17 | 11 | 1 |
| two-sample-t-pooled | 17 | 11 | 2 |
| welch-t | 17 | 12 | 2 |
| comparing-variances | 17 | 12 | 2 |
| effect-size-practical | 17 | 11 | 2 |
| planning-sample-size | 17 | 10 | 1 |

Written problems: `frq-coral-fragments-two-tiles` (10 points), `frq-pulse-oximeter-warm-cold-finger` (9 points). Every topic passes the content and
map checks. Every figure was looked at. Every key was printed beside its explanation and agrees. The main test results, intervals and sample
sizes were also worked out in SciPy, outside the course code.

## Sources
- All study data are invented and marked so. False alarm rates in `welch-t` (200,000 runs a row) and `comparing-variances` (100,000 runs) are our own
  simulations in NumPy, and the tables say so.
- From general knowledge, not looked up: Cohen's 0.2, 0.5 and 0.8, and that he warned against using them without thought; Levene used the mean and
  Brown and Forsythe the median. The F-max critical value 4.79 (4 groups, 12 df) agrees with our own simulation (4.79).

## Conventions chosen (the other one is named in the notes)
- Pooled test in 9.3, Welch in 9.4. Each question says which one it uses. Welch df by software, or the smaller n − 1 by hand; both shown.
- Sample size per group uses z (2.80 and 3.24). Tolerances accept the t answer from software (one or two units more).
- F ratio: larger variance on top, upper 2.5% point for a two-sided test. Tests of variance before a t-test are described, not advised.
- Effect size of paired data: both standard deviations shown, with the advice to say which one was used.

## Open points
- `comparing-variances` owns "chi-square distribution" and "F distribution", since it comes before chapters 11 and 12.
- "Hartley's test" and "conservative degrees of freedom" are taught by some classes only.
- Originality: web searches (result titles only, pages not opened) for the silk and foxglove data and the oximeter problem showed no match. AP®
  Statistics settings were listed first and avoided. The other sets were not searched.
