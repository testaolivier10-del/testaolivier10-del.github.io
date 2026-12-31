# Tools v2: General Biology Cell Identity Lab (brief and build notes)

Status file for `generalbiology/tools/cell-identity-lab.html` (Gene regulation, topic transcription-factors-rna-control, also differentiation-stem-cells, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 4. Built 2026-12-31, reviewed 2026-12-31: PASS.

## The one main idea
**Every cell has the same genes. Its own set of transcription factors decides which run.** Second tab: a switch (enhancer) matters only in the cell whose factors fit it.

## Why students struggle (check 1): good
- Smith and Knight 2012 ([PMC3338261](https://pmc.ncbi.nlm.nih.gov/articles/PMC3338261), opened again 2026-12-31): 751 students after a college genetics course. 70.4% knew that a gene for eye color is in every
  cell; 20.2% put it only in eye cells and gametes. Of those who held that idea before the course and were still wrong after it, 81% kept it.
- So most get the headline. No study was found on enhancers, so the second tab rests on the course's own notes ("mixing up enhancer and promoter").

## Research (rule 10), 2026-12-31
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| PhET Gene Expression Essentials (first screen opened in the cloud browser; its canvas takes no clicks there, so not driven) | One gene with a named regulatory region and a toolbox of molecules to bring to it | One gene at a time, three abstract shapes as proteins: nothing links a set of factors to a kind of cell |
| HHMI Genetic Switches on LabXchange (used by the planner) | Several switches on one gene, each for another part of the body | Two slides with film; the student sets nothing |

NOVA's Regulating Genes was found and opened, but it needs Flash and no longer runs. d. Ours keeps all the genes in view while the student changes the factors, and the cell that comes of it is drawn beside them.

## The design
- **Make a cell:** one nucleus with five genes on their DNA, seen through a magnifier from the cell beside it. Tap eight factors in or out. A factor flies to its place on a switch; with both, the DNA loops,
  polymerases run, RNA leaves through a pore, the protein fills the cell and it takes its shape (beta cell, red cell in the making, rod cell, muscle fiber). Genes that are off stay in the picture. Cases: the four
  cells and One factor missing. Two full sets give a mixed cell, and the line says that no healthy cell does that.
- **Break a switch:** the gene BCL11A in a red cell in the making, a B cell and a nerve cell. A cut is made in all three; only the cell that used the piece loses the protein. Cutting the gene hits all.
- **Motion off:** every state stands complete, with a short fade.
- **Colors:** one per gene, shared by its factors, switch, RNA and protein. Each factor also has its own outline, so color is not the only sign.

## Test yourself (seeded, no limit)
Which genes run, Which factors are there, Same or different, Cut a switch, Read the experiment, Make the cell. At least 900 different problems of each kind in 1,500 draws. `?seed=102&type=set` opens one.
Factors drift unbound until a question is answered, so the picture never gives it away.

## Model and accuracy: every pair opened before use
| Gene | Factors here | Source |
|---|---|---|
| Insulin | PDX1, MAFA | [PMC5667467](https://pmc.ncbi.nlm.nih.gov/articles/PMC5667467): both act at the insulin promoter region; MAFA only in beta cells in the adult pancreas. NEUROD1, the plan's third, is left out |
| Beta-globin | GATA1, KLF1 | [PMC3882320](https://pmc.ncbi.nlm.nih.gov/articles/PMC3882320): both (and TAL1) sit on the control region and are needed for the loop and for transcription |
| Rhodopsin | CRX, NRL | [PMC3937059](https://pmc.ncbi.nlm.nih.gov/articles/PMC3937059): each alone a little, together ten times more than the sum or beyond (test cells, frog promoter) |
| Muscle creatine kinase | MYOD1, MEF2 | [PMC3157005](https://pmc.ncbi.nlm.nih.gov/articles/PMC3157005): both bind its enhancers; losing the MEF2 site or both MyoD sites of one cuts its activity by about 90% (mouse cells) |
| BCL11A | GATA1, TAL1 in red cells | [PMC4018826](https://pmc.ncbi.nlm.nih.gov/articles/PMC4018826): enhancer in intron 2; deleted, red cell lines lose BCL11A and B cell lines keep it (mouse cells) |

- Off, a trickle, strongly: logic, not rates. "One alone gives a trickle" is the CRX and NRL result taken as the rule for all four, and "?" says that real genes vary.
- The papers were read through WebFetch, which returns a summary. The 2023 approval (Casgevy, December 8) was seen in the titles of FDA and AABB pages, which were not opened.
- Drawn freely, and said behind "?": where the B cell and nerve cell switches of BCL11A lie; switches with two places instead of about ten; that adding two factors to a grown cell seldom changes its type.
- From general knowledge, for the reviewer to check: GAPDH in practically every cell; CD19 for B cells and neurofilament for nerve cells; CRX also in cones, MEF2 also in the heart.

## Checks run (2026-12-31)
- 6 node tests (all 256 sets of factors and all 16 cuts); the validator judges every option of 300 problems of each kind from their own words; `check-generalbiology-content.mjs`.
- Chrome: real taps on every factor, keys, cuts, the tour's first step, at 1440, 1280, 1024, 768, 390, 320, 844 by 390 and with motion off; every kind of problem wrong and then right. Looked at 390, 768 and 1440,
  390 and 1280 also in dark. No page errors, no sideways scroll, no clipped button.

## Open
- No real phone, screen reader or student. On a phone on its side the tray is below the fold.

## Files
`generalbiology/assets/tools/cell-identity-lab.js`, `.css`, `math/cell-identity-lab.js` (`GbiMath.cellIdentityLab`), `generalbiology/data/tools/cell-identity-lab.json`,
`scripts/lib/generalbiology-tool-checks/cell-identity-lab.mjs`, `scripts/test/generalbiology-tool-cell-identity-lab.test.mjs`, `assets/covers/tools/generalbiology/cell-identity-lab.svg`.

## Independent review (2026-12-31): PASS
Reviewed by an agent that did not build it, in Chrome at 1440, 1024, 768 and 390, light and dark, motion on and off.
- **Rules:** all 15 hold. The nucleus and the cell stand beside the flagship's picture; the loop, the polymerases and the RNA all move for a reason.
- **Fixed, the sentence ran ahead (rule 14), for more than two seconds.** It named the finished cell while the factor was still flying and the label said "No type yet". It now says what the student
  did ("You put MAFA in. Its place is on the insulin switch.") and gives the result when the picture has arrived. Read frame by frame with motion on: 269 states over four widths, 0 in conflict.
- **Fixed, a factor missing from the picture:** in "Which genes run?" a factor that fits no gene (often the trap) was in the text but not drawn. It now drifts in the nucleus, also after the answer.
- **Fixed:** at 1024 the line grew by a row and moved the picture (room is kept).
- **Model:** all six kinds solved from their own words with separate code, 600 each, every option judged, not only the right one: 0 disagreements.
- **Known faults:** none left. Check is never inside a scroll box; factors stay unbound until a question is answered.
- **Biology checked from knowledge:** the four pairs, BCL11A and fetal hemoglobin, GAPDH, CD19, neurofilament, CRX in cones and MEF2 in the heart are right.
- **Not perfect:** only one working tool could be driven for rule 10. On a phone on its side the tray is below the fold.

### Sources to open (not opened in this review: no web calls were allowed)
Smith and Knight 2012 (70.4%, 20.2%, 81%); PMC5667467, PMC3882320, PMC3937059, PMC3157005, PMC4018826; the approval date of Casgevy (December 8, 2023). None looks wrong.
