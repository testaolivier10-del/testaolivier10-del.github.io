# Tools v2: Nutrition Requirement Lab (brief and build notes)

Status file for `nutrition/tools/requirement-lab.html` (Chapter 2, topic dietary-reference-intakes, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/nutrition.md`. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**Needs differ, so one amount is enough for some people and not for others. That is what EAR and RDA say, and why a group is judged with the EAR.**

## Why students struggle (check 1) and why a tool (check 2)
Thin for students, as the plan says: no study of students was found, and the builder looked no further. Good for misuse by professionals (review by DRI panel
authors, pubmed 24117790, abstract read by the planner). Check 2 is strong: a need is hidden in real life, and here it can be drawn on every person.

## Research (rule 10)
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| Global Knowledge Ark, "References, assessment and individual judgement" (cloud browser; read) | One small table counted against the EAR and against a higher line; names the conditions of the method | Text with a table and answers to unfold; nothing moves; the people behind the counts are not shown |
| The report's own figures of intake against need (NBK222898, read) | People below the EAR who are fine cancel people above it who are short | Static, written for professionals |
| nrtechstudio.com EAR calculator | Not seen: the site blocked the cloud browser and it was left alone. Its search text says it asks for a profile and an intake, which ours never does | |

No interactive picture of needs was found. d. Ours: each person carries a need, the student moves the amount and sees who has enough.

## The design
- **Picture:** a town square with 100 rendered people of one height. Place on the ruler is the need, never the look. White shirts are dyed teal (has enough) or orange
  (short); each holds a glass whose mark is that person's need.
- **Tab 1, Everyone gets the same.** One amount, dragged from 0 past the UL. Posts for EAR, RDA, UL. Vitamin C for women and men, iron (long tail), an invented nutrient with
  a wide spread, and fiber with only an AI: there the crowd stands in no order, with question marks, and no line runs through it.
- **Tab 2, A real group.** The same people walk to where their own intake puts them. A line counts who eats less. At the RDA it counts 60 where 32 are short; at the EAR, 31.
- Under the picture one plain sentence (`K.cause().say`) with the counts of that moment.
- Above the UL: shaded, words only. No percent, because no curve of the risk is known.

## Test yourself (seeded, no limit)
From EAR to RDA (and back), How many are covered, One person (six possible answers, with an AI and a UL case), A survey, Which standard, Mend the claim (seven common mistakes), Set it
yourself (on the picture). People and surveys are invented; standards are real. Shirts stay white until the answer. `?seed=102&type=person` opens one.

## Model and sources
- EAR, RDA, AI and UL: DRI summary tables, adults 19 to 30 (NBK545442, tables read 2026-12-30). Used without a UL where the UL covers only some forms (folate, magnesium, vitamin A).
- Need: 100 percentiles of a normal curve, SD 10% of the EAR (vitamin C; 20% for the invented nutrient). For other real nutrients in problems the SD is half of RDA minus EAR.
- Iron: percentiles for menstruating adults, IOM 2001, table I-4 (NBK222300). The table's 97.5th percentile is 18.23; the published RDA is 18. Beyond both ends of the table the curve is drawn on.
- The published RDA for vitamin C in women (75) is rounded up from 72, so it covers 99 of 100, not 97 or 98. Said behind "?".
- Group tab: invented intakes, wider than the needs and not tied to them, dealt so that the counts match the exact shares. The conditions of the EAR method, and iron as its named exception: NBK222898.

## Checks run (2026-12-30)
- Counts at every stop against a separate normal curve; the group counts against 60,000 people drawn at random; 1,500 problems of each kind solved again from the question.
- Chrome: real drag to both ends (the knob stays under the finger although the ruler is squeezed), keys, every kind wrong then right, "?", reduced motion. Looked at 390, 768, 1024, 1440, both themes,
  320, and phones on their side. No errors, no sideways scroll.

## Independent review (2026-12-30): PASS, nothing to fix
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. All five nutrients to both ends, the group tab, and four Set it yourself problems at each width by drag and keys.
- Model redone with a separate normal curve: 4,000 problems of each of the seven kinds. Six kinds were solved again; Mend the claim was read, not computed. No wrong keys. The group counts were compared with 200,000 random people a nutrient (short 31.5, 31.0, 25.2 and 29.5% against 32, 31, 25 and 30 drawn).
- Sources opened: the EAR table (NBK545442), iron table I-4 (NBK222300, every percentile matches), the conditions of the EAR method with iron as the exception (NBK222898), and the RDA and UL of vitamin C, zinc, copper and iron at NIH ODS. The other RDAs and ULs were compared with the reviewer's own list only, because the table did not load.
- Not blocking: thin evidence that students struggle; Set the line on the group tab always ends at the EAR.

## Open
- The student evidence is thin. On phones the people are small: the shirt color carries the idea, the glass does not.
- The first cue covers a few feet until the first drag. No real phone, screen reader or student.
