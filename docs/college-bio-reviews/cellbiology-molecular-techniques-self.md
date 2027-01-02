# Cell and Molecular Biology, Chapter 8 (Molecular biology techniques): author's report

Seven topics, in course order. Techniques are taught as ideas and results to interpret (what was changed,
what was measured, what each control rules out), never as protocols.

| Topic | Items | Problems | In sets | Apply/analyze | Notes words | Figures |
|---|---|---|---|---|---|---|
| restriction-cloning | 17 | 12 | 11 | 94% | 865 | 2 |
| pcr-qpcr | 17 | 12 | 10 | 94% | 762 | 2 |
| gels-blots | 17 | 12 | 12 | 94% | 772 | 2 |
| dna-sequencing | 17 | 12 | 11 | 94% | 789 | 2 |
| expression-profiling | 17 | 13 | 12 | 94% | 797 | 2 |
| protein-interactions | 18 | 13 | 12 | 94% | 734 | 2 |
| crispr-knockouts | 17 | 12 | 11 | 94% | 860 | 2 |

Concepts: 7 + 6 + 6 + 7 + 7 + 6 + 8 = 47, all defined and registered in the map. Every topic has a lesson
with 2 prerequisite questions aimed at earlier topics, notes with 2 worked problems, figures placed with
`<figure data-fig>`, a comparison table and "Slips to watch for". All 14 figures were rendered and read;
several were redrawn (overlapping labels, a mislabeled Cas9 cut site, a gel-shift lane order).
`node scripts/check-cellbiology-content.mjs --topic <id>` is ok for all seven;
`node scripts/check-cellbiology-map.mjs` reports nothing used before it is taught.

Written problem: `cellbiology/data/frq/frq-crispr-knockouts-sticky-cells.json` (9 points: ΔΔCt, a loading
control, why mRNA can remain when protein is gone, two guides and a rescue, and the limits of the claim),
with a numeric check on part a.

## Sources for facts about real things

- EcoRI cuts GAATTC between G and A and leaves AATT overhangs; BamHI (G|GATCC) and BglII (A|GATCT) leave the
  same GATC overhang, and the junction GGATCT is cut by neither. Checked by hand.
- Random-sequence expectations: a 6 bp site once in 4^6 = 4,096 bp; a 20 nt guide plus GG once in 4^22.
- Blue-white screening through *lacZ* interruption; ampicillin resistance as a selectable marker (standard).
- Taq-type heat-stable polymerase; a tenfold difference in template is 3.32 cycles (log2 10). ΔΔCt method.
- SDS unfolds proteins and gives a roughly uniform negative charge; distance on a gel follows log(size).
- Southern blot named after its inventor, northern and western named by analogy (stated in the lesson only).
- Sanger: dideoxynucleotides lack the 3' OH; read length up to about 800 to 1,000 bases.
- Short reads 100 to 300 bases; the first complete, gapless human genome was published in 2022 (T2T), about
  20 years after the draft.
- CRISPR: Cas9 of *Streptococcus pyogenes*, PAM NGG, blunt cut about 3 bp from the PAM (checked against
  review literature: the HNH domain cuts 3 bp upstream, RuvC 3 to 5, usually blunt; the text says "about
  3 bp" and "usually"); Nobel Prize in Chemistry 2020 to Doudna and Charpentier; the first CRISPR therapy
  approved in the United States was Casgevy (exagamglogene autotemcel) for sickle cell disease on
  2023-12-08 (FDA press release and approval letter, checked). The notes say "December 2023" and describe
  it as editing blood-forming cells outside the body.
- Patisiran is named in Chapter 7, not here.

All tables, cell lines, patients, plasmids, clusters and numbers in items are invented and marked as such.
Settings were chosen away from the usual textbook shapes (a plant virus PCR test, a fish cold gene, a lizard
genome, pancreas clusters, a sticky-cell knockout); the classical examples (EcoRI, *lacZ*, Sanger) appear
only as taught content in the notes.

## Open points

- Cas9 cut position: sources say 3 bp upstream on the target strand and 3 to 5 on the other, so the break is
  usually but not always blunt. The course says "about 3 base pairs from the PAM" and avoids claiming a
  perfectly blunt end in the questions.
- Percent-input conventions for ChIP differ between labs (some scale the input, some do not). The topic
  states the convention it uses inside each item.
- TPM is presented as the standard length-and-depth correction; real differential-expression tools use
  median-of-ratios or TMM normalization instead. The notes say that programs use more careful corrections
  and that the idea is the same.
