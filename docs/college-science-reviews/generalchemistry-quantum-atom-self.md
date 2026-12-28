# General Chemistry, Quantum atom: author self report

Written 2026-12-27/28. Every topic passes `check-generalchemistry-content.mjs --topic`.

| Topic | Questions | In sets | Notes words | Figures |
|---|---|---|---|---|
| light-energy | 17 | 10 | 756 | 2 |
| photoelectric-effect | 17 | 12 | 753 | 2 |
| bohr-line-spectra | 17 | 11 | 776 | 3 |
| matter-waves-uncertainty | 17 | 11 | 766 | 2 |
| quantum-numbers-orbitals | 17 | 12 | 829 | 2 |
| electron-configurations | 17 | 12 | 849 | 3 |

Written problem: `frq-quantum-atom-hydrogen-lamp`.

## Sources and checks
- Work functions (K 2.29, Ca 2.87, Ag 4.26, Au 5.10, Na 2.36 eV): handbook values from memory; tables differ by a few tenths of an eV and the set says so.
- Spectral lines, C60 diffraction (Vienna, 1999), Millikan 1916, electron diffraction 1927: from memory, well known.
- The 1s, 2s and 3s curves are computed from the exact hydrogen functions.
- Keys are recipes; the worked steps in the explanations were done by hand with rounded constants. No second, independent solve of every item was made: the accuracy reviewer should do one.
- Originality: settings were chosen fresh, but no web searches were made for this chapter.

## Open points
- 4s below 3d is taught as the order for filling neutral atoms, with 3d lower once it is occupied. "Half full is extra stable" is called a memory aid.
- Uncertainty uses h/4π. Some first year books use h/2π or h.
- **Grader limit:** `setup` items compare with an absolute tolerance of 1e-6, so any key smaller than about 1e-4 marks wrong setups right. Setups here use units that keep values large. Other authors, physics above all, should check theirs.
