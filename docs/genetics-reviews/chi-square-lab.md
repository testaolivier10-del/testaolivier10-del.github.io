# Chi-Square Lab: independent review (2026-12-15)

**Verdict: PASS.** Nothing blocks after the fixes below. Reviewed by someone who did not build it; used cold before
reading the standard, the brief or the code.

## First use, before reading anything
Clear in 5 seconds: one big ear, "Tap to peel an ear". What confused me:
- On a phone the conclusion (reject or fail to reject) was below the fold, under the two settings. I saw it only by
  scrolling.
- With plants that really give 2 : 1, the trough said "p = 0.36" beside "this far or further: 97 of 100", in the same
  blue. That share is p only when the hypothesis is true.
- "4 misses" in the line under the picture.

## The statistics, checked with my own code (closed forms from erfc, no tool math)
- 33,516 sets of counts: every split of 48, 56, 72, 80, 160 and 320 kernels for 3 : 1 and 1 : 1, and 32,000 draws plus
  all kernels of one kind for 9 : 3 : 3 : 1 and 1 : 1 : 1 : 1. Expected counts, terms and chi-square all agree; the largest error in
  p is 5e-13, and the decision always agrees with p below 0.05.
- Critical values 3.841, 5.991, 7.815 and 9.488 are right, and so are the degrees of freedom.
- "Between 4 and 6 in 100" (two kinds, hypothesis true) holds: exactly 5.16, 5.46 and 4.51 at 80, 160 and 320 kernels.
- Test yourself: 40 problems of each of the 6 types, solved from what the page shows; all 240 graded right. 40 more of
  each after the last change, also all right. Fractions and percents work for p, fractions for the terms.
- Wording: always "fail to reject"; "accept" and "prove" appear only as wrong options or to say that a test does not
  prove a ratio. p is always the chance, if the hypothesis is true, of a miss this large or larger.
- Small counts: the smallest expected count the tool can make is exactly 5 (9 : 3 : 3 : 1 at 80 kernels), which the common
  rule allows. The tool did not state the rule; it does now, behind "?".

## Changed
1. The conclusion sits right under the picture, above the settings, with its height held so the settings do not move. A
   press on a phone scrolls it into view (390 by 664 and up; partly at 320 by 568).
2. A p near 0.05 printed "0.05" on both sides of the line (0.0528 beside "fail to reject", 0.0496 beside "reject"). From
   0.045 to 0.055 it keeps three or four decimals. New test.
3. False hypothesis: no "this far or further" and no pale ears.
4. Feedback called a miss "common" even for p = 0.06. Now "not rare enough to reject it" and "in over 5 of 100 ears".
5. While ears were falling, the line under the picture and the blue label still described an earlier ear. Sheet, line
   and label now change together (778 samples in mid animation, none disagreeing).
6. Phone on its side: the sheet beside the ear and a scene of 400 to 440 px instead of 642 to 696.
7. The tour says "if the hypothesis is true"; "4 misses" is "4 terms added up"; a full trough says "full"; the first
   ear is drawn sharp; the resting ear is drawn once and copied while others fall.

The builder's uncommitted fixes (1024 by 768 layout, the bigger first ear, one line of labels on wide screens) are kept,
checked and committed here.

## What I tried
Chromium only. 320, 360, 390 (664 and 800), 430, 768, 844 by 390, 932 by 430, 1024, 1280, 1440 and 1920: no overlaps, no
sideways scroll. Light, and dark at 390, 768 and 1440. Rapid presses, the 500 cap, empty, a setting, tab or mode changed
in mid animation, a turn from wide to narrow, keyboard only (an ear, and the five steps), spoken labels and live text,
reduced motion, the tour, "?".

## Left
- Smoothness is not settled. The machine had a load of 11 to 16 on 2 cores. Normal speed: median frame 17 ms. CPU slowed 4
  times, +100 ears: median 17 to 33 ms, 95th percentile 33 to 200 ms, against 33 to 100 ms for Cross Builder at about the
  same time. Measure again on a quiet machine.
- On a phone on its side the scene is still a little taller than the screen.
- The Water pollution flagship is behind Premium in the preview, so I compared with Cross Builder only: the same level.
- Not tested: a real phone, Safari or Firefox, a real screen reader, students. The review scripts are not in the repo.
