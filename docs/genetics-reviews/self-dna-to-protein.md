# Chapter 9, DNA to protein: author's self review (2026-12-15)

## Counts

| Topic | Items | Problems | In sets | Notes words | Figures |
|---|---|---|---|---|---|
| dna-structure | 21 | 17 | 15 | 1,041 | 2 |
| dna-replication-genetics | 20 | 17 | 13 | 981 | 2, and 1 in a set |
| transcription-genetics | 20 | 15 | 12 | 924 | 2 |
| rna-processing | 20 | 14 | 12 | 952 | 2 |
| genetic-code | 21 | 18 | 16 | 1,104 | 2, and the codon table |
| translation-genetics | 21 | 17 | 15 | 955 | 2 |

123 items. Three written problems, 10 points each: `frq-genetic-code-find-the-gene`, `frq-rna-processing-zebrafish`,
`frq-dna-replication-genetics-plasmid`.

## Map

- `translation` moved from 9.6 to 9.3 (the promoter and terminator need it: copied, not translated). `polypeptide` moved
  from 9.6 to 9.5. New concept `untranslated-region` in 9.4. `ribosome`, `tRNA`, `anticodon` stay in 9.6, so 9.5 says "cell
  extract" and never names them.

## Checked by script

- A Python script that shares no code with `GenCalc` or the generator: all 64 cells of each codon table against a
  list typed by amino acid, and their row and column; every drawn double strand pairs base by base; 200 or so "codon =
  amino acid" statements; all 34 numeric and setup keys against values worked out by hand.
- Each gene sequence was searched on both strands in all six frames. Each has one ATG followed by an open frame, the intended one.
- Wobble sets (GUC, GAA, UUA, CUA, UCA, UGC, and the three for Arg) come from the rule table in code.
- Notes, lessons and written problems at 390 and 1280 px: no page scrolls sideways. Codon tables scroll in their wrapper.

## Originality log

Searched on the web by task and data. Results were mostly titles; only the pages named here were opened.

| Content | Result |
|---|---|
| Base composition set (first plan: name four viruses as single or double stranded) | Widely published. Replaced by one virus, particle DNA against its double form in cells. No match found for that. |
| Repeating RNAs, genetic-code-s3 (first draft: AG and AAG, then AGAC) | **Too close** to Klug ch. 13, which uses AG and AAG. Rewritten with GU, AACG, CAA, GAA and GAU; the solution now uses amino acid order. No match found. |
| Random RNA, U to A 4:1 | A standard form. The questions (which codons add to 31, what stays open) are ours. |
| Gene map, transcription-s2 | Sanders ch. 8 asks for the coding strand of three genes. Ours has coordinates and two deletions; one item (b2) asks about strands. |
| Heavy to light nitrogen; Crick's + and − changes | Famous experiments, named with their dates. Numbers and strains are invented. |
| Stop and suppressor grid, splice lengths, tissue exons, start codon variants, zebrafish problem, replication mutants | No match in titles. |
| Chromatin digest, promoter strength table, extract and violet colonies, plasmid problem | No match in titles. The violet colony set follows the logic of Avery's experiment (a Pearson page asks about that experiment itself) with a new trait, counts and an added control. |

## Sources for facts

- Nucleosome 1.65 turns, repeat about 200 bp, 2 m of DNA: NCBI Bookshelf NBK9863 (it gives 146 bp; we use 147).
- *ade6* at fission yeast centromeres, red and white: PMC4484966.
- Meselson and Stahl 1958: mun.ca summary page.
- Dystrophin, 79 exons, 2,300 kb, 2.4 kb a minute, 16 hours: PubMed 7719347.
- Bacterial promoter and terminator: NBK9850 (the sequences themselves were not in the text read).
- β-globin intron 1 change, new AG, about 80% of transcripts: globin.bx.psu.edu, IVS-I-110.
- Crick's wobble rules: Wikipedia, "Wobble base pair". Cys to Ala on a tRNA: Macmillan IGA 11e, ch. 9.
- *Candida* CUG as Ser: Mühlhausen 2021, PMC8645108. UAG ends 7.4% of *E. coli* genes: PMC8954436.

- From Wikipedia only (second source wanted): α-amanitin and RNA polymerases; telomerase in gametes and about 90% of tumors;
  AAUAAA and a tail of about 250 A (we say about 200); UGA as Trp in vertebrate mitochondria; dystrophin mRNA of 14 kb. That page
  gives the gene as 2.24 Mb; we use the 2,300 kb of the 1995 paper, whose rate we also use.

## Not confirmed against a source opened here

Written from general knowledge, for the reviewer to check: fork speeds and the 40 minute *E. coli* round (the NCBI page would not
load); the timing of the yeast *EST1* defect (title seen, abstract did not load); over 90% of human multi-exon genes spliced in
more than one way (Wang 2008, title seen only); cap added at 20 to 30 nucleotides.

## Open points

- The items were solved by their author on the day they were written, not a day later. The independent review should solve them cold.
- Written problem pages at 390 px: the sequence box scrolls by about 20 px inside its own wrapper.
