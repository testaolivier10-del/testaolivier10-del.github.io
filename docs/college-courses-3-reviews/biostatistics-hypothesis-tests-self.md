# Biostatistics Chapter 8, hypothesis-tests: author's own check (2026-12-28)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| null-alternative | 18 | 12 | 1 |
| p-value-meaning | 18 | 12 | 2 |
| significance-critical-values | 17 | 11 | 1 |
| one-proportion-tests | 17 | 11 | 1 |
| type-i-type-ii | 17 | 10 | 2 |
| statistical-power | 17 | 11 | 2 |
| tests-match-intervals | 18 | 11 | 1 |
| p-value-misreadings | 17 | 11 | 2 |

Written problems: `frq-one-proportion-tests-park-ticks` (10 points), `frq-statistical-power-quiet-ward` (9 points). Every topic passes the content
check and the map check. Every figure was looked at. Every computed key was printed beside the arithmetic in its explanation and agrees; the
binomial, z and power numbers were also worked out in SciPy, outside the course code.

## Sources
- American Statistical Association statement on p-values, released March 7, 2016: read through a fetched summary of the press release
  (eurekalert.org/news-releases/906692). Two of its points are given in our words in `p-value-misreadings`.
- All data sets are invented and marked so. No other outside fact is used.

## Conventions chosen (the other one is named in the notes)
- <i>H</i><sub>A</sub> (also <i>H</i><sub>a</sub>, <i>H</i><sub>1</sub>). Null written with "="; "≤" named as equal in effect.
- Reject when p is at or below α; some books write "below".
- Expected counts of at least 10 for the z-test; 5 named, and one question asks what changes.
- Two-sided binomial test with a null value other than 0.5: doubling and "no more likely" both named; a question explains the difference.
- The z-test for a mean with known σ is taught in `significance-critical-values`, because no other topic in the map has it.

## Open points
- Chapter 7 was not written yet. These pages lean on it for the standard error, the interval for a mean and the idea of a sampling
  distribution. If chapter 7 uses "critical value" or "one-sided confidence bound", the order check will flag it: this chapter owns both.
- `null standard error` and `false positive risk` are less common names, defined in the glossary. Some authors use "false positive risk"
  for one observed p-value; here it is the share among all significant results.
- The half-step correction is described in one sentence and not named, since `central-limit` may own "continuity correction".
- Practical significance (`effect-size-practical`), sample size formulas (`planning-sample-size`) and multiple testing are left to their topics.
- Originality: AP® Statistics settings for the same skills were listed first and avoided. Two web searches covered the crayfish, caterpillar,
  hospital and analyzer problems, and one page of published binomial problems was read; no match. The other sets were not searched.
