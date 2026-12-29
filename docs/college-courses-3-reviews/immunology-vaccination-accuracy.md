# Immunology, chapter 15 (vaccination): review (2026-12-29)

69 questions and both written problems solved without the key, then compared; every numeric key recomputed with `ImmCalc` in node and by hand. **Wrong keys: none.**
No web tool was used (reviewer brief, "Tonight"), so no fact was looked up.

## Changed
- `herd-immunity-vaccine-trials` s3: diseases P, Q, R with R₀ 4 / 9 / 16 are the shape and the first value of Microbiology `vaccines` s2 (P, Q, R, P at R₀ 4).
  Now F, G, H at R₀ 6 / 10 / 20 with 95%, 95% and 80%; the stimulus text was rewritten (it shared 11 words with that set). New keys: 83.3%, 94.7%, and H still
  cannot be reached by vaccination alone (threshold 95%, vaccine 80%). Item 13's options and explanations follow.
- `frq-a-town-and-a-trial`: the town repeated the rates of question s2 of the same topic (2% against 30%, 37.5% of cases, 93%). Now 25,000 and 5,000 people with
  600 and 1,100 cases: 2.4% against 22%, 89% effectiveness (below the trial's 92%, which is the point of the part), 35% of cases vaccinated, 83% coverage against
  the 97.2% needed. Rubrics and samples for parts a, b and d rewritten; the news quote "most cases" is now answered as wrong-as-stated, not "true".
- `active-passive-immunization` s1: person W fell from 12 to 7 units in 7 days, a half-life of 9 days, while item 13 and the notes teach about three weeks for IgG.
  Now 9 units at day 7 and 3 at day 30, so the half-life key is 17 days. Item 3's second explanation follows.
- `vaccine-types` notes: three table cells (live attenuated, inactivated whole, conjugate) and one sentence on MHC class II were a light rewording of Microbiology
  `vaccines` and A&P `antibody-immunity`. Reworded, content unchanged.
- Glossary: `inactivated-vaccine` and `conjugate-vaccine` matched Microbiology `vaccines`; `mrna-vaccine` matched its mRNA entry. Reworded.
- `herd-immunity-vaccine-trials` notes: "An infection that passes from person to person needs a new host each time" and the threshold-curve caption were
  Microbiology's sentences; the worked problem's infections P and Q were renamed S and T so they do not read as the set's F, G, H. The lesson hook ("three
  percentage points") was a rewording of Microbiology's closing line; rewritten.
- Figure `herd-immunity-threshold-curve`: the white box holding "threshold = 1 − 1/R₀" was drawn over the flat part of the curve and hid it between R₀ ≈ 9 and 15.
  Box moved below the curve, drop lines shortened to meet it. Its three marked points (50% at 2, 83% at 6, 93% at 15) were two thirds the marked points of
  Microbiology `vaccines-threshold-curve`; now 67% at 3, 88% at 8, 94% at 18. `<desc>` and the figure JSON alt updated together.

## Figures
All eight looked at, against caption and alt text. Correct and readable apart from the box above. The two herd-immunity figures otherwise differ from
Microbiology's (grids of forty people, not branching chains).

## Generality
Efficacy, effectiveness, the 1 − 1/R₀ threshold and coverage = threshold ÷ protection against infection are the common forms, and the notes say where naming of
non-live vaccines differs between books. No item marks a defensible alternative wrong; the only rounding is to one decimal with a tolerance of 0.5 point.

## Compared with our own courses
`college_overlap.py` for the whole chapter, and by hand against Microbiology `vaccines`, `epidemiology-measures` and `immune-memory`, General Biology
`vaccines-immune-disorders`, Human Physiology `antibodies-vaccines`, Ecology `sir-model`, and the written problems `frq-vaccines-ferry-island` and
`frq-immune-system-trout-farm-vaccine`. After the changes above, every remaining shared run of eight words or more is question scaffolding ("by what factor does
the second dose raise...") or a formula. The well-vaccinated-population trap exists in four of our courses; here it is a town of 20,000 with its own rates, which
is as far apart as that classic can be taken.

## Needs a source
1. Monoclonal antibody prophylaxis against a winter lung virus in babies, and maternal vaccination as the other route (no product, country or figure is given).
2. Hyperimmune globulin for hepatitis B, tetanus, rabies and chickenpox, and the hepatitis B birth dose. 3. Aluminum salts in use "for almost a century" (1920s).
4. The 2023 Nobel Prize for nucleoside modification, and N1-methylpseudouridine as the usual modified base. 5. Adenovirus vectors used against Ebola and COVID-19.
6. Pure polysaccharide vaccines working poorly under about two years.

## Lookalike search still to do
1. `herd-immunity-vaccine-trials` s1 (9,500 per arm, 38 against 380, 90% and 96%): round trial numbers close to published COVID-19 trials.
2. `frq-one-antigen-four-vaccines` (four vaccines, one antigen, with killer T cells and storage). 3. `mrna-vaccines-adjuvants` s3 (four adjuvants, one protein).
4. `vaccine-types` s2 (pure sugar against conjugate, adults and 12 month olds). 5. `active-passive-immunization` s2 (three arms, one winter season).
