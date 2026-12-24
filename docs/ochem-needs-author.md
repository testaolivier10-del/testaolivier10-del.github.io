# Ochem course: needs author

Items from the ochem readability and diagram pass (`docs/ochem-readability-audit.md`) that need a
human decision or review. Nothing here is guessed. Each item records its status, and once it's
settled, the decision and where it is applied.

Status values:
- **open**: waiting on a decision.
- **decided**: settled, with where the decision is applied.
- **pending review**: the course follows the stated position, but an organic chemistry
  instructor should confirm it.

The rule: teach the position best supported by current evidence and current IUPAC
recommendations. Where course exams commonly expect another convention, the page says so.

## Contested science and conventions

### iupac-2013-primary-check: preferred-name claims not read against the Blue Book
- **Status:** open.
- **Where:** `naming-substituents`, `naming-functional-groups`.
- **What the pages say:** *tert*-butyl is the preferred prefix when unsubstituted (P-29.6). Isopropyl
  is acceptable in general nomenclature when unsubstituted. *sec*-Butyl, isobutyl and neopentyl are no
  longer recommended. The acid-chloride prefix is carbonochloridoyl- (P-65.5). An anhydride has no
  simple prefix of its own (P-65.7). Formic acid, acetic acid, formaldehyde, acetaldehyde, benzoic acid,
  phenol and aniline are themselves the preferred names; for acetone, toluene and styrene the preferred
  names are propan-2-one, methylbenzene and ethenylbenzene.
- **Why open:** the writers and both audit stages agree, but none could open the IUPAC 2013 text itself
  (the IUPAC hosts are blocked from the build environment). The claims rest on reviewers' knowledge and
  on secondary sources. A person should check P-29.6, P-64, P-65.5, P-65.7 and P-66.6.1.
- **Decided (owner, 2026-09-24):** removing the unverified sentence was right; it stays logged here
  until someone checks P-65.
- **Removed rather than guessed:** a sentence saying a chain-end acyl chloride or ester is named with
  chloro-/alkoxy- plus oxo- in the preferred name (3-chloro-3-oxopropanoic acid). It matches the 2004
  provisional P-65.5 example but could not be confirmed, so it is not on the page. Add it back if P-65
  confirms it.

### two-conventions: classic course conventions against IUPAC 2013
- **Status:** decided.
- **Where:** `naming-parent-chain`, `naming-substituents`, `naming-rings-unsaturation`.
- **Position taken:** each page teaches the convention most courses and exams grade by, names it as
  such, and shows the 2013 alternative beside it:
  - The parent chain must contain a C=C or C≡C (2-ethylpent-1-ene). IUPAC 2013 lets length win first
    (3-methylidenehexane).
  - Ring against chain goes by carbon count, with a tie to the ring. IUPAC 2013 always makes the ring
    senior (octylcyclohexane rather than 1-cyclohexyloctane).
  - Complex substituents: classic numbering puts the attached carbon at C1 (1-methylpropyl). IUPAC 2013
    takes the longest chain with the attached carbon as low as possible (butan-2-yl). Both are shown.
  - Common prefixes (isopropyl, *sec*-butyl) are used alongside the systematic ones.
  - "3-methylcyclohex-1-ene" is written in full, and the page notes that the "1" is often dropped.
  - Xylene is used as an everyday name for dimethylbenzene. It is not a 2013 preferred name.
  - Ortho, meta and para are taught alongside 1,2-, 1,3- and 1,4-. IUPAC 2013 prefers the numbers.
- **Decided (owner, 2026-09-24):** keep the classic conventions as the primary teaching, with IUPAC
  2013 shown alongside, as the pages have it.

### stereo-before-stereochemistry: E/Z implied by a drawing
- **Status:** pending review.
- **Where:** `naming-parent-chain`.
- **Note:** but-2-ene is drawn as a zigzag, which is the E isomer, but named without E/Z, because
  stereochemistry comes later in the course. Accept this, or redraw it as a neutral straight line?

### ethyl-acetate-smell: "pear-drop smell"
- **Status:** decided.
- **Where:** `functional-groups`, group table.
- **Decided (owner, 2026-09-24):** cut it. The pear-drop smell is usually attributed to isoamyl acetate,
  not ethyl acetate. The table now reads "Ethyl acetate, a solvent in nail polish".

## Foundations (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### foundations-conventions: drawing and labelling conventions the pages grade by
- **Status:** pending review.
- **Where:** `lewis-structures`, `molecular-geometry`, `hybridization`, `electronegativity`, `bond-polarity`, `formal-charge`.
- **Positions taken, each with the alternative shown or mentioned on the page:**
  - Hypervalent sulfur (H₂SO₄, sulfoxides, sulfones, SO₂) is drawn with S=O. The all-single-bond
    octet drawing (S⁺–O⁻), which bonding calculations favour, is shown beside it.
  - The single-bonded O of acids and esters, the enolate O and amide-like N are labelled sp² by the
    lone-pair-beside-π rule. The measured C–O–H angle (about 106°) sits closer to sp³, and the page
    does not quote that number because it could not be verified. The same rule would also label a
    vinyl or aryl halogen sp², which courses usually leave unlabelled.
  - The ΔEN bands are 0.5 and 1.7. Other books use 0.4/1.8 or 0.4/2.0. C–N (0.49), C–Br (0.41)
    and C–I (0.11) are still treated as polar, and the pages explain this by bond length.
  - Dipole arrows point toward δ−, the chemistry convention. The physics/IUPAC convention runs the
    other way, and the page says so.
  - Diazomethane: H₂C=N⁺=N⁻ is taught as the better structure, and the other contributor is
    mentioned.
  - cis-/trans-2-butene labels in Bonding; the (E)/(Z) names are left to Stereochemistry.
  - "Transition metals, groups 3 to 12": group 12 is not always counted, and the page says so.

### foundations-numbers: values that differ by source or rest on a simplified model
- **Status:** pending review.
- **Where:** `bonding`, `bond-polarity`, `orbitals`, `hybridization`.
- **Notes:**
  - The second π increment (53 kcal/mol) is smaller than the first (64), but no reason is given.
    The subtraction also mixes in the change to the σ bond.
  - The average bond energies come from tables built on atomization enthalpies. The page calls
    them averages of bond energies, which is the usual simplification at this level.
  - Some dipole moments differ slightly by source (CH₃Cl 1.87 vs 1.89 D). The older values are kept.
  - Hund's rule: the pages explain spreading out by repulsion, and do not state the same-spin
    (exchange) part.
  - The 4s/3d caveat (Fe [Ar] 3d⁶ 4s², but Fe²⁺ [Ar] 3d⁶) sits beside the graded Aufbau rule.
  - Aniline's N is "only partly flattened", with no cited angle. The methyl radical is "nearly
    flat".
  - NO's unpaired electron is drawn on N, as usual; in the real molecule it is spread over both
    atoms.

## Carbonyl Chemistry (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### carbonyl-conventions: drawing and naming conventions the pages grade by
- **Status:** pending review.
- **Where:** `aldehydes-ketones`, `nucleophilic-addition`, `acetals`, `imines-enamines`, `wittig-reaction`, `aldehyde-oxidation`.
- **Positions taken:**
  - Acid steps are drawn with H₃O⁺ adding a proton and water removing it, on every Carbonyl page.
    Courses also draw a bare H⁺ or H–A/A⁻.
  - The pages use butan-2-one, the IUPAC 2013 name. "Butanone" still appears on the IR, ¹³C NMR
    and mass-spectrometry pages; switch those when that chapter is rewritten?
  - "NaBH₄, CH₃OH" and "1. NaBH₄ 2. H₃O⁺" are accepted as the same reaction. The binding of the
    alkoxide to boron, and each BH₄⁻ delivering more than one hydride, are not mentioned. The
    hydride arrow starts on the B–H bond.
  - Protonated acetone is called an oxocarbenium ion. Acetal formation is described as "running
    the addition twice", a simplification.
  - Wittig: the page teaches direct [2+2] ring closure to the oxaphosphetane. The betaine is
    shown only as the older picture, and the page says to draw it if a course grades it.
  - Pinnick: chlorous acid (HClO₂) is the oxidant, drawn with full octets (H–O–Cl⁺–O⁻).
  - No mechanisms are given for Tollens', Fehling's/Benedict's or KMnO₄, because they are not
    settled at this level.

### carbonyl-contested: explanations and values that are debated or vary by source
- **Status:** pending review.
- **Where:** `imines-enamines`, `wittig-reaction`, `aldehyde-oxidation`.
- **Notes:**
  - Imines: the pH optimum (about 4–5) moves with the amine's basicity, and the figure is labelled
    a sketch. Benzophenone is the example of a carbonyl with no α-H; benzaldehyde is a common
    alternative.
  - Stork enamine alkylation: methyl halides are no longer listed as working well, because MeI can
    alkylate nitrogen. Allyl and benzyl halides may react at N first and then move to C by a
    3-aza-Cope shift; the page does not go into it.
  - Wittig E/Z selectivity: the page teaches reversibility for stabilized ylides, then notes the
    kinetic (transition-state) view of Vedejs and Aggarwal/Harvey under lithium-free conditions.
    Confirm the hedge wording.
  - The P=O bond energy "about 130–140 kcal/mol" is kept from the old page; literature values vary.
    "Most of the ylide's negative charge stays on carbon" is stated qualitatively.
  - The acyl radical's stabilization by its own C=O is kept in softened form; how to explain it is
    debated.
  - Open-chain glucose is "well under 0.1%", matching the Hydrates page. Literature values run
    about 0.002–0.02%.
  - The copper tests' failure with aromatic aldehydes is stated, not explained.
  - Outside Carbonyl: the Wittig row in the functional-group-interconversion notes still needs
    fixing. It is left for the Synthesis chapter.

## Enolate Chemistry (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### enolate-grading: a sort row that courses may grade differently
- **Status:** open.
- **Where:** `enolate-regiochemistry`, lesson sort step.
- **The row:** "LDA in slight excess, then warmed before the halide" is graded kinetic. With no
  proton carrier in the flask (House's equilibration work), a lithium enolate keeps its
  regiochemistry on warming. Many courses grade any "warmed" condition as thermodynamic. Keep the
  row, reword it, or drop it?

### enolate-conventions: explanations the pages grade by
- **Status:** pending review.
- **Where:** `alpha-hydrogens`, `aldol`, `michael-robinson`, `enolate-regiochemistry`, `claisen`.
- **Positions taken:**
  - 1,2- against 1,4-addition is taught with hard/soft (HSAB) and LUMO coefficients, as on the
    Gilman page. HSAB alone is debated. Amines add 1,4 largely because their 1,2-addition is
    reversible, and simple lithium enolates often add 1,2.
  - C- against O-alkylation of an enolate is hedged with "usually", with the soft/hard account.
  - Enolates are drawn with the charge on O in most mechanisms and as the C carbanion in some
    figures (Dieckmann, ring-closing aldol). Both are common.
  - Acid-catalyzed aldol dehydration is taught through the enol; the carbocation route is
    mentioned as an alternative. Which one is graded?
  - Acid α-halogenation: the more substituted enol is more stable and also forms faster. (The old
    "enols equilibrate" reason contradicted the page's own slow step.) "Base tends to halogenate
    the less substituted carbon" is hedged.
  - A(1,3) strain is given as the reason a ketone's enamine forms toward the less substituted side.
  - The Claisen's two-α-H rule is stated for alkoxide conditions. Very strong bases can condense
    esters with only one α-H; the page does not mention it.
  - The bridgehead C=C of the bridged Wieland–Miescher closure is "too strained to form". Such
    alkenes are known but very strained. Confirm the wording.
  - "Acetone + NaOH + heat → mesityl oxide" is kept as the graded answer. In practice it is slow
    and equilibrium-limited, and mesityl oxide is usually made with acid.

### enolate-numbers: values that vary by source or are unverified
- **Status:** pending review.
- **Where:** `alpha-hydrogens`, `ester-syntheses`, `aldol`, `enolate-regiochemistry`.
- **Notes:**
  - Acetone's keto : enol ratio is about 10⁸ (pK_E ≈ 8.3), up from the old page's 10⁶. "A few
    parts per billion" enol is a value in water, not neat acetone; the Alkynes notes use the same
    wording.
  - Pentane-2,4-dione "about 80% enol" depends on solvent (neat about 76–81%).
  - The pKa values (malonate about 13, acetoacetate about 11, ester about 25) are water-scale
    teaching values. DMSO values differ (malonate about 16).
  - The ~90:10 thermodynamic enolate ratio depends on metal and solvent.
  - "A few percent diacetone alcohol at equilibrium" is kept from the old page, unverified.
  - Pentan-3-one polybromination (C2 twice, then C4) is the expected pattern, not measured ratios.

### enolate-scope: things the pages leave out on purpose
- **Status:** pending review.
- **Notes:**
  - Favorskii rearrangement is not taught. The α-halo ketone E2 uses pyridine and heat, and says
    hydroxide is avoided.
  - Krapcho decarboxylation, and α-keto acids losing CO₂ by other routes (enzymes, oxidation).
  - With tert-butyl bromide the page draws E2 by the malonate anion, an idealization. Secondary
    halides do alkylate malonate in useful yield.
  - Lithium enolate + Br₂ can still give some dibromination.
  - The asymmetric proline (Hajos–Parrish) version of the Wieland–Miescher synthesis.
  - A pyrrolidine enamine with CH₃I gives significant N-methylation; no example uses it.

## Reactivity (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### reactivity-conventions: rules and conventions the pages grade by
- **Status:** pending review.
- **Where:** `energy-diagrams`, `carbocations`, `nucleophiles`, `electrophiles`, `leaving-groups`.
- **Positions taken:**
  - Rate-determining step: the pages teach the largest climb from the reactants, or from any
    valley, up to a later peak (the energetic span), and give "the step with the highest
    transition state" as the usual course shortcut, with when it holds. Is the deep-well case
    (TS1 15, intermediate −10, TS2 8) right for this level? In that case step 2 sets how fast
    product forms, while how fast the reactant is used up is set by TS1; the page says so.
  - CH₃O–CH₂⁺ is taught as more stable than a tertiary alkyl cation (the graded convention;
    solution data support it, gas-phase values are close). If a course calls such a cation
    primary, the page's definition of degree needs a heteroatom clause.
  - "1° benzylic ≈ 3°" and "1° allylic ≈ 2°" are teaching approximations.
  - Shifts between equally stable cations do happen; the page teaches the graded rule and states
    the exception. The ring expansion is drawn in two steps, with a note that the shift happens
    as the leaving group departs.
  - SN1 racemization is described as equal amounts of each enantiomer; ion pairing can give some
    excess inversion.
  - Aprotic halide order F⁻ > Cl⁻ > Br⁻ > I⁻ is the graded order; measured orders in some aprotic
    solvents are closer or mixed. The protic order is credited to polarizability plus solvation.
  - tert-Butoxide as a stronger base than hydroxide is the solution-phase convention (it reverses
    in the gas phase).
  - Tosylate and iodide are taught as one top tier of leaving groups, with the order depending on
    the reaction.
  - Sulfonyl groups are drawn with two S=O bonds; the charge-separated S⁺–O⁻ form is not shown.
  - PBr₃ is drawn through R–O⁺(H)–PBr₂ with neutral HO–PBr₂ leaving; SOCl₂ step 1 as a direct
    displacement at sulfur, with retention (SNi) left to the Alcohols chapter. Make the Alcohols
    page's drawings match when that chapter is rewritten.
  - Hyperconjugation is given as a cause of the staggered preference; this is contested.
  - "Resonance usually wins over induction" is a rule of thumb; the halogen-on-a-ring exception is
    named and left to Aromatic Chemistry.

### reactivity-numbers: values that vary by source or were removed
- **Status:** pending review.
- **Where:** `radical-halogenation`, `energy-diagrams`, `carbocations`, `nucleophiles`, `leaving-groups`.
- **Notes:**
  - Bromination 1600 : 80 : 1 is measured near 125 °C and chlorination 5 : 1 at 25 °C. At 125 °C,
    1600 : 1 implies a gap of about 5.8 kcal/mol, a little more than the 5 the page says the
    barrier nearly inherits. The page says bromination is run hot and gives the ratio as "in the
    hundreds to thousands" where it estimates it.
  - The per-hydrogen radical rates are approximate and depend on temperature.
  - The second bromine landing next to the first is explained by the first bromine stabilizing
    the neighbouring radical (a bridged radical). The result is established; the explanation is
    debated.
  - The solvolysis ratio methyl → 3° is "a million or more, depending on the solvent".
  - TsOH pKa is kept at −2.8; sources run from about −2.8 to −6.5.
  - CH₃Br (about 70) and CH₃Cl (about 84 kcal/mol) bond energies should be checked by a person.
  - A "three orders of magnitude" acetone-versus-methanol rate gain could not be verified and was
    removed; an author may add a sourced number.
  - The bromine-versus-chlorine worked example appears on both radical-halogenation and
    energy-diagrams. Decide which page keeps the full version.

## Biomolecules (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### biomolecules-conventions: explanations and classifications the pages grade by
- **Status:** pending review.
- **Where:** `carbohydrates`, `amino-acids`, `peptides-proteins`, `lipids`, `nucleic-acids`.
- **Positions taken:**
  - Carbohydrates: fructose passes Tollens' because base turns it into an aldose through an
    enediol (taught in the lesson before the final question). Some sources say the α-hydroxy
    ketone or the enediol reduces the reagent directly; the page does not say so. A short
    anomeric-effect paragraph is included: keep it at this level? "Mutarotation shows the open
    chain" is kept as the argument.
  - Amino acids: side-chain classes differ between books (glycine, cysteine, tyrosine,
    tryptophan). The page teaches the usual four classes with "such as" examples and says books
    differ.
  - Peptides: the hydrophobic effect is called the largest single force in folding (the standard
    teaching view; some literature disputes it). Cooked egg white is explained as unfolded chains
    tangling; real egg white also forms new disulfide cross-links. "The amide is the least
    reactive acyl derivative"; several texts put the carboxylate below it. Trypsin is said to
    skip Lys/Arg followed by proline. Where "polypeptide" ends and "protein" begins is loose.
  - Nucleic acids: base stacking is taught as the larger contribution to duplex stability, with
    hydrogen bonds choosing the partner. The 2′-O⁻ attack in RNA cleavage is drawn as one step;
    the page does not say whether it is concerted or passes through a five-coordinate
    intermediate. Acid cleavage of the N-glycosidic bond is hedged as mainly for adenine and
    guanine. How much rare tautomers contribute to real point mutations is left open.
  - Lipids: sources disagree on which end of isoprene is the "head"; the page describes the link
    structurally. The cis kink is about 30°, while a flat skeletal drawing shows 60°; the page
    states both. Clotting is credited to the related thromboxanes. The trans-fat sentence is in
    the past tense and does not mention trans fats from ruminants.

### biomolecules-numbers: values that vary by source
- **Status:** pending review.
- **Notes:**
  - Histidine's side chain (pKa about 6) is a few percent protonated at pH 7.4; pI about 7.6.
  - Edman degradation is kept at "roughly thirty residues"; many sources give 30–50.

## Stereochemistry (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### stereo-terms: what "stereocenter" and related words mean here
- **Status:** pending review.
- **Where:** `stereocenters`, `cis-trans-ez`, `prochirality`, `diastereomers`, `rs-configuration`.
- **Positions taken:**
  - "Stereocenter" means a single tetrahedral atom with four different groups (a chirality
    center). C1 and C4 of 4-methylcyclohexan-1-ol are called stereogenic in the wider IUPAC sense
    (swapping two groups gives a stereoisomer) but not stereocenters. The cis-trans-ez page says a
    stereogenic double bond is not a stereocenter, on the same definition. An IUPAC aside on
    stereogenic centers could be added.
  - cis-trans-ez: the distractor "cis-3-methylpent-2-ene" is marked wrong, but it is defensible
    under the convention that reads cis/trans along the main chain.
  - Prochirality: "prochiral" is taught in the center sense. The pitfall mentions the
    whole-molecule usage; the flat-carbon (Re/Si face) sense is taught without the word.
  - Diastereomers: erythro/threo use the classic Fischer definition (erythro → anti in the
    zigzag). Heathcock's aldol usage runs the other way and is not mentioned. Anomers are drawn as
    flat wedge/hash rings, not Haworth projections, which come later in Biomolecules.
  - R/S: Rules 1, 2 and 3 are numbered as most courses do, not as IUPAC 2013 does. The
    "nothing attached" wording leaves out phantom atoms. The walk explores the highest-ranked
    branch first (the hierarchical digraph); some courses compare a whole sphere at once. Both
    give the same answers on every example here. "SN1 gives a racemic mixture" is an
    idealization, and the Enantiomers page gives the real range.
  - Wedge drawings: the stereo drill draws three plain bonds and one wedge or hash, while the
    other pages draw two plain bonds, a wedge and a hash (the only style molecular-geometry
    shows). Should molecular-geometry mention the first?
  - Nitrogen inversion: ordinary amines are called non-separable. Amines with the nitrogen locked
    at a ring bridgehead (Tröger's base) are named as the exception.

### stereo-numbers: values and examples that need a source
- **Status:** pending review.
- **Notes:**
  - Enantiomers: (S)-alanine is +14.5° in 6 M HCl (some sources say 5–6 M) and only about
    +2 to +3° in water. Which diastereomeric salt is less soluble in the ibuprofen resolution is
    not named (believed to be (S,S), unverified). The three-site receptor is a simplified
    teaching model. Chiral chromatography is called the more common route "in the lab" only.
  - Meso: the meso-tartaric acid melting point is not given, because references disagree
    (about 140, 146–148 or 165 °C, depending on hydrate). The page says the chiral pair melts
    at about 170 °C and the meso form melts lower.
  - Chirality: the naproxen (R) toxicity claim was removed as weakly sourced; restore it if a
    source is found. Limonene odors vary by source. Plain 1,1′-binaphthyl racemizing at room
    temperature was kept and needs a source.
  - Prochirality: alcohol dehydrogenase removing ethanol's pro-R hydrogen was kept from the old
    page (a standard example, not re-verified here).

## Carboxylic Acids & Derivatives (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### carboxylic-conventions: drawings and wording the pages grade by
- **Status:** pending review.
- **Where:** `carboxylic-acids`, `esters-amides`, `acyl-substitution`, `acyl-chlorides-anhydrides`,
  `nitriles`, `baeyer-villiger`.
- **Positions taken:**
  - Split between two pages: Esters & amides defines the families, gives a first look at
    add-then-expel, and owns the reactivity ladder, amide resonance and the saponification
    drawing. Nucleophilic acyl substitution covers the mechanism in depth (which group leaves,
    Fischer, acid hydrolysis, ¹⁸O) and links back for the rest.
  - Acid catalysis: mechanisms draw the working acid as CH₃OH₂⁺, with H₂SO₄ named as the
    reagent. Please confirm the form the course grades (H⁺, H₃O⁺ or ROH₂⁺). HSO₄⁻ is present, so
    the warning says only that no strong base forms, not that no anion exists. "Not SN1" is
    qualified to the reactions of this chapter, since acylium pathways exist. The ¹⁸O hydrolysis
    panel ignores exchange between the acid's two oxygens. The ~90 kcal/mol π-bond argument for
    why the C=O re-forms is a teaching heuristic.
  - Direct acid-catalyzed conversion of an amide to an ester is not mentioned; the dependable
    route goes through the acid.
  - SOCl₂: the OH oxygen is drawn attacking sulfur (some courses draw the carbonyl oxygen; both
    reach the same intermediate).
  - Pyridine is described as used in excess, often as the solvent. A one-equivalent claim was
    removed, since the amine is the stronger base.
  - Acidity of acids against alcohols: lesson step 2 credits resonance. The inductive and
    electrostatic view (Siggel/Thomas, Wiberg) is given beside it in the notes.
  - Amide resonance: the classic picture with about 40% C–N double-bond character is taught; the
    Wiberg critique is not shown. "Chlorine donates weakly" leads with 3p–2p overlap; "Cl more
    electronegative than N" holds on the Pauling scale only, and the sentence was removed.
  - LiAlH₄ with an amide: the oxygen leaves bound to aluminum, via an iminium ion. The
    carbonyl-reduction notes still use the shorter "the oxygen leaves" and should be aligned.
  - Nitriles: the hydride intermediates are called "aluminum-bound imines", and the Grignard
    intermediate an "imine anion" (drawn N⁻ with MgBr⁺). Please confirm the naming split.
  - Baeyer–Villiger: taught as protonation, then addition, then deprotonation, with the
    uncatalyzed one-step drawing in a pitfall box (the mechanism in aprotic solvent is debated).
    Migratory-aptitude order differs slightly between texts. "Protect the alkene" has no general
    method at this level.
  - Decarboxylation: the proton-transfer arrow starts from the C=O π bond, not from an oxygen
    lone pair with a fourth arrow.
  - Names: "isopropyl butanoate" is kept beside the IUPAC "propan-2-yl butanoate".

### carboxylic-numbers: values that need a source
- **Status:** pending review.
- **Notes:**
  - Acetic acid: vapor molecular weight near the boiling point (the page says "well above 60").
    The C–OH bond length (the page says only "shorter than an alcohol's 143 pm"). Water's pKa is
    15.7 across the course (some sources use 14.0). TFA and DCA pKa values vary by source.
  - Amine N–H pKa kept at 38 to match the course (methylamine is nearer 40). CH₃CN α-C–H pKa
    "about 25" (31.3 in DMSO).
  - Amides: "N-protonation about seven pKa units worse" and "reactivity spans about 10¹³" are
    kept from the old page and unverified. "DMAP speeds acylation by thousands of times"
    (usually quoted as about 10⁴). The neutral acid is ranked "just above an ester" (texts
    differ).
  - Tertiary halide with cyanide, by solvent, is kept from the old page and unverified. A
    DIBAL-H temperature claim was removed; restore it only with a source.

### carboxylic-moved: facts cut under the taught-before rule, for later pages
- **Status:** to place.
- **Notes:** Electrophilic cyanation of electron-rich arenes (BrCN/AlCl₃, NCTS), aryl amide
  dehydration, SNAr with cyanide and Pd-catalyzed cyanation belong on the aromatic and
  cross-coupling pages. For the IR page: the nitrile 2250 cm⁻¹ band, the anhydride's two C=O
  bands, the acid dimer at 1710 against the free acid at 1760, and the dilution effect. For the
  ¹H NMR page: DMF's two methyl signals merging on warming (restricted C–N rotation). The
  Dakin-type formate exception for aromatic aldehydes was cut from Baeyer–Villiger; restore it
  as a marked preview if wanted.

## Alkenes & Alkynes (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### alkenes-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `alkene-structure`, `addition-reactions`, `markovnikov`, `alkene-oxidation`,
  `hydrogenation`, `alkynes`.
- **Positions taken:**
  - Order across pages: Addition reactions derives and names Markovnikov's rule from carbocation
    stability; the Markovnikov page builds on it. Hydrogenation, which comes first in the course,
    teaches Lindlar and Na/NH₃ alkyne reduction; Alkynes recaps and links back.
  - Na/NH₃: the vinyl radical flips fast and sits mostly trans; the vinyl anion flips slowly and
    keeps that shape until protonated. Both pages use the same two sentences. Some texts credit
    the radical anion instead.
  - Alkene stability is taught through hyperconjugation, with the sp²–sp³ bond-strength view
    beside it; how much each contributes is debated. The hyperconjugation prose says the C–H
    pair "spreads slightly over the double bond" (strictly, into π*, which is not taught yet).
  - Bredt's rule: "cannot be isolated". Anti-Bredt alkenes have been generated and trapped
    briefly (Garg, 2024); the page does not mention this. The "orbitals at right angles" figure
    is an idealization.
  - Hydroboration regiochemistry: sterics, charge and B–H polarity are taught as agreeing (courses
    weight them differently). The stereochemistry of radical HBr addition to
    1-methylcyclohexene is deliberately not stated.
  - Radical HBr: the chain wins only when both propagation steps are fast; with HCl and HI the
    ionic addition competes and wins. Bond strengths (C–Br ≈ 70, H–Br ≈ 87 kcal/mol) are rounded
    averages.
  - Epoxidation: drawn as the spiro butterfly transition state.
  - Ozonolysis: a terminal =CH₂ with O₃, then H₂O₂, is taught as going on to CO₂ (some courses stop
    at formic acid). Hot KMnO₄ is written "hot, concentrated KMnO₄", with no acid or base named.
  - HX + 3-methylbut-1-ene is "a mixture of both chlorides" (the ratio is contested). Lesson step 7
    of Addition reactions says "some" 2-methylbutan-2-ol.
  - Alkynes: one cold equivalent of X₂ "stops" at the dihaloalkene (in practice it often gives
    mixtures). NaNH₂ with heat can also isomerize an internal alkyne toward the terminal one
    (not mentioned). "Not KOH in ethanol" is a course convention (fused KOH near 200 °C works).
  - Names: but-1-ene / but-2-yne style here; the E1 and Bonding pages still use 1-butene style.
    (E)-… is written where IUPAC 2013 gives (3E)-…. Cis/trans is used only when each alkene
    carbon carries one H.
  - The alkynes lesson registers one molecule (`alkynes-propyne-amide`) at runtime; it could move
    into molecules.js.

### alkenes-numbers: values that need a source
- **Status:** pending review.
- **Notes:** The share of trans product from 1,2-dimethylcyclohexene over Pd is not given ("a real
  share"). The cis-but-2-ene dipole is "small" (0.33 D in older texts, 0.25 D in the CRC). The
  alkyne deprotonation equilibrium of about 10¹³ assumes NH₃ pKa 38 (the course value). The C≡C
  bond energy of about 200 kcal/mol is an average (ethyne itself is nearer 230).

## Conjugation (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### conjugation-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `conjugated-systems`, `diene-addition`, `kinetic-thermodynamic`, `diels-alder`, `uv-vis`.
- **Positions taken:**
  - Order across pages: Diene addition gives the diene facts (ratios, the warming experiment,
    why each product wins) and points ahead; Kinetic vs thermodynamic control owns the general
    definitions. Enolates and sulfonation appear there only as a marked preview.
  - E2 is described in the page's own terms: the Hofmann alkene is the kinetic product, E2 is
    always under kinetic control, and heating never switches it. Some courses avoid these
    words for reactions that cannot reverse.
  - Why 1,2-addition is faster: the charge argument is graded; the ion-pair proximity effect is
    mentioned beside it. Br₂ with buta-1,3-diene is drawn as a bromonium opening to an allylic
    cation (the real intermediate may be a lopsided bromonium, with some direct SN2′ 1,4-attack);
    the Br₂ cold/warm trend is given without numbers (literature roughly 54:46 at −15 °C to
    10:90 at 60 °C). The penta-1,3-diene "same product either way" is true of constitution only.
  - Butadiene's short C2–C3 bond: conjugation is the graded reading; the page says sp²
    hybridization also contributes and the split is debated. ψ₁ is said to have "no node between
    the carbons". The s-cis cost of 12 kJ/mol is for the skewed minimum.
  - Diels–Alder: endo selectivity is taught with a hedge (secondary orbital interaction is the
    usual explanation; the contributions are debated). Regiochemistry uses the resonance and
    partial-charge model, not orbital coefficients; "the 1,3 product is never the main one" is a
    generalization with exceptions. Three pericyclic classes are named (some texts give five).
    Names kept for course consistency: propenal and propenenitrile (IUPAC prop-2-enal,
    prop-2-enenitrile); "cis" rather than a rel-(1R,2S) descriptor.
  - UV-Vis: the course grades the Woodward–Fieser acyclic diene base as 217 nm and names 214 once.
    The dye question keys "orange" for a broad band at 420–490 nm.

### conjugation-numbers: values that need a source
- **Status:** pending review.
- **Notes:** (E,E)-hexa-2,4-diene about 227 nm; cyclohexa-1,3-diene about 256 nm; cholesta-3,5-diene
  about 235 nm (against a 234 nm prediction). Butadiene's delocalization energy is kept at
  15 kJ/mol to match the hydrogenation page (gas-phase data give about 17). Allene's heat of
  hydrogenation is given as 298 kJ/mol (NIST about 295).

## Aromatic Follow-Through (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### aromatic-ft-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `nucleophilic-aromatic`, `benzylic-reactivity`, `phenols`, `birch-reduction`,
  `diazonium-chemistry`.
- **Positions taken:**
  - Nucleophilic aromatic substitution: benzyne formation is drawn in two steps (some courses
    draw it as one concerted step). 3-Methoxybenzyne's selectivity is explained by inductive
    carbanion stability, with one sentence on aryne distortion. The SNAr halide order
    F > Cl > Br > I is "usually given"; Cl, Br and I are often close. In the methylamine example
    the Meisenheimer complex may lose H⁺ before F⁻ leaves; both orders give the same product,
    and the page shows F⁻ leaving first. Fluorobenzene is said to barely react with NaNH₂ and
    to need a stronger base such as an organolithium (Roberts, JACS 1956; not checked against
    the paper here).
  - Benzylic reactivity: the hydrogenolysis rationale ("the fragment is stabilized by the ring")
    simplifies the Pd surface mechanism. "A primary benzylic cation is about as stable as a
    tertiary one" depends on the measure used. Toluene nitration gives more ortho than para
    (about 58 : 38); the worked example says both form and the para isomer is separated.
  - Phenols: the Kolbe–Schmitt mechanism is debated, so the page states only the C–C bond that
    forms. Benzoquinone's color is described with HOMO–LUMO wording (strictly an n→π*
    band). Phenol to benzoquinone with dichromate is low-yielding; Fremy's salt is named. The
    Dow process (NaOH, 350 °C) is said to run "at least partly through benzyne"; ¹⁴C labeling
    shows part benzyne, part direct displacement.
  - Birch reduction: protonation at the central carbon is taught as the observed rate
    preference (simple Hückel theory gives equal charge at C2 and C4; many texts credit C4 with
    slightly more). The first protonation site of a donor ring (ortho or meta for anisole) is
    debated and not stated. Methyl benzoate is the ester example, with t-BuOH at −78 °C, since
    excess Na and EtOH can reduce the ester itself (Bouveault–Blanc).
  - Diazonium chemistry: the KI reaction is described as "iodide starts the radical steps
    itself" (sources vary). Primary and secondary aryl amines often couple on nitrogen to give
    triazenes, so the page couples only N,N-dimethylaniline. Ipso coupling that displaces COOH
    or SO₃H is not mentioned. The aryl-cation sentence is limited to "of the reactions in this
    course"; aryl cations also form by photolysis of aryl halides and in other rare ways.
  - Names kept as accepted rather than 2013 IUPAC preferred: cumene/isopropylbenzene,
    1,4-dihydroxybenzene, p-benzoquinone, 4-(phenylazo)phenol, 3,5-dibromotoluene,
    2- and 4-chlorotoluene, 3-bromoanisole, 4-nitrotoluene.

### aromatic-ft-numbers: values that need a source
- **Status:** pending review.
- **Notes:** benzylic C–H bond dissociation energies of about 90 kcal/mol (toluene) and 87
  (ethylbenzene), against 101 (primary) and 96 (tertiary); literature for ethylbenzene is about
  85–87. Carbonic acid pKa is given as 6.4 (the apparent value; the true value is about 3.6).
  Water's pKa follows the course convention of 15.7. Diazo-coupling pH windows (phenols 8–10,
  amines 4–7) and "decomposes above about 5 °C" are kept.

## Polymers (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### polymers-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `polymer-basics`, `addition-polymers`, `condensation-polymers`, `polymer-properties`,
  `polymer-design`.
- **Positions taken:**
  - Ownership across pages: What a polymer is owns the two classifications (atom count, and
    chain-growth against step-growth), conversion p and 1/(1−p), caprolactam, thermoplastic and
    thermoset, and why head-to-tail addition wins. The later pages recap and link.
  - Polyethylene's repeat unit is drawn the course way, –[CH₂–CH₂]–n, with IUPAC's –[CH₂]–n
    beside it. Degree of polymerization means monomer units per chain (what 1/(1−p) counts); for
    an AA + BB polyester the bracket n is half that. The 99% row reads "borderline: a weak,
    brittle solid". Alkyds are no longer named; glyptal is kept as a coating resin.
  - Caprolactam: the base-started route is chain-growth; the water-started industrial route is
    step-growth (water first opens some rings to 6-aminohexanoic acid).
  - The vinyl chloride radical is described by its position (on the carbon carrying Cl, next to
    its lone pairs), not as "secondary". The page's R/S pitfall explains why polypropylene's
    methyl-bearing carbons get no labels. Natural rubber is made by enzymes in the tree and only
    has the 1,4-addition structure.
  - The random-copolymer rule (one Tg, between the homopolymers') and a SAN against polystyrene
    Tg comparison were removed as unsourced or untaught; either could return to Structure and
    properties with a source.
  - The vulcanization mechanism (radical or polar, and the role of accelerators) is contested, so
    the pages say only where the sulfur bridges attach. The Tg/Tm rule of thumb is said to fit
    PET and nylon 6,6, with polyethylene falling below it. A loaded rubber band contracts on
    heating only when well stretched (thermoelastic inversion near 10%).
  - The nylon 6 against nylon 6,6 melting-point reason (hydrogen-bond registry in a flat sheet) is
    taught as "one reason usually given". The urethane mechanism is drawn stepwise; many sources
    treat it as concerted or alcohol-assisted.
  - Polymer design treats epoxy as amine-cured (so "neither ester nor amide"); anhydride-cured
    epoxies contain esters. A clear PET bottle is still partly crystalline, with crystallites too
    small to scatter light. Pyrolysis is said not to be recycling back to monomers.

### polymers-numbers: values and claims that need a source
- **Status:** pending review.
- **Notes:** HDPE Tg is kept at −120 °C (literature ranges from about −130 to −20 °C). Atactic
  polypropylene Tg about −15 °C. Butyl rubber isoprene "one or two percent" (typical grades
  about 0.5–2.5 mol%). Nylon 6,T melting point about 370 °C, kept from the original page. "Most
  recycled PET goes the mechanical route" and "PLA shows almost no measurable breakdown in
  seawater after more than a year" are uncited.

## Alkanes & Conformations (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### alkanes-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `newman`, `cyclohexanes`, `axial-equatorial`, `ring-flips`, `conformational-analysis`.
- **Positions taken:**
  - Order across pages: Cyclohexanes owns the conformer path (chair → half-chair → twist-boat →
    boat and back); Axial/equatorial treats the two chairs of one compound as conformations by the
    Newman test and never reasons from a flip; Ring flips owns the flip; Conformational analysis
    owns disubstituted rings, including the 1,2 "one must be axial" cases.
  - Chair drawings: C1 is the headrest (far right, tipped up) and C4 the footrest. A flipped chair
    keeps both ends and swaps the middle carbons in pairs, so it shows the same molecule's other
    chair. A plain top-to-bottom reflection draws the mirror-image molecule; the already-published
    `cis-trans-ez` ring-flip figures use it (their up/down and axial/equatorial readings are still
    right) and should be redrawn.
  - The ethane barrier is explained both ways (repulsion and hyperconjugation), and no question
    grades the cause. The σ* orbital is drawn without claiming which lobe is larger.
  - The Boltzmann distribution is named without a formula; confirm that level suits chapter 5.
  - Conformer energies come from additive interaction costs. For 2,3-dimethylbutane this gives
    1.8 against 2.7 kcal/mol, while experiment puts anti and gauche close; the final says "adding
    up the interaction costs gives".
  - The half-chair is taught as the transition state between a chair and a twist-boat;
    computation puts the true transition state between a half-chair and an envelope. A chair with
    tert-butyl axial likely twists; the pages treat it as a chair.
  - The claim that β-glucose's all-equatorial chair is one reason glucose is widespread was removed
    as unverified.

### alkanes-numbers: values that need a source
- **Status:** pending review.
- **Notes:** ring strain from the page's own subtraction: 27.6, 26.3, 6.5, 0.1, 6.4 kcal/mol for
  C3–C7 and 10 for cyclooctane (another common set is 27.5 / 26.3 / 6.2 / 0 / 6.2); the epoxides
  pages and the cyclohexanes questions now use this set. Boat 6.5 (sources 6.4–7.1), half-chair
  10.8 (10–11), twist-boat 5.5. Syn butane drawn at about 5 (sources 4.5–6). A-values: OH 0.9
  (0.6–1.0 by solvent), F 0.25 (0.15–0.38), tert-butyl 4.9 (quoted >4.5 or 4.7–4.9). Syn-pentane
  3.7, kept from the original page. Ring-flip NMR coalescence about −90 °C (sources −60 to −100).

## Synthesis & Retrosynthesis (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### synthesis-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `retrosynthesis`, `carbon-carbon-bonds`, `functional-group-interconversion`,
  `protecting-groups`, `multistep-synthesis`.
- **Positions taken:**
  - Retrosynthesis teaches C–C retrons; C–X cuts (ethers, esters) get one line, where many
    courses teach them first. Retron carbons are counted from the carbon that carries the group,
    not by IUPAC locants. A carbonyl piece is treated as both its synthon (the δ+ carbon) and the
    compound you order. The Michael retron uses pentane-2,4-dione + methyl vinyl ketone, matching
    the Michael and Robinson chapter. For a β-hydroxy carbonyl the aldol cut is graded over a
    Grignard cut.
  - The oxidation ladder places most groups by counting bonds to O, N or halogen; alkenes and
    alkynes are placed by what water turns them into (a teaching convention; some courses use
    per-carbon oxidation numbers). C–C bond formers (Wittig, NaCN, acetylide) are marked as outside
    the ladder bookkeeping. Radical HBr then substitution sets only relative configuration and
    gives a racemic product.
  - Protecting groups: the course has a Grignard-safe mask only for an O–H (silyl ether); for an
    N–H or CO₂H the pages say to reorder the route. A carbamate still has an N–H. The Grignard page
    also mentions a sacrificial extra equivalent, which this chapter does not grade; the wording
    of the two pages could be brought closer. TBS and an acetal are taught as "take the TBS off
    first" rather than as orthogonal. Slow Cbz losses in TFA and the partial cyclic hemiketal of
    6-hydroxy-6-phenylhexan-2-one are not mentioned.
  - Carbon–carbon bonds: the cuprate addition is drawn with polar curved arrows (the mechanism
    goes through Cu(III)); cyanide on a tertiary halide is simplified to "gives the alkene"; the
    endo Diels–Alder adduct is "usually" the major product. Close relatives (enolate alkylation,
    Grignard + epoxide, cuprate) are a paragraph, not table rows, so the flashcard deck is
    unchanged.
  - Multistep synthesis: 1-bromopropane in Friedel–Crafts alkylation is taught as giving mostly
    isopropylbenzene through a free primary cation that shifts a hydride (the course convention;
    the ratio depends on conditions and the halide–AlCl₃ complex is what rearranges). Anti
    addition of Br₂ is limited to simple alkenes. Wolff–Kishner is written H₂NNH₂, KOH, heat; Pt is
    kept as the catalyst in the dimethylcyclohexene figure. Acetone's self-aldol equilibrium
    favors acetone.

## Drawing Molecules & Moving Electrons (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### drawing-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `skeletal-structures`, `curved-arrows`, `resonance`.
- **Positions taken:**
  - Skeletal structures uses condensed formulas instead of IUPAC names, since naming comes later,
    but it still names pentane, cyclohexane and benzene as plain words. Confirm that is allowed.
    The zigzag is "drawn at 120°, about 109.5° in the molecule" (a real alkane C–C–C angle is
    nearer 112°). A hydrogen on O or N is always drawn "because it matters to how the molecule
    behaves"; the page no longer calls it acidic, since acidity comes later. "A C–H on a chain
    rarely does either" is true only in comparison with O–H and N–H. Benzene's circle is justified
    by the measured fact that its six C–C bonds are identical, with the reason left to Resonance.
  - Curved arrows: a + marks a missing electron, not a missing pair; only a carbocation (or H⁺ or
    BF₃) is short of electrons, while NH₄⁺ and H₃O⁺ have full octets. An electron-poor site is
    either an atom short of electrons or the δ+ end of a polar bond. Formal charge
    (`formal-charge`) still describes electron-poor more narrowly ("a + together with fewer than
    eight electrons") and should be brought in line in the Foundations wording pass.
  - Resonance: the allyl cation is described only as more stable than a similar cation that
    cannot spread its charge (about 15 kcal/mol in the gas phase, recalled, not checked); courses
    differ on ranking it with secondary or tertiary cations, and the page makes no such
    comparison. Resonance is called part of aromatic stability, not its definition. Benzene is
    counted as two Kekulé plus three Dewar structures, naphthalene as three Kekulé structures.
    The amide rotation barrier is given as about 18 kcal/mol (real amides range about 15–21).
    The edge-on enol figure draws only oxygen's p-orbital lone pair.

## Amines (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### amines-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `amine-structure`, `amine-reactions`, `amine-synthesis`, `hofmann-elimination`.
- **Positions taken:**
  - The amide pKaH is "about 0" on every page (literature about −0.5); the imine pKaH was removed
    as unverified (simple imines are often quoted near 7).
  - Nucleophilicity is taught as NH₃ < RNH₂ < R₂NH, with R₃N slower (a course convention; real
    values depend on sterics and solvent).
  - Reductive amination: the pages give no pH number, only "mildly acidic solution" (Borch's data
    put iminium selectivity nearer pH 6–7). Over-alkylation is explained by rates: the first
    condensation is fast, the second (by the more crowded secondary amine) slower, and the
    reduction is not undone; dialkylation remains a side reaction, worst with ammonia or small
    aldehydes. Azide is taught as working on primary and secondary halides.
  - Hofmann rearrangement: the water step is drawn on the neutral isocyanate and carbamic acid
    (under NaOH the species is really the carbamate anion). Phthalimide pKa 8.3 is unverified.
  - Hofmann elimination: the rule is explained by sterics first, with the E1cb-like acidity
    argument agreeing (the origin is debated). Cope elimination "tends to give" the less
    substituted alkene, with no ratio. Exhaustive methylation of piperidine is given as ending in
    penta-1,4-diene; the historical product is often given as penta-1,3-diene, by isomerization.
    The names sec-butyl and 1-phenylprop-1-ene are kept (older forms).
  - The pages use "N-nitrosamine"; the diazonium figure was changed to match.

## Organometallics (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### organometallics-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `organometallic-bonding`, `grignard-reagents`, `gilman-reagents`,
  `organolithium-reagents`, `cross-coupling`.
- **Positions taken:**
  - Course order puts Protecting groups after this chapter. So the organometallic-bonding worked
    example accepts 2.0 equivalents of Grignard reagent with a free OH (with a caveat that it wastes
    reagent), and Grignard reagents teaches the TBS silyl ether in place (TBSCl with imidazole on,
    TBAF off).
  - Grignard reagents says "reorder, then protect"; Protecting groups says protection is the answer
    a question expects. One framing should be chosen. Both pages also say extra Grignard reagent
    with a free OH gives yields that are "often poor and hard to repeat", which may be overstated.
  - The R–R (Wurtz-type) by-product formed while a Grignard reagent is made was cut from
    organometallic-bonding: the wording implied the slow SN2 the section rules out, and the real
    route is radical, at the magnesium surface. Add it back with that mechanism if wanted.
  - The reactivity table orders Zn before Cu by electronegativity and calls the order "rough at the
    gentle end"; in practice cuprates are often more reactive than organozinc reagents.
  - Grignard reagents uses a two-ether, 8-electron picture of RMgX; the Schlenk equilibrium,
    aggregates, hydrocarbon solvents with donor additives and Weinreb chelate stability on warming
    are not mentioned.
  - Gilman reagents explains 1,4-addition by hard/soft (the Cu(III) path is a marked aside);
    "cooling does not switch a Grignard to 1,4" is a teaching rule for simple enones. The PCC
    (Babler–Dauben) transposition was removed from the worked example because the course never
    teaches it.
  - Organolithium reagents: the diisopropyl ketone case (iPrMgBr reduces or enolizes, iPrLi adds)
    is classic but not checked against a source; "smaller and more reactive" simplifies (RLi is
    aggregated). LDA is called a lithium amide, not an organolithium.
  - Cross-coupling teaches the halide order I > OTf > Br >> Cl, with a note that Br ≈ OTf (or Br
    faster) with many ligands; the audit suggested I > Br ≈ OTf. The Suzuki base is taught by the
    borate route, with the Pd–OH route shown in a fact box. Turnover is given as about 50 at
    2 mol %.

## Acids & Bases (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### acids-bases-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `bronsted`, `conjugate`, `pka`, `acidity-factors`, `lewis-acids`, plus one line on
  `nucleophiles` and the shared `molecules.js` and `interactive-bank.js`.
- **Positions taken:**
  - Water is pKa 15.7 and hydronium −1.7 (the course convention), with a note on every page that
    many sources give 14.0 and 0 because of how the solvent water is counted. The pka page's
    "ethanol + hydroxide, neither side clearly favored (K about 0.5)" depends on this: with 14 the
    left side is clearly favored.
  - Values that vary by source are kept as the course has them: HCl about −7, NH₃ 38 (sources
    35–41), diisopropylamine 36, the HI/HF gap about 13 units.
  - Brønsted acids/bases teaches pKa far enough (building on Resonance) to grade which side an
    equilibrium favors; the pKa page then covers Ka, the scale, how far and which base to choose.
    Acetic acid + NH₃ is "about 3 × 10⁴ to one" on every page.
  - Conjugate acids/bases defines "weak base" by chloride, so acetate is called a "moderate
    base". General chemistry usually calls acetate a weak base.
  - Factors affecting acidity grades resonance as the reason carboxylic acids beat alcohols (the
    inductive view is shown beside it), and atom size/polarizability as the main reason HX
    acidity rises down a group (bond strength second).
  - In 4-hydroxybutan-2-one the hydroxyl oxygen is taught as more basic than the C=O oxygen
    (conjugate acids about −2 against −7). The interactive item that keyed the C=O oxygen as the
    site protonated by strong acid was removed, and the molecule's hover notes were changed to
    match; gas-phase data and the acid-catalysis convention point the other way, so the author
    should pick one answer for the whole site.
  - Lewis acids/bases gives both conventions on whether HCl counts as a Lewis acid (nothing graded
    depends on it), draws the TiCl₄–acetone adduct as a simple 1:1 five-coordinate complex (real
    ones are often 1:2 or dimeric), and separates "acid/base" from "nucleophile/electrophile" as
    how far versus how fast, a simplification. The Nucleophiles page now says the line between
    "base" and "nucleophile" is not strict (an alkene taking the H of HBr is called a nucleophile).

## Spectroscopy (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### spectroscopy-conventions: explanations and values the pages grade by
- **Status:** pending review.
- **Where:** `ir`, `h-nmr`, `c-nmr`, `mass-spec`.
- **Positions taken:**
  - IR: an ester's C=O sits above a ketone's because oxygen's σ pull slightly outweighs its
    donation (the usual course explanation, a simplification). Ring strain raising C=O is
    explained by rehybridization; some texts credit coupling with the ring bonds. The ring
    angles in the figure are flat-polygon corners; measured angles (about 116°, 109°, 93°) are
    unverified. C–D at 2100–2200 and primary amide N–H near 3350/3180 should be checked against
    a reference.
  - ¹H NMR: alcohol O–H is given as 2–5 ppm (some tables give about 0.5–5); cis/trans J as
    6–12 and 12–18 Hz (other tables 6–14 and 11–18); the para-disubstituted ring is described as
    "two 2H signals that each look like a doublet" without naming AA′BB′. C–H next to oxygen is
    3.3–4.5 and next to a halogen 2.2–4.5 (CH₃I 2.2 to CH₃F 4.3). Splitting that row gave the
    halogen row a new flashcard.
  - ¹³C NMR: "quaternary" is used in the loose NMR sense (a carbon with no hydrogens), with the
    strict meaning beside it. The alkyne carbon's shift is explained with the textbook
    circulating-π picture. 3,3-Dimethylbutan-2-one shifts (214/44/26/25) match SDBS.
  - Mass spectrometry: the ion at 91 is taught as largely tropylium without claiming whether
    the rearrangement happens before or after the hydrogen is lost (gas-phase studies favor
    before). The McLafferty figure uses six single-barbed arrows; some courses grade a
    three-arrow shorthand. The common-losses row for CO (28) now names phenols. Spectrum bar
    heights are illustrative, not NIST values.

## Alcohols, Ethers & Related Chemistry (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### alcohols-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `alcohol-reactions`, `ether-chemistry`, `epoxides`, plus the shared `molecules.js`
  and the click-button styling fixed in `aldehydes-ketones` and `markovnikov`.
- **Positions taken:**
  - SOCl₂ without pyridine (SNi) is drawn as delivery of the chlorine to the same face. Current
    evidence points to an intimate ion pair, and clean retention depends on the solvent.
  - A secondary alcohol with HX is graded as SN1 with the stereocenter largely racemized; the
    evidence is a mix of SN1 and SN2.
  - The PBr₃ worked example uses 3,3-dimethylbutan-2-ol (matching the Carbocations page) and says
    PBr₃ avoids a free cation, which is why the skeleton is kept. On this crowded secondary carbon
    some rearrangement may still happen in practice; the author may prefer 3-methylbutan-2-ol.
  - Ether cleavage: a secondary carbon paired with a methyl or primary carbon is taught as losing
    to SN2 at the smaller carbon; SN1/SN2 mixtures are mentioned only when both carbons are
    secondary. The 18-crown-6 cavity is given as about 2.7 Å (sources quote about 2.6–3.2 Å).
  - Epoxides keep the usual heading "base-catalyzed" although the nucleophile is used up
    ("base-promoted"). Acid opening between a primary and a secondary carbon is taught as a weak
    preference where mixtures can form.

## Aromatic Chemistry (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### aromatic-conventions: explanations and values the pages grade by
- **Status:** pending review.
- **Where:** `aromaticity`, `eas`, `directing-effects`, plus `ochem/mechanisms/eas.html`.
- **Positions taken:**
  - Aromaticity: benzene's extra stability is taught as 36 kcal/mol (the heats-of-hydrogenation
    value; other estimates exist). Cyclobutadiene is "first observed trapped in frozen argon a
    few degrees above absolute zero" (usually cited at about 8 K) and is drawn with the simple
    square-diradical model, not the rectangular singlet. The COT tub figure uses an idealized
    geometry. Chlorophyll is called a porphyrin; strictly it is a chlorin.
  - EAS: sulfonation is taught with SO₃ as the electrophile, with HSO₃⁺ named as the convention
    some books use. Friedel–Crafts alkylation with a primary halide is drawn as the usual primary
    cation and hydride shift, with the stricter AlCl₃-complex account beside it (propylbenzene as
    the minor product from direct attack). The first step is rate-determining in "nearly every"
    EAS reaction; the isotope-effect exceptions are not named.
  - Directing effects: the m-xylene nitration split (about 86:14 for C4:C2 from memory) is given
    without a number; the toluene (25×) and chlorobenzene (30×) relative nitration rates are the
    classic values but were not checked against a source; no rate factor is given for phenol or
    aniline bromination. Much of the para product in aniline nitration is put down to free
    aniline, with the anilinium ion giving mostly meta and some para (Ridd's work). The strength
    ranking of –OR, –CN and –SO₃H in the table is a course convention. Cl₂/FeCl₃ on
    acetophenone is taught as ring chlorination (in practice α-chlorination competes). Some
    compounds use common rather than preferred IUPAC names (3-chloroacetophenone,
    4-methylanisole, m-bromonitrobenzene).

## Oxidation & Reduction (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### redox-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `oxidation-states`, `alcohol-oxidation`, `carbonyl-reduction`, plus wording on
  `aldehyde-oxidation`, `cross-coupling` and `nucleophilic-addition`.
- **Positions taken:**
  - Oxidation levels: "rung" is used for the count of bonds to O, N or halogen and is tied to the
    "oxidation level" named in Functional group priority; "oxidation state" is the signed number.
    C–I is scored +1 by convention, though iodine is only slightly more electronegative than
    carbon. PCC is given as Cr(VI) → Cr(III). Cross-coupling now calls its metal count the same
    bookkeeping as the carbon count.
  - Oxidizing alcohols: in the chromate-ester step, water is drawn removing the hydrogen (to match
    Oxidizing an aldehyde); some sources show an oxygen on chromium doing it. DMP is called
    "nearly neutral", though it releases acetic acid and is often buffered. Distilling the
    aldehyde out of a Jones oxidation is not mentioned as a way to stop early. Tertiary alcohols
    are taught as "not oxidized"; in strong acid they may dehydrate instead.
  - Reducing carbonyls: DIBAL-H is explained by the Al-bound tetrahedral intermediate holding
    together at −78 °C (some texts say only "bulky, less reactive"). NaBH₄ with a carboxylic acid
    is simplified to "not reduced" (it gives H₂ and acyloxyborohydrides). The Clemmensen
    mechanism is described as not well understood and is not drawn with arrows.

## Substitution & Elimination (Phase 2)

Each item below is pending review. The page teaches the stated position, and a person should
confirm it.

### subst-elim-conventions: explanations and wording the pages grade by
- **Status:** pending review.
- **Where:** `sn2`, `sn1`, `e2`, `e1`, `substrate-effects` (notes pages), the SN2, SN1, E2 and E1
  mechanism pages, and the Substrate & solvent effects lesson.
- **Positions taken:**
  - SN2: a vinyl or aryl halide is taught as unreactive because the backside path lies in the plane
    of the molecule and runs into the rest of it, and an sp² carbon cannot invert (the older "screened
    by the π electrons" reason was dropped).
  - SN1: the product is graded "racemic, or largely racemic", with the split given as about 55:45 to
    70:30 toward inversion (ion pairs). The common-ion effect is taught as a general test, though its
    size depends on the cation. The tertiary/methyl rate gap is "a million or more" (larger in formic
    acid).
  - E2: stereospecific examples use phenyl-style names rather than IUPAC 2013 benzene-parent names.
    "The same geometric logic governs anti additions" is kept from the old page and is loose.
  - E1: a β-deuterium leaves E1's rate "almost unchanged" (matching E2); with many deuteriums
    (fully deuterated tert-butyl) the rate falls about 2.4-fold. The departing leaving group is still
    listed as a possible base.
  - Heat favoring elimination is taught with product (and transition-state) particle counts and
    entropy, the convention courses grade; strictly the selectivity is kinetic (activation entropy).
  - Substrate & solvent effects: DBU is described as used mainly as a base for elimination (measured
    nucleophilicity is high); azide in acetone is a textbook convention (NaN₃ dissolves poorly in
    pure acetone); the azide-in-water product mix is qualitative; the stereochemistry of secondary
    tosylate solvolysis is not stated; the 3° "SN1 (slow)" cell with a strong nucleophile differs
    between published charts; a claim that a protic solvent pushes secondary SN2/E2 toward E2 was
    removed as unverified.

## Sequencing and new pericyclic and carbene topics (site audit 2026-10, W9)

Each item below is pending review. The pages teach the stated position, and a person should
confirm it.

### w9-order: the October 2026 chapter order
- **Status:** pending review.
- **Where:** `ochem/assets/curriculum.js`; reasoning in `docs/site-audit-notes/w9.md`.
- **Positions taken:**
  - Only organometallic bonding and Grignard reagents moved before Carbonyl Chemistry, as their own
    chapter after Alcohols, Ethers & Related Chemistry. Organolithiums, cuprates and cross-coupling
    stay after the acid derivatives (chapter renamed "Organolithiums, Cuprates & Cross-Coupling").
  - The Grignard section now introduces C=O addition itself (two arrows, then a workup) and the
    ester double addition (add, re-form the C=O, lose ethoxide), the way Wade and Klein do before
    their carbonyl chapters. The nitrile row and the Weinreb amide stay, with one-line pointers to
    Nitriles and to Nucleophilic acyl substitution. An instructor may prefer to move the Weinreb
    amide out of this chapter.
  - IR and mass spectrometry are a chapter of their own right after Alkenes & Alkynes. Their
    examples still use acid chlorides, anhydrides, aromatic rings and phenol by name (named in
    Foundations); conjugation lowering a C=O band is defined in place; tropylium and the acylium ion
    are explained in place with one-line pointers to Aromatic Chemistry.
  - Aromatic Chemistry follows Conjugation. Friedel–Crafts acylation then Clemmensen or
    Wolff–Kishner reduction is taught by what the reductions do, with a pointer to Reducing
    carbonyls for how.

### w9-carbenes: cyclopropanation
- **Status:** pending review.
- **Where:** `cyclopropanation` notes, lesson, bank and figures.
- **Positions taken:**
  - Singlet vs triplet carbenes at intro level: the stereospecific additions are the singlet's; a
    triplet "adds in two steps and loses the alkene's geometry".
  - Chloroform's acidity is explained by the three chlorines' inductive pull; no pKa is given
    (values differ widely by solvent).
  - Free methylene from diazomethane and light is described as also inserting into C–H bonds; its
    stereochemistry cell reads "syn, but C–H insertion competes".
  - Cyclopropane strain 27.6 kcal/mol, the figure the Cyclohexanes section already uses.

### w9-pericyclic: electrocyclic and sigmatropic reactions
- **Status:** pending review.
- **Where:** `electrocyclic-sigmatropic` notes, lesson, bank and figures.
- **Positions taken:**
  - (2E,4Z,6E)-octa-2,4,6-triene gives cis-5,6-dimethylcyclohexa-1,3-diene with heat and the trans
    isomer with light (the textbook example; photochemical runs give mixtures in practice, which the
    page does not mention).
  - The in/out shortcut (both out or both in: dis gives cis, con gives trans; one in, one out: the
    reverse) and its use backwards for ring openings; trans-3,4-dimethylcyclobutene opens to the
    (2E,4E) diene because outward rotation is less crowded (torquoselectivity is not named).
  - HOMO end-lobe phases drawn from Hückel coefficients (diene ψ2: 0.60, 0.37, −0.37, −0.60; triene
    ψ3: 0.52, 0.23, −0.42, −0.42, 0.23, 0.52).
  - Cope of 3-methylhexa-1,5-diene gives mainly (E)-hepta-1,5-diene through a chair with the methyl
    equatorial; no reaction temperatures are given. The Claisen rearrangement is "effectively
    irreversible" because a C=O replaces a C=C.
  - Woodward and Hoffmann, 1965; Hoffmann shared the 1981 Nobel Prize in Chemistry (with Fukui).

## Tools upgrade (2026-10, U-Ochem)

### tools-u-ochem: positions the upgraded tools take
- **Status:** pending review. Full list with file pointers in `docs/tools-upgrade-notes/ochem.md` under
  "For accuracy review".
- **Positions taken:**
  - Reaction Predictor meter: each factor's existing "argues for" line is drawn as a pull on SN1/SN2/E1/E2
    (full weight, half for "mildly"/"either", quarter for room temperature's "slightly"); the product
    shares are the existing rounded bands. A pathway the substrate rules out (no beta H, no backside, no
    cation) is drawn struck through with that reason. The E2 arrows take the H from the most substituted
    beta carbon, or the least with a bulky base (Zaitsev/Hofmann as the tool already states).
  - Resonance overlay: the charge shown is a plain average over the forms found, said so on screen; real
    weighting favors major contributors, and the tool has no energies to weight them by.
  - Conformations: the A-values and the 1.6 kcal/mol extra 1,3-diaxial term are the tool's existing table,
    now also drawn as a bar; the challenge relies on them to say which chair is more stable.
  - 3D viewer "Predict the shape" asks a bond angle only where the model's geometry is the textbook value
    (CH₄ 109.5, NH₃ 107, H₂O 104.5, BF₃/ethene/formaldehyde/CH₃⁺ 120, linear 180, PCl₅/SF₆ smallest 90).

## Tools accuracy review (2026-10)

### tools-review-13diaxial: the flat 1.6 kcal/mol syn-axial surcharge
- **Status:** open, owner decision. `chairEnergy()` in `ochem/assets/tools/conformations.js` adds 1.6 kcal/mol for
  any two axial groups 1,3 to each other, whatever they are. Measured Me/Me syn-axial is about 3.7 kcal/mol
  (cis-1,3-dimethylcyclohexane diaxial chair ≈ 5.4 above diequatorial); a pair like F/F is far less. The
  direction of every chair comparison the tool asks is unaffected, so the number is kept and labelled "rough
  flat estimate" on screen. Options: per-pair values for Me/Me (3.7) and drop the term for small groups, or keep.
- Source: Eliel and Wilen, Stereochemistry of Organic Compounds, ch. 11; OpenStax Organic Chemistry 4.8.

### tools-review-dihalide: A-values miss trans-1,2-dihalide diaxial preference
- **Status:** handled in the challenge (vicinal dihalide rings not drawn). The explorer can still build
  trans-1,2-dibromo and will call diequatorial better, which is not true in nonpolar solvents. Consider a note
  on that preset if one is added.

### tools-review-roadmap-offmap: decoy exclusion list
- **Status:** judgment call, review the list. `REACTS_OFF_MAP` in `reagent-roadmap.js` names reagents that react
  with a group even though the map has no edge for it, so they are never offered as "not a step from here".
  It is hand-written from standard reactivity (acid-base with strong bases, EAS on activated/deactivated rings,
  E2 on 2° halides, epoxide openings, diol oxidations). If the map gains edges, entries can go.

### tools-audit-2026-10-ir-fingerprint: drawn IR fingerprint is illustrative
- **Status:** decide whether to keep. The Spectroscopy lab now draws a seeded, illustrative pattern below
  1500 cm⁻¹ (labelled "fingerprint region (illustrative pattern)" on every chart, and explained under "Every
  band, in a table") plus real-position C–H bends, overtones and acid dimer bands. The marked bands are still
  the tabulated data. Options: keep; replace the pattern with measured band lists per compound (for example
  from SDBS or NIST); or drop it. The accuracy reviewer's fixes (no strong fake band at 1000–1300 without a
  C–O, capped depth, label on every chart) are in.

### tools-audit-2026-10-styrene-geminal: styrene =CH₂ drawn as doublets
- **Status:** simplification kept and stated in the notes. Each terminal vinyl H is really a dd (about 1 Hz
  geminal); the tool draws a d and says the small splitting is ignored.

### tools-audit-2026-10-arrow-pulse: which arrow ends pulse
- **Status:** review the rule if a pulse looks wrong. After a source is picked, the arrow pusher pulses atoms
  and bonds that can receive electrons (`destinations()` in `chem-core.js`: cations, open octets, δ+ atoms and
  carbons holding a halogen, acidic or β-hydrogens, a sigma bond only onto its own ends); the resonance
  explorer pulses conjugated bonds and the electronegative end of a pi bond (`resTargets()` in
  `resonance.js`). It is a nudge, never grading: every tap still works.

### tools-review-2026-11-sn1-e1-split: 2-bromobutane in hot water called "mostly E1"
- **Status:** open (the reaction predictor was marked LEAVE in `docs/tool-review/ochem.md`, so it is unchanged).
- **What the tool says:** 2-bromobutane + H₂O, heat: "mostly E1, about 70%, some SN1".
- **Why it is arguable:** heat raises the elimination share, but in the measured solvolyses substitution stays
  the major product: t-butyl chloride in aqueous ethanol goes from 17% to 36% alkene between room temperature and
  65 °C, and 2-chloro-2-methylbutane in 80% ethanol from 33% to 40% (Hughes and Ingold data, summarized at
  masterorganicchemistry.com, "SN1/SN2/E1/E2: the temperature"). Water is a better nucleophile-solvent for SN1
  than aqueous ethanol, so a secondary bromide in water should give mostly 2-butanol. Many course flowcharts do
  teach "weak base plus heat means E1".
- **Options:** say "a mixture; heat raises E1, but SN1 (2-butanol) is usually still the larger part"; or keep the
  flowchart answer and add that sentence as the caveat.

### tools-review-2026-11-neopentyl: neopentyl bromide in hot water called "No reaction"
- **Status:** open (reaction predictor unchanged, as above).
- **Why it is arguable:** SN2 is blocked by the tert-butyl group and a 1° cation does not form, so it is very
  slow, but with enough heat and time in a nucleophilic solvent it ionizes with a concerted methyl shift and gives
  rearranged tertiary products (LibreTexts, Organic Chemistry I (Cortes) 14.6, "SN1 reactions and rearrangements
  involving primary substrates").
- **Suggested wording:** "Very slow. If forced, it rearranges (a methyl shift) to tert-amyl products."

### tools-review-2026-11-oh-band: alcohol O–H band redrawn (decided)
- **Status:** decided and applied (`irBands()` in `ochem/assets/tools/spectroscopy.js`). A hydrogen-bonded
  alcohol O–H is drawn broad and rounded, about 3200 to 3550 cm⁻¹ with a flat floor, not as a V (OpenStax
  Organic Chemistry 17.11: hydrogen-bonded alcohols give "a broader absorption in the 3300 to 3400 cm–1 range";
  free O–H is sharp near 3600). The acid O–H stays broader still (2500 to 3300).

### tools-review-2026-11-hybrid-weights: the drawn hybrids and conjugate bases are qualitative
- **Status:** pending review. The resonance explorer's hybrid gives a large δ to an atom a major form charges
  and a small δ to one only a minor form charges; the acid/base comparator's conjugate bases glow more strongly
  where most of the charge sits (phenoxide and enolate oxygens 70%, shared over the rest). These are pictures of
  "mostly here, some there", not computed charges, and the screens say so in words.

## Synthesis Trainer (2026-10-27)

The trainer (`ochem/tools/synthesis.html`) walks the Reagent Roadmap's graph, so its verdicts inherit the roadmap's
simplifications. Points for a person, from the build's accuracy pass:

### synth-e2-regio: 2° halide E2 always gives the Zaitsev alkene on a problem's skeleton
`rx2-e2` lists NaOEt (Zaitsev) and notes that KOC(CH₃)₃ shifts toward the less substituted alkene, but the trainer
treats the step as giving one molecule: on the butane skeleton, 2-bromobutane gives but-2-ene. So a student who wants
but-1-ene from 2-bromobutane with a bulky base cannot get it, and "butane to butan-1-amine" style detours are judged
dead ends although a 5-step bulky-base route exists. No curated problem's shortest route depends on it. Fix would be a
separate roadmap edge for the bulky base on a 2° halide (`map` to the less substituted pattern).
- **Status:** decided (ochem review, 2026-10-27).
- **Decided:** no separate bulky-base edge. On a 2° halide KOC(CH₃)₃ gives only a modest shift: Brown (1956)
  found 2-bromobutane with KOtBu gives about 53:47 but-1-ene to but-2-ene, still a mixture, so it is no way to
  make the terminal alkene. The trainer keeps treating the step as Zaitsev. Applied in the `rx2-e2` `regio`
  string in `ochem/assets/tools/reagent-roadmap-data.js`, which now says so.

### synth-dead-diol: a 1,2-diol is a dead end
The course has no periodate cleavage or pinacol rearrangement, so OsO₄ on any alkene is offered as a dead end ("the
Reagent Roadmap has no reaction that takes a 1,2-diol on"). True of the course; confirm the course does not want
NaIO₄ cleavage added.

### synth-ether-final: joining steps only end a route
Williamson, esterification and acylation are treated as last steps only (the roadmap's `final`). Cleaving an ether back
with HI is in the roadmap but a route through an ether is never offered. Confirm that is the intended teaching.

### synth-mixtures: Hg²⁺ hydration of pent-2-yne
Shown as "pentan-2-one and pentan-3-one (a mixture)" and drawn as pentan-2-one only. Fine as a dead-end display;
change the drawing if the owner prefers no structure for a mixture.

## Conformation Lab, tools v2 (2026-11-17)

The rebuild (`docs/tools-v2-conformations-brief.md`) kept every number the old tool had. Points for a person, from
its accuracy pass:

### conf-v2-butane-eclipsed: 3.6 or 3.8 kcal/mol for butane's CH₃ over H eclipsed shape
The preset's curve says 3.6 kcal/mol at 120° and 240° (Wade, Carey: about 15 kJ/mol). OpenStax and McMurry print
16 kJ/mol (3.8), which is also what the tool's own builder formula gives (1.4 + 1.4 + 1.0), so butane built by hand
in "Build your own molecule" reads 3.8 where the preset reads 3.6. A comment in `conformations.js` still says the
formula "reproduces butane exactly". No question's right answer changes (the barrier question uses 4.6).
- **Status:** open, owner decision: keep 3.6, or move the preset to 3.8 to match OpenStax and the builder.

### conf-v2-eclipsed-wording: CH₃ eclipsing H is called torsional strain only
The cause line says "Bonds eclipsed: torsional strain" at butane's 120° and at propane's peaks. McMurry calls a
CH₃/H eclipsing interaction "mostly torsional strain"; some texts add a small steric part. Steric strain is named
only where two non-hydrogen groups are within 60° of each other.
- **Status:** open, low risk.

### conf-v2-glycol: "hydrogen bond" on ethylene glycol's gauche shape
The picture draws a dotted line between the two OH groups at 60° and the cause line says "OH groups close: hydrogen
bond". The note behind "?" already says the same orbital effect as in 1,2-difluoroethane also favors gauche. Some
computational work argues the intramolecular contact is too bent to count as a true hydrogen bond and that the
gauche effect is the main cause. If the owner prefers, both molecules can say "gauche effect".
- **Status:** open.

### conf-v2-flip-path: the ring flip is drawn without the twist
The flip goes chair, half chair, boat, half chair, chair (one end swings down, then the other swings up), never
through a flat ring. The real low point between the half chairs is the twist boat (about 5.5 kcal/mol above the
chair); the plain boat (about 7) is the top of a small hump between two twist boats. The picture shows the plain
boat and the sheet behind "?" says the twist is left out. The half chair is drawn with five ring carbons in a plane.
New numbers on the page: half chair "about 10 to 11", boat "about 7", twist boat "about 5.5" kcal/mol (OpenStax
Organic Chemistry 4.5).
- **Status:** open; add the twist if the owner wants the path exact.

### conf-v2-halogens: "they repel" for two halogens or two OH groups
For Cl, Br, F, OH and OMe pairs the picture and the cause line say the groups "repel" (crowding plus dipoles)
instead of "steric strain", which is kept for carbon groups. For 1,2-difluoroethane and ethylene glycol no
repulsion is drawn at gauche at all, since gauche is their lowest shape; it is drawn only when the two groups
eclipse.
- **Status:** open, low risk.

### conf-v2-vicinal: neighboring ring groups pay a flat 0.9 kcal/mol gauche cost when one is a carbon group
`chairEnergy()` adds 0.9 kcal/mol for two groups on neighboring ring carbons, unless both are axial, when at least
one of them is a carbon group (CH₃, Et, iPr, tBu, Ph). 0.9 is the measured CH₃/CH₃ value (OpenStax Organic
Chemistry 4.8) and a flat estimate for the other carbon pairs (labelled so in the term table). Two heteroatom
groups (F, Cl, Br, OH, OMe) are not costed and not drawn as strained; the term table says "two polar neighbors,
not estimated here (dipoles and hydrogen bonds decide)", and the drill's feedback says "by A-values" (review
recheck 3: tab 1 teaches that F/F and OH/OH prefer gauche). So trans-1,2 dihalides and diols read diequatorial
"no strain", which is what A-values alone say; see also "tools-review-dihalide". The chair that wins is the same
as without the term for every ring the drill draws (unit tested).
- **Status:** open, owner decision: per-pair values, or leave.

### conf-v2-fluorine: F's A-value is 0.25
The tool had 0.15; the lessons print 0.25 (`ochem/notes/axial-equatorial.html`). The tool now uses 0.25. Published
values run from about 0.15 to 0.4.
- **Status:** decided for the owner in review round 1; reverse by changing `SUBS.F.a` and the unit test.


## Resonance, tools v2 (2026-11-18)

The rebuild (`docs/tools-v2-resonance-brief.md`) keeps the engine (`ochem/assets/resonance-engine.js`) and every count
it gives. Points for a person, from the accuracy check of the new picture and words:

### res-v2-benzyl: the two benzyl cation forms with the ring whole are called major
The engine's rules (octets, number of charges, like charges side by side, electronegativity) tie all five benzyl
cation forms: each has one carbon at six electrons and one + on carbon. The tool breaks the tie the way most texts
draw it: a form that keeps the benzene ring as three alternating double bonds (the two with + on CH₂) is major, the
three with + on a ring carbon (ortho, para) are minor, "ring not aromatic". The real molecule then shows δ+ large on
CH₂ and small on the ring carbons. The same tie break counts "equally good" forms in Which is more stabilized?, which
changes one reason, not a winner: benzyl against allyl cation is still the benzyl cation, now by "How far it spreads"
(4 atoms against 2) instead of "Equivalent contributors" (5 against 2). Phenoxide and benzene do not change (their
ring-whole forms were already the best, or all of them).
- **Status:** open, owner decision: keep the tie break, or call all five equal as the old tool did.

### res-v2-shares: no numbers for how much each form contributes
Major and minor forms are ranked, never weighted: the forms row draws a minor form smaller, and the real molecule's
glow is large where a major form puts a charge and small where only a minor one does. A share is printed only where
every form is equally good, where the plain average is exact by symmetry (−½ on each oxygen of acetate, −⅔ on each
oxygen of carbonate and nitrate, +½ on each end of the allyl cation). The old "Where the charge sits" panel printed a
plain average over the forms found for every species (for example −1/2 on the enolate's O and CH₂), which overstates
the minor form; it is gone. Amide resonance's "about 40% C–N double bond character" is in the lessons, not here.
- **Status:** open, low risk.

### res-v2-held: a first push that gives an atom ten electrons is held
A lone pair pushed into a bond to an atom that already has eight electrons (the O⁻ lone pair into C–O in acetate) is
held with an amber ring and "10 e⁻" until a second push moves a π bond away from that atom; the cause line says
"move a π bond off C". On paper both arrows are drawn together; the hold is the order a student draws them in, not a
step the molecule takes. The "?" sheet says so ("the first arrow is held until then").
- **Status:** decided for the owner, low risk.

### res-v2-negligible: legal structures that are not counted
A push the engine accepts that leaves an atom with fewer electrons than a counted form (for example acetate's C=O π
bond pushed onto carbon: O at six electrons) is drawn and named "negligible form" with the short atom's count; it is
not in the forms row. This is the engine's own line (`contributors()`: fewest atoms short of an octet, then charge
separation within two of the least), unchanged.
- **Status:** open, low risk.

## Arrow Pusher, tools v2 (2026-11-18)

Brief: `docs/tools-v2-arrow-pusher-brief.md`. The engine (chem-core), the challenges, their checking and the quiz are
unchanged; these are the points the rebuild added.

### ap-v2-positions: atoms move after a step, as a sketch
After a real step the pieces (atoms still held together by bonds that existed before and after) slide: a new bond pulls
its partner to a bond's length, a leaving group drifts to about twice a bond's length. Only translations: no angle
changes, so SN2's backside attack and inversion, and the trigonal to tetrahedral change at a carbonyl carbon, are not
drawn. "?" says so.
- **Status:** decided for the owner. A reviewer may want the inversion drawn for SN2 (a later separate tool?).

### ap-v2-held: the first arrow of a concerted step is held
Hydroxide onto the carbon of bromoethane leaves C at 10 e⁻; the push is held (amber ring) until a bond to C breaks in the
same step. The same for a base onto a proton (H at 4 e⁻). On paper both arrows are drawn together; the hold is the
order the student draws them in. A completion is searched up to three more arrows from bonds at the over full atom.
- **Status:** decided for the owner, low risk.

### ap-v2-markovnikov: which end of a π bond attacks
chem-core bonds the end of a π bond nearer the target. The tool draws HBr beside the CH₂ end (the textbook arrow then
gives the secondary cation) and, when the student grabs the π stick clearly nearer one end, attacks with that end, so
the anti-Markovnikov push is possible and gets the "1° C⁺: rarely forms" note.
- **Status:** decided for the owner.

### ap-range: the mechanism library (2026-12-07, `docs/tools-v2-arrow-pusher-brief.md` "Range")
28 types, 204 problems made from templates (`ochem/assets/tools/arrow-pusher-mechs.js`). Points a chemist may want to
look at; each is said in the tool where it applies:
- **Metals left out.** "H⁻" stands for NaBH₄ or LiAlH₄, "CH₃⁻" for CH₃MgBr (Addition to C=O), as many textbooks draw
  them; the board cannot draw a metal as an atom. Hydroboration, oxymercuration and ozonolysis are not included for
  the same reason; radical mechanisms are not included (fishhook arrows move one electron, the board moves pairs).
- **One resonance form drawn.** The arenium ion (EAS), the allylic and oxocarbenium cations show one form; the long
  text says the + is shared. Vinyl cations (HX + alkyne) are drawn as on Klein's and Wade's pages.
- **Ortho and para.** Toluene and anisole are attacked para in the drawing; nitration of toluene gives more ortho than
  para. The takeaway says "directs ortho and para; para is drawn". A reviewer may prefer an ortho example as well.
- **E2 regiochemistry.** Small alkoxides take the H that gives the more substituted alkene (Zaitsev); tert-butoxide
  the least hindered (Hofmann). Anti periplanar geometry is not drawn (2D sketch).
- **Imine and acetal formation, Fischer esterification, Wittig** are not in this round (each is six or more steps
  with several proton transfers); they would fit the same template form if wanted.
- **Status:** decided for the owner; sources in the brief's Accuracy list.

### ap-depth: a pool per mechanism type (2026-12-16, `docs/tools-v2-arrow-pusher-brief.md` "Depth")
1,591 problems, 19 to 231 per type, made from wider tables by rules in `ochem/assets/tools/arrow-pusher-mechs.js`.
The ochem accuracy review (2026-12-17) answered each point from the textbooks:
- **Secondary SN2.** Isopropyl and sec-butyl halides do SN2 only with I⁻, Br⁻, CN⁻, N₃⁻, HS⁻, CH₃S⁻ (polar aprotic
  solvent implied, not drawn). Review: NaCN in DMSO on a 2° halide gives mainly SN2 (Wade, Klein). Kept.
- **Isobutyl (β branched primary) halides** do SN2 only with the same weakly basic nucleophiles: with HO⁻ or an
  alkoxide they give mostly E2 (isobutyl bromide and ethoxide, about 60% 2-methylpropene; Solomons, Wade). Fixed
  2026-12-17 (`sn2ok`).
- **Cyanide as a Michael donor** (1,4 to methyl vinyl ketone, ethyl vinyl ketone, pent-3-en-2-one, mesityl oxide,
  methyl acrylate; never to an aldehyde, which takes it 1,2). Review: real (hydrocyanation of methyl vinyl ketone and
  mesityl oxide). Kept; "conjugate addition" is the exact word for cyanide.
- **Isopropyl cation for Friedel–Crafts** (from 2-propanol in H₂SO₄): drawn as textbooks draw it. Halobenzenes are
  only nitrated (they do alkylate; leaving them out is optional). Kept.
- **Phenol nitration:** left out (2026-12-17). Textbooks nitrate phenol with dilute HNO₃ alone; mixed acid oxidizes it.
- **Hemiketals from ketones:** the mechanism is right; the equilibrium lies on the ketone's side. Fine as practice.
- **Acetone with formaldehyde** (crossed aldol): right (4-hydroxy-2-butanone); a second addition is a side issue.
- **1-Phenylethyl SN1 and E1** (a secondary benzylic cation): right (OpenStax, Klein). The "2° C⁺: borderline" note is
  not shown for a benzylic or allylic cation. 2-Bromopropane's ionization (`sn1-secondary`, the borderline case) is
  kept for Explore and Any molecule, out of the Practice decks.
- **Ring E1 and dehydration:** the endocyclic, more substituted alkene is the textbook answer, also for
  1-ethylcyclohexyl.
- **Proton sources simplified:** after LiAlH₄, a Grignard reagent or an acetylide opens an epoxide (or adds to C=O)
  the alkoxide is protonated by water or H₃O⁺ added in a second step; water would destroy these reagents (acetylide's
  conjugate acid has pKa 25 against water's 15.7). The water is drawn from the start so the proton has a source; the
  problem's take and the type's "?" say it comes in a second step. Review: acceptable as stated.
- **Left out because of the drawing:** tosylate leaving groups, Hofmann E2 of 1-methylcyclohexyl halides, allylic SN1
  (two products), vinylcyclohexane rearrangement, cyclopentanone enolates. Review: fine.
- **Status:** reviewed 2026-12-17; decided for the owner; sources in the brief's "Sources for the new substrate classes".

### ap-v2-e2: E2 without a base
`e2-butane` (Any molecule, and the Reaction Predictor's "Draw the E2" link) has no base drawn, as before: the old nudge
says "two arrows if no base is drawn", which leaves a bare H⁺. Not in Explore for that reason. A version with
hydroxide drawn would make E2 an Explore mechanism.
- **Status:** open; needs a molecule record (`molecules.js`) and a check of the old link.

### ap-v2-secondary: the 2° carbocation note
The old "Legal, but" note for a secondary carbocation ("real, but borderline") is kept in Any molecule's notes but is
not a pill in the cause line, so SN1 ionization of 2-bromopropane (an Explore mechanism) is not flagged as doubtful.
- **Status:** decided for the owner.

### ap-v2-layout: hand drawn intermediates on wide screens, placed ones on phones
Where molecules.js has a hand drawing of a state with the same atom keys (the Claisen and acyl substitution tetrahedral
intermediates) the board uses it on a wide screen. On a phone the two species start stacked and the intermediate is
placed from that (the new bond in each atom's widest gap), so the same state can look different on a phone and on a
desktop. Bonding and charges are the same.
- **Status:** decided for the owner (review round 1).

## 3D Molecule Viewer, tools v2 (2026-11-19)

Brief: `docs/tools-v2-viewer-3d-brief.md`. The geometry is the unchanged `ochem/assets/mol3d-library.js`; what is new is
that the picture now names shapes, draws one angle and reads R or S, so these points are visible to students.

### v3-v2-expanded-octet: sp³d and sp³d² for PCl₅ and SF₆
The VSEPR table (`mol3d.js`) gives PCl₅ sp³d and SF₆ sp³d², and the cause line and the Check yourself quiz say so (the
quiz has asked it since before v2). Most general chemistry courses still teach these labels; current bonding models
give d orbitals almost no part (three center four electron bonding). A note in "?" or dropping the hybridization for
five and six groups would change quiz answers (record ids `phosphorus-pentachloride:hyb`, `sulfur-hexafluoride:hyb`).
- **Status:** open; kept as before.

### v3-v2-ideal-angles: idealized angles shown as "measured"
The arc and the cause line show the angle measured from the drawn coordinates. Review round 1 (2026-11-19) found
idealized angles shown as if measured (hydronium 107°, methanol's O at 109.5° with two lone pairs, formaldehyde 119°
against 120° in "?", the chair at 109° and 109.5° on equivalent carbons, the boat at 105°). Decided for the owner:
- **Measured where a solid value exists**, now drawn: ethene H–C–H 117.4° (OpenStax Organic Chemistry 1.8);
  formaldehyde H–C–H 116.5° (microwave value; Roberts and Caserio 2.2 says 118°, so textbooks range 116 to 118°);
  hydronium H–O–H about 113° (Wikipedia, citing Tang and Oka 1999 and Bell 1973), so it is drawn flatter than ammonia;
  methanol C–O–H 108.5°, staggered; cyclopropane H–C–H 114.5° and C–H 1.08 Å (literature value quoted on the UW
  Oshkosh cyclopropane page). Ammonia and water were already measured. Recheck 1: formamide's carbon at O=C–N 124.6°
  and N–C–H 112.5° (equilibrium structure, Demaison et al.; Hirota et al. 124.7° and 112.7°; it had been drawn about
  116° and 125°, as if N and H were swapped), and dimethyl ether's C–O–C at 111.7° (the reported value; it was 111.0°).
- **Ideal where none is drawn**, labelled "ideal" on the picture and in the cause line ("tetrahedral ideal 109.5°"):
  ethane, the stereocenter, the chair and the boat (rebuilt so every angle is exactly 109.47°; the measured chair
  C–C–C is about 111°, said in its note), the methyl anion (now 109.5°, not ammonia's 107°), formamide's nitrogen, and the methyl
  carbons of methanol, acetonitrile and dimethyl ether. A built molecule is all ideal.
- **A three membered ring** says "tetrahedral, the ring squeezes it to 60°" (it said "tetrahedral 60°").
- PhET's Real against Model switch was considered and not added (no new controls; rule 6). The "?" key lists which
  angles are measured and which are ideal.
- **Hydronium (recheck 1, reworded in recheck 2):** "?" ("This atom") says, for hydronium's oxygen only: "Measured wider
  than 109.5°, though it has a lone pair. Oxygen holds electron pairs closer than nitrogen does, so the three bonding
  pairs crowd each other and spread apart, and the hydrogens, which carry most of the ion's positive charge, push each
  other away. Together these beat the lone pair's squeeze, which leaves ammonia at 107°." (Reviewer's wording; the +1
  is formal and sits mostly on the hydrogens, so the oxygen is not called "positive".) Dimethyl ether's oxygen gets its
  own line: wider than water's 104.5° though it has two lone pairs, because the methyl groups are much bigger than
  hydrogens and push each other apart.
- **For a person:** the formaldehyde value (116.5° or 118°), and a check of the hydronium and ether sentences above.
- **Status:** decided for the owner; the two points above open.

### v3-v2-back: when the H counts as "at the back"
R or S is shown only while the lowest priority group points within 35° of straight away from the viewer; outside that
the line says "turn it away to read R or S". The reading is the turn of 1, 2, 3 as drawn on screen, so it always
matches the picture (unit tested over 4000 turns, and the mirror image always reads the other letter). The usual
shortcut (H toward you: read and reverse) is not offered.
- **Status:** decided for the owner.

## Reaction Predictor, tools v2 (2026-11-19)

Brief: `docs/tools-v2-reaction-predictor-brief.md`. The decision procedure (`predict`) is the old tool's; the picture
now plays each path on a 3D sketch, so these points are visible to students.

### rp-v2-tert-weak-base: a tertiary halide with a weakly basic anion
With NaCN, NaN₃, NaSH or NaI on tert-butyl bromide or 2-bromo-2-methylbutane the tool says SN1 (E1 with heat), Klein's
convention ("nucleophile only" reagents on a tertiary carbon). Reusch's table says E2 dominates on tertiary carbons
"with most nucleophiles (even if they are weak bases)" in ordinary solvents, and cyanide in particular (pKa of HCN 9.2)
gives mostly isobutylene with tert-butyl bromide in ethanol. Changing it changes Call the path and Check yourself
answers (ids `tbubr/cn/...`, `mebubr/cn/...`).
- **Status:** open; kept as before in Explore. Since the depth round (2026-12-16) these flasks are marked contested and
  never graded (Call the path, Check yourself), for every tertiary skeleton.

### rp-v2-heat-e1: "heat makes E1 major"
With a weak nucleophile and heat the tool calls E1 the major path (now shown as 60% alkene). Real tertiary solvolysis at
moderate temperatures stays mostly substitution (83% alcohol at 25 °C for tert-butyl chloride in 80% ethanol); the "E1
major with heat" rule is the course convention. The shares say "band, not yield" in "?".
- **Status:** open; the convention kept, the share made modest.

### rp-v2-mix-numbers: the bands changed in this round
Secondary + strong base: 80% E2 (was 65), 90% on cyclohexyl, and an aprotic solvent now adds to E2 (it added to SN2)
and the verdict says so. Solvolysis: 80% substitution at room temperature (was 55%). Sources in the brief.
- **For a person:** a check of the new verdict sentence ("A polar aprotic solvent makes the base stronger still, so even
  more of it goes to E2") and the bands.
- **Status:** decided for the owner.

### rp-v2-proton-out: where the proton goes
In E1 the drawn base is the reagent when it is water, ethanol, a weak base or better, otherwise a solvent molecule
(ethanol, or DMSO in an aprotic flask). A neutral nucleophile (water, ethanol, ammonia) loses its extra H⁺ "to the
solvent": an H ball with a + badge that fades. A person may prefer a drawn solvent molecule taking it in every case.
- **Status:** decided for the owner.

### rp-v2-ring-sn2: SN2 on the cyclohexane sketch (review round 1, decided)
The ring stays still; in SN2 the nucleophile ends equatorial and the hydrogen takes the axial place bromine left (Br
up, Nu down: trans). A real ring passes through a twist and may flip after the step; the sketch shows the relaxed
product. SN1 on the ring: back face as SN2, front face retention.
- **Status:** decided for the owner.

### rp-v2-share-cap: shares capped at 95% (review round 1)
Bands are rounded to 5 and capped at 95 so a minor path always shows. Bromocyclohexane + a strong base in an aprotic
solvent is 95% E2 with or without heat (the real value, about 99%, is above the cap), so there heat does not move it.
- **Status:** decided for the owner.

## Practice depth, reaction predictor and resonance (2026-12-16)

Briefs: `docs/tools-v2-reaction-predictor-brief.md` and `docs/tools-v2-resonance-brief.md`, both "Depth".

### rp-depth-tbme-sn2: a good nucleophile on 3-bromo-2,2-dimethylbutane
SN2 at a secondary carbon beside a tert-butyl group is very slow (neopentyl-like). The tool calls NaCN, NaN₃, NaSH,
NaI, NH₃ or NaOAc on it "No reaction" (very slow) and never grades it; a strong base gives E2 (3,3-dimethylbut-1-ene
only, no SN2 minor share); a weak nucleophile gives SN1/E1 with a methyl shift. A person may prefer slow SN1 with
rearrangement in a protic solvent for the weakly basic nucleophiles.
- **Status:** decided for the owner (not graded).

### rp-depth-shift-share: both products of a shifting cation are rearranged
For 2-bromo-3-methylbutane and 3-bromo-2,2-dimethylbutane under SN1 and E1 both tray cards are rearranged products
(80/20 or 60/40, the usual bands). Real solvolyses give some unrearranged product too (the course answer is the
rearranged one).
- **Status:** decided for the owner.

### rp-depth-phenylethyl: 1-phenylethyl with a strong base
(1-Bromoethyl)benzene with NaOEt is called E2 major (styrene, about 80%) with SN2 minor, the secondary rule. A benzylic
secondary halide gives more substitution than a plain secondary one in some reports; the call (E2 major) is the course
answer.
- **Status:** open; for a person to confirm the band.

### rp-depth-acetylide: an acetylide in a protic solvent
NaC≡CH with "polar protic" is "No reaction: the solvent protonates it" (pKa about 16 against about 25). It is in the No
reaction pool, so a student meets it.
- **Status:** decided for the owner.

### res-depth-left-out: species the engine counts differently from textbooks
Not offered: acetone and acrolein (the engine never forms a C⁺–O⁻ form from a neutral carbonyl; most textbooks show it
as minor), the acylium ion and an iminium ion drawn from the O⁺ or N⁺ form (the same rule: the engine will not make the
C⁺ form from there, though it finds the N⁺ form from the C⁺ one, so the aminomethyl and methoxymethyl cations are
offered drawn from the C⁺ form), nitrobenzene and benzoate (the engine's three-arrow limit drops the forms that combine
the ring's Kekulé change with the group's), the azide ion (its two 2− forms come out minor under "electronegativity",
naming the wrong rule). A person may widen the engine (`resonance-engine.js`) and add them.
- **Status:** open.

### res-depth-alkyl: the alkyl tie break
Equal-scoring forms with the charge on carbon are ranked by alkyl groups on that carbon (sp3 carbon neighbours): the
but-2-enyl and 3-methylbut-2-enyl cations' more substituted forms are major; the but-2-enyl anion's primary form is
major. The pentadienyl ions and the cyclohexenyl ions stay equal. The cyclohexadienyl cation (an arenium ion) is not
offered: this rule would make its C1 and C5 forms major over C3, where textbooks draw three equal forms.
Where it differs from textbooks (review 2026-12-16): a textbook ranks a carbocation form by every carbon on the charged
carbon, so it would call the pentadienyl cation's C3 form secondary and major; the tool counts only sp3 carbons and
keeps the three equal (the Hückel charge is a third on C1, C3 and C5). Ranking a carbanion's forms by substitution
(the but-2-enyl anion's primary form major) is an extrapolation few textbooks state. "?" says both.
- **Status:** decided for the owner; for a person to confirm.

### res-depth-cyanomethyl: where the cyanomethyl anion's charge sits
The engine makes the N⁻ (ketenimine) form major by electronegativity, the same rule as for an enolate. Some texts
stress the carbanion form.
- **Status:** open; for a person to confirm.

### v3-depth-rs: R or S in the 3D viewer's Test yourself
Not built: the library has one stereocenter. Add chiral molecules (2-butanol, alanine, glyceraldehyde, 2-bromobutane)
with checked CIP priorities, then a drill: a random stereocenter at a random view, call R or S, the Explore reading as
the answer.
- **Status:** open (next step).

### res-depth-compare: which pairs "Which is more stabilized?" grades (review 2026-12-16)
Only a vetted order is graded (`docs/tools-v2-resonance-brief.md`, Review 1): 336 pairs. Not graded, for a person to
add if the course wants them: the substituted allylic cations against allyl (more substituted is more stable overall,
but not by resonance), benzene against the neutral donors (aromatic stabilization against donor resonance), carbonate
and bicarbonate against the carboxylates, the cyclopentadienyl anion (aromatic) against other anions, and pairs inside
a tier (acetate against formate, urea against an amide).
- **Status:** decided for the owner.

### rp-depth-dbu: DBU gives the Zaitsev alkene (review 2026-12-16)
Before the review DBU, flagged bulky, gave the Hofmann alkene like KOtBu. It now gives Zaitsev (it is used because it
does not attack carbon, and mostly gives the more substituted alkene); only KOtBu forces Hofmann. Path calls unchanged.
- **Status:** decided for the owner.

### rp-depth-allylic-alkoxide: 3-bromocyclohexene with an alkoxide (review 2026-12-16)
Called E2 major (the secondary rule), but an allylic secondary halide gives much substitution with alkoxides. Shown,
never graded, like the neopentyl forcing solvolysis (now contested too).
- **Status:** open; for a person to set the share.

### ab-v2: Acid/Base Comparator tools v2 values (2026-12-17)
Explore uses the course table (water 15.7, ethane 50; OpenStax gives methane about 60). The six new Which proton?
molecules give alcohol O–H values as approximate (lactic acid about 15, ethanolammonium and 2-mercaptoethanol about 16,
serine side chain about 13; sources vary by a unit or two) and the terminal alkyne C–H of propargyl alcohol as about
25. Amino acid values follow Lehninger (aspartic acid 1.88, 3.65, 9.60). For a person to confirm the course's numbers.
- **Status:** open (review).

### spec-v2-predicted-drills: Spectroscopy Lab drills on predicted spectra (2026-12-17)
Name the band and Read the signal also draw from 26 chain molecules whose spectra spectra-predict.js predicts. IR bands
are the functional group lookup (textbook ranges); splitting is used only where the predicted pattern is plain n + 1
(1-butyne, 1-butene, methyl acrylate, ethyl formate and N-methylacetamide are IR only). Predicted shifts are estimates
(the drills ask splitting and counts, not shifts). Explore's 1-hexyne ≡C–H shows its triplet as a 4 bond coupling across
the triple bond. For a person to spot check.
- **Status:** open (review).


### ochem-lean3-v2: Reagent Roadmap and Synthesis Trainer, tools v2 (2026-12-23)
Both tools decide nothing of their own: every road, product, regio and stereo note comes from the graph in
`reagent-roadmap-data.js` (checked by `tool-content.test.mjs`) and the molecules from the families in
`synthesis-data.js`. What a person should still look at:

1. **The molecule a road is drawn on.** Explore picks the first family with a drawable molecule at the group the
   road leaves whose own substitution pattern passes the road's `needs` (the order is butane, propane,
   2-methylpropane, cyclohexane, 1-phenylethane, benzene, then the rest), and looks the product up in the SAME
   family. So "2° alcohol → ketone" draws butan-2-ol → butanone, and "alkene + HBr" draws but-2-ene →
   2-bromobutane. The roads one skeleton cannot answer (a C–C bond made or broken, a second molecule joined, and
   the ester and ether roads the families name only in general) are written out in
   `ochem/assets/tools/reagent-roadmap-examples.js`, each with a start, the generic reagent it uses here
   ("CH₃MgBr", "CH₃COCl"), the real product and anything that leaves without being drawn ("and CHI₃", "and CO₂").
   The chemistry is the graph's; the choice of example is the tool's, and the 60-odd written rows were read once by
   the builder and checked by the tests for carbon count. **For a person to read those rows** and confirm the
   examples are the ones the course teaches.
2. **"Which way does it go?" is written out** (`reagent-roadmap-examples.js`, since the 2026-12-23 review): 123
   problems in ten kinds, each a regio or stereo call with every option an isomer of the key. Two things in it are
   for a person. **The stereoisomers of a chain are named, not drawn with wedges** ("meso-butane-2,3-diol", "(±)-
   butane-2,3-diol, racemic", "(R)-2-bromobutane"): the course's builder draws a cis double bond and a cis or trans
   pair on a ring, but it has no wedge on a chain, so those 30-odd problems ask the student to read a name. A person
   may want them drawn instead (that needs wedges in `mol-builder.js`), or dropped. And the **ortho/para keys name
   the para product with the ortho one in brackets** ("4-nitrotoluene (and 2-nitrotoluene)") and draw both: that is
   the honest answer, but it makes the key the longer option in those seven problems.
3. **Two in three "stands out by length" questions are left out of the two generated pools.** Where the chemistry
   leaves no balanced set of options, the question is kept only if its own id hashes into the quota (`hash % 3`), so
   the key is the only longest or shortest option in 24% of Name the reagent and 17% of Name the product instead of
   about 50%. This throws away real questions to keep the drills honest; a person may want a different balance.
   "Which way does it go?" is written and not filtered: its key is the only longest or shortest option in 33% of the
   123, which is what naming a stereoisomer costs (cis against trans, meso against racemic).
4. **SN1 / SN2 / E1 / E2 is taught by the map, not by a drill.** The roads carry it (a 3° halide has no SN2 road;
   each road is named for its mechanism and says what substrate it needs), and the Reaction Predictor and the Arrow
   Pusher own the competition grid with base strength and solvent. For a person to confirm that is where it belongs.
5. **The Synthesis Trainer's generated pool now runs over every family and to five steps** (795 problems). Each is
   proved on the router and replayed in the tests, but the five step routes on the smaller skeletons were not read
   one by one by a person.
6. **"Which order?" is written out** (`ochem/assets/tools/synthesis-order.js`, since the review): 104 pairs where
   both reagents really react with the start and only one order makes the target, every one of them a directing
   group trap (a halogen or an alkyl group against a meta director; KMnO₄ before or after nitration or
   halogenation; the Clemmensen reduction before or after halogenation; nitration or acetylation before reducing to
   an aniline). Two things for a person: the ortho/para steps are keyed on the **para product alone**, with the
   ortho isomer named only in the reason, which is the usual exam convention but not the whole truth; and
   bromination of acetanilide is written as Br₂ in acetic acid (no Lewis acid), which is how the course writes it
   but is not the same reagent as the Br₂, FeBr₃ in the problems beside it.
7. **Seven roads are drawn on a start the course writes as text, not a structure** (the epoxides, and the
   diazonium salt): the builder has no epoxide or diazonium drawing, so the card shows "CH₃CH–CH₂, closed by an O
   bridge". For a person to say whether those are worth drawing.
8. **Routes out of an ether or an ester, and routes that cross skeletons** (a 2° halide to a 3° halide) have no one
   molecule that can walk them, so the route tab names those steps by their groups. About four routes in ten are
   like this; the other six are walked on a real molecule throughout.
   Since the recheck: such a route is named by its groups throughout, never a real molecule followed by a step it
   cannot take.
- **Status:** open (review and recheck fixes made 2026-12-23; these eight points are for a person).
