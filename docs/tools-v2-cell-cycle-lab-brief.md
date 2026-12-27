# Tools v2: Cell Biology Cell Cycle Lab (brief and build notes)

Status file for `cellbiology/tools/cell-cycle-lab.html` (Chapter 15, topic cell-cycle-checkpoints, Premium). Standard:
`docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built and reviewed 2026-12-27:
PASS (see Review).

## The one main idea
**Cyclin builds up until it throws a switch, and checkpoints can hold the switch.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Cell cycle checkpoints sketch, dmccreary biology (page read through a summary) | Cyclin curves beside a flowchart; buttons for DNA damage and a p53 mutation | Damage and a lost p53 as things to do | The cell itself stops, live, at a drawn gate; five parts, not one |
| LabXchange, factors that control division (its page only says it is a scrolling interactive) | Text and pictures by checkpoint | Nothing | The student acts |
| Cell Cycle Browser, PMC6214685 (page read through a summary) | Researchers' simulator with sliders for each species | Curves that run with the phases | No sliders to tune; one cause at a time |

## The design
- **Picture:** a ring road with three gates (DNA whole? CDK1 on? All attached?), the cell on it, and the same cell close up in
  the middle: growing, copying four chromosomes, packing, lining up, parting, splitting. Beside it twelve CDK1 pair with cyclin
  B, carry Wee1's phosphate and all switch on together; under them a graph of cyclin B and CDK1 activity runs with the cell.
- **Tab 1, Test the checkpoints:** break or mend the DNA, leave a chromosome loose or attach it, at any moment.
- **Tab 2, Break a part:** also tap p53, Wee1, Cdc25, the APC/C or cyclin B (then it cannot be destroyed).
- The cell can be dragged back through what happened, and on as far as its gates let it. It runs by itself; Pause is on the picture.
- Every part of the picture reads one state (`S.st`). `A` only eases it. The cause line names the stage or the stop.
- Behind "?": this cell now, the job of each part and what is seen without it, how to read the picture, what is simplified.

## Test yourself (seeded, no limit)
Where does it stop? (40 cases), Which part is broken? (from readings), What holds the kinase? (Cdc25 added to a sample), Add a
treatment (12), Repair or pause? (three dishes of yeast), Make it happen (12 tasks on the picture). After an answer the cell
does it. Readings are made up around the model. `?seed=4242&type=part` opens one.

## Model and accuracy
- 11, 8, 4 and 1 hours, as in the Chapter 15 notes. Cyclin B is made from late S; its amount is % of the usual peak.
- The switch: Wee1 blocks and Cdc25 frees the pairs, and active CDK1 turns Cdc25 up and Wee1 down (the feedback of published
  frog egg models, such as Yang and Ferrell 2013, PMC3728279). **The strengths are ours, not measured:** they are set so that
  activity stays under 8% of the cyclin and jumps when cyclin B reaches 100%.
- Broken DNA with p53 stops G1. In G1, S and G2 it shuts down Cdc25, with or without p53. A loose chromosome keeps the APC/C off.
- Without the APC/C: metaphase, sisters joined. With cyclin B that cannot be destroyed: sisters part, chromosomes stay packed.
  Wolf and others (PMC1500859, read through a summary) found this at about the usual amount; at about twice that the parted sisters stay at
  the middle, and at 3 to 4 times the cells look stopped in metaphase. Said behind "?".
- Said behind "?": without p53 the G2 stop does not last; cells slip out of a long mitosis; a loose chromosome is strictly prometaphase.

## Checks run (2026-12-27)
- All 128 set-ups, and DNA broken in G2, against the notes' gates written as plain logic; the switch against a Runge-Kutta solver;
  300 seeded problems of each type solved again, and all 128 set-ups graded for every task.
- Playwright (Chromium): a real drag past a shut gate, back and by keys; 70 quick random changes; one wrong then right answer for
  each type at 390 and 1440 light (one problem also dark at 390); first views at 320, 360, 390, 768, 1024, 1280, 1440, 1920 and 844 by 390, with no
  sideways scroll; 1440 dark; reduced motion (one press, one stage). No console errors. By eye beside the Membrane Potential Lab.
- Drawing one frame takes about 2 ms at 1440. Frame rate was not measured fairly: the machine was busy with other builds.

## Open
- At 320 the "DNA whole?" label lies partly on the ring. On a phone on its side the picture is taller than the screen.
- No cover (`assets/covers/tools/cellbiology/` does not exist yet). No real phone, screen reader program or students.

## Review (2026-12-27, independent): PASS
Every single broken part alone, with broken DNA and with a loose chromosome was run in the model and compared with the Chapter 15 notes;
the stops agree. Wolf's paper was checked again; the other phenotypes were checked against the notes and general knowledge, not new papers.
Driven at 320, 390, 768, 1024, 1180, 1280 and 1440, light and dark. Fixed:
- "Which part is broken?" with Wee1 lost showed two finished daughters beside a table that said prophase; it now opens in prophase. The age
  on the picture (23 h) disagreed with the text (39 hours), so it is hidden there; no P is drawn when the table says there is none.
- "What holds the kinase?" named lone cyclins "CDK1" and gave CDK1 as up to 103% of its highest; both fixed, and cyclin B is named.
- Test yourself between 1000 and about 1360 px wide squeezed the switch until its labels lay on each other; the layout is new there.
- "?" said that sisters reach the poles with a moderate amount of stable cyclin B; it is about the usual amount. It now also says that the
  small cell without Wee1 is what fission yeast shows, and that human cells have three kinds of Cdc25.
- The words "trips the switch" no longer lie on the curves; the buttons no longer touch at 320.

## Files
`cellbiology/assets/tools/cell-cycle-lab.js`, `.css`, `math/cell-cycle-lab.js` (`CelMath.cellCycleLab`),
`cellbiology/data/tools/cell-cycle-lab.json`, `scripts/lib/cellbiology-tool-checks/cell-cycle-lab.mjs`,
`scripts/test/cellbiology-tool-cell-cycle-lab.test.mjs`.
