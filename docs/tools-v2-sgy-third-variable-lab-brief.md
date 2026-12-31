# Tools v2: Sociology Third Variable Lab (brief and build notes)

Status file for `sociology/tools/third-variable-lab.html` (Chapter 2, topic `variables-causation-soc`; problems also on `reading-tables-soc` and `social-epidemiology`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 2. Built 2026-12-30; reviewed the same day: PASS.
(`docs/tools-v2-third-variable-lab-brief.md` is Introductory Psychology's tool of the same name.)

## The one main idea
**Compare people who are alike in the third variable, and a gap can vanish, shrink, stay or turn round. Nobody changes; only who is compared with whom.**

## Why students struggle (check 1: strong)
- [Seifert and others 2021](https://link.springer.com/10.1186/s41235-021-00347-5), opened again by the builder (page summary): 97 third and fourth year psychology students. Before teaching, 34% gave only one other explanation of a
  correlation; the score for other explanations rose from 1.68 to 2.44, and was 2.40 a week later.
- Batanero (19 students) and Schneiter 2013 (53 of 60 could spot a reversal, the table shows little of why): the planner's reading, not opened again.

## Research (rule 10)
| a. Existing tool, in the cloud browser 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| Simpson's Paradox Model, Bilkent (planner ran it) | Rates inside the groups are fixed, only the mix moves | Four sliders, five number cards, two charts, no people; only the reversal |
| Simpson's Paradox Applet, Utah State (opened again; the page drew its text over the applet, no slider moved) | Real data sets, the mix as a slider | A line plot that has to be taught first, a page of instructions |

d. Ours lets the same eighty drawn people walk from two crowds into halls of like people, so the student sees that nobody changed, and it shows all five endings, not only the reversal.

## The design
- **Picture:** a town square, two crowds of 40, a sign over each. A green flag held up means yes. Everyone wears a ticket, round amber or square blue: the third variable. Two flagpoles between the crowds carry the
  percents; the space between the flags is the gap.
- **First move:** the switch "All together / Same age". Two halls rise and everyone walks to the hall of their ticket. **Main knob:** how unevenly the third variable is spread over the crowds, 5 to 35 of 40. The halls' gaps stand still while the gap for all together moves.
- **Five towns:** The gap vanishes (newspaper, voting, age: the lesson's own case). It shrinks (homeowners, clean-up, years on the street). It stays (asked in person, meeting, side of town). It turns round (two clinics, mild and severe cases). A hidden gap (job course, years out of work).
- **One color per idea:** green yes and its percent, magenta the gap, amber and blue the tickets. Looks are never tied to a crowd, a ticket or a flag (tested).
- **Motion:** people walk, flags go up, halls rise; the flags on the poles climb only when all have arrived, and only then does the sentence give the result. Motion off: a short cross fade.
- Under the picture a plain sentence (`K.cause().say`), no pills.

## Test yourself (seeded, no limit)
Which percent? (the base), Find the gap (all together, inside one group, or next year's mix), What happens to the gap?, Name the third variable, What explains the link? (third variable, other way round, chance, or a cause shown by a lot), Compare two towns fairly (a standard
town's weights). The picture plays each answer. Over 1,400 different problems in 1,500 draws for the four kinds with numbers. The two in words repeat sooner: 13 cases with 8 sets of answers each, and 10 links with up to 4 clues in 2 wordings; only the numbers go on.
`?seed=71&type=std` opens one.

## Model and accuracy
- Adapted from Introductory Psychology's model: same question, same verdicts (gone, less, same, turned; "hidden" added). Its cloud and r are not used: sociology reads tables, so here everything is yes or no and the link is a gap in points.
- Whole people. Crowds of 40, the mix in steps of 5, percents inside a group in steps of 20, so every count is a person. Newspaper: 40% of the young and 80% of the old vote in both crowds; 70% against 50% all together. The plan's 40% and 70% became 40% and 80% for that reason.
- All towns are invented and say so. **One real case, behind "?":** Berkeley 1973, 44% of 8,442 men and 35% of 4,321 women admitted, no such gap by department (Bickel, Hammel and O'Connell 1975). Read in [a secondary source](https://www.refsmmat.com/posts/2016-05-08-simpsons-paradox-berkeley.html), not
  in the paper; the reviewer should open the paper.
- "?" also says when not to split (something the cause brings about) and what is simplified (one third variable, equal gaps, no chance).

## Checks run (2026-12-30)
- Node test (8) and validator (300 problems of each kind solved again by counting the people one by one), `check-sociology-content.mjs`.
- `scripts/tools-v2/sgy-third-variable-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844 and 667), dark, motion off. Real drags to both ends in all five towns, keys, 18 problems wrong then right; at every
  moment the people in each crowd were counted and no result was given while anyone walked. No page errors, no sideways scroll. (First run: the line was read too strictly at 55%, and motion off lost the "you changed the mix" sentence; both fixed. Looking at the shots found the halls' signs left over from the town before; fixed, and now checked.)
- Shots looked at: 390, 768, 1024, 1440, light and dark.

## Independent review (2026-12-30): PASS, after three small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds each of Which percent?, Find the gap, What happens to the gap? and Compare two towns fairly from their tables, 0 disagreements. Name the third variable and What explains the link? were read, not computed.
- Fixed: (1) "Percent who voted" stood on the clock tower: the clock moved into the gable; (2) long ticket names were printed at about 9 px, and cut off at the edge of a phone: now two rows, inside; (3) at 768 five answers hid the Check button in a scroll box.
- Sources opened (page summaries): Seifert 2022 (34%, 1.68 to 2.44, then 2.40). Berkeley: the abstract of Bickel, Hammel and O'Connell (the gap goes away by department, a small one in favor of women is left) and a University of Pennsylvania page with 8,442 and 4,321 applicants, 44 and 35%. The paper's full text was not open.
- Not blocking: the two kinds in words repeat soonest.

## Open
- No real phone, screen reader or student. On a phone the first cue covers the knob until the first tap.
- When the numbers are not mirrored (Test yourself, next year's mix) a few people fade out and others come in.
- The flag means a yes in many forms (voted, were well, own a home); its meaning stands over the poles only while all are together.

## Files
`sociology/assets/tools/third-variable-lab.js`, `.css`, `math/third-variable-lab.js` (`SgyMath.thirdVariableLab`), `sociology/data/tools/third-variable-lab.json`, `scripts/lib/sociology-tool-checks/third-variable-lab.mjs`,
`scripts/test/sociology-tool-third-variable-lab.test.mjs`, the sweep above with `scripts/tools-v2/sgy-sweep-lib.mjs` (for the course's next sweeps), `assets/covers/tools/sociology/third-variable-lab.svg`.
