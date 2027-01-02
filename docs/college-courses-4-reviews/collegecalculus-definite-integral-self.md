# Calculus chapter 10, The definite integral: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| sigma-notation | 17 | 8 | 2 | 4 |
| area-riemann-sums | 17 | 8 | 2 | 6 |
| definite-integral-definition | 17 | 8 | 2 | 5 |
| integral-properties | 17 | 8 | 2 | 4 |
| ftc-part-one | 18 | 9 | 2 | 4 |
| ftc-part-two | 17 | 8 | 2 | 3 |
| net-change | 17 | 8 | 2 | 3 |
| u-substitution | 17 | 8 | 1 | 4 |
| substitution-definite | 17 | 8 | 2 | 3 |
| average-value | 17 | 8 | 2 | 2 |

Written problems: `frq-definite-integral-buoy-battery` (9 points), `frq-definite-integral-area-function` (8 points).

- Checks: each topic passes the content check, the map check passes, and all 66 written topics of the course pass together. `check(...)` compared every numeric and typed key with a second value (SymPy, plain
  Python or by hand): none disagree. Both written problems pass `checkFrq`; their numbers were recomputed in plain Python.
- Outline followed: comparison bounds in 10.4; ln x as the integral of 1/t in 10.5; tangent, cotangent, arctangent and arcsine families in 10.8; even and odd symmetry in 10.9; mean value theorem for integrals in 10.10.
- Order traps kept: part 1 is argued with the smallest and largest output. Asymptotes inside an interval are "not allowed yet" (improper integrals: chapter 14). The integral of a squared sine and integration by parts are not used.
- Conventions, each with one line for the reader: the two parts of the fundamental theorem are numbered the other way in some books (the written problem accepts both); bracket or bar for evaluation; signed or net
  area; partitions with unequal pieces; ln|sec x| or −ln|cos x|; average value or mean value.
- Terms for later chapters: "midpoint sum" is taught in 10.2, so "midpoint rule" is free for 14.1. "Improper", "trapezoid" and "root mean square" are not used.
- Facts from general knowledge: Riemann's name on the sums; the long S from Latin summa (Leibniz). No statistics or health facts. The mower, bees, cloudburst, pool, buoy and solar panel numbers are invented; the pool is a model
  for practice and gives no advice.
- Not proved, and said so: that all continuous functions are integrable; that several integrals have no formula with the usual functions.
- Originality: two searches, one for each written problem; the first list held several solar energy problems, one was opened (a University of Colorado project: read-off curves for a school, no battery, no formula) and does not
  match. The rest was not opened. `college_overlap.py` found one sum and one table close to AP® Calculus AB; both were replaced. What is left is formulas, theorem wording, file keys and stock phrases.
- Not tried in a browser, as the brief says.
