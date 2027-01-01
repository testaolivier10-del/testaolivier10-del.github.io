# Biostatistics Chapter 18, evidence-practice: author's own check (2026-12-29)

| Topic | Items | Figures |
|---|---|---|
| choosing-a-test | 18 | 1 |
| software-output | 18 | 1 |
| p-hacking-reproducibility | 17 | 1 |
| bayesian-inference | 17 | 1 |
| equivalence-interim | 17 | 2 |
| meta-analysis | 17 | 2 |
| reading-research-papers | 17 | 1 |

Written problems: `frq-thumb-splint-three-trials` and `frq-rescue-hedgehogs-hay-nest`, 10 points each. Every topic passes the content and map
checks. Every figure was looked at. Every key was printed beside its explanation and agrees. Test results, intervals, beta quantiles and
pooled results were also worked out in SciPy, outside the course code.

## Sources opened (through WebFetch, which returns a summary)
- Antidepressant trials: Turner and others, NEJM 2008, PubMed abstract. It gives 37 and 1 for the positive trials, and 22, 11 and 3 for the rest.
- 100 replications, 97% and 36%: Open Science Collaboration, Science 2015, abstract on the Tilburg University page.
- CONSORT 2025 with flow diagram: PLOS Medicine, 14 April 2025. PRISMA 2020: its article. Trial registration since July 2005: ICMJE page.
- Bioequivalence, 90% interval within 80% to 125%, same as two one-sided tests at 5%: FDA guidance PDF.
- Forest plot, weights, common and random effects, first two I² bands: Cochrane Handbook, chapter 10.

## Our own calculations
- False alarm rates in `p-hacking-reproducibility`: our simulation in NumPy, 10,000 studies for each rule (seed 2026). The table says so.
- Repeated looks (0.083, 0.107, 0.126, 0.142) and the Pocock and O'Brien-Fleming cutoffs: numerical integration, equally spaced looks.

## From general knowledge, not looked up
STROBE's scope (search titles agree), the I² bands above 60%, "at least ten studies" for a funnel plot, the Bayes factor labels (1 to 3, above 10),
and the names that programs print (Sig., Pr(>|t|), Exp(B), _cons).

## Conventions chosen (the other one is named in the notes)
- Welch by default; pooled accepted. Noninferiority by the two-sided 95% interval (one-sided 0.025); 90% named.
- "Common effect", also called fixed effect. Reproducible = same data, replicable = new data; some fields swap them.
- Beta(a, b) is explained as a successes and b failures, with Beta(1, 1) as flat.

## Open points
- Originality: web searches were made for five settings, by result titles only. One written problem (shelter dogs and night light) matched a
  real published crossover trial and was replaced. The hedgehog problem that replaced it was NOT searched, and neither were the dune grass and
  turtle examples: the shared search budget ran out. The other sets were not searched on the web either. Settings were compared by word
  search inside this course and AP® Statistics.
- `meta-analysis` owns "forest plot (in a meta-analysis)" without a plural alias, because earlier topics speak of plots in a forest.
