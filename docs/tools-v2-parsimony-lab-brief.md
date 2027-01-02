# Tools v2: Evolution Parsimony Lab (brief and build notes)

Status file for `evolution/tools/parsimony-lab.html` (Chapter 3, topic parsimony, Premium). Standard: `docs/tools-v2-standard.md`.
Built 2026-12-28; independent review the same day: **PASS** (last section).

## The one main idea
**The best tree is the one that needs the fewest changes to explain the table beside it.**

## Why students struggle (check 1)
- Named in the plan, not readable: Halverson 2011 (doi 10.1007/s12052-010-0307-0; Springer answered 503, the open copy was refused).
- Named in the plan, read through a page summary: doi 10.1186/1936-6434-6-16. 160 college students drew a tree of 20 organisms. After
  teaching only about 55% of the trees had a single common ancestor, and classification errors did not fall. It says nothing on parsimony.
- Added: Hobbs, Johnson and Kearns 2013 (PMC3846518, passages read). It calls building realistic trees complex and says that students
  struggled to learn it in one lab. After five assignments made for it, 57.8% built an error free tree in the exam. Building the most
  parsimonious pattern did not improve on the survey, and 18 students (one before) added homoplasy that was not needed.
- So the struggle with **building** trees is shown, and with the most parsimonious one in one course. The evidence on counting changes is thin.

## Research (rule 10)
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| NOVA Labs, Evolution Lab, Build a Tree. Opened, first puzzle reached; its drawing could not be dragged with our browser | Species are dragged into a tree at once; traits as colored dots | Video and menus first, levels locked; right or wrong only, no count of changes |
| Build-a-Tree (TIDAL Lab), the game NOVA uses, with its designer's account. Opened and read, same limit | Later versions let players rearrange without starting over | He reports that in the first one a wrong tree had to be pulled apart, traits were hard to tie to species, and players fell back on random tries |
| Interactive Cladogram Builder (dmccreary). Opened twice, the drawing never loaded; its text read | Table beside the tree | Places names in fixed slots of a given tree, so no other tree can be tried |

Not opened: Understanding Evolution, Using parsimony (connection timed out). No free tool was found where a student rearranges a tree and sees the count.
d. Ours lets the student hang any branch anywhere, marks every change on its branch, and counts them against the table at once.

Nearest LevlPrep tool: AP® Biology Tree reading. It reads given trees and places traits; it never scores a tree or compares two.

## The design
- **Picture:** a tree on its side, drawn animals at its tips, each in line with its row of the table. Changes are lettered marks on the branches,
  blue green when the trait changes as seldom as it can, orange when it changes more often. Under each column its count, top left the total.
- **Hands:** drag an animal or a branch point onto a branch (it lights gold), or tap it and then tap a branch. Same with Tab and Enter. Undo, Start again.
- **After a move** the tree regrows, the marks drop in from the root outward, and the numbers count the marks that are visible.
- **Count the changes** goes one trait at a time and colors the branches by its states. A tap on a trait does the same for that one.
- **Tab 1:** lamprey, shark, frog, lizard, pigeon, bat, mouse. Starts at 12 with bat beside pigeon; best 9, and wings still change twice.
- **Tab 2:** camel, pig, cow, hippo, whale with seven insertions, as in the notes' figure. Starts at 12; best 7, one change each.

## Test yourself (seeded, no limit)
Count one site, Score a tree, Informative sites, Sites that do not fit, Compare three trees (ties happen), Find the best tree (on the picture).
Invented DNA of invented birds, 4 to 7 taxa. Over 1000 different ones of each kind in 1200 draws. `?seed=16&type=best` opens one.

## Model and accuracy
- Fitch's algorithm for any tree the student builds. The marks are one way to get that number, said behind "?".
- The best score comes from scoring every tree (945 and 15). The best animal tree is the accepted one.
- Traits: checked against sources by the reviewer (last section). Insertions: the notes' own table (Nikaido 1999, Shimamura 1997, simplified).

## Checks run (2026-12-28)
- Fitch against a search over every state at every branch point, 858 trees and sites of 3 to 6 taxa, and against Sankoff costs; the marks replayed
  from the root give the table back. The notes' worked problem gives 5, 6 and 7. Every move from every tree gives a whole tree, and all 945
  and 15 trees can be reached. 300 problems of each type solved again (100 full searches).
- Chrome: real drags, moves by keys, undo, count, a tapped trait, both tabs at 1440 light and 390 dark with reduced motion; each problem type
  wrong then right at 1440, 390 and 1024 dark; 320, 768, 844 by 390 and 1920 for layout. No page errors, no sideways scroll.

## Open
- On a phone two or more marks on a short branch still stand in two rows, now at a readable size. No real phone, screen reader or student.

## Independent review, 2026-12-28: PASS
- Recomputed with separate code (Sankoff costs, own list of trees): animals 12 at the start, best 9 on one tree of 945; whales 12 and 7 on one of
  15; 400 problems of each type (120 full searches). No errors. 800 random moves at each of seven sizes: the marks always add up to the score.
- Traits against sources (Wikipedia: Lamprey, Tetrapod, Amniote, Feather, Beta-keratin, Mammal, Convergent evolution): lampreys have no jaws; frogs,
  lizards, birds and mammals are tetrapods; lizards, birds and mammals are amniotes and frogs are not; feathers are only in birds today; hair and
  milk mark mammals; wings of birds and bats arose separately. Beta-keratin is given for birds and reptiles. One page also lists pangolins, which
  are not in the table. That sharks are not tetrapods follows from the pages; none says it in words.
- Rule 10: the NOVA page was opened and is as described up to its start; the game itself, Build-a-Tree and the Cladogram Builder were not replayed.
  The table says openly what could not be used, so parts a to d are honest, but no rival was played through. PMC3846518 could not be reread (fetch limit).
- Seen at 390, 768, 1024 and 1440, light and dark, beside the unlocked flagship; a real drag, the count, wrong then right answers.
- Fixed: a branch is now as long as its marks need, and marks use two rows only when one does not fit (radius at 390: 7.2 px at the start, median 8 and
  least 6.6 over 400 trees; at 320 still 5.5 to 8). While counts are hidden all branches ask for the same, so the drawing gives nothing away.
- Fixed: the first cue lies on the outgroup's bare branch and names the animal ("Drag the bat to another branch"), and that animal glows.
- Fixed: "no trait cares about that move" is now "that move changed no count"; on a phone the line under the picture stays at two rows.

## Files
`evolution/assets/tools/parsimony-lab.js`, `.css`, `math/parsimony-lab.js` (`EvoMath.parsimonyLab`), `evolution/data/tools/parsimony-lab.json`,
`scripts/lib/evolution-tool-checks/parsimony-lab.mjs`, `scripts/test/evolution-tool-parsimony-lab.test.mjs`, `assets/covers/tools/evolution/parsimony-lab.svg`.
