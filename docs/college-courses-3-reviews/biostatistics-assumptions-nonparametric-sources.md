# Biostatistics chapters 10 to 18: source check (2026-12-31)

Chapters: assumptions-nonparametric, categorical-tests, anova-one-way, anova-several-factors, correlation, linear-regression, many-variables, survival-analysis, evidence-practice. The notes of all
53 topics were read, worked steps partly. Lessons, questions and glossary were searched for dates, names, sources and rules, not read line by line. Nearly all numbers here are invented data, marked so.
Pages were read through WebFetch, which returns a summary, not the raw text. All 15 web searches are used. "(W)" marks a Wikipedia page, "(A)" an abstract only. No key changed.

## Changed or softened
| Where | Old | New | Why |
|---|---|---|---|
| kruskal-wallis notes | groups of about 5 or more follow chi-square | "roughly", and some tables ask for more than 5 with three groups; the ant example adds its exact p, 0.013 (all 756,756 deals counted; chi-square gives 0.022) | [York tables](https://www.york.ac.uk/depts/maths/histstat/tables/kruskalwallis.pdf): more than 5 for three groups, more than 4 for four or more. Our example has 5, 5, 5 |
| measuring-agreement notes | comparisons "often 50 to 100" | "need far more" than eight | no source found |
| meta-analysis notes | "fewer than about ten studies" for a funnel plot | "just a few studies" | the Cochrane chapter that should say it did not open |

## Confirmed
- 15 and 40 guide for t-tests: [chapter 17 slides to Moore's book](https://info.montgomerycollege.edu/_documents/faculty/maronne/math117/book-moore/ch17/robustness.pdf).
- Efron 1979, BCa corrects for skew, percentile intervals too narrow in small samples: [Bootstrapping](https://en.wikipedia.org/wiki/Bootstrapping_(statistics)) (W).
- Mann-Whitney: 3/π (about 0.95) efficiency with normal data, normal curve above about 20, share of pairs, medians only for a pure shift: [Mann-Whitney U test](https://en.wikipedia.org/wiki/Mann%E2%80%93Whitney_U_test) (W).
- At most 20% of expected counts below 5, none in a 2 by 2 table: [Cleveland Clinic Journal of Medicine](https://www.mdedge.com/ccjm/article/147559/chi-square-and-fishers-exact-tests/page/0/1).
- Two-sided Fisher p adds the tables no more likely than the observed one (the way of R), and the test is careful: [Fisher's exact test](https://en.wikipedia.org/wiki/Fisher's_exact_test) (W).
- McNemar: exact below 25 discordant pairs ("traditional advice"), Cochran's Q, Stuart-Maxwell: [McNemar's test](https://en.wikipedia.org/wiki/McNemar_test) (W).
- Berkeley 1973: 44% of men and 35% of women admitted, women applied to more selective departments, Science 1975: [Simpson's paradox](https://en.wikipedia.org/wiki/Simpson%27s_paradox) (W).
- Benjamini-Hochberg 1995, independent and positively dependent tests (the second from 2001): [False discovery rate](https://en.wikipedia.org/wiki/False_discovery_rate) (W).
- Eta squared 0.01, 0.06, 0.14 (Cohen 1988), not to be used rigidly, depends on the design, runs high: [PMC3840331](https://pmc.ncbi.nlm.nih.gov/articles/PMC3840331).
- Kruskal-Wallis: medians only for equal shapes, ties, Dunn's test: [Kruskal-Wallis test](https://en.wikipedia.org/wiki/Kruskal-Wallis_test) (W).
- Harbor seals: 11 kg at birth, about a month of nursing, adults 82 kg on average ([Alaska](https://www.adfg.alaska.gov/index.cfm?adfg=harborseal.main)); 4 to 6 weeks and 180 to 285 lb ([NOAA](https://www.fisheries.noaa.gov/species/harbor-seal)).
  229 kg is more than twice an average adult.
- Kaplan and Meier 1958 ([W](https://en.wikipedia.org/wiki/Kaplan%E2%80%93Meier_estimator)), Cox 1972 ([W](https://en.wikipedia.org/wiki/Proportional_hazards_model)).
- Antidepressant trials: 74 trials, 12 drugs, 37 and 1, 22, 11 and 3, 94% against 51%, effects 32% larger ("about a third"): [Turner 2008](https://pubmed.ncbi.nlm.nih.gov/18199864/) (A).
- Repeated looks 0.083, 0.107, 0.126, 0.142; Pocock 2.41; O'Brien-Fleming 2.80 and 1.98, and 4.56, 3.22, 2.63, 2.28, 2.04: [NJIT lecture](https://web.njit.edu/~wguo/Math654_2012/Math654_Lecture%207.pdf). Ours says 3.23: 4.562/√2 is 3.226.
- I² bands (0 to 40, 30 to 60, 50 to 90, 75 to 100%) and the warning against cutoffs: [Cochrane review group](https://cccrg.cochrane.org/sites/cccrg.cochrane.org/files/uploads/heterogeneity_subgroup_analyses_revising_december_1st_2016.pdf).
- STROBE covers cohort, case-control and cross-sectional studies: [EQUATOR](https://www.equator-network.org/reportingguidelines/strobe/).
- Bayes factor: above 10 strong, scales differ in their labels: [Bayes factor](https://en.wikipedia.org/wiki/Bayes_factor) (W).
- Read by the authors, not opened again: Galton 1886, Landis and Koch, the 100 replications, CONSORT 2025, PRISMA 2020, registration since 2005, the FDA 80 to 125% rule.

## Lookalike search
Seven searches, one each: earplugs, pond dogs, beetles, elbow strap, hedgehogs, calves, mulch and snow. No problem like ours in the result titles or in the pages opened (Webb chapter 13 exercises, McGill homework,
Dalhousie assignment 4, Geneseo chapter 6, Sheffield contingency tables). Nearest: [Sheffield](https://tuos-bio-data-skills.github.io/intro-stats-book/contingency-tables.html) sorts black and red ladybirds in
rural and industrial places (30/70, 115/85). Our beetle problem shares the idea of color by habitat, not the table (three forests), numbers or parts. Kept.

## Still open
1. Not searched, the searches ran out: written problems roots in soil, frogs and fungus, thumb splint. The authors searched mussels, nest boxes, voles, dune grass and urchins, by titles only.
   No data set on the reviewers' lists was searched; first: three painkillers and nausea, catheters, fish oil, water fleas.
2. "None below 1" in Cochran's rule and that name for it: no opened page states it. `fisher-small-counts` 15 prints the rule, so its key holds either way.
3. 10 events for each coefficient, 10 to 20 units for each variable, 10% change for confounding, VIF 5 or 10: no page opened. All are called rough guides, and the questions that calculate with them state them.
4. Mauchly's test weak in small samples, Freeman-Halton and Bowker names: no page that states them opened.
