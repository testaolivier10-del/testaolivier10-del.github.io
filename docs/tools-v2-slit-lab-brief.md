# Tools v2: College Physics Slit Lab (brief and build notes)

Status file for `collegephysics/tools/slit-lab.html` (Chapter 24, topic double-slit). Premium. Standard: `docs/tools-v2-standard.md`.
Built 2026-12-28; reviewed 2026-12-28: PASS.

## The one main idea
**The path difference, counted in wavelengths, decides bright or dark.**

## Why students struggle
- **The study named in the plan was not opened.** Kryjevskaia 2013 (doi 10.1103/PhysRevSTPER.9.010106): the page was refused in this session. A
  search result shows its abstract saying that up to 40% had trouble measuring a distance in wavelengths. Seen there only.
- **Opened and read in the parts on path difference:** Kocakulah and Kural 2010, 11th grade (files.eric.ed.gov, EJ908941). After usual teaching, four of the five students
  interviewed still had path difference wrong: "equal paths bright, unequal paths dark", or the distance to the slit itself. One knew "whole
  numbers of λ" and could not say of what. It also reports
  Wosilait and others 1999 (not opened itself): asked to use d sin θ to say what three points on the screen are, about 10% of 1200
  introductory students and 55% of 95 graduate students were right, after studying the wave model.
- A secondary school study with few interviews is weaker than the one named. A reviewer who can open that one should check it.

## Research (rule 10)
**(a) Opened and used.** PhET Wave Interference, Slits screen: light, two slits, screen and intensity graph switched on and run with the keyboard.
oPhysics Double Slit Interference: opened and looked at, nothing changed.
**(b) Smart.** PhET: the real moving field beside the screen it makes. oPhysics: slits, waves and screen to one scale, a ruler on the screen.
**(c) To fix.** Neither shows the two paths or their difference, so bright and dark are only seen, not explained. PhET opens on one slit with
the light off. oPhysics covers the picture with crests of both waves at once.
**(d) Ours is better because** each path carries its own wave, and the extra piece is cut out and counted on a scale of wavelengths.

## The design
- **Tab 1, Count the waves:** the moving field behind two slits, to scale. Drag the point on the screen. The extra part of the longer path is
  pink, with a mark after each whole wave. Panels: "Extra path" (0 to 5 λ, bright and dark dots) and "At the point" (both waves and their sum).
- **Tab 2, Fringes on a wall:** laser, slits in a magnifier, a wall to drag from 1 to 4 m, and the wall from the front with a ruler in mm. Each
  bright fringe carries its number of wavelengths. A flag reads any place.
- **On screen in Explore:** purpose line, two tabs, picture, three colors, slit distance, undo, cause line.
- Behind "?": both path lengths, the rules, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; at least 800 different problems of each type in 1000 seeds)
Count in wavelengths, Bright or dark, Find the spot (on the picture), Path difference of a fringe, What changes the fringes (8 kinds: d, L, λ,
two at once, water, brightness, one slit covered, the same fringe after a move), Fringe spacing (also from several spacings, and for λ, d or
L), Wide angles (θ, λ, d, number of beams). What gives the answer away is hidden; then the picture plays it. `?seed=4242&type=what` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model and accuracy
- Tab 1 uses the exact path lengths (screen 7 μm away), not the far screen formula. Brightness cos²(π × extra), the sum of two equal waves.
- Tab 2 uses Δy = λL/d, within 0.1% of the exact pattern there.
- Said behind "?": very thin slits, equal waves, slowed waves, and beams on tab 2 drawn at far too large an angle.

## Checks run (2026-12-28)
- Unit test: 4,000 random points against two waves added over a period; the far wall against a search on the exact pattern; the notes' worked
  numbers; 300 problems of each type solved again another way (beams counted, fringes counted along the screen).
- About 2,300 drawn states, Explore and Test yourself before and after an answer, at 320 to 1440 and 844 by 390: no tag touching another or a knob, nothing
  off the picture, no sideways scroll, no console errors. Mouse, touch, keys, undo, right and wrong answers. By eye at 390, 768, 1024, 1440
  and 1920, light and dark.
- Frames while dragging, busy machine without a graphics chip: 17 ms at 390, 45 at 1440. Slowed 4 times: 24 to 40 ms at 390, 36 to 75 at 1440, over
  the standard's limit.

## Open
- No real phone, screen reader program or students. The speed needs a look on a real, slow laptop.

## Files
`collegephysics/assets/tools/slit-lab.js`, `.css`, `math/slit-lab.js` (`CphMath.slitLab`), `collegephysics/data/tools/slit-lab.json`,
`scripts/lib/collegephysics-tool-checks/slit-lab.mjs`, `scripts/test/collegephysics-tool-slit-lab.test.mjs`, the cover.

## Independent review (2026-12-28): PASS
Nothing blocks.
- **Science.** Physics solved again from the problem text alone: 1,500 problems of five types and all bright or dark ones, no disagreement; "What changes the fringes?" and "Find the spot" by reading the code and by the validator.
- **Looked at** in Explore at 390, 768, 1024 and 1440, light and dark (not every pair by eye), beside the flagship, and Test yourself, every type, wrong answer then answer shown, at 390 light and 1024 dark.
- **Fixed.** The right answer of one problem read "1 λ, as before" and gave itself away; now "1 λ". The control row fits from 320 px up. Wave lines are cheaper to draw.
- **Speed.** Drag at CPU x4, load 9 falling to 3, flagship in the same run just before (median 83 to 100 ms, p95 183 to 217): median 17 to 33 ms, p95 33 to 67. No real phone or slow laptop was tried.
- **Rule 10.** Rule 10 parts a to d say plainly what was opened, only looked at or did not load, and why. The other tools were not reopened (no web access at the end of this review), so what parts b and c say about them rests on the builder. Not confirmed: Kryjevskaia 2013 (never opened by anyone here), Kocakulah and Kural, and the Wosilait numbers cited there.
