# Biochemistry Chapter 8, Carbohydrates: accuracy review (2026-12-27)

Read: 5 topics, 86 questions, 11 figures, 2 written problems. All solved before the keys were opened. **Wrong keys: none. One impossible
result and one key that did not follow from its data (both fixed).**

## Stereochemistry
Every structure was read again from the drawn coordinates with a new script (RDKit, not the author's): 7 open chains, 20 rings. The two chairs were checked by hand.
- All give the expected R and S labels and SMILES. The flipped rings (fructose in sucrose, the middle unit of cellulose) were also turned by hand.
- Same as the ChEBI page opened: open-chain D-glucose (42758, SMILES and 2R,3S,4R,5R), α- and β-D-glucopyranose (17925, 15903),
  β-D-galactopyranose (27667), and both halves of sucrose (17992).
- Mannose: Wikipedia opened, epimer at carbon 2. Galactose: Wikipedia opened, epimer at carbon 4. No page with a full mannose structure opened.
- Lactose, maltose and the mystery sugar: units checked as above, bond read from the drawing (β1→4, α1→4, β1→4). Lactose bond: Wikipedia.
- All numeric keys were recomputed in plain Python with no course code.
- Bead counts in `polysaccharides-ends`: 106 and 106, 15 branch points, 16 ends. Right.

## Changes
- `polysaccharides` set 3: 500 ends × 15 a second took 7500 units from a molecule of 6000 in one second. Rate is now 4; question 8 = 2000,
  question 9 = 75 s, mistakes and explanations to match. Question 10 reworded ("Suppose a person's muscle glycogen has very few branches").
- Written problem "A chain of three sugars", part b: the key α1→1α was not forced, since α1→1β also gives a nonreducing sugar cut by the
  same enzyme. The stem now says that NMR finds no β-linked glucose; rubric and sample use it.
- `disaccharides` 1: an explanation put a hydrogen on the anomeric carbon of fructose. Corrected.
- `glycoconjugates` notes: fucose "with a CH3 at carbon 6" now says that carbon 6 is the CH3; hyaluronan is "not bonded to a core protein"
  (it does hold proteoglycans without a covalent bond).
- Figures: the carbon 2 –OH touched the carbon 1 bond in the α chair; a CH2OH sat against the ring oxygen of fructose in sucrose. Moved.

## Facts checked on pages opened
Glucose rotations and 36:64 (Wikipedia, Glucose); sucrose and fructose rotations (Invert sugar: +66.6, −92.4); trehalose, its α,β isomer, insects
and mushrooms (Trehalose); amylopectin branch about every 25 (Amylopectin); 2,000 to 60,000 units in glycogen and one core protein
(Glycogen); six units a turn in amylose (Amylose); N-linked sequence and block of 14 (N-linked glycosylation); A and B sugars and the O version
(ABO); most adults lose lactase (Lactase persistence).

## Originality
Searched: six sugars and one transporter, the mutarotation set, the trisaccharide, two starches in a drink. No match opened. Weighted average
problems on mutarotation are a standard form; ours has invented numbers and a time course. The other sets were not searched.

## Could not be confirmed (from general knowledge)
- Glycogen branch every 8 to 12 units (the page opened gives chain lengths of 8 to 12 and of 11 to 15).
- Amylose 0.80 nm a turn; cellulose 0.52 nm a unit.
- Share of open-chain glucose: we say under 0.1%. Wikipedia gives both 0.02% and 0.25%.
