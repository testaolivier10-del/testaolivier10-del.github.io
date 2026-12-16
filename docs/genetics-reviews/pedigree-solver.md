# Pedigree Solver: independent review (2026-12-15)

**Verdict: PASS after fixes.** One problem would have blocked it: from about 600 to 1000 px wide (a tablet, a phone on its
side) the five Chapter 5 mode buttons ran off the picture, so X-linked dominant and Y-linked were cut off. Fixed.
Reviewed by someone who did not build it. I had the tool's brief open before my first look, so that look was not fully cold.

## First use
Clear in 5 seconds: a family on a wall, one cue, "Try a mode". What was wrong:
- The cue hid I-1's head on a phone and was cut off at 768 px.
- On a short phone the card that says why landed below the screen. On a phone on its side it was far below.
- At 320 and 360 px the five mode names ran out of their buttons.
- After "Which modes fit", genotypes hung on the picture with nothing saying which mode they were for.

## The four questions asked
- **X-linkage for a Chapter 3 student:** never asked unannounced. 1,596 autosomal problems (text, hints, working, slips,
  choices) hold no X, Y, sex, son or daughter. The X-linked tab and problem group both name Chapter 5.
- **Complete penetrance, no new mutation:** was only behind "?". Now on the opening card, on the card when a mode is ruled
  out, and in every question.
- **Mitochondrial inheritance:** was not said, and the brief wrongly claimed Chapter 5 does not teach it (it is 5.6). Now "?"
  on the Chapter 5 tab says it is left out and what it looks like, and the question asks about "these five modes".
- **Three people in "Who rules it out":** the instruction was clear, the question ("Who shows it?") was not. Now "Which
  parents and child prove it?", "Tap all three", and the answer says why one parent is not enough.

## Genetics
My own solver read the page (symbols, parents, question), never the tool's math, and answered 40 problems of each of the 4
types, autosomal and X-linked: 320 of 320 graded right, before and again after the changes. Risks were typed as fraction,
decimal and percent. Wording fixed:
- With a tie, the verdict dropped modes that also fit ("does not settle it between dominant and X-linked dominant", while
  recessive fitted too). It now names every mode that fits and which are less likely for a rare trait.
- "Three people bring the allele" is a minimum, so it says "at least".

## Also changed
Five modes: two lines each on tablets, two rows on narrow phones, a column at the left on a phone on its side, where family,
modes and card now fit one screen. Trying a mode scrolls the card into view. A label names the mode on the picture.

## What I tried
- Chromium (Playwright): 390, 768 and 1440, light and dark; 320, 360, 377, 378, 600, 667x375, 844x390 and 1024 light.
- Overlap sweep, 25 families by every mode and step, both tabs, with and without the hint, 10 sizes: card, modes and people
  clear of each other. 192 problems at each of 4 sizes: no overlap, cut or sideways scroll.
- 168 quick random taps in the middle of animations (modes, people, undo, new family, tabs, steps): picture, plates and
  badges matched the model after each round. Undo, "?", keyboard only, spoken labels and live text, reduced motion, turning
  the window mid problem.
- Typed answers: 1/4, 2/8, 0.25, .25, 25%, 25 %, "1 in 4", "1 out of 4". Not read: 1:4 and 0,25 (a message says what to type).

## Frame rate (weak evidence)
No GPU, and other work kept the machine overloaded, so runs of the same page differed by up to half. One pass of frames a second:

| | Normal | CPU slowed 4 times |
|---|---|---|
| 390 px | 56 to 59 | 44 to 47 |
| 1440 px | 39 to 52 | 25 to 28 (95th percentile 125 to 172 ms) |

The typical frame stayed at 17 to 19 ms. Dropping the flying allele's shadow and giving the picture its own layer made no
difference I could tell from noise, so neither was kept. Measure again on a quiet machine or a real laptop.

## Left
- **No way in from Chapter 5:** the tool is listed on the Chapter 3 page only, and nothing links to `?x=1`. Not this tool's files.
- Test yourself on a phone on its side still has to be scrolled.
- Not compared side by side with Water pollution: the preview shows its Premium card. Compared at 390 and 1440 with Cross
  Builder, which its own review matched to Water pollution.
- Not tested: a real phone, Safari, Firefox, a real screen reader, students. The review scripts are not in the repo.
