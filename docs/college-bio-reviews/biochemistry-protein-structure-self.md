# Biochemistry Chapter 3, protein structure and folding: author's self check (2026-12-27)

- Topics written: 7 of 7, 17 items each (119): secondary-structure, ramachandran, tertiary-structure, quaternary-structure, fibrous-proteins,
  protein-stability, protein-folding.
- Written problems: `frq-protein-stability-core-change` (9 points), `frq-fibrous-proteins-collagen-glycine` (8 points).
- Figures: 13, all drawn in code and looked at. The helix uses real helix coordinates; the unfolding curves come from the equation.
- Every numeric key was recomputed in plain Python without course code. All seven topics pass the content check and the map check.

## Sources read online

- Helix propensities: Pace and Scholtz 1998 (PMC1299714), converted to kJ/mol. Proline is not in that scale, and the page says so.
- Collagen: Shoulders and Raines 2009 (PMC2846778): strand and superhelix handedness, hydrogen bonds, melting ranges of the two peptides.
- Chaperonin: PMC5662250 (7 ATP a round, seconds in the cage, below about 60 kDa, about 10% of cytosolic proteins) and PMC2759771.
- Ribonuclease: Anfinsen 1973 (105 pairings, about 1% activity, trace of thiol reagent). Amyloid: PMC5287077 (4.7 Å, named proteins).

## From memory, worth a reviewer's look

- Compositions of wool, collagen and silk in `fibrous-proteins-s1`; Lind 1747; share of human proteins with long disordered regions (about a third);
  radius rule 0.066 × M^(1/3) nm; stability range 20 to 60 kJ/mol; cystic fibrosis drugs (2019); tafamidis on transthyretin.

## Open points

- The allowed-angle map and the 64, 32 and 28% in `ramachandran-s3` are our own hard-ball calculation, not published numbers. Its contact limits
  were loosened by 0.1 Å and the N-Cα-C angle set to 112° so that the map matches the usual shape. The script was in `/tmp` and is not in the repo.
- The virus shell set (short gene, errors for each residue) uses a classic textbook argument with our own numbers. A search found similar
  capsid questions but not this one. The collagen, stability and folding data sets were not searched one by one.
- "Free energy" is used here before the free-energy topic (11.1), as Chapter 1 already does.
