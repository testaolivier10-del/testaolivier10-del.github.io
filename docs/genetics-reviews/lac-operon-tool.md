# Lac Operon: independent review (2026-12-15)

**Verdict: PASS.** One thing blocked (two copies drawn over each other on short screens) and is fixed. Reviewed by someone who
did not build it. The tool was used cold before its code, but after its brief, which the task pointed to.

## First use
Clear in 5 seconds: a cell, its DNA, "Add lactose". What confused me:
- In Test yourself the chromosome's broken parts were drawn whole under a red label, while the F′ copy's were drawn broken. In
  "Build the cell" breaking a part changed nothing on the DNA.
- The trays said "high" while still empty.
- On a phone, after "Find the mutation" or "Tell two mutations apart", the cell that plays the answer was mostly off screen.
- "Tell two mutations apart" says the mutant has one mutation, then offered "no mutation".

## The genetics, checked with my own model (no tool math)
Shared repressor pool, then each copy's own promoter and operator, then CAP only for a copy that is read.
- All 48 strains and 2,304 partial diploids in 4 media (9,408 states): levels, on or off signs and every cause line agree.
- 2,000 problems of each of the 5 types, solved from their printed text: every key right, exactly one right answer. In "Find
  the mutation" one listed strain fits, and the twin named in the solution is the only other fit. In "Tell two mutations
  apart" the first table leaves two, and both tables leave one, also among the mutations that are not listed. "Build the
  cell" grades every chromosome right and its count of ways is right.
- 40 of each type again in the browser, answered from what the page shows: 200 of 200 graded right.
- Agrees with the Chapter 11 notes and `ch11-accuracy.md`: operator downstream of the promoter at the start of *lacZ*; off,
  low, high; "off" is a trickle (said behind "?"); Is over I+, I+ over I−, Oc and P− only on their own copy.

## Changed
1. **Blocked:** on 1280 by 720, 1024 by 768 and a phone on its side, the F′ copy's name and proteins lay over the
   chromosome's labels. Short screens now draw everything closer, and the F′ row drops the words that stand right above it.
2. Broken parts are drawn broken in every problem, except the unknown chromosome of "Find" and "Tell apart".
3. Trays say "rising" until the first protein is in and "falling" until the old ones are gone. Each protein flies to its own
   place; with a full tray it fades instead of piling up.
4. Phone: the verdict stands right under the picture, and both are on screen after every type at 390 by 800 and 390 by 664.
   The tables follow, then the solution.
5. "Tell two mutations apart" no longer offers the wild type (39% of its problems did).
6. Reasons: with a working gene on both copies and neither read, the chromosome's reason was given for both; now each copy has
   its own. A dead promoter was explained as a covered operator. An Oc strain did not say why its operator was free. A
   hint said "not one gene" when the fault was in *lacI*. A right "Build the cell" now explains the student's own cell.
7. Empty cell on a phone: a style rule held one copy at 480 px in Test yourself instead of 372; Explore stops at 580, not 640.
8. A second copy no longer resizes the picture on a computer: its cause line has its place from the start.
9. Frames: the cell and each copy are drawn once and moved. CPU slowed 4 times, lactose and F′ together: median 17 ms at 1440
   and 18 at 390; 95th percentile 25 and 35 ms (before: 191 and 146).
10. Dark: unpicked answers no longer look filled, and the part buttons keep a clean edge. Tables are tighter, 320 px labels
    no longer touch, and "Show me how" starts with lactose and F′ off.

## What I tried
Chromium only. 320, 360, 390 (664 and 800), 430, 768, 844 by 390, 932 by 430, 1024 by 768, 1280 by 720, 1440, 1920: no touching
part labels, no sideways scroll. Dark: all five types at 390 and 1440 before the fixes; answered problems at 390 after them,
two types at 1024 and 1280. 160 quick presses at 390 and at 1440, each frame compared with my model: no disagreement. Keyboard,
spoken labels and live text, reduced motion, tour, "?", hints, "Show the answer", Repair everything, a problem kept across modes
and from a wide to a narrow window. Beside the Water pollution flagship at 1440: the same level of drawing.

## Left
- On a phone on its side the picture (560 px) is taller than the screen, so the verdict is below it.
- Proteins on their way to a tray pass over a label for a moment.
- On a phone with two copies the cause lines leave out the CAP step, so "low" is explained only by the missing yellow dots.
- After an answer the cell plays only the half with lactose.
- Not tested: a real phone, Safari or Firefox, a real screen reader, students. The review scripts are not in the repo.
