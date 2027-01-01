# Two Signal Lab (Immunology, Premium): brief

Built 2026-12-31 against `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map) and the course rules in
`docs/college-courses-3-tools.md`. Plan entry: `docs/college-courses-3-tools/immunology.md`, pick 2 (Premium).
Slug `two-signal-lab`; topic `costimulation-cd28`, also listed on `ctla4-pd1-anergy` and `checkpoint-inhibitors`.
Files: `immunology/assets/tools/two-signal-lab.js` and `.css`, `immunology/assets/tools/math/two-signal-lab.js`
(`ImmMath.twoSignalLab`), `immunology/data/tools/two-signal-lab.json`, the validator
`scripts/lib/immunology-tool-checks/two-signal-lab.mjs`, the test
`scripts/test/immunology-tool-two-signal-lab.test.mjs`, and one entry in `immunology/data/pages.json`
(`"premium": "tools"`).

**The one idea.** Signal 1 says what. Signal 2 says dangerous. The same peptide without signal 2 does not leave the
T cell where it was: it silences it.

## Rule 10: the best existing versions, opened and used

a, b, c. Opened in the cloud browser by this builder.

1. **Homo Deus Lab, "T-Cell Activation & Clonal Expansion"** (`homo-deus-lab.pages.dev/lab/immunology/t-cell-response/`).
   Applied every preset, including "T-Cell Anergy", and moved all four sliders. *Smart:* named real cases with
   citations, three "challenges" that set a goal, and one picture that carries antigen, costimulation and IL-2 at
   once. *To fix:* its model is `activation = signal1 x signal2 x signal3`, so anergy comes out as a red warning line
   and a smaller burst (its anergy preset reads "Peak expansion 400" against 1,600) rather than a cell that is
   afterwards deaf; the picture is coloured bars and a log line with no cells; readouts print `5.00e-2`; and the
   toolbar covers the x axis labels.
2. **Homo Deus Lab, "Autoimmune Threshold & Tolerance Breakdown"** (opened from the same catalogue). *Smart:* a
   balance beam makes a threshold visible at a glance. *To fix:* arbitrary units throughout, and readouts in
   exponent form.
3. **heyprof** has 1,138 public apps and none on costimulation (the plan searched the catalogue; this builder found
   none either). So (a) is two adjacent tools, not three on the concept, and that is said here rather than hidden.

**Nearest on LevlPrep** (opened): Cell and Molecular Biology `signaling-lab` (turn a step off or lock it on, read the
order from double mutants) is the nearest shape, but it is one cell's pathway, not two cells deciding together. A&P
`pathways` steps a named sequence. Nothing on the site has two cells and a decision that depends on both.

d. **What ours does better:** two thresholds and a clock instead of a product, so signal 1 alone is drawn as what it
is, a cell that is silenced and cannot answer both signals two days later; and the brakes are drawn where they act,
CTLA-4 taking the B7 off the other cell in the node and PD-1 damping the effectors in the tissue.

## What is on the screen

- **The picture.** The paracortex of a lymph node: a dendritic cell with its veils (violet forks are peptide on MHC,
  orange bars are CD80 and CD86, up only once it has sensed a microbe), one naive T cell (green knobs CD28, red
  knobs CTLA-4 once it is up, blue dots IL-2 leaving, a clone that grows around it), and a tissue cell or tumour cell
  that shows the same peptide and never any B7 (purple bars are PD-L1). A silenced cell goes grey and is crossed out;
  a cleared cell is left as a broken outline with its pieces.
- **The graph:** the copies of the IL-2 message in that T cell, hour by hour for a week, with the course notes' two
  steady numbers (144 and 1,732) drawn as faint reference lines, and the moments marked: it starts, silenced,
  CTLA-4 is up.
- **The one main control:** how much microbe the dendritic cell has sensed, dragged from nothing to a microbe. The B7
  on its surface follows it, and so does everything else.
- Secondary: the time (a point dragged along the graph, or Play the week) and six cases.
- **Under the picture:** one or two plain sentences (`K.cause().say`), and a takeaway when a run ends.

## The model (`ImmMath.twoSignalLab`)

Signal 1 is the peptide; signal 2 is the share of CD28 filled, `L / (L + 4 µM)`. The cell starts only if both clear
their thresholds inside one contact of 18 hours; signal 1 alone sets an anergy flag that never clears, so a second
meeting with both signals gets nothing. The IL-2 message is stepped every quarter hour from
`dC/dt = production - ln2 / half-life x C`, with production and half-life both rising as CD28 fills: 200 an hour with
a half-life of 0.5 h on signal 1 alone (144 copies) and 600 an hour with 2 h once CD28 is in (1,732 copies), the
notes' twelvefold. CTLA-4 reaches the surface a day after the start and divides the free B7 down, so CD28 empties
while CTLA-4, ten times tighter, still holds what is left. Effectors leave at 72 hours; the tissue they reach shows
PD-L1, which slows the killing, and a PD-1 blocker gives most of that back.

Sourced: the two signal rule, what CD28 adds, the IL-2 worked problem, Jenkins and Schwartz 1987, CTLA-4's timing and
its stripping of CD80 and CD86, PD-1's phosphatase, PD-L1 rising with interferon gamma, and the first approvals of
the checkpoint inhibitors are the course notes (*Costimulation and CD28*, *CTLA-4, PD-1 and anergy*, *Checkpoint
inhibitors*). The two Kd values the tool computes with were measured by surface plasmon resonance at 37 °C: soluble
CD80 bound CTLA-4 at 0.42 µM and CD28 at 4 µM, with very fast off rates (van der Merwe, Bodian, Daenke, Linsley and
Davis, J Exp Med 1997;185(3):393, opened by the builder; the notes' "0.4 µM and 4 µM" check out).

Chosen, not measured, and said so on "?": the two thresholds, the 18 hour contact, how fast CTLA-4 takes the B7 away,
the division time and the contraction, and how much a PD-1 blocker gives back.

## Test yourself (7 kinds, all generated)

`cases` (the notes' three cases, generated fresh, and the validator checks the model agrees with the key),
`il2` (the steady state rule, both ways round and as a fold), `ligand` (who gets the B7, from `L / (L + Kd)`, including
the notes' falling ligand), `brake` (which brake, where, how, and which partners), `effector` (why a killer needs no
B7), `anergy` (the notes' three clones: anergic, exhausted or still naive), `tumour` (the notes' three invented
samples, including the one with no beta-2 microglobulin). 35 to 277 different problems per kind in 400 seeds.
No question picture shows the answer to its own question: the first draft of `ligand` drew the two occupancy curves,
which a student could read the answer off, and it was replaced by the contact itself with the two Kd values labelled.

## Care taken (course rules)

Every T cell, tumour and patient is invented and the tool says so. No dose, no schedule, no advice: the "?" sheet
says that what a person should be given, and when, is a question for a doctor, and the test checks that no text
anywhere reads as advice. The checkpoint inhibitors are named only with their first approval and their target, with
the dates from the notes (ipilimumab 2011, pembrolizumab and nivolumab 2014, atezolizumab 2016, relatlimab 2022).
TGN1412 is not in the tool: it is a real harm to six named men, and the notes carry it.

## The builder's check

- Shots at 390, 768 and 1440, light and dark, plus 1024 by 768 and a phone on its side (844 by 390). Labels readable
  at every width; on a narrow stage the cells' name pills drop their second line and the value tag drops its number
  so that nothing is cut; the tag moves to the other side of the knob at the ends of the track.
- Driven: both ends of the dial, all six cases, every hour of the week, Play, keyboard on both knobs, all seven
  question kinds, a wrong answer then a right one, "?" and the tour. **No console errors at any width, nothing
  overflowing the stage.**
- Reduced motion: a still, complete picture.
- `node --test scripts/test/immunology-tool-two-signal-lab.test.mjs`: 11 tests pass.
  `node scripts/check-immunology-content.mjs`: 0 failing.

## Decided for the owner (also one line each in `docs/tools-v2-owner-log.md`)

- The plan's fifth and sixth cases (a tumour showing PD-L1, then the same with a blocker) are two separate presets
  rather than a switch, so that the two can be compared with one tap each.
- The plan asked for signal 1 from a fixed antigen-presenting cell and signal 1 from healthy tissue as two cases.
  They are the same case in this model (a cell with no B7), so one of them became "Silenced, then both signals",
  which is the half of the Jenkins and Schwartz result that the picture can actually show.
- The IL-2 message is integrated hour by hour rather than jumping to its steady number, so the graph shows the rise
  and the fall. The steady numbers the notes work out are drawn as reference lines, and the test pins them.

## Independent review, 2026-12-31 (reviewer did not build it): PASS, no fixes needed
Driven as a new student at 320, 390, 768, 1024, 1280, 1440 and a phone on its side, light and dark, with motion off: the dial to both ends, all six cases played through the whole week, the time handle, and all seven question kinds at 390, 1024 and 1440. No page or console error at any width, nothing scrolls sideways, the two numeric kinds have Check on the first screen everywhere, the five choice kinds answer on a tap, and with motion off Play steps the week instead of running it.

**Model and problems redone.** All seven kinds were generated 600 times each (4,200 problems) and re-solved from the words alone with the reviewer's own code: **0 disagreements** (the two numeric kinds re-derived from L / (L + Kd) with the right Kd for each molecule, and the three sample kinds re-decided from their own facts, including every tumour whose beta-2 microglobulin is broken). The numbers the brief rests on come out exactly: signal 1 alone settles at 144 copies, CD28 at 1,731, the fold is 12.0, and the Kd pair is 0.42 and 4 µM, so CTLA-4 is 70% filled where CD28 is 20%. Each of the six cases was watched through a whole week in the browser and each ends where the brief says: both signals climb and then fall as CTLA-4 strips the B7 (CD28 down to 26% by hour 143), signal 1 alone is silenced by hour 18 and gets nothing from a fully alarmed cell on hour 48, the effectors clear a tissue cell that never shows B7 on day 4.7, the tumour cell is still there at the end of the week, and with the PD-1 brake blocked it is cleared on day 4.2.

**Nothing found that needs fixing.** The care rules hold: every cell, tumour and patient is called invented, no dose or schedule appears, and the checkpoint drugs are named only with target and first approval.

**Sources to open.** None opened by the reviewer tonight (no page reads were available), so van der Merwe 1997 and the course notes are taken on the builder's word. The two Kd values are used consistently everywhere in the tool, and the IL-2 arithmetic matches the notes' own worked numbers.

**Not blocking, for a later round.**
- The first cue's bubble covers the top 10 px of the knob it points at (7 px at 1024). It is its own knob and it goes on first use, but it would be better clear of it.
- `ligand` gives 35 different problems in 600 seeds, `effector` and `anergy` 42, and in `effector` the right answer is always the same sentence (shuffled among four). The brief says 35 to 277; it is the thin end of "endless".
- At 1024 by 768 a `tumour` question leaves 64 px of its options below the fold, under the frame's "More below".
- On the graph, "it starts" and "CTLA-4 is up" sit close together near day 1 and the second label runs over the top gridline.

## Not done, and what a reviewer should look at

- No signal 3: which kind of effector the cell becomes is its own topic, and "?" says so.
- The clone is drawn as up to eight cells around the one that started; the real count is on its pill and in the
  cause line.
- The tissue cell is always an infected one showing the same peptide. A self peptide on a healthy cell is covered in
  Test yourself (`cases`), not in the picture.
- No accuracy check by a second reader yet: the immunology and the two brakes want one.
