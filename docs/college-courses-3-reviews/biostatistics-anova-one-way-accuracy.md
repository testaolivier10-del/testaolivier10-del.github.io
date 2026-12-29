# Biostatistics Chapter 12, anova-one-way: accuracy review (2026-12-29, no web)

All 103 items were solved without the key first, then compared. No wrong key. Every F, p, eta and omega squared, Welch, Tukey, contrast, Holm,
Benjamini-Hochberg and Kruskal-Wallis value that the data given allow was worked out again in SciPy or plain Python, outside the course code.

## Changed
- `multiple-testing` set 1: call rate had p = 0.040, exactly equal to its Benjamini-Hochberg cutoff of 0.04. A student who was taught "below the cutoff" was
  marked wrong. It is now 0.038. All keys stay the same (Bonferroni 1, Holm 2, Benjamini-Hochberg 4).
- `anova-assumptions-15`: four groups with standard deviations 3, 4, 3 and 5 could hardly hold an extreme outlier. The standard deviations are gone.
- `kruskal-wallis-3`: groups of 4 are below the size that our notes give for the chi-square curve. The explanation now adds the exact p-value, 0.030
  (all 34,650 ways to deal the ranks were counted), with the same decision. The question was word for word the same as one in `repeated-measures`: reworded.
- `anova-idea-13`: the explanation matched one in Cell and Molecular Biology (`pathway-epistasis`): rewritten.
- `anova-table-f` and `post-hoc-planned` notes, written problem: "by lot" and "lots decide" replaced by plain words. `anova-assumptions` set 2: grammar.
- `kruskal-wallis` glossary, H statistic: "near its smallest values" is now "close to 0".
- Figure `kruskal-wallis-ranks`: the label 150 touched the right edge, moved.

## Generality: nothing correct in another class is marked wrong
Checked: names of the table rows and of SST, the rule of 2 for standard deviations or 3 for variances, Welch's or Levene's test first, Tukey-Kramer, Fisher's LSD,
H with or without the correction for ties. Questions give q, the critical value or the rule to use.

## False alarm table in `anova-assumptions`
Simulated again with new code, 200,000 studies a row: 4.9%, 7.4%, 20.6%, 1.9%. The table says 5.0%, 7.2%, 21%, 1.8%. The figure rounds to 5, 7, 21 and 2. Agrees.

## Overlap with our own courses
Same script as for chapter 11. Only formulas and stock phrases match, apart from the two sentences above. No shared data set.

## Figures
All 10 looked at at phone width. Labels, numbers, captions and alt texts agree.

## Needs a source (from memory, believed right)
1. Benjamini-Hochberg, 1995; proven for independent and for positively dependent tests (the second part comes from a later paper, 2001).
2. Kruskal-Wallis: chi-square fits for groups of about 5 or more; about 5% loss of sample size for normal data in large samples.
3. Rough labels for eta squared (0.01, 0.06, 0.14), and that they come from psychology.
4. Uses of Dunnett, Scheffé, Games-Howell, Dunn and Fisher's LSD.

## Lookalike search still to do (nothing was searched tonight)
1. Written problem: four nest box linings (14, 15, 17, 14 g; 8 boxes each).
2. `anova-table-f`, `post-hoc-planned` notes: balance on one leg after four warm-ups (48, 54, 45, 57 s). The author names a movement science book with a similar setting.
3. `anova-idea` notes: slugs on eggshell, gravel and copper (means 6, 8, 13).
4. `post-hoc-planned` notes: cornflowers with sugar, vinegar or a copper coin; set 1, earthworms in four soils.
5. `kruskal-wallis` notes: ants under three skies; set 1, parasites on perch.

## Not checked
No page was opened and nothing was searched. The adjusted p = 0.165 in the repellent set comes out as 0.162 from the rounded table, which rounding explains. The pages were not looked at in a browser.
