# Tools v2: Developmental Psychology Milestone Window Lab (brief and build notes)

Status file for `developmentalpsychology/tools/milestone-window-lab.html` (Chapter 4, topic `infant-motor`, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 7. Built 2026-12-30; reviewed 2026-12-30: PASS.

## Built, not dropped: what it does that the notes' bar chart cannot
The plan said to build it only if it teaches clearly more than the chart in `infant-motor` (four bars: sitting 3.8 to 9.2, crawling 5.2 to 13.5, standing alone 6.9 to
16.9, walking alone 8.2 to 17.6). It does three things the chart cannot:
- **A share at any age.** WHO publishes eleven percentiles per milestone, so at 9.5 months the room can say 3 of 50 walk alone and 39 of 50 crawl. The chart has two ends
  and no middle, so it cannot answer the question students actually ask ("is my 11 month old late?").
- **All six milestones at once, and the same babies in all of them.** The chart has four bars and no people; here one baby shows the last thing it has reached, so the
  spread and the order are one picture.
- **It makes the spread visible as people, not as a line.** Fifty healthy babies of exactly the same age doing six different things is the idea; a bar chart states it.

## The one main idea
**A milestone is a wide window, not a date.** At one age, healthy babies of the same age are doing different things, and a checklist age is not the earliest nor the last.

## Why people struggle (check 1): fair, about ages rather than about ranges
- Rikhy 2010 (PMC2859399, read by the planner): of 1,443 Alberta adults, 47% placed walking at 12 to 18 months, and the errors leaned early.
- Shaner 1985 (PubMed 3984814, abstract read): 280 US university students both over and underestimated milestone ages.
- Both are old and about single ages, not about reading a range. Check 2 carries the tool: no static chart can show a share at an age.

## Research (rule 10), 2026-12-30
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| CDC "Milestones at 1 year" (cdc.gov, read, checklist not filled in) | A photo per skill, plain words, and it says openly that its ages are what 75% or more of children do | One age per skill. The spread is invisible, so a parent reads the age as a deadline |
| WHO motor development milestones page and its percentile table (read) | The whole published spread, eleven percentiles in days and months | A PDF table of 66 numbers; nothing moves, and no share is read off it |
| The notes' own bar chart (`infant-motor`) | Four windows side by side, honest ends | Two ends only, four milestones, no people, no share at an age |

d. Ours is a room of fifty healthy babies of one age; drag the age and they sit, crawl, pull up and walk at their own times while the six windows fill under them.

## The design
- **Picture.** A playroom seen from above and in front: a window, a low table, toys, and fifty babies, each drawn in the pose of the last milestone it has reached (lying,
  sitting, crawling, pulling up, cruising, standing, walking). Under it, the six published windows as bars, with the middle marked and the count of the fifty at the right.
- **Main control.** The age of every baby in the room, 3 to 19 months, dragged along the bars' own axis, so the "today" line moves through all six windows at once.
- **Presets.** Half of them sitting; The widest spread; The first walkers; Half of them walking; The last walkers. Play runs the age from 3 to 19 months.
- **Under the picture:** one sentence that counts the room at this age, then the caption that says what a bar runs from and to and that a child outside a window is a
  reason to ask a nurse or doctor, never a diagnosis.
- **Motion.** Babies change pose one at a time as the age passes their own date, with a small bob and swing; the bars fill; reduced motion gets a still room, and Play steps.

## Test yourself (seeded, no limit)
How many of 100 (or of the fifty, or at which age) at a published percentile; inside or outside the window; which three numbers are the window; the order; the same baby
seen at two visits; what to say to a worried parent. Different problems in 1,500 draws: 262, 845, 31, 120, 697 and 1,112. **`which` is a small set on purpose** (six
milestones by six question kinds): it asks for the published numbers themselves, and there are only so many.

## Model and accuracy
- `DvpMath.milestoneWindowLab` holds the WHO Multicentre Growth Reference Study table (`mm_percentiles_table.pdf`, read by the builder, 2026-12-30): eleven percentiles in
  days for each of the six milestones, with that table's own printed months beside them. Months are not recomputed from the days, because WHO's printed months round
  differently in places (crawling 99th prints 13.5, 409/30.4375 is 13.44), and the notes' chart uses the printed ones.
- Between the eleven points the share is interpolated, and outside the window nothing is read off the picture: the study says nothing there.
- The fifty babies are **dealt, not sampled**: at every age the count for each milestone is the published share of fifty, rounded, so the room and the bars can never
  disagree. Two of the fifty never crawl on hands and knees, because 4.3 in 100 of the study's children never did.
- The study itself (Acta Paediatrica 2006, PubMed 16817682, abstract read): 816 children in Ghana, India, Norway, Oman and the United States, visited every month in the
  first year and every two months in the second. Said on "?", with the CDC's different kind of age (about three in four children) beside it.
- Nothing in the tool names a condition or gives a verdict; the validator rejects any text that does. The signs that are always checked (a lost skill, one side used much
  more than the other in the first year, very stiff or very floppy muscles) are in the solutions, as the notes have them.

## Checks run (2026-12-30)
- 9 node tests; the validator re-solves 300 problems of each kind from the words alone, re-derives the table and the room's counts, and re-reads every sentence for a
  verdict or an unkind word; `check-developmentalpsychology-content.mjs` passes (0 failing).
- Chrome at 1440 by 900, 390 by 844, 390 by 844 with reduced motion, and 320 by 640: drag to both ends, keys, every preset, Play, and every kind of problem answered
  wrong then right. No page errors, no sideways scroll at any of them.
- Looked at by eye: 1440, 768 and 390 in light and dark, 1024 light, 320 light, and the quiz at 390 and 1440.

## Independent review, 2026-12-30: PASS after fixes
- Driven at 1440, 768 and 390, light and dark: a slow drag (never stopped by a growing sentence), keys, presets, Play, every problem kind wrong then right; one step with reduced motion.
- **Fixed, the builder's question:** the dark part of a bar was a share drawn on an age axis, so it ran past or stopped short of today's line. It now ends at today's line; the count at the right gives the share, and line on white mark means half.
- **Fixed:** "All sitting" showed 34 of 50 and "The first walkers" 0 of 50 (now Half of them sitting, 5.9 months, and 9 months with 2 walkers); the first row floated on the wall; the ages under the track were cut off.
- **Fixed in Test yourself:** a problem that asks for an age opened on that age; an age had to match to the tenth (now 0.2 either way); half a baby in the room of 50 may be rounded either way; at a printed month the room could differ from the
  answer by a baby (a printed month now counts as its percentile); no room question about the last crawlers, since two never crawl.
- **Softer for a worried parent:** no option says that something is wrong any more ("Outside the window: ask for a check", "Nothing has changed since the first visit", "It needs a check for that alone"). American spellings.
- All 66 published ages match WHO's table, opened again; the study's 816 children and 4.3% match its abstract. 4,000 problems each of five kinds solved again: 0 disagreements. Which number is it? was read.

## Open
- 844 by 390 and 1024 by 768 were screenshotted, not driven.
- No real student, phone or screen reader has seen it.

## Files
`developmentalpsychology/assets/tools/milestone-window-lab.js`, `.css`, `math/milestone-window-lab.js` (`DvpMath.milestoneWindowLab`),
`developmentalpsychology/data/tools/milestone-window-lab.json`, `scripts/lib/developmentalpsychology-tool-checks/milestone-window-lab.mjs`,
`scripts/test/developmentalpsychology-tool-milestone-window-lab.test.mjs`, `assets/covers/tools/developmentalpsychology/milestone-window-lab.svg`.
