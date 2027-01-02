# Tools v2: AP® Precalculus Regression lab (brief and build notes)

Status: built 2026-12-24 on `claude/tools-last-two` (one of the last two tools never moved to tools v2). Plan:
`docs/tools-v2-plans/pcalc-regression-lab.md`. Premium, unchanged. Distinct from the AP® Statistics Regression lab
(influence and least squares of a line); this one chooses between seven models.

## The one idea
**A model fits when its residuals look like random scatter; a pattern in them means the wrong shape.**

## What is on screen
| Control | What it does |
| --- | --- |
| Seven model cards (the main control) | the curve bends to the new fit, each residual follows, then the verdict: No pattern, or A pattern with its runs shaded |
| The small knob on the x axis | predicts; the situation beside the graph is drawn at that x, sized by the model's prediction |
| Data | six situations: cricket chirps, stopping distance, open box, caffeine, typing practice, daylight |
| New data | measures the same thing again. Only draws whose residual plots tell the truth are used: the situation's own model is the simplest with no pattern (`RL.fresh`, 246 to 300 usable seeds in every 300) |

The cause line also says when a simpler model fits as well ("fits, but cubic is simpler"). The residual plot rescales
to its largest residual, printed on its axis. "?" holds the stored constants, the table and how each regression works.
Test yourself is unchanged (five kinds, same record ids).

## Decisions made for the owner
- The equation moved onto the graph; the constants in full stay behind "?".
- The prediction slider is gone; the knob does its job, with keys.

## Independent review and the plain sentence
Review 2026-12-24: BLOCK, every must fix done, recheck PASS the same day. 2027-01-01: the arrow pills under the picture became one or two
plain sentences (`cause.say`), as the owner asked on 2026-12-28. Owner's word to go live: 2027-01-01.
