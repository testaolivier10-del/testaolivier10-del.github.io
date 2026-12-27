# Biochemistry, nitrogen metabolism: independent accuracy review (2026-12-27)

All 89 items were solved without keys, then compared. 28 numeric or setup keys and the numeric part of the written problem were
recomputed in plain Python with no course code. **Wrong keys: none.** No typed-mistake value falls inside a key's tolerance.

## Changes
- **urea-cycle notes, real error:** the atom table said that the O of urea comes from bicarbonate. Citrulline's O attacks ATP and leaves with
  AMP, and arginase puts on a new O from water. The table now has separate rows for C and O. No question depended on it.
- transamination notes: the glutamate dehydrogenase equation was missing H<sup>+</sup>. Protein turnover "roughly 300 g" is now "300 g or more"
  (the source gives 300 to 600).
- amino-acid-synthesis 15: 27 mg of lysine per g of bread protein was higher than the source (whole wheat 24, white flour 20). Now 24 for
  whole wheat, so the key changed from 80 to 90 g.
- nucleotide-metabolism glossary: ribonucleotide reductase does not make "all four building blocks for DNA"; it makes dUDP, not dTTP.
  The entry now names its four substrates.
- nucleotide-metabolism hook: the 1948 date is when the leukemia results were reported; the treatment began in 1947.
- Figure `amino-acid-synthesis-nitrogenase`: the subscript of P<sub>i</sub> moved next to its letter. All 9 figures were looked at.

## Checked in sources opened in this review
- Citrulline O and ATP: M-CSA entry 316. Arginase hydroxide: Wikipedia, Arginase. Urea atoms and ATP: NYU ureaCycle page.
- Urea cycle disorders, citrulline and orotic acid: Merck Manual table. Phenylketonuria levels, targets, BH4: Merck Manual.
- Valine to propionyl-CoA, 3 NADH and 1 FADH2: MIT 5.07 problem set 9 solutions. Protein turnover: NYU aminoAcids introduction.
- Lysine need 30 mg/kg, wheat 20 to 24 and legumes 65 mg/g: UNU 8F173E05. Urate limit 6.8 mg/dL, low excretion in about 90%: ar1909.
- Uricase lost in humans and apes: PMC7075706. High methionine and B6 response in homocystinuria: Wikipedia. Leukemia 1947 to 1948: dana-farber.org.

## Could not be confirmed (from general knowledge)
- The total of 6 ATP equivalents for IMP: Berg 25.3 names the activated steps and says that mammals need no ATP for the carboxylation, but gives no total.
- dATP turning off ribonucleotide reductase; 16 ATP per N2; the inheritance of each urea cycle disorder (the Merck table does not state it).

## Originality
- Compared with two urea cycle cases (UW-Eau Claire), MIT 5.07 set 9 and Stanford's nitrogen questions: no match in data or structure.
  The drug rescue, nitrogen-15, shared first step, homocysteine and gout sets: searched by result titles only, nothing close seen.
