# Tools v2: AP® Statistics Sampling distributions (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/sampling-distributions.html` (rollout row 56, group G, wave 15,
free, the course's flagship tool). Plan: `docs/tools-v2-plans/stat-sampling-distributions.md`. Lean process: one
builder for two AP® Statistics tools (with Sampling lab) on branch `claude/tools-v2-stat-lean2`. NOT merged: one
independent review comes first. Decisions made for the owner are one line each in `docs/tools-v2-owner-log.md`.
Reuses `ApStatTools.studioKit2`; `"kit2": true` is now on this page (still free).

## The one idea (three tabs)
1. **Sample means:** each sample gives a different x̄; together they pile up around μ, narrower for larger n (σ/√n)
   and close to normal for large n even from a skewed population (the CLT, n ≥ 30 as a guide).
2. **Sample proportions:** the same for p̂ (√(p(1 − p)/n)), normal when np and n(1 − p) are both at least 10.
3. **Differences:** the difference of two independent statistics has its own pile, centered on the true difference,
   with SD √(σ₁²/n + σ₂²/n).

## Research
From the plan (no new pass): the Online Statistics Education simulation (three panels on one scale, a drawable
population), Seeing Theory CLT (draws dropping into a pile), StatKey (1 / 100 / 1,000). Taken: all three. The plan's
jar, tray and chute became three bands on ONE scale (the classic three panels, which is what makes "narrower" and
"centered on μ" visible): a glass tank whose ticket columns are the population's histogram, the tray where the sample's
values land at their values, and the pile below, with one blue line at the true value through all three.

## Navigation map
| Screen | What is on it | Each control leads to | Way back |
|---|---|---|---|
| Explore, Sample means (opens here, one sample already taken) | 3 tabs; purpose line; Population picker (Skewed, Uniform, Bimodal, Normal, Draw your own); Show me how; the picture: the population band (tank of tickets, μ and σ), the sample band ("One sample, n = 10", the n knob, the values on the tray, the x̄ marker and value), the pile band (title with the count, dots or bars, the normal model after 100, axis); the cause line; Take 1 sample, +100, +1,000, Start over | Take 1: values fly from the tank to the tray, x̄ is marked, a ball drops onto the pile; +100 / +1,000 pour; the n knob: new n, pile starts again; Draw your own: drag on the tank (or arrows) | Start over; the tabs; Explore and "?" |
| Explore, Sample proportions | the same frame; a jar of marbles, exactly p blue; the tray of marbles ("4 of 40", p̂) | the same | the same |
| Explore, Differences | two tanks (or jars) side by side; one sample from each on the tray, x̄₁, x̄₂ and the difference; the pile of differences with its own blue line | the same; picker: two cities or two towns | the same |
| "?" | what the bands are, the center, spread and shape for this n (with the formula's value), the 10% condition, the pile now, keys, about | Show me how | close or Esc |
| Test yourself | unchanged drill (five kinds) | Check, Hint, Next question, finished card | Explore |

## What is on screen in Explore (counted at 1440)
Outside the picture: 3 tabs, the purpose line (8 words), the picker, Show me how, the cause line (4 pills), Take 1
sample, +100, +1,000, Start over. On the picture: three band titles, μ and σ, the sample's statistic (and its counts
for a proportion or a difference), the n knob, the pile's count, "normal model", the axis numbers and name.

## Every number agrees
The pile's count is the statistics drawn in it (dots, or bars whose heights add up to the same count; a ball is
counted when it lands); the cause line's center and SD are those of the drawn pile; the sample's label is the
statistic of the values on the tray; the true value's line and label are the formula's center; the n in the title is
the knob's. Checked frame by frame by the sweep's AGREE.

## Practice depth (Test yourself)
| Kind | Contexts | Different problems (6,000 draws) | Different stories |
|---|---|---|---|
| Sample means | 12 (was 3) | 5,742 | 12 |
| Sample proportions | 12 (was 3) | 3,085 | 12 |
| Differences | 10 (was 2) | 5,380 | 10 |
| Shape and spread (CLT) | 12 (was 3) | 180 (was 45) | 12 |
| Bias and variability | 12 (was 2) | 1,989 | 12 |
Nine new populations in the model (tips, song lengths, exam scores, bulb lifetimes, elevator waits, home prices,
hospital stays, reaction times, nightly sleep) feed the shape drill; Explore keeps its four. Minimums in
`scripts/test/apstat-tool-depth.test.mjs`.

## Decisions made for the owner (also in the owner log)
1. One picture in three bands on one scale (tank, tray, pile) instead of the plan's jar, chute and pile; the jar stays
   for a proportion (not on the scale, so the blue line skips it).
2. The pile switches from dots to bars of the same height once a column no longer fits (a cross fade, no jump).
3. The normal model (formula center and SD, at the pile's scale) appears after 100 samples, a thin solid line; no
   dashed lines anywhere.
4. Differences use one n for both groups (the knob); the old tool did the same.
5. A proportion's tray shows at most 100 marbles and says "(100 shown)".
6. The cause line on phones drops "n =" (the band title has it) and uses short condition words.
7. Landing: one sample already taken (kept from the old tool).
8. Data fix: the two-schools context's first group was named "district 2" (only in an unused field).

## Checks
- Sweep `scripts/tools-v2/stat-sampling-distributions-sweep.mjs`: ten widths, light and dark, 18 states, fits,
  `#quiz`, `?seed=`, frames at 390 and 1440 (Take 1, pours, other tabs, n keys mid pour, leaving mid change, a real
  touch drag of n, reduced motion). Result: **1,194 passed, 0 failed (ten widths light and dark plus frames)**.
- AP Stats tests (178 pass, depth test included), content check, `build-apstat --check`, check-site, check-weight and check-tool-use (local copy of its list): all pass.

## Weak spots
- The plan asked for a curved chute and rolling ball; the ball drops straight down (one scale reads better).
- Draw your own: a press sets a whole column's height; no smoothing, and each change clears the pile.
- The proportion pile on [0, 1] is narrow for large n at 360 px (true to scale, and the point of the tab).
- "Variances add" is said in "?" for a difference of two independent statistics; combining random variables is out of
  the revised course: logged in `docs/apstat-needs-author.md`.
- No real phone, screen reader or CPU x4 performance pass (one path for the pile, at most 40 flying values).

## Review fixes (2026-12-19)
Review: `docs/tools-v2-reviews/stat-lean2-review-2026-12-19.md`.
- Must fix 3, numbers agree: mean, proportion and difference solutions print x with the question's decimals (the
  `bags` case P(x̄ > 5.027) now shows 5.027), μ and σ with the context's decimals, and σ/√n (or the difference's SD)
  with as many decimals as the z line needs: z worked from the printed numbers rounds to the printed z. A z exactly on
  a half (0.65 ÷ 2/3 = 0.975) is printed to three decimals. The SD line prints the same SD as the z line. Test: 6,000
  seeds of mean, proportion and difference problems, every z recomputed from the printed text.
- Shape key for a skewed population with n < 30: "We cannot assume it is approximately normal" (the validator
  follows).
- Proportions with a small count: the cause line and the takeaway name the cause ("np = 4 < 10: skewed right";
  n(1 − p) small: skewed left).
- 1440: the population picker is up to 320 px wide, so "Commute times (skewed right)" shows whole.
- 390: the "Start here" cue goes above the main button when it does not fit beside the buttons; on the Differences tab
  the sample band is taller on a phone and the dots start below the two label lines.
- Checks after the fixes: AP Stats tests 182 pass (new: allocation at .5 in every context and n, exact systematic equal chance, procedure kinds, z from printed numbers over 6,000 seeds); content check 0 failing; `build-apstat --check`; check-site; check-weight; check-legibility on both pages (no findings); sweeps at 390 and 1440 light and dark: Sampling lab 149 and 139 passed, Sampling distributions 125 and 115 passed, 0 failed.
