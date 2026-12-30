# Calculus chapter 6, Implicit, inverse and logarithmic derivatives: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| implicit-differentiation | 18 | 8 | 2 | 3 |
| log-derivatives | 18 | 8 | 2 | 3 |
| logarithmic-differentiation | 18 | 8 | 2 | 3 |
| inverse-function-derivatives | 17 | 8 | 2 | 2 |
| inverse-trig-derivatives | 17 | 8 | 3 | 4 |
| hyperbolic-functions | 17 | 8 | 3 | 5 |
| inverse-hyperbolic-functions | 18 | 8 | 2 | 3 |

Written problems: `frq-more-derivatives-tilted-curve` (9 points), `frq-more-derivatives-inverse-without-formula` (8 points).

- Checks: each topic passes the content check and the map check. `check(...)` compared all 71 numeric and typed keys with a second value (most from SymPy, the simple ones by hand): none disagree. Both written problems pass
  `checkFrq` and the term order scan; the second derivative and g'(1) were redone in SymPy.
- Engine: typed answers now read sinh, cosh, tanh, sech, csch, coth and their inverses (sinh^-1, arsinh, arcsinh, asinh); before, "sinh" was refused. When h is a variable, "sinh" is still sin h. `\sinh`, `\cosh`,
  `\tanh`, `\coth` work in math. One test line added. The typed form has not been tried in a browser.
- `Graph.implicit(F)` is new in `scripts/college_calculus.py`: it draws F(x, y) = 0 (conics, implicit curves).
- Conventions, each with one line for the reader: x^x by logarithms or by e^(x ln x); inverse function rule or theorem; arcsecant for negative x (books differ, items use x > 1); names for inverse hyperbolic functions.
- Outline followed: log forms, derivatives, no antiderivative of the inverse hyperbolic functions yet (9.4 comes later); "hyperbola" is used once in words, chapter 20 owns it.
- Facts from general knowledge, for the reviewer (one search, on the chain, returned titles only; the rest was not searched): a free hanging chain is a catenary and Galileo thought it close to a parabola; a suspension bridge cable is close to
  a parabola; A at 440 Hz is ISO 16:1975; the earthquake scale M = log10(A/A0) is the original local magnitude.
- Originality: settings and numbers are our own. One search for the tilted curve; it returned titles only, so a match cannot be ruled out. x^x is a standard example. `college_overlap.py`: the arcsine derivation
  first ran close to AP® Calculus AB and was rewritten; what is left is formulas, file keys and stock phrases.
