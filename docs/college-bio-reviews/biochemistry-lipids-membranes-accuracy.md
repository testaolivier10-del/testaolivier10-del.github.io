# Biochemistry Chapter 9, Lipids and membranes: accuracy review (2026-12-27)

Read: 6 topics, 102 questions, 14 figures, 2 written problems. All solved before the keys were opened. **Wrong keys: none.**
All numbers were recomputed in plain Python with no course code, signs included; all agree.

## Structures
Read again from the drawn coordinates with a new script (RDKit, not the author's), then compared with the ChEBI page opened:
- Phosphatidylcholine 16:0/18:1 (both figures): same SMILES as CHEBI:73001, C42H82NO8P, 2R, Z.
- Sphingomyelin 16:0: same SMILES as CHEBI:78646, C39H79N2O6P, 2S,3R,4E.
- Cholesterol: same structure as CHEBI:16113, all eight centers.
- Stearic, elaidic and oleic acid: 18 carbons, right cis or trans, C=C at 9. Triacylglycerol: 16:0, 18:0, cis 18:1.
- The wedge at carbon 2 of glycerol and of sphingosine lay between two plain bonds less than 180° apart. IUPAC calls that "not
  acceptable" (ST-1.2.3), since a reader can take it for the mirror image. An H on a hashed bond is now drawn at each, in both figures.

## Changes
- `transport-energetics` 17: "make it easier to take in Na+" left "more channels" defensible. It now asks which changes make the free
  energy change for entry more negative. Key unchanged.
- `fatty-acids` notes: 159 ÷ 24 is 6.6, not the 6.7 shown. The step now keeps 23.7 g.
- `fatty-acids` notes and lesson hook: butter and olive oil moved from the refrigerator to a cool kitchen. Olive oil can thicken in the cold
  (UC Davis: 3 of 7 oils partly congealed at 4.7 °C), and question 3 calls oleic acid solid at 4 °C.
- `membrane-structure` hook: "No enzyme has to act" for a pricked cell to close is too strong. Now only small holes, and "most of the work".
- Written problem "Collecting iodide" b: the steps shown give about 920, and the sample said 940. It gives 920, and 950 without early rounding.
- Figure `transport-energetics-cell`: the outside Na+ label nearly touched the membrane. Moved.

## Facts checked on pages opened
Melting points (OpenStax 27.1; LibreTexts, Fatty Acids: linoleic −5; Wikipedia, Elaidic acid 45); transition temperatures 24, 41, 55, −17 (Avanti);
window 19 and cutoff 1.6 (Davidson College); hydropathy values (Wikipedia, Amino acid); cuts of the phospholipases; Tay-Sachs,
Gaucher and Niemann-Pick lipids (Sphingolipidoses); 2 Na+ per iodide and perchlorate; 2:1 and 1:1 for SGLT1 and SGLT2 with their places;
steps of the Na+/K+ pump and about 30% of ATP; how the K+ filter works; two essential fatty acids; fat 37 and carbohydrate 17 kJ/g (we use 38).

## Originality
Searched: hibernating animal with bleaching, iodide symporter, symporter at two voltages, membrane washes. No match opened. Not searched: the rest.

## Could not be confirmed (from general knowledge)
- Channel and transporter speeds, 10,000 to 1 for K+ over Na+, 2 g or more of water for each gram of glycogen.
- "About a quarter of genes" and "more than half of medicines" for membrane proteins.
- ATP worth −50 to −52 kJ/mol in cells here (the bioenergetics chapter sets this value).
