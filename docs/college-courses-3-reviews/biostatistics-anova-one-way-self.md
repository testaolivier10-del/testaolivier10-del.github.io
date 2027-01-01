# Biostatistics Chapter 12, anova-one-way: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| anova-idea | 17 | 11 | 1 |
| anova-table-f | 18 | 13 | 2 |
| anova-assumptions | 17 | 9 | 2 |
| multiple-testing | 17 | 12 | 2 |
| post-hoc-planned | 17 | 13 | 2 |
| kruskal-wallis | 17 | 12 | 1 |

Written problem: `frq-anova-nest-box-linings` (10 points). Every topic passes the content check and the map check. Every figure was looked at.
Every computed key was printed beside the arithmetic in its explanation. F, Tukey, contrast, Welch, H and p-values were worked out in SciPy or
plain Python, outside the course code. Holm and Benjamini-Hochberg counts came from a separate short script.

## Sources
- Read through fetched summaries: Penn State STAT 500, 10.2.1 (three assumptions; largest to smallest SD below 2); University of Virginia
  Library, "A Rule of Thumb for Unequal Variances" (variance ratio of 3); Wikipedia, Holm-Bonferroni method (steps, no independence needed).
- False alarm rates in `anova-assumptions`: our own NumPy simulation, 40,000 studies a row (seed 1). Exact: 4.9%, 7.2%, 20.9%, 1.8%. The
  script is not in the repo.
- All other data sets are invented and marked so.

## From general knowledge, not confirmed on a page (fetch limit reached): please redo
- Benjamini-Hochberg: 1995, proven for independent and for positively dependent tests.
- Kruskal-Wallis: chi-square is fine for groups of about 5 or more; about 5% loss in large normal samples; medians only for equal shapes.
- Rough labels for eta squared (0.01, 0.06, 0.14). Uses of Dunnett, Scheffé, Games-Howell and Fisher's LSD.

## Conventions chosen (the other one is named in the notes)
- "Between" and "within" for the table rows; "treatment", "factor", "model" and "error" named. SST can mean total or treatments.
- Eta squared, with omega squared. R² is named in a preview box, since a later chapter owns it.
- Tukey HSD with q given in the question. Fisher's LSD is named, with its weakness.

## Open points
- The word "residual" is not used, because the regression chapter will own it. Programs do print it as a row name.
- `anova-assumptions` prefers Welch's ANOVA to a test of equal variances first. Some classes teach Levene's test first.
- Settings searched on the web by title only: slugs, nest boxes, balance after warm-ups, ants. No match seen in the result titles, and the
  pages were not opened. A movement science chapter (drfurtado.github.io/sms, ch. 14) could use a similar balance setting: please look.
