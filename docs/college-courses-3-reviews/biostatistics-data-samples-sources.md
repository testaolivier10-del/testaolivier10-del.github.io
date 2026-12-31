# Biostatistics chapters 1 to 9: source check (2026-12-31)

Chapters: data-samples, graphs-summaries, study-design, probability-rules, rates-risk-screening, distributions, estimation, hypothesis-tests, comparing-means. The notes were read; questions, lessons,
glossary and written problems were searched for real data, dates, names and rules, not read line by line. Nearly all numbers are invented data, marked so.
Pages were read through WebFetch, which returns a summary, not the raw text. All 15 web searches are used. "(W)" marks a Wikipedia page. No key and no figure changed.

## Changed or softened
| Where | Old | New | Why |
|---|---|---|---|
| randomization-replication notes | Lazic found signs of pseudoreplication "in 12% of the papers, and too little detail to tell in another 36%" | found in 2 of the 17 papers that used such tests; another 14 gave too little detail, and 5 of those looked suspicious | [PMC2817684](https://pmc.ncbi.nlm.nih.gov/articles/PMC2817684): the 36% is 5 of those 14, not a share of all papers |
| one-proportion-tests notes and lesson | "Nationwide, 10% of patients return" after a hip operation | "Suppose that nationwide 10%" | invented rate that read like a fact |
| sampling-bias-error notes | a landline survey misses most young adults | in the United States, because they have only a cell phone | [CDC, second half of 2023](https://stacks.cdc.gov/view/cdc/156660/cdc_156660_DS1.pdf): 81% to 90% of ages 18 to 34 are wireless-only |
| sample-size-precision notes | design effect "often 1.5 to 3" | "usually more than 1" for clusters | no source found |

## Confirmed
- BRFSS 2023 response rate: median 44.6%, from 21.7% to 63.1%: [CDC data quality report](https://cdc.gov/brfss/annual_data/2023/pdf/2023-DQR-508.pdf).
- Color blindness, 1 in 12 men with northern European ancestry: [MedlinePlus](https://medlineplus.gov/genetics/condition/color-vision-deficiency).
- Snow: 40,046 and 1,263; 26,107 and 98; he printed 315 and 37: [PMC7150208, table](https://pmc.ncbi.nlm.nih.gov/articles/PMC7150208/table/t0010).
- Hormone trial: 8,506 and 164, 8,102 and 122, 5.2 years: [copy of the JAMA paper](https://www.sjsu.edu/faculty/gerstman/misc/whi2002.pdf). "30 to 50% less" before it: [PMC2560177](https://pmc.ncbi.nlm.nih.gov/articles/PMC2560177/).
- CAST: 63 of 755 and 26 of 743, 10 months: [NEJM Journal Watch summary](https://clinician.nejm.org/final-report-cast-study-JW199103220000001); the paper's abstract did not open.
- FDA phases: people, 70%, 33%, 25 to 30%: [FDA Step 3](https://www.fda.gov/patients/drug-development-process/step-3-clinical-research).
- Tuskegee: 600 men, 399 with syphilis, 1932 to 1972: [Embryo Project](https://embryo.asu.edu/pages/tuskegee-syphilis-study-1932-1972). Penicillin standard by 1947: [Tuskegee study](https://en.wikipedia.org/wiki/Tuskegee_Study) (W).
  Law of 1974, Belmont 1979 and its three principles: [CDC](https://cdc.gov/tuskegee/about/effects-research.html).
- [Nuremberg Code](https://en.wikipedia.org/wiki/Nuremberg_Code) 1947 (W); [Helsinki](https://en.wikipedia.org/wiki/Declaration_of_Helsinki) 1964 (W); review board of at least five: [IRB](https://en.wikipedia.org/wiki/Institutional_review_board) (W).
- Doll and Hill: case-control paper 1950, 34,439 men, 1951 to 2001: [Embryo Project](https://embryo.asu.edu/pages/british-doctors-study-1951-2001).
- Hill 1965, and that none of his nine points settles a cause: [Bradford Hill criteria](https://en.wikipedia.org/wiki/Bradford_Hill_criteria) (W).
- Hurlbert, almost 50% of studies that used inferential statistics: as cited in PMC2817684. His own paper was not opened.
- ABO 45, 40, 11, 4% (white Americans): [PMC2657095](https://pmc.ncbi.nlm.nih.gov/articles/PMC2657095/).
- Diabetes 2023, 40.1 million, 12.0%: [CDC](https://www.cdc.gov/diabetes/php/data-research/index.html).
- US 2023: 3,090,964 deaths, 20,145 infant deaths, 5.6 per 1,000 ([NCHS 521](https://cdc.gov/nchs/products/databriefs/db521.htm)); 669 maternal deaths, 3,596,017 births, 18.6 per 100,000, 42 days
  ([NCHS](https://www.cdc.gov/nchs/data/hestat/maternal-mortality/2023/maternal-mortality-rates-2023.htm)). The infant and maternal rates were recomputed from these counts.
- Florida 675 and Utah 732, age-adjusted, 2023: [KFF table of CDC data](https://www.kff.org/other/state-indicator/death-rate-per-100000/). KFF moves to a newer year over time; our text is dated.
- T-score of −2.5 or lower: [WHO categories, PMC4176573](https://pmc.ncbi.nlm.nih.gov/articles/PMC4176573/table/Tab5).
- ASA statement, March 7, 2016: [press release](https://www.eurekalert.org/news-releases/906692) (its wording was not shown).
- Levene used the mean, Brown and Forsythe added the median: [NIST](https://itl.nist.gov/div898/handbook/eda/section3/eda35a.htm). Fmax needs normal data and equal sizes: [Hartley's test](https://en.wikipedia.org/wiki/Hartley%27s_test) (W).

## Still open
- Not opened: 45 CFR 46.107 (one member from outside the institution, `clinical-trials-ethics`), the HHS copy of the Belmont Report, the Census table behind 334,914,895 people
  (`vital-statistics-adjusted-rates` s1, a key uses it) and the Florida and Utah populations.
- No source opened, low risk, worded as rules of thumb or common knowledge: Cohen's 0.2, 0.5, 0.8; Poisson for n of at least 100 and np of at most 10; likelihood ratios 10 and 0.1; rare below 10%;
  t-interval sample size guides; polls of about 1,000; shapes of hemoglobin and pregnancy length; Gosset at Guinness, 1908 (the author read a biography); the three Rs; Fmax 4.79 (the author's simulation).
- NHANES stages and 15 places a year: the CDC tutorial agreed on a first read, but it was not among the search results and was not reopened, so no link is given.
- Lookalike search: only the coral problem was searched here. The nearest hit is a [lab manual](https://laurenkolinger.github.io/labmanual_mes503_f24/qmd/week4_9.html) on 30 coral colonies a group with a pooled
  test; ours has other groups, sizes (9 and 15), numbers and parts. All other written problems and the data sets listed in the accuracy reports were not searched: the 15 searches went to facts.

## Checks
Whole course content check (written problems included, through `checkFrq`): 0 failing. Map check: nothing used before it is taught.
