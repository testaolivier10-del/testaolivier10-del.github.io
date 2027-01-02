# Microbiology course: spec

Status, brief and next steps: `docs/college-bio-courses.md`. Formats: `docs/genetics-architecture.md` (names `gen-*`, `Gen*` become
`mbi-*`, `Mbi*`). Outline: `docs/microbiology-dependency-map.json`. This file says only what differs from Genetics.

- Skills: 1 Explain a concept; 2 Connect structure to function; 3 Identify a microbe from evidence; 4 Calculate; 5 Interpret data; 6 Predict the effect of a change.
- Free lessons: Chapters 1 and 2. Every notes page is free.
- Calculator: `MbiCalc` in `microbiology/assets/mbi-calc.js` (its header lists every recipe), tested by hand-worked values in
  `scripts/test/college-calc.test.mjs`. A pH, ratio or log answer needs `"prob": false`.
- Typed setups read `log( )` and lab units (mM, mmol, mL, kJ, mmHg).
- Preview: `scripts/preview-microbiology.sh microbial-world 8123`.
