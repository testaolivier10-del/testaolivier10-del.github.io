# Tools v2: Income and Wealth Lab (brief and build notes)

Status file for `sociology/tools/income-wealth-lab.html` (Chapter 9, `social-class`, topic `income-wealth`, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 4. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**Income flows in, wealth is what has piled up, so the same pay can sit on very different ground.**

## Why students struggle (check 1: strong for adults, no student sample)
[Eriksson and Simpson 2012](https://www.cambridge.org/core/product/21CE93711F71C23D9037A23A40CF63B7/core-reader), opened again (page summary): five online surveys of US adults. In the fifth (300 people) the top fifth got 61.4% of the wealth when people
were asked for percents, and about 250 times the bottom fifth when they were asked for average dollars; 58% had not seen that the two questions belong together. So households and coins come first here, and one problem asks for the average household behind a percent.

## Research (rule 10)
| a. Opened in the cloud browser, 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| Fed, Distributional Financial Accounts (planner; the builder read its table and announcements) | Real and current | Trillions of dollars; the bottom half is a line too thin to see; no income beside it |
| Income Comparator, World Inequality Database: opened "Wealth", as far as the list of countries. Not further: it then asks for your own money | Keeps income and wealth as two questions | Asks for your own numbers; one question at a time, so the two are never compared |

d. Ours shows two invented households with one pay side by side, lets the years or a layoff do the rest, and then puts income and wealth of a hundred households on one line.

## The design
- **Tabs 1 and 2, two apartments cut open:** pay comes down a pipe as gold coins, most runs out as spending, what is kept drops into a tank under the floor. Debt is a pit below the zero line. The coins move only when time moves, so nothing flows that does not change a tank.
- **1, Same pay:** drag 0 to 30 years, or Play. The water has three shades: from the start, saved from pay, earned by itself. Four pairs: another start, help with a home, student debt, high pay with nothing kept.
- **2, The pay stops:** drag 0 to 18 months. The spending now comes up out of the tank; when it is empty the room goes dark and bills lie on the floor. Four pairs: other savings, wealth in the house (bricks: wealth, but not cash), high spending, unemployment pay.
- **3, A hundred households:** a line from the poorest to the richest, a hundred coins in heaps behind them. All equal, Income or Wealth: the coins fly over. Drag along the line to read what the first n hold.
- **One color per idea:** gold income, teal wealth, gray spending, red debt. Who lives where is chance; no group is named or drawn as a type. The notes cover the racial wealth gap; "?" points there.
- Under the picture a plain sentence (`K.cause().say`), no pills; the result is said when the picture has settled.

## Test yourself (seeded, no limit)
Income or wealth? (or debt, or spending), Find the net worth (with the pay as a trap, or the debt from the net worth), How long would it last? (plain, wealth in a house, unemployment pay, savings needed), Wealth over the years (year by year, what it earns by itself, how a gap grows, a debt paid off), Read the shares (the US
or an invented country), Compare two households (one true statement of four). The picture plays each answer. Over 1,100 different problems in 1,500 draws for five kinds. **Income or wealth** is thinner: 26 things, with changing amounts. `?seed=78&type=later` opens one.

## Model and accuracy
- Wealth next year = wealth × 1.04 + what is kept; a debt costs the same 4%. After 20 years $5,000 a year is $148,890, and with $200,000 at the start $587,115 (the plan's numbers).
- Months = bank money ÷ spending, day by day in the test. Unemployment pay ($2,000 a month for six months) is invented.
- **Income shares, 2024:** 3.1, 8.2, 13.9, 22.6, 52.2 ([Census Bureau, P60-286, figure 3](https://www2.census.gov/programs-surveys/demo/tables/p60/286/figure3.pdf)), as in the lesson. Shares for 2025 (P60-289) were not found in a readable file.
- **Wealth shares, third quarter of 2026:** 2.5, 29.9, 38.6, 29.0, worked out from the [Fed's table](https://www.federalreserve.gov/releases/z1/dataviz/dfa/distribute/table/) (4.67, 55.61, 71.78, 23.96 + 29.98 trillion dollars). Coins 2, 30, 39, 29.
- On December 18, 2026 the Fed put in the 2025 survey and [revised the quarters after 2022](https://www.federalreserve.gov/releases/z1/dataviz/dfa/announcements/): the top 1% in the second quarter of 2026 went from 32.5% to 29.1%. The lesson had the old figures; it was brought up to date in the review.
- Three months of expenses: 55% of adults, 21% under $25,000, 75% at $100,000 or more ([Fed survey for 2025](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-savings-investments.htm)), only behind "?".
- No personal numbers are asked for, and nothing is advice.

## Changed from the plan
Three tabs instead of two: the layoff got its own, since "how long it lasts" is another idea with another knob. "Both lose the job" became four pairs. Added: All equal, as the line to compare with. Not added: a Lorenz curve (Microeconomics has it).

## Checks run (2026-12-30)
- Node test (7) and validator (300 problems of each kind solved again from their words and tables; wrong keys put in on purpose were all caught), `check-sociology-content.mjs`.
- `scripts/tools-v2/sgy-income-wealth-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844), 1440 dark, 390 with motion off. Real drags to both ends for all eight pairs, Play and Stop, keys, the line in
  three views, 18 problems wrong then right; the tanks as drawn worked out again at every step. No page errors, no sideways scroll. Found by looking at the shots and fixed: a new pair kept the old pair's picture (now checked), and a ruler gone wild on a net worth below zero.
- Shots looked at: 390, 768, 1440, light and dark; also 320, 1024 and a phone on its side.

## Independent review (2026-12-30): PASS, after five fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds of each kind solved from their words and tables, savings spent day by day, wealth year by year, 0 disagreements; Income or wealth? was read.
- Fixed: (1) **the picture gave the answer away**: in "How much has to be in the bank" the tank showed the amount before the answer (and the text for screen readers told it); it now shows "?"; (2) the first cue hid "began with nothing", the point of the first pair: it now stands beside the knob;
  (3) at 768 the Check button of Compare two households sat in a scroll box; (4) "?" no longer says that our notes differ; (5) Next in the tour, without opening the third tab, led to a step that pointed at nothing: it now opens the tab.
- Sources opened: the Fed's own table in the browser, as dollars and as shares (third quarter of 2026: 12.9 + 16.1, 38.6, 29.9, 2.5; second quarter now 12.9 + 16.2 and 2.4), its announcement of December 18, 2026, Census figure 3, the Fed's survey for 2025 (55, 21, 75%), Eriksson and Simpson (61.4%, 58%). All match.
- The topic `income-wealth` now has the same numbers: notes, lesson, question 14, figure and its text. `check-sociology-content.mjs`: 144 topics, 0 failing. The glossary names no share and needed nothing.
- Not blocking: Income or wealth? has only 26 things.

## Open
- No real phone, screen reader or student. On a phone the first cue covers the name of Apartment 1 until the first drag.
- On the 1% end of the line the heap is wider than the household it belongs to, and the 9 beside it stand in two or more stacks, so heights compare only roughly; the labels carry the numbers.
- The "help with a home" pair folds rent, loan and rising value into one yearly amount.

## Files
`sociology/assets/tools/income-wealth-lab.js`, `.css`, `math/income-wealth-lab.js` (`SgyMath.incomeWealthLab`), `sociology/data/tools/income-wealth-lab.json`, `scripts/lib/sociology-tool-checks/income-wealth-lab.mjs`,
`scripts/test/sociology-tool-income-wealth-lab.test.mjs`, the sweep above, `assets/covers/tools/sociology/income-wealth-lab.svg`.
