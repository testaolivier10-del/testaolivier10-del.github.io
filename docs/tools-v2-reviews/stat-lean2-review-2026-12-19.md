# Independent review: AP® Statistics lean group 2 (Sampling lab, Sampling distributions), 2026-12-19

Branch `claude/tools-v2-stat-lean2`, head `681cadcb4`. Lean review (`docs/tools-v2-builder-brief.md`): content,
new user test, depth, picture, browser at 390 and 1440 in light and dark. No code changed.

**Verdict: BLOCK** on four small must fixes, all in content or numbers. The pictures, navigation and layout pass.
After the fixes, a recheck covers only the four items (they touch numbers and wording).

## What was checked
- Tests: `node --test scripts/test/apstat-tool-sampling*.test.mjs scripts/test/apstat-tool-depth.test.mjs`: 24/24 pass.
- Drill content: 15 to 18 problems per kind read in full (both tools, all nine kinds), every option and why.
  On top of that, scripted checks on 6,000 draws per kind: systematic k × n = N, cluster m × size = n (at least 2
  clusters), stratified allocations against n × N_h / N, x̄ and p̂ means and SDs against σ/√n and √(p(1 − p)/n),
  difference SDs, every normal probability recomputed on its own, question value against solution value, the
  estimator pictures (unbiased rows centered within 3 SE of the truth, biased rows more than 2 SD off, the
  "least variability" and "best" keys against the drawn data), and no NaN or undefined anywhere. All 37 Spot the bias
  scenarios read, each with its kind and direction.
- Explore numbers: Sampling lab, last-sample tables in "?" against the cause line (stratified 5 + 5, x̄ = 7.68;
  systematic start 1, k = 10, x̄ = 6.88: both add up), card counts against draws (101, 1, 100), μ line and label.
  Sampling distributions: σ/√n = 4.613 against σ = 14.6 and n = 10; after 1,000 samples the pile's SD 4.453 (skewed,
  within sampling error); proportion p = 0.10, n = 40: formula 0.0474, pile 0.0473; differences 21.7 − 18.0 = 3.7,
  formula 3.845, pile 3.750, x̄₁ − x̄₂ = 26.11 − 19.18 = 6.93. All agree.
- Scope: the Differences tab is in the revised course (topics 3.9 and 4.6 in `docs/apstat-research/framework.md`;
  the SD formula is on the formula sheet). Only combining random variables as a general rule is out, and the tab and
  drill use it only for two independent sample statistics. In scope.

## Must fix

1. **Sampling lab, "Systematic, strata and clusters", proportional allocation at exactly .5** (numbers).
   `school`, n = 60, eleventh graders: right is 60 × 290 / 1,200 = 14.5, so 14 or 15. Shown: the key is 14 only, and
   15 gets the feedback "That splits the sample equally". 15 is how most students round 14.5. The same .5 cases with a
   one-sided key: `hospital` n = 75 (medicine 22.5 has key 22; maternity 22.5 has key 23), `town` n = 60 (Lakeview 17.5
   has key 17; Downtown 22.5 has key 23), `school` n = 60 (tenth 15.5 has key 16), `town` n = 100 (Downtown 37.5 has
   key 38). The keys come from largest remainder, which a student cannot see. Fix: accept both neighbours when the
   exact share ends in .5 (or drop the n values that give .5), and never show the "equal split" mistake when its value
   is a right rounding. The other 16 fractional cases are keyed to the nearest whole number and are fine.

2. **Sampling lab, Spot the bias, `rentals` undercoverage** (content). The scenario says luxury apartments rented
   through private agents "are not on" the registry, but the parameter is "the mean monthly rent of all registered
   apartments in the city". Apartments that are not registered are not in that population, so nothing is
   undercovered. Right: make the parameter all rental apartments in the city, or make the frame something narrower
   than the registry, such as "apartments whose landlords answered the registry's email".

3. **Sampling distributions, "Sample means", `bags` context: the solution rounds the question's value** (numbers;
   439 of 6,000 mean problems). The question asks P(x̄ > 5.027). The solution shows "z = (5.03 − 5.05)/0.025 = −0.91,
   so P(x̄ > 5.03) = 0.8184". The probability and z are right for 5.027, but the shown arithmetic does not give them:
   (5.03 − 5.05)/0.025 = −0.80. Worst case: the question asks P(x̄ < 5.053) and the solution shows P(x̄ < 5.05), which
   is μ itself, next to an answer that is not 0.5. Fix: print x in the solution with the question's decimals, and print
   σ/√n with enough digits for the z (0.0253).

4. **Sampling lab "?" sheet, Systematic: "Each household has the same chance"** (content). This is false when 100 is
   not a multiple of n. With k = floor(100 / n) and exactly n picks, at n = 24 (k = 4) labels 97 to 100 can never be
   chosen, and at n = 12 (k = 8) labels 97 to 100 can never be chosen either. The default n = 10 is fine. Fix: say so
   only when k × n = N. Otherwise wrap around the list from the random start, or say "nearly the same chance; the last
   few labels are never reached".

## Should fix (no recheck)
- Sampling lab header subtitle "Draw random samples four ways": there are six methods (four random).
- Sampling lab "?": "about 1 streets for n = 10" (singular). A cluster n that is not a whole number of streets takes
  round(n / 10) streets, so the row's means are of 10 or 20 households under "n = 15". The cause line shows the true
  count, but "?" could say it in one line.
- Method card button names read "Simple random (random) sample" (aria-label doubling).
- Drill text formatting: strata sizes have no thousands comma ("2400 downtown apartments", "100 × 2400/6,000"),
  `hospital` cluster phrase "The 1500 patients", and the stratified explanation "split into areas first (area)".
- Sampling distributions at 1440: the population picker text is cut off ("Commute times (skewed righ").
- At 390, the "Start here" cue runs off screen (Sampling lab: off the right edge, "Start he"; Sampling distributions:
  below the bottom edge).
- Sampling distributions, Differences at 390: the "x̄₁ − x̄₂ = 6.93" label sits on top of the tray's dots.
- Proportions tab with np < 10: the cause line "the pile still leans like the population" is odd for a yes/no
  population. Name the cause instead: "np = 4 < 10: the pile is skewed right".
- Mean drill, skewed population with n < 30: the key "Not approximately normal ... still somewhat skewed" is
  accepted wording, but the AP wording "cannot assume approximately normal" is safer (the why already says that).
- The n knob's track is dashed (kit style), while decision 3 says "no dashed lines anywhere". Accept or note it.
- Depth: "Write the procedure" is always an SRS procedure (101 problems, 12 stories, identical steps apart from the
  numbers). Stratified and systematic procedures would make the kind real practice. Spot the bias (37 authored,
  about 3 per context) meets the minimum, but the drill has no no-repeat deck, so a repeat comes within about 10
  draws (28 different in the first 50 random draws). A recent-problems guard or more scenarios would help.

## New user test
Both tools: the first action is clear (purpose line, the "Start here" cue on the main button, Show me how).
Method cards and tabs say what they do. Every tab, the "?" sheet (Escape closes it), Test yourself (kind picker,
Check and Hint) and the way back to Explore were reached at 390 and 1440. No dead ends or blank panels.

## Depth (6,000 draws, problem text plus each step's answer)
| Tool | Kind | Contexts | Problems | Stories |
|---|---|---|---|---|
| Sampling lab | Which kind of sample? | 12 | 412 | 71 |
| | Write the procedure | 12 | 101 | 12 |
| | Spot the bias | 12 | 37 | 37 |
| | Systematic, strata and clusters | 12 | 298 | 36 |
| Sampling distributions | Sample means | 12 | 5,742 | 12 |
| | Sample proportions | 12 | 3,085 | 12 |
| | Differences | 10 | 5,380 | 10 |
| | Shape and spread (CLT) | 12 | 180 | 12 |
| | Bias and variability | 12 | 1,989 | 12 |
These match the briefs. Spot the bias: all 37 scenarios are realistic and named correctly. Every direction is argued
correctly except the `rentals` frame contradiction (must fix 2).

## Picture
Sampling lab: the shaded population, with the board of six rows against the μ line, shows the idea directly. Random
rows straddle μ, convenience sits below it, and the cluster sample lights one street. Sampling distributions: the
tank, tray and pile on one scale makes "centered on μ, narrower than the population" visible. Differences shows two
tanks and a pile around μ₁ − μ₂. Dark mode keeps the shading readable (lighter means more), and the house shading is
still visible.

## Browser (390 and 1440, light and dark)
No console errors. No overlaps or clipping apart from the should fixes above (the picker, the 390 cue, the
Differences tray label).
