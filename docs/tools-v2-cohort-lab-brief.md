# Tools v2: Developmental Psychology Cohort Lab (brief and build notes)

Status file for `developmentalpsychology/tools/cohort-lab.html` (Chapter 1, topic development-designs, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 4. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**A gap between ages can come from birth year and not from growing older.** Second tab, its own idea: when the weaker ones leave, the mean hides the loss.

## Why people struggle (check 1): thin for students
- One more search on 2026-12-30 found no study of students either. Check 2 carries this tool.
- Rudolph and others 2020 (PMC7471586, first half read in summary): age, period and birth year effects are often mixed up in claims about generations. Hayes 2024 (pubmed 38241825) was read by the planner.
- Check 2: a table can say that age and birth year change together; only moving through the years shows a snapshot falling while nobody in it falls.

## Research (rule 10)
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| DDQX Learning, retention explorer (used by the planner) | Predict first; nobody's score changes and the mean still rises | Sliders under a long text, no birth year in the picture |
| Rudolph's CTMA app (run by the planner on its default values) | Real estimates for several designs | Number boxes and tables for researchers |
| Macmillan, Research Methods and Cognitive Aging (found by the builder) | | Did not open on 2026-12-30 |

d. Ours lets the student walk a whole town through 60 years and lay the line of one day over the lives that were really lived. The builder found no address for the first two (two more searches), so rule 10 a rests on the planner here.

## The design
- **Tab 1, Age or birth year?** An avenue is the axis of age, 20 to 80. One group for every tenth birth year walks along it as the year runs from 1965 to 2025; its balloon hangs at its mean score.
  A birth year is a color. The white line is the snapshot of this year; the thick colored line is the group that is followed; "Show all lives" lays the other lines over it.
- **Main control:** the year. Quiet: whom to follow (tap a person or choose in the list), all lives. Presets: Only birth year; Only age; Both; It falls, yet all rise; One year changes all.
- **Tab 2, Who stayed?** Twelve people of one birth year, a balloon at each one's grip strength, a dashed ring where it began. Drag their age from 65 to 85. The weaker leave, anyone leaves, or nobody does.
- **Motion:** people walk and turn gray, the town grows houses and trees, lines draw themselves, balloons sink, people who leave walk off. Reduced motion: a fade and a still picture; Play goes in steps.
- **Test yourself** also uses a school board: birth years by test years, with the people of the marked cells at their ages; after an answer the board shows what differs.

## Test yourself (seeded, no limit)
Age or birth year? (an unknown town, drag to find out), Name the design, Split the gap, Who came back?, What may you say?, Choose a design, Repair the study.
Different problems in 1,500 draws: over 1,000 for the two number kinds and the claims, 600 designs, 400 towns, 350 repairs, 200 for Choose a design (20 questions, many tables).

## Model and accuracy
- score = k + a (age − 20) + c (birth year − 1945) + p from 2000 on. Snapshot from 20 to 80: 60 (a − c). One group from 20 to 80: 60 a, plus p. All scores are invented and the page says so.
- The club: everybody loses 0.4 kg a year (invented). Weaker leave: the mean goes from 37 to 36 kg while each loses 8.
- Read in summary: Salthouse 2014 (PMC4219741: practice, more than cohort, explains the difference between the designs for some abilities; vocabulary holds to about the seventies);
  Salthouse 2013 (PMC4049149: those who came back had scored 0.11 to 0.17 z units higher, mainly over 50, and the other way round among the young). "?" gives both and says that the club exaggerates.
- The Seattle result is told as the notes tell it. The limit that age, cohort and period cannot be separated by numbers alone is behind "?".

## Checks run (2026-12-30)
- 10 node tests, the worked repair problem of the notes among them; the validator solves 300 problems of each kind again from the words, the cells or the balloons; `check-developmentalpsychology-content.mjs` passes.
- Chrome at 1440, 390 (also reduced motion), 844 by 390, 1024 and 320: drag to both ends, keys, tap a person, the list, all presets, both tabs, Play, every kind of problem wrong then right. No page errors, no sideways scroll.
  Seen at 390, 768 and 1440, light and dark.

## Independent review (2026-12-30): PASS, after one fix made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds each of Age or birth year?, Name the design, Split the gap and Who came back? from the scores, the cells or the words, 0 disagreements. What may you say?, Choose a design and Repair the study were read, not computed.
- Fixed (rule 14): while Play ran, the picture said "Snapshot of 1984" and the line under it "In 1983", and in the club the mean and the loss ran ahead of the sentence. Both now read the same year or age.
- Sources opened (page summaries): Salthouse 2013 (0.11 to 0.17 z units on five of six measures, 0.04 and not significant on spatial; the other way round among the young) and 2014 (practice more than cohort; vocabulary to the seventies). Both match "?".
- Not blocking: "snapshot" is clear beside "cross-sectional", which "?" ties to the white line. One more search found no address for the DDQX page, and the CTMA app was not used, so rule 10 a still rests on the planner.

## Open
- For the reviewer: use the two existing tools yourself, and read Salthouse 2013 and 2014 in full. Is the word "snapshot" clear enough beside "cross-sectional"?
- On a phone on its side the scene starts below the tabs, so the student scrolls first. Between 58 and 62 the younger and the older figure of a person blend.
- Every group is drawn as one person. No real phone, screen reader or student.

## Files
`developmentalpsychology/assets/tools/cohort-lab.js`, `.css`, `math/cohort-lab.js` (`DvpMath.cohortLab`), `developmentalpsychology/data/tools/cohort-lab.json`,
`scripts/lib/developmentalpsychology-tool-checks/cohort-lab.mjs`, `scripts/test/developmentalpsychology-tool-cohort-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/cohort-lab.svg`.
