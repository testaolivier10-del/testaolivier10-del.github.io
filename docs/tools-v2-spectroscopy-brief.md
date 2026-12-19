# Tools v2: Organic Chemistry Spectroscopy Lab (brief and build notes)

Status file for the v2 rebuild of `ochem/tools/spectroscopy.html` (Premium; rollout row 43, group S). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process). Plan:
`docs/tools-v2-plans/ochem-spectroscopy.md`. Branch `claude/tools-v2-ochem-lean1` (with the Acid/Base Comparator), cut
from `claude/tools-v2-all`. NOT merged: one independent review with an ochem accuracy check runs first.

## The one idea
**Each feature of a spectrum comes from one part of the molecule.** Two tabs: IR (each kind of bond absorbs at its own
wavenumber) and ¹H NMR (each set of equivalent H gives one signal, split by its neighbors into n + 1 lines). The plan
scopes IR and ¹H NMR; ¹³C NMR and mass spectrometry are not in this tool (a later separate tool if wanted).

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, IR (opens here) | Purpose line, "Show me how", tabs (1 IR, 2 ¹H NMR); the picture: the compound picker (quiet, top left), the molecule as a ball and stick model, its IR spectrum across the width, a teal scan line and the scan knob under the wavenumber numbers; the cause line | Knob (drag, or arrows from band to band, Page keys 100 cm⁻¹, Home, End): in a band, that bond stretches on the molecule and the band fills orange; between bands nothing moves. Tap the spectrum: the knob jumps to the band nearest the finger. Picker: another compound (6 under "Start here", 12 under "More compounds"); "Draw your own…" opens "?" at the builder. "Test yourself", "?" | the back arrow leaves the tool |
| Explore, ¹H NMR | the same frame; the molecule above the ¹H spectrum, each signal with its H as dots above it | Tap a signal or an atom (or arrows on the spectrum, Esc clears): its H glow teal, the H that split it amber, a splitting tree grows from one line to n + 1. The picker as above | as above |
| Test yourself: Identify it | Formula, degrees of unsaturation and signal count, both spectra and the peak lists on the stage; side panel: Choose from four or Draw it, New unknown | An answer: the finished card (Next unknown, Try this one again, Full explanation: peak by peak, Quiz, Read the lesson) | "Explore", the dropdown |
| Test yourself: Name the band (new) | An IR spectrum with one band marked and its wavenumber; four bond kinds | A choice: the compound named, the finished card (Next spectrum, Try this one again, Full explanation, quiz, lesson) | as above |
| Test yourself: Read the signal (new) | A molecule with a set of H highlighted (split question) or the whole molecule (how many signals); after the answer its ¹H spectrum appears | A choice: the finished card (Next molecule, ...) | as above |
| Test yourself: Degrees of unsaturation (new) | A molecular formula, large; four numbers | A choice: the working (2C + 2 + N − H − X) / 2 and what the number means, the finished card (Next formula, ...) | as above |
| Test yourself: Quiz: 6 questions | the page's quiz, unchanged | Start, Next question, results | "Back to <part>", "Explore" |
| "?" | The band or signal last tapped with its full note (the old caption), the old Reference charts (IR bands, NMR zones, tap to read), Degrees of unsaturation from a formula (the old calculator), Draw your own (the old builder; a drawn structure becomes the Explore molecule, "(predicted)"), how far to trust the picture, "Show me how" | Close or Esc | |

Deep links kept: `?c=<id>` opens Explore on that compound, `?mode=puzzle` Identify it, `?mode=ref` the "?" sheet,
`?build=` the builder; new: `?mode=band`, `signal`, `dou`. Every element id the old script built is kept; the old mode
switch (`#spMode`) is hidden.

## Explore (counted)
Outside the picture: purpose line (9 or 10 words), "Show me how", 2 tabs, the cause line (3 pills). On the picture: the
picker, the molecule, the spectrum, the knob (IR), 1 to 3 word labels (the name, the band's bond or the splitting,
"more light through", "wavenumber (cm⁻¹)" or "chemical shift (ppm)", axis numbers). One cue on a first visit per tab
("Slide to scan", "Tap a signal"). No side panel.
- Cause lines: IR "C=O stretches → absorbs at 1715 cm⁻¹ → sharp, strong"; NMR "2 neighbor H → 2 + 1 = 3 lines →
  triplet at 1.22 ppm", "OH H swaps fast → no splitting → singlet at 2.60 ppm", "2 H across C≡C → ... (hexyne)",
  "unequal neighbors → lines overlap → multiplet". Between bands: "Slide the scan → stop on a dip → see which bond absorbs".
- Vibration: the two atoms of the lit bond move apart and together; an X–H stretch draws the H out on its bond and
  moves it. Rate rises with the wavenumber (relative only, said in "?"). Reduced motion: no motion, the bond lit.
- Neighbors (amber) are the H on atoms next to one atom of the signal, not in the same signal and not O–H or N–H;
  where that count is not the signal's n (1-hexyne's ≡C–H, a 4 bond coupling across the triple bond) the atoms one
  further are used.

## Practice depth (counted by `scripts/test/ochem-spectroscopy-v2.test.mjs` and the sweep)
| Part | Pool |
| --- | --- |
| Name the band | 122 bands: 51 in the 18 compounds plus those of 26 predicted chain molecules (alcohols, aldehydes, ketones, acids, esters, amines, a nitrile, an alkyne, an alkene, ethers, halides, nitromethane) |
| Read the signal | 123 items: 38 split signals and 18 signal counts in the 18 compounds, plus the signals and counts of 21 predicted molecules (alkenes, terminal alkynes, formates and N-methyl amides left out: their real patterns are not plain n + 1) |
| Degrees of unsaturation | 1,224 formulas (C2 to C10, up to 2 N, 2 O, one Cl or Br, 0 to 5 degrees, never fewer H than C − 2) |
| Identify it | the 18 compounds, four candidates each (unchanged) |
| Quiz | unchanged (IR band names and degrees of unsaturation) |

## Checks
Sweep `scripts/tools-v2/spectroscopy-sweep.mjs` at all ten widths, light and dark: 151 states and about 1,680 checks
per width and theme (every compound in both tabs, every band and signal, cues, a mid tree frame, each Test yourself
part before and after an answer), 0 failures on the final run. It also counts the pools with the predicted molecules:
Name the band 122 bands, Read the signal 123 items, Degrees of unsaturation 1,224 formulas. Content tests
`scripts/test/ochem-spectroscopy-v2.test.mjs`.

## Review 1 (2026-12-17, BLOCK) and the fixes
Deep links `?mode=puzzle`, `band`, `signal`, `dou` now open their parts (nothing is written to the address until the
link is read; the sweep checks every link). Read the signal no longer asks "how many signals" for toluene,
benzaldehyde, phenol, 1-hexyne and styrene (their listed signals lump H that symmetry keeps apart) and no longer asks
1-hexyne's ≡C–H splitting (a 4 bond coupling); nitromethane is IR only (its predicted 3.1 ppm is not the real 4.3).
Should fixes: wrong finished cards have no green check, the NMR axis title shows on a desktop, Degrees of unsaturation
links the Rings and unsaturation lesson, "two rings" added, predicted acids put their C–O near 1260, the hexyne and vinyl
notes say anisotropy rather than ring current.

## Sources
OpenStax *Organic Chemistry* 12.8 (IR of organic groups) and 13.4 to 13.8 (¹H shifts, integration, n + 1 splitting);
LibreTexts Organic Chemistry IR and ¹H NMR tables; the course's own accuracy notes in `docs/ochem-needs-author.md`
(spectroscopy-conventions, tools-audit-2026-10-ir-fingerprint). Band positions in the drills are the course's records
(spectroscopy.js) or spectra-predict.js's functional group lookup.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore is IR and ¹H NMR, one per tab; the old Read a spectrum showed both; the IR and NMR notes for each band and
   signal moved to "?" (the band or signal last tapped) and to Identify it's Full explanation.
2. Reference mode moved into "?" (its charts unchanged), with the formula calculator and Draw your own; the picker's
   "Draw your own…" opens it there.
3. Three new drills (Name the band, Read the signal, Degrees of unsaturation) give the drilled skills generated pools.
4. The Explore NMR axis is 0 to 12.5 ppm for every compound (where the regions are matters more than zoom).
5. A tall molecule is laid on its side across a wide picture.

## Open points
In `docs/ochem-needs-author.md` under "spec-v2-predicted-drills".
