# Transplant Match Lab (Immunology, fifth tool, Premium)

Built 2026-12-31 under `docs/tools-v2-standard.md` and pick 5 of `docs/college-courses-3-tools/immunology.md`. Topic
`hla-matching-crossmatch`; also `hla-genetics`, `graft-rejection`.

**One idea.** A match compares genes, a crossmatch looks for antibody, and only the second (with the blood group) can
stop an operation.

Files: `immunology/assets/tools/transplant-match-lab.js` and `.css`, `immunology/assets/tools/math/transplant-match-lab.js`,
`immunology/data/tools/transplant-match-lab.json`, `scripts/lib/immunology-tool-checks/transplant-match-lab.mjs`,
`scripts/test/immunology-tool-transplant-match-lab.test.mjs`, the cover, one entry each in `pages.json` and `course-homes.json`.

## Evidence that students struggle
Strong, from the plan: transplantation barriers sit in the lowest ten topics in all three cohorts of Parker and Zavala-Cerna
(63.5 / 58.5 / 62.6% right first time; **medical** students), and trained laboratories themselves split on virtual crossmatches
([Frontiers in Genetics 2023](https://www.frontiersin.org/articles/10.3389/fgene.2023.1256498/full)).

## Rule 10: the best existing versions
a. **Opened.** The OPTN cPRA calculator (opened and driven for the plan, 2026-12-30). The
[Kidney Exchange Game](https://www.dcs.gla.ac.uk/research/algorithms/IP-MATCH/kidney_exchange_game/stageone.html) of Glasgow and
Edinburgh (opened 2026-12-31 and read; its board is drawn on a canvas the cloud browser could not drag on, so it was **not
played**). A search found no teaching tool for the crossmatch itself.
b. **Smart, and taken:** the exchange game draws each pair as an arrow and judges each arrow alone; the calculator uses the real
loci and says plainly what its number means.
c. **Fixed here:** the game knows blood groups only and opens with four paragraphs; the calculator refuses a typed "A2", shows no
example and never says what the percentage does to a search. Neither shows a crossmatch.
d. **Ours:** tap a person, and the three questions a lab asks are answered in front of you, in order, by cells that clump, live or
die, until the kidney arrives or is stopped.

## The picture
A clinic corridor with the rendered cast (`LevlFx.art.person`): the patient left of a dotted line, the donors right. In front,
three panels: red cells in the patient's serum, white cells in the same serum (canvas; HLA types are colored knobs, antibodies dock
on the knob they fit, complement kills, dye goes in), and the typing cards (new types turn pink). A kidney travels along an arc and
stops at the line when a test says no. Second tab: a hundred donors who fade as antibodies are added.
**Main control:** tap a donor. **Secondary, quiet:** how the crossmatch is done (killing, flow, beads). Five cases.

## The model (`ImmMath.transplantMatchLab`)
- Blood group, mismatch count, haplotypes, cPRA and the chance over n donors: exact, from the course notes.
- Order of the three tests, and what they mean for a graft: [PMC8428642](https://pmc.ncbi.nlm.nih.gov/articles/PMC8428642/) (opened):
  1969, 24 of 30 immediate failures had a positive crossmatch against 8 of 195 with a negative one; adjusted first year
  graft loss 5.01 times with a positive cytotoxic test and 1.64 times with a positive flow test alone.
- The hundred donors: drawn once (seed 26) from allele frequencies in 312 European Americans, [PMC2742900 table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC2742900/table/pone-0007157-t002) (opened).
- **Chosen, not measured:** three steps of antibody amount and which test sees which; which people carry what.
- Simplified, on "?": six places only, antigen level types, genes drawn independently, white cells carry both classes, no treatment that removes antibody.

## Test yourself (eight kinds)
`count`, `stop`, `serum` (virtual crossmatch), `swap`, `haplo`, `sibs`, `cpra`, `tests`. The cards never mark a new type and the arrows
never take a color while a question is open; they do afterwards. Typing cards list types in number order, so a card never gives a haplotype away.

## Checks
9 node tests and the content check pass: 2,400 seeded problems solved again with separate code (blood groups from a table, siblings by
counting every family). The test caught one real fault: with the first choice of antibodies "Nearly everyone ruled out" left nobody at all.
Looked at: 390, 768, 1440, light and dark; 844 by 390, 1024 by 768 and 1280 by 720; reduced motion; the quiz driven through the page
(wrong, then right); keyboard on the donors; "?" and the tour. No console errors, no sideways scroll.

## Weak points for the reviewer
- `tests` has 8 questions (15 with their changed words) and `sibs` 18; the other six run into the hundreds.
- At 1280 by 720 the cases sit half below the fold.
- "A warning, not a stop" for a positive flow test alone is a teaching line; centers differ, and "?" says so.
