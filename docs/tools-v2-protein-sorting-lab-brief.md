# Tools v2: Cell and Molecular Biology Protein Sorting Lab (brief and build notes)

Status file for `cellbiology/tools/protein-sorting-lab.html` (Chapter 10, topic sorting-signals, Premium; also serves er-translocation,
nuclear-transport, mitochondrial-import and membrane-topology). Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; waiting for the
independent review.

## The one main idea
**A protein goes where its signals send it. With none that is read, it stays in the cytosol, where it was made.**

## Why students struggle
- Where it is made: asked where a protein bound for the Golgi is translated, one student answered the nucleus and one mitochondria; a third
  designed a test that would not show that a signal is enough (CBE Life Sci Educ 05-08-0096, appendix 4: sample answers, so a few students).
- Tang 2006 (Biochem Mol Biol Educ) wrote a whole exercise on two signals in one protein and on topology; a few students found the logic
  confounding. No numbers.

Both read through a summary of the page. The evidence is thin; no larger study was found.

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
- SKL: enough when joined to the end of another protein (Gould 1989, PMC2115556 abstract). "Only at the very end" is from the course notes.
- No general answer: mitochondrial signal with NLS (ATFS-1, PMC3518298) and with SKL (PMC3798809: depends on strength, receptors, conditions); KDEL with
  the lysosome patch (cathepsin D with KDEL stays in the ER, PMC454416 abstract). NLS with SKL: no source found either way, so also open.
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
- By touch, signals are tapped; dragging one from the row on a phone scrolls the page instead. Pieces already on the chain can be dragged.
- At 1024 by 768 the last lines lie under "More below".
- The home page's tool line (`scripts/lib/course-homes.json`) is left to the lead.

## Files
`cellbiology/assets/tools/protein-sorting-lab.js`, `.css`, `math/protein-sorting-lab.js` (`CelMath.proteinSortingLab`),
`cellbiology/data/tools/protein-sorting-lab.json`, `scripts/lib/cellbiology-tool-checks/protein-sorting-lab.mjs`,
`scripts/test/cellbiology-tool-protein-sorting-lab.test.mjs`, cover `assets/covers/tools/cellbiology/protein-sorting-lab.svg`.
