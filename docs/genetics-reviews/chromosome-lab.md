# Chromosome Lab: independent review (2026-12-15)

**Verdict: PASS** after the fixes below. One fault would have blocked it: the undo button (change 1). Reviewed by someone
who did not build it; used cold before reading the standard, the brief or the code.

## First use, before reading anything
Clear in 5 seconds: "Start" points at the one dark button. What confused me:
- The two pairs touched end to end, so they looked like one long chromosome carrying both *A* and *B*.
- On a phone the line that says why was cut off under the picture, and after an answer "Right" was below the screen.
- "Tap", with no word on what. In worked solutions the centromere sign looked like the letter O.

## Genetics, checked with my own code
My solver reads what the page shows or speaks and never calls the tool's math.
- **Mistakes in meiosis:** all 64 sets of mistakes, then 50 more runs with random facing: who goes where, what each gamete
  holds, its sign. Meiosis I: 2 with n + 1 (two different homologs), 2 with n - 1. Meiosis II: 1 with n + 1 (the same
  homolog twice), 1 with n - 1, 2 with n. All right.
- **Test yourself:** 40 problems of each of the 6 types, answered on the page: 240 of 240 graded right, one right option each.
  For the 80 crossover problems the four gametes shown afterward were compared too.
- **Inversions in Explore**, by hand, all six places: two centromeres and none only when the centromere is outside the loop;
  with it inside, one end twice and the other missing; a crossover outside the loop is balanced. Matches the notes' worked
  problems letter for letter and Pierce, *Genetics Essentials* (chapter 6).
- **Translocation**, by hand: alternate balanced; adjacent-1 *B* twice, no *D* and the reverse; adjacent-2 *A* twice, no *C*
  and the reverse. Matches the notes.
- **Deletions and duplications** are not offered as carriers, so there was nothing to check there. Added to the brief.
- **"Viable":** the tool never says viable or not. It says balanced, or what is doubled, missing, broken or lost.
- **Human figures:** only one set, in "?": 46% alternate, 34% adjacent-1, 12% adjacent-2 in sperm of 14 men. Read at the
  source (*Genetics in Medicine* 2008, gim2008112: 46.4, 33.6, 11.7; 3 to 1 is 6.8). Now worded "about", dated, and said to
  differ between translocations. No risk for a child is given, so the open point `ch7-carrier-father-risk` does not touch
  this tool. No personal advice.

## Changed
1. **"Undo every mistake" did not undo the picture.** The line said all was well while the picture still showed *A* and *a*
   together and n + 1. Fixed; keyboard focus then goes to "Run again".
2. **In Test yourself the picture's spoken description was the previous picture's** until the problem was answered. Fixed.
3. A clear gap between the two pairs, in every cell.
4. Phone and tablet: after a move the gametes and the line under them come into view. After a tap in "Make the mistake",
   Check comes into view. Once answered, the verdict sits right under the picture and the options fold away.
5. Phone on its side: after a run or a crossover the page shows the gametes; after pairing, the loop.
6. "to the child" no longer lies over "Meiosis II: sisters separate"; it is under the gamete.
7. The centromere in text is a drawn ring, spoken as "centromere".
8. A wrong choice has a red edge and the right one a green edge (the selected color hid both).
9. Words: "in the same gamete" (there are two such gametes); "one end twice, one missing"; "Tap an ×"; a carrier is
   "usually" healthy, unless a break cuts through a gene; a hint says that an answer can be read from either end.
10. 600 to 800 px: gametes two by two, so the letters are larger. 320 px: the translocation buttons fit on one row.

## Also tried
Chromium, 320, 390 (664 and 800 high), 768, 844 by 390, 1280 and 1440; dark at 768 and 1440 only. No console errors, no
sideways scroll. Wrong answers, hints, "Show the answer", "Open this in Explore", the tour, "?", keyboard only in the Meiosis
tab, reduced motion, 24 quick taps in the middle of a run, random taps in the second tab, phone to desktop width. CPU slowed
4 times: median 17 ms a frame, 95th percentile 33 to 50, worst 150.

## Left
- Not tested: a real phone, Safari or Firefox, a real screen reader, students; 390 dark; keyboard in the second tab.
- The side by side with Water pollution was not made: my preview showed its Premium card, not the picture.
- At 844 by 390 the picture is taller than the screen. At 320 the first-move cue says only "Tap".
- The shared XP message can cover the gametes for a moment after an answer. It is not this tool's file.
- My scripts are not in the repo.
