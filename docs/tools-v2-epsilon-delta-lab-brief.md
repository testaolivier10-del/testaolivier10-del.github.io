# Tools v2: Calculus Epsilon-Delta Lab (brief and build notes)

Status file for `collegecalculus/tools/epsilon-delta-lab.html` (chapter `limits`, topic `epsilon-delta`). Free. Standard: `docs/tools-v2-standard.md`; plan and evidence:
`docs/college-courses-4-tools/collegecalculus.md`. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**The allowed error comes first; then you answer with a distance that keeps the curve inside it.**

## Why students struggle
- Adiredja 2016 (opened again, as a summary): 18 students interviewed; many shared the known trouble of putting x and δ before ε, most got the order right in at least one context. The paper
  names "ε is given" as the idea to build on. That is why the demand arrives by itself here and δ is the only thing you move.
- Beynon and Zollman 2015, ERIC EJ1082071 (opened again): 6 of 22 engineering students chose the right statement of what a limit says; many took a break in the curve as proof that there is
  no limit, hence the hole. Small samples. Neither study tried a tool, so that part is our judgement.

## Rule 10
- (a) GeoGebra mj2bXA5y (driven by the planner) and bxcbn6vz (Richeson; started and looked at 2026-12-30, sliders not dragged in this session).
- (b) Smart: two crossing bands; a line that says at once if this δ works; a jump and sin(1/x) as cases; a claimed L you can change.
- (c) To fix: ε and δ are two equal sliders side by side, so nothing says which comes first; where the curve escapes is not shown; bxcbn6vz opens on a wrong L (0, for 2x + 1 at 0) without a word.
- (d) Ours is an exchange: a demand arrives, you answer with one gate, and the exact piece of the curve that breaks the promise turns red.

## The design
- A pump on a bench. The curve is a steel cable behind glass, the allowed outputs a green channel, the inputs you offer an orange gate on a rail. The flow meter on the left shares the graph's
  height scale, so its float is the output and its green zone is the channel.
- One main control: the gate (knob, or either door anywhere along its height, or keys). Both doors move together. Quiet: which curve, Undo, "Ask for less error".
- Moves: a bead runs through the gate and the float and dial follow it; the channel narrows, then the picture moves in 10 times closer (after 3 and 6 demands); red parts throw sparks.
- Curves: the pump 5x − 4 at 5; √x at 4 (unequal sides); x² at 3; a hole; a jump claimed as 3; the pump with a wrong claim (22). In the last two the second demand has no answer.
- Under the picture: one or two plain sentences on what this gate does (`K.cause().say`).
- Behind "?": the definition, the numbers of this demand, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; over 200 different problems of each kind in 1,000 seeds)
Largest δ from a graph; largest δ by algebra (typed: `sqrt(10)-3`, `0.2/3`, three decimals); which δ work; a demand with no answer; δ in terms of ε (typed: `ε/5`, `e/5`, `3e/2`); put the proof in
order (one line does not belong); the square, M and δ = min(1, ?). A wrong number is tried on the picture: the gate opens to it. A δ in terms of ε is right if it keeps the promise
for every ε tried (a dense grid and the place where the cap takes over), so smaller choices count. `?seed=4242&type=terms` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model
`CclMath.epsilonDeltaLab`. Each side of a is monotone in every case, so L − ε and L + ε are turned back into inputs exactly; the largest δ is the smaller distance (it counts itself, since both
inequalities are strict). A claim exactly ε away is decided by the direction of the curve.

## Checks run (2026-12-30)
- Node test: every demand of Explore against a search by brute force, red parts against 2,000 inputs each, the notes' numbers, typed answers, 300 problems of each kind solved again, planted mistakes.
- `scripts/tools-v2/ccl-tools-sweep.mjs`: 3,276 drawn states at 320 to 1920 and 844 by 390, light and dark: no label over another or over the knob, nothing outside, no sideways scroll, no
  console errors. Mouse drag, left door, keys, Undo, all nine demands. Looked at 390, 768, 1024 and 1440, light and dark.
- Frames while dragging: 17 ms at 390, 17 (95th percentile 33) at 1440, without a graphics chip.

## Independent review (2026-12-30): PASS, after two small fixes by the reviewer
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. All six curves and four demands each were stepped through; the sentence matches the picture. All 15 rules hold.
- Model redone with separate code that reads the printed question and searches for δ: 2,000 problems of each of the seven kinds, 0 wrong keys. An exact answer cut short (0.187 for 0.1875) is answered with "Close. Give one more decimal", not a plain wrong.
- Fixed: a typed δ wider than the picture was drawn at the edge and labeled with the edge's number; the label now gives the typed number and an arrow. The x of the axis no longer sits under the δ label at the right end.
- Sources opened: Adiredja 2016 (18 students, "ε is given") and Beynon and Zollman 2015 (6 of 22). Both match.
- Sweep at 390 and 1440 after the fixes: 936 states, 0 problems. Not blocking: thin on a real phone and on a phone on its side; Largest δ from a graph has about 300 problems and the bound kind about 250.

## Open
- On a phone on its side the scene is taller than the screen; the first cue points at a part of the door that is on the first screen.
- Limits at infinity (M and N) are in the notes and not here.
