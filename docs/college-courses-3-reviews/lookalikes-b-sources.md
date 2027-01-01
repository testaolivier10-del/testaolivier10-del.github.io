# Lookalike searches, group B: Biostatistics, Ecology, Immunology (2026-12-31)

15 web searches, all used: 13 for 12 written problems (the heron problem took two, the first asked for the wrong calculation) and 2 for data sets. "By title" means that only the list of result titles was seen.
Page reads (WebFetch, a summary of a page and not its text) were stopped halfway through, because one waited for a permission. So the later problems were judged by title only.
"No match" means none in these results. It does not prove that no such problem exists.

## Written problems
| Problem | Judged from | Nearest result | Done |
|---|---|---|---|
| Biostatistics, apple grafts | titles, 2 pages opened | [exercise on a Houston web page](https://brightideas.houstontx.gov/ideas/grafting-the-uniting-of-the-stem-of-one-plant-with-the-stem-wufx): 5 plant grafts, each fails independently with chance 0.3; distribution, mean, variance | **replaced** |
| Biostatistics, anemia test | titles, 3 pages opened | [Virginia Tech](https://pressbooks.lib.vt.edu/epidemiology/?p=43): the same kind of sum for 1,000 people, 80% and 87%, no disease named. [Columbia](https://pedialabs.ctl.columbia.edu/pages/public/overview/determining-the-significance-of-a-test-result/prevalence-and-predictive-value): a hemoglobin screening of one child, no rates. The third (Scribd) showed no contents | no match with anemia; **numbers changed** |
| Biostatistics, park ticks | titles, 1 page opened (most of it) | [LOUIS statistics text](https://louis.pressbooks.pub/introductorystatistics/?p=893): 17 of 42 fleas and a shampoo, one-sided; no ticks, no bacterium | kept |
| Biostatistics, dust masks | titles only | general pages on risk ratios | kept |
| Ecology, toads beside a road | titles, 2 pages opened | [University of Maryland key](https://science.umd.edu/classroom/BSCI363/inouye/assignments/resources/key.htm): effective size and heterozygosity for monkeys in a park; ours shares that one step (part a), not the setting, numbers or other parts | kept |
| Ecology, two crabs in the mangroves | titles only | research papers. One, on [competition between mangrove crabs](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5815208/), has a similar subject; not opened | kept |
| Ecology, raked beach | titles only | research papers and news on beach seaweed. The query asked about food webs, ours is about diversity indices, so this search was weak | kept |
| Ecology, herons at the ditch | titles only, two searches | research papers on trophic cascades | kept |
| Immunology, virus that came back | titles, 2 pages opened | [Colby case](https://web.colby.edu/bc362/files/2025/10/Student-Case-Study-2-1.pdf): viral load and CD4 count at two times, no resistance or missed pills | kept |
| Immunology, one cytokine at a time | titles only | reviews and drug papers | kept |
| Immunology, three patients, three faults | titles, 2 pages opened | [NSTA case](https://static.nsta.org/case_study_docs/case_studies/immuno_diagnosis.pdf): two patients with joint pain. [Western University](https://www.schulich.uwo.ca/PathOER/pulse/img2026/team_10_project.pdf): one lupus patient, with a question on low C3 | kept |
| Immunology, new blood, new enemies | titles only | trial protocols and papers | kept |

Not opened although the title looked useful: a University of Waterloo problem set on medical tests (failed, then stopped) and P. Dunn's chapter on tests for one proportion (moved, then stopped).

## Changed
- `frq-apple-grafts` removed, new `frq-recorders-in-a-marsh` (10 points, 5 parts, same three topics). The published exercise shares the setting and the independent trials. Part b was also, number for number, the worked problem in our own
  `binomial-probabilities` notes (0.142 and 0.301 for 12 trials at 0.15). The new one: 5 recorders at 0.6, how many are needed for 99%, 3 batteries from a box with 4 weak ones, the cost of a visit, and floods that break independence. All invented.
  Solved: 0.346; 6 recorders (0.4^5 = 0.0102, 0.4^6 = 0.0041); 120/364 = 0.330; mean 90 and SD 27.4 dollars; 0.2 sites expected. It has had no second reader and no lookalike search of its own.
- `frq-anemia-test-two-groups`: 90%, 95%, 8% became 85%, 90%, 12%. The old rates are the stock ones, and part d repeated the 15% of our own set `predictive-values` s1. Solved again: 153, 27, 132, 1,188; predictive value 0.54; ratio 8.5; about 8% at a prevalence of 1%.
  Setting and parts are the same as before, a very common type of question.

## Second reader
- `frq-burrowing-frog-dry-night` (Ecology), solved cold: 5.0 h, 15 h, 4.0 h. Keys, units and rubric agree. Fixed in part e: the rubric said "a little more warmth", the sample "much more"; both now say a few degrees more, which is what the table shows.
- `frq-population-ecology-dormice-in-a-new-wood` (General Biology), solved cold: 300; 0.229 per year and 3.0 years; about 1,400; 77 left. The table follows a logistic curve with K near 310. Fixed in part a: the rubric took "dormice moved in or out" as a reason for an estimate that is too high.
  Moving out does not do that when marked and unmarked animals leave alike. It now says that new dormice moved in.

## Data sets (Biostatistics), titles only
- `predictive-values` s1 (90%, 95%, 1%): several lecture pages of the University of Pittsburgh and others came up for this query, none opened. Numbers this common are likely in print. **Not settled.**
- Three painkillers and nausea (`contingency-chi-square` notes): general lessons and labs on chi-square, no title with this setting.

## Still open
1. All other data sets on the Biostatistics reviewers' lists. First: raw oysters, catheters, three farms and their jars, four glucose meters, vials filled to 5.10 mL, fish oil, water fleas.
2. Immunology, not one search each: the two tumor problems were searched together, and the eight written problems of `immunology-effector-t-nk-cells-sources.md` in five grouped searches. No Ecology or Immunology data set was searched here.

## Checks
Content checks of Biostatistics, Ecology and General Biology (whole courses): 0 failing. Map checks: nothing used before it is taught. `checkFrq` on the four problems named above: no error. No figure changed.
