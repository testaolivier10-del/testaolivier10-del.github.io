# Immunology chapter 11, b-cell-responses: author's self report (2026-12-29)

| Topic | Items | Numeric | Figures | Notes words |
|---|---|---|---|---|
| b-cell-receptor-signaling | 18 | 3 | 1 | 919 |
| t-cell-help-b-cells | 18 | 4 | 2 | 1,025 |
| t-independent-antigens | 17 | 4 | 2 | 872 |
| germinal-centers | 17 | 4 | 2 | 936 |
| somatic-hypermutation | 17 | 5 | 2 | 878 |
| class-switch-recombination | 17 | 2 | 2 | 881 |

Written problems: `frq-one-clone-five-cells` (9), `frq-sugar-with-and-without-a-partner` (9). Every figure was looked at as a PNG and
redrawn where labels collided. Each numeric key was printed from its recipe and compared with the arithmetic in its explanation.
All data sets are invented and labelled so.

## Sources opened (WebSearch, then WebFetch on the address it returned)
- Germinal center turnover (up to half of GC B cells replaced every 6 hours; cycle 4 to 6 hours; death in both zones): PMC5957278.
- Somatic hypermutation rate 10^-3 per base pair per division against about 10^-9 elsewhere; AID hotspot motif; UNG and polymerase eta
  paths to C/G and A/T mutations: PMC6423074.
- C3d as a molecular adjuvant, two and three copies of C3d 1,000- and 10,000-fold more immunogenic (Dempsey 1996): abstract via qxmd.com/r/8553069.
- Plasma cell secretion rate (roughly 10 to 1,000 molecules per second, up to 5,000 to 10,000), bone marrow niche with APRIL and CXCL12,
  Blimp-1 and XBP1: PMC6749102.
- Heavy chain constant genes: mu closest to JH, delta next, delta has no switch region: NCBI Bookshelf NBK27106.
- Polysaccharides are T-independent, infants under 2 respond poorly, no booster, conjugation makes them T-dependent: CDC MMWR RR-49(9), 2000.
- Hyper-IgM: CD40L deficiency X-linked, AID deficiency autosomal recessive with large germinal centers: PMC6090258.

## From general knowledge, for a reviewer to check
Lyn/Syk/BTK order and FcγRIIB as the B cell brake; the two-armed versus one-armed anti-IgM experiment of the 1970s; Claman and Miller/Mitchell
1960s cell transfer experiments; Flemming 1884 and the name germinal center; human IgG subclass and mouse IgG2a cytokine assignments in the
switching table; the 2019 finding that most class switching happens before the germinal center is in full swing; Eisen and Siskind 1964;
the affinity ceiling near 0.1 nM; "a dozen or more receptors" for a TI-2 signal; human B cells have little TLR4 and respond to TLR9.

## Open points
- The concept id for class switching was first `class-switch-recombination-term`; chapter 12 (memory-b-cells) had already declared a
  dependency on `class-switch-recombination`, so the id was renamed to that (commit b740e3a0). Glossary key renamed with it.
- Three earlier topics used words this chapter owns and were changed in place: `clonal-selection` (long-lived plasma cells),
  `dendritic-cells-cross-presentation` and `negative-selection-aire` (follicular dendritic cells). Chapter numbers in four earlier
  notes were off by one and were corrected (Chapter 11 to 12, 12 to 13).
- Numbers that classes may teach differently are named in one line each: hypermutation rate per base pair per division; the share of
  germinal center B cells that die; plasma cell secretion rate; mouse versus human cytokine to isotype mapping; whether class switching is
  mostly pre-germinal-center.
- Originality: the hapten-carrier design, the anti-IgM fragment experiment and the switch-region map are standard teaching settings, but the
  organisms, proteins and every number were invented here. Searches for the germinal center selection problem and the oral tolerance
  design found no published item with this structure.
