# Biostatistics Chapter 15, linear-regression: author's own check (2026-12-29)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| least-squares-line | 17 | 10 | 2 |
| regression-slope-inference | 17 | 10 | 2 |
| residuals-r-squared | 17 | 10 | 2 |
| regression-prediction | 17 | 10 | 2 |
| curved-relationships | 17 | 10 | 2 |

85 items: 83 apply or analyze. Select-all: 7, of which 2 have one right option. Written problems: `frq-least-squares-dune-grass-fog` (10 points),
`frq-curved-relationships-roots-in-soil` (9 points). Every topic passes the content and map checks. All 10 figures were looked at.
Computed keys were printed beside their explanations. The fits to small data sets (tadpoles, wool, snails, water fleas, mold, owl nests,
duckweed, calf, fog, roots) and the t and F p-values were also run in SciPy, outside the course code.

## Sources (read through a fetched summary)
- Harbor seals: birth mass about 11 kg, nursing about a month, adults about 82 kg on average (adfg.alaska.gov); weaning near day 24 on
  Sable Island (COSEWIC report, canada.ca). The growth line itself is invented, and the red curve in the figure is a sketch.
- All data sets are invented and marked so.

## Conventions chosen (the other one is named in the notes)
- Line written as a + bx (b0 + b1x named). Population line α + βx. Residual = observed − predicted.
- Residual standard deviation with n − 2; "residual standard error" and "standard error of the estimate" named.
- R² called R squared and coefficient of determination; r² named. Adjusted R² is left to `multiple-regression`.
- Natural logs in the worked growth problem; log base 10 named and used in the power law.

## Open points
- The chick and ladybird tables are made up from summary numbers, not from raw data. The chick intervals fit n = 60, s near 2.5 and an egg SD near 5.
- The conditions figure shows normal curves on their side; the points beside them are placed for looks.
- `regression ANOVA table` is claimed in regression-slope-inference; the overall F-test belongs to `multiple-regression`.
- Comparing R² for y and for log y is called not allowed, which is the usual advice.
- Originality: AP® Statistics settings were listed first and avoided. Three web searches covered the water flea, dune grass and tadpole
  problems: result titles read, no page opened. The other sets were not searched.
