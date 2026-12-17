# Three-Point Mapper: independent review (2026-12-15)

**Verdict: PASS.** Nothing blocks. Reviewed by someone who did not build it; used cold before reading the standard or the code.

## First use, before reading the code
Clear in 5 seconds: "Slide a gene" points at a gene, and the rarest pair visibly changes when the middle gene does. What
confused me:
- "R and T alone: 28.0 cM, misses 3.6": misses what?
- "T moved, so it is in the middle": nothing moved; the allele changed.
- The second distance added its counts in a different order from the jars above it (47 + 40 under jars 40, 47).
- After "From a map to offspring" was answered, the jars said "2,000 offspring", though they hold expected numbers.

## Genetics, with my own solver (letters only, none of the tool's code)
- Model: all 8 parental classes by all 6 gene orders by 4 maps (interference 0, 0.4 and 1): the eight expected counts, parental
  pair, double crossover pair, middle gene, both distances (doubles in both) and interference. No differences.
- 2,000 generated problems of each of the 4 types: same answers, no ties, all four phases, every middle gene, a missing pair in
  20% (interference 1, as it should be). No differences.
- In the page: 40 problems of each type, read from the picture's description and answered, 360 answers, before my changes; 198
  more at 390 and 1440 after them. All graded right. (My first run failed on "Whole problem"; the fault was in my script.)
- Explore: 60 placements by keyboard; order and all three counted distances agree with my own count of the jars.
- The buckwheat numbers of the notes give R in the middle, 12 and 20 cM, interference 0.40. Steps, their order and their words
  (parental, double crossovers, middle gene, distances, expected doubles, coefficient of coincidence) match Chapter 6's notes.

## Changed
1. Sliding and +100 cost far less. CPU slowed 4 times, tools taken in turn, medians, main thread ms per frame:

   | | Cross Builder pour | Slide before | Slide after | +100 before | +100 after |
   |---|---|---|---|---|---|
   | 1440 (5 runs each) | 33 | 81 | 38 | 96 (another batch; Cross Builder 46) | 35 |

   At 390 the final build was run only twice, on a busy machine: slide 54, +100 33, Cross Builder 36. So a slide on a phone is
   still heavier than Cross Builder's pour. There is no GPU here and others shared the machine: trust the ratios, not the numbers.
2. 320 px: the letters on the jars are about 12 px, were 10. The tester's label no longer touches the reset button.
3. A direct Test yourself link opens straight in Test yourself; it used to lay out Explore first. I could not reproduce the jump
   the builder saw, before or after (over 30 loads, 320 to 1920, slow CPU, late fonts), so the fix rests on the code.
4. A typed unit is believed: "0.204%" used to be accepted for 20.4 cM, and "0.58%" for an interference of 0.58.
5. 20 typed for 20.4 gets "Give one decimal" and does not count as a miss. It used to be told to add the four classes.
6. Words: "3.6 too short"; "T changed"; sums in the order of the jars; "expected" stays on expected offspring; a full jar set
   no longer says "make more".
7. Two new model checks (typed units and rounding, the order of a sum).

## Also tried, no problem found
390 in dark: Explore, +1 offspring, Read the counts, Test yourself. Text over text, outside the picture, or sideways scroll at
9 sizes, 320x568 to 1920x1080 and 844x390. Quick taps up to the 1,000 cap, a new offspring mid flight, changing gene, tab or
cross mid animation, emptying, stepping back, the first step of "Show me how", "?". The six steps by keyboard. Reduced motion
(all graded answers ran in it). No console errors.

## Left
- Not tested: a real phone, Safari or Firefox, a real screen reader, students.
- Not compared side by side with Water pollution: my preview shows its Premium page. Compared with Cross Builder, whose
  review had made that comparison: same level of drawing.
- On a phone on its side the picture is taller than the screen, so it must be scrolled. As in Cross Builder.
- Shared, not this tool: after many answers the site's save prompt can cover a jar on a phone, and the level message covers the map.
- The review scripts are not in the repo.
