# Tools v2: AP® Statistics Regression lab (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/regression-lab.html` (rollout row 55, group G, wave 13, Premium;
marked restyle: control on the picture, 27 controls). Plan: `docs/tools-v2-plans/stat-regression-lab.md`. Lean
process: built with Distribution areas and Probability trees on `claude/tools-v2-stat-lean1`. NOT merged: one
independent review comes first. Decisions for the owner are also in `docs/tools-v2-owner-log.md`. Reuses
`ApStatTools.studioKit2`; `"kit2": true` added for this page (spec decision 26).

## The one idea (two tabs)
1. **One point moves the line:** the least squares line, r and every residual follow each point; a point far from
   the rest in x pulls the line hard (influence).
2. **Beat the line:** no other line has a smaller sum of squared residuals than the least squares line.

## Research
From the plan (no new pass): PhET Least Squares Regression (your line against the best, squares as real areas),
Seeing Theory Regression analysis (residuals as vertical segments that follow a dragged point), Wolfram Correlation and
Regression Explorer (r live by the line). Taken: all three. Ours adds the line as a steel rod held by equal vertical
springs (the springs' rest is exactly the least squares line, a true model), the residual plot as the same springs on
the zero line, and piles of tiles for the two totals.

## Navigation map (written before the UI)
| Screen | What is on it | Each control leads to | Way back |
|---|---|---|---|
| Explore, One point moves the line (opens here) | tabs; purpose line; Data picker; Show me how; graph paper with the points (faces, cars, tyres), the steel rod and springs, the equation and r in a card, the residual plot; the cause line; Undo; Start over | drag a point: everything follows; tap empty paper: a point grows in; drag a point off the page: it shrinks out (needs 4 or more points); keys on a focused point: arrows move it, Delete removes it | Undo (the last change), Start over, the second tab; Explore and "?" in the top bar |
| Explore, Beat the line | the points with the best line (thin steel), your orange line with two handles, your squares, two piles (Yours, Best) with totals; Put my line on the best line; Start over | a handle: tilts or lifts your line; Put my line on the best line: slides it there (a takeaway says it cannot be beaten) | Start over; the first tab |
| "?" | the data, the rod and the springs, slope, r, r², s and residual in context (the templates), outliers, leverage and influence, predicting and extrapolation, every number, the points table, Beat the line, keys, the about text | the Show me how link | close or Esc |
| Test yourself | unchanged drill (describe, correlation, predict, residual, lsrl) | Check, Hint, Next question; the finished card | "Explore" |

## What is on screen in Explore (counted at 1440)
Outside the picture: 2 tabs, the purpose line (8 words), the Data picker, Show me how, the cause line (3 pills), Undo
(tab 2: Put my line on the best line), Start over. On the picture: axis names and ticks, 10 to 12 points, the rod, one
spring per point, the equation card (2 lines), "Residuals" and the residual plot. Tab 2: the two lines, the squares, two
piles with names and totals, the handles.

## Practice depth (Test yourself)
Counted with each problem's scatterplot (3,000 draws per kind): every draw is a different problem.
| Kind | Contexts | Different problems of 3,000 | Different stories |
|---|---|---|---|
| Describe a scatterplot | 10 (was 2) | 3,000 | 10 |
| Correlation r | 10 (was 2) | 3,000 | 10 |
| Predict and interpret the slope | 11 (was 3) | 3,000 | 14 |
| Residuals | 11 (was 3) | 3,000 | 70 |
| The line from summary statistics | 11 (was 3) | 3,000 | 11 |
New contexts: temperature and iced drinks, screen time and sleep, altitude and temperature, car weight and fuel
economy, house size and price, practice and free throws, trunk diameter and tree height, absences and grade (each in
all five kinds). Counted by text and answers alone, describe had 50 different problems and correlation 148 (the
scatterplots differ each time, but the old count did not see them).

## Decisions made for the owner (also in the owner log)
1. The least squares line is a steel rod and each residual a vertical spring; the residual plot shows the same springs
   on a zero line. "?" says why equal springs rest exactly on the least squares line.
2. Points are drawn as what was measured (faces for students, cars, tyres for test stops); each is a button (drag,
   arrows, Delete). An added point grows in and a removed one shrinks out over 280 ms; while it does it counts in the
   line by its drawn size (a weight from 0 to 1), so the rod, the equation and r agree with the picture in every frame.
3. Overlays (segments, squares, your line) are no longer toggles: springs are always in tab 1, squares and your line are
   tab 2. The best line stays drawn in tab 2 (thin steel), so the student sees what to aim for.
4. The "Predict at x" slider and its extrapolation warning moved to Test yourself (its predict kind) and "?"; r², s and
   every number moved to "?"; the influence report (residual, slope without the point) is the cause line while dragging.
5. The residual plot's scale fits the largest residual two and a half times over and zooms (300 ms) after a change
   settles; during a drag a residual past the edge sits on the edge.
6. Your line's handles stay on the paper below the axis name.
7. Twenty four new contexts (eight stories in describe, correlation, predict, residual and lsrl).

## Accuracy
The rod is the least squares line of the drawn points (`b = Sxy / Sxx`, `a = ȳ − b x̄`, the same as
`ApStatDist.lsrl` for whole points); tested: `b = r sy / sx`, the line passes through (x̄, ȳ), nearby lines all have a
larger sum of squares, and dragging the last study point to the far bottom right corner (10 h, 30 points) moves the slope by more than 20% (no point in the shipped data does that on its own). The spring claim: for
vertical springs of equal stiffness the rod's rest (no net force and no net turning) is where Σe = 0 and Σxe = 0, the
normal equations of least squares. Interpretation wording follows the authoring guide (slope as the predicted change,
r² as the share of variation accounted for, s as the typical prediction error, residual = actual − predicted).

## Checks
Sweep `scripts/tools-v2/stat-regression-lab-sweep.mjs`: ten widths, light and dark, 15 states each, the fits, `#quiz`
and `?seed=`, frames at 390 and 1440 (a drag far and back, adding on the paper, dragging off the page and Undo, keys,
handles and the best line, leaving mid change, a real touch drag, reduced motion): **1,081 passed, 0 failed** (first build, after one tolerance fix in the sweep for the equation read back from 0.001 px positions).

## Not done
No real phone or screen reader pass; no CPU x4 timing of a point drag (each frame redraws up to 30 springs).

## Review round 1 (2026-12-17): BLOCK (shared verdict), fixed
Must fix: the lsrl slope hint said the formula is on the reference sheet; it is not (authoring guide), and the hint now
says what b = r · sy ÷ sx means and that it is not on the sheet. Should fix, done: the residual plot carries thin lines at
plus and minus s with their labels; the 20% sentence above says it holds after a drag, not for the shipped data.
