# College Physics, Electric Circuits: self report (2026-12-27)

Topics (8 of 8): current-drift, resistance-ohms-law, electric-power, series-parallel, kirchhoffs-rules, emf-internal-resistance, rc-circuits,
nerve-electricity-safety.
135 questions: 127 apply or analyze, 96 problems, 64 in sets. 8 select all, 1 with one right option. Right option longest in 11 of 53.
Notes 712 to 866 words. 17 figures; charging, decay, lamp and power curves are computed, and the nerve pulse is a Hodgkin and Huxley simulation.
Written problems: `frq-trail-camera-battery` (10), `frq-alarm-delay-timer` (9).

Method: every calculated key is a CphCalc recipe, compared by script with a value worked out by hand or in the explanation. All topics pass
`check-collegephysics-content.mjs` and the map check. Every figure was looked at as a picture. Not done here: page builds, browser checks, an
independent accuracy review.

## Sources
- Resistivities, and α for copper: OpenStax, College Physics 2e, section 20.3 (Tables 20.1 and 20.2).
- Effects of current and skin resistance: NIOSH, Electrical Safety student manual, at elcosh.org (document 1624, section 2). The set merges its
  separate ranges for women (6 to 25 mA) and men (9 to 30 mA) into 6 to 30 mA.
- GFCI opens at about 5 mA, in as little as 1/40 s: OSHA construction eTool.
- Speeds of nerve fibers, 0.5 to 10 m/s and up to 150 m/s: Purves, Neuroscience, NBK10921.
- From general knowledge, not looked up: α for platinum, free electrons in copper (8.5 × 10^28 per m³), typical internal resistances.

## Originality
- One web search: a heating pad with two resistors is a known problem, so that set became a bird bath with other questions. Batteries, bird on
  a wire, dropped wrench and lemon cell are common settings; numbers are ours. The other sets were not searched one by one.

## Open points
- Engine: `CphGrade.normUnit('A')` gives an empty unit, because "a" is read as "per" in any case. A key with the unit "A" is refused by the
  check. All ampere keys here use the unit "amps" with "A" accepted, which works. "A/m²" would lose its A. A fix in `cph-grade.js` would help
  the magnetism and induction chapters.
- `kilowatt hour` is taught in electric-power. If Part 1's power-efficiency topic wants the term, it should own it.
- Wall outlets are treated as a steady 120 V until the alternating current topic; the notes say so.
- First aid lines (cut the power, call for help, CPR) are general advice. A person may want to read them.
