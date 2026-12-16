# Tools v2: Genetics Epistasis Lab (brief and build notes)

Status file for `genetics/tools/epistasis-lab.html` (Chapter 4, topic epistasis, Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-15. Independent review PASS 2026-12-15:
`docs/genetics-reviews/epistasis-lab.md`.

## The one main idea
**A modified ratio is 9 : 3 : 3 : 1 regrouped by what the genes do.** The four groups are passed on as always. What
changes is which of them look alike.

## Research (rule 10)
None could be operated from here. "Text" means the page's own text was read.

| Source | How it works | What we took | What we do better |
|---|---|---|---|
| dmccreary, Epistasis Ratio Calculator (text of its chapter, listed there as "Specified") | A menu of epistasis types; a 4 by 4 square colored by class; a chi-square on typed counts | Merged classes shown on the sixteen parts | The menu IS the list to memorize. Here the ratio follows from a pathway the student sets |
| dmccreary, Complementation Test Simulator (text, "Specified") | Pick two mutants, see the F1, fill a matrix | Nothing here; a good base for a later tool | |
| StarGenetics, MIT (text) | Mating experiments with drawn organisms | Counts to reason back from | The page does not mention pathways |
| Biology Corner, Labrador worksheet (text) | Four crosses by hand, with "yellow is epistatic" as a rule | A real example for "?" | States the rule, does not show why |

The gap: none joins the pathway to the regrouping.

## The design
- **Picture:** an Iceland poppy and a cell of its petal. In the cell, genes A and B on pieces of chromosome, the
  enzymes they make, and three compounds as molecules of three shapes. Below, the offspring in wooden boxes: one poppy
  is one part.
- **Break a gene** (tap): its enzyme goes, the molecules pile up in front of the missing step, the cell and the flower
  take that color, and "this plant" moves to its group in the boxes.
- **Gene B's job** (tabs): Next step, Same step, Blocks, Own color. **Middle color** (tap): yellow or white. Together:

| Job | Middle yellow | Middle white |
|---|---|---|
| Next step | 9 : 3 : 4 | 9 : 7 |
| Same step | 15 : 1 | |
| Blocks (B stops step 1, A does step 2) | 12 : 3 : 1 | 13 : 3 |
| Own color (A yellow, B pink, both look orange) | 9 : 3 : 3 : 1 | |

- **The regrouping** (about 1.9 s): the boxes part into 9, 3, 3 and 1, each group takes its color, groups that look
  alike slide into one box, and the total appears.
- **The cross** (tap): F2 or testcross. In a testcross four poppies stand, one per group.
- **Under the picture:** the cause line for this plant, then one sentence on what was added.
- **Short laptop screens** (`G.low`, picture under 540 px): the title line sits beside the tabs and the cell is lower, so
  the flowers keep their room.
- **Phones:** genes stay in the middle of the cell, top and bottom, so they never move when the job changes.

## Test yourself (same picture, seeded, no limit)
Find the ratio; Testcross ratio; Find gene B's job (counts, set on the picture); Find a hidden parent (counts and its
flower, set on the picture). Two hints, "Show the answer" after one try, full working, "Open this pathway in Explore".
- Counts are drawn at random and kept only when the true answer fits well (Pearson's statistic under 1.6) and every
  other allowed answer fits badly (14 or more). In "Find gene B's job" each count also rounds to its true part of 16.
  Otherwise another sample or cross is drawn.
- A wrong answer is told which group to look at, or what it would have given.
- `?seed=12345&type=job` opens one problem. Records: `epistasis-lab:<type>-<pathway>:answer`.

## Decisions
- **No complementation tab.** It asks another question (is it the same gene?) with another picture (two mutant parents
  and their F1). It would need a second row of tabs over gene B's jobs. It deserves its own small tool for the topic
  complementation: cross two white mutants and look.
- **9 : 6 : 1** (in the notes' table) is not here: it needs doses of color, not a working or broken step.
- In 12 : 3 : 1 the covering gene is B, here and in the notes' table and figure (changed in the review). 12 : 3 : 1 and
  13 : 3 are one pathway with another middle color, so letting A cover in one of them would swap the genes.

## Accuracy
- The poppy's pathway is invented and said to be so in "?", with independent assortment, one working allele being
  enough, and "not to scale".
- Real examples in "?": Labrador coat color, sweet peas, shepherd's purse, summer squash.
- "Always on" marks the enzyme that every plant has, in "Blocks".

## Files
`genetics/assets/tools/epistasis-lab.js` and `.css`, `math/epistasis-lab.js` (`GenMath.epistasisLab`),
`genetics/data/tools/epistasis-lab.json`, `scripts/lib/genetics-tool-checks/epistasis-lab.mjs`,
`scripts/test/genetics-tool-epistasis-lab.test.mjs`, `assets/covers/tools/genetics/epistasis-lab.svg`.

## Checks run (2026-12-15)
- Model: 24 pathways (6 arrangements, 4 color sets) with all 81 pairs of parents against a separate enumeration of
  every egg with every pollen grain, each offspring walked along the pathway. 300 seeded problems of each of the 4
  types; one right answer each, no other answer fits the counts (statistic 12 or more).
- Playwright sweep of every job, middle color, gene setting and cross, and 12 problems solved to the end: no text
  overlap, nothing outside the picture or its box, flower, words, boxes and molecules agree with the enumeration, no
  sideways scroll, no console errors. 320, 360, 390, 430, 600, 768, 1024, 1440, 1920 light; 390, 768 dark; 390, 1440
  reduced motion. Dark 1440 and a phone on its side: looked at, not swept.
- Keyboard (order, Enter, Space, arrows), names, live text, 40 quick presses, leaving mid animation, hints, tour, "?".
- Work per frame of a job change at 1440: about 1 ms on the main thread (Cross Builder 3, Water pollution 8, same
  machine). Frame times there were uneven (CPU slowed 4 times: median 17 ms, 95th percentile 100 ms), but the machine
  was overloaded by other work and has no GPU, so smoothness is not proven.

## Open
- No real phone, no screen reader program, no students yet. The sweep scripts are not in the repo.
