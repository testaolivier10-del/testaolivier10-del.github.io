# Chapter 2 accuracy review (independent, 2026-12-15)

Chapter `mendel-probability`. The reviewer did not write it; content was read and solved before `self-ch2.md` was opened.

## Checked

| What | Count | Result |
|---|---|---|
| Questions solved from the stem, key hidden | 117 of 117 | no wrong key |
| Numeric and setup keys recomputed (own evaluator and gamete listing, scipy; no `GenCalc`) | 56 of 56 | all agree; no listed slip equals its key |
| Lesson prerequisite questions | 12 of 12 | all right |
| Written problems | 3, 16 parts | all right |
| Notes, lessons, glossary, figure records | 6 topics | fixes below |
| Figures, drawn at 360 and 800 px, and on the built page at 390 px in light and dark | 11 of 11 | fixes below |
| Critical values (0.10, 0.05, 0.01; df 1 to 4) and p values | all | agree with scipy 1.18.1 |

**Keys changed: none.** Two items had an option problem: `one-gene-crosses-8` had a keyed option that was not literally
true, and `one-gene-crosses-18` had a second defensible answer.

## Changes

| Where | Old | New | Why |
|---|---|---|---|
| one-gene-crosses-8, keyed option | "A plant with one allele of each kind has round seeds" | "A seed with one allele of each kind is round" | Seed shape belongs to the seed. An *Rr* plant bears round and wrinkled seeds, 3:1. |
| one-gene-crosses-8, option 4 | "Plants with round seeds survive..." | "Round seeds survive and grow better than wrinkled ones" | Same point. |
| one-gene-crosses-18, option 4 and its line | "Look at its seeds and see how round they are" | "Check the plant for small traces of the wrinkled form" | The seeds on a pea plant are its self-fertilized offspring, so the old option was also a right test. |
| testcrosses-11, stem; testcrosses-12, line 1 | "round-seed plants"; "the plant was round" | "plants grown from round seeds"; "grew from a round seed" | Same seed and plant mix-up. |
| two-gene-crosses-10, stem | "A round yellow pea plant" | "A pea plant grown from a round yellow seed" | Same. |
| two-gene-crosses-9, option 1 and its line | "adds four and a half parts" | "Nine of the sixteen boxes are homozygous dominant for both genes" | Nobody would pick the old one; the new one is a real slip. |
| two-gene-crosses-18, option 4 and its line | "produced by four of the sixteen equally likely boxes" | "Each parent supplies half of the dominant alleles..." | True if a student draws a 16-box square, so it could be defended. |
| two-gene-crosses-s2, items 11 to 14; two worked problems in the two-gene notes | tomato purple or green stem with cut or potato leaf (*C*, *c*) | purple or green stem with tall or dwarf (*D*, *d*); "on different chromosomes" became "assort independently" | A published textbook problem uses the same plant, the same two traits and the same task (a table of matings, find the parents). Counts, keys and ids are unchanged. |
| binomial-probability-10, stem | "a heterozygous parent and an unaffected parent" | "a parent who is heterozygous and a parent without the allele" | Huntington disease starts late, so "unaffected" does not mean "without the allele". |
| Notes, one-gene: figure caption | "Crossing over near the gene" | "between the gene and the centromere" | Only that position delays separation to meiosis II. |
| Notes, one-gene: two-thirds rule | "the risk for the unaffected brother" | "the chance that the unaffected brother ... is heterozygous" | It was unclear what the risk was of. |
| Notes, testcrosses | (nothing) | one sentence: chance of at least one recessive = 1 − 1/32 = 31/32 | testcrosses-7 asks for it before the topic that teaches "at least one". |
| Lesson, one-gene: first link of the chain | "An *Rr* plant ... though the seeds are round" | starts from an *Rr* seed and the plant it grows into | Seed and plant mix-up. |
| Lesson, probability: hook | 1,024 boxes, parents not stated | both parents heterozygous for five genes | The box count needs that. |
| Written problem, three genes: table | dominant form "solid coat" | "no white spots" | It clashed with "solid-color hairs", the recessive form of gene *A*. |
| Figure, branches: alt text and `<desc>` | first branch "A_" | "Aa" | The drawing says *Aa*. |
| Figures, bars and confidence | gridlines ran through three labels | white edge behind those labels | Legibility. |

## Biology, against sources

- Wrinkled peas: insertion in the SBE1 gene, no branching enzyme, less starch, more sugar, more water, then wrinkling on
  drying (John Innes Centre history page). The notes agree.
- Mendel's counts: seed shape, pod color, stem length, flower position, 565 and 519 plants, ten seeds a plant, 60:40 and
  the repeat at 65:35, the 556 seeds (MendelWeb text). All agree.
- Cat hair length: long hair is autosomal recessive, *FGF5* (PubMed 17767004). Agrees.
- Tomato: a green, pigment-free stem is recessive (one such gene, PMC4778906); dwarf mutants are recessive (PMC161151).
- p value, "fail to reject", df = classes − 1, expected count of 5 or more: worded correctly everywhere.
- Testcross confidence: 5 offspring 3.1%, 7 offspring 0.8%; selfing 10 offspring 5.6%, 17 offspring 0.8%. Right.

## Not confirmed, or left

- Chromosomes of the tomato genes (claim removed; see `genetics-needs-author.md`).
- Originality: only the tomato problem was searched for. Other items use stock genetics settings (guinea pigs, corn
  kernels, peppers) and no match was noticed, but nobody has compared them with textbooks or the Genetics Concept Assessment.
- Near repeats among items are listed in `genetics-needs-author.md`.
- Tools, grading code and page behavior were outside this review.
