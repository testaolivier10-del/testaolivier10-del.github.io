# Genetics authoring guide

Rules for writing Genetics content. The spec (`docs/genetics-spec.md`) wins where they differ. File formats:
`docs/apenv-architecture.md` ("Content formats") and `docs/genetics-architecture.md`. Reader: a college sophomore
who finished intro biology and whose lecture went too fast.

## Every topic

1. Use only what this topic or an earlier one teaches (the map), plus `everydayWords`.
2. Files: `genetics/data/lessons/<id>.json`, `notes/<id>.html`, `questions/<id>.json`, `glossary/<id>.json`, and
   `figures/<id>.json` with our SVGs in `genetics/figures/`.
3. Notes: 700+ words, `<h2>` sections, a concrete cross or family first, then the idea, then the general method. At
   least two worked problems (`<div class="worked">`), every step shown, before that kind is asked. At least one
   figure that shows the idea (chromosomes drawn as chromosomes, plants as plants).
4. Lesson: hook, prerequisite check, figure, cause and effect chain, key ideas, one misconception, 5 to 8 check items,
   summary.
5. Questions: about 20. At least 60% apply or analyze; at least half are problems (`numeric`, `setup` or an item in a
   data set); 40% in sets of 3 to 5. Four options, each explained by content, never by letter or position. The key is
   the longest option at most 40% of the time. Every computed key is a `GenCalc` recipe; `mistakes` are real slips.

## Method over memory

- Teach the procedure students need under exam pressure: write genotypes, list gametes with frequencies, multiply,
  add, check the total is 1. Product rule for "and", sum rule for "or". Prefer gene-by-gene multiplication to 16-box
  squares.
- Work backward problems (ratio to genotype) get as much practice as forward ones.
- Say what a ratio is out of. "2/3 of the dominant-looking offspring", never a bare 2/3.
- An expected ratio is an expectation: real counts differ by chance. Chi-square: expected COUNTS, never percents;
  df = classes - 1 when no parameter is estimated; "fail to reject", never "prove" or "accept"; p is the chance of a
  deviation this large or larger if the hypothesis is true, never the chance the hypothesis is true.

## Notation

- Gene symbols and alleles in italics (`<i>A</i>`); dominant uppercase, recessive lowercase in plant problems; `+` and
  superscripts where a topic needs them. Genotype `<i>Aa</i>`; two genes `<i>Aa Bb</i>`; linked genes `AB/ab` from
  Chapter 6. Phenotypes in roman. Cross sign ×. P, F<sub>1</sub>, F<sub>2</sub>.
- "Dominant" describes a phenotype relation, never strength, frequency or fitness. "Allele for brown", not "gene for".
- Probability answers: fraction first, decimal after if useful.

## Accuracy and care

- Human traits: never use eye color, tongue rolling, earlobes or hair whorls as one-gene traits. Use conditions with
  well established inheritance and neutral wording ("a person with cystic fibrosis"; "affected"; never "normal" for
  people, say "unaffected"). Sex in pedigrees means the chromosomal pattern stated.
- Invented data is marked `"invented": true`. Mendel's real counts may be used with the source named (Mendel 1866).
- No item or wording from any textbook, concept inventory or course exam.
- **Originality, checked before you finish.** Chapter 2's first draft came close to published problems in six places,
  each by choosing the obvious textbook setting (tomato stem and leaf, corn kernels, banded mice, one male with two
  females). Start from the skill to test, then choose an organism, traits, counts and task of your own. Search the web
  for each data set, worked problem and written problem by organism, traits and task, and log it in your report. Changing
  only the organism is not enough when the structure, numbers and question match. Generic forms (<i>Aa</i> × <i>Aa</i>, birth
  orders) and real published data with its source named are fine.
- Unsure: write it in `docs/genetics-needs-author.md` and keep the claim cautious.

## Style

American spelling, short sentences, "you", no em dashes, no hype.
