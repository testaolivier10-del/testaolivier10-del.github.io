# Tools v2: Genetics Pedigree Solver (brief and build notes)

Status file for `genetics/tools/pedigree-solver.html` (Chapters 3 and 5, topic autosomal-pedigrees, Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-15. Independent review PASS 2026-12-15: `docs/genetics-reviews/pedigree-solver.md`.

## The one main idea
**You find the mode of inheritance by ruling modes out, one family member at a time.** Give everyone the genotypes a
mode allows. Either the whole family fits, or a parent and child cannot both be right.

## Research (rule 10)
None could be operated from here. What follows comes from automated summaries of each page's text, so nothing is
claimed about how they feel in the hand.

| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Duke, Pedigree Analyzer | Random pedigrees; pick the modes that are consistent from a menu, then enter the genotypes that can be inferred, with a counter | More than one mode can be consistent; genotypes are part of the answer | Nothing in its text says who breaks a mode. Ours shows the people and why |
| dmccreary, Pedigree Analyzer | 12 fixed pedigrees, four modes, one answer each, a hint when wrong, genotypes on hover | Genotypes on the picture | Fixed set, one answer each; hover does not suit a phone |
| Carnegie Mellon, Genetics Cognitive Tutor | Pedigree modules for the mode and for carrier probabilities, with cases that cannot be decided | Families that leave the mode open; risk beside mode | |
| Wolfram, Mendelian Inheritance Pedigree | Not readable | Nothing claimed | |

The gap: none was found where you change the family yourself and see a mode break or recover.

## The design
- **Picture:** a family of framed portraits on a wall, in the standard symbols: square frame male, round frame female,
  filled purple affected. Portraits are one color, so nothing but the fill can be read as a trait. The lines are the
  standard ones. Each frame has a name plate that holds the two alleles.
- **Try a mode:** plates fill in person by person from the symbol alone; then each deduction is one step, with the
  allele traveling along the lines from parent to child; then the verdict. A mode that breaks stops at the first child
  who cannot be, with that child and the one or two parents in red, and the plate shows what the child would have.
- **The card** under the family says why in one or two short sentences, with Back and Next. It plays on its own until
  Back or Next is pressed. Each mode button keeps a check or a cross for this family.
- **Tap a person** to change whether they are affected. The mode on show is worked out again at once. Undo goes back.
- **Two or more modes fit:** the card says which is likelier if the trait is rare (fewer people bring the allele in),
  or that the family does not settle it. Same method as step 3 in the notes.
- **Small screens:** under 378 px wide the five modes take two rows; on a phone on its side the modes stand in a column on
  the left; trying a mode scrolls the card into view when it is cut off.
- **Chapters:** opens with the two autosomal modes. The second tab, "With X-linked (Chapter 5)", adds X-linked
  recessive and dominant and Y-linked. `?x=1` opens on it. Autosomal problems never mention the X.
- **Outside the picture in Explore:** two tabs, one purpose line, "Show me how".
- **Color per idea:** purple = affected and the allele that causes it; red = breaks the mode; green = fits; blue = asked.

## Test yourself (same picture, seeded, no limit, autosomal or with X-linked)
- **Which modes fit:** mark every mode "Fits" or "Ruled out", so an open family has an exact answer. Afterward any mode
  can be shown on the picture, with a label that names it.
- **Who rules it out:** tap the people. Two for X-linked and Y-linked modes, three for autosomal ones, since there it
  takes both parents and the child (the question asks for "parents and child", and the answer says why both are needed). Only families with exactly one such group are asked.
- **Find a genotype:** with "Cannot tell" as a choice.
- **Risk for the next child:** past children do not matter, 2/3, one generation on, unaffected children as evidence,
  dominant; X-linked carriers, carriers updated by unaffected sons, X-linked dominant fathers. A fraction, decimal or
  percent. Named slips get their own reason.
- Two hints, then "Show the answer". Every problem ends with the full working and "Open this family in Explore".
- `?seed=12345&type=risk&x=1` opens one problem. Records: `pedigree-solver:<type>-<a or x>:answer`.

## Accuracy
- Assumed: complete penetrance and no new mutation, said on the opening card, on the card when a mode is ruled out
  (once the "Tap a person" hint has done its job) and in every question (`ASSUME`); parents as drawn, behind "?". In risk problems people who joined the
  family carry the allele only if the family shows it; the question says so when it matters.
- For these families every misfit sits in one person, one parent and child, or one couple and child, and the steps
  reach every genotype that can be known. Both were checked against full enumeration, not assumed.
- `A_` as in the notes; an open second X is written X_.

## Files
`genetics/assets/tools/pedigree-solver.js` and `.css`, `math/pedigree-solver.js` (`GenMath.pedigreeSolver`),
`genetics/data/tools/pedigree-solver.json`, `scripts/lib/genetics-tool-checks/pedigree-solver.mjs`,
`scripts/test/genetics-tool-pedigree-solver.test.mjs`, `assets/covers/tools/genetics/pedigree-solver.svg`. It places
people with its own code: tool pages do not load `gen-pedigree.js`. The validator checks the numbering against it.

## Checks run (2026-12-15)
- Solver against a separate enumeration of whole families: 2,000 random families (400 a mode, half with symbols
  changed), each tried in all 5 modes: fit, the people who break it and every person's genotypes. No difference. The
  committed test runs 1,500.
- 300 seeded problems of each of the 4 types, autosomal and X-linked (2,400): one right answer each.
- Playwright, 372 flow checks at 390, 768 and 1440, light and dark: keys, names, live text, undo, stepping, quick
  presses, leaving mid animation, blank, wrong and right answers, hints, shown answers. No console errors.
- Overlap sweep, 40 families in 5 modes and 60 problems at each of 7 sizes from 360 to 1920 wide (reduced motion):
  nothing overlaps, is cut off or scrolls sideways.

## Not done
- Mitochondrial inheritance: Chapter 5 teaches it (5.6, after X-linked pedigrees, 5.3). The tool leaves it out, says so
  behind "?" with the pattern to look for, and asks about "these five modes". Could be added to `MODES`.
- Related parents, deceased and proband marks: the drawing and the generator have none.
- No real phone, Safari, Firefox, screen reader program or students yet. Frame rate measured only on a busy shared
  machine without a GPU (see the review).
- The browser sweep scripts are not in the repo.
