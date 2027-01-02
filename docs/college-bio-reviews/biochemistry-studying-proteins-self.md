# Biochemistry Chapter 4, Studying proteins: author's own check (2026-12-27)

5 topics, 90 questions (18 each), 10 figures, 38 concepts, 2 written problems (9 and 8 points). All pass the content and map checks.
Every calculated key was recomputed in plain Python without the course calculator. Each figure was looked at as a PNG.

| Topic | Items | In sets | Figures |
|---|---|---|---|
| protein-chromatography | 18 | 12 | size, ion |
| protein-electrophoresis | 18 | 11 | gel, two |
| purification-tables | 18 | 13 | lanes, assay |
| protein-sequencing | 18 | 12 | overlap, ladder |
| protein-structure-methods | 18 | 12 | routes, resolution (density computed from a cut-off Fourier sum) |

Written problems: `frq-purification-tables-tulip-esterase`, `frq-protein-sequencing-heavier-peptide`.

## Sources
- Protein Data Bank count (265,176 entries, 23 December 2026) and the share of new protein structures from cryo-EM in 2026 (44.4%):
  datahub.io/core/protein-structures, read 2026-12-27. Both change; the notes give the date.
- AlphaFold database "more than 200 million": same page.
- Residue masses, protease sites, resolution guide, NMR size limit (about 30 to 40 kDa): general knowledge, not looked up.

## Originality
All data sets are invented. Three web searches (peptide pieces, purification table, gel and column subunit problem) showed no match
in the result titles. The result pages were not opened, so this is a light check. The other sets were not searched.

## Open points
- Chymotrypsin: we use F, W, Y and say it cuts more slowly after Leu. Some books list Leu or Met as main sites.
- One SDS for every two amino acids is the usual rule; membrane proteins and proteins rich in acid side chains differ.
- `trypsin` and `chymotrypsin` were aliases of `serine-protease` (6.4). Chapter 4 teaches them first, so the author removed them there.
  If the 6.4 script is run again with its old alias list, the map check will fail on "trypsin".
- "Mass spectrometry" may be used only from 4.4 on.
