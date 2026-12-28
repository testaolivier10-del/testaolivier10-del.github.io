# Tools v2: Cell and Molecular Biology Protein Sorting Lab (brief and build notes)

Status file for `cellbiology/tools/protein-sorting-lab.html` (Chapter 10, topic sorting-signals, Premium; also serves er-translocation,
nuclear-transport, mitochondrial-import and membrane-topology). Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; independent
review 2026-12-28: **PASS** (see "Independent review" at the end; three small fixes made in the review, nothing blocking).

## The one main idea
**A protein goes where its signals send it. With none that is read, it stays in the cytosol, where it was made.**

## Why students struggle
- Where it is made: asked where a protein bound for the Golgi is translated, one student answered the nucleus and one mitochondria; a third
  designed a test that would not show that a signal is enough (CBE Life Sci Educ 05-08-0096, appendix 4: sample answers, so a few students).
- Tang 2006 (Biochem Mol Biol Educ) wrote a whole exercise on two signals in one protein and on topology; a few students found the logic
  confounding. No numbers.

Both read through a summary of the page. The evidence is thin; no larger study was found.

**Reviewer, 2026-12-28:** searched the education literature again for something better (misconception studies, concept inventories,
exam reports on protein targeting, the endomembrane system and where a protein is made). Nothing larger exists. The only on-topic
paper is Tang's own (BAMBED, pmid 21638574, "Concepts of protein sorting or targeting signals and membrane topology in undergraduate
teaching"); the biology concept inventories that do have numbers do not cover sorting. So the evidence stays two small studies, and
that is stated plainly rather than dressed up. Rule 10's second check (seeing it teaches it better than notes) is the stronger one here.

## (a) The best existing tools, opened in a browser 2026-12-28
| Tool | How far it was used | (b) Smart, and used here | (c) Confusing, missing or annoying, and fixed here |
|---|---|---|---|
| Endomembrane System MicroSim (dmccreary.github.io/biology) | Opened, picture and labels read; hovering and the quiz not tried | One whole cell with every stop of the route in it | A still picture under 13 numbers with crossing lines. Nothing moves, there is no protein and no signal, and mitochondria and peroxisomes are not in the list |
| Protter (protter.ethz.ch) | One protein drawn (BST2) | A real chain drawn through the membrane, each side named | Made for researchers: it needs an accession number, shows single letters, and does not say why the chain lies that way round. Nothing to change and see |

StarCellBio (MIT) had exercises on protein location and orientation, but it is no longer hosted. LabXchange has only a three question set.
No tool was found in which a student builds a protein from signals.

**(d) What ours does better:** the student gives a protein its signals and at once sees it travel, or not, and why.

## The design
- **Build a protein:** a chain with four places; seven signals, tapped, dragged along the chain or chosen from a menu at each place. The protein is
  24 beads, so it is made, threaded, cut and folded in one motion. The steps under the cell can be tapped. A signal that is there but not read
  turns pale on the chain.
- **Find the signal:** five pieces, two tests (cut it out, join it to GFP). The line below never says more than the tests done so far.
- **Break a part:** seven kinds of protein, ten parts. Misplaced proteins get a red ring, and the list says where each kind is.
- **Membrane:** cut signal, 0 to 7 stretches, charges before or after; seen in the ER or at the surface.
- Colors: a signal has the color of the place it leads to. Red stretches start a transfer, blue ones stop it, as in the notes.

## Rules, and where they come from
- The ER signal wins over signals read later: Tang 2006 says so for an NLS; the course notes give the reason (SRP reads the growing chain).
- KDEL only at the very end: deletion, or two more residues, led to secretion; added to lysozyme it kept it in the ER (Munro and Pelham 1987, read
  at bio.davidson.edu). KDEL needs entry to the ER first (Tang 2006).
- SKL: enough when joined to the end of another protein (Gould 1989, PMC2115556 abstract). "Only at the very end" does **not** rest on the
  course notes: Subramani's review states that the signal needs the free COOH group of the last amino acid "and consequently functions
  only at the C termini of proteins and not at internal locations" (JBC, pmid 8955066); rat liver catalase is sorted by its C-terminal
  ANL and not by its internal SKL (pmid 8929563); an internal SHL nine to eleven residues from the end of human catalase was excluded as
  a signal (Purdue and Lazarow, PMC2120961). The tool's other end case, a signal hidden behind 20 more amino acids, has its own source:
  a reporter with two extra residues after its C-terminal tripeptide went to the nucleus and cytosol but not to peroxisomes (PMC10288848).
  Reviewer, 2026-12-28; all read through a summary of the page.
- No general answer: mitochondrial signal with NLS (ATFS-1, PMC3518298) and with SKL (PMC3798809: depends on strength, receptors, conditions); KDEL with
  the lysosome patch (cathepsin D with KDEL stays in the ER, PMC454416 abstract). NLS with SKL stays open too, and no longer for want of a
  source: proteins carrying a peroxisomal C-terminal signal are also found in the nucleus (nuclear and peroxisomal catalase, PMC9305541;
  AcCATPO in both, PMC5539789; a review of dual targeting to the nucleus and peroxisomes, PMC9549241). The student is now told that much,
  as in the other three open cases, instead of the bare "no general rule" line (reviewer, 2026-12-28).
- Without SRP: PMC5970945 (yeast: some proteins with a cut signal still enter; some others go to mitochondria). Said behind "?".
- The rest follows the course notes: SRP receptor, COPII, KDEL receptor, mannose 6-phosphate tag and I-cell disease, SNAREs, importin,
  exportin and leptomycin B, TOM and TIM23, sugars 2.5 kDa, 110 Da for each amino acid, the rule of the positive charges.
- All sources above were read through a summary of the page.

## Test yourself (seeded, no limit), five parts, 20 kinds of problem
Where does it go; needed or enough; what is broken; membrane proteins; made where, moved how. `?seed=12&type=membrane` opens one; `?tab=find`,
`break` or `mem` a tab.

## Checks run (2026-12-28)
- Node: every protein that can be built, in a healthy cell and with each of the ten parts broken, against a second statement of the rules;
  the ten broken cells all look different; all topologies; 300 problems of each part solved again from their words and tables; planted mistakes
  caught.
- Chromium at 320, 390, 768, 844 by 390, 1024, 1440: twelve proteins in 25 moments each, every test, every broken part,
  membranes with 0 to 7 stretches, every kind of problem answered wrong then right: no moving name touches another or leaves the picture, no
  sideways scroll, no page errors (reduced motion). 1920 was swept before the last small changes. With motion on at 1440: tap, drag onto the chain,
  along it and off it, a signal refused where it does not fit, menu by keyboard, steps, tour. Median frame 17 ms.
- Phone on its side: the chain and the whole cell fit one screen.

## Open
- Not compared side by side with the Water pollution flagship. No real phone, screen reader program or students.
- The home page's tool line (`scripts/lib/course-homes.json`) is left to the lead.
- On the three wordy Test yourself kinds with no figure (needed or enough: claim, next, full) the stage is a plain cell that carries
  nothing the question needs. Left as it is, because the frame wants a stage and a neutral cell misleads less than an empty box, but a
  later pass could give those three a drawn test tube or leave the stage out.

## Independent review, 2026-12-28: PASS
Reviewed by someone who did not build it, against all 15 rules, the Test yourself map and the science.

**Science, redone from scratch.** A second model was written from the textbook rules without reading the tool's code, and run over every
one of the 1260 proteins that can be built, in a healthy cell and with each of the ten parts broken (13,860 routes), and over every
topology: no disagreement. All 20 kinds of problem were solved again, 300 of each (6400 in all), by reading each problem back from the
words and tables the student sees: no disagreement. Which signal wins in each pair the tool allows, where each signal is cut,
cotranslational against post-translational entry, the positive-inside rule and what piles up behind each broken part all check out
against sources opened for this review. KDEL is drawn as retrieval from the Golgi, not retention in the ER, which is right and is more
than most textbooks say.

**Fixed in the review** (small, so done here rather than listed): the two things the builder called weak, and the fourth open case.
- By touch a signal in the chips row now never arms a drag, so the row scrolls and the tap always lands. Before, a drag from the row
  failed silently on touch (confirmed on a 390 phone: the protein did not change and no ghost appeared), while the tour promised
  "or drag it". Tapping is now the one way there, and the tour text no longer promises otherwise. Dragging still works with a mouse,
  and a signal already on the chain still drags along it or off it by touch.
- At 1024 by 768 the cause line and the takeaway sentence fell under "More below". The overflow was 32 px and hit any 768 tall laptop,
  1366 as well as 1024; the old rule at that breakpoint (`order:1`) did nothing. The scene's minimum height now drops to 286 px below
  820 px of viewport, and the stage's gap tightens: no overflow and no "More below" at 1024, 1280, 1366 or 1440, and 1440 is unchanged.
- NLS with SKL now gives the student a sourced sentence like the other three open cases, instead of the bare "no general rule".

**Judged and left alone.** Four tabs plus five practice parts is still easy to pick up: the tabs are numbered 1 to 4, one cue points at
the single first move ("Tap a signal above to add it"), each tab's purpose line is rewritten for it, and each tab has one row of
controls and one picture. Nothing competes hard enough to quiet or cut. The weakest for a student who reads almost nothing is Find the
signal, where ten identical "Test" buttons sit under two named rows; the row labels and the A to E heads carry it, and a second cue
would break the one-cue rule.

**Checked.** 1024, 1280, 1366, 1440 and 390 and 768, light and dark, reduced motion (jumps to the end state, no lag), keyboard (a chip
takes Enter, a place opens its menu, Esc closes it), no console or page errors anywhere, no sideways scroll. The tool's own test suite
(7 tests) and `check-cellbiology-content.mjs` pass. `check-site.mjs` fails only in other agents' files on this shared branch
(`biochemistry/assets/tools/math/fuel-map-lab.js`, `purification-lab.js`: British spellings), nothing in this tool.

**Rule 10.** Parts (a) to (d) are all there, with two tools opened and the shortfall said plainly (StarCellBio gone, LabXchange thin).
(d) claims "the student gives a protein its signals and at once sees it travel, or not, and why", and the tool does exactly that: a tap
puts the signal on the chain, the protein is drawn moving through the cell, the step row marks where it is, and the cause chain and one
plain sentence say why.

**Nit, not blocking.** The cause line states the finished route from the moment a control changes, so during the animation it is ahead of
the picture. On Build the step row marks the current step, which anchors it; on Membrane there is no step row, though arriving at that
tab shows the finished state, so the two only part company mid-play. This is how the cause line behaves across the suite, so it is left
as it is rather than changed in one tool.

## Files
`cellbiology/assets/tools/protein-sorting-lab.js`, `.css`, `math/protein-sorting-lab.js` (`CelMath.proteinSortingLab`),
`cellbiology/data/tools/protein-sorting-lab.json`, `scripts/lib/cellbiology-tool-checks/protein-sorting-lab.mjs`,
`scripts/test/cellbiology-tool-protein-sorting-lab.test.mjs`, cover `assets/covers/tools/cellbiology/protein-sorting-lab.svg`.
