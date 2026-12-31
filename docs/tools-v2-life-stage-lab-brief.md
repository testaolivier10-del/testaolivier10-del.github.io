# Tools v2: Ecology Life Stage Lab (brief and build notes)

Status file for `ecology/tools/life-stage-lab.html` (chapter `life-tables-histories`, topic `leslie-matrix`, also `net-reproductive-rate`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 7. Built 2026-12-31; waiting for the independent review.

## The one main idea
**The stage with the most deaths is not always the one worth saving.**

## Why students struggle (check 1)
Thin. Nothing found measures students on matrix models. Near it: about 30% of 684 students read a life cycle drawing with one offspring as "all survive" (2024), and teaching notes for a loggerhead lab say the matrix algebra is new to students.

## Research (rule 10), in the cloud browser 2026-12-31
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| EcoEvoApps, Dynamics of Structured Populations. Set the births at age 2 from 8 to 1, opened the curves | Life cycle, matrix and λ together; the yearly factor settles onto a line at λ; stable shares as dashed lines | Eight number boxes; three unnamed ages; matrix and curves on separate tabs; negative eigenvector numbers; no way to compare two helps; no animals, no questions |

Not usable: another structured growth app (page gone), a CoCalc sea turtle worksheet (needs an account), the TIEE loggerhead lab (a spreadsheet, read only). So only one running tool was used.

d. Ours puts the help on a place in a turtle's life, and keeps the last λ of every place on one ruler to compare.

## The design
- **Picture:** beach to deep sea, five places. Turtles that die pale and sink, one in a light ring grows into the next place, a shrimp boat tows its net through the last three. Each place is drawn to its own scale; the signs hold the numbers.
- **Main control:** yearly survival (60 to 100%) of the chosen place, with a mark at 1987. The signs under the picture choose the place.
- **What moves:** λ on a ruler with a mark at 1, fifty years of turtles against the dashed years without help, and the changed boxes of the 7 by 7 matrix. A tap on a box says what it means and outlines its two places.
- **Second:** nets with a way out, the paper's plan for three stages at once.
- **What shows:** nothing 0.945; every egg lives 0.965; large juveniles from 68 to 77 pass 1; the nets 1.061.
- **Motion off:** each release shows the fiftieth year at once.

## Test yourself (seeded, no limit)
One year ahead, What one box says, Use λ, Too early or steady, λ from two stages, Compare two plans, What matters most. Invented turtles, and mice for short lives. `?seed=77&type=next` opens one.

## Model and accuracy
- **Rates: checked against the paper itself** (Crouse, Crowder and Caswell 1987, Ecology 68:1412-1423, a copy opened on a CUNY course page). Survival 0.6747, 0.7857, 0.6758, 0.7425, 0.8091; eggs 127, 4, 80; stages of 1, 7, 8, 6, 1, 1 and over 32 years. A second copy of the table (an R package) agrees.
- The matrix built from them agrees with the paper's Table 4 within 0.0003, and λ with its 0.945. The net plan is its Table 6 (0.80, 0.80, 0.85), λ 1.06.
- Invented: the 100 breeders at the start (the other numbers follow from the stable shares) and all animals in the questions.
- "?" says: the rates are old and local, no crowding, no chance, no forecast, and λ does not say what a change costs. It does not say that eggs do not matter.

## Checks run (2026-12-31)
- Node test: matrix, λ, shares and walks by separate code against the paper's numbers; sentences; 300 problems of each kind solved again from the words the student sees.
- Chrome: buttons and seven kinds of problem (blank, wrong, right) at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; motion off at 390 and 1440. No page errors, no sideways scroll, no sentence is cut. Touch drag, arrow keys on slider, signs and boxes.
  In 90 looks the signs agreed with the model. 60 frames a second at 390 on this machine when it was not busy. Looked at 390, 768 and 1440 in light and dark, 320, 1024 and 844 by 390.

## Open
- No real phone, screen reader or student. On a phone the matrix and the sentence are below the first screen.
- In the picture the sinking turtles show more or fewer deaths, not a count (said in "?").
- Growth is drawn up to 1.6 times the start and the graph stops at 1000%; a tag gives the number above that.

## Files
`ecology/assets/tools/life-stage-lab.js`, `.css`, `math/life-stage-lab.js` (`EcoMath.lifeStageLab`), turtle, hatchling and eggs in `eco-art.js` (shared), `ecology/data/tools/life-stage-lab.json`,
`scripts/lib/ecology-tool-checks/life-stage-lab.mjs`, `scripts/test/ecology-tool-life-stage-lab.test.mjs`, `assets/covers/tools/ecology/life-stage-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that did not build it, in Chrome at 390 (touch, dark), 768, 844 by 390, 1024, 1280 by 720 and 1440, motion on and off.
- **Model redone** with separate code (λ as the largest root of the determinant): 0.945 for 1987, 0.965 with every egg saved, 1.061 with the nets, past 1 at 77 of 100 large juveniles. 126 settings of Explore agree within 1e-12.
- **3,500 problems, 500 of each kind, solved from their words.** Three faults in the questions, all fixed:
  - *What one box says* offered a true sentence as a wrong choice ("90% of the young die each year" beside a box of 0.1), and "30% move to the next stage" when both juvenile boxes were 0.3. Now each choice is tested: exactly one is true.
  - *Use λ*, years ago: from 21 turtles the honest answer 196 was refused for the key 200. Counts under 100 are no longer used there.
  - *Compare two plans* gave births a higher elasticity than juvenile survival, which no life cycle can have. Now never.
  After that: 0 wrong.
- **Fixed, the overlap:** subadults and breeders lay three deep and were cut off at the right edge. Every turtle now gives way to the others, stays inside its place, and is drawn a little smaller as numbers grow (`shoal`). Turtles that sink or move up in their light ring may still pass over others for a moment.
- **Fixed:** the λ flag covered the number of a stage tried before; "1987" lay on the beach grass.
- "Show me how" (three steps, 390) and "?" (1440) opened and read: right place, right words, nothing cut off. Arrow keys on the slider and the signs, a tap on a matrix box, all seven kinds blank, wrong and right twice at three widths. Check on the first screen, no sideways scroll, no page error.
- Not blocking: at 844 by 390 the smallest matrix numbers are about 9 px.
- Not opened again (no web in this review): the 1987 paper and the R copy of its table.
