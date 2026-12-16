# Epistasis Lab: independent review (2026-12-15)

**Verdict: PASS** after the fixes below. One of them (item 1) would have blocked it. Reviewed by someone who did not build
it. The review brief asks for a first use before any reading; here the docs and the code were opened first, so the "cold"
look was not truly cold.

## First use
Clear in 5 seconds: two big gene buttons and one cue. What was wrong:
- The cue covered the cross button, "Offspring of" and "this plant".
- On a 1024 by 768 screen the sixteen flowers were dots, so the regrouping could not be seen.
- 12 : 3 : 1 named gene B as the one that covers, the notes named A.

## The 12 : 3 : 1 mismatch: the notes changed, not the tool
In the tool 12 : 3 : 1 and 13 : 3 are one pathway ("B blocks the first step") with another middle color. The notes had A
covering in 12 : 3 : 1 but B blocking in 13 : 3. If A covered in the tool, one tap on a color would swap the genes, or
13 : 3 would disagree instead. So the notes' table row and the figure's row (shades, label, description) now have B, and
*A_ B_* goes with *aa B_*. 2 : 1 : 1 in a testcross is unchanged. Searched the whole course for 12 : 3 : 1 and 13 : 3: the
one question that uses 12 : 3 : 1 has its own letters (*K*, *Y*), another has it as a wrong option, the lesson only lists
it, and no Chapter 4 written problem uses it. Nothing else needed a change. "?" now says only that another book may call the
covering gene *A*.

## Genetics, with my own code
- 486 crosses (6 arrangements, 81 pairs of parents) by listing every egg and pollen grain: all agree. F2 and testcross:
  9:3:4 and 1:1:2; 9:7 and 1:3; 15:1 and 3:1; 12:3:1 and 2:1:1; 13:3 and 3:1; 9:3:3:1 and 1:1:1:1. Same as the notes.
- "Find gene B's job", 600 problems, 217 plants or more: the true answer's chi-square is at most 1.6, the nearest other
  arrangement's at least 14.9. One answer fits each time, among the arrangements the tool offers. "Find a hidden parent",
  600 problems: one genotype fits each time (nearest other at least 14.1).
- In the browser, 40 problems of each of the 4 types, solved from the page (drawn pathway, question, counts): 160 of 160
  graded right after the fixes, 20 wrong ratios rejected. Ratios typed as whole numbers, fractions, decimals, percents.

## Changed
1. Short laptop screens (1024 by 768, 1280 by 720, 1366 by 650): flowers were about to vanish at 1024. The title line now sits
   beside the tabs, the cell is lower, and tabs, picture and both lines fit without scrolling.
2. A ratio typed as 0.56, 0.19, 0.25 or 56%, 19%, 25% was marked wrong. It is right now. Whole number parts must still be exact: 16 : 1 is not 15 : 1.
3. About 1 count problem in 40 gave counts that round to the wrong part (145 of 243 is 9.55 sixteenths, shown as "about
   9"). The taught method now works on every problem.
4. The cue says "Break a gene", sits right under gene A, and covers no words. It overlaps the top of the empty edge of
   the middle circle on short screens.
5. Labels no longer touch: "no blocker" and "no enzyme A" with the middle color's button on phones, gene B's button with
   it at 1024. At 320 px the tabs' words fit their buttons.
6. Test yourself: the label over the plant is "Aa Bb: orange" (it was cut off at 1366).
7. Notes and tool agree on 12 : 3 : 1 (above).

## What I tried
- Overlap, cut off text and sideways scroll in 72 states a size: 320, 360, 390, 430, 600, 768, 844 by 390, 1024, 1280 by 720,
  1366 by 650, 1440, 1920 light; 390 and 1440 dark. Clean, reduced motion on.
- 25 quick presses at random moments, 12 times, leaving and resizing in mid change: flower, words, boxes and molecules
  agreed with my own solver every time once the motion ended.
- Wrong answer, hints and "Show the answer" for each type at 390 and 1440: the result is in view, and the boxes open above it.
- Keyboard order, Enter and Space, spoken names, live text, the picture's description.
- CPU slowed 4 times, every job and a broken gene: median frame 17 ms; 95th percentile 17 to 33 ms at 390 and
  1440; longest single frame 100 ms, over two runs. No GPU here.

## Left
- Not tested: a real phone, Safari or Firefox, a real screen reader, students.
- On a phone held sideways the picture is taller than the screen and must be scrolled.
- At 1280 by 720 the flowers are small (37 px), though clear.
- The review scripts are not in the repo.
