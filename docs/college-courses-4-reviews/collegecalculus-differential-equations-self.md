# Calculus chapter 15, First differential equations: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| differential-equation-solutions | 17 | 8 | 2 | 5 |
| slope-fields | 17 | 8 | 3 | 5 |
| eulers-method | 17 | 8 | 2 | 4 |
| separable-equations | 17 | 8 | 2 | 4 |
| mixing-cooling | 17 | 8 | 2 | 4 |
| logistic-growth | 17 | 8 | 2 | 4 |
| linear-first-order | 17 | 8 | 2 | 4 |
| second-order-linear | 17 | 8 | 2 | 5 |

Written problems: `frq-differential-equations-hot-stone` (10 points), `frq-differential-equations-four-views` (10 points).

- Checks: each topic passes the content check, and the map check passes. `check(...)` compared every typed and numeric key with a second form or value: none disagree. SymPy put the solutions of 15.8, the worked problem and the tank of
  15.7 back into their equations: all fit. Both written problems pass `checkFrq` and the term order scan. Slope fields and solution curves are computed (Runge and Kutta steps), and each figure was looked at as a PNG.
- Outline followed: equilibria in 15.2, orthogonal trajectories in 15.4, unequal flows and a coil in 15.7, spring and damping in 15.8 with sine and cosine and no complex numbers. A right side other than 0 is left to a later course.
- Order kept: 15.5 has equal flows and says that unequal ones come in 15.7. The logistic formula uses partial fractions from 13.5.
- The concept is called "integrating factor of a linear equation", because 13.1 has the slip "Integrating factor by factor" and the order check read it as the term.
- Conventions, each with a line for the reader: rP(1 − P/K) or kP(K − P); improved Euler or Heun's method; under- and overdamped; slope or direction field; the unstable steady value for savings.
- Not proved, and said so: through each point of a smooth field runs one solution; two independent solutions give all of them.
- From general knowledge, to redo: Euler (Swiss, 18th century), Verhulst (Belgian, 19th century, populations of countries), "yeast in a closed jar follows an S-shaped curve quite well", door closers and scales near critical damping,
  0.04% CO₂ in fresh air. Ice growing at a rate of a constant over the thickness is the usual simple model; its number is chosen.
- Two harmless warnings of the content check: a unit question in 15.4 (seconds until the speed is 1 meter per second) and in 15.6 (days, with r per day).
- Originality: one web search for the hot stone (titles only, no match seen, none opened). `college_overlap.py`: only stock phrases, file syntax and the names of the three circuit quantities. The coil with a battery, the tank with salt and the spring
  with a damper are standard forms any course has. The cabin, classroom, beavers, snails, boat, seabirds and stone numbers are invented.
- Not tried in a browser, as the brief says.
