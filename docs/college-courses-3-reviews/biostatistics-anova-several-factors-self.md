# Biostatistics Chapter 13, anova-several-factors: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| randomized-block-anova | 17 | 12 | 2 |
| two-way-anova | 17 | 12 | 1 |
| interaction-effects | 17 | 13 | 2 |
| repeated-measures | 18 | 13 | 2 |
| nested-random-effects | 17 | 12 | 2 |

Written problem: `frq-two-way-anova-mulch-and-snow` (10 points). Every topic passes the content check and the map check. Every figure was looked
at. Every computed key was printed beside the arithmetic in its explanation. The block, two-way, repeated measures, Friedman and nested tables
were worked out in NumPy and SciPy, outside the course code.

## Sources
All data sets are invented and marked so. No outside fact about a species or a treatment is used. The methods are from general knowledge.

## From general knowledge, not confirmed on a page (fetch limit reached): please redo
- Sphericity: epsilon runs from 1/(k − 1) to 1, and Mauchly's test misses a lot in small samples.
- Types I, II and III sums of squares can differ in unbalanced designs (named in one line).

## Conventions chosen (the other one is named in the notes)
- `two-way-anova` owns the term "interaction", because its table needs it. `interaction-effects` owns the plot, simple effects, the
  difference of differences, additive effects and synergy.
- Block design with one unit per treatment and block: the F for blocks is shown but not used as a result.
- Interaction effects are given on the scale of differences. One set shows that a log scale can remove an interaction.
- Repeated measures: the corrected (Greenhouse-Geisser) line is recommended when epsilon is well below 1.
- Nested designs: the shortcut (average each tank, then a t-test) is taught beside the nested ANOVA. They agree for equal numbers.
- The repeatability is also called the intraclass correlation (ICC); the word "correlation" is not explained before chapter 14.

## Open points
- The calculator has no Friedman recipe. The one Friedman key is built from arithmetic recipes.
- Nested F-ratios with random factors in a factorial design (a different bottom for each F) are not taught, just the nested case.
- Settings searched on the web by title only: frogs and noise, coral light blocks, knee braces, fish tanks, salamander or litter factorial. No
  match seen in the result titles, and the pages were not opened. The other settings were not searched.
