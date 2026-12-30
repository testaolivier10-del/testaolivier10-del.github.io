# Calculus chapter 13, Techniques of integration: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| integration-by-parts | 19 | 8 | 2 | 3 |
| repeated-parts | 19 | 8 | 2 | 4 |
| trig-integrals | 20 | 8 | 2 | 5 |
| trig-substitution | 19 | 8 | 2 | 3 |
| partial-fractions-linear | 20 | 8 | 2 | 4 |
| partial-fractions-quadratic | 19 | 8 | 2 | 4 |
| integration-strategy | 19 | 8 | 2 | 3 |
| tables-software | 19 | 11 | 2 | 3 |

Written problems: `frq-integration-techniques-electric-ferry` (9 points), `frq-integration-techniques-three-roads` (9 points).

- Checks: each topic passes the content check, and all 82 written topics of the course pass together; the map check passes. `check(...)` compared every typed and numeric key with a second form or value: none
  disagree. SymPy confirmed the longer worked problems (x³ + 8, both root problems, the three forms in the second written problem). Both written problems pass `checkFrq`.
- Outline followed: long division and repeated factors in 13.5; completing the square, the inverse hyperbolic form and the length of y = x² in 13.4; roots and the half-angle tangent substitution in 13.7.
- Order kept: "improper", "trapezoid", "Simpson", "separable" and "logistic" are not used. The fraction 1/(k(6 − x)(2 − x)) is given as a time for a small step, not as a differential equation.
- Terms: completing the square is already used in 1.2 and 1.5, so 13.4 claims only "completing the square in an integral". Later chapters may use: power-reducing, double-angle and product-to-sum identities,
  irreducible quadratic, discriminant, elementary function, reduction formula, integral of the secant.
- Conventions, each with a line for the reader: LIATE as a rule of thumb; tabular or DI method; half-angle or power-reducing identities; the angle range for the secant with negative x (books differ, only x ≥ a is used);
  tangent or hyperbolic sine for a plus sign; ln x written as log by programs.
- Facts read on a web page: Wright 1599, Bond in the 1640s, Gregory 1668, Barrow 1670 with partial fractions (Wikipedia "Integral of the secant function", a handout by K. Conrad); Liouville 1833 to 1841; Risch 1968 and
  no complete implementation (Wikipedia, stored copies).
- Facts from general knowledge, to redo: Barrow's chair at Cambridge went to Newton; the four integrals named as not elementary; brightness behind a polarizing filter as the squared cosine; "even good programs have fallen into" the
  jump trap (13.8).
- Not proved, and said so: that each real polynomial splits into linear and irreducible quadratic factors; that certain antiderivatives are not elementary.
- Originality: searches for both written problems returned titles only, none opened. The three-roads problem is a generic form with its own function. `college_overlap.py` shows stock phrases and file keys only.
- The ants, rug, reaction, filter, screen and ferry numbers are invented. The set "Stretching a map" is computed for a sphere.
- Not tried in a browser, as the brief says.
