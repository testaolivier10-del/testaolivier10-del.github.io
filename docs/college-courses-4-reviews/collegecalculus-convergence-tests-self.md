# Calculus chapter 17, Convergence tests: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| integral-test-p-series | 19 | 8 | 2 | 4 |
| comparison-tests | 17 | 8 | 2 | 4 |
| alternating-series | 19 | 8 | 2 | 4 |
| absolute-conditional | 19 | 8 | 2 | 4 |
| ratio-test | 19 | 8 | 2 | 3 |
| root-test | 19 | 8 | 2 | 3 |
| choosing-convergence-test | 18 | 9 | 2 | 3 |

Written problems: `frq-convergence-tests-five-terms` (10 points), `frq-convergence-tests-one-family` (9 points).

- Checks: each topic passes the content check and the term order scan; all 110 written topics of the course pass together; the map check passes; both written problems pass `checkFrq` and the scan. `check(...)` compared every
  typed and numeric key with a second value: none disagree. Partial sums, remainders and rearranged sums were recomputed in Python.
- Outline followed: estimating a sum and its error in 17.1; rearrangement in 17.4 (a short section with a picture, more than the one line planned).
- Order kept: "power series", "radius of convergence" and "Taylor" are not used. 17.5 and 17.6 test a series with an x in it and say that the next chapter goes on from there.
- Terms: "limit comparison test" is used in 14.6, so 17.2 claims only "limit comparison test for series" and "direct comparison test". Free for chapter 18: remainder of a series, limit of the ratios, borderline case,
  alternating series estimation theorem, absolute and conditional convergence.
- Conventions, each with a line for the reader: conditions "from some place on"; Leibniz test; "silent" for inconclusive; the error bound for an alternating series counts the first missing term.
- Facts from general knowledge, to redo: Riemann proved in the 19th century that a conditionally convergent series can be reordered to any sum; the sums π²/6 and ln 2; ζ(4) ≈ 1.08232 and ζ(5/2) ≈ 1.3415 were computed.
- Not proved, and said so or left to a later chapter: that the alternating harmonic series has the sum ln 2; that absolutely convergent series may be reordered; that a limit of the ratios is also the limit of the roots.
- Originality: a first written problem used n/(n² + 1)², which is a practice problem on Paul's Online Notes (page opened); it was replaced by 1/(3n − 1)². One proof in 17.7 used the same function as an AP® Calculus BC
  problem and was replaced. `college_overlap.py` shows theorem wording, file keys and stock phrases. Generic series that any course has (1/n², alternating harmonic, n!/nⁿ) are used. The problem on one family is a standard form.
- The robot, car, bridge and homework proofs are invented. No page was opened in a browser, as the brief says.
