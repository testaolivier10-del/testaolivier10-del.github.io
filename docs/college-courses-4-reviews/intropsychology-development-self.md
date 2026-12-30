# Introductory Psychology, chapter 9 (development): author's self report (2026-12-30)

9 topics, 154 questions (17 each, 18 in `late-adulthood`), 18 figures, 2 written problems (10 points each), notes of 866 to 951 words.
Content and map checks pass for every topic; `node scripts/check-intropsychology-map.mjs` reports nothing used before it is taught.
Every computed key was recomputed with `IpsCalc` and compared line by line with the arithmetic in its explanation (`/tmp/intropsychology/ch9/k.mjs`).
All 18 figures drawn in code and looked at as PNGs. Not seen: any built page or browser.
Web: 10 searches, 15 page openings. WebFetch returns a summary of a page, not the page, so figures below are what the summary stated.

## Confirmed on a page
- CDC milestone lists give what **75% or more** of children can do by each age; selected movement and social items for 2 to 18 months (CDC "Milestone Moments" booklet, 2025 PDF; the index page is dated December 2026). Used in `prenatal-newborn`.
- Attachment patterns: 285+ studies, 20,720 dyads, 51.6% secure, 14.7% avoidant, 10.2% resistant, 23.5% disorganized; no mother/father difference; more avoidant and disorganized with sociodemographic risk; more disorganized with maltreatment, parental psychopathology, foster or institutional care (Madigan and colleagues, 2023, VU research portal abstract). Used in `attachment-parenting` (table and notes).
- ManyBabies 4: 37 labs, 1,018 tested, 567 analyzed, 5.5 to 10.5 months, 49.34% chose the helper (social), 55.85% (nonsocial), neither different from chance (Lucca and colleagues, Developmental Science 2024; University of Minnesota experts page). Used in `moral-social-development`.
- Cry melody: 60 newborns, 3 to 5 days old, 30 French and 30 German families, rising against falling contours (Mampe, Wermke and colleagues 2009; ScienceDaily release). Used in `prenatal-newborn` as a text set.
- Peer effect on risk: Chein and colleagues 2011 (PMC) gives the design and reports that only adolescents took more risks with peers (more GO choices and more crashes), and describes Gardner and Steinberg 2005 as the earlier experimental result. Used in `adolescence-psych` notes; the table in the bank is invented and marked so.
- Census Bureau, December 2025: median age at first marriage 30.8 (men) and 28.4 (women) against 23.5 and 21.1 in 1975; one-person households 29% against 20%; married-couple households 47% against 66%; 58% of 18- to 24-year-olds and 16% of 25- to 34-year-olds in a parental home. Milestones story: 45% of 25- to 34-year-olds had all four milestones in 1975, under 25% in 2024. Used in `adulthood-aging`.
- Midlife crisis: 724 respondents, about one in four overall and about one in three aged 40 to 53 said yes; more than half of those described stressful life events; about one in five tied it to time passing (Wethington, MIDUS; Cornell news release). Used in `adulthood-aging`.
- Alzheimer's Association 2025: 7.2 million Americans 65+ with Alzheimer's dementia; 5.0% (65 to 74), 13.2% (75 to 84), 33.4% (85+); 60% to 80% of dementia cases; nearly 12 million unpaid caregivers, 19.2 billion hours in 2024 (2025 Facts and Figures, PMC). Used in `late-adulthood` and in the second written problem.
- ACTIVE 20-year follow-up: 2,802 enrolled 1998-99, 2,021 followed through Medicare; speed training with boosters 105 of 264 diagnosed (40%) against 239 of 491 controls (49%); boosters at 11 and 35 months; mostly women, 70% white, about three quarters died during follow-up; claims-based diagnoses (Johns Hopkins and NIH releases, February 2026). Used in `late-adulthood`.
- Trajectories after loss or trauma: 54 studies, 67 cases; 65.7% low distress, 20.8% recovery, 10.6% chronic, 8.9% delayed (Galatzer-Levy, Huang and Bonanno 2018, PDF). Used in `late-adulthood` (the delayed group is left out of the table and the three shown are named in the caption).
- Gallup 2025: 13,454 adults, 9.0% LGBTQ+ (9.3% in 2024, 3.5% in 2012); bisexual 5.3, gay 1.6, lesbian 1.4, transgender 1.1 points; by age 23.0%, 10.4%, 3.1%, 2.3%. Used in `gender-development-psych`.
- Gender similarities: more than 100 meta-analyses, more than 12 million people, nearly 80% overlap for more than 75% of characteristics (Zell, Krizan and Teeter 2015; ScienceDaily release). Used in `gender-development-psych`.
- Sexual orientation: prenatal hormones and genetic profiles contribute but are not the sole cause; no support for social learning accounts; childhood gender nonconformity predicts adult non-heterosexuality, with Savin-Williams's caveat (Bailey and colleagues 2016, APS summary page). Used in `gender-development-psych`.

## Not confirmed, from general knowledge: please check before launch
- Piaget's and Vygotsky's dates, stage ages and the standard task descriptions; the "naughty teddy" style finding that children pass conservation more often when a toy moves the objects (the data table is invented).
- Harlow's cloth and wire mothers as described; Ainsworth's Strange Situation procedure; Bowlby's phases; sensitivity as the main predictor of secure attachment, with a modest effect size.
- Kohlberg's three levels and the rarity of the postconventional level; Gilligan's criticism and the later finding of small sex differences; Haidt on moral intuition; Erikson's eight stages and his ages.
- Elkind on imaginary audience and personal fable; Marcia's four identity statuses; Arnett's five features of emerging adulthood; Hall's "storm and stress".
- Carstensen's socioemotional selectivity, including the finding with young people given a short horizon; cognitive reserve; Kübler-Ross's five responses and their later misuse.
- Teenagers rating risks as high as or higher than adults; graduated licensing linked with fewer crashes; later school start times linked with more sleep; the secular trend in puberty.
- Marital satisfaction dipping with young children; the empty nest being easier than expected; menopause figures beyond "early fifties" and "twelve months without a period"; family acceptance and LGBTQ+ well-being; professional bodies opposing attempts to change orientation; studies of children of same-sex parents.
- Thalidomide (little effect in pregnant mice and rats, severe limb defects in humans); rubella as a teratogen; newborn vision clearest at 20 to 30 cm; brain weight about a quarter of adult weight at birth; earlier sitting and walking where babies are held upright and massaged.

## Choices a reader should judge
- **Grief.** The table gives three courses and names the fourth (delayed) nowhere; the word "resilient" is owned by `positive-psychology` in chapter 11, so the first course is called "low distress throughout". No method, no case material, and prolonged grief is named only as something that can be treated.
- **Gender and sexuality.** Identity, orientation and bodily sex characteristics are taught as three separate questions. The rise in LGBTQ+ identification is explained as a change in what people say, with the test for the stronger claim named. Attempts to change orientation are described as ineffective and linked with harm, with the professional bodies named rather than quoted.
- **Group averages.** Both `gender-development-psych` and `late-adulthood` return to the rule from chapter 8: an average over a group says little about a person. The hiring question in the gender bank is built on it.
- **Alcohol in pregnancy.** The page gives the advice of health agencies (none), says no safe amount is known, and says plainly that blame is out of place because many people do not know in the first weeks.

## Originality
`python3 scripts/college_overlap.py intropsychology development 9` after the last commit: 547 shared runs of 9 words or more, every one of them a stock phrase of the item format
(`type numeric practice 4 level apply`, `read the passage then answer the questions`) except three glossary definitions, which were rewritten (conservation, developmental psychology,
transgender). No setting, table or case is shared with `developmentalpsychology`, AP® Psychology or the sociology course: the sets here are a typing study, a tin of marbles, coins in a row,
flatbread with a grandmother, a mouse teratogen experiment, tummy time, newborn cry melody, the Madigan meta-analysis, three babies rated by a nurse, a concert at 15, a flooded road,
ManyBabies 4, one family across four decades, two questionnaires by age, a game played with friends watching, four students of 19, Census tables, the midlife crisis survey,
Alzheimer's rates, the ACTIVE trial, loss trajectories, Gallup, the gender meta-synthesis and three conversations.
