# Immunology, antibody-methods: review (2026-12-29)

89 questions and two written problems solved without the key, then compared. Every numeric key was recomputed in plain Python or by hand. **Wrong keys: none.** No web tool was used, so no fact was looked up.

## Changed
- `elisa-assay` s4 (items 13 to 16): 10,000 people, 1% infected and 198 false positives are also the numbers of Microbiology `immunoassays` s3. Now 20,000 people, 0.5% infected, 97% sensitive
  and 99% specific. New keys: 97%, 33%, 96%.
- `agglutination-precipitation` item 7: "by what factor did the titer rise" is asked in Microbiology `immunoassays`. Now: how much of the rise is left if both readings were off by one well (2 times).
- `agglutination-precipitation` item 4: it never said that the baby's cells do not clump with anti-B, so type AB could be defended. Now stated.
- `elisa-assay` s3: 20 ng/mL of cortisol is too much for ordinary saliva. The sample is now urine.
- `monoclonal-polyclonal-antibodies` notes, the clones that share an epitope: the text implied that B can bind on top of B. Now each clone blocks itself, and the steps say so.
- `monoclonal-polyclonal-antibodies` lesson: myeloma cells do not die "at once" in HAT. Reworded.
- `agglutination-precipitation` lesson hook (health): two drops on a card do not settle whether a transfusion is safe. Reworded.
- `western-blot-immunofluorescence` notes: "2.5 times more cells" is now "2.5 times as many".
- Sensitivity and specificity in the ELISA notes, and the glossary entry for titer, matched our Microbiology text. Reworded.
- Figure `flow-cytometry-plots`: a stray dot touched "neutrophils", and "monocytes" ran over the edge. Both moved.

## Figures
All ten looked at. Correct and readable, matching caption and alt text, apart from the one above.

## Generality
Titer as 160 or 1:160 is explained. The direct ELISA and the name FACS are mentioned. The isotype control is subtracted as the question asks.

## Compared with our own courses
`college_overlap.py`, plus the sets of Microbiology `immunoassays`, Cell and Molecular Biology `gels-blots` and `protein-interactions`, Biochemistry `protein-electrophoresis` and Human Physiology
`blood-groups`. Loading control sets exist there too, with other data and questions. AP® Biology, AP® Statistics and Biostatistics (screening tables) were compared by the script only.

## Needs a source
1. Lyme disease: blot or second immunoassay as the second step, page dated November 2026 (author opened it; not opened again).
2. HIV testing order of 2014 (author's source; not opened again). 3. Inhibition titer of 40 and about half the risk of influenza.
4. ELISA 1971, Sweden and the Netherlands; 1975 and 1984 for hybridomas. 5. CD4 count 500 to 1,500 per µL; more than 40 markers.

## Lookalike search still to do
1. frq-fever-at-the-summer-camp. 2. frq-an-antibody-on-trial. 3. monoclonal s2 (0.4 cells per well) and the notes problem with 0.2. 4. elisa s1 and the TNF problem in the notes.
5. agglutination s3 (precipitin curve) and s4. 6. flow s1 (gates) and s4 (sorter or column). 7. western blot s1 (mass from a line).
