# Tools v2: College Physics Circuit Lab (brief and build notes)

Status file for `collegephysics/tools/circuit-lab.html` (Chapter 18, topic series-parallel; two problem types belong to
kirchhoffs-rules). Free: the course's first tool. Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (last section).

## The one main idea
**Charge is conserved at a junction, and energy around a loop.**

## Why students struggle (sources opened and read)
- McDermott's Oersted lecture, which reports the McDermott and Shaffer 1992 work (aapt.org, Lilian-McDermott.pdf): about 15% of more than
  1000 introductory students ranked the bulbs of three simple circuits correctly, the same before and after teaching. The two wrong ideas
  behind it: the battery is a constant current source, and current is used up. The 1992 paper itself is behind a paywall: abstract only.
- Engelhardt and Beichner, arXiv physics/0304040 (read in part): university mean 52% and 44% on the two versions of their test, after
  teaching; in interviews the battery as a constant current source was the idea used most. Also listed: "current splits evenly at every
  junction" and "only changes before an element affect it". These are the wrong answers our ranking and change problems use.

## Research (rule 10)
**(a) Opened.** PhET Circuit Construction Kit: DC (opened in the cloud browser; parts added with the keyboard, but that browser cannot
drag on it, so no loop was closed). Physics Classroom DC Circuit Builder (opened and looked at; its frame took no clicks from that
browser). Falstad's circuit simulator refused the cloud browser ("Your request was blocked"), so it was not used.
**(b) Smart.** PhET: real looking parts, charges that move all the time, a choice of what to show. Physics Classroom: a fixed grid of places,
so nothing has to be lined up.
**(c) To fix.** Both open with nothing running: PhET is an empty page and a parts list, Physics Classroom a bare grid. In PhET each wire
end must be joined by hand and voltage is a number on a meter. Neither says in words what the junction or the loop does.
**(d) Ours is better because** a working circuit runs from the first second, one tap changes it, and the same circuit then rises by its
voltage so the student can walk around it.

## The design
- **Picture:** a wooden board with 12 brass posts, a battery fixed to it, 16 places for a bulb (10 Ω), resistor (5, 10, 20, 30 Ω), wire or switch.
- **Tab 1, Follow the current:** choose a part, tap a place (or drag it there). A second tap unscrews a bulb, changes a resistor, moves a
  switch. Every part has a tag in amps; the busiest junction has a ring; the battery's tag says what its current was before the change.
- **Tab 2, Walk the voltage:** the board tips and each post rises by its voltage. Drag the knob around; the cause line adds up the rise and
  the drops. "Another way round" takes the next path.
- **On screen in Explore:** purpose line, two tabs, picture, five parts, circuits list, battery stepper, undo, cause line.
- A bare wire across the battery opens a breaker. Seven ready circuits, a bridge among them.
- Behind "?": a table of this circuit, the two rules, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; different problems in 1000 seeds)
Rank the bulbs (about 530), Predict the change (980), Current at a junction (1000), Voltage around a loop (1000), Solve the circuit (990),
Build it (560, on the picture). Lights and numbers that give the answer away are hidden; then the picture plays it.
`?seed=4242&type=rank` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem; Open this circuit in Explore | Explore (top bar) |

## Model and accuracy
- The junction rule at every free post, solved together, so any board works, bridges and loops of wire too. Wire is 0.00001 Ω, the battery ideal.
- One dot is a fixed amount of charge; dots per second follow the current everywhere (2.3 a second for each amp).
- Said behind "?": bulbs keep 10 Ω, glow follows the square root of power, real charges drift far more slowly, dots are positive charge.

## Checks run (2026-12-28)
- 6,000 random boards against a separate solver in exact fractions, and against both rules, Ohm's law and energy; 300 problems of each
  type solved again; the notes' worked numbers.
- Playwright: mouse, touch, keys, dragging a part from the tray, dragging the knob all the way round, short, undo, reduced motion; 84
  problems at 360 and at 1024. Widths 320 to 1920 and 844 by 390: no sideways
  scroll, no console errors. By eye at 390, 768, 1024 and 1440, light and dark.
- Frames: 17 ms at 390 and 1440. With the CPU slowed 4 times: 50 ms at 390 and 33 at 1440, on a busy machine without a graphics chip.

## Open
- On a phone, a bulb's tag can cover the tip of a bulb in the next column.
- No real phone, screen reader program or students.

## Independent review, 2026-12-28: PASS
- **Physics recomputed** with the reviewer's own solver: 1,500 random boards and 400 problems of each type, no wrong answer.
- **Fixed:** the first cue pointed at a place where a new bulb stays dark; it now points at one that lights it and raises the battery's current.
  On a low picture (under 500 px) the parts stand at the right, so the circuit is about 40% taller. On a phone on its side the picture fits the
  screen. Tags move apart (240 problems at 360, 390 and 1024: none touch). The "Drag me around" cue no longer covers the battery.
- **Wording fixed:** "Those two are in parallel" with no two named before; "goes from 20 Ω to 20 Ω"; the ranking example that was often the answer.
- **Rule 10, a to d, honest:** PhET opened again, as described (empty page, parts list, values off). The test's 52% and 44% and the constant current idea were
  checked on the arXiv page of the test. Not checked again: Physics Classroom's circuit builder and the McDermott lecture's 15%. Neither rival
  was really worked, as (a) says, so (c) speaks only of what their opening screens show.
- Beside the flagship at 390 and 1440 (Premium opened in the preview copy only): same level. No real phone, screen reader or student.

## Files
`collegephysics/assets/tools/circuit-lab.js`, `.css`, `math/circuit-lab.js` (`CphMath.circuitLab`), `collegephysics/data/tools/circuit-lab.json`,
`scripts/lib/collegephysics-tool-checks/circuit-lab.mjs`, `scripts/test/collegephysics-tool-circuit-lab.test.mjs`, the cover.
