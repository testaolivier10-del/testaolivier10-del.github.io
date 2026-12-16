# Chapter 11 self-review (author, 2026-12-15)

Chapter `regulation-tools`, seven topics. The author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked | Figures |
|---|---|---|---|---|---|---|---|
| lac-operon | 20 | 11 | 9 | 3 of 10 | 1,399 | 2 | 2 |
| lac-mutants | 20 | 11 | 9 | 2 of 11 | 1,327 | 2 | 2 |
| eukaryotic-regulation | 20 | 10 | 9 | 4 of 12 | 1,217 | 2 | 2 |
| epigenetics-rna-interference | 20 | 11 | 9 | 1 of 13 | 1,356 | 2 | 2 |
| cloning-pcr-sequencing | 21 | 12 | 9 | 5 of 13 | 1,419 | 2 | 2 |
| genome-editing | 19 | 11 | 9 | 4 of 13 | 1,418 | 2 | 2 |
| forward-reverse-genetics | 20 | 10 | 9 | 3 of 11 | 1,369 | 2 | 2 |

Fourteen sets, two a topic, every one marked `invented` or carrying a source line. Written problems:
`frq-lac-mutants-two-copies` (10), `frq-genome-editing-primers-and-alleles` (10),
`frq-forward-reverse-genetics-a-silent-reporter` (9). All 47 concepts the map gives the chapter are taught and
defined in the glossaries.

## Checked with my own code

Nothing below used `GenCalc`. Scripts are in `/tmp/gen11/` and are not committed.

- `lac.mjs`: an independent model of the operon (repressor pool, then each DNA copy, then CAP). **Every expression
  table in 11.1, 11.2 and the lac written problem came out of it**, including the partial diploids, the
  superrepressor-with-`O`<sup>c</sup> case and the cyclic AMP rescue of a strain that makes no cAMP. Off, low and high
  were then mapped to 2, 150 and 1,800 units.
- `seq.mjs`: complement, reverse complement, motif search **on both strands**, restriction digests, PCR product span,
  ORF translation and Cas9 guide, PAM and cut placement. Every sequence in 11.5, 11.6 and the editing written problem
  was checked on both strands with it: the 120 bp target and its four primers (only one pair converges; the others
  fail for a named reason), the KpnI and BamHI sites inside the product, the 80 bp target and its three primers, the
  78 bp coding region, its PAM at bases 43-45, its guide at bases 23-42 and its cut between bases 38 and 39, and the
  proteins made by the 1 bp deletion, the 3 bp deletion and the 1 bp insertion.
- Restriction maps, cDNA against genomic spans, the trp multiplier table (2 x 70 x 8), the three-generation screen
  fractions and the off-target mismatch positions were all recomputed the same way.
- All fourteen figures rendered at 330 px and at 640 px and looked at one by one. Four were redrawn after the first
  look (labels overflowing boxes, an arrow crossing a caption, two headings colliding, gel size labels that did not
  say which lane they belonged to) and two methyl-group dots were moved onto the C they mark.
- Every notes page and six other pages at 390 and 1,280 px: no sideways scroll, no console errors. One fix was needed,
  a 78-base sequence written inline in the genome-editing notes, now in a scrollable block.
- Content check and map check clean for all seven topics and all three written problems.

## Originality log

The search tool returns titles and snippets only, so "no match" means that nothing close surfaced.

| Ours | Closest found | Action |
|---|---|---|
| Five cultures, four sugar conditions, cAMP rescue separating a cyclase loss from a CAP loss | Course problem sets with partial-diploid tables in three conditions (Hunter College, Quizlet set) | the genre is standard; ours adds a fourth condition, a cyclic AMP rescue and its own numbers. Kept |
| Four partial diploids scored C, I or absent for two proteins | same genre as above | genotypes, proteins scored and tasks are ours. Kept |
| trp enzyme in four strains, two conditions, 2 x 70 x 8 | no problem set found | kept |
| Deletion series of a mouse promoter region in a liver and a kidney line, with flipped and moved constructs | only real research papers on promoter deletion series | kept |
| Deacetylase drug opening the same interval in the kidney line | no match | kept |
| Methylation, mRNA and a demethylating drug in five cell lines | no match | kept |
| microRNA 3' UTR reporter with a changed seed site and a control mutation elsewhere | no match | kept |
| 120 bp target with four primers, two of which are top-strand sequences | no match | kept |
| Three STR loci, mother, child and two men, one locus excluding | real forensic papers on trio testing; no teaching set with these numbers | kept |
| 78 bp coding region, guide, cut between codons, three clones | no match | kept |
| Four candidate off-target sites differing in mismatch position | no match | kept |
| Fish fin screen counts, and the fungal sporulation pathway ordered by two double mutants | research papers on yeast sporulation; no problem set | kept |

Searched by organism, data type and task: lac partial-diploid tables; promoter deletion series with a reporter; STR
trio exclusion; double-mutant ordering in a sporulation pathway; plus fact searches on Casgevy, the <i>BCL11A</i>
enhancer and transgenerational inheritance. Not searched: the worked problems inside the notes, the specific items
and the three written problems as wholes, since each is built on a data set that was searched.

## Fact sources

- Mendel-style operon facts are standard. Named sources used in the text: Bauer et al., *Science* 342:253 (2013),
  for the <i>BCL11A</i> erythroid enhancer and its use in red cell precursors; Fire and Mello 1998 for
  double-stranded RNA silencing in a roundworm.
- Casgevy (exagamglogene autotemcel): FDA press announcement, 8 December 2023, sickle cell disease in people 12 and
  older with recurrent vaso-occlusive crises; FDA Roundup, 16 January 2024, transfusion-dependent beta thalassemia.
  Mechanism from the FDA Summary Basis for Regulatory Action: autologous CD34+ cells edited ex vivo with Cas9 and one
  guide RNA, disrupting the GATA1 binding site in the <i>BCL11A</i> erythroid enhancer, raising fetal hemoglobin.
- Transgenerational epigenetic inheritance in people, kept cautious: Bird, *Frontiers in Epigenetics and
  Epigenomics* (2024), "Transgenerational epigenetic inheritance: a critical perspective"; Breton and colleagues,
  PMC10795545 (2024), "evidence in humans is still lacking" while animal evidence is stronger.
- Dystrophin, splicing and mutation facts are from earlier chapters and were not re-sourced here.

## Open points added to `docs/genetics-needs-author.md`

`ch11-attenuation-depth`, `ch11-crispr-dates`, `ch11-seed-region`, `ch11-epigenetic-strictness`.

## Not done

- No tool was built for this chapter; none is registered for it in `data/pages.json`.
- The items were solved cold once, a few hours after writing rather than a day. The lac tables were re-derived from
  the model script rather than by hand a second time.
- Two pre-existing failures show in a full content run and are not mine: tool scripts and validators missing for
  `pedigree-solver`, `three-point-mapper`, `chromosome-lab` and `allele-frequencies`.
