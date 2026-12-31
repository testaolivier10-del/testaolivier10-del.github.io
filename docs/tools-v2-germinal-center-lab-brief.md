# Germinal Center Lab (Immunology, free): brief

Built 2026-12-31 against `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map) and the course rules in
`docs/college-courses-3-tools.md`. Plan entry: `docs/college-courses-3-tools/immunology.md`, pick 1 (free).
Slug `germinal-center-lab`; topic `somatic-hypermutation`, also listed on `germinal-centers`.
Files: `immunology/assets/tools/germinal-center-lab.js` and `.css`, `immunology/assets/tools/math/germinal-center-lab.js`
(`ImmMath.germinalCenterLab`), `immunology/data/tools/germinal-center-lab.json`, the validator
`scripts/lib/immunology-tool-checks/germinal-center-lab.mjs`, the test
`scripts/test/immunology-tool-germinal-center-lab.test.mjs`, and one entry in `immunology/data/pages.json`.

**The one idea.** Random change plus a contest for scarce antigen raises affinity. Neither half does it alone.

## Rule 10: the best existing versions, opened and used

Opened in the cloud browser by this builder (the plan opened them too; everything below was seen on screen, not read about):

a, b, c.

1. **heyprof, "Immune memory"** (`heyprof.app/en/demo/immungedaechtnis-kurve`). Ran the first exposure and the second,
   moved the speed slider, used the step controls. *Smart:* one clean axis in days, step by step playback with an
   "explain this step" button, and a first move that is obvious in a second. *To fix:* no cells at all, one unlabelled
   curve with no numbers on the y axis, nothing about where a better antibody comes from, and the control panel floats
   over the plot and covers its axis.
2. **Homo Deus Lab, "T-Cell Activation & Clonal Expansion"** (`homo-deus-lab.pages.dev/lab/immunology/t-cell-response/`).
   Applied the presets, read the readouts. *Smart:* named real cases with citations, and three "challenges" that give
   the student a goal. *To fix:* the picture is coloured bars and a log line, readouts print `5.00e-2`, the toolbar
   covers the x axis labels, and the headline "10,000x expansion" sits above a computed "Peak expansion 1,600".
   Its anergy preset is a red warning line and a smaller burst, which teaches the wrong thing.
3. **Nothing exists for the germinal center itself.** The plan searched heyprof's catalogue (1,138 public apps) and
   Homo Deus's five immunology sims and found no tool on affinity maturation; this builder found none either. So (a) is
   two near neighbours, not three on the concept, and that is said here rather than hidden.

**Nearest on LevlPrep** (opened): Microbiology `antibody-lab` (one lymph node, the IgM and IgG titers over days). It shows
*that* the second answer is faster and larger; it has one quality of B cell and no mutation at all. This tool is the other
half: inside one germinal center, where the better antibody comes from. Biology `hardy-weinberg` and Evolution
`beak-selection-lab` select on organisms, not on a receptor.

d. **What ours does better:** the student takes the antigen away and watches a crowd of B cells turn into a contest, with
the cells, the dendritic arms, the help and the deaths all drawn and moving, and with the affinity of the living cells
read from a model whose mutation landscape is the measured one.

## What is on the screen

- **The picture.** One germinal center cut open inside a follicle: a crowded dark zone on the left where cells divide
  (and pinch in two as they do), a light zone on the right with follicular dendritic cells holding antigen on long arms,
  Tfh cells with a dashed line of help to the cells that gathered most, macrophages at the rim full of what did not get
  help, and a ring of resting B cells pushed aside outside. A cell's colour is how tightly it binds (pale to deep teal);
  the violet pieces beside a light zone cell are what its receptor pulled off, `A / (A + Kd)` of what it could hold.
- **The graph** beside it: how much tighter the living cells bind, round by round, on log paper, with the middle cell as
  a line, the middle eight tenths as a band, and the ceiling as a dashed line. It is drawn only as far as the student has
  run, so playing the rounds reveals it.
- **The one main control:** how much antigen is left on the dendritic arms, dragged from almost none to flooded. The
  beads on the arms and the pieces each cell holds change as it moves.
- Secondary: the round (a point dragged along the graph, or Play), five cases, and "Another centre" (a fresh seed).
- **Under the picture:** one or two plain sentences (`K.cause().say`), never arrow pills, and a takeaway when a run ends.

## The model (`ImmMath.germinalCenterLab`)

Rounds of: every cell divides twice, each division drawing a Poisson number of mutations with mean `700 x 1e-3 = 0.7`;
then each cell gathers `A / (A + Kd)` and the best gatherers (with noise) fill the places that T cell help allows.
A cell's state is one number, how much tighter it binds than a naive receptor, as log10; `Kd = 40 nM / 10^g`.

Sourced: the V exon length and the AID rate, two divisions a round, 1,000 in and 1,000 of 4,000 picked to hold the size,
and the ceiling near Kd 0.1 nM are the course notes (*Somatic hypermutation and affinity maturation*, *Germinal centers
and plasma cells*). The naive clone at about 40 nM and the landscape each mutation is drawn from (of 1,272
single-nucleotide-accessible replacements, 400 lose at least 0.3 log10 of affinity or expression and 55 gain at least
0.3; best +0.91, worst -3.0; three or four good ones reach the top stratum) are *Replaying germinal center evolution on a
quantified affinity landscape* (PMC12258878), opened by the builder and checked number by number.

Chosen, not measured, and said so on "?": the quarter of mutations that are silent, the two in five that land in a CDR
(used only for the replacement against silent tallies), the noise in who is picked, the rule that a replacement costing
2 log10 or more is read as a spoiled fold (about 6% of replacements, the tail of the measured losses), the size of the
centre (400 cells, drawn as 30), and that a round is roughly half a day.

**What the model does, measured over five seeds each by the validator:** scarce antigen (1 nM) takes the middle cell past
ten times tighter and on towards the ceiling; flooded arms (10 µM) leave it where it started or slightly worse, because
nothing is sorted and most replacements make binding worse; no AID is exactly flat; no T cell help empties the centre
within a few rounds; a fading antigen climbs, and the climb gets steeper as it fades.

## Test yourself (7 kinds, all generated)

`grip` (who gathers more, from A / (A + Kd)), `hold` (the notes' worked problem: the share that holds the size, and where
a share takes the centre over rounds), `switch` (take AID, the help, or the contest away and say what the centre does;
the validator runs the model for each case and checks that the option marked right is what the model does),
`order` (the notes' p, q, s problem, generated fresh, with the four cells shuffled so the lineage has to come from what
they share), `trace` (replacement against silent, CDR against framework), `count` (how many mutations, at the AID rate and
at the background rate), `ceiling` (how far affinity can go, how many of the measured replacements improve, and why the
climb levels off). Each kind draws its own picture; none of those pictures shows the answer to its own question.
Every kind gives at least 30 different problems in 400 seeds (the test checks 82 to 400 per kind).

## The builder's check

- Shots at 390, 768 and 1440, light and dark, beside the flagship's: the picture fills the stage at each width, labels
  stay readable and none touch. 1024 by 768 and a phone on its side (844 by 390) were driven as well.
- Driven: both ends of the antigen drag, all five cases, every round, Play, keyboard on both knobs, all seven question
  kinds, a wrong answer then a right one, the finished card, "?" and the tour. **No console errors at any width.**
- Reduced motion: a still, complete picture (the canvas is kicked when the round changes, or the crowd would freeze at
  the first frame) and no lagging frame on a change.
- `node --test scripts/test/immunology-tool-germinal-center-lab.test.mjs`: 12 tests pass.
  `node scripts/check-immunology-content.mjs`: 0 failing.

## Decided for the owner (also one line each in `docs/tools-v2-owner-log.md`)

- The fifth case in the plan was "a late booster weeks on". It needs a second germinal center after a gap, which is a
  different model and a different idea; **"Antigen fades round by round"** took its place, because it is what the notes
  say really happens and it drives the one idea. The booster is named here for a later tool.
- The plan's separate "plenty" and "flooded" cases were merged into one. The model says they are the same story
  (above about 1 µM the contest stops sorting and the middle drifts down), and two options that close together would have
  been a trick rather than a test.
- The centre holds 400 cells, not the notes' 1,000, so that the whole run is rebuilt inside a frame while the antigen
  knob is dragged. The notes' 1,000 cell problem is still taught, in Test yourself.

## Independent review, 2026-12-31 (reviewer did not build it): PASS, after three fixes
Driven as a new student at 320, 390, 768, 1024, 1280, 1440 and a phone on its side, light and dark, with motion off: the antigen knob to both ends, all five cases, Play, the round handle, every question kind answered wrong and right, the finished card and the way back. No console or page error at any width, nothing scrolls sideways, and the Test yourself flow matches the map ("Next question", "Try this one again", Explore in the top bar). The multiple-choice kinds answer on a tap and the two numeric kinds have their Check on the first screen at every width.

**Model redone.** The run was re-read with the reviewer's own code over 25 runs (five cases, five seeds): every book-keeping invariant holds (daughters = 4 × the cells that came in, never more picked than places, dead = grown − picked, Kd = 40 / 10^median, the silent share and the CDR share of replacements inside their stated bands), and every behaviour the brief claims is there — scarce antigen reaches 2.5 log10 (about 350 times tighter, Kd 0.11 nM, at the stated ceiling), flooded arms drift slightly **down** (Kd 56 to 72 nM), no AID is exactly flat, no T cell help empties the centre, and a fading antigen climbs to about 1.9 log10. All seven problem kinds were generated 800 times each (5,600 problems) and re-solved from the words alone: after the fix below, **0 disagreements**.

**Three fixes made by the reviewer.**
1. **Play did nothing.** The button turned to Pause and the rounds never moved: the player handed back a fraction of a round each frame and the tool rounded it to a whole round before reading it back, so the step of about 0.03 of a round was thrown away every frame and the centre stayed at round 0 for ever (watched for 30 s at 60 fps). The player now keeps its own place between whole rounds (`rf`), and Play runs the ten rounds in about 11 s, with motion off stepping one round a press. **Other tools use `K.player` the same way and may have the same fault — `two-signal-lab`, `mhc-presentation-lab`, AP® Calculus BC `taylor-lab` and AP® Psychology `development` all round their value inside `set` and read it back in `get`. This is for the lead, not for this brief.**
2. The cause line said "nearly every cell gathered enough to be helped, whatever its grip" at a round where 1,200 of 1,600 daughters had just died, which the picture and the readout both contradict. It now says the cells still gather much alike, so which of them is helped is close to chance — true both in the first rounds and when the arms are flooded.
3. "How many times more tightly does cell C bind?" worked its key out from an unrounded Kd while printing the rounded one, so a problem could show "300 nM ÷ 13 nM" and call the answer 24 (it is 23.1; only the 4% tolerance saved the student). The Kd a cell is shown with is now the Kd the key uses (`snapKd`), and the worked solution's arithmetic is right. The validator was taught the same rounding.

**Sources to open.** None opened by the reviewer tonight (no page reads were available). PMC12258878 and the course notes are taken on the builder's word; the landscape numbers used in the model (1,272 replacements, 31.4% losing ≥0.3 log10, 4.3% gaining, best +0.91, worst −3.0) are consistent with each other and with what the tool shows, and the one claim that overstated them was fixed: a framework replacement is no longer called the "likeliest" way to spoil the fold (the notes say "often"), and "about ten replacements lose for every one that gains" is now "about seven", which is what 31.4 against 4.3 gives.

**Not blocking, for a later round.** The readout card floats over the top-left of the graph, which is the very thing the brief criticises in heyprof; the curve does not reach there in ten rounds, but it would read better below the plot or in its empty right half. The germinal center still shows one cell per light-zone slot and no cell returning to the dark zone, as the brief says.

## Not done, and what a reviewer should look at

- The tool does not follow a cell out to memory or plasma cells; that half is Microbiology's `antibody-lab`, and "?"
  says so.
- The light zone draws one cell per slot and does not show a cell going back to the dark zone; the crowd changes colour
  between rounds instead.
- No accuracy check by a second reader yet: the science and the two sources want one.
