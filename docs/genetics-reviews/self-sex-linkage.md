# Chapter 5 self-review (author, 2026-12-15)

Chapter `sex-linkage`. This is the author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked problems | Figures |
|---|---|---|---|---|---|---|---|
| sex-determination | 20 | 13 | 11 | 2 of 12 | about 1,300 | 2 | 2 |
| x-linked-crosses | 20 | 15 | 12 | 1 of 10 | about 1,010 | 2 | 2 |
| x-linked-pedigrees | 20 | 15 | 12 | 2 of 11 | about 1,080 | 2 | 2 |
| dosage-compensation | 20 | 13 | 11 | 1 of 11 | about 1,090 | 2 | 2 |
| sex-limited-influenced | 20 | 13 | 12 | 1 of 11 | about 1,010 | 2 | 1 |
| maternal-effect-mitochondrial | 20 | 14 | 12 | 4 of 13 | about 950 | 2 | 2 |
| genomic-imprinting | 20 | 14 | 13 | 2 of 14 | about 1,090 | 2 | 2 |

140 items. Written problems, 10 points each: `frq-x-linked-crosses-butterfly`, `frq-x-linked-pedigrees-antibodies`,
`frq-genomic-imprinting-chromosome-15`.

## Checked

- All 47 numeric, setup and written-problem keys recomputed from the stem by a scratch script that lists gamete pairs and
  shares no code with `GenCalc`: no difference.
- `check-genetics-content.mjs --topic` and `check-genetics-map.mjs` clean.
- Figures looked at 330 px wide. Notes opened at 390 and 1280 px, no script errors and no sideways page scroll.
- Not done: no second reading after a day's gap; question screens not opened in the browser; `frq-x-linked-pedigrees-antibodies`
  not seen on a page (it needs Chapter 3, which was not in this preview); dark mode not looked at.

## Map

Added `mitochondrial-bottleneck` (maternal-effect-mitochondrial), because plain "bottleneck" belongs to founder-effect (12.3).

## Originality log (web searches, 2026-12-15)

| Ours | Searched | Closest found | Difference |
|---|---|---|---|
| Two fish, sex reversed, 212:0 and 151:49 | sex reversal ZW practice problem | Forum homework: salamander, 2 female : 1 male, WW dies | Two species compared, WW lives, share of WW among daughters, next generation. The notes mention the 2:1 case in one step |
| Beetle reciprocal crosses | beetle striped plain X-linked | Pearson fish fin spot (reciprocal, backcross type) | Full F1 and F2, asks 1/2 against 2/3 and what would break the model |
| Raspberry and dumpy flies | raspberry dumpy F2 | Many fly problems, none with this pair | Structure (one X gene, one autosomal) is generic |
| Cockatiel pairs | lutino cross practice | Breeder articles only | Invented counts |
| Hunter, low phosphate and skin pedigrees | each with its numbers | None | |
| Single cells of two women | enzyme variants in cell clones | McGraw-Hill G6PD clone exercise; first draft was close to it | Rewritten: two genes read in one cell show which alleles share an X |
| Lizard, three traits | throat patch, crest | Pierce 5.3 is the textbook section; no such problem | |
| Rooster and egg color | rooster daughters egg color | Iowa State "sex-limited problem": barring in chickens, no counts | Other trait and task |
| Beetle maternal effect and growth | moth, beetle, F3 broods | None | |
| Flies whose eggs die (`gg`) | grandchildless | Klug: explain why only females are affected | Ours predicts a cross |
| Male-sterile crop | CMS rf cross | Sanders 17.22: two CMS types, two restorers | Ours is one restorer, one fraction |
| Four lines J to M; mouse strains N and S | imprinting cross tables | Research papers only | |
| Neck tumor family; chromosome 15 family | imprinting pedigrees | Case reports, tutorial documents on Scribd not readable | |
| Butterfly; agammaglobulinemia written problems | each | None | |

## Fact sources

- MedlinePlus Genetics: 46,XX testicular DSD (80% with SRY), Swyer syndrome, androgen insensitivity, MPS II, X-linked
  hypophosphatemia, Rett syndrome, hemophilia, agammaglobulinemia, color vision deficiency, male-limited precocious puberty,
  Angelman, Prader-Willi, hereditary paraganglioma (SDHD).
- Fly sex signal: PMC2222971. Chicken DMRT1: PMC7958228. Pseudoautosomal regions: PMC8084340. Turtle: phys.org 2023-06.
- Morgan's counts: Wikiwand "White (mutation)"; the 1910 paper itself could not be opened.
- Escape from X inactivation: PMC5685192. Founder cells and skewing: PMC6460563. B cells of carriers: PMC1918059. Compensation in
  flies, worms, birds: PMC3974007. Orange cat gene: Stanford Medicine, 2025-05. EDA carriers (why skewing is stated carefully): PMC7901220.
- HFE figures: Allen 2008 abstract (Monash). BRCA2: NCI fact sheet. Blue eggs: PMC3554524.
- Snail: PMC7716593. LHON: PMC8595929. Mitochondrial DNA: PMC12848764. Restorer genes: PMC5765357.
- Imprinting: PMC3193417; Igf2: PubMed 1997210.
- From general knowledge, not opened in a source: Correns 1909; marsupials silence the father's X; XXY in most male tortoiseshell
  cats; 16,600 letters and 37 genes; more than 1,000 nuclear-coded mitochondrial proteins; raspberry, dumpy and brown as recessive
  fly alleles and their chromosomes; chromosome numbers of LHCGR, HFE and BRCA2.

## Open points

- Three pedigrees have no `mode`, because the engine has none for male-limited or imprinted inheritance
  (`sex-limited-influenced-s2`, `genomic-imprinting-s2`, `frq-genomic-imprinting-chromosome-15`). They were checked by hand.
- The independent reviewer should read the wording on differences in sex development (5.1).
