# Tools v2: Nutrition Food Label Lab (brief and build notes)

Status file for `nutrition/tools/food-label-lab.html` (Chapter 2, topic nutrition-facts-label, also label-claims; free: the course's first
tool). Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/nutrition.md`. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**Every number on a label is for one serving, so the amount and the serving size come first.**

## Why students struggle (check 1) and why a tool (check 2)
From the plan, where the paper was read: of 3,185 US adults with an ice cream label, 24% got the whole container wrong and 41% a percent Daily
Value (Persoskie 2017, PMC5621522). Check 2 is narrow: the division belongs in notes and questions. The tool earns its place with one act: the
food moves, the label stays still, and two foods are brought to one weight.

## Research (rule 10)
| a. Opened (plan) | b. Smart | c. Confusing or missing |
|---|---|---|
| FDA Interactive Nutrition Facts Label (overview, serving size, quiz start in the cloud browser; the builder read its % Daily Value page through a page reader) | The label is the menu; it says that a serving is not advice | Every tap opens a page of text; the amount never changes; one label, nothing to compare |

No second interactive tool was found. d. Ours: serve the food and see what the label says and does not say about that amount.

## The design
- **Tab 1, Serve the food.** An invented package cut open, a dish, the printed label, a yellow slip "In the jug" on the same rows, and four jars that fill
  toward a 100% Daily Value line. Main control: the food (0 to the whole package). Bottles and cartons really tilt until what is left runs over the
  lip; slices and scoops travel. Dragging back pours back. Iced tea, pizza, soup, and a pint of ice cream with the two columns the law asks for.
- **Tab 2, Compare two foods.** A balance. The right bowl stays at one serving; the left is filled until the beam is level. Two cereals (the order turns
  round), crackers and bread, popcorn and bread.
- The slip, the jars, the percents and the words all read the food that is in the dish at that moment, in whole helpings.
- Under the picture stands one plain sentence (`K.cause().say`), never the arrow pills (owner, 2026-12-28).
- Calories are one line on the label, never a total for a day. No reader's intake, no goal, no food called good or bad.

## Test yourself (seeded, no limit)
Amount in a portion, Percent Daily Value (percent smudged), Reach a share, From percent to amount (amount smudged), Compare two foods, Judge a claim (only
the claims the topic teaches), Serve it yourself (on the picture). Seven kinds of food. `?seed=102&type=dv` opens one. The answer plays on the picture: the jar
fills, or the two foods come to one weight.

## Model and sources
- Daily Values: the topic's table. Rounding: 21 CFR 101.9(c), read at law.cornell.edu (Calories, fat, sodium, fiber, sugars, whole percents, and steps of 2, 5
  and 10% for vitamins and minerals). Calcium and potassium to 10 mg, iron and vitamin D to 0.1: FDA questions and answers (fda.gov/media/117402). Its table prints
  "1.1 mg" for iron, taken as a slip for 0.1.
- Serving sizes: 21 CFR 101.12 (12 fl oz drinks, 140 g pizza, 2/3 cup ice cream, 40 and 60 g cereal, 30 g crackers and popcorn, 50 g bread).
- 21 CFR 101.9(b)(12): packages of 200 to 300% of the reference amount need a second column. So the notes' bottle of 2.5 servings became 3.5 here, the pint shows
  both columns, and no package in a problem holds 2 to 3 servings.
- Answers are worked from printed values. Where the percent route and the amount route differ through rounding, both are right.
- Simplified, said behind "?": short labels, invented foods, jars show shares of a Daily Value and not real heaps.

## Checks run (2026-12-30)
- Validator with its own Daily Values and rounding; 6,000 problems of each kind solved again from the label, none wrong; keys not lopsided.
- Chrome: real drag to both ends, keys, every food and pair, every kind wrong then right (the one set on the picture was opened and its blank check seen, not completed) (1440 dark, 768 and 390 light), "?", the tour, reduced motion. Looked at
  390, 768, 1024, 1440 and 1920, both themes, 320 and 360, and phones on their side (844 by 390, 667 by 375). No errors, no sideways scroll.

## Independent review (2026-12-30): PASS, after the reviewer's fixes below (two of them about content)
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. All four foods and three pairs to both ends.
- **Serve it yourself, which the builder had not completed:** six problems at each of the three widths (18 runs) served by dragging the knob, first a wrong amount, then the right one. The wrong one is named with what it holds, the right one is taken, at all three widths.
- Model redone from the words and the printed label with its own Daily Values and rounding: 4,000 problems of each of the seven kinds, 0 wrong keys. (My strict test refused 12 answers as too loose: 0.4 mg of iron also takes 0.42. That is meant.)
- Fixed, content: a serving of 30 g or less must meet "low sodium" and "low fat" in 50 g as well (21 CFR 101.61 and 101.62), so crackers and popcorn could be called right when the law says no. Such cases are left out, "?" says so, and the validator checks it. Some labels had fewer Calories than their own fat and sugars give; Calories now follow from the label. "Good source" and "high" are asked only where the printed and the exact percent agree.
- Fixed, picture: the knob covered "whole bottle"; the slip cut off 132% on a phone; two amounts touched on the scales; words cut off at 320.
- Sources opened: 21 CFR 101.9, 101.12, 101.61, 101.62 and Persoskie 2017. All match. The FDA questions and answers on rounding calcium and iron were not opened.
- Not blocking: at 320 the ice cream label says "Added" for added sugars; the line under the picture starts below a phone's first screen.

## Open
- On a phone the line under the picture starts below the first screen; the slip on the picture says the same numbers.
- On a phone on its side the picture fits one screen after a short scroll; at 667 wide the jars are left out there (the slip keeps the percents).
- Slices of bread are whole, so 30 g shows one slice. No real phone, screen reader or student.
