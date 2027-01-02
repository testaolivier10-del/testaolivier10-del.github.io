# Immunology, antibodies-complement: review (2026-12-29)

140 questions and two written problems solved without the key, then compared. Every numeric key was recomputed in plain Python. **Wrong keys: none.** No web tool was used, so no fact was looked up.

## Changed
- `complement-functions` s1 (items 3 and 4): cells above a filter with the attractant on both sides is the set of Cell and Molecular Biology `cell-migration` s4. The last row is now
  "C5a receptor blocked", and item 4 asks what that row adds.
- `complement-control` item 16: the same question and answer (0.875) as the Huntington item in Genetics `binomial-probability`. New question: how much of the expected half of C1 inhibitor is
  missing (75%), which also explains why one good gene copy is not enough.
- `antibody-isotypes` item 8: IgG of the mother left after 12 weeks is asked in Human Physiology and Microbiology. Now: how much of the IgG on day 42 did the baby make itself (1.1 mg/mL).
- `antibody-structure` s2: all 100 light chains are now kappa. With kappa and lambda mixed, the constant region could not show 1.0 amino acid per position.
- `antibody-structure` notes: the sentence on the four chains matched our Microbiology notes. Reworded.
- `antibody-isotypes` lesson hook: "most" of the antibody made each day never enters the blood. By the usual estimates it is well under half, so "a large share".
- `antibody-effector-functions` (health): "within an hour the patient may be out of danger" after antivenom, and "a drop" of antibody saves a life, were too strong. Reworded.
- `antigens-epitopes` item 1: "killed vaccines", a term that the vaccine chapter now owns, is gone from an explanation.
- Figure `antibody-structure-cuts`: the papain line crossed the light chains. It now lies between the arms and the hinge bonds.

## Figures
All 16 looked at. Correct and readable, matching caption and alt text, apart from the one above.

## Generality
Both names of the C2 piece (C2a, C2b) are explained, and no question depends on one. K<sub>a</sub> and K<sub>d</sub> are both named. IgM half-life is a range.

## Compared with our own courses
`college_overlap.py`, plus the sets of Microbiology `antibodies` and `complement-interferon`, Human Physiology `antibodies-vaccines`, Biochemistry `binding-equilibria`. Papain and pepsin pieces
(`antibody-structure` s3) are in Microbiology too, with other questions, so they were kept. General Biology, AP® Biology and A&P were compared by the script only.

## Needs a source
1. Hereditary angioedema: C1 inhibitor well below half in patients (0.03 of 0.24 g/L is invented), 1 in 50,000.
2. 2,000 times the risk of meningococcal disease on complement inhibitors (author read the CDC page; not opened again).
3. Blood levels and half-lives of the five classes; IgA made in larger amounts than the others together.
4. C3d in mice, 1996: 10,000 times less antigen. 15 to 22 amino acids in a protein epitope.
5. C2 as the most common complete gap of the classical route in people with European roots.

## Lookalike search still to do
1. frq-five-sera-one-bacterium. 2. frq-one-antibody-three-forms. 3. complement-control s1 (CH50 and AH50, four patients). 4. affinity-avidity s1 (two chambers). 5. antibody-effector-functions s1.
6. complement-pathways s1. 7. antigens-epitopes s1 (hapten and carrier).
