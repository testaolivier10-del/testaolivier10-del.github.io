# Biostatistics Chapter 14, correlation: author's own check (2026-12-29)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| correlation-coefficient-r | 17 | 10 | 2 |
| testing-correlation | 17 | 10 | 2 |
| spearman-rank | 17 | 10 | 2 |
| correlation-traps | 17 | 10 | 2 |
| measuring-agreement | 17 | 10 | 3 |

85 items: 83 apply or analyze. Select-all: 8, of which 3 have one right option. Written problems: `frq-correlation-voles-under-snow` (10 points),
`frq-measuring-agreement-calves-breathing` (9 points). Every topic passes the content and map checks. All 11 figures were looked at.
Computed keys were printed beside their explanations. The correlations, tests, intervals, exact Spearman p-values and critical values were
worked out in SciPy or by listing all orders, outside the course code. The kappa and limits of agreement items were checked by hand.

## Sources (read through a fetched summary)
- Galton 1886, two-thirds: york.ac.uk/depts/maths/histstat/galton_reg.htm (the paper's text). It gives 930 and 928 children in two places; no count is used.
- Labels for kappa, Landis and Koch 1977: a table that cites them (pmc.ncbi.nlm.nih.gov/articles/PMC5718136/table/Tab4).
- Bland and Altman 1986: www-users.york.ac.uk/~mb55/meas/ba.htm.
- From general knowledge, for the reviewer: comparisons of methods "often use 50 to 100" units; tau is usually closer to 0 than Spearman.
- All data sets are invented and marked so. The headache figure is our simulation (400 people, r = 0.60, no treatment).

## Conventions chosen (the other one is named in the notes)
- r with n − 1 (covariance), deviations or z-scores: all three shown. No fixed labels for weak and strong.
- Test of ρ = 0 with t and n − 2 df; critical r table given. Interval by Fisher z, marked as optional for some classes.
- Spearman: short formula without ties, Pearson on ranks with ties. Exact p for small n; the t version is named (0.007 against 0.003).
- Limits of agreement with 1.96 (some use 2; the written problem accepts both).

## Open points
- The formula for a restricted range assumes a straight line and equal scatter; the item says so.
- Weighted kappa, Kendall's tau and Cook's distance are described, not calculated by hand (one tau item gives the pair counts).
- The intraclass correlation is not mentioned: no topic in the map owns it here.
- "Concordant" is not used for tau, because `mcnemar-paired-counts` owns the word with another meaning.
- Originality: AP® Statistics settings were listed first and avoided. Two web searches covered barnacles, voles and the two nurses: result
  titles read, no page opened. The other sets were not searched.
