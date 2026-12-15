# Chapter 2 self-review (author, 2026-12-15)

Chapter `mendel-probability`. This is the author's own check, not the independent accuracy review.

| Topic | Items | Problems | In sets | Key is longest | Notes words | Worked problems | Figures |
|---|---|---|---|---|---|---|---|
| one-gene-crosses | 19 | 11 | 8 | 2 of 10 | 1,357 | 3 | 2 |
| testcrosses | 19 | 13 | 11 | 4 of 11 | 1,007 | 2 | 2 |
| two-gene-crosses | 20 | 12 | 8 | 1 of 9 | 1,180 | 2 | 2 |
| probability-multi-gene | 19 | 14 | 9 | 1 of 5 | about 1,000 | 3 | 1 |
| binomial-probability | 20 | 13 | 8 | 2 of 7 | 977 | 2 | 2 |
| chi-square-crosses | 20 | 13 | 8 | 2 of 8 | about 1,200 | 2 | 2 |

117 items; "problems" are `numeric`, `setup` or an item in a data set. Three written problems, 10 points each:
`frq-two-gene-crosses-backward`, `frq-probability-multi-gene-three-genes`, `frq-chi-square-crosses-kernels`.

## Checked

- All 56 numeric and setup keys and the 6 written-problem checks, recomputed by listing every gamete pair or birth order
  from the stem (a scratch script that shares no code with `GenCalc`): no difference. Every authored slip is graded wrong
  and shows its own message.
- The chi-square numbers worked in the notes; critical values and p values with `GenCalc` only.
- Every option against its explanation, and each item for a second defensible answer, read by the author. Two ordering
  items were rewritten because two steps could be swapped.
- All 11 figures rendered at 330 px wide and looked at in light; five of them also in dark mode.
- `check-genetics-map.mjs` and `check-genetics-content.mjs` are both clean on all six topics and the written problems.
- A preview build to a scratch folder (38 files): four pages opened at 390 px, no script errors, no sideways scroll.
- Notes rendered at phone width with the course math. (This caught a display-formula fault, now fixed.)
- Mendel's counts (F2, F3 tests of 565, 519 and 100 plants, the 556 seeds) against MendelWeb's English text.

## Map

Added `self-fertilization` (one-gene-crosses) and `significance-level` (chi-square-crosses).

## Open points

- Dark mode inverts figures (`.gen-figimg img` in `gen.css`), so white flowers and yellow peas change color. Every
  color that matters is also written as a word; a way to switch the filter off for true-color figures would be better.
- A `setup` item accepts any expression with the right value, so typing only the answer passes the setup step.
- Biology to confirm in the independent review: the starch-branching enzyme account of wrinkled peas, purple stem and cut
  leaf as complete dominants in tomato, and short hair over long hair in cats.
