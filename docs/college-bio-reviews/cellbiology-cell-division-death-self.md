# Cell and Molecular Biology, Chapter 15 (The cell cycle, division and death): author's check

Seven topics, all written, checked and committed: cell-cycle-overview, cyclins-cdks, cell-cycle-checkpoints,
mitotic-spindle, cytokinesis, meiosis-machinery, apoptosis.

## Counts

| Topic | Items | Problems | Apply/analyze | In sets | Figures | Notes words |
|---|---|---|---|---|---|---|
| cell-cycle-overview | 18 | 12 | 94% | 61% | 2 | 937 |
| cyclins-cdks | 18 | 13 | 94% | 72% | 2 | 831 |
| cell-cycle-checkpoints | 18 | 13 | 94% | 72% | 1 | 816 |
| mitotic-spindle | 18 | 13 | 94% | 67% | 2 | 775 |
| cytokinesis | 17 | 13 | 94% | 71% | 2 | 763 |
| meiosis-machinery | 17 | 13 | 94% | 71% | 1 | 745 |
| apoptosis | 17 | 13 | 94% | 76% | 2 | 751 |

`node scripts/check-cellbiology-content.mjs --topic <id>` is ok for all seven; `check-cellbiology-map.mjs` passes.
Concepts registered in the map: 42 (6 to 7 a topic). Two written problems, 10 and 8 points:
`frq-cell-cycle-unknown-compound`, `frq-extra-chromosome-which-division`.

## Facts checked against sources

- Weinert and Hartwell 1988 (rad9): irradiated rad9 cells do not delay in G2, keep dividing and die; repair is
  possible if they are held in G2 with a microtubule poison. Checked on the paper's abstract record. Survival
  numbers in the set are invented and labeled as modeled.
- Rieder et al. 1995 (JCB 130:941): destroying the last unattached kinetochore with a laser is followed by anaphase;
  cytoplasm hit as control. The 17 and 23 minute values in the set are invented and labeled as modeled.
- Uhlmann/Nasmyth 2000: TEV-cleavable cohesin separates sisters with the APC/C off. Labeled as modeled.
- Rappaport 1961 (torus-shaped sand dollar egg, furrow between two asters with no spindle between them): the only
  stimulus in the chapter with a real `source` line, written in our own words. Checked against a 2009 review that
  cites it and against work on anucleate cytoplasts.
- Carvalho et al. 2009: ring constriction time is independent of cell size because rate scales with ring size
  ("structural memory"). Numbers in the set are invented and labeled as modeled.
- Thorne and Byers 1993: X-rays during meiosis raise spore viability in spo11 diploids but not hop1. Checked on the
  abstract record. Percentages invented and labeled.
- Murray and Kirschner 1989 (cyclin B mRNA restores cycles in frog egg extracts; non-degradable cyclin arrests in
  mitosis), Masui and Markert 1971 (MPF), Hunt 1982 (cyclin), Rao and Johnson 1970 (cell fusion), Horvitz worm
  genetics (ced-3, ced-4, ced-9), Liu/Wang 1996 (cytochrome c switches on caspases): all used as history only.
- wee1 and cdc25 in fission yeast: wee1-50 divides at about half the wild-type length (about 7.5 µm against roughly
  14 to 15 µm) and the cdc25 wee1 double mutant is viable. Checked; wild-type figure varies by strain and medium,
  see Open points.
- CDK4/6 inhibitors in Rb-negative cells: effect is lost; first approval 2015. Venetoclax (Bcl-2): 2016.

## Open points

- Wild-type fission yeast length at division is quoted between about 13 and 15 µm in different papers; the set uses
  14.0 µm as invented data for one experiment, which is within that range.
- Textbooks differ on how much of the furrow signal comes from asters and how much from the central spindle; the
  notes say both contribute and that the share differs between cell types.
- Anaphase A in some cell types also loses tubulin at the pole (flux), so a bleached mark drifts slowly. The notes
  say so in one line; the data set is written so that the answer does not depend on it.
