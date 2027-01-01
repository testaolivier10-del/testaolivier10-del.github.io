# Tools v2: Neighborhood Moves Lab (brief and build notes)

Status file for `sociology/tools/neighborhood-moves-lab.html` (Chapter 11, `race-ethnicity`, topic `segregation`, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 6. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**A divided map does not tell you its cause.** Mild wishes can draw one, and so can a rule that shuts a door. In US cities laws, deeds and lenders did much of it.

## Why students struggle (check 1: thin)
As the plan says: students tend to read a pattern as somebody's plan or as what each person wants, but the studies found are about ants, natural selection and class games, not housing. It stands on check 2 (nobody predicts the result) and on the wrong idea that the lesson names.
The danger is the opposite one, that the model excuses the history, so the history is on the picture at every moment.

## Research (rule 10)
| a. In the cloud browser, 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| [Parable of the Polygons](https://ncase.me/polygons/), opened and read again, its boards loaded; not played by the builder (nor by the planner) | One rule in one sentence; also starts from a sorted town | A long page; wishes are the only cause on offer; ends with a moral |
| NetLogo Web, Segregation: run by the planner (50.3% to 75.8% at 30% wanted); not run again | One number tells the story | Lab controls; colored squares; nothing about barriers |

d. Ours runs one town twice, by wishes and by a closed door, so the student sees that the map alone cannot say which, and reads on the same picture what US cities did.

## The design
- One town of 144 houses from above: 126 households, each a flag (blue or orange), 18 empty houses with a sign. A household travels by van; its old house goes dark. No people are drawn, so nobody stands for a group.
- **1, Wishes:** drag how many like neighbors each household wants (none to half), then Let them move. Boxes on the lawn mark who wants to go. Four towns, one of them sorted with the wishes gone. Tap a house to count its neighbors.
- **2, A closed door:** nobody wishes anything. Deeds (papers on the lawns, more each year), lenders (a red line around Mill Side), a city law (barriers) or no rule. Drag 0 to 40 years. The rule stays, ends in year 20, or ends while a money gap stays.
- **The board on the picture** (at its foot, on a phone on top): on tab 1 "This town has only wishes. In US cities laws, deeds and lenders kept Black families out of most areas for decades", with a button to tab 2. On tab 2 the real case with its dates for the rule that is chosen.
- On a phone the town is drawn turned, so every house keeps its neighbors.
- Under the picture a plain sentence (`K.cause().say`), no pills; said when all vans have arrived.

## Test yourself (seeded, no limit)
Who wants to move? (three households, a percent, how many it needs), Which house can they take? (a rule and a wish together), Person or pattern?, Same map, which cause? (which finding would tell), Work out the index (index, one gap, households that would have to move), How was the door closed? (law, covenant,
redlining, steering, blockbusting, exclusionary zoning). The first two, the third and the index play the answer on the picture. `?seed=78&type=open` opens one. Over 1,400 different problems in 1,500 draws for every kind, but two are thinner than that sounds: **How was the door closed?** has 18 cases
with other years and towns, and **Same map, which cause?** draws on 16 findings.

## Model and accuracy
- **Wishes** (Schelling 1971): one household at a time, by chance, to an empty house by chance that suits it. Average over 60 towns, share of like neighbors at the end: 50% (no wish), 52, 57, 76 (3 in 10), 81, 87% (half). The plan's 77, 82 and 87% on a square town agree.
- **A closed door:** eight households a year move for reasons of their own. After 40 years about 79% (law), 76% (deeds), 88% (lenders), 50% (no rule). All rates, the 12 years for the deeds and "one in seven can pay" are invented; "?" says so.
- After the rule ends, with no wishes and no money gap, the town mixes again in about 20 years. Real cities did not. The sentence says so and draws the honest conclusion: more than the old rule held them.
- **Dates on the board:** Baltimore 1910, Richmond 1911 and 1917 ([Bill of Rights Institute](https://billofrightsinstitute.org/activities/residential-segregation-in-city-zoning-laws-1910-1911/), [Buchanan v. Warley](https://supreme.justia.com/cases/federal/us/245/60/)); deeds until 1948
  ([MNopedia](https://www.mnhs.org/mnopedia/search/index/thing/racial-housing-covenants-twin-cities)); FHA from 1934 until the 1960s, and 1968 ([Federal Reserve History](https://www.federalreservehistory.org/essays/redlining)); index 72.7 (1980) and 55.2 (2020)
  ([Logan and Stults 2021](https://s4.ad.brown.edu/Projects/Diversity/Data/Report/report08122021.pdf), table 4; its text says 77 for 1980, the lesson uses the table). All read as page summaries.
- [Clark and Fossett 2008](https://ccpr.ucla.edu/wp-content/uploads/2024/04/Understanding-the-social-context-of-the-Schelling-segregation-model.pdf): wishes alone can do it, and data on real cities cannot easily part the causes. So the tool never gives shares.

## Changed from the plan
16 by 9 houses, not 12 by 12 (it fills the stage and can be turned). Orange flags, not yellow doors: yellow has been used as a word for people. Three doors instead of one, each with its own real case. The rule can end in two ways.

## Checks run (2026-12-30)
- Node test (10): every move followed one by one with neighbors counted by distance; every move of a closed town checked against the rule of its year. Validator: 300 problems of each kind solved again from the words and the town; wrong keys put in on purpose were all caught. `check-sociology-content.mjs`.
- `scripts/tools-v2/sgy-neighborhood-moves-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844), 390, 768 and 1440 dark, 390 with motion off. Every town and wish, Play and Stop, every rule and ending, both ends of
  both knobs, 18 problems wrong then right. The share is counted again from the picture at every look, the board must be there and cover no house. No page errors, no sideways scroll, no problems left.
- Shots looked at: 390, 768, 1440 light and dark, 1024 and a phone on its side, beside the flagship's. Found that way or by the sweep and fixed: flags hidden behind the next house, the board growing over the last row, vans that jumped when the sentence got a line longer, a label off the edge on a phone on its side.

## Review (independent, 2026-12-30): PASS
- Model written again and run on other towns: 50, 53, 57, 77, 82, 87% for the six wishes (the tool: 50, 53, 57, 76, 81, 86) and all twelve pairs of rule and ending within 3 points. 12,200 problems: every one with a town, a table or a number solved again from its words, 0 disagreements; the history cases read by hand.
- **History on the picture:** on a phone the board lay under the fold, so the first screen showed wishes only. It now stands on top of the picture there. Its text on tab 1 said that laws, deeds and lenders "drew much of the map"; it now
  says "This town has only wishes. In US cities laws, deeds and lenders kept Black families out of most areas for decades." No share is given, since the studies give none.
- Fixed: "Real cities did not [mix again]" stood beside a board that says 73, then 55. Now "Real cities mix far more slowly".
- **Dates opened** (page summaries): Baltimore 1910 and Richmond 1911 (Bill of Rights Institute), Buchanan v. Warley, 5 November 1917 (Justia; the case itself came from Louisville), covenants against Black, Asian, Jewish and other buyers, not enforced after Shelley
  v. Kraemer 1948 (University of Washington), the FHA from 1934 until the 1960s and the Fair Housing Act of 1968 (Federal Reserve History), 72.7 and 55.2 (Logan and Stults, table 4). All stand.
- Vans drive on when the line grows (45 px, three widths), and the years knob stays under the finger. The phone picture is 748 px tall now.

## Open
- No real phone, screen reader or student. Tapping a house to count is for pointer and touch only.
- On a phone a house is about 40 by 24 px: colors and lawns read well, single houses are small. On a phone the picture is 748 px tall, so the sentence can lie under the fold.
- Violence is named behind "?" and in the board for "No rule at all", not drawn.

## Files
`sociology/assets/tools/neighborhood-moves-lab.js`, `.css`, `math/neighborhood-moves-lab.js` (`SgyMath.neighborhoodMovesLab`), `sociology/data/tools/neighborhood-moves-lab.json`, `scripts/lib/sociology-tool-checks/neighborhood-moves-lab.mjs`,
`scripts/test/sociology-tool-neighborhood-moves-lab.test.mjs`, the sweep above, `assets/covers/tools/sociology/neighborhood-moves-lab.svg`.
