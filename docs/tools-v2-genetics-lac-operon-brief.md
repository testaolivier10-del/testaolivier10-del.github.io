# Tools v2: Genetics Lac Operon (brief and build notes)

Status file for `genetics/tools/lac-operon.html` (Chapter 11, topic lac-mutants, Premium). Standard:
`docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-cross-builder-brief.md`. Built 2026-12-15; independent
review PASS the same day (`docs/genetics-reviews/lac-operon-tool.md`).

## The one main idea
**Each copy of the DNA is on or off by what is bound to it.** A protein reaches every copy (trans); a site on the DNA
acts only on its own copy (cis).

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Pierce, Genetics Essentials 3e, section 12 (page text read; its Animation 12.1 not opened) | Combinations of *lacI* and *lacO* mutations | The list of mutants, cis and trans | Every allele of five parts on either copy |
| Oberlin B213 homework (page text read) | Tables to predict and to work back from | Both directions as problem types | Seeded, graded, and the cell plays the answer |
| AP® Biology operons tool (code read) | Two operons, graphs, a merodiploid mode | Nothing copied; it is not rebuilt to v2 and its level is lower | One picture, no graphs |

## The design
- **Picture:** a cell with the *lac* region on its DNA: *lacI*, CAP site, promoter, operator, *lacZ*, *lacY*, *lacA*, in that
  order (operator downstream of the promoter, at the start of *lacZ*, as settled in `docs/genetics-reviews/ch11-accuracy.md`).
  Repressor (orange), CAP with cyclic AMP (blue, yellow), RNA polymerase, mRNA, enzyme and permease move and bind.
- **Controls, all on the picture:** Lactose, Glucose, F′ copy, "Repair everything", and the five parts of each copy.
  None moves another.
- **On or off** is a sign at each copy's name. The sign, the cause line (one per copy) and the proteins change together, when the
  sugar reaches them. Two trays collect β-galactosidase and permease with their level ("rising" or "falling" on the way).
- **Short screens** (`G.tight`): everything draws closer, and the F′ row leaves out the words that stand right above it.
- A dead gene is gray with a red crack, and its mRNA still gives a crumpled protein. O<sup>c</sup> has notches that no repressor fits.
  The superrepressor is dark, with its inducer pockets crossed out.
- Nothing moves when nothing happens: the loop stops when both copies are off.
- Behind "?": the table of this cell in all four media, what each change does and what it reaches, what is simplified.

## Test yourself (seeded, no limit)
Predict one strain; Predict a partial diploid; Find the mutation; Tell two mutations apart; Build the cell. The proteins are
hidden until the answer, then the cell plays it. Wrong answers are answered copy by copy. Tables come from the model.
`?seed=12345&type=twin` opens one problem.

## Accuracy
- Lactose counts as inducer inside the cell in every strain (said in the problems and behind "?").
- "Find the mutation": exactly one listed strain fits. The twin that one copy cannot tell apart (I<sup>−</sup> and O<sup>c</sup>,
  I<sup>s</sup> and P<sup>−</sup>) is named in the solution. "Tell two mutations apart" lists both, and the F′ table decides.

## Checks run (2026-12-15)
- All 48 genotypes and 2,304 partial diploids in all 4 sugar conditions against a separate model of single repressor
  molecules; the notes' tables and worked problems; 300 seeded problems of each of the 5 types, every possible answer graded.
- Playwright: random taps, then the repressors drawn on operators compared with the model; every problem type with wrong and
  right answers, hints, Explore links; 360, 390, 768, 1024 and 1440 light; by eye also 390 and 1440 dark. No console errors, sideways
  scroll or touching labels. Keys and spoken text, reduced motion (still picture).
- Frames with the CPU slowed 4 times (review): median 17 ms at 1440 and 18 at 390, 95th percentile 25 and 35.

## Open
- No real phone, no screen reader program, no students. On a phone on its side the picture is taller than the screen.

## Files
`genetics/assets/tools/lac-operon.js`, `.css`, `math/lac-operon.js` (`GenMath.lacOperon`), `genetics/data/tools/lac-operon.json`,
`scripts/lib/genetics-tool-checks/lac-operon.mjs`, `scripts/test/genetics-tool-lac-operon.test.mjs`,
`assets/covers/tools/genetics/lac-operon.svg`.
