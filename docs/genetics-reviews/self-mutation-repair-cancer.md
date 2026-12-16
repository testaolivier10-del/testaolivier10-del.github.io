# Chapter 10, Mutation, repair and cancer: author's self review (2026-12-15)

The author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked | Figures |
|---|---|---|---|---|---|---|---|
| point-mutations | 20 | 16 | 14 | 2 of 11 | 1,215 | 2 | 2 |
| loss-gain-function | 20 | 14 | 12 | 3 of 10 | 1,100 | 2 | 2 |
| mutagens-repair | 21 | 15 | 13 | 0 of 13 | 963 | 2 | 2 |
| transposable-elements | 21 | 15 | 13 | 2 of 12 | 1,030 | 2 | 2, and 1 in a set |
| cancer-genetics | 20 | 16 | 15 | 1 of 10 | 1,070 | 2 | 2 |

102 items. 9 "select all" items, 3 of them with one right option. Written problems, 10 points each:
`frq-point-mutations-yeast-mutants`, `frq-transposable-elements-lupine`, `frq-cancer-genetics-markers-family`. No map edits.

## Checked by script (shares no code with `GenCalc`; codon table typed by amino acid)

- The double-stranded set pairs base by base; every allele of it was translated, including the new stop after a lost stop codon.
- The "protein back to DNA" set and worked problem: all codings of the normal protein and all single added or lost bases were
  tried. Only one kind of change fits each.
- Frameshift and second change set; duplications and inverted repeats of all four insertion sites; the two footprints.
- Each "codon means amino acid" statement; all 32 numeric and setup keys against hand values.
- Content and map checks clean. Notes at 390 and 1280 px, lessons and written problems at 390 px: no sideways page scroll.

## Fact sources (opened)

- Codon 39, 95.7% of Sardinian β-thalassemia chromosomes: OSTI 6969247. Two thirds of SNPs are transitions: Wikipedia, "Transition".
- *PCSK9* (28% lower LDL, 88% fewer coronary events): PMC2789774. Achondroplasia (c.1138 G to A 98%, G to C 1%, over 80% new):
  NBK559263. Collagen, null against Gly changes: PMC3170785.
- Lesions a day: PMC7846274 Table 1 (powers of ten), PMC6974700. 1.2 × 10⁻⁸ per bp: PubMed 22914163 (70 a child is our product).
  Fidelity steps: PMC3391330. EMS over 99% G/C to A/T: PMC1462604. UV pattern: PMC5241425. Ames test: FDA Redbook IV.C.1.a.
- Xeroderma pigmentosum (median age 9 and 67; 7 NER genes and polymerase eta): PMC3279615. Lynch, 1 in 279: MedlinePlus.
  Damaged G and *MUTYH*: PMC7407923.
- Wrinkled pea, 0.8 kb, like *Ac/Ds*: PMC3176118. *Ac/Ds*: PMC3260210. Human elements: PMC2884099. Hemophilia A, 2 of 240:
  doi 10.1038/332164a0. Ty and its intron: Griffiths 11e figure 15-14 page. RAG from a transposon: PMC5459667.
- Lifetime cancer risk 38.9% (2018 to 2021 data): NCI. *BRCA* risks to age 80: NCI on Kuchenbaecker 2017 (6,036 and 3,820 women).
  General 13% and 1.1%: NCI fact sheet, reviewed July 2024. *APC*, 90% by 50: MedlinePlus. *RB1*, 14%: NBK1452.
  Knudson 1971, 48 cases, mean 3: PMC389051 (abstract). Drivers, 20% rule: PMC3749880. *BCR-ABL1*: MedlinePlus; imatinib: NCI.
  PARP inhibitors: ICR.

## From general knowledge, not looked up

Acridines and frameshifts; X-rays and rearrangements; about 30 nucleotides cut out in excision repair; methyl marks and strand
choice in *E. coli*; end joining at any time; decay of mRNA with an early stop; McClintock's dates; *PCSK9* drugs since 2015.

## Originality log

Searched by task and data; results were mostly titles. Opened: one Ames problem, one set on transposition, one *BRCA1* table
problem, a Berkeley sheet on allele tests (summaries only).

| Content | Result |
|---|---|
| Ames tables | Sanders ch. 11 has 2 strains and 1 compound. Ours has 3 dyes, 2 doses, a toxic dose. Strain type against extract is a standard form. |
| LOH table, family markers | No match in titles. Region mapping by overlap is a standard method. |
| Alleles over a deletion | Berkeley sheet uses *white* in flies. Ours is a larkspur enzyme with a dominant negative. |
| Strains crossed to wild type | No match. The 1/4 logic is a standard form. |
| 12 : 3 : 1 with a helper gene; two *Ac* in a testcross | No match in titles. |
| Insertion sites, footprints | Hardison's exercises use other data and tasks. |
| Oncogene or suppressor from a table | Klug ch. 24 lists real *BRCA1* changes. Ours compares three invented genes. |
| Carrier odds after a healthy age | No match in titles. The reasoning is generic. |
| mRNA and protein lengths; classify from sequence; C to U over 3 rounds | Standard forms with our own data; no match in titles. |
| EMS cannot undo a stop codon | Tables of mutagens and reversion are common in textbooks. Ours uses one sequence and a suppressor. |
| Skin cell lines; poisson second hits; collagen fraction | Searched by topic only. |

## Open points

- Solved by the author on the day of writing, not a day later. Dark mode not looked at.
- Codon tables and the family marker table scroll sideways in their own box at 390 px.
- See `docs/genetics-needs-author.md`, entries `ch10-*`.
