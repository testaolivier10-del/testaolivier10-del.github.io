# Tools v2: Calculus Cross Product Lab (brief and build notes)

Status file for `collegecalculus/tools/cross-product-lab.html` (chapter `three-dimensions`, topic `cross-product`; the plane problems belong to `lines-planes`). Premium. Standard: `docs/tools-v2-standard.md`; plan and
evidence: `docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed 2026-12-30: PASS.

## The one main idea
**The product stands at a right angle to both vectors, its length is the area between them, and the order picks the side.**

## Why students struggle
- Barniol and Zavala 2013 (opened again 2026-12-30, read through a summary): 423 physics students. 77% computed a cross product from its parts, but only 57% knew it as a vector at a right angle and 57% found its size from the angle.
- Right hand rule study, arXiv 1507.02364 (opened again, through a summary): 27 physics students interviewed. Swapping the two vectors was the most common mistake they did not notice; awkward directions made it worse.
- Both are physics students, not calculus students, so the evidence is fair, not strong. The tool aims at what they lacked: direction, order and area, not the determinant.

## Rule 10
- (a) CalcPlot3D, Vector Explorations, Cross Product (driven 2026-12-30: one vector dragged from the y-axis to 138.5°, the arrow went down). GeoGebra psMTGDgc, Cross Product and Area (opened; its flat view shows, its 3D view needs
  WebGL, so not driven). Math Insight did not load again; a page of Mount Royal University was opened, only its text shows (an old applet).
- (b) Smart: a flat pad to drag on beside the space; a switch for the order; the flat parallelogram with its area beside the arrow; two colors for the two sides of the plane.
- (c) To fix: CalcPlot3D colors the whole plane, not the parallelogram, so the length has nothing to be compared with; nothing says why the arrow went down; no hand; in GeoGebra a point must be clicked twice to change its height.
- (d) Ours stretches exactly the parallelogram, gives it and the mast one number, and shows a real right hand that curls from the first vector to the second, seen from the same place.

## The design
- A camp site: a deck with a meter grid, two poles from one ring (a orange, b blue), a cloth between them on legs, its shadow, and the product as a violet mast. The cloth is violet on the mast's side and sand on the other.
- Beside it: the cloth laid flat on squared paper with base and height, and a drawn right hand. On a phone both sit under the camp.
- Main control: the tip of b (knob, keys; half steps, so numbers stay readable). Quiet: case, From above, Undo, Swap the order, Raise and Lower b. The camp turns by hand.
- Moves: the cloth stretches, the mast grows, shrinks to nothing on one line and comes out on the other side; a swap pulls it through the cloth while the hand turns over; clouds, grass and the folds of the cloth move by themselves.
- Five cases: right angle, almost in line, tilted cloth, triangle (the notes' P, Q, R: 3.54), plane through three points (its equation follows the pole).
- Under the picture: the whole computation in numbers, and two plain sentences that say what the last move did. Behind "?": formula, hand rule, length, plane, dot or cross, what is simplified.

## Test yourself (seeded, no limit; more than 150 different problems of each kind in 1,500 seeds)
Which way does it point (from the picture, or products of i, j, k); how long is it (length, area, or the angle from the length; typed); compute it (three parts, each checked); find the missing number (by the right angle, without a
determinant); change the vectors (b × a, 3a × b, a × (b + 2a), (a + b) × (a − b)); area of a triangle; equation of a plane (any equal form). Mast, flat cloth and hand come after the answer. `?seed=4242&type=plane` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.crossProductLab`. Simplified: the mast has its own scale (an area of 1 is 0.26 units long), since an area and a length cannot be compared; the cloth does not sag. Both are said on "?".

## Checks run (2026-12-30)
- Node test: all 11,830 settings of Explore against the definition of the product (n · x is the determinant of a, b, x), base times height, the turn seen from above, every sentence and formula read back; 250 problems of each kind solved
  again another way (Heron, turn angle, points put into the plane); planted mistakes. A longer run of 8,400 other problems: 0 disagreements.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 3,724 drawn states at 320 to 1920 and 844 by 390, light and dark: no label over another or over the knob, no sideways scroll, no console errors.
- By script at 1440 and 390: b carried most of the way around a, swap, From above, Undo, keys, turn, a wrong and then a right typed answer, motion off. Looked at 390, 768, 1024 and 1440, light and dark, next to the flagship.
- Frames without a graphics chip, on a busy machine: 33 ms while dragging at 1440 (95th percentile 67), 17 at 390.

## Independent review, 2026-12-30: PASS
- Driven at 1440 and 390 light and 768 dark: pole b carried around a (the drag never stopped), swap, every case, all seven problem kinds wrong then right. The picture stands next to the flagship; the drawn hand is a right hand in both orders.
- Fixed: the frame's 62% scroll box for the question under 1000 px is off, so Check cannot hide in it.
- 4,000 problems of each of the seven kinds solved again from the words with own code, the plane answer typed as minus three times the equation: 0 disagreements.
- Opened (page summaries): Barniol and Zavala (423 students, 77%, 57%, 57%) and arXiv 1507.02364 (27 students, swapped order the most common uncorrected error). Both match.
- Not blocking: on a phone the first cue covers "From above" until the first touch. The two existing tools were not used again by the reviewer.

## Open
- When the mast points almost straight at you (From above) it is only a point; its name and the hand still say which way it goes.
- On a phone the first cue covers part of the buttons above the picture until the first touch.
