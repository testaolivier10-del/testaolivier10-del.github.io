# Tools v2: AP® Statistics Probability trees (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/probability-trees.html` (rollout row 50, group B, wave 5, free;
marked rebuild: four pictures at once, 33 controls, 142 words on the stage). Plan:
`docs/tools-v2-plans/stat-probability-trees.md`. Lean process: built with Distribution areas and Regression lab on
`claude/tools-v2-stat-lean1`. NOT merged: one independent review comes first. Decisions for the owner are also in
`docs/tools-v2-owner-log.md`. Reuses `ApStatTools.studioKit2`; `"kit2": true` added for this page (spec decision 25).

## The one idea (two tabs)
1. **Follow the branches:** everyone walks a floor plan; a fork splits them by A, each hall forks by B. An end room's
   share of everyone is P(A ∩ B) = P(A) · P(B | A): multiply along the path.
2. **Flip the question:** given B means count only the people in B; P(A | B) is the lit room over the B total, a
   different question from P(B | A) (the same room over the A total). A small Venn diagram shows the same shares.

## Research
From the plan (no new pass): Gigerenzer's natural frequency trees (Harding Center fact boxes: people counts instead
of decimals), Seeing Theory compound and conditional probability (things that move into place), Setosa conditional
probability ("only these count"). Taken: head counts on every hall and room, people walking the halls (Send 1,000
people), the given line as a frame with the rest dimmed.

## Navigation map (written before the UI)
| Screen | What is on it | Each control leads to | Way back |
|---|---|---|---|
| Explore, Follow the branches (opens here) | tabs; purpose line; Scene picker; Show me how; the floor plan (entrance hall with everyone's count, two forks with knobs, four end halls, a share on every branch, four end room cards with count and share); the cause line; Send 1,000 people; Make them independent; Start over | a fork knob: splits that hall (relative drag, 0.01 steps); a room card: the cause line follows its path; Send: 1,000 random walkers, a takeaway with the simulated share against the exact one; Independent: the other B fork matches the first; Start over: the scene's numbers | Start over; the second tab; Explore and "?" in the top bar |
| Explore, Flip the question | the same people in a two way table of rooms (crowds fill each room by its share of the given line), headers A, Aᶜ, B, Bᶜ, totals, the grand total (everyone), the pill "P = 450 / 1,210 = 0.3719", the Venn diagram | a header: the given line (the rest dims); a room: what is asked (a room outside the given line moves the given line to the one holding it); the grand total: no condition | tap another header; Start over |
| "?" | the scene, how to read both tabs, every probability (P(A), P(B), P(A ∩ B), P(A ∪ B), P(Aᶜ), P(B | A), P(A | B), P(B | Aᶜ)) with how, independent or not (and mutually exclusive), the simulation, keys, the about text | the Show me how link | close or Esc |
| Test yourself | unchanged drill (tree, table, rules) | Check, Hint, Next question; the finished card | "Explore" |

## What is on screen in Explore (counted at 1440)
Outside the picture: 2 tabs, the purpose line (9 words), the Scene picker, Show me how, the cause line (3 pills, about
14 words), Send 1,000 people, Make them independent, Start over. On the picture (tab 1): everyone's count, 6 branch
shares, 4 room cards, 3 knobs. Tab 2: 4 headers, 4 room counts, 5 totals, the pill, the Venn names.

## Practice depth (Test yourself)
| Kind | Contexts | Different problems (6,000 draws) | Different stories |
|---|---|---|---|
| From a tree | 12 (was 4) | 5,402 | 12 |
| From a two-way table | 12 | 5,242 | 12 |
| Or, mutually exclusive, independent | 12 | 5,720 | 24 |
New contexts: allergy skin test, airport bag scanner, dogs and fenced yards, late phone use and sleep, two machines and
defects, rain forecasts, age and a park bond, a vitamin test. The numbers are drawn fresh from each context's ranges, so
every kind keeps giving new problems.

## Decisions made for the owner (also in the owner log)
1. 10,000 people (6,000 rolls for the die), not the plan's 1,000: with branches in hundredths every count is a whole
   number of people, so no count is ever rounded; the die's preset is exact (3,000 even, 1,000 of them a 5 or 6).
2. Fork knobs move the split by the finger's travel, not to the finger (a 1% hall is a few pixels wide; a relative drag
   keeps 0.01 steps usable).
3. Tab 2's crowds fill each room by its share of the given line (the same direction for the dimmed line), so the lit
   room's fill is the conditional probability; the counts stay printed.
4. P(A or B), P(Aᶜ) and the rest of the old question list moved to "?" (a table with each number and how); tab 1 asks
   about one room at a time, tab 2 about one room given one line or everyone.
5. The old four views at once became two tabs; the Venn diagram is the table's small companion; the simulation is
   "Send 1,000 people" with its result as a takeaway (the old running share graph is gone; the cause line names the
   simulated share and the exact one).
6. Mutually exclusive pairs in the rules practice are never complements now (screening was "tests positive / tests
   negative" and commute "drives / takes the train", whose chances must add to 1 but were drawn freely); new pairs
   such as "is under 18 / is over 65".
7. Eight new contexts for depth.

## Accuracy
Every probability is `probabilityTrees.joint` or a count over a count. Screening: 500 of 10,000 have it, 450 test
positive with it and 760 without, P(A ∩ B) = 0.0450, P(B) = 0.1210, P(A | B) = 0.3719, P(B | A) = 0.9000. Die:
P(B | A) = P(B | Aᶜ) = 1/3, independent. The leaves always add to everyone (B = AB + AᶜB). Tested in
`scripts/test/apstat-tool-probability-trees.test.mjs`.

## Checks
Sweep `scripts/tools-v2/stat-probability-trees-sweep.mjs`: ten widths, light and dark, 24 states each (**1,625 passed, 0 failed**, first build), the fits, `#quiz`
and `?seed=`, frames at 390 and 1440 (fork drags, keys, independent and Start over, Send 1,000 people, every given
line, leaving mid change, a real touch drag, reduced motion). Results in the pipeline row and the commit.

## Not done
No real phone or screen reader pass; no CPU x4 timing of Send 1,000 people (one canvas, up to 1,000 dots a frame).

## Review round 1 (2026-12-17): BLOCK (shared verdict), fixed
The data's intro and how it works describe the new tabs (10,000 people, no question picker); the page lede and
description too. Should fix, done: hall names with the shares on tablets and desktops ("Has it 0.05", "Positive 0.90";
phones keep the shares, the end rooms name both events); at 390 the first visit cue sits below the first fork so the 0.10
share shows; the independence takeaway now stays (it was replaced on the next paint); rules pairs whose chances can be
anything in the drawn ranges (weather "has a high below freezing / above 85°F", "is windy"; spam by size; factory by
colour; and others); "had a rain forecast"; "the share that".
