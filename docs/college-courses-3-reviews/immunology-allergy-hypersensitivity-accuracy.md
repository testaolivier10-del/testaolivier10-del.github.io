# Immunology, chapter 16 (allergy and hypersensitivity): review (2026-12-29)

109 questions and both written problems solved without the key, then compared; every numeric key recomputed with `ImmCalc` in node and by hand. No web tool was used
(reviewer brief, "Tonight"), so no fact was looked up.

## Wrong keys (3, all the same fault: `fold(a, b)` is a ÷ b and the arguments were swapped)
- `hygiene-hypothesis` item 2: `fold(7, 33)` gave 0.21 where the explanation and the question ("by what factor is sensitization more common in the Hutterite children")
  need 33/7 = 4.7. The stated wrong answer was even listed as the mistake to catch. Now `fold(33, 7)`, and the mistake entry is the inverse.
- `type-iii-hypersensitivity` item 7: `fold(11, 26)` gave 0.42 against an explanation of 26/11 = 2.4. Now `fold(26, 11)`.
- `type-iv-hypersensitivity` item 10: `fold(0.3, 3.1)` gave 0.097 against an explanation of 3.1/0.3 = 10.3. Now `fold(3.1, 0.3)`.
Every other numeric key in the chapter was recomputed and is right, including the cumulative challenge dose (143 mg), the titer (64), the histamine release (854 ng),
the IgE halvings (6 days) and all percentage falls.

## Changed besides those
- `type-iv-hypersensitivity` s1 person A was a "nurse, no known risk" read against the 15 mm cutoff, and the notes' worked problem used a healthcare worker the same way.
  In the widely taught scheme, staff of hospitals and other congregate settings sit in the 10 mm group, so a student following it would mark 12 mm positive. Person A is
  now an office worker, and the notes name the congregate-setting group explicitly in that step.
- `hygiene-hypothesis` s3: study A (11% against 26%) repeated the notes' worked problem exactly, and study C (24% against 16%) repeated the second worked problem. Now
  8% against 22% and 26% against 20%; item 10's key is 30% higher instead of 50%.
- `frq-a-barn-and-a-cohort` used the same invented cohort as the notes' worked problem (420 and 610 children, 11% and 26%). Now 400 and 500 children, 13% and 29%, ratio
  2.2; rubric, sample and the numeric check follow.
- `frq-four-reactions-one-clinic` part c asked for the same complement arithmetic as `type-iii-hypersensitivity` item 3 with the numbers swapped (C3 48% there, 52% here).
  Patient 1's C3 is now 40% of normal, so the fall is 60%.
- `allergic-diseases` item 17 described a trial but read like a cohort, while the explanation of the key leans on random assignment. The stem now says the infants were
  assigned to eat peanut or to avoid it.
- `allergic-diseases` item 10: the explanation of the right option argued only against the antihistamine; it now gives epinephrine's own two actions first.
- `type-iv-hypersensitivity` item 2: the explanation of the right option jumped to the blood test without saying why 16 mm is not BCG. Added.
- `type-ii-hypersensitivity` item 12 asked two things and graded one number ("by what factor ... and is that the fourfold rise"); the yes/no half moved into the
  explanation. Item 16 and `type-iii` item 17 said "which single finding best shows ... select all that apply"; both now ask in the plural.
- `allergic-diseases` lesson: the chain step "Epinephrine is injected into the thigh muscle" is A&P `immune-disorders`' wording. Reworded.

## Figures
All ten looked at (text positions, anchors and the drawn geometry against caption and alt). Correct and readable, no label collisions and no overflow beyond what the
rest of the course shows; the time-course curve peaks where the alt text says (about 15 minutes and again at 6 to 8 hours), and the two axis titles are rotated as
intended. I could not render them, so this is a reading of the SVG and not a look at a picture.

## Generality
The tuberculin cutoffs say that classes differ and that some teach 10 mm alone (and the one place that conflicted with the common scheme is fixed above). Receptor
antibodies are kept in type II with a line saying some books make them type V. Gell and Coombs is called a way to think, not a filing system. Titers are written both as
64 and as 1:64. No item marks a defensible alternative wrong.

## Compared with our own courses
`college_overlap.py` for the whole chapter, and by hand against Microbiology `hypersensitivity-autoimmunity` and `immunoassays`, A&P `immune-disorders`, General Biology
`vaccines-immune-disorders`, Human Physiology `immune-disorders` and `blood-groups`, and Biostatistics `risk-ratio-difference` and `intervals-risk-odds`. Settings stay
apart from Microbiology's (hamster keeper, hay barn, food challenge ladder, restaurant cashew, hair dye patch test, guinea pig transfer, against poison ivy, a nickel
buckle, a cashew cookie and a prick panel). After the lesson fix, every remaining shared run of nine words or more is question scaffolding.

## Needs a source
1. Stein et al. 2016 (asthma 5% against 21%, sensitization 7% against 33%, endotoxin 6.8 times, MyD88 and TRIF): these match what I know, nothing was opened.
2. Food allergy "near 8% of children" in United States surveys. 3. Anti-IgE approved in the United States for food allergy in 2024.
4. A peanut kernel holding about 250 mg of protein (the high end of what I would expect; the notes and item 7 use it consistently).
5. Tuberculin cutoffs 5, 10 and 15 mm by risk group, read at 48 to 72 hours. 6. Strachan 1989 cohort size (more than 17,000 children born in one week of 1958).
7. FcεRI dissociation constant near 0.1 nM; free IgE half-life about 2 days; anti-D at about 28 weeks and within about three days of birth.

## Lookalike search still to do
1. `type-i-hypersensitivity` s2 (histamine release against six allergen concentrations, with high-dose inhibition) and s3 (one skin test read five times).
2. `type-iii-hypersensitivity` s3 (complex size against the antigen-to-antibody ratio, with kidney deposits) and s1 (the day-by-day course of serum sickness).
3. `type-iv-hypersensitivity` s3 (serum against T cell transfer in guinea pigs) and the patch test read at 48 and 96 hours.
4. `type-ii-hypersensitivity` s2 (warm against cold autoimmune hemolysis) and s3 (four RhD negative pregnancies).
5. `allergic-diseases` s1 (a day of FEV1 with two dips) and s2 (a four-child food challenge).
