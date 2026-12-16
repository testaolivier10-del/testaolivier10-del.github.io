# Chapter 4 self-review (author, 2026-12-15)

Chapter `beyond-mendel`. The author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked | Figures |
|---|---|---|---|---|---|---|---|
| dominance-multiple-alleles | 19 | 15 | 12 | 3 of 10 | 965 | 2 | 2 |
| lethal-alleles | 19 | 15 | 11 | 1 of 9 | 1,036 | 2 | 2 |
| epistasis | 20 | 16 | 13 | 1 of 12 | 1,077 | 2 | 2 |
| biochemical-pathways | 20 | 14 | 13 | 1 of 16 | 978 | 2 | 2 |
| complementation | 20 | 13 | 11 | 1 of 13 | 1,034 | 2 | 2 |
| penetrance-expressivity | 19 | 12 | 11 | 1 of 11 | 925 | 2 | 2 |

117 items. Written problems, 10 points each: `frq-epistasis-one-pathway-two-ratios`, `frq-lethal-alleles-deer-mouse-blaze`,
`frq-biochemical-pathways-two-genes-one-step`.

## Checked

- All 44 numeric and setup keys and written-problem checks, recomputed by listing gamete pairs with fractions (no `GenCalc`): no
  difference. Every growth table (set 1, the fork, the notes table, the written problem) and its double mutants, simulated: all agree.
- `check-genetics-content.mjs --topic` clean on all six; `check-genetics-map.mjs` clean. No map edit was needed.
- All 12 figures looked at 330 px wide. Notes opened at 390 and 1280 px in a preview build: no script error, no sideways scroll. All six
  were read at 390 px; at 1280 px only part of epistasis was looked at. Lessons were loaded at 390 px, not clicked through.

## Originality log (web searches by organism, traits and task, 2026-12-15)

Searched: stub-tailed fish; silkworm eggs; dwarf rabbits with long hair; snail shells; poppy pathway; gourd rinds; phlox enzyme table;
root hair matrix; glossy cabbages; fused cells; branched yeast pathway; petals on an intermediate; long QT pedigree; norms of reaction;
blazed deer mice; two genes for one step; pigment bacterium; mink cats; wingless beetles; white tail tips; barley seedlings; olive, gold
and pale fish. Most hits were judged by title. Problem lists opened and compared: Griffiths 11e Chapter 6 (many entries cut off), Sanders 3e Chapter 4 (first page), Klug 12e Chapter 4,
UW Genome 371 set 2, Open Genetics Chapter 8 answers, Varsity Tutors epistasis quiz, MIT 7.01 recitation 3.4.

| Too close | Now |
|---|---|
| Griffiths harebell example (three white *Campanula* strains, two in one gene, 9:7) against our bellflower written problem | Three fish strains: one pathway gives 9:3:4 in one cross and 9:7 in another |
| Klug heterokaryon problem on xeroderma pigmentosum against our fused-cell set | Cells that lack peroxisomes, different questions |
| Griffiths "two albinos, four normal children" against our hearing loss item | Predict the partner's DNA test |
| Griffiths bristle suppressor | Curled leaves |
| The usual cold pack on a Siamese cat | A warm dressing on one ear |

Not searched one by one: the four F2 set, the testcross set, the flower in the figures, the blood type family and single short items (generic forms).

## Fact sources

- Yellow mice: Wikipedia "Lethal allele" (Cuénot 1905, Castle and Little 1910); PMC43409 (deletion, obesity, tumors, death before
  implantation); Heaney 2009, title only, for *Eif2s2* as the cause of lethality (older texts name *Raly*).
- Achondroplasia: genome.gov. Huntington repeats and onset, PKU, hearing loss (more than 155 genes; *GJB2*): MedlinePlus Genetics.
- Dwarf rabbits: PMC5289862. Cat *TYR* alleles and mink: UC Davis VGL; PMC1464423. *PAX6*: GeneReviews NBK1360. Long QT: GeneReviews NBK1129.
- Sickle cell trait, share of HbS and health: PMC3784812. Sweet pea 9:7: Punnett, *Mendelism* (Project Gutenberg).
- XP: eight groups PMC4780618; cell fusion PMC432240. Albinism couple: Trevor-Roper 1952, title in the reference list of PMC1706512.

## Not confirmed in a source

- Sickling of *AS* cells at very low oxygen as "in between" (standard teaching, no source opened).
- Details of the 1952 albinism family beyond the title; Cuénot's own count of tested mice (not stated in the notes).
- That people homozygous for the Huntington allele also develop the disease, that Siamese kittens are born pale, and the *Neurospora* vitamin
  requirement (standard teaching, no source opened).

## Open points

- The long QT pedigree has no `mode`: the check fits `AD` with complete penetrance and would reject a skipped generation.
- The rabbit genes are "treated as" assorting independently; their chromosomes were not checked.
