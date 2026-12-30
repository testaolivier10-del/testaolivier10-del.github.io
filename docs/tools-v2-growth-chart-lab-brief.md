# Tools v2: Developmental Psychology Growth Chart Lab (brief and build notes)

Status file for `developmentalpsychology/tools/growth-chart-lab.html` (Chapter 6, topic infant-growth, free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 1. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**A percentile is a place in line, and the path says more than one dot.** It is not a grade.

## Why people struggle (check 1): strong, but the people tested were parents
Ben-Joseph and others 2009 (PubMed 19786446, abstract read again 2026-12-30): online survey of 1,000 US parents. 79% had seen a growth chart, 96% had heard
the word percentile, 56% could pick its meaning, up to 77% misread height and weight charts shown together. No study of students of this course was found.

## Research (rule 10), 2026-12-30
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| InfantChart, weight for age. Used: its example (boy, 6 months, 7.8 kg, 43.6), then the 3rd percentile row | Dot on the real WHO curves at once; a table row can be loaded | "Below average range" as a headline reads as a mark; one dot only, so the path is told in text; asks for a child's dates; very long page |
| CDC training, Using WHO Growth Standard Charts. Page and its two quiz questions read | Says that growth is read from a series of measurements, with history | No chart to touch; two true or false questions about cut offs and charts; nothing on what a percentile is |
| PediTools | | The planner was stopped by a bot check. Not tried again |

d. Ours shows the 100 babies behind the number and lets the student draw the path.

## The design
- **Picture:** a clinic room. On the wall the WHO chart with six visits (birth, 2, 4, 6, 9, 12 months). On the floor 100 other babies of the same age and sex,
  lightest to heaviest, row by row; the invented baby lies in its place among them. On the table the same baby on a scale (or a measuring board).
- **Main control:** drag a dot. Quiet: Weight or Length. Presets: Small and steady, Big and steady, Crossing down (Ines of the notes), After an illness, Settling in.
- **Motion:** the baby glides to its new place and the neighbors part; Play the year lets all 101 grow and draws the path; babies kick, clouds drift.
  Reduced motion: Next visit, a short fade, a dashed mark at the old place.
- **The line under the picture** is one or two plain sentences on what the student did and what it caused (`K.cause().say`, owner's wish of 2026-12-28), no arrow pills.
- **Colors:** orange this baby and its path, blue those before it, violet those after it. No green or red, and all five curves are drawn alike, so none looks like a goal.

## Test yourself (seeded, no limit)
Place in line (count from a percentile, back, and between two babies), What it means (eight questions; wrong answers are the known misreadings), Which path?,
Weight and length, Read the chart, Draw the path (six stories). At least 700 different problems of each kind in 1,500 draws. `?seed=102&type=path` opens one.

## Model and accuracy
- L, M, S for months 0 to 12, weight and length, both sexes, from the percentile tables on who.int (`wfa-boys-0-5`, `wfa-girls-0-5`, `lfa-boys-0-2`,
  `lfa-girls-0-2`). who.int is closed to this machine's shell, so the tables were read through the fetch tool; the test then checks that they give back **364 printed
  percentiles** (7 columns, 13 months, 4 tables) to the last decimal, which a miscopied number would break.
- "A closer look" is NICE NG75, 1.2.1 (recommendations page read): a fall of 1, 2 or 3 centile spaces by birth weight (below the 9th, 9th to 91st, above the 91st),
  or below the 2nd now. A space is two thirds of an SD on the UK charts. NICE does not say from which visit to count; the tool takes the highest one. "?" says so,
  and that there is no single agreed limit.
- "Places change most in the first months": Cole and others 2016 (PMC5039812, read): SD of the change in weight z was 0.6 in month 1, 0.4 in month 2, 0.2 from month 5.
  Mei 2004 (PubMed 15173545), the usual source for how many infants cross lines, did not open and is not used.
- One inner dot far from both neighbors while the rest hold their place reads "measure again first". That rule is ours, not a guideline's.
- Simplified, and said behind "?": term babies, no measuring error, no first week weight loss, smooth paths between visits, build follows weight only roughly.

## Checks run (2026-12-30)
- 10 node tests; the validator solves 300 problems of each kind again with its own normal curve; `check-developmentalpsychology-content.mjs` passes.
- Chrome: real drag to both ends, keys, Play, every kind of problem wrong then right, at 1440, 390 (also reduced motion), 844 by 390, 320, 1024 and 1920. No page
  errors, no sideways scroll. Seen at 390, 768 and 1440, light and dark, beside the flagship.

## Independent review (2026-12-30): PASS
- Opened at 390, 768 and 1440, light and dark (also 1024, 844 by 390, motion off), beside the flagship: real drags to both ends, keys, every preset, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll. The picture is at the flagship's level.
- Model redone with separate code (own normal curve): every percentile 1 to 99, 13 months, both sexes, both measures agree. 4,000 seeds each of Place in line, Which path?, Read the chart (value and difference problems) and Draw the path solved
  again: 0 disagreements. What it means: only the girl and boy comparison was recomputed. Weight and length was read and driven, not solved again.
- Sources opened (page summaries): WHO weight tables, both sexes, at the six visit ages (L, M, S identical), NICE NG75 1.2.1, Cole 2016. The length tables were not reopened.
- No change to the code. Not blocking: on a phone the babies are small; no real student has tried it.

## Open
- No real phone, screen reader or student. On a phone on its side the floor is below the fold; chart and knob are on the first screen, the cue just reaches its foot.
- On a phone the 100 babies are about 17 px wide: the place is clear, the faces are not.

## Files
`developmentalpsychology/assets/tools/growth-chart-lab.js`, `.css`, `math/growth-chart-lab.js` (`DvpMath.growthChartLab`), `developmentalpsychology/data/tools/growth-chart-lab.json`,
`scripts/lib/developmentalpsychology-tool-checks/growth-chart-lab.mjs`, `scripts/test/developmentalpsychology-tool-growth-chart-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/growth-chart-lab.svg`.
