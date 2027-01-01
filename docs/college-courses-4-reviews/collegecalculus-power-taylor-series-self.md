# Calculus chapter 18, Power series and Taylor series: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| power-series | 18 | 12 | 2 | 4 |
| radius-interval | 17 | 10 | 2 | 3 |
| functions-as-power-series | 18 | 11 | 2 | 4 |
| differentiate-integrate-series | 18 | 10 | 2 | 4 |
| taylor-polynomials | 18 | 10 | 2 | 4 |
| taylor-remainder | 18 | 10 | 2 | 4 |
| taylor-maclaurin-series | 18 | 10 | 2 | 4 |
| binomial-series | 18 | 10 | 2 | 3 |
| using-taylor-series | 18 | 11 | 2 | 5 |

Written problems: `frq-power-taylor-series-one-series` (10 points), `frq-power-taylor-series-straight-tunnel` (10 points).

- Checks: each topic passes the content check and the term order scan, both written problems pass `checkFrq` and the scan, and all written topics of the course were run again for terms. `check(...)` compared every typed and
  numeric key with a second value: none disagree. Limits, series and high derivatives in the notes were recomputed with SymPy, estimates and bounds in Python.
- Outline followed: multiplying and dividing series, limits, integrals without an elementary antiderivative are in 18.9. Added there: a series solution of y' = 1 + xy, and Euler's formula in three lines for readers who know i.
- Conventions, each with a line for the reader: Tₙ (some books Pₙ); Taylor's inequality is the Lagrange error bound; z (some books c) in the Lagrange form; (x − a)⁰ = 1 at the center; R = lim |cₙ/cₙ₊₁| only if all powers appear.
- Not proved, and said so: term by term differentiation and integration; Abel's theorem at the endpoints; that the binomial series has the sum (1 + x)ᵏ; why complex zeros limit the radius of 4/(4 + x²).
- Terms claimed narrowly: "closer points rule", "same radius theorem", "endpoint check", "matching the geometric form" are names of ours, explained where they appear.
- Settings: a game with an open end, a drone, a tank, a rope between two posts, monthly and yearly interest, a square root from 9, a straight tunnel. All invented. The Earth's radius 6371 km (mean) and Newton's work on the binomial
  series in the 1660s are from general knowledge.
- Originality: `college_overlap.py` shows the Taylor series formula, one glossary opening and file keys shared with AP® Calculus BC, nothing else of note. Two searches: a tunnel or chord under a round Earth and the slack rope are
  known themes. The rope page opened (John D. Cook) is about a hanging cable. The University of Washington surveying worksheet redirected and was not opened, so compare it with the tunnel problem. Standard series any course has are used.
- No page was opened in a browser, as the brief says.
