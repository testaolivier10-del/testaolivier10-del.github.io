# Immunology (`immunology`, `imm`): tools plan

Planned 2026-12-30 under "Planner" in `docs/college-courses-3-tools.md`. Eight picks, of which the eighth (`elisa-lab`) was dropped on 2026-12-31. Rule 10 a to c is **done** for this plan: every tool named under "Opened" below was driven in the cloud
browser (`mcp__remote-browser__*`), not read about. Our own nearest tools were opened too, in a throwaway copy of the site with its own port, and are described from their screens.
The builder still writes a to d in the tool's own brief and may change a design here if a tool opened then shows something better.

Course rules from `docs/college-courses-3-tools.md` that bind every pick: invented patients only, no self diagnosis, no dosing, "?" says what is simplified, vaccine facts dated and
plain. Add to those: every Kd, rate and count in a tool is sourced on "?" or marked invented, and no tool names a real person's result as their own.

## Status (builder and reviewer: one line per tool)
| Tool | State |
| --- | --- |
| 1 `germinal-center-lab` (free) | Built 2026-12-31. Independent review 2026-12-31: **PASS** after three fixes by the reviewer (Play never moved the rounds; a cause line that the picture contradicted; a key worked out from an unrounded Kd). Model re-read over 25 runs and 5,600 problems re-solved, 0 disagreements: `docs/tools-v2-germinal-center-lab-brief.md` |
| 2 `two-signal-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS**, no fixes needed (4,200 problems re-solved with 0 disagreements, every case watched through a week, the notes' IL-2 numbers and both Kd values reproduced): `docs/tools-v2-two-signal-lab-brief.md` |
| 3 `mhc-presentation-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** after one fix by the reviewer ("Run the day" crawled at about a hundredth of its speed); 3,200 problems re-solved with 0 disagreements, every route and knockout driven: `docs/tools-v2-mhc-presentation-lab-brief.md` |
| 4 `vdj-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **BLOCK** on rule 12 alone (the stage is flat boxes with empty bands: 86% of it two background colours before the first joint, against 25% for the Acid-Base Lab; redraw, do not rebuild). Four fixes made by the reviewer: a `tries` question whose words and key disagreed, rebuttals carried on right answers, the line announcing the joint 2 seconds before it was drawn, and a first cue covering the segments it points at. Model and all eight kinds redone over 2,400 problems, 0 disagreements: `docs/tools-v2-vdj-lab-brief.md` |
| 5 `transplant-match-lab` (Premium) | Built 2026-12-31. Independent review 2026-12-31: **PASS** (model and all eight kinds redone over 2,400 problems, 0 disagreements; the line never gives a verdict before the tests reach it; one fix by the reviewer: rebuttals carried on right answers): `docs/tools-v2-transplant-match-lab-brief.md` |
| 6 `flow-gating-lab` (Premium) | Built 2026-12-31, `docs/tools-v2-flow-gating-lab-brief.md`. Independent review 2026-12-31: **PASS** (4,000 problems solved again, 0 wrong; counts now keep pace with the dots) |
| 7 `avidity-lab` (Premium) | Built 2026-12-31, `docs/tools-v2-avidity-lab-brief.md`. Independent review 2026-12-31: **PASS** after the reviewer redrew the picture and fixed four kinds of question |
| 8 `elisa-lab` | **Dropped 2026-12-31**: its evidence is thin (one classroom report by the instructors, 64 AP® students, no scores; the topic study that carries the other picks does not list assays), and the plan already named it first to go. Not built; the pick below is kept as a record |

### For the next builder (the first builder's notes, 2026-12-31)
- **The forked adapter needed nothing.** `immunology/assets/tools/imm-tools.js`, `imm-tool-math.js` and `imm-plot.js`
  are a clean fork (only names differ from Microbiology's), and `ImmMath.register`, `ImmTools.mount`, `studioOf`,
  `record`, `T.dataTable` and `window.ImmGrade.readNumber` all work unchanged. `LevlKit2` and `LevlFx` are loaded by
  the page builder as soon as the tool's `pages.json` entry has `"studio": true, "kit2": true`.
- **The preview script did need fixing** and is fixed: it started from a Genetics chapter id (`mendel-probability`)
  and died on the missing `assets/path/immunology.json`. It now defaults to `b-cell-responses`, writes an empty path
  file first, and does not stop when `build-paths.mjs` trips over another unpublished course. Use
  `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-immunology.sh <chapter ids>` and serve that folder.
- **Screenshots:** the machine has no Playwright browsers (the download host is blocked) but it does have
  `/usr/bin/google-chrome`, so `chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })`
  works with the repo's own `playwright` package after `npm install`. Keep the scratch script outside `git add`.
- **Two kit things worth knowing:** `K.cue`'s `side` takes `above`, `below`, `left` or `right` (not `up`), and
  `K.drag(...).place(track, side)` is the only way to move its value tag, so call it again when the knob reaches an
  end of the track or the tag is cut off at the edge of the stage.
- The two built tools draw their scenes on a `LevlFx.canvas` over an SVG (the SVG holds the plot, its text and the
  background; the canvas holds everything that moves). With motion off, `FC.kick()` has to be called whenever the
  drawn state changes, or the picture freezes at its first frame.

## The picks, in build order

| # | Slug | Topic (also) | The one idea | Students struggle? | Teaches by doing? |
| --- | --- | --- | --- | --- | --- |
| 1, free | `germinal-center-lab` | `somatic-hypermutation` (`germinal-centers`) | Random change plus a contest for scarce antigen raises affinity; neither half does it alone | Strong | Strong |
| 2 | `two-signal-lab` | `costimulation-cd28` (`ctla4-pd1-anergy`, `checkpoint-inhibitors`) | Signal 1 says what, signal 2 says dangerous; the same peptide without signal 2 silences the cell | Strong | Strong |
| 3 | `mhc-presentation-lab` | `class-i-presentation` (`class-ii-presentation`, `mhc-restriction`, `mhc-class-i-ii-structure`) | Where a protein was made decides which class carries it, and the groove decides which pieces fit | Strong | Strong |
| 4 | `vdj-lab` | `rag-recombination` (`vdj-gene-segments`, `receptor-diversity`) | Choice makes thousands, the ragged seam makes the rest, and two joints in three are unreadable | Strong | Strong |
| 5 | `transplant-match-lab` | `hla-matching-crossmatch` (`hla-genetics`, `graft-rejection`) | A match counts genes, a crossmatch looks for antibody, and only the second can stop an operation | Strong | Strong |
| 6 | `flow-gating-lab` | `flow-cytometry` (`t-cell-assays`, `scid-t-cell-defects`) | A percentage means nothing until you say what it is a percentage of | Fair, self-report | Strong |
| 7 | `avidity-lab` | `affinity-avidity` (`antibody-isotypes`, `agglutination-precipitation`) | Affinity is one site; avidity needs two sites to reach two epitopes at once, so spacing decides it | Thin | Strong |
| 8, dropped | `elisa-lab` | `elisa-assay` (`monoclonal-polyclonal-antibodies`) | Coat with the opposite of what you are looking for, and read the plate against its own controls | Thin | Good |

If time is short, build 1 to 5. Drop 8 first, then 7.

**All eight:** the drawn scene is the main thing and a plot sits beside it with its dot or line on the picture's state (as `antibody-lab` does). Cells are drawn as cells, plates as plates.
Numbers below marked "computed" were run for this plan with the equations given.

## Evidence used across several picks

- **Parker and Zavala-Cerna, [What Don't You Understand?](https://arxiv.org/pdf/2605.00294)** (opened). 765 enrolments over three cohorts of an online immunology course at a medical
  school in Mexico, 139 questions, 90,090 attempts. First-attempt percent correct, lowest topics, **persistent in all three cohorts**: Germinal Center Reaction 53.9 / 47.0 / 61.5;
  Costimulation and the Two Signal Requirement 57.2 / 57.3 / 60.6; Immunological Barriers to Transplantation and Transfusion 63.5 / 58.5 / 62.6; Novel Immune Therapies 50.9 / 48.8 / 63.7;
  Innate Recognition 63.0 to 68.0; Response of Sentinel Cells 62.6 to 65.8. One cohort only: Generation of Diversity 67.8, Isotype Switching 65.0, T Cell-B Cell Collaboration 68.7.
  Caveat to state in every brief that leans on it: these are first-year and second-year medical students, not the college students this course is for, and the paper reports quiz scores,
  not interviews.
- **Stranford, Owen, Mercer and Pollock 2020, [Active Learning and Technology Approaches](https://pmc.ncbi.nlm.nih.gov/articles/PMC7232573)** (opened). Teaching experience, not measurement:
  the MHC "often comes out on top" when students and faculty name the hardest topic; V(D)J recombination is "frequently cited as one of the most difficult concepts"; T-B cooperation is
  "notoriously challenging"; a named misconception is that new class II molecules can form from chains inherited from different parents. Anecdotal, and the authors say so.
- **Frontiers in Education 2025, [instructor survey](https://www.frontiersin.org/articles/10.3389/feduc.2025.1639366/full)** (opened). 66 instructors on Likert items, 50 open-ended:
  62% say students know about vaccines without understanding how they work, 40% the same for antibodies, 52% say students memorise for grades, 46 to 65% say students struggle with at
  least one level of systems thinking. Instructor opinion only.

## 1. `germinal-center-lab` (free)

**Evidence, strong.** Parker and Zavala-Cerna: the Germinal Center Reaction is the **lowest or second lowest** scoring topic in every cohort (53.9 / 47.0 / 61.5%), and Isotype Switching in
the germinal center appears too. Stranford: affinity maturation is the one process these authors act out with a whole-class candy relay, which is a sign that reading it does not land.
Against: no study opened measures *which* part students get wrong, so the tool's problems should cover the whole chain rather than one assumed error.

**Nearest LevlPrep tool, opened.** Microbiology `antibody-lab` (the lymph node and the IgM/IgG titer curves, dragged through days on a real titer scale). It shows **that** the second answer
is faster and larger; its model has one quality of B cell and no mutation at all. Ours is the other half: inside one germinal center, where that better antibody comes from. Nothing on the
site mutates a receptor and selects on it. Biology `hardy-weinberg` and Evolution `beak-selection-lab` do selection, on a population of organisms, not on a receptor.

**Opened, outside (rule 10 a to c).**
1. **heyprof "Immune memory"** (`heyprof.app/en/demo/immungedaechtnis-kurve`): ran first exposure, second exposure and "Different pathogen". Smart: one clean axis in days, a speed slider,
   step-by-step playback with a "explain this step" button. Missing: no cells at all, one unlabelled curve, nothing about where the better antibody comes from; the control panel floats over
   the plot.
2. **Homo Deus Lab "T-Cell Activation & Clonal Expansion"** (`homo-deus-lab.pages.dev/lab/immunology/t-cell-response/`): applied presets, moved every slider. Smart: named real cases with
   citations (yellow fever YF-17D, BNT162b2, HIV exhaustion), and three "challenges" that give the student a goal. Wrong for us: its picture is coloured bars and dots on a log axis, its
   readouts print "5.00e-2", and its sliders can be set so the stated headline ("10,000x expansion") disagrees with the computed "Peak expansion 1,600" shown underneath. A warning, not a model.
3. **heyprof "Antigen & antibody"**: drag an antibody onto an antigen, only the matching shape docks. Smart: the first move is obvious in a second. Too simple for college: fit is a shape, not a number.
   Searched the heyprof catalogue (1,138 public apps, 99 subjects) and Homo Deus's five immunology sims: **nothing anywhere covers the germinal center**, so (a) is two near-neighbours, not three on the concept.

**Picture.** One germinal center cut open inside a lymph node follicle: a dark zone of crowded dividing centroblasts on one side, a light zone on the other with follicular dendritic cells
holding antigen on long arms, Tfh cells between them, tingible body macrophages full of debris at the edges. Each B cell is drawn with its receptor and carries its own colour for affinity
(pale = weak, deep = tight). Beside it, affinity against round on a log scale, one line for the median of the living cells and a cloud for the spread.

**Main control.** **How much antigen is left on the follicular dendritic cells**, dragged from plenty to scarce. That is the one control, because it is what turns a crowd into a contest.

**What moves.** Cells divide in the dark zone (two divisions a round, with AID marks appearing on the receptor gene as they go), swim to the light zone, pull antigen off the dendritic arms
in proportion to their grip, show peptide to a Tfh cell, and either get help and go back round or die and are swallowed by a macrophage. The round number, the count and the median affinity
are read from the model as it draws.

**Presets.** Plenty of antigen (everyone survives, affinity hardly moves); scarce antigen (the contest, affinity climbs); no AID (a crowd that never improves); no T cell help / no CD40
ligand (the centre empties, as in hyper-IgM); a late booster weeks on, meeting a smaller and sharper clone.

**Test yourself.** Which of two cells gets the help, from the drawn grip; how many must be picked for the centre to hold its size (the notes' 25% at two divisions); what happens with AID off,
with help off, with antigen plentiful; put four daughter sequences in the order their mutations arose and say which helped (the notes' p, q, s problem, generated fresh); replacement against
silent in CDR versus framework; why a silent change can ride along. Problems are generated from the run, so every kind has as many as the seeds allow.

**Model.** One centre, rounds of (2 divisions, then selection). A cell's state is its affinity as log10 gain over a naive Kd of 40 nM. Mutations per division are Poisson with mean
`700 bp x 1e-3 = 0.7` (the course notes' V exon length and AID rate). Each mutation is silent with probability about a quarter, else drawn from the measured landscape: **31.4% of
single-nucleotide-accessible replacements lower affinity or expression by at least 0.3 log10 and 4.3% raise it, about ten deleterious per enhancing; the best available replacement is
+0.91 log10 and the worst -3.0 log10; three to four enhancing replacements reach the top stratum; affinity saturates about two orders of magnitude above naive**, all from
[Replaying germinal center evolution on a quantified affinity landscape](https://pmc.ncbi.nlm.nih.gov/articles/PMC12258878/) (opened; naive clone 2.1 binds at about 40 nM, a matured version
at 6.2e-11 M; median 5 mutations per cell at 15 days and 7 at 20 days; additive model mean absolute error 0.17 log10 for single mutants). Selection: a cell gathers antigen in proportion to
`A/(A + Kd)`, and a fixed number of places are given to the best gatherers with a little noise. Simplified, and said on "?": one epitope, one Tfh pool, no spatial movement cost, no exit to
memory or plasma cells inside the run (that is `antibody-lab`'s half), the quarter-silent share is an assumption, not a measurement.

**Checked (computed for this plan.)** Running the above for 8 rounds, median log10 gain: at scarce antigen (1 unit) 0 -> 0.55 -> 1.25 -> 1.94 (seed 1) and 0 -> 0.48 -> 1.06 -> 2.46 (seed 2);
at plentiful antigen (1,000 units) it stays at 0.00 in both seeds; at flooded antigen (10,000) it drifts **down** to -0.36 and -0.42, because nothing is selected and deleterious mutations
accumulate. So the main control really drives the one idea, both ways, and the "no AID" preset is the flat control. The builder re-derives this with the tool's own sweep.

**Care.** The ceiling is real: the notes say B cells hardly gain below about 0.1 nM because the receptor is taken in before it lets go. Keep the ceiling in the model so the curve flattens.

## 2. `two-signal-lab`

**Evidence, strong.** Parker and Zavala-Cerna: Costimulation and the Two Signal Requirement is in the lowest ten in **all three** cohorts (57.2 / 57.3 / 60.6%), and the same paper's one
worked misconception example is a student confusing direct T cell activation by neoantigens with antibody-based checkpoint blockade. Novel Immune Therapies is the lowest topic of all
(50.9 / 48.8 / 63.7%), and checkpoint blockade is where the two-signal idea pays off, so the tool should end there.

**Nearest LevlPrep tool, opened.** Cell Biology `signaling-lab` (turn a step off or lock it on, read the order from double mutants) is the nearest shape, but it is one cell's pathway, not two
cells deciding together. A&P `pathways` steps a named sequence in order. Nothing on the site has two cells and a decision that depends on both.

**Opened, outside.** Homo Deus "T-Cell Activation & Clonal Expansion" (above): its `activation = signal1 x signal2 x signal3` product is the right skeleton and the wrong teaching, because
a product makes anergy look like "a bit less growth" rather than a cell that is afterwards deaf. Homo Deus "Autoimmune Threshold" (opened, sliders and all five presets): a balance beam of
self-reactivity against Treg suppression with a sigmoid risk curve; smart, because the beam makes a threshold visible; but the numbers are arbitrary units and the readout prints `-2.70e+1`.
heyprof has no app on costimulation. So: two tools, both adjacent, and no good existing version of this exact job. Say that in the brief.

**Picture.** A lymph node paracortex: a dendritic cell with its veils meeting one naive T cell, and in the background a healthy tissue cell showing the same peptide. On the dendritic cell,
CD80 and CD86 appear only when it has sensed something; on the T cell, CD28 first and CTLA-4 later.

**Main control.** **Has the dendritic cell met a microbe?** (a dial from quiet to alarmed). Everything else follows: the B7 molecules appear, the T cell starts, divides, and later puts up
its own brake.

**What moves.** B7 molecules come to the surface, contacts form and break, the T cell swells and divides, IL-2 is released and taken back up, CTLA-4 arrives on the surface a day in and
strips B7 off the dendritic cell, PD-L1 rises on the tissue cell as interferon gamma reaches it. Anergy is drawn as a cell that stays small and then **fails to respond when both signals
arrive**, not as a smaller cell.

**Presets.** Both signals (a response); signal 1 alone from a fixed antigen-presenting cell (the Jenkins and Schwartz result in the notes: silenced); signal 1 alone from healthy tissue;
a day in, with CTLA-4 competing; a tumour showing PD-L1, then the same with a PD-1 blocker.

**Test yourself.** Say what happens in each of three cases (the notes' worked problem, generated fresh from random cell, signal and timing); which brake, where, and by which mechanism;
the IL-2 steady-state sum (copies = production x half-life / 0.693, the notes' 144 against 1,732, twelvefold); who gets the ligand as it runs out (Kd 0.4 against 4 µM); why an effector
killing an infected liver cell needs no B7; from a tumour sample, whether a PD-1 blocker alone is likely to help (the notes' three samples, including the one with no beta-2 microglobulin).

**Model.** Two thresholds and a clock, not a product. Signal 1 strength from peptide amount; signal 2 from B7 occupancy of CD28; a cell starts only if both clear their thresholds inside one
contact. IL-2 as the notes give it: production and half-life, steady state = production x half-life / 0.693. Receptor competition by occupancy, `L/(L+Kd)`, with CTLA-4 at 0.4 µM and CD28 at
4 µM from the course notes (the notes' "about ten times more tightly"; the builder checks this against a primary source before it goes on "?"). Anergy is a state flag with a memory: once set,
later full signals give no IL-2. Simplified on "?": no signal 3 lineage choice (that is its own topic), one dendritic cell, no trafficking.

**Care.** Checkpoint inhibitors: facts and dates from the notes only (ipilimumab 2011, pembrolizumab and nivolumab 2014, atezolizumab 2016, relatlimab with nivolumab 2022), invented patients,
no dosing, no advice. The survival-curve problem in the notes is explicitly invented; keep that word on the screen.

## 3. `mhc-presentation-lab`

**Evidence, strong (teaching experience) plus one measured study.** Stranford and colleagues: the MHC "often comes out on top" when students and faculty name the hardest topic, and they name
a concrete wrong idea, that new class II molecules can arise from alpha and beta chains of different parents. Measured: [Harris and colleagues 2022](https://par.nsf.gov/servlets/purl/10383188)
(opened), a 400-level immunology class at NC State using 3D-printed MHC arrays and 11 peptide antigens: individual against community haplotypes rose from 61.5% to 92% correct (d = 0.64), and
pathogens changing allele frequencies from 85.6% to 100% (d = 0.50), but the item on whether an individual's own MHC changes over time went the **wrong way**, 76.9% to 69% (d = -0.14), which
the authors read as a stubborn misconception. The paper gives percentages and effect sizes but not N on the page.

**Nearest LevlPrep tool, opened.** Cell Biology `protein-sorting-lab`: add or delete signals and watch where the protein goes. That is the same move (give a molecule its tags, see where it is
routed) applied to a different question, and it is the model for this tool's feel. Nothing on the site loads a groove or tells class I from class II.

**Opened, outside.** heyprof "Antigen & antibody" (shape docking, above) is the nearest thing in a 1,138-app catalogue; the NC State activity is 3D-printed plastic, with STL files, not a
page you can open. Homo Deus has nothing on MHC. So: say plainly in the brief that **no good on-screen version of this job exists**, and that the physical kit supplied the ideas (a peptide
either fits a given groove or does not; a person's set of grooves is fixed while the population's is not).

**Picture.** One cell cut open, big: a proteasome chewing cytosolic protein, TAP in the ER membrane, a class I molecule folding with beta-2 microglobulin around a peptide; on the other side an
endosome acidifying, cathepsins cutting a swallowed microbe, a class II molecule with its invariant chain and then CLIP, and HLA-DM opening it. Both molecules travel to the surface, where a
CD8 and a CD4 T cell wait.

**Main control.** **Where the protein came from**: drag a protein either into the cytosol (made here) or into the cell from outside. One drag, and the whole route follows.

**What moves.** The protein is cut, the pieces travel, the groove opens and closes on a peptide, the molecule moves to the surface and a T cell with the right coreceptor reads it or passes by.
Knocking a part out stops the traffic at exactly its step and the picture piles up there.

**Presets.** A virus made inside; a yeast swallowed; no TAP; no invariant chain; no beta-2 microglobulin (the notes' three mice, which are told apart by adding a ready-cut peptide from outside);
cross-presentation by a dendritic cell as a quiet extra.

**Test yourself.** Which class, which T cell, for a given protein and route; the three-mouse problem, generated fresh; which peptides fit a groove with given anchors (the notes' anchor problem,
with real motifs: HLA-A\*02:01 takes L or M at position 2 and V or L at the end, HLA-B\*27:05 takes R at position 2); how many windows of length 9 and 15 in a protein of N residues
(N - k + 1); MHC restriction from a table of targets (the notes' H-2 d worked problem) and the specific-killing percentage from release counts.

**Model.** A peptide binds a groove if it clears a score built from its anchor residues, with the anchor preferences taken from measurement, not invented: for HLA-A\*02:01, position 2 favours
M and L and position 9 favours V, then L, I, M, with the relative binding values in
[the anchor table of PMC4226424](https://pmc.ncbi.nlm.nih.gov/articles/PMC4226424/table/tI) (opened: P2 M 6.9, L 5.0; P9 V 8.4, L 2.7, I 2.5, M 2.1); pockets B and F hold the primary anchors
per [The pockets guide to HLA class I molecules](https://pmc.ncbi.nlm.nih.gov/articles/PMC8589423) (opened). Class I lengths fixed at 8 to 10 because both ends are gripped; class II open-ended.
Simplified on "?": a score, not a structure; a handful of alleles; no tapasin editing beyond "poor fits are thrown out"; H-2 haplotypes used for the restriction problems exactly as the notes
list them.

**Care.** The wrong idea the NC State study could not shift is that an individual's MHC changes; the tool must make "yours is fixed, the room's is not" a thing the student *does* (fix one
person's grooves, then change the pathogen) rather than a sentence. Do not read the I of I-A as class I; the notes warn about it, and so should "?".

## 4. `vdj-lab`

**Evidence, good.** Stranford and colleagues: V(D)J recombination is "frequently cited as one of the most difficult concepts", especially how several gene segments make one chain; their fix is
a table-top simulation with paper segments and yarn. Parker and Zavala-Cerna: Generation of Diversity is in the lowest ten for cohort 1 (67.8%) but not the other two, so this is weaker than
picks 1 to 3 and the brief must say so. A third, weak source: a [non-majors group activity on TCR diversity](https://www.frontiersin.org/articles/10.3389/feduc.2025.1611781/full) (opened)
reports only self-rated engagement and says undergraduates "may not fully grasp the magnitude of receptor diversity", with no learning measure at all. Honest grade: good for the joining, thin
for the counting.

**Nearest LevlPrep tool, opened.** Cell Biology `gene-to-protein-lab` (change a base and see which molecule changes) and `gel-lab` (drag a cut site, pieces resize, gel reruns) are the two to
copy from: a sequence the student edits, with the consequence drawn. Genetics has nothing on antigen receptors. Nothing on the site cuts and joins segments.

**Opened, outside.** Nothing exists to open. Searched: heyprof's catalogue has DNA, mutations, PCR, operons and the code wheel but no V(D)J; the Davidson College "Interactive Animation of B Cell
Selection" (`bio.davidson.edu/movies/Immunology/Flash/Bselect.html`, opened) is dead Flash, as is HHMI's old virtual immunology lab reached from the Arizona Biology Project ELISA page. Research
tools (IGoR, VDJviz, AIRRSHIP) analyse repertoires, they do not teach the joint. So (a) is: **none could be opened**, and the paper activity supplied the idea of physical segments.

**Picture.** The heavy chain locus drawn along a chromosome: V segments, D segments, J segments, then the constant exons, with the recombination signals drawn as the real thing (a block of 7,
a spacer of 12 or 23 base pairs, a block of 9) so the 12/23 rule is visible before it is stated. RAG holds two signals and the DNA between them loops out.

**Main control.** **Pick the two segments to join** (tap one, tap the other). The loop forms, RAG cuts, hairpins open, the seam is built, and the finished gene is read.

**What moves.** The loop closes, the cut leaves hairpins, Artemis opens one off-centre and a P nucleotide appears with its mirror bases, enzymes trim, TdT adds N bases one at a time, ligase
seals, and the circle with the signal joint floats away. Then the reading frame is checked codon by codon along the finished seam and either runs through to J or stops.

**Presets.** A legal 12 with 23 join; an illegal 23 with 23 (RAG will not hold it, which is why a heavy chain always takes a D); kappa joining V to J directly; a trimmed end with no P
nucleotides; a seam that lands out of frame, then the second chromosome tried.

**Test yourself.** Name every extra base in a seam, P against N (the notes' worked problem, generated fresh); is this joint productive; two tries on two chromosomes, 1/3 then 2/3 x 1/3 = 5/9;
count combinations from a segment kit (and when to add rather than multiply, the kappa-or-lambda trap); which segments are still on the chromosome after a first joint and whether a second is
possible; how many divisions from a TREC ratio (2^n = 32 gives 5).

**Model.** Exact sequence arithmetic, no randomness where the answer must be checkable: the seam is built base by base and the frame is computed. Real segment counts from the course notes'
IMGT table (heavy 38 to 46 V, 23 D, 6 J; kappa 34 to 38 V, 5 J; lambda 29 to 33 V, 4 or 5 J) with the ranges shown, because people differ. TdT adds up to about 20 bases. Simplified on "?":
one locus at a time, no allelic exclusion timing, the one-in-three figure is the frame alone and ignores stop codons, so it is an upper limit.

**Care.** The notes' four slips are the tool's four traps: do not let P be confused with N, do not credit RAG with adding bases, do not let "possible" read as "present" (no one has 10^13 B
cells), and keep antigen out of this entirely, because nothing here has met one.

## 5. `transplant-match-lab`

**Evidence, strong.** Parker and Zavala-Cerna: Immunological Barriers to Transplantation and Transfusion is in the lowest ten in **all three** cohorts (63.5 / 58.5 / 62.6%), and "Getting
Around Barriers" appears separately in cohort 2 (60.9%). Harder evidence that this is genuinely slippery, not just unfamiliar: the College of American Pathologists virtual-crossmatch surveys
reported in [Frontiers in Genetics 2023](https://www.frontiersin.org/articles/10.3389/fgene.2023.1256498/full) (opened), about 2,975 assessments over 2018 to 2022, median 54 laboratories per
challenge: **84% of labs predicted a positive T-cell CDC crossmatch where the consensus physical result was negative, and only 10% predicted the positive case correctly**; HLA-C antibodies
were underestimated; a shared-eplet case split the labs 55/17/28. If trained laboratories miss these, the distinction is not a vocabulary problem.

**Nearest LevlPrep tool, opened.** Microbiology `unknown-lab` (each result splits the list; choose the test that splits it best) is the nearest in shape and the one to learn pacing from.
Genetics' pedigree work handles inheritance. Nothing on the site does HLA, haplotypes or crossmatching.

**Opened, outside.** The **OPTN cPRA calculator** (`hrsa.gov/net/optn`, opened and driven): twelve locus boxes, Clear, Calculate, and a value from the frequencies of HLA types in over two
million potential donors. Smart: the real object, the real loci, and an honest statement of what the number means. Faults we must not repeat: typing `A2` into the A box and pressing Calculate
returned **"No unacceptable antigen entered"**, because the box is a combobox whose value only counts once an option is chosen, and the page gives no worked example, no explanation of what
the percentage does to a waiting list, and no crossmatch at all. Also opened: the [HRSA CPRA page](https://www.hrsa.gov/optn/data-calculators/allocation-calculators/cpra-calculator) for
sensitising events (30 to 50% of women with three or more pregnancies make HLA antibodies; about 50% of multiply transfused patients; about 90% within two weeks of a failed graft; 70 to 80%
of people waiting are not sensitised). No teaching tool for crossmatching could be opened.

**Picture.** A bench with three things in a row, in the order a laboratory asks them: blood group tubes, a crossmatch well where recipient serum meets donor cells (and the cells really die and
take up dye where antibody fits), and two typing cards, donor and recipient, with the six places. Behind the bench, a corridor of waiting candidates whose cards the student can riffle through.

**Main control.** **Choose the donor** for this invented recipient, from a row of cards. Everything on the bench answers that choice.

**What moves.** Cells die in the well under complement, the flow crossmatch's histogram shifts right when antibody binds, the mismatch count fills in box by box with only the red boxes
counting, and the corridor thins as unacceptable antigens are listed.

**Presets.** A parent (one shared haplotype, so at most 3 of 6); a sibling (the 1/4, 1/2, 1/4 inheritance); a stranger; a sensitised recipient after pregnancies, whose antibodies rule out an
otherwise good donor; a paired exchange of two couples, where two arrows each have to be checked separately.

**Test yourself.** Count mismatches, donor to recipient, not the other way; find each parent's haplotype from a child's type (the notes' worked problem, fresh); chance that at least one of k
siblings matches; what a positive crossmatch means and whether it stops the operation; does the cousin's extra type matter (it does not, only new types count); read a cPRA and turn it into the
chance that at least one of the next 30 fitting donors is free of the unwanted types (1 - 0.95^30 = 79%, against 14% at 99.5%); which arrow of a paired exchange fails.

**Model.** Exact combinatorics on real-shaped data: two haplotypes per person, inherited as blocks; mismatch count over HLA-A, B and DR; crossmatch positive if the recipient's antibody list
meets any donor type, with the three test sensitivities ordered as the notes order them (CDC, flow, single-antigen bead). cPRA computed from a stated table of type frequencies, with the "?"
sheet saying the real one comes from over two million donors and that ours is a teaching table. Simplified on "?": antigen-level typing, not alleles; no eplets; no titre; no DQ or DP in the
count, because the notes count six places for kidneys.

**Care.** Invented patients only, and say so on the card. No advice about anyone's own transplant, no organ allocation policy beyond what the notes already state (fewer than 5% of US adult
kidney transplants from 2020 to 2024 had no mismatch; extra points for very high cPRA). The couple in the notes is a story; keep names off the screen.

## 6. `flow-gating-lab`

**Evidence, fair, and self-reported.** [Learning flow cytometry with coloured balls, JMBE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7386320) (opened): 33 students over two offerings;
before the activity **69.7% were not confident interpreting flow plots** and 48.4% disagreed that they understood the technique (12.1% agreed); after, 78.8% / 87.9% / 63.6% agreed they could
read histograms, dot plots and contour plots. Confidence, not performance, and the authors' claim that students "often struggle" is their own observation.
[The virtual flow cytometer, Frontiers in Education 2022](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2022.903732/full) (opened): 266 and 268 students; the authors
say part 3 (dot plots to a diagnosis) "needed more formative examples and guidance", and quote a student on "minimal teaching in regards to the flow dot charts". Honest grade: fair. What
tips it is the second check: the course's own worked problem ("the same cells are 12% and 3%; always write down the parent") is pure doing, and a drawn gate makes the parent visible.

**Nearest LevlPrep tool, opened.** A&P `lab-practical` and the `K.spots` explorers (tap a place on a picture, get the thing named) are the nearest interaction. Statistics `data-explorer` draws
people on a number line. Nothing on the site draws a cell population or a gate.

**Opened, outside.** The **Cardiff and Swansea "Flow Cytometry" tool, part 3** (`canvas.swansea.ac.uk/courses/23780/pages/flow-cytometry-part-3-demo`, opened and run): a clinical scenario (a
38-year-old with reduced CD4 counts), then "Click to select plot" for a healthy and a patient dot plot from a gallery (CD8-PE against CD4-FITC, CD45-PE against CD15-FITC with quadrant
percentages), then a diagnosis, then "Check answers", with three attempts at falling marks. Smart, and worth taking: **choosing between real-looking plots rather than reading one**, the
healthy-versus-patient pair, and marks that fall with attempts. Faults: the plots are flat images, so nothing happens when you change a gate; the quadrant percentages are printed on the
picture, so a question about them shows its own answer; it is coursework behind a Canvas page. Also opened: **Learn.Genetics "Flow Cytometry"** (`learn.genetics.utah.edu/content/labs/flowcytometry`),
which needs WebGL and would not run in the cloud browser at all, so only its text was seen. Say both of those plainly in the brief.

**Picture.** The machine drawn in section on the left, cells in single file through the beam with a flash at the laser, and the plot on the right **filling dot by dot as the cells pass**, so
a dot is visibly one cell. The student drags a gate on the plot and the gated cells light up in the stream.

**Main control.** **Draw the gate.** Drag a box or lasso on the scatter plot; the next plot below shows only those cells, and the parent is named above it in words.

**What moves.** Cells flow and the plot fills; a gate lights its cells in the stream; a daughter plot rebuilds when the parent gate moves; the percentage above each plot changes with it, always
written as "x% of y".

**Presets.** Healthy blood (three scatter clouds: small smooth lymphocytes, larger monocytes, granular neutrophils); a sample with far fewer CD4 cells; a doublet artefact (two cells stuck,
showing two markers that should exclude each other); an unstained control and an isotype control side by side; two colours that spill into each other, before and after compensation.

**Test yourself.** Percent of what (the notes' 80,000 cells, 25%, 12% problem, generated fresh, asking for both the share of all and the count per µL); gate it yourself and report the right
number; which plot belongs to which invented patient (the Cardiff idea, but with live plots and with the quadrant numbers hidden while the question is open); is this cell positive, given the
control; is the percentage positive or the median brightness the thing that changed; forward against side scatter; what a doublet means.

**Model.** Each preset is a mixture of two-dimensional normal clouds in log space with stated means and spreads, so every percentage the tool reports is computed from the drawn dots, never
printed over them. Reference values from the course notes and sourced on "?": a healthy adult's CD4 count of about 500 to 1,500 per µL; markers CD3, CD4, CD8, CD19, CD56 as the notes list
them. Simplified on "?": invented samples, no instrument noise model, compensation shown as a single spill coefficient per pair.

**Care.** Invented patients, no diagnosis offered as advice, and the HIV and leukaemia presets keep to what the notes say. Never print a number on the picture that a question asks for.

## 7. `avidity-lab`

**Evidence, thin, and said so.** No study opened measures students on affinity against avidity. What exists: [a 2025 perspective](https://pmc.ncbi.nlm.nih.gov/articles/PMC12443689) (opened)
says teaching "absolute specificity" creates "a considerable cognitive burden" that "often leads to confusion and fragmented understanding", with no data; Parker and Zavala-Cerna do not list
it. The second check is what carries this pick: the difference is **geometric** (can two arms reach two epitopes at once?), and geometry is the thing a drawing can do and a sentence cannot.
The brief must grade this thin and say the pick rests mainly on check 2.

**Nearest LevlPrep tool, opened.** Biochemistry `oxygen-binding-lab` (a binding curve the student shifts) and `enzyme-kinetics-lab` are the nearest in maths; Microbiology `antibody-lab` draws
antibodies but never asks how tightly one holds. Nothing on the site has a binding curve for antibodies or anything that depends on spacing.

**Opened, outside.** **Homo Deus Lab "Antibody Binding Simulator: Affinity, Avidity & Immune Complex Formation"** (opened, every slider moved, presets applied). Smart: Kd, antibody and
antigen concentrations and valence as four sliders; four sourced real cases (trastuzumab, influenza HA, SARS-CoV-2 IgM, adalimumab); three challenges, one of which is exactly "compensate low
affinity with valence". Wrong, and the reason ours exists: **valence is a number from 1 to 10 with no geometry at all**, so an "avidity factor" of 32 appears with nothing on screen that could
produce it; the drawn antibodies are clip-art Ys that bind at a distance; and its stated headline ("At 50 nM antibody with Kd = 10 nM, 83% of epitopes are occupied") stays frozen while the
sliders move, so the words and the picture disagree, which is our rule 14 broken in public. Also opened: heyprof "Antigen & antibody", shape-matching only, no strength.

**Picture.** A virus particle drawn with its surface protein repeated across it, and IgG and IgM drawn to scale with real hinges. **The spacing of the epitopes on the surface is the thing the
student changes**, and the arms visibly reach or fail to reach. Beside it, share of sites filled against free antigen on a log axis, with the half-filled point marked.

**Main control.** **Epitope spacing on the surface**, dragged from close to far apart. Second, quiet: which antibody (Fab, IgG, IgM).

**What moves.** Arms swing and catch; a second arm reaching home visibly locks the molecule down; when the spacing is too wide the second arm waves and the molecule lets go after a moment.
The curve beside it slides left as avidity takes hold.

**Presets.** Free single antigens (Fab and IgG agree, the control); a densely coated virus (IgG gains); the same with the epitopes far apart (the gain disappears); IgM with ten sites on a weak
fit; a cross-reactive relative whose Kd is four times higher, then several hundred times higher.

**Test yourself.** Share of sites filled from L and Kd (the notes' 83% and 10% problem, fresh); affinity or avidity, from a described experiment (the notes' IgG-and-Fab-on-a-virus case:
30 nM free against 0.3 nM on the virus, a hundredfold, and why the Fab does not gain); which Kd is tighter (the standing trap, high Kd read as strong); what happens to the gain when the
spacing is widened; Ka given instead of Kd; would this cross-reactive epitope still be held at the amounts in the body.

**Model.** Monovalent occupancy is exact: `share = L/(L + Kd)`, the course notes' equation, with the notes' typical range 1e-7 to 1e-10 M. The bivalent part is where the real data come in:
[Nanoscale spatial dependence of avidity in an IgG1 antibody](https://pmc.ncbi.nlm.nih.gov/articles/PMC8209022/) (opened) measures, on DNA-origami rods with controlled epitope spacing,
monovalent Kd **340 ± 9 nM at pH 5.8** (40 ± 0.2 nM at pH 6.2) and an avidity factor β (monovalent off-rate over bivalent off-rate) of **16.8 at 6 nm, a maximum of 30 at 13 nm and 12.8 at
20 nm**. The tool's spacing curve is fitted through those three points and labelled with them; the "?" sheet says the paper found little destabilisation even at 20 nm and never reached a
cut-off, so the far end of our curve is extrapolated and marked as such. Simplified on "?": one epitope type, no hinge model, IgM's ten sites treated as five pairs.

**Care.** The ten-arm molecule has higher **avidity**, not higher affinity; the notes make that a named slip and the labels must never blur it. Nothing here is advice about any antibody drug.

## 8. `elisa-lab` (dropped 2026-12-31, evidence thin; kept as a record)

**Evidence, thin, and said so.** [Brokaw and Cobb 2009, BAMBED 37:243](https://pmc.ncbi.nlm.nih.gov/articles/PMC2915469) (opened): 64 AP Biology students in three sections; the authors report
that most understood the binding and the colour chemistry, but that students "initially did not appreciate" the controls and the washing, and that some struggled with the chemistry, especially
the role of HCl; instructor observation, no scores. [Khan and Tsai 2019](https://researchspace.auckland.ac.uk/handle/2292/48180) (abstract only): a final-year immunology ELISA exercise, no
outcome data. Parker and Zavala-Cerna do not list assays at all. So: thin, and this is the first pick to drop. What keeps it on the list is that the one thing students are reported to miss,
controls and washing, is exactly what a bench lets you leave out and then suffer for, and that choosing the format is a decision, not a fact.

**Nearest LevlPrep tool, opened.** Microbiology `unknown-lab` (a bench where tubes and plates really change colour and a list shrinks) and Cell Biology `gel-lab` (set it up, run it, read the
result back) are the two to copy. Microbiology `antibody-lab`'s Test yourself already reads patient titres off a drawn dilution series, so **this tool must not repeat titres**; link to it instead.

**Opened, outside.** The **ARUP Institute for Learning "ELISA Science: Test Simulation"** (`arup.utah.edu/.../elisatest/course/index.html`, opened and run to the bench). Smart: a real plate
map with blank, three calibrators, internal and external positives and negatives; the 15-step procedure listed beside the plate; a pipette whose volume you set; and the positive and negative
control wells shown reacting in close-up. Faults: it is 45 slides of a scripted walk-through, so the student performs a recipe rather than deciding anything; there is no choice of format,
no standard curve to read, no consequence for skipping a wash (the script does not let you); the narrator character takes a quarter of the screen. Also opened: the Arizona Biology Project's
ELISA activity, which is a dead link to HHMI's Flash lab. So: one good procedural reference, nothing that teaches the design.

**Picture.** A 96-well plate seen at an angle on a bench, with a pipette, reagent bottles and a plate reader; the wells really change colour over the incubation and the colour is read into an
absorbance against concentration plot beside the plate.

**Main control.** **What is coated on the plastic** (antigen, or capture antibody). That one choice decides the format and what the test can find.

**What moves.** Liquid goes into wells, protein sticks, washing carries away what did not bind, the enzyme turns substrate and the colour deepens over the incubation, the stop solution fixes
it, and the reader builds the curve point by point.

**Presets.** Indirect, looking for a patient's antibody; sandwich, measuring a cytokine; competitive, with a small antigen, where more means **less** colour; a run with the blocking step
skipped (colour everywhere); a run with one wash skipped (the negative control goes positive).

**Test yourself.** Which format for this question, and what goes on the plastic; read a concentration off the standard curve and undo the dilution (the notes' TNF problem: 0.53 minus the
0.08 blank, over 0.0060, times 10, giving 750 pg/mL, and check it lies inside the standards); what went wrong, from a plate with a pattern (no blocking, a missed wash, a reversed competitive
reading); the rare-disease trap (sensitivity 95%, specificity 97%, prevalence 2%, so a positive is right 39% of the time) with fresh numbers; why a positive screen gets a different second test.

**Model.** Binding as occupancy at each step, signal proportional to bound enzyme times incubation time, with a linear standard curve plus a blank, as the notes give it
(`absorbance = 0.0060 x concentration + 0.08`), and saturation at the top so readings outside the standards must be diluted and repeated. Skipped steps act on the model, not as a message:
no blocking raises the background on every well, a missed wash leaves free conjugate behind. Simplified on "?": one antibody pair, no plate-edge effects, no kinetics beyond a time constant.

**Care.** Invented patients and invented assays. The HIV testing sequence stays exactly as the notes state it (the CDC's recommendation since 2014), dated, with no advice attached.

## Considered and dropped

| Candidate | Why not |
| --- | --- |
| Clonal selection | The idea is central, but `antibody-lab` in Microbiology already draws the matching cell being picked and copied, and the one error worth attacking (that the antigen instructs the cell) is a sentence, not a thing to do. **Link to it** from the Immunology path instead. |
| First and second response, immunity over time | Built, as Microbiology `antibody-lab`: a lymph node, IgM and IgG on a real titer scale, booster, half-matching strain, patient titres. Repeating it would break the no-repeat rule. Link. |
| Herd immunity threshold | Built, as Microbiology `outbreak-lab`: a town of 100 drawn people, R0 presets with sourced ranges, vaccination and isolation, 1 - 1/R0. Link. |
| Thymic selection (positive, negative, AIRE) | Strong candidate on check 2, and the affinity window is a genuinely visual idea, but **no opened source shows students struggling with it**: Stranford does not mention it, Parker and Zavala-Cerna do not list it, the UWO "T Cell Life" assignment describes a student project with no outcomes and no live link, and the Baty and Bruns TBL study has no concept-level data. Also, the window would be a second affinity-threshold picture next to pick 1. Revisit with evidence. |
| Complement pathways | Nothing opened shows a difficulty: the MedEdPORTAL team-based exercise reports no learner outcomes, and no misconception study names it. The three routes are also mostly a sequence to learn, which the notes and the bank already do well. |
| MHC haplotypes as a population (polygeny against polymorphism) | The one measured study (Harris 2022) is about this, so the evidence is there, but it belongs **inside** pick 3 as its last part rather than as a ninth tool; a second MHC tool would split one idea. Folded in. |
| Cytokine networks, JAK-STAT | Homo Deus has a cytokine cascade sim and our notes carry the feedback story, but no evidence of difficulty was found, and a signalling cascade would repeat Cell Biology `signaling-lab`'s move. |
| Immunodeficiency diagnosis from a panel | Immunodeficiencies are in the lowest ten in two of three cohorts (67.4 / 69.4%), which is real but the weakest of the Parker list, and the work is mostly reading a table against a list, which the question bank does. Parts of it live in `flow-gating-lab` and `elisa-lab` instead. |
| Allergy, hypersensitivity types I to IV | Four types to sort is a classification, and sorting is what questions are for; no opened source shows a struggle beyond vocabulary. |

## Notes for whoever builds these

- Evidence note to carry into every brief: the strongest numbers here (Parker and Zavala-Cerna) come from **medical** students, and the rest is instructor experience or self-reported
  confidence. No immunology concept inventory was found. Do not describe any of it as more than it is.
- Three picks (1, 3, 4) have **no good existing on-screen version anywhere**, which rule 10 allows as long as the brief says so and names what was opened and found wanting.
- Two sites were opened and could not be used: Learn.Genetics' flow cytometry needs WebGL, which the cloud browser does not have, and the Davidson B cell selection animation is dead Flash.
- Web use for this plan: 20 searches, within the 25 allowed.
