# Cell and Molecular Biology, Chapter 7 (Controlling gene expression): author's report

Five topics, written in course order, all built around reading experiments (what was changed, what was
measured, what the controls show).

| Topic | Items | Problems | In sets | Apply/analyze | Notes words | Figures |
|---|---|---|---|---|---|---|
| bacterial-operons | 18 | 12 | 10 | 89% | 914 | 1 |
| transcription-factors | 17 | 12 | 11 | 94% | 811 | 2 |
| promoter-analysis | 18 | 13 | 11 | 94% | 797 | 2 |
| noncoding-rna | 17 | 11 | 10 | 94% | 876 | 2 |
| epigenetic-memory | 17 | 13 | 11 | 94% | 903 | 2 |

Concepts: 8 + 6 + 5 + 6 + 6 = 31, all defined in the glossary and registered in
`docs/cellbiology-dependency-map.json`. Each topic has a lesson (2 prerequisite questions pointing at earlier
topics), notes with 2 worked problems, a figure placed with `<figure data-fig>`, a comparison table and
"Slips to watch for". Every figure was rendered and looked at; several were redrawn for overlapping labels.
`node scripts/check-cellbiology-content.mjs --topic <id>` is ok for all five, and
`node scripts/check-cellbiology-map.mjs` reports nothing used before it is taught.

Written problem: `cellbiology/data/frq/frq-promoter-analysis-drought-switch.json` (9 points, a deletion
series plus a gel shift in a drought-responsive plant promoter, with a numeric check on part a).

## Sources for facts about real things

- *lac* operon: three genes, repressor protein released by allolactose, CAP plus cyclic AMP needed, glucose
  also lowers uptake of lactose (standard textbook account; stated cautiously, with the inducer exclusion
  effect named only as an addition).
- *trp* operon: tryptophan acts as a corepressor (standard). Attenuation is not mentioned (not needed here).
- IPTG is not metabolized, so it gives a steady signal (standard lab fact).
- Human transcription factor count given as "roughly 1,600" (commonly cited figure from curated TF catalogs).
- Lactase persistence: a change about 14 kb upstream of *LCT*, in an intron of *MCM6*, in people of European
  ancestry. Written as "about 14,000 bp away", without naming *MCM6*.
- A limb enhancer about 1 Mb from its gene (the ZRS/*Shh* case), described without names.
- DNA methylation: CpG, DNMT1 as the maintenance enzyme, most human promoters have a CpG island and are
  unmethylated, CpG depleted to about a fifth of the expected number; azacitidine and decitabine used in
  some blood cancers. Numbers in the setup item (21% C, 21% G, 3.1 Gb, 28 million CpG sites) are rounded
  published values and give the familiar ~20%.
- X inactivation: random in the embryo proper in mice and humans, Xist coats the chosen X, a few genes
  escape. Imprinting: about 100 human genes, marks reset in the germ line.
- Patisiran, the first approved siRNA medicine, 2018, transthyretin.
- RNA interference first shown in *C. elegans* with injected double-stranded RNA (1998); the hook says only
  what that experiment showed.

All data sets, mutants, cell lines and numbers in questions are invented (marked `"invented": true`) except
where a stimulus names a source. No item was modeled on a textbook or exam question; the settings (a plant
sugar operon, a drought promoter, a fish cold gene, red/green X reporters in mice) were chosen to avoid the
usual *lac*/*trp* and calico-cat problem shapes, which appear only as taught examples in the notes.

## Open points

- "More than half of human protein-coding genes are thought to be targets of microRNAs" is a widely repeated
  estimate from conserved-site analyses; it is stated as a belief, not a measurement.
- The share of the human genome made of repeated sequence is given as "more than half" in Chapter 8; sources
  differ (about 50% by older counts, higher with newer repeat annotation).
- Textbooks differ on whether microRNAs act first on translation or first on mRNA decay. The topic shows a
  time course where translation drops first and says that mRNA loss explains most of the effect in the end.
