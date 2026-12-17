# Cross Builder: independent review (2026-12-15)

**Verdict: PASS.** Nothing blocks after the fixes below. Reviewed by someone who did not build it; used cold before
reading the standard, the brief or the code.

## First use, before reading anything
Clear in 5 seconds: "Make a seed" points at the one dark button. What confused me:
- On a phone the egg and pollen grain flew behind the seed buttons, so the moment the tool is about was hidden. The
  seed's genotype then slid behind the gate labels.
- In Test yourself on a phone, the seeds poured below the screen after an answer, and for "set the parents" problems
  Check sat above the picture it checks.
- "Show me how" left the "Make a seed" cue half hidden behind its own callout, and spoke of a blue line not there yet.
- At a common phone height (664 px) the jars' counts were cut off.

## What I tried
- Chromium (Playwright, no GPU). Explore and Test yourself: 390, 768 and 1440 light; 390 and 1440 dark (768 dark: the
  opening was captured with the system setting only, which the site does not follow). Overlap and sideways scroll
  checks at 320, 360, 430, 768, 844 by 390 (phone on its side), 1024 and 1920. Shots beside Water pollution at 390 and
  1440: same level of drawing.
- Genetics with my own code, which never calls the tool's math for an answer: all 90 genotype pairs of one and two
  genes and over 60 random three gene pairs, each run; 40 Test yourself problems of each of the 5 types, solved from
  what the page shows and typed or tapped in. All 200 graded right.
- Keyboard only (order, a gene, seeds, Check), accessible names, the live text and the picture's description, reduced
  motion, 24 quick presses of +100 up to the 2,000 cap, empty, changing a gene, tab or mode mid pour, the help panel,
  the tour, hints, "Show the answer", Next problem, and turning from a wide to a narrow window mid problem.
- Frames, CPU slowed 4 times, +200 seeds, 95th percentile: 1440 three genes 35 ms before, 22 to 23 ms after; 1440 two
  genes 35, then 29 to 33; 390 three genes 43, then 33 to 36. One single long frame (247 ms) in one run. I could not
  reproduce the builder's 83 ms.

## Changed
1. Below 1000 px: genes set on the picture are checked right under it. A typed answer folds to its title and verdict
   once right, and the page scrolls just enough to show the jars. The working and "Next problem" follow.
2. A seed made on its own, from its egg and pollen grain to its jar, is drawn over the buttons and labels.
3. The first press on a phone scrolls the jars' counts into view when they are cut off.
4. Counts and lines update together at most 20 times a second.
5. A tapped gene button pops less: at least 3 px between neighbors at 390, 768, 1440 and 1920.
6. The tour closes the cue; its last step says the line comes as seeds land.
7. A typed percent is always a percent. "0.5%" used to be read as one half.
8. Phone on its side: one column (the picture had a third of the width in Test yourself). 320 px: the third gene button
   no longer runs off the picture.
9. Dark: the legend on the bench is light text (it was near 3 to 1 contrast at the bottom of the wood).
10. Words: purpose line on one line at 390; the multiply step has one kind per line; the repeated "Ratio" step and the
    third statement of the assumptions are gone; "closer to their lines" is now "closer to the expected ratio", since
    the gap in counts does not shrink as seeds are added. At the cap the legend says "2000 seeds, full".

## Left
- Not tested: a real phone, Safari or Firefox, a real screen reader, students.
- At 320 px with three genes the buttons are 34 px wide and "flower" is tight. On a phone on its side the picture is
  taller than the screen, so it must be scrolled.
- In "?", the shared studio puts "About this tool" with the footer links above the tool's own background text.
- The review scripts are not in the repo.
