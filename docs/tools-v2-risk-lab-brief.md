# Tools v2: Nutrition Risk Lab (brief and build notes)

Status file for `nutrition/tools/risk-lab.html` (Chapter 1, topic evaluating-claims, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/nutrition.md`, pick 3. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**A percent in a headline means little until you know the risk it starts from.**

## Why students struggle (check 1) and why a tool (check 2)
Sheridan and Pignone 2002 (pubmed 11874195, abstract read by the planner): 62 first-year medical students; 90% could say which drug worked better, 61% could work out how much it changed the
risk, 25% managed with number needed to treat. One school, 46% response. The builder tried to open it again and the fetch service was at its limit. Check 2 is strong: the same headline is laid over two crowds.

## Research (rule 10)
a to c are the planner's (2026-12-30): RealRisk (Cambridge; insists on a baseline, but nine form pages before the picture), Icon Array (Michigan; whole people, one number at a time).
"Spinning the Risk" was down. d. Ours: move the starting risk and watch one headline stay the same while the number of people changes.

## The design
- **Picture:** a park with two crowds of 1,000 rendered people, without and with a food. Whoever gets the disease walks to the front. Orange gets it anyway, red is extra, teal is spared. People in
  front stand larger while they are few, in both crowds alike. Every person is there and counted.
- **Main control:** the starting risk, 1 to 300 in 1,000, on a log ruler. The newspaper on the line above does not change: that is the point.
- **Quiet control:** the headline itself, risk ratio 0.5 to 3.
- **Five examples:** Rare, doubled (1 to 2). Common, up 10% (250 to 275, so 25 times as many people as the doubling). It protects (60 to 42). Half the risk (2 to 1). Real: processed meat (39 to about 46).
- A change of less than one person is not drawn. The sentence then says how many in 10,000.

## Test yourself (seeded, no limit)
From headline to people (with towns), From counts to risk (groups of different size), Which matters more (often the smaller percent, sometimes a missing starting risk), How many for one case (number needed
to treat or harm, only from trials), What is left out, Rewrite the headline (tap numbers into a sentence), Set it yourself (on the picture). Foods, diseases and studies are invented. `?seed=4242&type=write` opens one.

## Model and sources
- risk with = risk without × risk ratio, at most 1,000 in 1,000; difference; number needed = 1,000 ÷ difference. Risk ratios only, no odds ratios.
- Processed meat: 18% for each 50 g a day, IARC press release 240, 26 October 2015 (read). 3.9% of people in the US have colorectal cancer at some time in life, SEER Stat Facts, data of 2021 to 2023 (read).
  That 3.9% includes people who eat processed meat, so it is a little high as a starting risk. Said behind "?". Move either knob and the word "Real" goes.
- Simplified and said so: both crowds are the same people, so the food is taken to be the cause; the ratio is the same at every starting risk.

## Checks run (2026-12-30)
- `scripts/test/nutrition-tool-risk-lab.test.mjs` (7 tests): every setting of every example, the headline read back to its ratio, the sentence against the crowd, both worked examples of the topic, 500
  problems of each kind solved again from their words. It found trays with the same number twice; fixed.
- Chrome: both knobs dragged to both ends, keys, every kind wrong then right, "?", the tour, reduced motion (a cross fade). Shirts counted in the picture against the labels. Looked at 320, 390, 768, 1024,
  1440 and a phone on its side, light and dark. No errors, no sideways scroll. 60 frames a second at phone size without a graphics card; about 20 with the processor slowed four times.

## Independent review (2026-12-30): PASS, after two small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds of each of the seven kinds solved from their words and all 1,647 settings of Explore, 0 disagreements.
- Fixed: "18 fewer people" (fewer people of what?) is now "18 fewer cases"; in Set it yourself the full screen button covered the end of "Starting risk: 200 in 1,000".
- Sources opened (page summaries): IARC press release 240 (18% for each 50 g a day, risk for one person "remains small") and SEER (3.9%, data of 2021 to 2023). Both match.
- **Open:** Sheridan and Pignone 2002 did not open (three tries, the fetch service was at its limit); it still rests on the planner's reading.

## Open
- On a phone one person is about 18 px tall: a crowd, not faces. No real phone, screen reader or student.
- "Set it yourself" has about 60 different problems, the fewest of all kinds.
