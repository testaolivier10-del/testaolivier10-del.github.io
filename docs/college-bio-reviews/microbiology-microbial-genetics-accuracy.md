# Microbiology, Chapter 9 (microbial-genetics): accuracy review, 2026-12-27

Read before the author's report: 6 topics, 106 questions, notes, lessons, glossary, 9 figures, 2 written problems. All questions were
answered from a keyless print first. **Wrong keys: none.** All numeric and setup keys were recomputed in plain Python with no course code
(58 for chapters 9 and 10 together, 0 differences, no listed mistake falls inside a key's tolerance), and the numbers of the written problems.

## Changes
- `bacterial-mutation-15`: the premise gave the rate "per genome in each division". Taken as the published per-lineage rate, 1 × 10^6 is as
  defensible as the key, 5 × 10^5, and that value was listed as a mistake. The premise is now one new mutation for every 1,000 divisions.
- `bacterial-mutation` notes: "nearly any single-base change" in 1 mL was too strong at 2 × 10^-10 per base pair. Now 10 mL, more than
  10 billion cells, and "nearly every base".
- `bacterial-gene-expression-7`: a dominant repressor mutant would also fit, so the question asks where the damage is most likely to be.
- `microbial-genomics` notes: the first genome took "about a year"; the source found says less than two years from proposal to paper.
- `microbial-genomics` notes, tree caption: persons 3 and 5 carry "more distant" strains, not "unrelated" (51 SNPs is about 13 years).
- `microbial-genomics-6`: the explanation said "the same week", which the data do not give. Now "the same city".

## Checked (source opened)
- 2.2 × 10^-10 per base pair and 1.0 × 10^-3 per genome per generation: Lee 2012, PMC3478608.
- 61 genomes, 993 core and 15,741 total families: PMC2974192. It calls a typical genome "around 5,000 genes"; our 4,800 is inside its range.
- Lac operon (inducer exclusion, CAP, leak, lacA), fluctuation test 1943 with T1, replica plating 1952, first genome 1995: Wikipedia.
- Hfr transfer about 100 minutes for 4.6 Mb, inverted repeats, target repeats: LibreTexts 13.4. Insertion sequences 700 to 2,500 bp: Wikipedia.
- First genome, proposed fall 1993 and published 1995: JCVI blog.
- Over 10^10 cells/mL in the light organ, LuxI/LuxR feedback: PMC3759917. 95% expelled at dawn: PMC8922018.
- AHL sensed inside, peptides at the membrane, AI-2, algal look-alikes, enzymes that destroy AHL: PMC2776824.
- Quorum quenching: a March 2026 review (Infection and Drug Resistance) says no inhibitor of the *S. aureus* system has reached clinical use.

## Could not be confirmed (from memory)
F plasmid about 100 kb with one or two copies; Griffith 1928, Avery 1944, McClintock 1940s; *S. pneumoniae* competence peptide; heat-shock
sigma factor; 9 bp and 5 bp target repeats; that no quorum drug of any other kind is in routine use.

## Originality
Searched: DNase and filter table, lac mutants, Ames table, quorum mutants, SNP matrix. Opened an MIT Ames problem, a CCSF quorum lab and
a Macmillan Hfr set: different structure, numbers and tasks. Not searched: plasmid loss and cost, transposon footprints, Hfr entry table.

## Left as is
`quorum-sensing-4` gives a harmless rate warning in the content check: the stem fixes the "per", the unit is nM.
