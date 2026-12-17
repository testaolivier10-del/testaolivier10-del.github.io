# Tools v2: Genetics Chi-Square Lab (brief and build notes)

Status file for `genetics/tools/chi-square-lab.html` (Chapter 2, topic chi-square-crosses, free). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-15. Review PASS 2026-12-15 (`docs/genetics-reviews/chi-square-lab.md`). Not published (the course is hidden).

## The one main idea
**Chance alone makes real counts miss the expected ratio, and p says how often it misses by this much or more.**
Words and numbers are those of `genetics/data/notes/chi-square-crosses.html`: hypothesis, expected count, critical value
3.841 and 7.815, "reject" or "fail to reject", never "accept" or "prove".

## Research (rule 10)
The starting point is our own finished AP® Biology tool (`docs/tools-v2-chi-square-brief.md`, its research table
included). No new outside tool was looked at for this one.

| Kept from it | Changed for college genetics |
|---|---|
| The curve, the critical value, chance runs that pile up, gaps as terms | The student draws random offspring instead of dragging counts; the p value and its share of the pile are the main thing |
| "Fail to reject"; df 1 and 3 on two tabs | Hypotheses are crosses (3 : 1 and 9 : 3 : 3 : 1), and a hypothesis can be made false to see how often it is caught |

## The design
- **Picture:** an ear of corn on a table. Every kernel is one offspring: purple or yellow, and on the second tab also
  smooth or wrinkled. The husk peels back as far as the kernels that are counted: 80, 160 or all 320 on the side you see.
- **Count sheet** (paper): observed, expected, (O − E)² / E, χ². Observed counts only kernels already peeled.
- **Trough:** 12 trays and one for "more". Each ear counted drops in at its χ². A wall stands exactly at the critical
  value. The curve is fixed and always holds max(100, ears) ears: the ears shrink, so a true hypothesis fills the curve.
- **p:** the blue line stands on this ear's χ²; the area to its right under the curve is p; ears at least as far out keep
  their color, the others go pale ("this far or further: 48 of 101"). With a false hypothesis that share is not p, so the
  label goes and no ear is pale.
- **Controls:** +1 ear (or tap the ear), +10, +100, empty; "Plants really give" 3 : 1 or 2 : 1 (9 : 3 : 3 : 1 or
  19 : 5 : 5 : 3); "Kernels counted". Changing a setting empties the trough, because the ears came from another setup.
  Each tab keeps its own settings and pile. At most 500 ears.
- **Cause line** (right under the picture, above the settings on a phone): "purple +5 + yellow −5 → χ² = 0.83 → p = 0.36 → fail to reject 3 : 1". A p from 0.045 to 0.055 keeps three or four decimals, so it never reads 0.05 on both sides. After 100 ears a takeaway counts
  how many passed the line, and after a change of sample size it names the last result too.
- **Colors:** purple and yellow = kernels; blue = this ear's χ² and p; red = critical value and "reject"; green = "fail to
  reject".

## Test yourself (same picture, seeded, no limit)
Default "The whole test, step by step": one ear, five questions (expected counts, each term, degrees of freedom, the
decision in words, what p means). Each can be practiced alone, and "Read p from a pile" asks for p as a share of a drawn pile.
Wrong answers name the slip (percents, divided by O, not squared, counted kernels for df, "accept", p as the chance that
the hypothesis is true). Two hints, then "Show the answer". `?seed=4242&type=terms` opens one problem.
Records: `chi-square-lab:<type>-<setup>:answer`. Setups: 3 : 1, 9 : 3 : 3 : 1, 1 : 1 and 1 : 1 : 1 : 1.

## Accuracy
- χ², p and critical values come from `GenCalc`; the validator works p out again from closed forms; the test holds scipy
  values. Past the line, from 200,000 numpy draws each (80, 160, 320 kernels): 3 : 1 true 5.2, 5.5, 4.5 in 100; 2 : 1 true
  42, 68, 91; 9 : 3 : 3 : 1 true 5.0, 4.9, 5.1; 19 : 5 : 5 : 3 true 23, 39, 69.
- Counts are whole, so with two kinds the pile's share runs a few points above p for a middling χ² (for 160 kernels and a
  miss of 6: 0.32 against p = 0.27). Said behind "?".
- 19 : 5 : 5 : 3 keeps 3 : 1 for each gene alone (linkage near 39 cM in coupling would give it). The word linkage is not
  used; "?" says "as when two genes sit near each other on one chromosome", as the notes do.
- Purple over yellow and smooth over wrinkled are the usual corn teaching traits. One pair of alleles each is assumed.

## Left out, and why
- df 2 (1 : 2 : 1) has no ear to draw; it is in the critical value table behind "?" only.
- A warning for an expected count under 5: never needed here (the smallest is exactly 5, for 9 : 3 : 3 : 1 at 80 kernels).
  The rule and the smallest count of the setup stand behind "?".
- The actual effect of a smaller level (0.01).

