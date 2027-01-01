# Tools v2: Calculus Partial Slopes Lab (brief and build notes)

Status file for `collegecalculus/tools/partial-slopes-lab.html` (chapter `three-dimensions`, topic `first-partial-derivatives`). Premium. Standard: `docs/tools-v2-standard.md`; plan and evidence:
`docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**At one spot a surface has a slope for each direction; a partial derivative holds the other letter still.**

## Why students struggle
- Trigueros, Martínez-Planell and McGee (page opened again 2026-12-30, read through a summary): 26 students just past multivariable calculus. 19 took the total differential for a kind of slope or derivative. For the partial
  derivative as a slope and for the tangent plane the paper gives no counts. The planner's reading: many could read a partial as a slope; the tangent plane as a stand in for the surface was hard.
- So the tool goes past "a partial is a slope": which letter stays, signs from a map, both slopes together, and slope times step as a change of height, not a slope. The second study in the plan could not be read again.

## Rule 10
- (a) GeoGebra KMgEaph8, Contour Plots and Partial Derivatives (driven 2026-12-30: slider a from 1 to 2). GeoGebra uc5avdac, Visualizing Partial Derivatives (opened; its 3D view did not finish loading in the cloud browser, so
  only its start picture and its text were read). CalcPlot3D was driven for the tool before this one.
- (b) Smart: two arrows on the contour map that cross more lines where it is steep; one point to drag with both tangents and their slopes in two colors.
- (c) To fix: in the first the arrows carry no number and four rules about concavity come before the picture; in the second five switches and a crowd of planes and lines; neither says that the other letter stays.
- (d) Ours lets you walk one way at a time and shows the same ground from the side, so the held letter and the slope are both in front of you.

## The design
- Left, a model landscape on a bench: grass, contour lines, trees, cut earth, a hiker, and two paths under their feet, east (orange, y stays) and north (blue, x stays). Right, each path cut open and seen from the side, with the
  slope as a plank and one step of 1.
- Main control: the hiker (knob under their feet, the hiker, or arrow keys, which move one letter at a time). Quiet: landscape, From above, Tangent plane, Undo, Walk east, Walk north. The land turns by hand.
- Moves: the hiker walks, both cuts change with them; "From above" tilts the land until it is its own contour map; the board lies down on both slopes; a new landscape grows out of the ground.
- Six landscapes: the notes' hill, a pass, an even slope (slopes never change), a long ridge (east always 0), a twisted field (the east slope depends on y), rolling hills.
- Under the picture: the function, both derivatives with their numbers, the tangent plane when its board is on, and one or two plain sentences. Behind "?": a small step by slopes and in truth, how to differentiate, the plane.

## Test yourself (seeded, no limit; more than 150 different problems of each kind in 1,500 seeds)
Read the map (signs, steeper, fastest climb); slope from readings (typed, any fitting estimate counts); find the derivative (typed); slope at a point (typed); what does it mean, with units (seven invented stories, soil temperature among
them); a small step (typed); tangent plane (typed, any equal form). The ground appears after the answer. `?seed=4242&type=plane` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.partialSlopesLab`: each landscape is a typed expression with its two partials. No gradient and no slope in a slanted direction: "?" says they belong to the next course. Simplified: the land is drawn flatter than it is, while the
side views in Explore have equal units both ways, so a slope of −2 looks like −2.

## Checks run (2026-12-30)
- Node test: every spot Explore can show against slopes measured by small steps, the words, the plane, the contour lines; `surface()` of `ccl-solid.js`; 250 problems of each kind solved again from their words; planted mistakes. A
  longer run of 8,400 other problems: 0 disagreements.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 3,276 drawn states at 320 to 1920 and 844 by 390, light and dark: no label over another or over the knob, no sideways scroll, no console errors. The buttons are not in that sweep: measured
  apart at 641 to 1180, none over the side views.
- By script: drag from the side and from above, walk to the edge, keys, Undo, turn, a typed answer, motion off. Looked at 390, 768, 1024 and 1440, light and dark.
- Frames without a graphics chip, on a busy machine: 17 ms while dragging at 1440 (95th percentile about 100).

## Review (independent, 2026-12-30): PASS
- Slopes measured by small steps on the reviewer's own six landscapes at 2,646 spots (numbers, words, tangent planes, contour lines), and 28,000 problems (4,000 of each kind) solved again from their printed text: 0 disagreements.
- Fixed: contour lines that cross (rolling hills, twisted field) had small chipped corners where they meet; they now cross cleanly. "For one more extra car per minute" is now "for one more car per minute".
- Driven at 390, 768 and 1440, light and dark: the hiker follows the finger on all six landscapes; a walk and a drag go on when the line grows. Label sweep run again at four widths: 1,872 states, no problem.
- Trigueros, Martínez-Planell and McGee opened (page summary): 26 students, 19 took the differential for a slope or derivative, few saw the plane as a stand in for the surface.
- Not blocking: with the finger beyond the far edge of the land, the hiker waits at the nearest edge and can change edges when the finger goes on.

## Open
- `surface()` draws well: 900 faces, no holes; lines on it need a lift of about 0.1, or the faces cover parts of them (noted for tool 7).
- Seen along its slope the tangent plane is only an edge; turning the land shows it.
