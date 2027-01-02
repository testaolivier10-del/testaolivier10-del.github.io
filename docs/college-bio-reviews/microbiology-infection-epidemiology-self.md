# Microbiology, Chapter 11 (infection and epidemiology): author's self report

Six topics written, in course order, each with glossary, notes, lesson, questions and two original figures.

| Topic | Items | Apply/analyze | Problems | In sets | Notes words | Figures |
|---|---|---|---|---|---|---|
| stages-of-infection | 18 | 94% | 72% | 72% | 912 | 2 |
| virulence-factors | 20 | 95% | 80% | 75% | 967 | 2 |
| toxins | 18 | 94% | 72% | 67% | 978 | 2 |
| transmission | 21 | 95% | 76% | 71% | 840 | 2 |
| epidemiology-measures | 21 | 95% | 71% | 67% | 886 | 2 |
| kochs-postulates | 18 | 94% | 72% | 72% | 890 | 2 |

Written problem: `microbiology/data/frq/frq-outbreak-at-a-conference.json` (10 points, five parts, two with a
recomputed check). 46 concepts added to the map; `check-microbiology-map.mjs` reports no use before teaching for my
files, and `check-microbiology-content.mjs --topic <id>` is ok for all six.

## Sources for facts about real things
- Measles: incubation 11-12 days to first symptoms, rash about 14 days (range 7-21), infectious 4 days before to 4
  after the rash, airborne particles infectious in a room up to 2 hours. CDC Pink Book, chapter 13 (checked 2026-12-27).
- Measles R0 "12 to 18" is the teaching value; a systematic review (Guerra et al. 2017) found a much wider range
  across settings. Both facts are stated in the notes. Seasonal influenza median R about 1.3: Biggerstaff et al.,
  BMC Infect Dis 2014 (median 1.28, IQR 1.19-1.37).
- Infectious dose: *Shigella* causes disease from tens to hundreds of swallowed cells, far below most gut bacteria.
  Stated qualitatively only; published ID50 values differ by route, host and strain (FAO/WHO risk assessment tables).
- Koch's postulates as the modern four-point form; Marshall's 1984 self-experiment with *H. pylori* and the 2005
  Nobel Prize (Nobel Prize and MJA 2005 accounts); Falkow's molecular postulates, 1988.
- Mary Mallon named as a historical asymptomatic carrier, with no case or death counts (published figures vary).
- Toxin mechanisms (tetanus, botulinum, cholera, diphtheria; lipid A as endotoxin; toxoids in the childhood
  vaccines) are at general textbook level. Nothing about obtaining, growing, enhancing or spreading any agent;
  virulence and toxins are taught as how disease happens and how it is prevented.

All data sets, patients, outbreaks, mutants and numbers are invented and marked so. The settings were chosen away
from the standard textbook ones (no church-picnic potato salad, no classic food-poisoning table); the office rice
salad, the market-stall case-control study and the fish-farm postulates table are my own.

## Open points
- Textbooks differ on "infection": some use it for any established microbe, some only for one causing disease. The
  notes say so in one line and use "infection with disease" where it matters.
- ID50 numbers in the questions are invented rather than taken from published trials, since published values vary
  widely with route and host.
