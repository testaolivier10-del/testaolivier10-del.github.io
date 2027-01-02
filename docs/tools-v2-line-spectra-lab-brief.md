# Tools v2: General Chemistry Line Spectra Lab (brief and build notes)

Status file for `generalchemistry/tools/line-spectra-lab.html` (Chapter `quantum-atom`, topic `bohr-line-spectra`; Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: PASS.

## The one main idea
**Each jump between levels gives one color, and the gap sets the color.**

## Why students struggle
- **The study named in the plan (Ivanjek and others 2015, doi 10.1119/1.4901977) was not read.** Its page could not be opened in this session.
- Read in its place, by the same group: Ivanjek, Shaffer, Planinić and McDermott 2020 (Phys. Rev. Phys. Educ. Res. 16, 010102, open access),
  more than 1,000 science majors in Zagreb and Washington. After lectures, at most 40% of introductory students saw that only a
  different light source turns a rainbow into lines; many credited the slit, the prism or the distance. It sums up their two earlier papers
  as showing trouble relating lines to transitions between levels, and tells of students who took two lines for one transition.
- So the tool ties each line to one jump, asks about "an electron that stays in level 3" and "the energy of one level", and has a hot
  bulb beside the gas lamps with the same prism.

## Research (rule 10)
| | PhET, Models of the Hydrogen Atom | Foothill AstroSims, Hydrogen Atom |
|---|---|---|
| (a) Opened and used? | Used with the keyboard in the cloud browser: lamp on, spectrometer open, left to run | Used: fired two photons, watched the atom take one in and give it off |
| (b) Smart | The jump is drawn on the energy scale beside the atom; the spectrometer fills up | A photon that fits is taken in, any other flies by; the student picks the photon |
| (c) To fix | The student cannot choose a jump and waits for chance: after 12 seconds the spectrometer had two dots. Most photons fly by unused | No spectrum at all; three scales with units like "1e15 Hz"; Greek letter buttons not explained; only the current level is labeled |

oPhysics' energy level page opened, but its frame stayed empty.
(d) Ours: the student makes every jump, and its line lands on the strip in the color of its arrow, so the textbook diagram and the spectrum
grow together.

## The design
- **Make lines:** six levels, 2 to 6 at their true heights (level 1 below a marked cut). A button per level sends the electron there. Down: a
  photon leaves, passes the prism, and only then does its line and its wavelength appear. Up: energy in, no line. Clear lines.
- **Compare lamps:** many atoms at once. Hydrogen, helium, neon, sodium, mercury, and a hot bulb whose packed atoms fill in a rainbow.
- **Shine light in:** drag the end of the photon's arrow. On a shelf it is taken in and leaves a dark line; between shelves it passes; above the
  top the electron leaves. Start in level 1 or 2.

## Navigation
Explore (three tabs; lamps in the second) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then
Next problem. "?" and its close button return to the same screen. `?seed=4242&type=make` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Which jump made it? 160, Make the line 151, Compare jumps 1,794, An unknown atom 1,999, Name the gas 1,414, Work out the photon 352, Find the
level 267 (the test holds floors under these).
"Which jump made it?" has only 15 lines of hydrogen, bright or dark, so its variety lies in the choices. Numbers are read however they are
written (nm or m, powers of ten in any style). Each common slip gets its own reply.

## Model and accuracy
- E = −2.180 × 10⁻¹⁸ J × Z²/n² and hc = 1.986 × 10⁻²⁵ J m, as in the notes. All 15 jumps are within 0.3% of the Rydberg formula, for Z = 1 to 4.
- Lamp lines: strongest visible lines of the neutral atoms, NIST Handbook of Basic Atomic Spectroscopic Data, tables read 2026-12-28. The
  relative brightness is only a rough guide.
- Said behind "?": more levels above 6, an electron does not travel between levels like a ball, real lamps show weaker lines too, nearly
  all atoms of a cool gas start in level 1, and light taken in comes out again in any direction.
- Ultraviolet and infrared get a pale and a dull tone, always with a label.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-line-spectra-lab.test.mjs`: all jumps against the Rydberg formula, hydrogen's jumps against its measured
  lines, 300 problems of each kind answered again by the validator, planted mistakes.
- `scripts/tools-v2/line-spectra-lab-sweep.mjs`: eleven widths, light and dark. It watches jumps frame by frame: no line and no color word before
  the light arrives, no line on the way up, levels to scale. Also mouse, keys, quick random taps, reduced motion, wrong and right answers.
  The last run at each width had no failure. Frames at 1440: median 17 ms, 95% within 17 ms.
- The checks found and we fixed: cut level labels in Test yourself at 1024, a cause line of three rows at 360.

## Open
- No touch drag on a real phone, no screen reader program, no students.

## Independent review (2026-12-28): PASS
- Model read and solved again: levels, all 15 jumps, the ions, "An unknown atom" (no gap equals a level's own energy), units and slips. The
  lamp lines agree with what the reviewer knows; the NIST tables were not opened again (no web in this review).
- Used at 390, 768, 1024 and 1440, light and dark, every tab and every kind of problem, beside the flagship: same level. Rule 10 a to d say
  plainly what was used and what stayed empty.
- Fixed: "(Z = 3)" no longer breaks over two lines.
- Left: a very small jump (6 to 5) is a short arrow with its number across two levels on a phone. The full screen button touches the corner of
  the picture at 1024 (shared frame).

## Files
`generalchemistry/assets/tools/line-spectra-lab.js`, `.css`, `math/line-spectra-lab.js` (`GchMath.lineSpectraLab`),
`generalchemistry/data/tools/line-spectra-lab.json`, `scripts/lib/generalchemistry-tool-checks/line-spectra-lab.mjs`, the test and the sweep.
