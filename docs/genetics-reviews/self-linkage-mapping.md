# Chapter 6 self-review (author, 2026-12-15)

Chapter `linkage-mapping`. The author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked | Figures |
|---|---|---|---|---|---|---|---|
| linkage-recombination | 20 | 12 | 8 | 3 of 10 | 1,072 | 2 | 2 |
| two-point-mapping | 20 | 15 | 9 | 0 of 9 | 932 | 3 | 2 |
| three-point-crosses | 20 | 14 | 9 | 0 of 10 | 1,143 | 3 | 2 |
| interference | 19 | 13 | 8 | 1 of 7 | about 920 | 3 | 2 |
| linkage-tests-lod | 19 | 13 | 8 | 1 of 9 | 989 | 2 | 2 |

Written problems: `frq-three-point-crosses-okra` (10), `frq-linkage-tests-lod-cataract` (10), `frq-two-point-mapping-jute` (9).

## Checked

- All numeric and setup keys of Chapters 6 and 7 (67) recomputed with a scratch script that lists gametes from the two
  homologs, finds the middle gene by trying all three orders, and shares no code with `GenCalc`: no difference. The LOD
  tables, the six-class and eight-class worked problems and the okra and cataract numbers were recomputed the same way.
- Content and map checks clean; `genetics-*.test.mjs` pass. Figures looked at one by one as drawn at 660 px; notes at 390 and
  1280 px for overflow and script errors, and read at 390 px. Lessons opened for errors only. Dark mode not looked at.

## Fact sources

- No crossing over in male *Drosophila*: PMC4949207. Cinnabar 2-57: FlyBase FBgn0000337. Curved 2-75.5: cgslab.com
  (Lindsley and Grell). So 18% recombinants in the invented counts fits.
- Sturtevant, 1911 to 1913: Embryo Project Encyclopedia (ASU).
- Human maps of 44 and 27 morgans: PMC1377399 (Broman and others, 1998; abstract read through a page summary).
- *C. elegans* has one crossover for each pair, mechanism of interference unknown: Frontiers Cell Dev Biol 2021, 681123.
- LOD of 3, prior odds of about 1 to 50, about 20 to 1, about 1 in 20 spurious: PMC1287176.
- Huntington disease marker 1983, gene 1993: genome.gov 25520322.

## Originality

Searched by organism, traits and task: poppies, fruit flies (*cn*, *c*), lentils, chili and sesame, snapdragon pairs, beetle
maps, buckwheat, cosmos, mung bean and cucumber, safflower and okra, four regions with interference, LOD families, oilseed
chi-square. Most hits were judged by title; opened: a Klug ebony and claret problem and the MIT 7.03 (2004) LOD problem.

- Not used because a textbook has it: *scarlet*, *ebony* and *spineless*.
- The MIT problem also has eight children, one recombinant and theta 0.1. Ours differs in pedigree, families added and
  questions; the calculation itself is a standard form. The cataract problem is the one to look at if a reviewer is stricter.
- Pierce, Chapter 5, could not be opened, so it was not compared.

## Open points

- The three-point tables are standard in form (eight classes, find the order). Organisms, traits and counts are ours.
