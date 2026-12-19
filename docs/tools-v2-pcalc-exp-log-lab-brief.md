# Tools v2: AP® Precalculus Exponential and log lab (brief and build notes)

Status file for the v2 rebuild of `precalculus/tools/exp-log-lab.html` (Premium, rollout row 85, group G, wave 20). Lean
process: built 2026-12-18 with the unit circle and the sinusoid builder on branch `claude/tools-v2-pcalc-lean1`; waiting
for the independent review. Plan: `docs/tools-v2-plans/pcalc-exp-log-lab.md`. Decisions for the owner are also one line
each in `docs/tools-v2-owner-log.md`.

## The ideas (four tabs, one idea each; a tab shows once its topic is published, as before)

1. **Add or multiply:** a linear function adds the same amount each step; an exponential multiplies by the same factor.
2. **Inverse:** y = log_b x undoes y = bˣ: every point (a, c) becomes (c, a), a mirror in y = x.
3. **Log rules:** logs turn multiplying into adding lengths (product, quotient, power).
4. **Semi-log:** exponential data plotted as log₁₀ y against x fall on a line; its slope and intercept give b and a.

## Research (rule 10)

From the plan (lean process): step tables under a graph (Desmos "Exponential vs linear": the step on the table and the
graph together: taken as jars and a graph growing step by step), a slide rule simulator (log scales that add lengths:
taken, the slide itself is the control), GeoGebra's reflection in y = x (the fold: taken). What ours adds: the two
quantities are coins in glass jars counted with one coin size, so "multiplies" towers over "adds" as a real pile; the
slide rule shows the three rules as brackets of length with the logs to three decimals.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: what it does | Back |
| --- | --- | --- | --- |
| Explore, tab 1 "Add or multiply" (opens on the first published tab) | purpose line, Show me how; two jars of coins on a shelf with their formulas and values, the coin size on the shelf, the step ruler; the graph of both up to the step; cause line; Count the steps | step knob (loud, on the ruler): x from 0 to 8; quiet knobs above the jars: m (+1 to +8 a step) and b (×0.5 to ×3 a step); Count the steps: 0 to 8 with a hold at each step (reduced motion: a step per press), ends on the takeaway | tabs; "Explore" in the top bar |
| Tab 2 "Inverse" | Base 2 / 3 / 10; tracing paper with y = bˣ, y = log_b x, y = x; the point and its mirror pin with its coordinates; cause line; Fold along y = x | drag the point along y = bˣ (keys: quarter steps, Shift whole); Base: a new curve; Fold: the paper folds along y = x and the curve lands on y = log_b x, ends on the takeaway | tabs |
| Tab 3 "Log rules" | Rule product / quotient / power; a wooden slide rule (C slides over D), brackets with each log to three decimals, the red hairline at the reading; cause line | the slide (loud): product and power put C's 1 over u; quotient moves v (on C) under the cursor at u; the cursor (quiet): v on C (product), u on D (quotient), the number of copies k (power) | tabs |
| Tab 4 "Semi-log" | Data set picker; graph paper with the data; cause line; Straighten | Straighten: the y axis becomes log₁₀ y (animated); exponential sets fall on a line drawn with its slope and intercept and the takeaway names b and a; the linear set bends ("not a line: these data are not exponential"); pressed again: back to y against x | tabs |
| "?" sheet | Show me how, how it works, the step table for the current m and b, what you see, keys | close or Esc returns to the same tab | |
| Test yourself | the shared drill, seven kinds | as every AP® Precalculus drill | "Explore" |

## Design notes

- **Pictures:** a shelf with two glass jars (lids, highlights, gold coins stacked in rows); graph paper pinned to the
  wall; translucent tracing paper with a grid; a wooden slide rule with cream faces and engraved log marks; graph paper
  for the data.
- **Never overflowing:** both jars count with one coin size, the smallest of 1, 2, 5, 10, 20, 50, ... that holds the
  largest value over the eight steps; each jar is as tall as the most it will hold, and what is left over a whole coin
  is drawn as a narrower part of a coin (so 66 in coins of 500 still shows).
- **Animates:** coins arrive or leave as the step glides; the fold (points slide to the line y = x and over); the axis
  re scale with the numbers cross fading; the slide moves under the finger. Reduced motion: a short fade.
- **Cause lines:** "step 4 → L = 2 + 4·3 = 14 + E = 2·1.5⁴ = 10.125"; "(2, 4) on y = 2ˣ → (4, 2): log₂ 4 = 2"; "log 2 +
  log 3 → 0.301 + 0.477 = 0.778 → log 6: 2 × 3 = 6"; "A line: slope 0.204 → b = 10^0.204 ≈ 1.599 + intercept 1.082 → a ≈
  12.067".
- **Outside the picture:** the tabs, the purpose line, one option (base, rule or data set) beside Show me how, the cause
  line and one button: at most 3 controls and the link per tab.

## What moved (nothing dropped)

| Old | Now |
| --- | --- |
| Four views in a dock switch, each unlocking with its topic | four tabs, same check (`data.views`) |
| Ratios: two sliders (cue key `apprecalc-exp-log-lab-slider`), step table, tap a step | the step knob (same key), quiet m and b knobs; the step table in "?" |
| Inverse: base, drag the point, Reflect | Base, the point, Fold along y = x |
| Log rules: bars at u and v, product / quotient / power | the slide rule, the same three rules; logs are base 10 (the rules hold in any base, "?" says so) |
| Semi-log: data sets, switch to log₁₀ y | data set picker, Straighten |
| Why, Details | "?" |
| Test yourself: five kinds, ids `exp-log-lab:<context>:<step>`, `?seed=`, `#quiz` | kept, plus two kinds (below) |

## Practice depth (counted by `scripts/test/apprecalc-tool-exp-log-lab.test.mjs`, distinct problems in 6000 seeds)

| Kind | What varies | Different problems |
| --- | --- | --- |
| table | linear or exponential, start, step, factor or difference | 3712 |
| model | a, b, the second point, the prediction | about 17700 |
| inverse | 9 bases (2 to 10), the point's exponent, the log asked | 504 (was 72) |
| rules | base, log P, log Q, the power, three forms | 1056 (was 324) |
| semilog | intercept, second point, slope | 192 |
| forms (new, topic `logarithmic-expressions`) | exponential to log form, a log of a power of a power base evaluated exactly (log₈ 4 = 2/3), a log equation undone | about 13000 |
| equations (new, topic `exp-log-equations`) | equal bases (4^(x+1) = 8^(x−1)), isolate then take a log (exact or three decimals), a log equation with its domain check | 4477 |

The validator recomputes every key of the two new kinds from their numbers (the equation is solved by the answer,
the domain holds, no slip equals the answer).

## Decisions made for the owner

- Tab 1 counts coins with one coin size for both jars, chosen per m and b; partial coins are drawn narrower.
- m runs 1 to 8 and b 0.5 to 3 (b below 1 shows decay; b = 1 a flat jar); the start is 2 coins.
- The inverse tab offers bases 2, 3 and 10 only; the point stays where both the point and its mirror are on the paper.
- The slide rule uses base 10 logs; its result is kept on the scale (u·v ≤ 10, k copies ≤ 10).
- Semi-log's linear data set says "not a line: these data are not exponential" after Straighten.
- Two new practice kinds, forms and equations; inverse and rules pools widened.

## Checks

The sweep `scripts/tools-v2/pcalc-exp-log-lab-sweep.mjs` (shared checks in `pcalc-lean-sweep-lib.mjs`, Premium answered
yes in the test only): 56 states per width and theme (every tab at its landmark states, Count the steps, the fold and
Straighten to their takeaways), first visit, "?" and #quiz. One width per process at all ten widths, light and dark:
1120 states, 17860 checks, 0 failures (scene 60 to 87 percent of the tool); one state at 1920 failed a first probe (the
point measured mid relayout) and passed 300 ms later. A motion run (Count the steps, a step drag, the fold, the slide,
Straighten) gave no errors. `apprecalc-tool-exp-log-lab` tests 6 pass (one new: depth and exact forms and equations).

### Batch checks (all three tools, 2026-12-18)
`node --test scripts/test/apprecalc-*.test.mjs` 147 pass; `check-apprecalc-content --check` 0 failing (1133 items, tools
0); `build-apprecalc --check`, `build-apcalc --check`, `build-apmacro --check` clean; `check-site` OK; `check-weight
--check` all 665 budgets in range; `check-tool-use` with a local uncommitted copy of its list (the three pages added):
each sends tool-open, tool-touch, tool-mode and tool-use, nothing under automation.

## Not done, and what I am not happy with

- The tracing paper on a wide screen is a square with wall on both sides.
- The fold is a flat slide of each point to its mirror (through the line y = x), not a 3D page turn.
- The slide rule's C scale runs off the right end when the slide is far right (its numbers there are not drawn).
- No real phone, no screen reader pass, no real students; the independent review is next.
