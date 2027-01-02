# Biostatistics: outline (2026-12-28)

18 chapters, 110 topics, one part: `docs/biostatistics-dependency-map.json`. Assumes algebra and no earlier statistics.
The order, grouping and titles are ours. No college's or book's order or headings are used. 30 web calls, all used.

## Opened (read through WebFetch, which returns a summary of the page, not the page itself)
18 colleges. The letters are used below.
- Community: Kingsborough (KCC).
- State and city: Houston (HOU), Cal State Long Beach (CSULB), Cal State LA (CSLA), Geneseo (GEN), Ohio State (OSU), Pittsburgh (PITT), Iowa
  (IOWA), George Mason (GMU), Brooklyn (BRK), Minnesota public health (UMN, graduate number, algebra only).
- Private: NYU, Moravian (MOR, small college).
- Outside the US: British Columbia (UBC), Victoria (UVIC), Lethbridge (LETH), De La Salle Manila (DLSU), Humanitas Milan (HUM, medical school).
- Books, public contents only: Whitlock and Schluter 3e, Triola and Roy 3e, Daniel and Cross 11e, OpenIntro Biostatistics, McDonald's
  Handbook of Biological Statistics.
- Society: the American Statistical Association's article on its 2016 GAISE college report (nine goals; software output and ethics are the
  two new ones). The report itself was not opened.

## Seen only as a search result (not used for any count)
Syllabi of UCSD Extension, South Carolina, Nebraska Kearney, Sacramento State, Illinois, Loyola Chicago, GWU, Florida and CUHK; the revised
GAISE "ten recommendations"; the book by Samuels, Witmer and Schaffner (named by IOWA, contents not opened).

## How `seen` was counted
A college counts when its outline names the topic, or a heading that cannot be taught without it. Broad headings ("regression", "ANOVA",
"survival") were not stretched to their parts, so the numbers for regression, ANOVA, survival and design topics are a floor. Several courses
use the same book (Whitlock and Schluter: CSULB, UBC, UVIC, OSU, NYU, PITT), so those votes are not fully independent. Only one community
college was opened.

## Close calls, all kept
| Topic | Seen | Why it is in |
|---|---|---|
| McNemar's test | 0 | Standard for paired categories in health courses; no source opened names it. From general knowledge. |
| Kappa and Bland-Altman | 0 | The same: health courses teach it; no source opened names it. |
| Bayesian statistics (beyond Bayes' theorem) | 0 | The same; Bayes' theorem itself is seen in 6. |
| ROC curves, log-rank | 1 | UMN; follow from sensitivity and Kaplan-Meier. |
| Kruskal-Wallis, Spearman | 1 | KCC, UBC; also in Triola, Daniel and McDonald. |
| Blocks, repeated measures and Friedman | 1 | LETH; also in Daniel. |
| Random effects and nested designs | 1 | UBC (random effects); nested in McDonald. |
| ANCOVA | 1 | UVIC; also in McDonald. |
| Choosing a model | 1 | UMN; variable selection in Daniel. |
| Nonlinear regression | 1 | UBC; polynomial in McDonald. |
| P-hacking and reproducible research | 1 | CSULB (biases, ethics) only loosely; asked for in the brief. |
| Noninferiority, equivalence and stopping early | 2 | UMN (optional), HUM. |
| Geometric and hypergeometric | 2 | IOWA, LETH. |
| Vital statistics and adjusted rates | 2 | DLSU, LETH; also in Triola and Daniel. |

If the course must be nearer 100 topics, cut or merge in this order: kappa and Bland-Altman, McNemar (into Fisher's test), geometric and
hypergeometric, noninferiority, nested designs, testing genetic ratios (into goodness of fit), planning sample size (into power).

## Folded into another topic
Counting and combinations: the binomial. Normal approximation to the binomial: the central limit theorem. Uniform distribution: the normal
distribution. Normal quantile plots: checking assumptions. Coefficient of variation: standard deviation. Levene's and Fmax tests: variances.
Ethics: clinical trials. Friedman: repeated measures. G-test: likelihood. Poisson regression: a short section in odds ratios from logistic
regression. Missing data and outliers: data tables, box plots, checking assumptions. Number needed to treat: risk ratio.

## Left out
- Discriminant analysis, classification and age-period-cohort analysis (HOU only, a mathematics course with two prerequisites).
- PCA and clustering: no source opened names them.
- Kolmogorov-Smirnov, the median test, nonparametric regression (Daniel only) and the multinomial distribution (LETH only).
- Click by click work in R, SPSS, Stata or Excel, and table lookup drills: local to each class. Output is read in a neutral layout.
- Derivations that need calculus.

## Overlap with other LevlPrep courses (write new notes and questions, never copies)
- AP® Statistics: graphs, summaries, sampling, probability, binomial and normal, one and two sample inference for means and proportions,
  chi-square tables, least squares line (chapters 1 to 4, 6 to 9, 11, 14 and 15 in part). Everything else is new to the site.
- Genetics and Evolution: chi-square for genetic ratios and Hardy-Weinberg. AP® Biology: standard error bars and chi-square.
- The four other courses of this batch were not compared; their outlines were being written at the same time.
