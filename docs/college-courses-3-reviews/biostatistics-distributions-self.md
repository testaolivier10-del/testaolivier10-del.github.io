# Biostatistics chapter 6, distributions: self report (2026-12-28)

6 topics, 102 questions, 12 figures, 2 written problems (apple grafts; mites and mass in a bee hive). Content and map checks pass.

| Topic | Items | Problems | In sets |
|---|---|---|---|
| random-variable-mean-variance | 17 | 13 | 13 |
| binomial-probabilities | 17 | 12 | 11 |
| poisson-counts | 17 | 13 | 11 |
| geometric-hypergeometric | 17 | 13 | 11 |
| normal-curve | 17 | 12 | 12 |
| z-scores-normal-areas | 17 | 13 | 10 |

Folded in as the outline says: counting and combinations (binomial), uniform distribution (normal curve). The normal approximation to the
binomial is left to the central limit theorem; the binomial topic says only that the shape becomes a bell.

## Facts
- All data are invented. The bone density T-score of −2.5 (WHO definition of osteoporosis) is from memory; the 0.6% is the normal area.
- Pooled testing of blood samples is a known method (Dorfman); group size, infection rate and wording are ours.
- Numbers in the notes were recomputed in plain Python, without the course calculator.

## Where classes differ (one line each in the notes)
- Geometric: trials up to the first success (used) or failures before it. N(mean, SD) (used) or N(mean, variance). Table of the area to the left (used)
  or from 0 to z. Poisson for the binomial: n at least 100 and np at most 10 (used), other cutoffs exist. μ (used) or λ for the Poisson mean.

## Open points
- The calculator has no geometric or hypergeometric function; those keys are built from `pow`, `choose`, `mul`, `div`.
- "Binomial", "Poisson" and "normal distribution" are claimed here, so chapters 1 to 5 may not use them.
- Originality: main settings searched (turtles, vials, bees, mites) by title only; no match seen. Filling a vial is a common type of problem.
