# Tools v2: Biochemistry Backbone Lab (brief and build notes)

Status file for `biochemistry/tools/backbone-lab.html` (Chapter 3, topic ramachandran, also secondary-structure; Premium).
Standard: `docs/tools-v2-standard.md`. Neighbour: Peptide Charge Lab (same frame). Built 2026-12-27; reviewed 2026-12-28: PASS.

## The one main idea
**Two angles set the backbone, clashes rule most pairs out, and repeating one pair makes a helix or a strand.**

**Why students struggle:** they recognise helices and sheets, but their drawings show the hydrogen bonding is not understood (Harle and Towns
2013, BAMBED 41:369; read in full by the reviewer, see below). We found no study on φ and ψ themselves. Two we opened do not cover them: a BioMolViz
abstract (par.nsf.gov 10341487) and a 2025 bioRxiv preprint on protein misconceptions (2025.06.05.657987; read through a summary).

## Rule 10: the best existing tools
**(a) Opened and used 2026-12-27, in the cloud browser**
1. Eric Martz, The Ramachandran Principle (bioinformatics.org/molvis/phipsi): turned on Show Clashes, turned φ four steps. The best one.
2. Amino Acid Collision Viewer (nerouse.github.io/protein-collision): turned on van der Waals, turned φ and ψ.
3. Biomodel, Peptide helix builder (biomodel.uah.es/Jmol/helix_builder): built 12 alanines with hydrogen bonds; read, not changed, its φ and ψ boxes.

Not used: Proteopedia's copy of Martz's page (the site blocked us) and boscoh's Ramachandran Plot Explorer (a download from 2006; page read only).

**(b) Smart, and used here**
- Martz: the bond being turned is colored, flat groups can be shown as planes, clashes appear as you turn, and the contact limits are explained.
- Collision Viewer: the plot and the molecule side by side, with lines that move as the angles do; alanine against glycine.
- Helix builder: every residue gets the same pair, and hydrogen bonds can be shown.

**(c) Confusing, missing or annoying, and fixed here**
- Martz: the plot is a still picture lower on the page that does not follow the angles; steps of 20° by button; one angle at a time by radio
  button; six switches; long text to scroll; alanine only; no chain, so no helix.
- Collision Viewer: steps of 10° by button; starts at φ 0; the plot is scattered dots that cannot be dragged; no word on which atoms clash.
- Helix builder: φ and ψ are number boxes behind "advanced options"; nothing shows until a version and a sequence are chosen; it does not say
  whether a pair is possible.

**(d) Ours:** you drag one point on the map and the 3D backbone turns with it, the atoms that clash swell and say how close they are, and the
same pair then builds a chain whose turns and hydrogen bonds you can count.

## The design
- **Tab 1, Turn one residue:** one residue between two flat peptide groups, drawn as an orange plate (φ) and a violet plate (ψ) with an arrow
  round each bond. Alanine, glycine, proline. Drag the map, a knob on either axis, or the molecule to look around it. Real atom size: a button.
- **Tab 2, Repeat it into a chain:** ten residues with one pair; hydrogen bonds, hand, residues per turn and a ruler measured on the chain.
  α helix, β strand and left-handed helix as buttons. At a strand, a second strand can be added and slides into place.
- Orange φ, violet ψ, blue open, crimson clash, green hydrogen bonds. Everything reads one pair (`A.phi`, `A.psi`), in motion too.
- Canvas 2D with a depth sort; no library. The site's `mol3d.js` is SVG and suits a dozen atoms; two strands are about 100 atoms at 60 frames.

## Test yourself (seeded, no limit)
Undo a clash (turn only the named bond), Which residue fits, Read a list of angles (strand, helix, the one to check, the glycine), Make the
shape (six targets, graded on the chain made, not on a box on the map), Read the shape, Helix and strand numbers (nine kinds), Count the angles.
The map, the glow or the angles are hidden until answered, as each needs. `?seed=4242&type=free` opens one.

## Model and accuracy
- Atoms from average bond lengths and angles (Engh and Huber 1991, rounded); N-Cα-C is 110°. Peptide groups flat and trans; L residues.
- A clash: two atoms three or more bonds apart, closer than the limit for their pair. Limits: Ramachandran's 1963 outer limits eased by 0.1 Å.
  The course's map, notes and question set carry this same model since the review.
- Proline: φ is open only where its ring can close with an angle of 109° or less at Cγ. With the clashes, φ is open from −84 to −50, around the −65 of the notes.
- −60, −45 gives 3.6 residues and 5.4 Å a turn, right-handed, with six n to n + 4 bonds in ten residues. −120, +130 gives 3.4 Å a residue.
- The second strand is found by a search for the most hydrogen bonds: four at −120, +130, strands 4.8 Å apart, no clash there.
- Simplified, said behind "?": hard balls, stiff angles, even blue, no neighbors, antiparallel only, strand ends that touch at some pairs.

## Checks run (2026-12-27)
- `scripts/test/biochemistry-tool-backbone-lab.test.mjs`: signs by the IUPAC rule and the L form, checked by separate code; 6,000 pairs against
  atoms turned as whole plates; the notes' map cell by cell; hands from the α-carbons; the page's own view functions are turns, not mirrors;
  300 problems of each type solved again; planted mistakes caught.
- Playwright (Chromium) at 1440, 1024, 768, 390, 320 and 844 by 390: real drags on the map to both ends and on both knobs, keys, turning the view,
  every button, and 21 problems wrong then right at each size. Reduced motion and dark in some of them. No console errors, no sideways scroll.
- Frames: 17 ms (median) while dragging two strands; 33 ms at 1024 in one run on the shared machine.

## Independent review (2026-12-28): PASS
- **Geometry, rebuilt with separate code.** Signs follow the IUPAC rule and the residue is L. −60, −45: 3.61 residues, 1.50 Å, 5.43 Å a turn,
  right-handed, n to n + 4 at 1.95 Å. 3₁₀ (−60, −30): 3.3 residues, n to n + 3. +60, +45 is the left-handed mirror of α. −120, +130: 3.35 Å a
  residue; −139, +135: 3.45 Å; no bonds inside. Antiparallel partner: 4 to 8 bonds of 1.9 to 2.2 Å, strands about 4.4 to 5.2 Å apart.
- **Limits.** Table II of Ramakrishnan and Ramachandran 1965 (Biophys J 5:909, opened as a scan), which says it is essentially the 1963 set. Its
  outer limits less 0.1 Å are this tool's ten limits. (It allows 2.90 Å between two carbonyl carbons, where the tool uses one C and C limit.)
  The 1963 paper itself was not opened. Without the easing my model opens 19% (alanine) and 53% (glycine); the paper's Table IV has 20.3 and 57.4%.
- **Maps** have the accepted areas: α, β and a narrow αL for alanine, the near point symmetry of glycine, proline held near φ −65.
- **One number for the student.** 110° is kept: the 1965 paper calculates with it, and −60, −45 gives the 5.4 Å turn the notes teach, against
  5.7 Å at 112°. (Real chains average about 111°.) The notes, the notes' map and the question set now carry this model: 33 and 62%, valine 30%
  (was 32, 64 and 28). The test fails if they part again.
- **Harle and Towns 2013, read in full.** Interviews with 21 students at one university. Of 19 who drew an α helix, 3 placed the hydrogen bonds and
  named the atoms; 3 did for β sheets, and some drew one strand alone. It supports tab 2: which atoms pair, and that a strand needs a partner. It says
  nothing on φ, ψ, clashes or the Ramachandran map, tests no tool, and recommends that students draw. So tab 1 rests on no study of struggle.
- **Fixed:** bonds hid the letters on the atoms (now on top, unless a nearer atom covers them); O and H are lettered at each hydrogen bond where
  there is room; the strand line names C=O and N–H; "Drag to look around" appears after the first move until the view is turned; Reset view covered
  a label on a phone on its side; "tight helix" is now "3₁₀ helix".
- **Driven:** all seven problem kinds, blank, wrong and right, at 1440 (dark), 1024, 390, 844 by 390 (reduced motion) and 320 (dark); 90 random actions
  at three sizes; no errors, no sideways scroll. Rule 10's a to d are there, and the tool does what (d) says.
- **Not blocking:** on a phone a vertical drag scrolls the page, so the view turns sideways only; on its side, the picture needs one scroll; in the
  strands on a phone the atoms are too small for letters.

## Open
- No real phone, screen reader program or students yet.
- The course home's tool line (`scripts/lib/course-homes.json`) is left to the lead.

## Files
`biochemistry/assets/tools/backbone-lab.js`, `.css`, `math/backbone-lab.js` (`BchMath.backboneLab`), `biochemistry/data/tools/backbone-lab.json`,
`scripts/lib/biochemistry-tool-checks/backbone-lab.mjs`, `scripts/test/biochemistry-tool-backbone-lab.test.mjs`,
`assets/covers/tools/biochemistry/backbone-lab.svg`.
