# Tools v2: Genetics Chromosome Lab (brief and build notes)

Status file for `genetics/tools/chromosome-lab.html` (Premium; topic aneuploidy-nondisjunction, used from Chapters 1
and 7). Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-cross-builder-brief.md`. Built 2026-12-15;
independent review PASS the same day (`docs/genetics-reviews/chromosome-lab.md`).

## The ideas, one a tab
1. **Meiosis:** where each chromatid goes decides the gametes.
2. **Rearrangements (Chapter 7):** a healthy carrier can make unbalanced gametes.

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| dmccreary, Nondisjunction (page text read) | Next and Previous step three columns: normal, meiosis I error, meiosis II error | Both errors, with n + 1 and n − 1 named on the gametes | The student makes the mistake by tapping what sticks, for any pair, and the letters tell the two apart |
| UCSF, pipe cleaner lesson (page text read) | Given odd gametes, students work back to the step that failed | "Make the mistake" and "Find where it went wrong" | Unlimited problems, the meiosis plays as the answer |
| Biomanbio nondisjunction (title only), AP® Biology's own tool (code read) | Step through stages | Nothing beyond the list of outcomes | One picture from cell to gametes, no time bar |

No tool found in a short search pairs an inversion loop or a translocation cross and lets the student put the crossover in.
The AP® Biology tool has not been rebuilt to v2 and its level is different, so only its list of outcomes was reused.

## The design
- **Meiosis:** one cell, two cells, four gametes, all on one picture. "Run meiosis" moves every chromosome (4 s). Tap
  a pair in the first cell and it sticks in meiosis I; tap one chromosome in the second row and its sisters stick in
  meiosis II. A red band marks what stuck and travels with it. Tap again to free it. Any mix of mistakes works.
- **"Run again"** also turns pairs at random, because which way a pair faces is chance.
- **Signs** under the gametes are counted from what is in them: n, n + 1, n − 1, and "n + 1 − 1" for one extra and
  one missing.
- **Rearrangements:** pick a carrier (paracentric, pericentric, translocation). Its chromosomes lie apart, whole, with
  the turned or traded piece shown. "Pair them up" folds them into the loop or the cross. Then tap an × to put a
  crossover there, or pick alternate, adjacent-1 or adjacent-2. The four chromatids leave the picture as gametes, each
  with its sign: balanced, "A twice, no D", "two centromeres: breaks", "no centromere: lost".
- **The letters and orders are the notes' own** (○ A B C D E with B C D turned; A B ○ C D with B ○ C turned; N1, N2, T1,
  T2), and so are the colors. Orange is also striped, and the inverted homolog has small letters.
- **A beginner** sees "Rearrangements (Chapter 7)" on the tab and "(Chapter 1)" on the one problem type made for them.

## Test yourself (same pictures, seeded, no limit)
Read the line-up (Chapter 1); Make the mistake; Find where it went wrong; Follow the strand; Fate of the recombinants;
Read a translocation gamete. "Mixed" by default. Every wrong option has its own reason, two hints, "Show the answer"
after one try, a worked solution, and the hidden gametes play out. `?seed=12345&type=strand` opens one problem;
`#rearrangements` and `#translocation` open that tab. On a phone the answers sit right under the picture;
once answered, the verdict takes their place.
- "Find where it went wrong" has a fifth option, "These alleles cannot tell". About one problem in five needs it.
- "Make the mistake": which pole a stuck pair goes to is chance, so either pole is accepted.

## Left out, on purpose
- Deletions and duplications as carriers: they are in the notes. Here they appear only as what an unbalanced gamete holds.
- Crossing over in tab 1 (as in the notes' figure); said behind "?", with why the marker must be near the centromere.
- Crossovers in the translocation cross. Near a tip they change no balance; between a centromere and the break they can.
  Said behind "?". The notes do not teach it.
- Robertsonian translocations, 3 to 1 segregation, trisomic plants: in the notes only.
- A button to flip one pair: "Run again" does it by chance.

## Checks run (2026-12-15)
- Model: all 16,384 settings of mistakes, facing and poles against chromatids moved one by one; every inversion of 3 to 7
  regions with every centromere place and crossover against a cut and rejoin graph; both examples of the notes letter
  for letter; every family with markers 1 to 5. 300 seeded problems of each of the 6 types, one right answer each.
- Playwright, all flows to the end (every type, every wrong option, hints, answers, Explore links, leaving mid
  animation): 360, 390, 768, 1024, 1440 light; by eye also 390, 768, 1440 dark. No console errors, no sideways scroll,
  buttons at least 43 px. Keys and spoken text, reduced motion.
- Frames with the CPU slowed 4 times on a busy machine: 50 to 100 ms median (Cross Builder in the same minute: 83).

## Open
- No real phone, no screen reader program, no students. In the meiosis tab the top cell's sides are empty at 1440.

## Files
`genetics/assets/tools/chromosome-lab.js`, `.css`, `math/chromosome-lab.js` (`GenMath.chromosomeLab`),
`genetics/data/tools/chromosome-lab.json`, `scripts/lib/genetics-tool-checks/chromosome-lab.mjs`,
`scripts/test/genetics-tool-chromosome-lab.test.mjs`, `assets/covers/tools/genetics/chromosome-lab.svg`.
