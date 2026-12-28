# Tools v2: Biochemistry Peptide Charge Lab (brief and build notes)

Status file for `biochemistry/tools/peptide-charge-lab.html` (Chapter 2, topic peptide-charge, also amino-acid-charge; Premium).
Standard: `docs/tools-v2-standard.md`. Neighbour: Buffer Lab (same look, another idea). Built 2026-12-27; waiting for the independent review.

## The one main idea
**Each group gains or loses its H⁺ at its own pKa, and the charges add up; the net is zero at the pI.**

**Why students struggle:** asked for a molecule's charge from a pKa and a pH, 12% of biochemistry students were right before the course and
30% after it (Villafañe 2011, as cited in Kilpatrick's 2020 Georgia State dissertation, scholarworks.gsu.edu dec59071; we read the
dissertation through a summary, not Villafañe itself).

## Rule 10: the best existing tools
**(a) Opened and used 2026-12-27, in the cloud browser**
1. St. Olaf, Amino Acid pI Calculation Demonstrator (chemapps.stolaf.edu): dragged the pH arrow on histidine, pressed Calculate pI.
2. Virtual Labs IIT Kharagpur, titration of amino acids, Part B, pI of a peptide: typed a wrong charge and checked it. Its page came up
   without its styling. Part A (the titration) was read, not run.
3. Pearson Peptide Net Charge Calculator: typed DAKC at pH 7.2 and pressed Calculate. **The result is behind a sign-in, so we did not see
   its curve or table.** Biomodel (Alcalá), charge, pH and pI: opened and read, its slider not moved.

**(b) Smart, and used here**
- St. Olaf: pKa marks on the same ruler as the pH you drag; Calculate pI lights up the two pKa values it averages. We took both: flags on
  the pH axis, and (added after this look) a green bar from one of those two pKa values to the other with the pI in it.
- Virtual Labs: one drawn peptide, asked for its charge at several pH values and then its pI. Our questions run in that order.
- Pearson: any sequence you like, and the direction in a field. Biomodel: two molecules compared at one pH.

**(c) Confusing, missing or annoying, and fixed here**
- St. Olaf: free amino acids only, six of them; whole forms in a row, so which group changed has to be hunted for; the pI text covers the
  picture on a narrow window; no questions.
- Virtual Labs: one fixed peptide, a wrong answer only turns the box red, NH₂ and COOH are drawn uncharged at every pH, and it uses free amino
  acid pKa values for the ends of a chain. Ten steps of instructions for Part A.
- Pearson: a form with thirteen settings and nothing to see until you press Calculate, then a sign-in. Biomodel: long text, lettered
  groups A and B instead of real ones.

**(d) Ours:** you drag the pH and see each H⁺ leave a real peptide of your choice, the sum, the curve and the drift change together, and
every wrong answer is told what went wrong.

## The design
- **Tab 1, Charge one peptide:** a close look at one peptide (heavy atoms, side chains up and down in turn), above a tank where copies drift to
  the electrode that pulls them. H⁺ are yellow balls that hop on and off with the right share of time; the number on each group is
  the average. Three peptides, Random, or build your own (1 to 8 letters, tapped or typed; one letter is a free amino acid with 2.2 and 9.5).
- **Tab 2, Separate a mixture:** three peptides of one length on a gel loaded in the middle, run left and right; three curves beside it.
- One main control, the pH, under the curve. Blue plus, red minus, violet pH, green pI, as in the notes' figures. Everything reads one value (`A.pH`).
- pI label: the hand answer when the solved curve is within 0.05 of it, else "about" the solved value; "?" gives both and says why.

## Test yourself (seeded, no limit)
Find the groups, Quick charge (also one letter swapped), Charge near a pKa, Find the pI, Which way does it move (one, or the farthest of four),
Match the curve, Pull two apart (on the gel; a wrong pH runs and shows it), One free amino acid. Charges and curves are "?" until
answered, on a fixed axis so its range gives nothing away. Common slips are named. `?seed=4242&type=sep` opens one.

## Model and accuracy
- Course pKa values (Chapter 2 notes): ends 3.3 and 8.0 in a chain, 2.2 and 9.5 free; D 3.7, E 4.2, H 6.0, C 8.2, Y 10.1, K 10.5, R 12.5.
- pI questions are kept to peptides whose hand answer is within 0.04 of the solved zero; charge questions within 0.02 of the hand method.
- Simplified, said behind "?": fixed pKa values, speed by net charge alone, slow H⁺, no buffer flow. Neutral histidine's other H is not drawn.

## Checks run (2026-12-27)
- `scripts/test/biochemistry-tool-peptide-charge-lab.test.mjs`: 800 random peptides at 29 pH values against a count over every on and off
  pattern; the notes' worked numbers; 300 problems of each type solved again; planted mistakes caught.
- Playwright (Chromium) at 390, 768 and 1440, with motion and with reduced motion (dark): real drags to both ends, keys, every button, building by
  keyboard, all eight types wrong then right. No console errors, no sideways scroll. By eye also 320, 844 by 390, 1024 and 1280 by 720.
- Frames: 17 ms at all three widths.

## Open
- On a phone on its side the picture is taller than the screen, as in Buffer Lab.
- Long peptides on a phone are drawn small. No real phone, screen reader program or students yet.
- The course home's tool line (`scripts/lib/course-homes.json`) is left to the lead, as three builders share that file.

## Files
`biochemistry/assets/tools/peptide-charge-lab.js`, `.css`, `math/peptide-charge-lab.js` (`BchMath.peptideChargeLab`),
`biochemistry/data/tools/peptide-charge-lab.json`, `scripts/lib/biochemistry-tool-checks/peptide-charge-lab.mjs`,
`scripts/test/biochemistry-tool-peptide-charge-lab.test.mjs`, `assets/covers/tools/biochemistry/peptide-charge-lab.svg`.
