# Tools v2: AP® Statistics Distribution areas (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/distribution-areas.html` (rollout row 81, group G, wave 13,
Premium). Plan: `docs/tools-v2-plans/stat-distribution-areas.md`. Lean process (`docs/tools-v2-builder-brief.md`):
one builder for three AP® Statistics tools on branch `claude/tools-v2-stat-lean1`, cut from `claude/tools-v2-all`.
NOT merged: one independent review comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`. Reuses `ApStatTools.studioKit2` and the `"kit2": true` page flag (spec decision 24).

## The one idea (two tabs)
1. **Normal:** a probability is the share of the area under the curve beyond, below or between boundaries, read in
   the context's units and as z.
2. **Binomial:** a probability is the total of the stacks for the counts the event's words include ("at most 3"
   includes 3, "fewer than 3" does not).

## Research
From the plan (no new pass): Seeing Theory "Probability distributions" (the shading as the answer, large), Art of Stat
normal and binomial apps (the boundary in the context's units with z under it), StatKey theoretical distributions
(the three regions as one quiet toggle). Taken: all three; what ours adds is the heap drawn as what is measured
(women, phones, score sheets; basketballs, answer sheets, chargers), the post standing on a ruler with value and z rows,
and the lit share being the number at every frame.

## Navigation map (written before the UI)
| Screen | What is on it | Each control leads to | Way back |
|---|---|---|---|
| Explore, Normal (opens here) | tabs (Normal, Binomial); purpose line; Study picker; Show me how; the picture (heap, post with its sign, the P pill, μ and σ, the ruler); the cause line; Region (Less than, Between, Greater than); 68 95 99.7; Start over | knob: moves the post; a press on the heap brings the nearest post; Region: lights the other side or grows a second post; 68 95 99.7: posts at ±1, ±2, ±3 SD in turn (a takeaway names the exact area); Start over: the study's opening state; picker: another study | every control is undone by another press or Start over; Explore and "?" in the top bar |
| Explore, Binomial | same frame; the stacks, a post where the lit stacks stop with its sign (≤ k or ≥ k), the P pill, n and p, the ruler of counts; the words (at most, fewer than, exactly, at least, more than) | knob: the count k; a press on the stacks moves k there; words: relight the stacks (a takeaway on the at most / fewer than pair) | the Normal tab; Start over |
| "?" | the study, what the picture is, the work the exam wants, every number (z, technology and Table A), the rule, a boundary from an area (inverse normal), typed μ and σ (or n and p), keys, the about text | typed values move the picture | close or Esc |
| Test yourself | unchanged drill (four kinds) on the same frame | Check, Hint, Next question; the finished card | "Explore" in the top bar |

## What is on screen in Explore (counted at 1440)
Outside the picture: 2 tabs, the purpose line (7 words), the Study picker, Show me how, the cause line (3 pills; Binomial
4), Region (3) and 68 95 99.7 (Binomial: 5 words), Start over. On the picture: one or two posts with signs, the P pill,
the parameters, the ruler (values and z, or counts), the knob(s).

## Practice depth (Test yourself)
Same seed, same problem; pools counted as the depth test counts them (text and each step's answer; 6,000 draws):
| Kind | Contexts | Different problems | Different stories |
|---|---|---|---|
| A normal area | 12 (was 4) | 4,616 | 36 |
| A boundary from an area | 12 | 1,822 | 24 |
| The 68-95-99.7 rule | 12 | 1,182 | 12 |
| A binomial event in words | 12 (was 4) | 2,147 | 60 |
Every kind gets a new problem each time for as long as the student keeps going (new contexts: birth weight, sleep, bolt
length, pulse, egg weight, delivery time, bulb life, long jump; penalty kicks, late flights, blood type, vaccine sore
arm, coin tosses, left-handed students, phones passing inspection, rainy days). `scripts/test/apstat-tool-depth.test.mjs`
holds the minimums.

## Decisions made for the owner (also in the owner log)
1. The heap is the area under the normal curve filled with what is measured; the boundary is a post with a sign on the
   ruler; the old free handle on the axis became the kit knob under the post (keys, press on the heap).
2. Region and the 68 95 99.7 presets sit under the cause line; 68 95 99.7 sets "between" with the posts at ±1, ±2, ±3
   SD in turn and says the exact area beside the rule's percent.
3. The normal curve drawn over the binomial stacks "for comparison only" is removed (the normal approximation to the
   binomial is excluded from the revised course; needs-author `ced-text`); "?" says why.
4. Binomial counts past the point where all the remaining counts together have a probability under 0.00005 are not drawn: an
   arrow "→ n" stands for them and lights when the event includes them; their probability is always counted.
5. The mean and SD sliders, the inverse normal slider and the n and p sliders moved to "?" as forgiving typed boxes
   (0.9, .9, 90%).
6. Signs on the binomial post appear only when the post stands between two stacks (none mid slide); the cause line shows
   "…" for the inequality and the stacks while the lit edges move.
7. Sixteen new contexts in the data (eight normal, eight binomial) for depth; the generator is unchanged.

## Accuracy
Every area is `ApStatDist` (normCdf, binomPmf, binomCdf) through `distributionAreas` or the drawn edges. Checked:
P(X > 62 | 64.5, 2.5) = 0.8413, P(62 < X < 67) = 0.6827, ±2 SD 0.9545, ±3 SD 0.9973; free throws n 10, p 0.7: P(X ≤ 5)
= 0.1503, P(X ≤ 6) = 0.3504, P(X = 6) = 0.2001; chargers n 50, p 0.06: P(X ≤ 2) = 0.4162, P(X ≥ 1) = 0.9547 (stops at
k = 11, the rest 0.00003). The words map: at most k is X ≤ k, fewer than k is X ≤ k − 1, at least k is X ≥ k, more than
k is X ≥ k + 1 (authoring guide).

## Checks
- Sweep `scripts/tools-v2/stat-distribution-areas-sweep.mjs` (runner `stat-lean-sweep-lib.mjs`): ten widths, light and
  dark, 25 states each, the fits at 360 x 740, 375 x 667, 390 x 844, 1024 x 768, 1280 x 800, `#quiz` and `?seed=`; then
  frames at 390 and 1440 (drags out and back, keys, region switches, the rule three times, Start over, the words and a
  drag, leaving mid change, a real touch drag, reduced motion): **1,687 passed, 0 failed** (first build).
- AP Stats tests, content check, builds and site checks: see the commit and the pipeline row.

## Not done
No real phone or screen reader pass; no performance run under CPU x4 (one path per heap, one rect per stack, so the
p-value explorer's numbers are the guide). The independent review is to come.

## Review round 1 (2026-12-17): BLOCK, fixed
`/home/claude/review-stat-lean1/REVIEW.md`. Must fix: (1) "?" reported Less than from the hidden second post: every
probability now comes from `pN()` (Less than and Greater than read the one post, `S.a`), and the sweep's "?" check now
requires "?" to name the probability the pill shows; (2) `genBinomial` drew "fewer than 1" and "more than n − 1", where
the "X = …" distractor named the same counts as the key: k ≥ 2 for fewer and k ≤ n − 2 for more, with a test over 600
seeds per context that no two options are the same set of counts. Should fix, all done: typing in More settings keeps
focus (Esc closes the sheet); the note now says plainly that no normal curve is drawn and why, and the dead curve code
and header text are gone; the inverse box names the exact boundary and the area at the post's rounded value; dark mode
lights the event's stacks brighter than the rest; the cause line says "stacks"; generator wording (the inverse check
sentence, z mistake whys by the boundary's side, no repeated P(X = k) or "13.5% = about 13.5%", "The score at that
boundary"); the quiz figure drops μ when a boundary tag stands near it. Also found: a takeaway was replaced on the very
next paint (all three tools); it now stays until something changes.
