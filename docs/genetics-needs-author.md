# Genetics: open points for a person

Add an entry here instead of guessing (contested science, scope doubts, identity choices).

- `ch8-phage-genetics` (Chapter 8, topic 8.5 `phage-genetics`): WRITTEN 2026-12-16, after the owner asked for it again ("Write the phage genetics
  chapter"). On 2026-12-15 an automated safety check had stopped the first author. This time the topic was written plainly, in one go, with
  no rewording to get past a check, and nothing stopped it. Content is classical phage genetics only: plaques and titers, MOI, the two life
  cycles, crosses scored on two hosts, complementation. NOT yet independently reviewed (`ch8-accuracy.md` covers 8.1 to 8.4 only). Two sets
  have a standard textbook form: see `self-bacteria-phage.md`, "Topic 8.5".
- `identity`: accent color, cover art, headline and rank names are provisional until Olivier has seen them.
- `ch2-tomato-symbols` (Chapter 2 accuracy review, 2026-12-15): the tomato sets use *A* for purple stem and *D* for tall. Several tomato
  genes can remove stem pigment and we did not find a source for the chromosome of each, so the data set now says only
  that the genes assort independently. Data are invented and marked so.
- `ch4-pedigree-mode` (Chapter 4): the pedigree check has no way to say "dominant with incomplete penetrance", so
  `penetrance-expressivity-s1` carries no `mode`. An optional flag would let the check cover it.
- `ch4-yellow-mouse-gene` (Chapter 4): *Eif2s2* as the cause of death in yellow homozygotes rests on the title and search extract of Heaney 2009;
  the paper itself could not be opened. Older texts name *Raly*.
- `ch5-pedigree-modes` (Chapter 5): three pedigrees (male-limited, imprinted twice) carry no `mode`, as the engine has none that fits.
- `ch5-dsd-wording` (Chapter 5, sex-determination): settled 2026-12-15 by research the owner asked for. Sources: NIH Style Guide (variations in
  sex characteristics and intersex for the public, DSD in clinical settings), Johnson 2017 (survey of affected people and caregivers: "disorder"
  not preferred), the Hormone Research in Paediatrics multi-stakeholder statement (person first, name the precise diagnosis). "Intersex" is no longer used for flies.
- `ch5-tortoiseshell` (Chapter 5): "male orange and black cats are usually XXY" was confirmed only in a secondary source.
- `ch7-carrier-father-risk` (Chapter 7, accuracy review 2026-12-15): risk of Down syndrome in a child of a father with a 14;21 translocation.
  Mayo Clinic Laboratories gives 0 to 2%, the University of Birmingham 2.5%, the MSD Manual 1 in 20. The notes now say that sources
  disagree ("2% or less" to "about 5%"). A person with a counseling textbook could settle it. Mothers: 10 to 15%, no dispute.
- `ch9-tail-length` (Chapter 9 accuracy review): we say "about 200 A"; one review gives about 250. Either is a round figure; a person may choose.
- `ch8-p1-limit` (Chapter 8 accuracy review): we say P1 reaches "roughly 2 minutes" (100 kb); Griffiths gives 1.5 minutes as the practical limit.
- `ch11-attenuation-depth` (Chapter 11, settled in the accuracy review 2026-12-15): the simplification is safe. The standard account
  (Yanofsky, as given in the operon and attenuation chapters on ScienceDirect) is the one the notes use: with tryptophan plentiful the
  ribosome reaches the leader's stop codon and covers part of region 2, so 2 cannot pair with 3 and the 3-4 terminator forms. The notes
  said the stop codon "sits in region 2"; that was corrected to "just past region 1", and the figure alt and SVG description with it.
  Some accounts (Khan Academy) instead have the ribosome release and regions 1 and 2 pair; both give the same terminator, and the 1-2
  pairing is still left out on purpose. No change needed unless the owner wants the second account mentioned.
- `ch11-crispr-dates` (Chapter 11, settled 2026-12-15): the two dates hold (FDA, 8 December 2023 for sickle cell disease; 16 January 2024
  for transfusion-dependent beta thalassemia), but the age limit had moved: on 1 July 2026 the FDA widened both uses to patients aged 2
  and older (FDA 2026 BLA supplement approvals; "FDA Approves First Gene Therapy for Young Children with Sickle Cell Disease"). The notes
  now say so and are dated. No other approved CRISPR therapy was found in the FDA novel-approval lists for 2025 and 2026; the notes say
  "as of December 2026" rather than claiming it is the only one.
- `ch11-seed-region` (Chapter 11, settled 2026-12-15): "the ten or so bases nearest the PAM" is sound as a rule of thumb and the notes now
  say that sources draw the line anywhere from 8 to 14 bases. Sources: Hsu et al. 2013 (Nat. Biotechnol.) define the seed as 8 to 14
  PAM-proximal bases; Cong et al. 2013 found a single mismatch in the 11 PAM-proximal positions abolished cleavage; the review at
  PMC7938333 defines it as the 10 PAM-proximal positions. The off-target item (mismatches at 16 and 18, and at 20, of 20) is inside every
  one of those spans, so no item depends on the exact figure.
- `ch11-epigenetic-strictness` (Chapter 11): epigenetic is defined strictly (passed through cell division, no sequence change), so an
  activator bound while a hormone is present does not count. Some textbooks use the word more loosely. Still for the owner to confirm, but
  the strict definition is what the chapter teaches consistently (notes, glossary and `gen-epigenetics-rna-interference-6`), and the
  cross-generation wording is cautious and sourced (Bird 2024, Front. Epigenet. Epigenom. 2:1434253, verified).
- `ch11-lac-genotype-overlap` (Chapter 11 accuracy review 2026-12-15): the partial-diploid genotype strings overlap widely circulated
  textbook multiple-choice items (for example `I+ P+ O+ Z+ Y-` / `I+ P- O+ Z+ Y+`, which appears on Chegg and several flashcard sets; our
  `lac-mutants-s2` row 3 and the first worked problem in the notes are its mirror image, with `Z-` where it has `Y-`). With five alleles and
  two structural genes the genotype space is small, so some overlap cannot be avoided; no stem, table or task matches a published one, and
  the data are ours. Left unchanged, but a person may want to decide whether that counts as close enough to rewrite.
- `notes-data-epistasis-running-example` (notes-data pass 2026-12-16): the `epistasis` notes teach the 9:3:4 case with a poppy pathway
  (enzyme A makes yellow, enzyme B turns it orange), and `epistasis-s1` applies the same mechanism to a snail (enzyme A makes amber
  pigment, enzyme B turns it dark). The counts were almost the same (181/59/80 of 320 against 183/57/80 of 320), so the notes' counts were
  changed to 136/43/61 of 240 and the worked problem's 13:3 data to 322/78 of 400. The mechanism is still the same one, which is what
  makes `gen-epistasis-8`, `-9` and `-10` ask what the notes explain in general (clear = `aa B_` with `aa bb`; `aa` epistatic to gene B;
  parents `AA bb` × `aa BB`). Teaching the pathway case and then asking it is normal practice, so nothing else was changed, but a person
  may want to move `epistasis-s1` to a different mechanism (12:3:1 or 9:6:1) so the stimulus is not the notes' example in another animal.
- `notes-data-binomial-coincidence` (notes-data pass 2026-12-16): the `binomial-probability` notes open with three children at p = 1/4 and
  get 27/64 for exactly one affected child. `gen-binomial-probability-4` asks for exactly one of **four** children at p = 1/4, and that is
  also 27/64 (108/256). The two are different questions whose answers happen to be equal, and both are generic forms the guide allows, so
  the opening example was left as it is; the worked problem and the bar chart, which did repeat the stimulus's data, were moved to six
  offspring. A person may still prefer to reword that item (for example "exactly two of the four") so no number on the page matches it.
- `notes-data-interrupted-mating-strains` (notes-data pass 2026-12-16): the `interrupted-mating` notes' second worked problem builds a
  circle from four Hfr strains and concludes that strain 3 runs the way strain 1 does while 2 and 4 run the other way;
  `gen-interrupted-mating-6` asks the same question of `interrupted-mating-s2` and the key is also "strain 3 alone". The entry times,
  genes and circle are completely different, so no arithmetic is pre-solved, and the figure would have to be redrawn to change it. Left
  alone. A person may want the worked problem's strains renumbered so the two answers do not coincide.
