# Tools v2: College Physics Induction Lab (brief and build notes)

Status file for `collegephysics/tools/induction-lab.html` (Chapter 20, topic lenz-law; two problem types belong to magnetic-flux-faraday).
Premium. Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; reviewed 2026-12-28: PASS.

## The one main idea
**Only a changing flux makes a current, and the current works against the change.**

## Why students struggle (source opened and read)
Secrest and Novodvorsky 2005, arXiv physics/0501093 (read through a page reader, as this shell cannot open arXiv). 47 students took the test
before and after a lab course, 30 were interviewed. After it, 81% said a magnet moving away from a ring makes a current, but only 45% gave its
direction (36% before). Most did not see that the current's own field offsets the change of flux. Some went by the pole alone, some by the motion
alone, and many named the right-hand rule without being able to use it. Few tied the current to a changing area. So our problems cross pole, side
and motion, let the ring move instead, and change the area.

## Research (rule 10)
**(a) Opened.** Physics Zone "Lenz's Law" (used in the cloud browser: field set to increase, induced field and current shown). PhET Faraday's Law
(used by keyboard: the magnet moved, but passed below the coil, so the bulb was not seen to light). SimuPhysics "Coils entering and exiting a
magnetic field": only its page text was read; the simulation was still loading.
**(b) Smart.** Physics Zone: a ring in depth, the induced field as its own arrow, a pause, a sentence that says why. PhET: grab the magnet and go.
**(c) To fix.** Physics Zone opens on a page about the normal vector, hides the induced field and current behind check boxes, and says its arrow
is not to scale. PhET's opening screen shows a bulb and a voltmeter box, and no direction of a current.
**(d) Ours is better because** the student moves the magnet by hand and sees flux, own field and current direction change together, on one clock,
and then finds the direction in new cases that do not run out.

## The design
- **Tab 1, Move a magnet:** a bar magnet on a stick, a copper ring on a stand. Drag it, or let it slide slowly and pause it with the current still
  drawn. Ten field lines, each a tenth of the magnet's flux; the ones that thread the ring are bold. Flip the magnet.
- **Tab 2, Pull a loop:** a copper loop pulled across the field of a magnet. Moving inside the field gives nothing. The field can be flipped or made
  stronger, and a current flows while it changes. The push on the loop is drawn with its size.
- **Paper strip** under both: flux and current on one clock. It rolls only while something happens.
- **On screen in Explore:** purpose line, two tabs, picture, Slide it, Flip (and field strength on tab 2), strip, cause line.
- Behind "?": the four steps, the four cases, the rules, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; more than 900 different problems of each kind in 1000 seeds)
Magnet and ring, Loop in a field, Loop near a current, Work backward, Which way is the push?, Read the flux graph, How large is the emf?
The difference is partly in positions and sizes: Magnet and ring has about 30 cases by pole, side and motion. After the answer the picture plays it.
`?seed=4242&type=ring` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar) |
| Answered | Next problem; Play it again | Explore (top bar) |

## Model and accuracy
- Ring: the magnet is two poles 10 cm apart with 0.64 mWb; flux through the ring in closed form; ring 10 cm across, 0.75 mΩ. Loop: area in the field
  times B; 0.72 mΩ. Current = emf / R, from how the picture really moves in that frame. Self-inductance is left out: L/R is about 0.3 ms.
- The loop is 8 cm wide on a wide screen and 5.6 cm on a small one, with a smaller field, so it can always get fully in and out.
- Said behind "?": the green arrows show direction, not size (its field is thousands of times weaker); sharp edge of the field; electrons run the other way.

## Checks run (2026-12-28)
- **Every direction by cross product**, apart from the tool's own flux: v x B summed around the loop where something moves, and the field of the
  current (dl x r) against the change everywhere. 1,500 moments of tab 1, 600 of tab 2, 300 problems of each type at three moments of their motion.
  Pushes by I dl x B, against the motion, and work in equals heat. The table and the rail problem of the notes. Field lines counted against the flux.
- In the browser: the way the ring and the loop are drawn turning agrees with the word on the tag in 24 set-ups.
- Playwright: drag, keys, slide, pause, flips, field to zero and back, leaving in the middle, reduced motion; 84 problems each at 360 and 1024 (no labels touch).
  Widths 320 to 1920 and 844 by 390: no sideways scroll, no console errors. By eye at 390, 768, 1024 and 1440, light and dark (not every pair).
- One picture takes 2 to 4 ms to draw. Frame times with a slowed processor were poor (117 ms at 390) while the machine ran many other jobs, so they say little.

## Open
- On a phone the magnet starts close to the ring. Numbers jump in a fast drag, as they do in life.
- No real phone, screen reader program or students. Frame times need a quiet machine.

## Files
`collegephysics/assets/tools/induction-lab.js`, `.css`, `math/induction-lab.js` (`CphMath.inductionLab`), `collegephysics/data/tools/induction-lab.json`,
`scripts/lib/collegephysics-tool-checks/induction-lab.mjs`, `scripts/test/collegephysics-tool-induction-lab.test.mjs`, the cover.

## Independent review (2026-12-28): PASS
Nothing blocks.
- **Science.** Solved again: 1,500 emf problems from their text, 1,500 magnet and ring directions from a flux integral of two poles. Loop, wire and push directions were read in the code and are covered by the builder's cross product test, not solved again here.
- **Looked at** in Explore at 390, 768, 1024 and 1440, light and dark (not every pair by eye), beside the flagship, and Test yourself, every type, wrong answer then answer shown, at 390 light and 1024 dark.
- **Fixed.** Field lines are kept as paths and moved; the shadows of the paper strip and of the magnet's face are painted once. The line under the title no longer gets cut at 1024.
- **Speed.** Drag at CPU x4, load 9 falling to 3, flagship in the same run just before (median 83 to 100 ms, p95 183 to 217): median 17 to 33 ms, p95 33 to 50. No real phone or slow laptop was tried.
- **Rule 10.** Rule 10 parts a to d say plainly what was opened, only looked at or did not load, and why. The other tools were not reopened (no web access at the end of this review), so what parts b and c say about them rests on the builder. Source: a page reader's summary of the arXiv paper gave the same numbers (81%, 36% to 45%, 47 students, 30 interviews).
