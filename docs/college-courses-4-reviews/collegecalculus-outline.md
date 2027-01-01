# Calculus outline check (2026-12-30)

Result: the list of 130 holds up. Add 2 topics, move 1, merge none, split none: 132 topics. Everything else folds into existing topics.

## Opened (12 outlines from 11 colleges, read through WebFetch, which returns a summary, not the full text)
- Community colleges: Butte MATH C2220 and Cuyamaca MATH C2220 (Calculus 2, nearly the same list), Las Positas MATH 1 and CCBC MATH 251 (Calculus 1).
- Public universities: Colorado APPM 1350 (Calculus 1 for engineers), Illinois 231, LSU 1552, Rutgers Camden 122, Toledo 1840 and 1860 (one shared schedule).
- Private universities: Columbia Calculus II, Johns Hopkins 110.109.
- Textbook contents: Paul's Online Notes, Calculus II (full list). OpenStax Calculus Volume 2: its index page only, so sections 2.1, 2.7 and 7.2 were not shown.
- Weak spots: only 3 of the 12 are Calculus 1; none is from outside the US.

## Seen only as a search result
California template C2221 (tried, refused), Napa Valley, Crafton Hills, Pitt, NYU, Western Carolina, Florida Tech, City College (CUNY), Memorial (Canada), Michigan 156.

## ADD
| id | Title | Chapter | After | Why |
|---|---|---|---|---|
| `inverse-hyperbolic-functions` | Inverse hyperbolic functions | 6 (as 6.7) | `hyperbolic-functions` | Colorado names them with their derivatives; Toledo has hyperbolic calculus as optional. Six definitions, graphs, identities and derivatives already fill 6.6. Teach the log forms, the derivatives, and one matching antiderivative only after 9.4 |
| `second-order-linear` | Second-order linear equations | 15 (as 15.8) | `linear-first-order` | In none of the 11 colleges opened; Long Beach State only, from the first search (`outlines.md`). In because of the owner's rule. Constant coefficients, right side zero, three root cases, springs. Give the sine and cosine form and check it by substituting; no complex numbers |

## MOVE
- `probability-density`: from chapter 12 to the end of chapter 14, after `improper-comparison`. Total probability and the mean of an exponential density need improper integrals and parts. Chapter 14 title: "Numerical integrals, improper integrals and probability".
- No move, but rename chapter 9 to "Optimization, Newton's method and antiderivatives": it already holds `antiderivatives` and `initial-value-motion`.

## Fold in (topic: point)
- `function-basics`: piecewise, absolute value, even and odd functions. `trig-review`: identities and solving trig equations. `limit-idea`: limits from tables and graphs.
- `exponential-derivative`: e as the base whose slope at 0 is 1. `other-indeterminate-forms`: e as a limit, and one curve sketch that needs L'Hôpital.
- `antiderivatives`: indefinite integral notation; antiderivatives of exponential, 1/x and inverse trig forms. `u-substitution`: the same three families, tangent and cotangent.
- `ftc-part-one`: ln x as the integral of 1/t (the "late transcendentals" order). `integral-properties`: comparison bounds. `substitution-definite`: even and odd symmetry.
- `average-value`: mean value theorem for integrals. `area-between-curves`: integrating in y.
- `partial-fractions-linear`: long division first, repeated factors. `trig-substitution`: completing the square; mention the inverse hyperbolic form.
- `integration-strategy`: integrals with roots (rationalizing substitution); the half-angle tangent substitution in two lines.
- `slope-fields`: equilibrium solutions. `separable-equations`: orthogonal trajectories (ours). `linear-first-order`: mixing with unequal flows, simple circuits (ours).
- `sequences`: squeeze theorem and L'Hôpital for sequences, recursive sequences. `integral-test-p-series`: estimating a sum and its error. `absolute-conditional`: rearrangement in one line.
- `using-taylor-series`: multiplying and dividing series (optional at LSU), limits, integrals with no elementary antiderivative.
- `parametric-length` and `polar-length`: surface area of revolution for each (Paul's Notes). `plane-vectors`: dot product and angle. `vector-functions-plane`: integrals, projectiles.

## Order traps (nothing used before it is taught)
- `ftc-part-one` comes before `average-value`: argue with smallest and largest values, not the mean value theorem for integrals.
- `curve-sketching` comes before `lhospital-rule`: no curve whose asymptote needs L'Hôpital.
- Chapters 11 and 12 come before chapter 13: choose integrals that substitution finishes, or leave them set up. The arc length of y = x² waits for `trig-substitution`.
- `growth-decay` (7.4) comes before separable equations: check the solution by differentiating. `mixing-cooling` comes before `linear-first-order`: equal flows only.

## Close calls
- **3D and partial derivatives: out, against the literal rule.** LSU 1552 puts space vectors, planes, surfaces, space curves and a first look at partial derivatives in its Calculus 2, and Paul's Calculus II
  contents include vectors and 3D space. The other 10 colleges do not. It is most of a Calculus 3 first unit, so half of it here would be thin. If the lead reads the rule literally, add chapter 21 "Into three dimensions":
  `space-vectors`, `dot-product`, `cross-product`, `lines-planes`, `quadric-surfaces`, `space-curves`, `curvature`, `first-partial-derivatives`.
- Second-order equations with a nonzero right side: out; no source seen names them. One closing line points to a differential equations course.
- Kept with thin support: hydrostatic force and probability (named in Paul's Notes, by no college opened); conics (Cuyamaca part 2, LSU, Toledo optional); epsilon and delta (Las Positas, CCBC, Colorado).
- `root-test`, `binomial-series` and `tables-software` could merge into a neighbor, but each fills a lesson. Kept.

## everydayWords
Algebra and trigonometry words, usable from topic 1. Left out on purpose because the course gives them an exact meaning: limit, tangent, velocity, continuous, series, sequence, converge, work, moment, domain, range.
```json
["number", "variable", "constant", "equation", "inequality", "expression", "term", "factor", "coefficient", "exponent", "square root", "fraction", "numerator", "denominator", "ratio", "percent", "average", "sum", "difference", "product", "quotient", "absolute value", "function", "graph", "axis", "axes", "origin", "coordinate", "coordinates", "point", "line", "slope", "intercept", "curve", "parabola", "circle", "radius", "diameter", "circumference", "triangle", "right triangle", "hypotenuse", "rectangle", "angle", "degree", "radian", "sine", "cosine", "logarithm", "polynomial", "quadratic", "root", "infinity", "area", "perimeter", "volume", "surface area", "cylinder", "cone", "sphere", "length", "height", "distance", "time", "weight", "temperature", "population", "cost", "profit"]
```
