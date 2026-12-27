# Tools v2: Biochemistry Buffer Lab (brief and build notes)

Status file for `biochemistry/tools/buffer-lab.html` (Chapter 1, topic buffers, free: Chapter 1 is a free chapter). Standard:
`docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built 2026-12-27; waiting for the
independent review.

## The one main idea
**A buffer holds pH while both forms are there, and gives way when one runs out.**

Not the AP® Chemistry Buffers tool: that one sets a buffer beside plain water and adds drops. This one is about choosing a buffer
by its pKa for the pH you need, and following a titration with one, two or three H⁺.

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| NetLogo Diprotic Acid (page read through a summary) | Set acid and base amounts, press Add base, record a curve; colored dots | Molecules beside the curve | Drag, molecules drawn as themselves, exact pH (theirs switches between shortcut equations) |
| dmccreary Buffer Visualizer (page read through a summary) | Sliders for both forms and pKa; buffer and water beakers | Orange acid form, blue base form | Real buffers compared at one pH, on one graph |
| Carnegie Mellon diprotic dry lab (page read through a summary) | Type mL of NaOH, read a pH, plot it in Excel | Base counted per molecule | The curve draws itself as base goes in |

## The design
- **Picture:** a beaker on a stirrer under burettes, with a pH meter. 40 molecules (20 on a phone), heavy atoms in place, each H⁺ that can
  leave an orange ball, a disc in the color of its form. Beside it the graph of pH against what was added.
- **Tab 1, Choose a buffer:** acetate, MES, phosphate, HEPES or Tris, made up to the pH you need (quiet knob, 4 to 9). The main knob
  adds up to 6 mmol acid or base to 10 mmol of buffer. All five curves cross at that pH; the flattest holds best.
- **Tab 2, Titrate an acid:** acetic acid, glycine, phosphoric acid. Green bands within 1 unit of a pKa, circles at halfway points,
  squares at equivalence points, as in the notes' figure.
- Molecules, amounts, meter, burettes and the point on the graph all read one value (`A.v`). The cause line names where it ends.
- Behind "?": a live table, the equation, choosing (with the Tris temperature catch), reading a curve, what is simplified.

## Test yourself (seeded, no limit)
Choose a buffer (a wrong pick plays what it does), Which form how much, Add acid or base, Read a titration curve (on the picture,
in mL, an unknown acid), How much base, Average charge. Common slips are named. `?seed=4242&type=place` opens one.

## Model and accuracy
- pKa values from the Chapter 1 and 2 notes: 4.76, 6.10, 2.15 / 6.86 / 12.4, 7.50, 8.07, glycine 2.2 / 9.5 (the course's shared values).
- Full charge balance with free H⁺ and OH⁻ at 25 °C. Tab 1: 100 mM, volume fixed. Tab 2: 0.50 M with 5.0 M NaOH, dilution counted.
  0.50 M keeps free H⁺ from blurring the first halfway point (glycine reads 2.22 at pKa 2.2; the cause line says "about").
- Simplified, and said behind "?": fixed pKa values, HEPES's second pKa near 3 left out, H⁺ do not hop between molecules.

## Checks run (2026-12-27)
- `scripts/test/biochemistry-tool-buffer-lab.test.mjs`: 6,370 buffer settings and every titration step against a separate charge
  balance solver; the notes' worked numbers; 300 problems of each type solved again; planted mistakes caught.
- Playwright (Chromium): real drags to both ends, keys, every buffer, molecules and meter against the solver; all six types wrong then
  right at 390, 768 and 1440, light and dark; first view at 320, 844 by 390, 1000, 1280 and 1920; reduced motion; the tour's first
  step. No console errors, no sideways scroll. By eye beside the Membrane Potential Lab.
- Frames: 17 ms at 1440, the same as the Membrane Potential Lab, measured on a busy machine. Slower at 1920 (about 45 ms) there.

## Open
- On a phone on its side the picture is taller than the screen, and at 1280 by 720 the stage scrolls a little.
- A curve's name is left off where it would touch another curve (MES and phosphate lie close at pH 7.4).
- No cover art. No real phone, screen reader program or students.
- The Membrane Potential Lab may share a bug found here: with reduced motion the site's 0.01 ms transition delays the size of the
  svg that the knobs are placed by, so they start a few percent off. Fixed here with `transition:none` on `.bl-size`.

## Files
`biochemistry/assets/tools/buffer-lab.js`, `.css`, `math/buffer-lab.js` (`BchMath.bufferLab`), `biochemistry/data/tools/buffer-lab.json`,
`scripts/lib/biochemistry-tool-checks/buffer-lab.mjs`, `scripts/test/biochemistry-tool-buffer-lab.test.mjs`.
