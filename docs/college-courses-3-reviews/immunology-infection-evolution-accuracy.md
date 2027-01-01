# Immunology, infection-evolution (chapter 14): review (2026-12-29)

150 items in 8 topics and the two written problems solved cold, then compared with the keys; every numeric key and every worked problem in the notes recomputed in plain
Python. **Wrong keys: none.** No web tool was used, so nothing was looked up tonight.

## Changed
- `intracellular-bacteria-immunity` notes: WHO "about 12 times more likely to fall ill with tuberculosis" with HIV is now "many times more likely". The figure I remember from
WHO is higher and I could not check it; it is in the needs-author file. - `immune-evasion` item 18: the why for "binding antibody by the ends of its arms" said those ends mark
a microbe for phagocytes. The Fc region does. The line now contrasts ordinary binding with holding the Fc region the wrong way round. - `origin-adaptive-immunity` item 6 asked
"by what factor does the number fall" and keyed the fraction left, 4/169, so a student who answered 42 was marked wrong. It now asks for the fraction that is left; the key is
unchanged. Item 8 was a stem with no question: "What would you expect?" added. - `fungal-immunity` item 9 asked which fungus is "dimorphic in the usual sense". Books that call
a yeast-and-threads fungus dimorphic make option 2 defensible, so the stem now names the rule (mold at 25 °C, yeast at 37 °C) and the why says so. - Four distractors carried
absolute words ("completely", "at all", "no harm at all") and broke the test-wise limit of the bank check in three topics. Reworded without changing what they say; bank,
content and map checks are clean.

## Figures
All sixteen rendered and looked at; five fixed, the rest correct and readable against caption and alt text. `intracellular-bacteria-two-homes`: the cell outline ran through
"and blocks lysosomes", so both labels moved below the cell and "macrophage" inside it (canvas 356 → 392, with its `h` in the figure JSON). `intracellular-bacteria-latency`:
"held in a granuloma:" overflowed its box, now wider with the arrows moved. `fungal-immunity-dimorphic`: the "37 °C" label touched both panels. `invertebrate-plant-immunity-
plant`: an arrow ran through "blocks layer 1", a box overflowed, a label sat on an arrowhead. `invertebrate-plant-immunity-fly`: "hemocytes in the hemolymph" sat on the third
hemocyte.

## Compared with our own courses
`python3 scripts/college_overlap.py immunology infection-evolution`: 360 shared runs, every one a stock question phrase ("by what factor does the"). No shared sentence, data
set or figure. I also read the matching topics of Microbiology (`virulence-factors`, `respiratory-infections`, `growth-requirements`) and General Biology (`barriers-innate-
immunity`, `immune-system`): same facts, other settings and numbers. Closest pair is "what is a facultative intracellular bacterium" against Microbiology `growth-
requirements`, which defines a facultative anaerobe. Different idea, kept.

## Generality
Named in a line with no key leaning on them: the two tuberculosis tests, the superantigen share of T cells as a textbook range, "up to four" copies after the genome
duplications, the lamprey system as a separate solution. The two vaccine items work a drop in rate out of counts, which any class can follow.

## Needs a source (health first)
1. WHO tuberculosis figures in 14.2 (a quarter of the world infected, 5 to 10% lifetime risk, 10.6 million ill, 1.13 million deaths) and the HIV multiplier I removed. 2. WHO
malaria figures in 14.5 (287 million cases, 634,000 deaths) and the two vaccine dates. 3. About 3.8 million deaths a year with fungal disease (Lancet ID 2024). 4. Soil-
transmitted helminths, about 1.5 billion people. 5. Trypanosomes: more than 1,000 coat genes, about 15 expression sites. 6. CDC's four pandemics in 100 years and the 2009 gene
sources. 7. Cohen and McGregor 1961 and the Mackaness transfer experiments.

## Lookalike search still to do
1. `extracellular-bacteria-immunity` s1 (opsonization in four fluids) and s4 (superantigen against an ordinary protein). 2. `intracellular-bacteria-immunity` s1 (serum against
transferred T cells) and s4 (two tuberculosis tests in 1,000 people). 3. `parasite-immunity` s1 (the Gambia IgG transfer) and s3 (worm clearing without IL-4 and IL-13). 4.
`immune-evasion` s1 (ferret antiserum against drifted strains) and s4 (one viral gene removed at a time). 5. `invertebrate-plant-immunity` s1 (Toll and Imd survival) and s3
(the gene-for-gene table). 6. `origin-adaptive-immunity` s3 (RAG cutting and insertion). 7. Both written problems.

## Not checked
No fact was verified against a source tonight, so every item above stands on my own knowledge alone. Tools, the published build and the whole-course content run were not
touched.
