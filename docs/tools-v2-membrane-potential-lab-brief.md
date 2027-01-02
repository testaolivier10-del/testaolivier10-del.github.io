# Tools v2: Cell Biology Membrane Potential Lab (brief and build notes)

Status file for `cellbiology/tools/membrane-potential-lab.html` (Chapter 9, topic membrane-potential, free: first tool of the
course). Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-genetics-lac-operon-brief.md`. Built 2026-12-27;
independent review PASS 2026-12-27 (below).

## The one main idea
**The voltage sits near the equilibrium potential of whichever ion can cross.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| UTHealth membrane potential lab (page read through a summary) | Type K inside and one Na permeability, plot Nernst and Goldman against K outside | Nernst beside Goldman | The membrane itself, live, no typing |
| NeuroPhysiology simulator on itch.io (page read through a summary) | Dots on two sides; sliders for amounts, permeability, temperature; numbers in a corner | Ions, amounts and permeability together | Controls on the channels; a scale that shows what pulls; one idea per tab |
| PhET Neuron (known, not opened) | Fires an action potential | Nothing copied | Resting voltage is the subject |

## The design
- **Picture:** a slab of membrane seen from outside and cut open: 100 channels of each kind on its face (open ones lit), one of
  each cut open, both fluids with their ions, charges on the two faces, a voltmeter with a probe in each fluid.
- **Tab 1, Open channels:** a knob per ion opens 0 to 100 channels. Rest is 80 K⁺ and 3 Na⁺ channels, which gives the notes'
  −72 mV with the notes' concentrations (4/140, 145/12, 110/8 mM). On the meter each ion has its E, with a band to the
  needle as thick as its open channels.
- **Tab 2, Change a gradient:** one ion (K⁺, Na⁺, Cl⁻, Ca²⁺), its amount outside and inside. The push of the gradient and the
  pull of the voltage are two arrows; they come to equal length at balance.
- The needle, number, charges, flows and arrows all read one value (`A.V`). The cause line names where it settles.
- Behind "?": a table of this membrane with driving forces, the two equations, how to read the picture, what is simplified.

## Test yourself (seeded, no limit)
Equilibrium potential, Driving force (size and direction), Two ions at once, Predict the change (12 changes), Which ion does it
pass (patch clamp), Set the voltage (on the picture). Whatever would give the answer away is hidden until it is answered; then
the picture plays it. Common slips are named (sign, z, natural log, 59, p turned over). `?seed=4242&type=patch` opens one.

## Model and accuracy
- `CelCalc.equilibriumMv` (310.15 K, 61.5 mV per tenfold), inside minus outside. Goldman equation with open channels as relative
  permeability. Flow through a channel: Goldman-Hodgkin-Katz flux equation.
- Simplified, and said behind "?": every open channel leaks equally; concentrations stay fixed; the pump's few mV are left out;
  the change is slowed down; with every channel closed the voltage stays; other negative ions are not drawn.
- One ion drawn per 5 mM; one pair of charges per 5 mV (20 mV on a phone). Flow is drawn by its square root, not to scale.

## Checks run (2026-12-27)
- All 4,095 knob settings and every pair of concentrations against a separate solver that looks for zero net current; 300 problems
  of each type (100 of Set the voltage, each with 768 settings) solved again; every number in the notes' tables.
- Playwright (Chromium): real drags to both ends, keys, 60 quick random changes, every ion's extremes, voltage and charges against
  the solver; all six types wrong then right at 390, 768 and 1440 light and 390 and 1440 dark; first view at 320 to 1920 and
  844 by 390; reduced motion. No console errors, no sideways scroll. By eye beside the Water pollution flagship.
- Frames: 17 ms at 1440, and with the CPU slowed 4 times 33 ms at 1440 and 17 at 390.

## Open
- At 1280 by 720 the fluids are still thin strips (the ions no longer pile up). On a phone on its side the picture is taller than the screen.
- No cover (`assets/covers/tools/cellbiology/` does not exist yet). No real phone, screen reader program or students.

## Independent review (2026-12-27): PASS
- **Science:** all 4,095 knob settings and 399 problems each of Driving force, Predict the change and Set the voltage recomputed with a
  separate GHK current solver from R, T and F: no differences. Numbers match the Chapter 9 notes.
- **Fixed:** with three ions open the cause line named two and said "in between" when the voltage was not between them (now all
  three, and a test guards it); phone channel tracks stand up (86 px, was 48; all 16 stops reached); ions keep apart in thin fluids;
  phone cue no longer covers the K⁺ knob; phone meter says "in minus out"; E on tab 2 shows the same decimal as the voltage; a
  shorter cause line no longer moves the page during a drag.
- **Driven:** drag to both ends and keys on all three channel knobs, keys on both amounts for all four ions, a touch drag, both tabs,
  reduced motion, at 320, 390, 768, 1280 and 1440, light or dark; all six problem types blank, wrong, right at 390 (light, dark) and 1440 light.
  No console errors, no sideways scroll.
- **Not checked:** a real phone, a screen reader, Test yourself at 768 or in dark at 1440. Landscape was only looked at (first view).

## Files
`cellbiology/assets/tools/membrane-potential-lab.js`, `.css`, `math/membrane-potential-lab.js` (`CelMath.membranePotentialLab`),
`cellbiology/data/tools/membrane-potential-lab.json`, `scripts/lib/cellbiology-tool-checks/membrane-potential-lab.mjs`,
`scripts/test/cellbiology-tool-membrane-potential-lab.test.mjs`.
- Later on 2026-12-27 (found with the Buffer Lab): with reduced motion the knobs started up to 57 px off their tracks. Fixed with
  `transition:none` on `.mp-size`; knob places now match with and without reduced motion at 390, 768 and 1440.
