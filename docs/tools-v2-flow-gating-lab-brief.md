# Flow Gating Lab (Immunology, sixth tool, Premium)

Built 2026-12-31 under `docs/tools-v2-standard.md` and pick 6 of `docs/college-courses-3-tools/immunology.md`. Topic `flow-cytometry`; also
`t-cell-assays`, `scid-t-cell-defects`.

**One idea.** A percentage means nothing until you say what it is a percentage of.

Files: `immunology/assets/tools/flow-gating-lab.js` and `.css`, `immunology/assets/tools/math/flow-gating-lab.js`, `immunology/data/tools/flow-gating-lab.json`,
`scripts/lib/immunology-tool-checks/flow-gating-lab.mjs`, `scripts/test/immunology-tool-flow-gating-lab.test.mjs`, the cover, one entry each in `pages.json` and `course-homes.json`.

## Evidence that students struggle
**Fair, and self-reported.** 69.7% of 33 students were not confident reading flow plots before a lesson ([JMBE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7386320)); in a course of 266 and 268 students
the part that goes from dot plots to a diagnosis needed more guidance ([Frontiers in Education 2022](https://www.frontiersin.org/articles/903732)). Confidence and instructor opinion, not scores. The pick rests on the second check:
a gate that is drawn shows the parent, which a sentence cannot.

## Rule 10: the best existing versions
a. **Opened.** The Cardiff and Swansea virtual flow cytometer: part 3 was run for the plan (2026-12-30); part 2 was opened 2026-12-31 and its first four screens clicked through (start, note, the marked photo of the machine, step 1), not
finished. Learn.Genetics' flow cytometry needs WebGL and did not run in the cloud browser. Floreada, a free tool for real files, could not be reached from the cloud browser. So one good teaching version was used.
b. **Smart, and taken:** choosing between plots of different patients, rather than reading one; starting from the machine, so that a dot has a source.
c. **Fixed here:** its plots are flat pictures, so nothing answers a moved gate; its corner percentages are printed on the picture that asks for them; the machine is a photo of closed boxes with eleven markers to click.
d. **Ours:** cells pass a beam and become dots, the student draws the gate, and the same cells are written as a share of the gate and a share of everything at once.

## The picture
The machine in section on a `LevlFx.canvas`: water squeezes the cells into single file, each lights up at the beam, and light goes to the forward and side detectors in proportion to that cell's own two readings. Cells look like their kind (lobes and
granules, kidney shaped nucleus, round nucleus) and wear a blue rim when the gate holds them. Beside it the first plot fills dot by dot; under it a plot of the gated cells only.
**Main control:** the gate (two corners, or a drag on the plot). **Secondary, quiet:** the line for positive, the second marker, and, only in their own samples, the control tubes and compensation. Five samples.

## The model (`ImmMath.flowGatingLab`)
- 1,200 cells a sample, drawn once from seeded clouds; every percentage is counted from the dots on the screen.
- Healthy blood gives 79% CD3, 52% CD4, 31% CD8, 12% CD19 and 9% CD56 of lymphocytes. All lie inside the ranges of [PubMed 1712687](https://pubmed.ncbi.nlm.nih.gov/1712687/) (opened), and a test holds them there.
- Doublets have about twice the area at a similar height: [a flow cytometry guide](https://biotech.ufl.edu/wp-content/uploads/2019/08/flow-cytometry-basics-guide.pdf) (opened).
- **Chosen, not measured:** where each cloud sits, its width, the size of the spill (18%), the brightness of the controls (60 and 130) and the line (400).

## Test yourself (eight kinds)
`parent`, `read`, `perul` (one number given is not needed), `which` (four plots drawn afresh, by T, B and NK cells or by CD4 and CD8), `pos`, `what` (read from two curves), `scatter`, `doublet`. Every kind has more than 100 different problems.

## Checks
9 node tests and the content check pass; 2,400 seeded problems solved again, the plots read from their dots by separate code. That test found two faults, both fixed: a rounded percentage whose honest answer was refused, and a few faint NK cells in a corner
the question called empty. Driven in the browser at 1440 and 390: corner dragged, a gate drawn, an empty gate, the line, arrow keys, six kinds answered wrong and then right. Looked at: 390, 768, 1440 in light and dark, 844 by 390, reduced motion. No errors, no sideways scroll.

## Weak points for the reviewer
- The evidence is confidence, not performance.
- On a phone, a new gate is drawn with the corners: a finger that drags the plot up or down scrolls the page.
- The gate is a rectangle; real ones are often drawn by hand.

## Independent review (2026-12-31): PASS
By an agent that did not build it, in Chrome at 390 (touch, light and dark), 844 by 390, 1024 (dark) and 1440, motion on and off.
- **Counts redone** with separate code: the gate, the corners and the five markers of all five samples; healthy lymphocytes 79, 52, 31, 12 and 9%, as "?" says.
- **4,000 problems, 500 of each kind, solved from their words and from the dots: 0 wrong keys.** The four plots were read by the corners alone: one fits each story, never two.
- **Fixed, rule 14:** while the plots filled dot by dot, the headings and the sentence already gave the final counts. They now count the cells that have passed.
- **Fixed, a picture that gave the answer's trap away:** in *Cells per microliter* the bars left out the share that is not needed. Before the answer they now show the machine's three bars, after it the blood's two.
- **Fixed:** "Show me how" framed the whole picture and not the corner it talks about; "that line" in the isotype sentence pointed at nothing; a gate "around the larger cells" held more pairs of stuck cells than monocytes in one sample; after a pulse question the picture now shows one cell beside two.
- Used: a corner dragged by mouse and touch, keys, all samples and tubes, compensation, the three steps of the tour, all eight kinds at three widths (wrong answers, then right or shown). Answers and Check on the first screen, no sideways scroll, no page error.
- Not blocking: the gate is a rectangle; "Which plot is which" has eight stories, with the dots drawn afresh each time.
- Not opened again (no web in this review): PubMed 1712687 and the doublet guide.
