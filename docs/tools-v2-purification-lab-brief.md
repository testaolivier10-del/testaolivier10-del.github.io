# Purification Lab (Biochemistry, `purification-lab`)

Premium, chapter *Purifying and studying proteins*. Topic `purification-tables`; it also carries
`protein-chromatography` and `protein-electrophoresis` problems. Built 2026-12-28 against
`docs/tools-v2-standard.md` and `docs/scene-fx.md`.

**The one idea.** Each step picks a property your enzyme has and the others lack, and trades yield for purity.

## 1. Rule 10, parts a to d: the best existing versions

**(a) Opened and used.**

| Tool | What it is | Driven |
| --- | --- | --- |
| LabXchange / Amgen, *Purifying Protein by Column Chromatography* | a drawn bench with a chromatography column, binding / wash / elution / equilibration buffers, vortex, microcentrifuge and a waste jar; a lab-notebook rail with Context, Materials, Predictions, Protocol, Results, Reflection, Summary, and three difficulty levels | opened, level chosen, Context and the bench read, the protocol list opened |
| LabXchange / Amgen, *Running a Protein Gel* (SDS-PAGE) | the same engine for a gel: heat block, four P-pipettes and tip boxes, power supply, ladder and four cell cultures | opened, level one started, Context read, Protocol stepped into (6 steps, 12 lettered sub-steps for step 1) |
| NC BioNetwork, *Chromatography* e-learning | a narrated slide course ending in a gravity column run with a lab notebook you fill in | opened, name step skipped, driven through the opening slides and the "two main types" fork |

**Could not be opened, and why.** The simulator the research names, *Protein Purification* (amser.org/g20243,
which redirects to `agbooth.com/pp_java/ProtLab.html`), is unreachable: this session's network policy refuses
`amser.org` and `www.agbooth.com` from both the shell and the cloud browser (HTTP 403 at the proxy). It is also a
Java applet (`/pp_java/`), which no current browser runs, so even reachable it could not have been driven. The
**CHROM / AppletChrom** applet (`chem.uoa.gr/applets/AppletChrom/`) and the Usher *J. Chem. Educ.* 2012 ion-exchange
applet are Java applets for the same reason. LearnSci's *Ion exchange chromatography* LabSim is behind a demo
request, so only its product page and the screenshot on it could be seen (a line-drawn column with "i" hotspots and
a NEXT-step instruction panel).

**(b) Smart, and taken.** The LabXchange bench is a *bench*: real glassware and instruments drawn in place, so the
student knows what they are looking at before reading anything — ours keeps a drawn column, buffer bottle, collected
tubes, beaker and spun tube. Its lab notebook keeps the reasoning (Predictions, Reflection) beside the doing. Its
difficulty levels let the same simulation serve a beginner and someone who has done it. The NC BioNetwork course
makes you record observations rather than watch. LearnSci's stated outcome — *predict binding or elution from pI and
pH* — is the right thing to assess, and we assess it.

**(c) Confusing, missing or annoying, and fixed.** All three teach the *procedure*, not the decision. In the
LabXchange column simulation the method, the buffers and the order are fixed: there is nothing to choose, so nothing
to get wrong and nothing to compare. Step 1 of the gel protocol is twelve lettered sub-steps to move 30 µL, which is
pipetting practice, not purification. Neither one ever shows a purification table, a yield, a fold or a specific
activity — the three numbers the course's topic is about. The NC BioNetwork course gates NEXT on narration and opens
with several slides of text. None of them lets you pool fractions yourself, so the trade at the heart of the subject
(wide keeps the enzyme and the junk, narrow is purer and throws enzyme away) never happens.

**(d) What ours does better, in one sentence.** Ours makes the student *choose* the step and *pool the fractions
themselves*, and fills in the purification table and the gel from that choice, so yield, purity and fold are the
consequence of a decision instead of a worked example.

## 2. What it is

**Explore, tab 1 "Run a step".** A bench on the left and the trace of what came off on the right.

- Pick one of four steps: **Salt cut** (how easily it falls out of solution), **Ion exchange** (net charge),
  **Size exclusion** (the size of the folded protein), **Affinity** (the His tag). Ion exchange adds two chips
  (negative or positive beads) and a pH knob on the picture.
- The column runs: colored bands walk down the bed, a drop falls from the tip, the tubes fill, and the trace draws
  itself left to right.
- Drag the two amber ends of the bracket over the slices to pool them (or press anywhere on the trace, which moves
  the nearer end). A pill reads *Pooled 10–16: 91% of the enzyme, 34% pure*; the pooled tubes turn amber.
- **Keep this step** adds a row to the purification table under the picture. Up to four steps.
- The cause line under the picture is the chain: *Ion exchange: net charge → kept 91% of the enzyme + 34% pure →
  ×1.33 this step*.

Before anything is picked, the bench holds a flask of the crude extract with its proteins drawn — one green among
many — and the right panel shows what is in it by weight, with the enzyme's 3% called out, and *800 mg of protein,
2,400 units, 3.00 units/mg*.

**Explore, tab 2 "Gel and table".** An SDS-PAGE slab with a ladder, the crude extract and one lane per step kept,
every band named at its mass on the right, the enzyme green. The full purification table sits under it.

**Test yourself.** Eight kinds, each generated endlessly and each with its own figure on the stage:

| Kind | What it asks | The figure |
| --- | --- | --- |
| Fill in the table | a missing units/mg, yield or fold | the table, big, with the cell marked |
| Absorbance to units | the Beer-Lambert route to units/mL | a cuvette in the beam and the absorbance climbing |
| Read the table | what a step's two totals mean | the two rows |
| Choose the column | the beads and the pH, from two pI values | net charge against pH for both proteins |
| Read a size column | a mass from a calibration | the column beside the log(mass) line |
| Read a gel | a mass, or the subunits from three measurements | the gel beside the line, or three lanes |
| Pool the fractions | hit a yield and a purity on the real stage | the apparatus and the trace |
| Plan the steps | overall yield over several steps, or the best second step | the route, with the enzyme left drawn |

## 3. The model and where the numbers come from

`BchMath.purificationLab` (`biochemistry/assets/tools/math/purification-lab.js`), pure functions, no DOM.

- **The cast.** Twelve proteins with their published subunit mass, native mass and pI: the proteins sold as gel
  filtration and isoelectric focusing calibration standards (Cytiva and Bio-Rad kits). Named in "?" with the warning
  that a reported pI moves by a few tenths between methods.
- **Three extracts**, each 800 mg of protein and 2,400 units in six proteins, so the crude row is 3.0 units/mg —
  the same crude row the notes' worked table uses.
- **Where a protein comes off.** Ion exchange: the wrong sign washes through (peak at slice 2), the rest come off
  over a salt gradient in order of |pI − pH|. Size exclusion: linear in log(native mass) between a void at slice 3
  and a total volume at slice 21. Affinity: the tag binds and comes off at slice 19, with 2% of everything else
  carried with it. Salt cut: a logistic in % saturation. Each protein is a normal curve over 24 slices, normalized,
  times the step's overall recovery (0.90, 0.92, 0.95, 0.85).
- **The table.** Pooled mg per protein is the sum over the pooled slices; units follow the enzyme's protein exactly;
  specific activity = units ÷ mg, yield = units ÷ 2,400, fold = specific activity ÷ 3.0.

**Behind "?", said plainly.** Two numbers are chosen for the tool and not taken from a source: the saturation at
which each protein falls out of solution (real values move with buffer, temperature and protein concentration, and
are not tabulated), and the share of each protein that leaves the column at all. Also stated: the enzyme keeps all of
its activity here, so yield and the share of the enzyme kept are the same number; each peak is one smooth hump; and
the gel loads the same mass of protein in every lane.

## 4. Checks

- `scripts/lib/biochemistry-tool-checks/purification-lab.mjs` rebuilds every step's 24 slices from its own
  formulas (its own normal curve, its own logistic) and rebuilds specific activity, yield and fold straight from the
  milligrams and the units, over all three extracts and every ion-exchange setting, then solves 300 seeded problems
  of each of the eight kinds a second way.
- `scripts/test/biochemistry-tool-purification-lab.test.mjs` (12 tests) checks the notes' own worked numbers come
  out: the 800/2400 → 60/1800 → 12/1500 table (3.0, 30, 125 units/mg; 75%, 63%; 10-fold, 42-fold), 0.80 units/mL from
  the absorbance problem, about 60 kDa from the size column and about 38 kDa from the gel; that a column never hands
  back more than it was given; that an exchanger holds what its beads attract at every pH from 4 to 10; that
  widening a pool never loses enzyme; forgiving input; the published masses and pI values; and that planted mistakes
  are caught.
- Driven in a headless Chrome at 390, 768, 1024 and 1440, light and dark: no console errors, nothing overflowing,
  both ends of the pool are real sliders that move with arrow keys, both extremes (one slice, all 24) behave, four
  steps stack and then stop, the gel and the table follow, the "?" sheet opens, a right pool is accepted. With
  reduced motion the picture is still and complete on the first frame.
- `node scripts/check-site.mjs` passes on every file of this tool.

## 5. Decisions made for the owner (also one line each in `docs/tools-v2-owner-log.md`)

1. **The enzyme loses no activity to unfolding.** Yield then follows the enzyme's protein exactly and every number
   in the table can be checked by hand. "Units down, protein unchanged" is still taught, as a *Read the table* kind
   in Test yourself, where the student has to name it.
2. **Four steps, then stop.** A fifth adds nothing but a smaller number; the cap makes the route the thing to think
   about.
3. **Affinity is offered on an extract with no tag**, where it does nothing. Letting it fail is the lesson that an
   affinity step needs something only your protein has.
4. **The ammonium sulfate midpoints are invented**, and "?" says so in those words rather than dressing them as
   data. Dropping the step would have cost the course's own salting-out content.
5. **The question's figure is on the stage, not in the side panel.** A six-column purification table does not fit a
   340 px panel, and the standard forbids hiding what a question needs in a scroll box.

## 6. Open

- `docs/biochemistry-needs-author.md` is untouched: nothing here is contested science.
- The pI values of conalbumin (6.0–6.6 across sources) and carbonic anhydrase are quoted to one decimal from the
  calibration-kit tables; a reviewer who prefers another table should change `PROT` and rerun the test, which pins
  six of them.

## Status

Built 2026-12-28. Waiting for the independent review.
