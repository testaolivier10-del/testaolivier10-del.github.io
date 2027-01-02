# Biochemistry, Carbohydrates: author's own check (2026-12-27)

| Topic | Questions | Problems | In sets | Figures |
|---|---|---|---|---|
| monosaccharides | 17 | 12 | 11 | 2 |
| sugar-rings | 18 | 12 | 11 | 3 |
| disaccharides | 17 | 14 | 12 | 2 |
| polysaccharides | 17 | 11 | 10 | 2 |
| glycoconjugates | 17 | 12 | 10 | 2 |

Written problems: `frq-disaccharides-three-sugar-chain` (8), `frq-polysaccharides-two-starches` (8).

## Stereochemistry
- Every Fischer, Haworth and chair drawing is made from one data set that RDKit also reads as coordinates; the script stops if it is wrong.
- Rings and disaccharides (glucose α and β, galactose β, mannose α, fructofuranose β, maltose, lactose, sucrose, the mystery Man β1→4 Glc, and
  α and β chains of three glucoses) match the structures of the published PyPI package GlyLES 1.2.2.
- Open chains match the R and S labels of the IUPAC names, typed from memory. Search results confirmed those of D-glucose and D-galactose
  only (names in page addresses); the others were not looked up.
- PubChem was NOT used: this session's network settings block it. A second reader may want to compare against it.

## Numbers
- All keys recomputed in plain Python with no course code.
- Glucose rotations (+112.2, +18.7, +52.7; 36 to 64): Wikipedia, Mutarotation. Sucrose +66.5: Wikipedia, Sucrose.
- From general knowledge, not looked up: fructose −92°, branch spacing (24 to 30 and 8 to 12), 6 units and 0.8 nm a turn for amylose,
  0.52 nm a unit for cellulose, the N-linked sequence and 14-sugar block, ABO sugars, trends in lactase.

## Open points
- Open-chain glucose: "under 0.1%" in the text; one question says "if 0.02%". Sources give 0.002 to 0.02%.
- Glycogen branch spacing: textbooks give 8 to 12 or 8 to 14.
- The copper test is treated as exactly 2 Cu per sugar "under the conditions of this test". Real tests are not that clean.
- The capping set (polysaccharides) uses methylation analysis. A Lehninger end-of-chapter problem uses the same method for one
  polymer. Ours compares three polymers by percent and asks other things. The only originality search made for this chapter was for this set.
