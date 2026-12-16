# Allele Frequencies: independent review (2026-12-15)

**Verdict: PASS after fixes.** The genetics was right before and after. What would have blocked it was phones: the line that
moves, and the picture's answer in Test yourself, played below the screen. Both fixed. Reviewed by someone who did not build
it. I had read the brief and part of the code before my first look, so that look was not cold.

## First use
Clear in 5 seconds: an island of birds and one dark button, "Next generation". What was wrong:
- On a phone and a tablet the first cue covered the black and gray counts, the very thing the press changes.
- On a phone with Selection the graph began at 690 px, under two rows of settings.
- On a phone in Test yourself the eggs hatched, carriers were ringed and hawks flew below the screen after an answer. For
  "Name the push" the four choices came before the six lines they are about.

## Genetics, with my own code (never the tool's math)
- **Explore, read from the page:** selection, all 9 settings (white, gray and white, black and white; fitness 0.8, 0.5, 0) from
  9 starts each; migration 1, 5 and 20% from 9 starts; no push, both first flocks, 9 starts. 126 runs, every one of the 50
  generations on the graph, counts and p after 0, 1 and 50: all agree with counting copies over all pairs of gametes.
- **Drift, read from "Run 10 flocks",** against the formula and my own simulation:

| Flock, start | Flocks | Variance after 1: tool, pq/2N | Fixed for B at 50: tool, mine | Heterozygosity at 10: tool, formula |
|---|---|---|---|---|
| 10 birds, 0.5 | 1,000 | 0.0127, 0.0125 | 0.446, 0.467 | 0.298, 0.299 |
| 10 birds, 0.2 | 1,000 | 0.0081, 0.0080 | 0.156, 0.173 | 0.189, 0.192 |
| 40 birds, 0.5 | 400 | 0.0031, 0.0031 | 0.090, 0.115 | 0.437, 0.441 |
| 160 birds, 0.5 | 400 | 0.0008, 0.0008 | 0.003, 0.003 | 0.485, 0.485 |

- **Test yourself:** 40 problems of each of the 6 types, solved from the words or the drawn lines on the page and typed as
  fraction, decimal or percent: 240 of 240 graded right. The slips I tried named the right mistake.
- **Chapter 12's notes:** same symbols, formulas and steps (p by counting, p² + 2pq + q², divide by the mean fitness,
  t / (s + t), p' = (1 - m)p + m p of the source, 2N, loss of 1/(2N)). No disagreement found.

## Changed
1. Up to 640 px the graph is right under the picture, the settings after it. On a 664 px high phone a press scrolls just enough
   to show the line.
2. Below 1000 px the cards are above the buttons, so the cue covers no count.
3. Test yourself below 1000 px: the picture stands under the verdict and answers there, then the working and "Next problem".
   The six lines stand over the choices. At 768 the question panel grows with what is in it.
4. Phone on its side: picture and graph next to each other.
5. Words that were wrong or odd: "0 of 10 flocks ended with one allele only. Chance picked which one."; "W is rare" at 0.13;
   "p moved to the mainland's 0.1" when it began there; p and q shown as 0.23 and 0.78 (they now add up to 1).
6. The line of p no longer runs through "mainland 0.1". At 320 px "Migration" fits its button. Shorter cause line on a phone.

## What I tried
- Chromium (Playwright). Explore on all four tabs: 390 light, 768 and 1440 dark; first screen in both at 390, 768 and 1440.
  Test yourself: all six types at 390 light, some at 320, 667x375, 768, 844x390 and 1440, light or dark.
- Overlap, cut text and sideways scroll on all tabs at 16 sizes from 320 to 1920, light. One find (375 px, icon made smaller);
  clean at all 16 after the last change.
- 336 quick random presses in the middle of animations at 390 and 1440: cards, birds, p and line agreed after every round.
  Turning the window mid generation and mid problem. Start over, hints, "Show the answer", "Next problem", the tour, "?".
- Keyboard only (order follows the screen), spoken labels and live text as text, reduced motion.

## Frame rate (weak evidence: shared machine, no GPU)
Normal speed: 52 to 60 frames a second everywhere. CPU slowed 4 times, two passes: 20 to 48 on Selection and on Drift at 390 px,
10 to 45 at 1440 px on Migration and on Drift with 160 birds. The second pass had the shadows drawn from one stamp and other
work running; it came out slower, so the change was not kept, and the numbers do not settle how smooth it is.

## Left
- Smoothness on a slow computer at 1440 px is unconfirmed.
- Two hints and no try: "Show the answer" opens only after one answer. Shared by all tools, not changed.
- Not compared with Water pollution: the preview shows its Premium card. Compared at 1440 with Cross Builder: same level.
- Not tested: a real phone, Safari, Firefox, a real screen reader, students. The review scripts are not in the repo.
