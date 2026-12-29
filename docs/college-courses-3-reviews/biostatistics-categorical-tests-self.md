# Biostatistics Chapter 11, categorical-tests: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| chi-square-goodness-of-fit | 17 | 11 | 2 |
| fitting-count-models | 17 | 11 | 1 |
| two-proportions | 17 | 11 | 1 |
| contingency-chi-square | 17 | 11 | 2 |
| fisher-small-counts | 17 | 10 | 1 |
| intervals-risk-odds | 17 | 11 | 2 |
| mcnemar-paired-counts | 17 | 11 | 1 |
| simpson-mantel-haenszel | 17 | 12 | 1 |

Written problems: `frq-contingency-chi-square-beetle-color` (10 points), `frq-simpson-mantel-haenszel-pond-dogs` (10 points). Every topic passes the
content check and the map check. Every figure was looked at. Every computed key was printed beside its explanation. The data sets of the notes and most
sets were also worked out in SciPy or plain Python, outside the course code.

## Sources
- All data sets are invented and marked so.
- One real case, in the notes of `simpson-mantel-haenszel`: graduate admissions at Berkeley, 1973 (Bickel and others, *Science*, 1975), in words, no
  numbers. FROM MEMORY: a search showed that the paper exists, but its page could not be fetched (hourly limit). A reviewer should confirm it.
- Names given from general knowledge: Cochran's rule, Freeman-Halton, Cochran's Q, Bowker, Stuart-Maxwell, Cochran-Armitage, Breslow-Day, Karl Pearson.

## Conventions chosen (the other one is named in the notes)
- Expected counts of at least 5 for chi-square; Cochran's 20% rule for larger tables; "5 in each cell" named.
- Two-proportion z-test pools, the interval does not; at least 10 successes and failures, 5 named.
- Two-by-two chi-square without Yates's correction; the corrected value is shown beside it, and an example falls on either side of 0.05.
- Fisher two-sided: all tables no more likely than the observed one. Doubling is named and a question explains the gap.
- McNemar without correction; corrected and exact versions shown; exact below about 25 discordant pairs.
- Mantel-Haenszel chi-square without the 0.5 correction; the corrected value is given.
- Questions that depend on a version say which one to use.

## Open points
- `chi-square distribution` is owned by `comparing-variances`; this chapter names that topic once and then uses it.
- `geometric-hypergeometric` names "Fisher's exact test", which `fisher-small-counts` owns: the order check flags that page (a preview box solves it).
- "Yates's", "half-count correction" (Haldane-Anscombe) and "matched-pairs odds ratio" are the names used; aliases are in the map.
- Effect modification and the Breslow-Day test are described in plain words, since `adjusting-confounders` owns the topic.
- The G-test is left to `maximum-likelihood`. Sample size for two proportions is not covered here (`planning-sample-size`).
- Originality: settings of AP® Statistics, Genetics and Evolution were listed first and avoided. Two web searches (Simpson examples; the spider and
  ear drop data) returned titles only, with no visible match. The other sets were not searched.
