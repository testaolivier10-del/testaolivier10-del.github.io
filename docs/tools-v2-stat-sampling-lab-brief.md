# Tools v2: AP® Statistics Sampling lab (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/sampling-lab.html` (rollout row 36, group P, wave 15, Premium).
Plan: `docs/tools-v2-plans/stat-sampling-lab.md`. Lean process (`docs/tools-v2-builder-brief.md`): one builder for
two AP® Statistics tools (with Sampling distributions) on branch `claude/tools-v2-stat-lean2`, cut from
`claude/tools-v2-all`. NOT merged: one independent review comes first. Decisions made for the owner are also one line
each in `docs/tools-v2-owner-log.md`. Reuses `ApStatTools.studioKit2`; `"kit2": true` is now on this page.

## The one idea
Each way of sampling picks its units differently; methods that use chance land around the truth (unbiased, they only
vary), and the ones that let convenience or people choose miss it in one direction (biased). A bigger sample shrinks
the spread, never the bias.

## Research
From the plan (no new pass): Rossman/Chance sampling words (one row of sample means per method against the truth),
Seeing Theory (units lighting as they are drawn), StatKey (Generate 1 / 100). All three taken; ours adds the drawn
population whose shade is each unit's value (so a reader sees why the River Road households use less water), the
method's process drawn on the scene, and the method card as the row of its own means.

## Navigation map (written before the UI)
| Screen | What is on it | Each control leads to | Way back |
|---|---|---|---|
| Explore (opens here) | purpose line, Population picker, Show me how; the picture: the population (households, plots or students, each shaded by its value; a less/more key), the board "Sample means" with six method cards (Simple random, Stratified, Cluster, Systematic; a line; Convenience, Voluntary), each card's count, the blue μ line and its label, the axis, the n knob; the cause line; Draw a sample, Draw 100, Start over (after the first draw) | a card: picks the method (the scene shows its process: the strata line, the surveyor); Draw a sample: units light in the order picked, the mean drops into the row; Draw 100: 100 means stream in; the n knob: a new n, the rows start again; a unit: its value in the cause line (tap again or Escape clears); the picker: another population, the rows start again | Start over empties every row; Explore and "?" in the top bar |
| "?" | what the picture is, the six methods in this population (with the allocation, k, the number of clusters), bias and variability, the last sample (its random numbers, k and start, allocation or clusters, a table of its units and values and its mean), keys, about | Show me how | close or Esc |
| Test yourself | unchanged drill (four kinds) | Check, Hint, Next question, the finished card | Explore in the top bar |

## What is on screen in Explore (counted at 1440)
Outside the picture: the purpose line (8 words), the picker, Show me how, the cause line (3 or 4 pills), Draw a
sample, Draw 100, Start over. On the picture: the population's title and its key (less, more), 100 (or 96) units,
the strata names on their line, street names where they fit; the board's title, n and its knob, six cards with
counts, the axis, μ.

## Every number agrees
Each row's count is the number of dots drawn in it; the center bar (20 samples on) and the cause line's center are
the mean of those dots; the cause line's "picking k of n" counts the lit units and its x̄ is their mean; the strata
names count the lit units in each stratum; the μ line and label sit at the population mean. The sweep's AGREE checks
all of these after every animation frame.

## Practice depth (Test yourself)
Pools counted as `scripts/test/apstat-tool-depth.test.mjs` counts them (problem text and each step's answer, 6,000
draws; the test holds the minimums):
| Kind | Contexts | Different problems | Different stories |
|---|---|---|---|
| Which kind of sample? | 12 (was 5) | 412 (was 28) | 71 |
| Write the procedure | 12 | 101 (was 5) | 12 |
| Spot the bias | 12 | 37 (was 16) | 37 |
| Systematic, strata and clusters | 12 | 298 (was 114) | 36 |
The method and procedure problems now draw the sample size from the context's lists (a systematic n divides N, a
cluster n is two or more whole clusters), so the numbers change too; seven new contexts (library, gym, transit pass
holders, rentals, packages, teachers, season tickets) bring 21 new bias scenarios. Spot the bias stays authored (37
real situations, each with its direction argued), the thinnest pool here: see weak spots.

## Decisions made for the owner (also in the owner log)
1. The method cards are the rows of the board (one card per row of means) instead of a segmented control in a panel.
2. The value is always shown as the unit's shade (light less, dark more); the old "Show each unit's value as a color"
   checkbox is gone. Unit label numbers are no longer printed on every unit: a tap names the unit and its value, and
   "?" lists the last sample's labels (systematic's start and step, the random numbers).
3. The old process strip under the scene moved onto the scene (strata line with counts, chosen streets / rows / rooms
   lit, the surveyor at the convenience spot) and into "?" (random numbers, k and start, allocation).
4. "Clear the dots" became Start over; the sample size stays 4 to 24, now a quiet knob in the board's header.
5. Takeaways (once each): a random row "the means pile up around μ. No bias."; a nonrandom row "the means sit below
   (above) μ every time. That is bias."; Stratified narrower than Simple random, Cluster wider, when measured so.
6. A row is called biased when its center is more than 3 standard errors and a quarter SD from μ (20 samples or more).
7. Seven new drill contexts and a varying sample size for method and procedure problems; the validator reads n from
   the problem text.

## Checks
- Sweep `scripts/tools-v2/stat-sampling-lab-sweep.mjs` (runner `stat-lean-sweep-lib.mjs`): ten widths, light and dark,
  22 states each, the fits, `#quiz` and `?seed=`, then frames at 390 and 1440 (each method's light and drop, Draw 100,
  switching mid sample, n keys, leaving mid change, a real touch tap, reduced motion). Result: **1,439 passed, 0 failed (ten widths light and dark plus frames)**.
- AP Stats tests (178 pass, depth test included), content check, `build-apstat --check`, check-site, check-weight and check-tool-use (a local copy of its list with both pages: frame v2, one of each event, nothing under automation): all pass.

## Weak spots
- Dense rows: on a phone a row is about 27 px high, so 100 means in a few bins squeeze into a short bar (honest, but
  single dots are no longer countable there; the count on the card is).
- Spot the bias has 37 authored scenarios: deep enough to not repeat soon, but a student who does 40 will meet one
  again.
- Cluster with a small n takes one whole classroom (school, n under 18): only 8 different samples, so the row shows 8
  columns. That is the true behaviour and "?" says why, but it surprises.
- No real phone, screen reader or CPU x4 performance pass yet (one element per unit, one path per row).
