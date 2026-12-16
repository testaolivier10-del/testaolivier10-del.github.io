# Chapter 12 accuracy review (independent, 2026-12-15)

Chapter `population-quantitative`. The reviewer did not write it; content was read and solved before
`self-population-quantitative.md` was opened.

## Checked

| What | Count | Result |
|---|---|---|
| Questions solved from the stem, key hidden | 122 of 122 | no wrong key |
| Numeric and setup keys, own evaluator (no `GenCalc`) | 62 of 62 | agree; no listed slip equals its key |
| Written problems | 3, with 14 number checks | all right |
| Lesson prerequisite questions | 12 of 12 | right |
| Equations in notes, lessons, explanations and samples | 176 evaluated by script, the rest by hand | right |
| Figures at 330 px | 12 | three fixes below |
| Pages at 390 and 1280 px, light and dark | 6 notes, 6 lessons, 3 written problems, 6 practice sessions | no sideways page scroll, no script error |
| Select-all items | 6 | two have one right option |

**Simulated.** Selection recursion (both curves, vole and malaria resting points); mutation-selection balance by iteration
(0.0020, 0.0000300, 0.0032); drift with 100,000 populations (N = 10: heterozygosity 0.0901, theory 0.0901; a neutral allele
at 0.30 fixes in 29.6%); effective size with explicit males and females (4 and 60: 15.3, formula 15; 5 and 95: 19.8, formula 19);
Hardy-Weinberg test of 100,000 samples (df 1 rejects 5.0%, df 2 only 1.4%; three alleles, mean chi-square 3.00, so df 3);
variance partition with additive and dominance effects (response / differential 0.46, `V_A / V_P` 0.45); gene dropping
through the pedigrees (second cousins 1/64, double first cousins 1/8, ram and granddaughter 1/8).

**Hardy-Weinberg assumptions.** Every square root is tied to random mating or Hardy-Weinberg proportions; counting is used
where all genotypes show. **Heritability, twins, association studies, scores.** Every sentence read: a share of variance in
one population and environment, no claim about one person, none about the cause of a gap between groups; wording neutral.

## Changes

| Where | Change | Why |
|---|---|---|
| drift notes, worked problem | elk herd replaced by a fish hatchery: solve for the number of males that keeps the loss under 1% | same form as a published capybara problem |
| selection-genetics set 1, items 1 to 4 | grasshopper survival table replaced by a beach plant: fitness from survival and seeds, partial dominance, a second environment | same form as a published walking stick table |
| selection-genetics set 3, items 9 to 11 | start 0.30 and fitness 0.6, was 0.40 and 0.5 | it repeated the notes figure, which names the curves |
| heritability set 4, items 13 to 15 | three conditions by two kinds of twin became two conditions by identical twins, fraternal twins and siblings born years apart | the old table and task are a common published exercise |
| heritability set 3 | positions moved from the table to the text | the p value column was off screen at 390 px and item 9 needs it |
| hardy-weinberg-genetics-9 | note that three expected counts are below 5 | a student was taught to check that |
| selection-genetics-17 | "A rare recessive condition"; 0.005 called an example | the key needs a rare allele |
| selection notes | the moths that fell from 12% to 1% were caught in light traps nearby, not at the release site | Cook 2012 |
| selection notes, caption; lesson summary | "almost gone after ten generations"; mutation keeps adding copies | literal truth |
| inbreeding notes | "Nothing new had poisoned them" removed; cause of decline is hunting and lost habitat | the old line was unsupported |
| inbreeding notes | cousin risk dated 2002 and 2021 | see below |
| drift notes, drift item 19 | gene mutation rate 1 in 100,000 to 1 in 1,000,000; a few genes near 1 in 10,000 | see below |
| Figures | "dominant" label moved off its curve; axis says log₁₀; "gone for good" became "have been lost" | legibility; gene flow can bring alleles back |

Keys of the rewritten items changed because the questions changed; none had been wrong.

## Open figures, settled

- **Scores between ancestries.** The PMC manuscript of Martin 2019 says 4.9 times; later papers that cite it say 4.5 or
  4.9. The journal page did not open. "Between 4 and 5 times" covers both and stays.
- **Cousins.** 1.7 to 2.8 points, unchanged in the 2021 revision of the genetic counselors' practice resource (search
  excerpt of doi 10.1002/jgc4.1477; also PMC3419292).
- **Gene mutation rate.** *Medical Genetics* (textbook, search excerpt): 10⁻⁵ to 10⁻⁶ per gene per generation. Crow 2000: about 10⁻⁴ for
  neurofibromatosis, similar for Duchenne.

Also confirmed: Grosen 2011 (cleft lip: 11.5 in 10,000, siblings 3.2%, twins 50% and 7.9%, 8 and 4 pairs); Cook 2012 (4,864 moths,
s = 0.091); Taylor 2012 (odds ratio 0.09); Florida panthers (UF/IFAS). Through page summaries, not line by line.

## Originality

About 12 searches: effective size, twin table, association table, selection graph, variance and millet or barley, breeder's
equation and fleece, stocked trout, and the three new settings. Read: the UMD practice page. Only the twin table
matched (a public textbook exercise and others of its kind). No match for the rest. Not searched one by one: wild mustard,
the odds ratio example, the sickle cell balance (a standard form), most single items. Paywalled and print problem lists
cannot be ruled out.

## Not confirmed, or left

- Not looked up again, taken from the author's log: MCAD, biotinidase and ichthyosis figures, elephant seals, Pingelap, Soay sheep,
  Holstein heritabilities, *CFH*, Manolio 2009, Suzuki 2024, hybrid vigor, PKU diet.
- Shared code, not this chapter: in practice, italics inside an answer option get wide gaps (`.cx-opt` is a flex box, so each
  `<i>` is its own item), and a marked option shows two badges ("Correct" and "Your answer, correct"). Affects every chapter.
