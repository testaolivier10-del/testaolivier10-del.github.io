# Calculus chapter 14, Numerical integrals, improper integrals and probability: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| trapezoid-midpoint | 17 | 8 | 2 | 4 |
| simpsons-rule | 17 | 8 | 2 | 4 |
| integration-error | 17 | 8 | 2 | 4 |
| improper-infinite-interval | 17 | 8 | 2 | 4 |
| improper-discontinuity | 17 | 8 | 2 | 3 |
| improper-comparison | 17 | 8 | 2 | 3 |
| probability-density | 17 | 8 | 3 | 6 |

Written problems: `frq-numerical-improper-spring-after-rain` (10 points), `frq-numerical-improper-spike-and-tail` (10 points).

- Checks: each topic passes the content check, and the map check passes. `check(...)` compared every typed and numeric key with a second value (SymPy form, plain Python or by hand): none disagree. Both written problems pass
  `checkFrq` and the term order scan. Each figure was looked at as a PNG.
- Outline followed: probability closes the chapter. Improper integrals are cut and taken as limits throughout; the evaluation bracket with an infinity sign appears in two explanations only as shorthand.
- Terms later chapters may use: improper integral, integral converges or diverges, p-integral, tail of an integral, order of a rule, rounding error, median and mean of a density. For series they are free: "limit comparison test" is
  named once in the notes as another name, the concept here is "quotient comparison of integrals".
- Conventions, each with a line for the reader: h or Δx; the half pulled out of the trapezoidal rule; limit comparison test; 1/m or λ for waiting times.
- Real quantities from general knowledge, to redo: Earth radius 6,371 km and 9.81 (62.5 million joules per kilogram was computed from them); 68, 95 and 99.7 percent for the normal curve (68.27 and 95.45 computed).
- History from general knowledge, to redo: Thomas Simpson, 18th century, not the first to use the rule; Torricelli and the endless trumpet in the 1640s; Torricelli's law for the hole in a barrel.
- Not proved, and said so: the error bounds.
- Originality: one web search for the spring problem (titles only, no match seen, none opened). `college_overlap.py`: only stock phrases, file syntax and the sentence that defines divergence. The hill 4/(x² + 4), the bell curve and
  the barrel with one parabola are standard forms any course has. The sap, kart, honey, barrel, tram, rain and spring numbers are invented.
- Not tried in a browser, as the brief says.
