# Ecology 1 to 7 and Biostatistics: source check, second pass (2026-12-31)

Takes up what `ecology-ecology-science-sources.md`, `biostatistics-data-samples-sources.md` and `biostatistics-assumptions-nonparametric-sources.md` left open, in the order asked, not all of it.
Pages were read through WebFetch, which returns a summary, often of a stored copy. All 15 web searches are used.

## Ecology: changed
| Where | Old | New | Why |
|---|---|---|---|
| shores-reefs-ocean s3 and item 8 (key) | open ocean 326 million km² | 325; key still 16.3 billion tons, solved again (16.25) | [course handout after Ryther](https://gcc.glendale.edu/ppal/PDF%20files/Marine%20resources.pdf) reads 325, 50 g and 16.3 billion tons; 326 stood on no opened page |
| niches-ranges notes | "in 26% they could have kept a population going", read as a share of all tests | only 26 tests were complete enough to ask; in about a quarter of those | [Hargreaves 2014](https://sfu.ca/biology2/rEEding/pdfs/Hargreaves_etal_range_limits_AmNat_14.pdf): 75% is of 111 tests. The abstract says 26%, its table 6 of 26 (23%) |
| exponential-growth lesson opening, item 13 | tagged "for about 25 years", rose "for decades" | 1976 to 1997, tagged and later counted from the air | [Bowen 2003](https://polydora.github.io/General-ecology/Literature/Bowen%20et%20al%202003%20Exponentizl%20growth%20in%20grey%20seel.pdf) |
| animal-water-salt s1 and figure caption | source given as Schmidt-Nielsen 1964 | the Schmidt-Nielsens' work, as taught at the University of Maryland | the book was not opened |
| `frq-gazelle-stores-heat` | heat stored by a gazelle, and the water that saves | removed; new `frq-burrowing-frog-dry-night` (10 points, 5 parts) | see below |

## Ecology: confirmed
- Kolbe 2012: 46% fewer alleles than the source, male hind legs 6.5% shorter from 2006 to 2009, about 13 times the numbers after two years, island order kept: [paper](https://www.anoleannals.org/wp-content/uploads/2012/02/Kolbe-et-al.-Science-Express.-2012.pdf). Key stands.
- Gray seals, 12.8% a year (same paper as above). Key stands.
- Kangaroo rat, 54.0, 6.0, 13.5, 2.6 and 43.9 at 25 °C and 20% humidity: [University of Maryland lecture](https://science.umd.edu/classroom/bsci338m/Lectures/Water.html) (it says ml, names no source and no amount of food).
  That 100 g of barley gives about 54 g of water: [Schmidt-Nielsen report](https://core.ac.uk/download/75906319.pdf). Keys and figure stand.

## The gazelle problem
A camel of 400 kg warming from 34 to 40 °C, and the water it would need to stay cool, is [an exercise in University Physics](https://www.vaia.com/en-us/textbooks/physics/university-physics-with-modern-physics-14-edition/chapter-17/problem-49-camels-require-very-little-water-because-they-are/),
with nearly our specific heat and heat of evaporation. Parts a and b of ours were the same calculation. The new problem has a wet-skinned frog, a water budget between burrow and open ground, osmosis from the soil,
cooling by evaporation and a table of jump length against temperature. All its numbers are invented and marked so. One search: research papers on toads that dry out, no exercise like it in the titles.

## Biostatistics: confirmed
- July 1, 2023: United States 334,914,895, Florida 22,610,726, Utah 3,417,734: [Census Bureau, December 2023](https://www.census.gov/newsroom/press-releases/2023/population-trends-return-to-pre-pandemic-norms.html).
  Rates worked out again: 923, 1,013 and 622 per 100,000. Keys, notes, lesson and figure text agree. Later Census releases revise these counts; the text is dated 2023.
- Review board: at least five members, at least one with no other tie to the institution, nor in the family of someone who has: [28 CFR 46.107](https://www.law.cornell.edu/cfr/text/28/46.107), the Justice Department's
  copy of the Common Rule. The HHS copy (45 CFR 46.107) redirected and was not opened. Notes of `clinical-trials-ethics` now say "at least one" and "no other tie".

## Biostatistics: lookalike searches
One search each, five problems, no match in the result titles; pages opened where named. None changed.
| Written problem | Nearest page |
|---|---|
| roots in soil | [Memorial University notes](https://www.mun.ca/biology/schneider/b4605/LNotes/Pt4/Ch14_2.pdf): fruit and root size under grazing, another design |
| frogs and skin fungus | [Western Washington University field class](https://faculty.jmcl.wwu.edu/Wildlife/frogs.pdf): logistic models of calling frogs by wetland, no fungus, temperature or shade |
| thumb splint | [York exercise](https://www-users.york.ac.uk/%7emb55/msc/systrev/week8/cmaex.pdf): three migraine trials with counts, other data and method |
| hand washing, two hospitals | [Discovering Statistics 2.4](https://digfir-published.macmillanusa.com/discostat3e/discostat3e_ch2_14.html): the same idea of a cut axis, no hospital |
| bats in barns | general lessons on voluntary response, by title only; the one page tried did not open |

## Still open
1. Written problems never searched: park ticks, apple grafts, anemia fingertip test, dust masks. The anemia one (90%, 95%, 8%) is a very common type; search it first.
2. No data set on the reviewers' lists was searched (list in the first pass reports).
3. The other "Not opened" facts of Ecology 1 to 7 and the open rules of thumb in Biostatistics stay as the first pass reports list them. They were not part of this pass.

## Checks
`checkFrq` on the new problem: no error. Content check of the five changed topics: 0 failing. Both map checks: nothing used before it is taught. The whole course content checks and the page build were not run.
The figure `kangaroo-rat-water-budget` did not change, and the new problem has no figure.
