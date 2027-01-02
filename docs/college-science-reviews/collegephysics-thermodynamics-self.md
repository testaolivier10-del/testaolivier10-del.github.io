# College Physics Chapter 15, Thermodynamics: author's self report (2026-12-28)

Topics: first-law (17 items), thermodynamic-processes (17), heat-engines (17), refrigerators-heat-pumps (17), entropy-second-law (17): 85 items,
10 figures, 1 written problem (`frq-thermodynamics-stove-engine`, 9 points). Content check and map check pass. Every key is worked out twice when the
script runs and was read against its worked line. Notes numbers were recomputed in plain Python. PV curves, the Carnot limit and the energy flow bands
are drawn from their numbers.

## Sign convention
- ΔU = Q − W. Q is positive when heat enters, W is positive when the system does work. Stated once, in a table in `first-law`, with a note that
  chemistry courses often write ΔU = q + w. Kept in every topic and in the written problem.
- For engines and refrigerators, Q_h, Q_c and W are positive sizes, and each topic says so. The refrigerator notes link this back to the first law signs.
- Our General Chemistry course may use the other form. A reader of both should see the note in `first-law`.

## Sources
- Specific and latent heats as in Chapter 14 (OpenStax College Physics).

## From general knowledge, not looked up
- Typical efficiencies (car 20 to 35%, large diesel 40 to 50%, coal 33 to 42%, combined gas and steam 50 to 62%), COP of kitchen and vaccine coolers.
- Dry air cools by about 1 °C for each 100 m, body fat 9.0 kcal/g, Carnot 1824, diesel compression of 18 to 1.
- Temperatures of arctic sea water (−1.8 °C) and winter air. All three points on the Carnot figure are typical values, not measured plants.

## Open points
- The second law is named in `heat-engines` (engine form), again in `refrigerators-heat-pumps` (heat flow form), and as an entropy law in the last topic.
- The adiabatic relations PV^γ and TV^(γ−1) are given without a derivation. Work at constant temperature uses the natural logarithm, also without one.
- The stone in the lake uses an average temperature for the entropy of the stone, and the text says that this is an estimate.
- Originality: the written problem (standard Stirling cycle, own numbers and tasks) was searched, with no match. An ocean plant set came close to
  published problems and was replaced by an engine on sea ice. The ice maker set is a common form with its own numbers. The rest was not searched one by one.
