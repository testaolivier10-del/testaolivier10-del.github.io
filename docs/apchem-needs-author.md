# AP® Chemistry: open questions for a person

Open points and contested science for human review (`docs/apchem-spec.md`). Add an entry instead
of guessing; mark it resolved with the date and the answer.

## ced-exclusions: verify the Units 3-9 exclusion statements (open, 2026-10-06)

The CED's exclusion statements for Units 1-2 were read in the CED itself. For Units 3-9 the CED
text could not be extracted (`docs/apchem-research/framework.md`, section 4), so these come from
secondary sources and memory of the 2019 CED, and need checking against the current CED PDF
(https://apcentral.collegeboard.org/media/pdf/ap-chemistry-course-and-exam-description.pdf):

- 3.7: molality, percent by mass and percent by volume calculations not assessed; colligative
  properties not assessed.
- 8.11: calculations of solubility as a function of pH not assessed (qualitative only).
- 9.8: labeling electrodes as positive or negative not assessed. (Confirmed in the CED, 9.8.A.3,
  Unit 9 review 2026-10-06.)
- 9.10: the Nernst equation is on the sheet; the exam emphasizes qualitative reasoning (sign and
  direction from Q vs 1). Is any quantitative Nernst calculation assessed?
- Any other Unit 3-9 exclusion statement the CED has that is not listed here.

Until this is resolved, authors treat every item above as excluded (`docs/apchem-authoring-guide.md`,
"Scope"). Where: `docs/apchem-ced-map.json` (`exclusions`, `exclusionsSummary`).

## ced-practices: science practice weights and skill ids (open, 2026-10-06)

The MCQ and FRQ weight ranges per practice and the skill ids 1.A-6.G come from third-party copies
of the CED table. Check them against the CED (`docs/apchem-ced-map.json`, `sciencePractices`); the
content check accepts exactly the skill ids listed there.

## teacher-review: an AP® Chemistry teacher to review the course (open)

The Beta pill and "not yet been reviewed by an AP® Chemistry teacher" stay on every page until a
teacher signs off (site rule `apchem-beta-and-report`).

## tools-premium: which trainers are free (open)

AP® Biology frees one simulator and all skills tools (apbio decision 9). Proposed for AP®
Chemistry: the particle-diagram trainer free, the other trainers and drills Premium. Owner to
confirm before the first trainer ships.

**Built 2026-10-06 (spec decision 15) with the first tool of each unit free**, as the brief for the
tools asked: free `particle-diagrams` (Unit 3), `ice-table-drills` (Unit 7), `titration-curve-reader`
(Unit 8) and the skills tool `units-sig-figs`; Premium `q-vs-k` and `buffer-drills`. To make a tool
Premium or free, add or remove `"premium": "tools"` on its `chem/data/pages.json` entry and rebuild.
Still open for the owner. Added 2026-10-20 by the same rule (spec decision 24): `periodic-trends-pes` free
(Unit 1's first tool), `equilibrium-kinetics` Premium (Unit 7 already has `ice-table-drills` free).

Also for a reviewer: the indicator ranges in the titration reader (methyl orange 3.1–4.4, methyl red
4.4–6.2, bromothymol blue 6.0–7.6, phenolphthalein 8.2–10.0, alizarin yellow R 10.1–12.0) are common
textbook values; sources differ by a few tenths, and the generator only draws curves whose
equivalence pH falls in exactly one range. **Checked 2026-10-06** (`docs/apchem-reviews/tools-exams.md`):
they match the Wikipedia/CRC table to 0.1 (phenolphthalein 8.2 or 8.3, alizarin yellow R 10.1 or
10.2). For HCl with NaOH the jump is so steep that methyl red and phenolphthalein also change within
0.1 mL of equivalence; the feedback for those two now says "not the best match" instead of "too
early/too late". The tools-premium choice stays with the owner.

## unit-1-data-values: verify reference data used in Unit 1 items (resolved, 2026-10-06)

Resolved in the Unit 1 review (`docs/apchem-reviews/u1.md`). Isotope masses and abundances for
Mg, Cl, Ga, B and Cu match the NIST atomic weights and isotopic compositions table to every digit
shown. First ionization energies (Na 496 … Cl 1251 kJ/mol), Al successive ionization energies
(577.5, 1816.7, 2744.8, 11,577, 14,842), Pauling electronegativities (0.93 … 3.16) and the period 3
radii (186 … 99 pm) are the standard CRC/textbook values. PES binding energies: Ne 84.0/4.68/2.08
match gas-phase values (870.2/48.5/21.6 eV); Na, Mg and Si agree with X-ray binding energies within
the few percent expected between solid- and gas-phase references, so they are realistic rounded
values, and every item states the values it uses. One inconsistency fixed: the PES item stimulus
gave Mg 3s as 0.74 while the notes and FRQ give 0.738; now 0.738 everywhere.

Original entry:

Unit 1 items and FRQs use rounded literature values written from memory, not looked up: PES binding
energies (Ne 84.0/4.68/2.08; Na 104/6.84/3.67/0.496; Mg 126/9.07/5.31/0.738; Si 178/15.1/10.3/1.46/0.79
MJ/mol), period 3 radii (Na 186 ... Cl 99 pm), first ionization energies, electronegativities, Al
successive ionization energies, and isotope masses/abundances (Mg, Ga, Cl, B, Cu). Every number derived
from them was recomputed by code, but the source values themselves need a check against a data table
during the Unit 1 accuracy review. Where: `chem/data/questions/{photoelectron-spectroscopy,periodic-trends,mass-spectra}.json`,
`chem/data/frq/frq-pes-sodium-magnesium.json`, `frq-copper-oxide-formula.json`.

## unit-1-frq-scope: electron affinity and the P/S ionization dip (open, 2026-10-06)

The periodic-trends notes explain the P → S ionization-energy dip by repulsion between paired 3p
electrons, and mention electron affinity qualitatively. Confirm both are within what the CED expects
for 1.7, or trim to a going-further aside.

Unit 1 review note (2026-10-06, still open): electron affinity is listed with ionization energy, radii and
electronegativity among the 1.7 periodic properties (2019 CED as recalled, and every study guide
checked), so the qualitative mention stays. The paired-electron
explanation of the P → S dip appears in the notes and lesson ideas only; no item or FRQ tests it
(chem-periodic-trends-9 cites the dip as data only). The CED text for 1.7 could not be fetched
verbatim, so the owner should still decide whether that explanation stays in the main text.
## unit2-data: values chosen for Unit 2 items (open, 2026-10-06)
## unit2-data: values chosen for Unit 2 items (resolved by the u2 review, 2026-10-06)

Resolved: checked against standard tables (Wikipedia data pages, which compile CRC and
WebElements; Shannon radii). All values are acceptable for teaching. Two differ between sources
without changing any answer: MgO melts at 2852 °C in some tables and 2825 °C in CRC, and tin's
metallic radius is listed anywhere from 140.5 to 162 pm (151 is inside that range; every value is
well above Cu 128 and Zn 134, so the bronze reasoning holds). See `docs/apchem-reviews/u2.md`.

Unit 2 items use typical textbook values, rounded, which differ slightly between sources. An
accuracy reviewer should confirm they are acceptable for teaching (none is a released-exam value):

- Bond energies (kJ/mol): H–H 436, Cl–Cl 243 (curve drawn at 243), HCl 431, HBr 366, C–C 347,
  C=C 614, C≡C 839, N–N 160, N=N 418, N≡N 945, C–O 358, C=O 745 (in a ketone-like C=O; 799 is
  the CO₂ value). Bond lengths (pm): H₂ 74, Cl₂ 199, HCl 127, HBr 141, F₂ 142 (energy 159).
- Ion-center distances (pm): NaF 231, NaCl 282, KCl 315, MgO 210, CaO 240; ionic radii (Shannon,
  6-coordinate) Na⁺ 102, K⁺ 138, Mg²⁺ 72, Ca²⁺ 100, Sr²⁺ 118, Ba²⁺ 135, F⁻ 133, Cl⁻ 181, O²⁻ 140.
  Melting points (°C): NaF 993, NaCl 801, KCl 770, MgO 2852, CaO 2613, SrO 2531, BaO 1923, KI 681.
- Metallic radii (pm): Fe 126, Cr 128, Cu 128, Zn 134, Sn 151, Ag 144, Ti 147, Al 143; small
  atoms in steels: C 77, N 71, B 84 (covalent radii). Brass/bronze hardness values (Vickers 50,
  70, 95 for annealed Cu, 70/30 brass, 93/7 bronze) are representative, not from one source.
- Measured angles: NH₃ 107°, H₂O 104.5°, SO₂ about 119°, SCl₂ about 103°; ClO₂⁻ O–Cl–O about
  111°; Cl–O lengths ClO₂⁻ 156 pm, ClO₃⁻ 149 pm, typical single bond about 170 pm.

## unit2-chlorite: VSEPR angle for ClO₂⁻ in the long FRQ (resolved by the u2 review, 2026-10-06)

Resolved: keep ClO₂⁻. The measured angle (111°, Cl–O 156 pm) is confirmed. The exam asks for
VSEPR estimates with domain reasoning, so a rubric that accepts 100° to 115° with the four-domain
argument is fair and keeps the ion's real data honest. The rubric's accept list was made consistent
with that range (it had said 105° to 112°).

`frq-chlorite-ion-structure` part (f) asks for the O–Cl–O angle in ClO₂⁻ (bent, four domains).
VSEPR's lone-pair argument predicts "slightly less than 109.5°", but the measured angle is about
111°. The rubric accepts any estimate from 100° to 115° with the four-domain reasoning, and the
sample notes the measured value. Decide whether to keep this ion or switch to a species whose
measured angle follows the simple rule (for example SCl₂, about 103°).

## unit2-expanded-octet: preferred diagrams for ClO₂⁻ and sulfate (resolved by the u2 review, 2026-10-06)

Resolved: the CED (2.6) gives the octet rule and formal charge as the criteria for choosing a
diagram, and recent scoring accepts either an all-octet or an expanded-octet diagram for period 3
oxyanions when a question does not name a criterion. The course follows that: the 2.6 notes say
both are accepted, and the FRQ part (d) now asks why "the formal-charge criterion favors" the
expanded diagram (not that it is simply "preferred"), its sample says both diagrams are valid, and
the expanded-octet remark is no longer required for the reasoning point. Part (b) still asks for
the all-octet diagram explicitly. A teacher reviewer may still confirm against the newest scoring
guidelines (teacher-review).

The course follows the formal-charge rule (formal charges nearest zero, with an expanded octet
allowed from period 3 on), so the long FRQ prefers ClO₂⁻ drawn with one Cl=O bond, and the 2.6
notes say sulfate can be drawn either way. Many chemists prefer the all-octet diagrams for
these ions (computations show little d-orbital involvement). The exam has accepted both in
recent scoring; confirm the course's wording against the current CED and scoring guidelines.

## unit2-map: concept moves made while writing Unit 2 (done, 2026-10-06; for review)

- `delocalization` ("delocalized electrons") moved from 2.6 to 2.1 (`bond-types`): metallic
  bonding in 2.1 and 2.4 needs "delocalized" before resonance in 2.6. Now depends on
  valence-electron and chemical-bond.
- "shared pair" removed as an alias of `bonding-pair` (2.5): 2.1 defines a covalent bond as a
  shared pair of electrons, which the ordering check flagged as a use of a later term.
- "melting point" stays a 3.1 concept; Unit 2 says "melting temperature" or "melts at".
## unit3-real-gas-data: model-generated PV/nRT values (resolved, 2026-10-06)

Resolved by the Unit 3 review (`docs/apchem-reviews/u3.md`). The van der Waals values were
checked against CoolProp's reference multiparameter equations of state (the NIST REFPROP
formulations fitted to measured data) and several were wrong: at 300 K the notes had CO₂ 0.718 at
50 atm (reference 0.681) and N₂ 0.972 (0.997); at 400 K the stimulus had N₂ dipping below 1
(the reference never does at 400 K) and CO₂ 0.761 at 100 atm (0.817); NH₃ at 2.000 mol/L and
450.0 K is 62.5 atm, not 62.9. The notes table, the worked example (CO₂ 38.2 atm, 0.776), the
stimulus graph (now He, Ar, CH₄, CO₂ at 350 K, where Ar shows the dip then rise that the items
need) and the NH₃ cylinder (62.5 atm, PV/nRT 0.846) now use reference values to three decimals.

## unit3-scope-checks: Unit 3 scope choices to confirm (open, 2026-10-06; reviewed 2026-10-06)

- 3.7: molality, percent by mass/volume and colligative properties are only named in a
  `going-further` aside; no item uses them (per `ced-exclusions`).
- 3.10: the notes say most solids dissolve more in hot water "though there are exceptions";
  no item tests solid solubility vs temperature. Confirm the CED expects gas-solubility trends
  (pressure, temperature) only qualitatively, as written.
- 3.11: IR wavenumber ranges (O–H 3,200-3,550; C=O 1,680-1,750; C–O 1,000-1,300 cm⁻¹) are given
  in the stimulus, not expected from memory. Confirm the CED does not expect students to
  interpret IR spectra beyond "IR excites vibrations" (the set is labelled with data given).
- 3.12-3.13: "transmittance" is named in notes and glossary but never calculated (no log), since
  logarithms are taught before 5.3.
- Particle diagrams: water around an anion is drawn with one O–H pointing at the ion (the other
  H away), around a cation with O toward the ion. Confirm this matches the CED's expected
  depiction (the CED only requires correct dipole orientation).
- Review 2026-10-06 (`docs/apchem-reviews/u3.md`): every point above was confirmed as written in
  the content (no item uses molality, percent by mass/volume, colligative properties, solid
  solubility vs temperature, a logarithm or transmittance; IR ranges are given in the stimulus;
  every water molecule in the particle diagrams faces the ion with the opposite partial charge).
  The CED's own Unit 3 exclusion text still could not be read (the PDF extraction stops at 3.1),
  so the CED-wording questions stay open with `ced-exclusions`.

## unit4-dissolving: is dissolving an ionic solid physical or chemical? (open, 2026-10-06)
## unit4-dissolving: is dissolving an ionic solid physical or chemical? (resolved, 2026-10-06, Unit 4 review)

Topic 4.4 (`physical-chemical-changes`) teaches that dissolving an ionic solid has features of both
kinds of change (strong ionic attractions broken and ion-dipole attractions formed, yet no new
substance), and asks students to justify a classification at the particle level.

**Decision: keep as written; no item keys a single label.** The CED's 4.4 essential knowledge
presents the dissolution of a salt as a process with features of both physical and chemical change
(ionic bonds broken, ion-dipole interactions formed), and the classification question is used to
elicit particle-level reasoning, not a one-word label. An item keying "physical" or "chemical"
alone would mark a defensible answer wrong. Item `chem-physical-chemical-changes-8` asks why the
case is hard to classify, which matches this. Reviewer: Unit 4 accuracy check
(`docs/apchem-reviews/u4.md`).

## unit4-reaction-type-labels: are synthesis, decomposition and replacement labels assessed? (resolved, 2026-10-06, Unit 4 review)

Topic 4.7 (`reaction-types`) classifies reactions as precipitation, acid-base and electron
transfer (with combustion), as the CED does, and mentions synthesis, decomposition and
single/double replacement as descriptive pattern names.

**Decision: the pattern names are not assessed; no item keys them.** The CED's 4.7 asks students to
classify reactions by what is transferred (precipitation, acid-base, redox) and treats combustion
as a redox example; the older synthesis/decomposition/replacement taxonomy is not in its learning
objectives or essential knowledge. The notes and glossary keep the names as shorthand (students
meet them in class), but the three items that keyed them were rewritten to test the CED
classification instead: `chem-reaction-types-4` (why combustion is electron transfer),
`-12` (acid-base replaces single replacement as a distractor; key is electron transfer only) and
`-16` (which reactions involve electron transfer, replacing "which are decompositions"; it also
shows that a decomposition need not be electron transfer).

## unit4-electron-transfer-before-4.9: "electron transfer" used in 4.7 before 4.9 (resolved, 2026-10-06, Unit 4 review)

The CED asks 4.7 to classify reactions as redox, but the map teaches "redox", "oxidation" and
"reduction" in 4.9. Topic 4.7 says "electron transfer" and points ahead to 4.9.

**Decision: keep "electron transfer" in 4.7; no pull-forward.** "Electron transfer" is the CED's
own definition of a redox reaction, so 4.7 tests the same idea; the term "redox" with oxidation
numbers arrives two topics later in the same unit, and the 4.9 notes and items use both. No 4.7
item needs oxidation numbers (they use the uncombined-to-combined clue or ion charges). Renaming
would add a circular dependency for no assessment gain.

## unit4-limiting-reactant-moved: limiting reactant now taught in 4.3 (resolved, 2026-10-06, Unit 4 review)

The `limiting-reactant` concept moved from 4.5 `stoichiometry` to 4.3 `reaction-representations`
in `docs/apchem-dependency-map.json`; `yield` (4.5) depends on both.

**Decision: confirm the move.** The CED's 4.3 has students represent reactions with particle
diagrams including a reactant in excess, which needs the limiting/excess idea; 4.5 then extends it
to masses and theoretical yield. The 4.3 notes teach it with particles first and 4.5 links back
("You met this with particles in topic 4.3"); `check-apchem-map.mjs --check` passes with this
order.

## unit5-kinetics-scope: Unit 5 choices to confirm (open, 2026-10-06)
The CED's 4.3 (representations of reactions) has students identify the excess reactant in a
particle diagram, so the `limiting-reactant` concept (aliases include "in excess") moved from 4.5
`stoichiometry` to 4.3 `reaction-representations` in `docs/apchem-dependency-map.json`, depending
on `reaction-diagram`; `yield` (4.5) now depends on both `limiting-reactant` and `stoichiometry`.
4.3 teaches it with particles; 4.5 does the gram calculations. Confirm or revert.
## unit5-kinetics-scope: Unit 5 choices to confirm (resolved, 2026-10-06)

**Resolved 2026-10-06 (Unit 5 accuracy review, `docs/apchem-reviews/u5.md`).** Evidence: the
current CED PDF (apcentral, read through a text extractor) and the equations sheet
(`docs/apchem-research/framework.md`, section 2). Unit 5 has one exclusion statement, at 5.6:
"Calculations involving the Arrhenius equation will not be assessed on the AP Exam." No other
Unit 5 exclusion was found. Answers, point by point:

- **Arrhenius:** confirmed excluded from calculation. Keep it qualitative (as now: a
  `going-further` aside in 5.5, no item calculates with it). Added to `docs/apchem-ced-map.json`
  (5.6 `exclusions`, `exclusionsSummary.verifiedUnit5`).
- **Zero order:** keep. 5.3's learning objective covers zero-, first- and second-order
  concentration-time graphs; the sheet omits the zero-order law because it is just a straight
  line ([A] vs t, slope −k). Finding k from that slope (the NH₃ set) is in scope.
- **Half-lives:** keep as is. The sheet gives only t½ = 0.693/k (first order). Second- and
  zero-order half-lives stay reasoning-only.
- **Fractional orders:** keep 0, 1, 2 only. Nothing in the CED or sheet calls for fractional
  orders, and the A ⇌ 2 B pre-equilibrium stays out.
- **Pre-equilibrium numeric item:** keep. 5.9 asks students to derive the rate law by setting the
  fast step's forward and reverse rates equal; combining k₁k₂/k₋₁ numerically (one item, worked
  in the notes first) is a direct use of that algebra, not a new skill. "Forward and reverse
  rates equal" needs only dynamic equilibrium (taught in 3.3), not a Unit 7 equilibrium constant.
- Not verified verbatim: the 5.2, 5.3 and 5.9 essential knowledge text (the extractor returned
  only the 5.6 exclusion). The answers above rest on the sheet, the CED topic list and the
  absence of any other Unit 5 exclusion; a person may still want to read those pages.
- **Pseudo-first-order (`frq-dye-fading`):** keep. The stem says [OH⁻] stays essentially
  constant, and part (f) reasons from data (doubling [OH⁻] doubles the measured constant), so no
  named concept is required; the crystal-violet fading lab in the CED's lab list uses the same
  idea.

Original questions, kept for the record:

Written for Unit 5 (`chem/data/*/` for the 11 kinetics topics); check against the CED:

- **Arrhenius equation.** Not on the equations sheet. The notes for 5.5 mention it only in a
  `going-further` aside and teach the qualitative idea (higher T or lower Ea gives a larger k);
  no item calculates with it. Confirm no quantitative Arrhenius is assessed.
- **Zero-order integrated law.** Not on the sheet, but 5.3 teaches [A]t = [A]0 − kt and the
  [A]-vs-t plot, and one set (NH₃ on hot tungsten) asks for a zero-order k from the slope.
  Confirm zero order is assessed this way.
- **Half-lives other than first order.** Only t½ = 0.693/k is calculated. Second-order halving
  times appear only as reasoning from the integrated law (one MCQ). Confirm no second- or
  zero-order half-life formula is expected.
- **Fractional orders.** Rate laws use orders 0, 1 and 2 only (the 5.2 notes say so); a
  pre-equilibrium with A ⇌ 2 B (giving order ½) was left out. Confirm.
- **Pre-equilibrium notation.** 5.9 uses k₁, k₋₁, k₂ and k = k₂k₁/k₋₁ with one numeric item on
  combining constants. Confirm a numeric item like this is within scope (it may be
  qualitative-only on the exam), and that "forward/reverse rates equal" is the wording wanted
  before Unit 7 introduces equilibrium.
- **Pseudo-first-order.** The long FRQ `frq-dye-fading` uses a large excess of OH⁻ and asks for
  k = k_obs/[OH⁻] without naming "pseudo-first-order". Confirm this is fair at this level.
## unit6-data-values: reference values used in Unit 6 (resolved 2026-10-06)

**Resolved 2026-10-06 (Unit 6 accuracy review, `docs/apchem-reviews/u6.md`):** the set is accepted.
Each ΔH°f matches the NBS/CODATA-based textbook tables to within 1 kJ/mol (checked against an
open textbook appendix and the NIST WebBook: Al₂O₃ −1675.7, Fe₂O₃ −824.2, CO −110.5, CO₂ −393.5,
H₂O(l) −285.8, H₂O(g) −241.8, NO₂ +33.2, glucose −1273.3, O₃ +142.7, C₂H₄ +52.4, SO₂ −296.8,
SO₃ −395.7 exact; CH₄ −74.8 vs −74.6, C₂H₅OH −277.7 vs −277.6, NH₃ −46.1 vs −45.9 (NIST CODATA
−45.94), NO +90.3 vs +91.3 in the newer table, +90.25 in NBS 1982). The bond enthalpies are the
common general-chemistry average set; water/ice values and ΔHfus/ΔHvap are standard. Compound Q in
`phase-change-energy` (94.10 g/mol, mp 41 °C, bp 182 °C, ΔHfus 11.3 kJ/mol) is phenol's real
data (NIST ΔfusH 11.5 kJ/mol), so it is realistic. Every item gives its values, so no key depends on
the choice of table. Original note:

Unit 6 uses one set of common textbook values throughout (checked for internal consistency by
code, not against one cited data source): ΔH°f (kJ/mol) CH₄ −74.8, C₂H₅OH(l) −277.7, CO −110.5,
CO₂ −393.5, H₂O(l) −285.8, H₂O(g) −241.8, NH₃ −46.1, NO +90.3, NO₂ +33.2, Fe₂O₃ −824.2, Al₂O₃
−1675.7, glucose −1273.3; average bond enthalpies H–H 436, C–H 413, C–C 348, C=C 614, O–H 463, O=O
495, C=O (CO₂) 799, N≡N 941, N–H 391, H–Cl 431, Cl–Cl 242, C–Cl 328, H–F 567, F–F 155; water
c = 4.18 J/(g·°C), ice 2.09, ΔHfus 6.01, ΔHvap 40.7 (at 100 °C) and 44.0 kJ/mol (at 25 °C). Tables
differ by a few kJ (e.g. C–H 411-416, C=O in CO₂ 799-805). Since every item gives its values in the
stimulus, nothing is graded against memorized data; confirm the set or swap in the owner's
preferred table. Also: the combustion ΔH of ethyne in `hess-law` uses −1300.0 kJ/mol (giving
ΔH°f +227.2, matching tables); KClO₃ decomposition is given as −78.0 kJ/mol (sources range about
−78 to −90 depending on data set; only used qualitatively).

## unit6-figures-review: Unit 6 figures not yet checked by a person (resolved 2026-10-06)

**Resolved 2026-10-06 (Unit 6 accuracy review):** all nine rendered and checked: arrow directions and
signs, level order, every printed number (678 − 862 = −184; −74.8 / −965.1 / −890.3; −110.5 + −283.0
= −393.5; ×2, ×½, reverse on −92.2). One fix: `water-heating-curve` drew the ice and steam slopes
shallower than the liquid slope, which is backward for energy on the x-axis (ice 2.09 and steam
about 2.0 J/(g·°C) vs 4.18), so those segments are now steeper and the alt/desc say why. Original
note:

Nine new SVGs in `chem/figures/` (endo-exo-energy-flow, enthalpy-diagram-pair,
thermal-contact-particles, coffee-cup-calorimeter, water-heating-curve, thermochemical-scaling,
bond-enthalpy-ladder, formation-pathway, hess-carbon-routes) were rendered and inspected by the
author only. The heating curve and ladders are labelled "not to scale" or use schematic heights.
## unit7-data: reference values used in Unit 7 items (resolved, 2026-10-06)

Unit 7 items quote approximate K and Ksp values at 25 °C (or "a certain temperature") as given data:
Kc for N2 + O2 ⇌ 2 NO ≈ 4.5 × 10⁻³¹ and H2 + Cl2 ⇌ 2 HCl ≈ 2.5 × 10³³; Kc(N2O4 ⇌ 2 NO2) = 4.6 × 10⁻³ at
298 K and about 10 at 450 K; Kc(H2 + I2 ⇌ 2 HI) = 50.0 at 450 °C; Ksp AgCl 1.8 × 10⁻¹⁰, AgBr 5.0 × 10⁻¹³,
Ag2CrO4 1.1 × 10⁻¹², CaF2 3.9 × 10⁻¹¹, PbCl2 1.7 × 10⁻⁵, BaSO4 1.1 × 10⁻¹⁰, Mg(OH)2 5.6 × 10⁻¹² (one
item instead gives a solubility of 1.1 × 10⁻⁴ M, which implies 5.3 × 10⁻¹²), Ca(OH)2 5.0 × 10⁻⁶,
SrF2 4.3 × 10⁻⁹. Literature values vary by source; every item states its value, so answers are
internally consistent. Several K values in setups (NOCl, PCl5, COCl2, CO + H2O at 1.56, the methanol
Kp of 2.5 × 10⁻³ at 500 K, the FeSCN²⁺ molar absorptivity) are invented for the problem and labeled
"at a certain temperature". Reviewer: confirm the literature-style values are acceptable as given
data, and that the cobalt chloride equilibrium is described correctly as endothermic in the forward
(blue) direction.

**Resolved 2026-10-06 (Unit 7 review, `docs/apchem-reviews/u7.md`).** Values checked: Ksp against the
LibreTexts table "Solubility Constants for Compounds at 25 °C" (AgCl 1.77 × 10⁻¹⁰, AgBr 5.35 × 10⁻¹³,
Ag₂CrO₄ 1.12 × 10⁻¹², CaF₂ 3.45 × 10⁻¹¹, PbCl₂ 1.70 × 10⁻⁵, BaSO₄ 1.08 × 10⁻¹⁰, Mg(OH)₂ 5.61 × 10⁻¹²,
Ca(OH)₂ 5.02 × 10⁻⁶, SrF₂ 4.33 × 10⁻⁹, PbI₂ 9.8 × 10⁻⁹): all item values agree to two figures except CaF₂
(3.9 vs 3.45, within the usual spread between tables; kept, since it is given data). Gas-phase K values
recomputed from standard ΔG°f at 298 K: NO 4.5 × 10⁻³¹, HCl 2.5 × 10³³, water-gas shift 1.0 × 10⁵, all match.
Kc(N₂O₄) 4.6 × 10⁻³ at 298 K is the textbook value; the k-properties temperature table said 7.1 × 10⁻³ at
298 K, inconsistent with the rest of the unit, and was changed to 4.6 × 10⁻³ (notes: "about 5 × 10⁻³").
Ag₃PO₄: the item's solubility 1.6 × 10⁻⁵ M gave Ksp 1.8 × 10⁻¹⁸, far from the tabulated 8.9 × 10⁻¹⁷;
changed to 4.3 × 10⁻⁵ M (key 9.2 × 10⁻¹⁷). Cobalt: the forward reaction
Co(H₂O)₆²⁺ + 4 Cl⁻ → CoCl₄²⁻ + 6 H₂O is endothermic (heating turns it blue, cooling pink), as stated by
the RSC practical "The equilibrium between two coloured cobalt species"
(https://edu.rsc.org/experiments/the-equilibrium-between-two-coloured-cobalt-species/1.article);
the content is correct. Invented "certain temperature" constants are acceptable as given data.

## unit7-small-x: the 5% rule (resolved, 2026-10-06)

Notes and items teach the common "5% rule" for the small-x approximation and use the quadratic formula
when it fails. The CED is understood to expect the approximation for small K; confirm the exam does not
require the quadratic formula (we teach it as the fallback and test it in two items only).

**Resolved 2026-10-06 (Unit 7 review).** The CED 7.7 knowledge statement (in `docs/apchem-ced-map.json`)
expects the small-x simplification when K is small; no exclusion mentions the quadratic formula, and
study guides (e.g. Fiveable 7.7) say exam items are built so the approximation almost always works.
Keep the current treatment: the quadratic is taught as a fallback (one worked example, items
`chem-equilibrium-concentrations-6`/`-7`) and never needed in an FRQ. Every approximation in the unit
was rechecked against the exact solution: NOCl x = 0.0100 vs 0.0097 exact (4% check), phosgene 0.0200
vs 0.0196, H₂S 1.36 × 10⁻³ vs 1.33 × 10⁻³, A ⇌ B + C 6.3 × 10⁻³ vs 6.1 × 10⁻³ (6.3%, correctly flagged
as over 5%), PbCl₂ in 0.25 M NaCl 2.7 × 10⁻⁴ (exact 2.71 × 10⁻⁴).
## unit8-values: Unit 8 conventions to confirm (partly resolved 2026-10-06, Unit 8 review)

Review (`docs/apchem-reviews/u8.md`): every Ka/Kb below is within the usual spread of 25 °C tables
(LibreTexts E1 lists HNO₂ 5.6 × 10⁻⁴, HF 6.3 × 10⁻⁴, HOCl 4.0 × 10⁻⁸, HOBr 2.8 × 10⁻⁹, HOI
3.2 × 10⁻¹¹, dichloroacetic 4.5 × 10⁻², trifluoroacetic 0.30; the rest match to two figures). Each item
states the value it uses, so no change. Indicator pKa values match supplier tables (phenolphthalein
9.3-9.4, methyl orange 3.4-3.5, thymol blue 8.9). **Resolved:** values, indicators, 8.11 kept
qualitative, grader fix. **Still open:** the pH decimal-place convention (house rule kept) and whether
the 2024 CED limits polyprotic titrations (the items stay qualitative, so no change either way).


Written for Unit 8 (`chem/data/*/` for topics 8.1-8.11); please confirm or correct:

- **pH significant figures.** Items grade pH and pKa with decimal places equal to the significant
  figures of the concentration or K (`places`), and ratios from 10^(pH − pKa) with significant
  figures equal to the exponent's decimal places. Some teachers accept one place more or less.
- **Ka/Kb values used** (25 °C, rounded to 2 significant figures): acetic acid 1.8 × 10⁻⁵, HF
  6.8 × 10⁻⁴, HNO₂ 4.0 × 10⁻⁴, HOCl 3.0 × 10⁻⁸, HOBr 2.0 × 10⁻⁹, HOI 2.3 × 10⁻¹¹, HClO₂
  1.1 × 10⁻², chloroacetic 1.4 × 10⁻³, dichloroacetic 5.5 × 10⁻², fluoroacetic 2.6 × 10⁻³,
  trifluoroacetic 0.59, formic 1.8 × 10⁻⁴, H₂PO₄⁻ 6.2 × 10⁻⁸, HCO₃⁻ 4.7 × 10⁻¹¹, HCN
  6.2 × 10⁻¹⁰, NH₃ Kb 1.8 × 10⁻⁵, CH₃NH₂ Kb 4.4 × 10⁻⁴, ethanol about 10⁻¹⁶. Literature values
  vary in the second figure; every item gives the value it uses. Kw at 0 °C (1.1 × 10⁻¹⁵) and
  50 °C (5.5 × 10⁻¹⁴) are rounded literature values.
- **Indicator pKa values** (methyl orange 3.5, bromocresol green 4.7, bromothymol blue 7.1,
  phenolphthalein 9.3, methyl red 5.0, thymol blue 8.9 for its second change) and "range ≈ pKa ± 1"
  are the textbook simplification; real ranges are listed slightly differently by suppliers.
- **8.11 kept qualitative** (ced-exclusions above): no solubility-vs-pH calculation anywhere; one
  `going-further` aside mentions that it can be done.
- **Polyprotic titrations**: items read pKa₁/pKa₂ and equivalence points from a curve and identify
  species; no polyprotic pH calculation is required (the old "polyprotic titration numerics"
  exclusion is from the pre-2019 framework; check whether the 2024 CED says anything).
- **Grader fix**: `chem/assets/chem-questions.js` `near()` used an absolute 1e-9 slack, so any
  answer below about 1e-9 was accepted for small keys (Ka, Kb, [OH⁻]). Changed to a relative
  slack; test `scripts/test/apchem-numeric-small.test.mjs`. No other copy of this function was
  found in the repo.
## unit9-data: thermodynamic values used in Unit 9 (resolved 2026-10-06, Unit 9 review)

Unit 9 items use standard values at 298 K from general tables, not from the CED (the exam gives
data in each question). Spot-check against one reference before publishing: S° (N₂ 191.6, H₂ 130.7,
NH₃ 192.8, O₂ 205.2, H₂O(l) 69.9, H₂O(g) 188.8, CO₂ 213.8, CH₄ 186.3, CaCO₃ 91.7, CaO 38.1,
H₂O₂(l) 109.6, NO 210.8), ΔG°f (C₂H₅OH(l) −174.8, CO₂ −394.4, H₂O(l) −237.1, Cu₂S −86.2,
SO₂ −300.1, Fe₂O₃ −742.2, CO −137.2), dissolution data (NH₄NO₃ +25.7 kJ/mol and +108.7 J/(mol·K);
NaCl +3.9 and +43.4; CaCl₂ −81.3 and −44.7; NH₄Cl +14.8 and +75.0) and E° values (Ag⁺ +0.80,
Cu²⁺ +0.34, Pb²⁺ −0.13, Ni²⁺ −0.25, Fe²⁺ −0.44, Zn²⁺ −0.76, Al³⁺ −1.66, Mg²⁺ −2.37). Every key
is recomputed from these numbers, so a changed value means regenerating the dependent keys.
Where: `chem/data/questions/{entropy-change,gibbs-free-energy,dissolution-free-energy,coupled-reactions,cell-potential}.json`,
`chem/data/frq/frq-*.json` (Unit 9).

**Resolved (Unit 9 review, `docs/apchem-reviews/u9.md`).** Every S° and ΔG°f above matches the
LibreTexts "T1: Standard Thermodynamic Quantities" table (NBS/NIST values); H₂O(l) is 70.0 there and
69.9 in other tables (NIST 69.95), so either is fine. The other values used (NO₂ 240.1, SO₂ 248.2,
SO₃ 256.8, diamond 2.4, Fe 27.3, C₃H₈ 270.3) also match. The dissolution data agree with ΔH°f and S°
of the solids and aqueous ions (NaCl +3.9 and +43.4, NH₄Cl +14.7 and +75.3, NH₄NO₃ ΔS° +108.7;
NH₄NO₃ +25.7 and CaCl₂ −81.3/−44.7 are the usual tabulated enthalpies of solution, within table
scatter). The E° values are the standard textbook values. Every Unit 9 numeric key, authored
mistake and FRQ number was recomputed in code from these values; all keys were right.

## unit9-atp: ATP values in coupled-reactions (resolved 2026-10-06, Unit 9 review)

The ATP item set gives ΔG = −30.5 kJ/mol for ATP hydrolysis and +13.8 kJ/mol for glucose
phosphorylation "at 37 °C and pH 7". These are the usual biochemical standard values (ΔG°′); the
actual ΔG in a cell is more negative. Is presenting them as cell-condition values acceptable for
the exam's level, or should the stem say "biochemical standard conditions"? Where:
`chem/data/questions/coupled-reactions.json` (stimulus coupled-reactions-s2).

**Resolved.** Labeled as what they are: the stimulus now says "standard free energy changes at pH 7
(the standard state biochemists use), taken here for 37 °C", every ΔG in the set is ΔG°, and the
notes add one sentence that the real ΔG in a cell is more negative. Keys unchanged (−16.7 kJ/mol;
K = 6.5 × 10² at 310 K, which treats ΔG°′ as ΔG° at 310 K: fine for the exam's level).

## unit9-exclusions-applied: how Unit 9 handles the reported exclusions (partly resolved 2026-10-06)

Pending `ced-exclusions`: no Unit 9 item asks for an electrode's sign (9.8), and every Nernst item
is qualitative (direction of E from Q, concentration cells). The notes for 9.8 and 9.10 mention
electrode signs and one worked Nernst number only inside `going-further` asides. If the CED allows
quantitative Nernst, add numeric items to `nernst-equation`.

**Partly resolved (Unit 9 review).** Read in the current CED PDF: 9.8.A.3 has the exclusion
statement "Labeling an electrode as positive or negative will not be assessed on the AP Exam", so
the 9.8 handling is confirmed (the notes' aside now says so). For 9.10, EKs 9.10.A.1-A.3 are all
qualitative (direction and size of E relative to E° from Q, E = 0 at Q = K, concentration cells);
the rest of the 9.10 page (any EK or exclusion on algorithmic Nernst calculations) could not be
extracted, so the qualitative-only choice stays until someone reads that page.

## score-cutoffs: the composite cut-offs for the estimated score (resolved, 2026-10-06, tools-exams review)

Was 75 / 60 / 45 / 30, our own guess. Now **72 / 58 / 42 / 27** out of 100 (5, 4, 3, 2; below 27 is 1),
in `CUTS` (`chem/assets/pages/score.js`) and `band()` (`chem/assets/pages/exams.js`), held equal by
`scripts/test/apchem-exams.test.mjs`. Sources: the cut-offs reported for the 2014 exam, the first in
the current format, which is also scored 50/50 to a composite of 100 (a "2014 AP Chemistry Exam
Results" handout on studylib.net: 5 = 72, 4 = 58, 3 = 42, 2 = 27); the same numbers are used by Omni,
Test Ninjas and num8ers (which attributes them to 2025). Other calculators run lower (RemNote 65 /
53 / 40 / 27, everycalculators 70 / 60 / 48 / 35). Recent score distributions (College Board,
2022-2025: 15-18% 5s, 75-78% 3+) give more 5s than 2014 (about 10%), so the real 5 line is probably
at or a little below 72; the page says so and still calls the result an estimate. Revisit if the
College Board releases a newer scoring worksheet.

## phase3-findings: unit content issues seen while building Phase 3 (resolved 2026-10-06, except the Phase 4 accuracy check)

Not fixed (unit content files were out of scope); for the unit owners:
- `check-apchem-map.mjs --check` with every unit published fails on
  `chem-ionic-solids-*` explanation text: "toward the electrodes" (2.3) uses `electrode`, taught in 9.8.
- `check-site.mjs` with every unit published reports "neighbours"/"neighbouring" (British spelling)
  in real-gases, solids-properties and the Unit 3 and 5 sheets, four notes meta descriptions that
  point back or end mid-sentence (bond-enthalpies, electron-configuration, equilibrium-intro,
  heat-transfer), and two FRQ titles too long for the title pattern (frq-dye-fading,
  frq-phosgene-ice). They also show up on the Unit 3 practice test page, which reuses bank items.
- Accuracy check (Phase 4) should cover `chem/data/exams/items.json` (32 items) and
  `chem/data/justify/*.json` (37 prompts).

Resolved 2026-10-06 (launch-review pass): the 2.3 explanation now says the ions move "toward the
oppositely charged ends of the circuit" (no `electrode`); every British spelling in `chem/data` unit
content (neighbour, labelled, favour, cancelled, grey, favourite: 31 source files) is American;
the four notes pages have hand-written descriptions in `chem/data/descriptions.json`; the FRQ titles
are now "Tracking a fading dye by absorbance" and "Equilibrium in a decomposing gas". `check-site`
and `check-apchem-map --check` pass with every unit published. The exam items and justify prompts
are with the exams agent.

## trends-radii: which radius set for the p-block metals (open, 2026-10-27)

The radius table uses 12-coordinate metallic radii for Ga, In, Sn, Tl, Pb and Bi (Teatum, Gschneidner and Waber via
the mendeleev package), which give In 158 < Sn 163 and Tl 160 < Pb 170 < Bi 178, against the across-a-period trend.
Other sets also break it there (Pyykkö covalent: In 142, Sn 140; Tl 144, Pb 144, Bi 151). The tool now grays those
five out on the radius table with a note; the values themselves are unchanged. Decide whether to keep them grayed,
switch the p-block to one covalent set, or drop them from the radius view.

## ice-hi-k: the H₂ + I₂ constant (resolved, 2026-10-27)

The HI context uses K<sub>c</sub> = 54.3 at 430 °C (703 K). Source: R. Chang, *Chemistry*, 9th ed.
(McGraw-Hill), Example 14.9 (H₂ and I₂ heated at 430 °C, K<sub>c</sub> = 54.3 at this
temperature); the same value and temperature appear in course notes
built on that text, and the Scilab textbook companion for the 9th edition (FOSSEE, book 884,
Example 14.9) uses K<sub>c</sub> = 54.3. It agrees with the other common figures, which are at
nearby temperatures: K ≈ 54 to 55 at 698 to 700 K, and about 50 at 448 °C (K falls as T rises,
since the forward reaction is exothermic). Only the constant and its temperature are used; the
drill's amounts are generated, not taken from the example. The problem text names 430 °C.

## units-read-beaker: reading a beaker to one estimated digit (closed, 2026-11-18)

The Units and significant figures tool (Explore, tab 2; `docs/tools-v2-units-sig-figs-brief.md`) first poured the
same water from a 50 mL graduated cylinder (marks every 1 mL) into a 50 mL beaker (marks every 10 mL) and read the
beaker to the ones place. Many lab manuals say beaker marks are only approximate (about ±5%) and should not be used
to measure at all.

**Resolution (review round 1, decided for the owner, logged in `docs/tools-v2-owner-log.md`):** no beaker is read.
The coarse vessel is now a second 50 mL graduated cylinder with marks only every 10 mL, as the UW–Madison reading
pages compare cylinders with different marks. The same water reads 33.7 mL in the fine cylinder and 34 mL in the
coarse one, so the point (finer marks, more real digits) stands without asking whether a beaker may be read. "?"
adds one line: to measure a volume use a graduated cylinder (or a pipet or buret); a beaker's marks are only
approximate. A real 50 mL cylinder is marked every 1 mL; the coarse one is a teaching picture of coarser marks.

Still open, on purpose: a reading's uncertainty. Texts differ (half the smallest division, or one tenth of it, or
"± 1 in the estimated digit"), and the AP® Chemistry exam does not ask for one. Decide whether "?" should give one
convention.

## ice-explore-n2o4: the N₂O₄ constant and the drawn steps in the ICE tables Explore (open, 2026-11-23)

The ICE tables tool's Explore (tools v2, `docs/tools-v2-chem-ice-tables-brief.md`) draws two real reactions. H₂ + I₂ ⇌
2HI uses the drill's K<sub>c</sub> = 54.3 at 430 °C (ice-hi-k above). N₂O₄ ⇌ 2NO₂ uses K<sub>p</sub> = 0.146 at
298.15 K from NBS ΔG°f (NO₂ 51.31, N₂O₄ 97.89 kJ/mol), the value the Equilibrium and kinetics tool already uses, so
the course's flasks agree. Two points for a person:
1. Many textbooks quote K<sub>c</sub> = 4.63 × 10⁻³ at 25 °C for this reaction, while the same NBS data give
   K<sub>c</sub> = K<sub>p</sub>/(RT) ≈ 6.0 × 10⁻³ (and other tables give K<sub>p</sub> 0.11 to 0.15). The tool shows
   K<sub>p</sub> with pressures in atm, which avoids stating a K<sub>c</sub>; confirm 0.146 (or pick one table for the
   course and change both tools).
2. The flask holds whole molecules (0.025 M or 0.025 atm each), so x moves in steps and the equilibrium step gives
   Q = 53.8 (HI, K 54.3) and Q = 0.145 (N₂O₄ from 15 molecules at 0.375 atm, K 0.146), within 1%; the exact x (0.2753 M, 0.1002 atm) rounds to the
   drawn step at three significant figures, and "?" says so. The validator checks both. Confirm this is an
   acceptable teaching simplification (the alternative is a continuous x with fractional molecules, which the
   drawn counts could not match).

## buffer-explore: the Buffers tool's meter, drop and range (open, 2026-11-24)

The Buffers tool's Explore (tools v2, `docs/tools-v2-chem-buffers-brief.md`) drops 1.0 mL of 1.0 M HCl or NaOH into a
100 mL buffer (5 or 10 mmol each of CH₃COOH and CH₃COO⁻, or of NH₄⁺ and NH₃) and into 100 mL of water, one particle per
mmol. Points for a person:
1. **What the meter reads.** While both forms are there in a ratio from 1 : 10 to 10 : 1 the meter shows the
   Henderson-Hasselbalch pH; elsewhere (a form almost or fully gone, past capacity, water) the exact pH from the charge
   balance with water and the volume after the drops. Inside the range the two differ by under 0.01 (the validator
   checks every drop), but at equal amounts, at 5 mmol of each (0.050 M), the exact pH is pK<sub>a</sub> + 0.0003 for
   acetic acid (4.74504), which rounds to 4.75 against pK<sub>a</sub> 4.74, and 9.25496 for ammonia, which rounds to
   9.25 against 9.26 (at 10 mmol of each both round to pK<sub>a</sub>). The tool therefore shows the exam's
   method there, so "pH = pK<sub>a</sub>" reads true; "?" states the rule. Confirm, or prefer the exact pH everywhere
   with three decimals.
2. **The drop.** "One squeeze" is 1.0 mL, larger than a real drop (about 0.05 mL); it keeps one particle = 1 mmol and
   still counts the added volume. Confirm the wording ("squeeze", "drop") is acceptable.
3. **The buffer range.** The green band on the buffer meter is pK<sub>a</sub> ± 1 (ratio 1 : 10 to 10 : 1), the usual
   textbook convention; the CED itself only says a buffer works best when the ratio is near 1. Confirm the band.
4. **Values.** K<sub>a</sub>(CH₃COOH) = 1.8 × 10⁻⁵ and K<sub>b</sub>(NH₃) = 1.8 × 10⁻⁵ (the drill's, unit8-values);
   K<sub>w</sub> = 1.0 × 10⁻¹⁴ at 25 °C. That both are 1.8 × 10⁻⁵ is true, not a typo.

## qk-explore: the constants and the whole particles in the Q vs K Explore (open, 2026-11-24)

The Q vs K tool's Explore (tools v2, `docs/tools-v2-chem-q-vs-k-brief.md`) draws two reactions in a cylinder with a
piston. Points for a person:
1. CaCO₃(s) ⇌ CaO(s) + CO₂(g) uses K<sub>p</sub> = P(CO₂) = 0.22 atm at 800 °C: the classic dissociation table gives
   168 mm Hg (0.221 atm) and Baker 1962 (J. Chem. Soc. 464; log P(atm) = 7.079 − 8308/T) gives 0.218 atm. Textbook
   problems quote other values (1.16, 1.2 atm at 800 °C appear in made-up problems); the 298 K NBS ΔH° and ΔS°
   extrapolated give about 0.5 atm, which ignores the heat capacities. Confirm 0.22.
2. A + B ⇌ AB with K<sub>c</sub> = 2.5 is made up, as the exam's particle diagrams are. Confirm a generic reaction is
   right here (a real one would be, for example, PCl₃ + Cl₂ ⇌ PCl₅, with large molecules that crowd a phone).
3. The cylinder holds whole particles, so the reaction runs one event at a time and stops at the counts nearest K
   (within 20% of K at every volume from the start, checked). Measured in review round 1 by a seeded random walk of
   single changes: A + B about 16% of changes run no whole event (single piston steps 31%; 13% stop with Q more than
   20% from K), CaCO₃ about 16%, almost all because a solid ran out. The cause line then says why ("1 more AB
   overshoots", "no CaCO₃ left"). A real mixture would shift by a fraction of a particle. Confirm this is an acceptable
   teaching simplification; each press adds three particles of a gas so most changes run at least one event.
4. CaCO₃ and CaO are drawn as lumps that turn into each other one formula unit per CO₂; the lumps stand for amounts of
   solid, not single formula units of a crystal. "?" says pure solids are left out of Q because their concentration is
   fixed.

## titration-explore: pH ≈ pKa and the rounded particles in the Titration curve reader Explore (open, 2026-12-18)

1. At half-equivalence the exact pH (charge balance with water) is 4.75 for 0.100 M acetic acid and 9.25 for 0.100 M
   ammonia, while pKa is 4.74 (CH₃COOH, Ka 1.8 × 10⁻⁵) and 9.26 (NH₄⁺, from Kb 1.8 × 10⁻⁵). The tool shows both and says
   "pH 4.75 ≈ pKa 4.74"; the drill grades pKa within 0.15. Confirm "≈" is the wording you want (no concentration makes
   the two equal to two decimals).
2. The magnifier draws ten analyte particles (0.25 mmol each). A particle turns only once a whole particle's worth has
   reacted (floor), and any titrant left over shows as at least one particle (ceiling), so 26.00 mL shows one OH⁻ for
   0.10 mmol. "?" says the picture rounds.
3. The flash where a drop lands near the endpoint uses the indicator colour of the pH 1 mL further on (a stand in for
   the local excess before the swirl mixes it). A teaching picture, not a computed local pH.

## trends-explore: noble gas sizes, the pull estimate and the dips pool in the Periodic trends Explore (open, 2026-12-18)

1. Noble gases have no bonded radius in the data, so their atoms are drawn at their period's halogen size with no edge
   (He at H's), labelled "no bonded radius". Pyykkö's single-bond radii for He to Kr exist (46, 67, 96, 117 pm) but would
   show Ne larger than F, against the trend the tool teaches. Confirm the halogen size stand in.
2. The pull arrow's width follows (Z − core electrons) / r², the course's rough effective nuclear charge over the
   radius squared. It ignores shielding within a shell. Confirm this estimate is fine to draw.
3. The dips kind of Test yourself has 15 distinct problems (five real dips, each as "why" or "rank three" with either
   neighbour). As → Se (944 → 941 kJ/mol) was added as the period 4 paired electron dip. Confirm adding it, and that the
   bounded pool is acceptable.
4. A problem code (`?seed=`) made before 2026-12-18 for the dips kind opens a different dips problem now (the rank form
   draws one more random number).
5. (2026-12-19, review fix) Covalent radii switched from Pyykkö 2009 to Cordero 2008 (one set where O 66 > F 57 and
   Ge 120 > As 119 pm; carbon's sp³ value, 76). Cordero has its own flat spots: Ge, Se and Br are all 120 pm, As 119
   (so As → Se rises by 1 pm) and Te 138 < I 139. Explore's cause line calls those "exception: compare the data" and the
   quiz never asks them (3% gap rule). Cl is 102 pm in the tool and 99 pm in the periodic trends notes (half the Cl₂
   bond length); the notes, `frq-sulfide-chloride-ions` (Cl 99 vs S 103 pm) and one periodic-trends question ("186 to
   99 pm") use the older values, which still show the same trend. Both are real covalent radii. Confirm the set, or
   pick one set for the course content and the tool.
   **Resolved 2026-12-21 (owner):** one set, the tool's. The notes, questions and FRQs now quote the tool's radii
   (Cl 102, S 105, Si 111, P 107, C 76, Sn 163 pm); see the spec decisions log, 2026-12-21.
6. (2026-12-19) Explore names these exceptions with a reason: Al/Ga radius, ionization energy and electronegativity
   and Si/Ge electronegativity ("ten 3d electrons in its core … shield poorly, so Ga pulls harder"); Ca/Ga ionization
   energy (new 4p subshell, like Be/B); Al/Ca ionization energy (Al's lone 3p electron is easier to remove). Confirm
   the wording.

## particles-explore: drawn counts and the new practice kinds in Particle diagrams (open, 2026-12-18)

1. (Changed 2026-12-19, review fix.) Acids draws ten molecules at 0.10 M and follows the AP drawing convention that
   Test yourself uses: a weak acid shows mostly HA and at least one ion pair, so the picture shows that it ionizes
   (`ApChemMath.particles.weakPairs`: the nearest whole number, but never zero). HF (7.9%) draws 1 of 10, which is
   about right; acetic acid (1.3%, about 1 in 75) also draws 1 of 10, and the cause line and "?" say the drawing
   exaggerates the share and give the real percent. Confirm the convention and the wording.
2. Ion sizes in Dissolve follow ionic radii but no smaller than 13 px so the charge label fits (Al³⁺ is drawn larger
   than scale); "?" says not to scale. Only the four water molecules touching each ion are drawn.
3. (Reworded 2026-12-19 to describe the code.) The acid practice keys a weak acid as one ion pair in N particles
   (N = 4, 6 or 8), the AP convention. For every weak acid here one pair in N overstates the real ionization (for
   example 1 in 4 for 0.50 M HCN, 0.0035% ionized); the explanation gives the real percent to two significant figures
   and says the picture only shows that the acid ionizes slightly. The generator drops a picture only when one pair
   in N would understate the ionization (percent above 100/N, where two or more pairs would be closer); no acid and
   concentration in `acid-strength` reaches that today (the validator checks it). Check the eleven acids and their
   concentrations.
4. New kind "Salts in water" (`salts-in-water`): FeCl₃ and AlCl₃ are drawn as simple ions although both hydrolyse; the
   question is only about the ratio of ions. Na₂S was left out (sulfide reacts with water almost completely).
5. Problem codes (`?seed=`) made before 2026-12-18 for the ions in water and acid kinds open different problems of the
   same kind now (the generators draw more choices).


## eqk-v2: the Equilibrium and kinetics rebuild (open, 2026-12-21)

Tools v2 build, lean group 2 (`docs/tools-v2-chem-equilibrium-kinetics-brief.md`). For the accuracy check:
1. **Rate tab tail.** The energy graph is the Maxwell-Boltzmann distribution of molecular kinetic energy
   (`ApChemMath.eqk.mb`), and the share past Ea is `mbAbove` (the area), as CED 5.5 frames it ("the area beyond the
   activation energy"). Simple collision theory would use the collision energy along the line of centres
   (share e^(−Ea/RT)); the two differ by a factor near √(Ea/RT) (about 5 here). The tool only quotes the molecular
   share and its ratios, and never a rate factor. N₂O₄'s forward Ea (65 kJ/mol) and the catalyst's 6 kJ/mol drop stay
   illustrative (the old data note). The tail is drawn magnified by a power of ten, rescaled when the knob is let go.
2. **Whole molecules.** Shift draws 26 (N₂O₄) or 38 (HI) molecules at 0.008 M each. After a change the drawing settles
   on the whole-molecule step nearest the exact equilibrium; when that step's Q is more than 6% from K the cause line
   says "nearest whole molecule" instead of "≈ K" (for example N₂O₄ at 365 K: Q 0.291, K 0.335). For HI a 60 K change
   moves K by about 15%, less than one molecule's worth: the cause line says so.
3. **Predict the shift, drill only reactions.** ΔH° from NBS 1982 (see `sources.drill` in the data). These problems
   name no temperature: the concentrations shown are at equilibrium and define K (K = Q of the shown mixture), so no
   K is claimed for a temperature. N₂O₄ and HI keep the model's K at a named temperature (within 0.8% of the
   three-figure mixture's Q).
4. **Rates right after a change** use collision reasoning (more of a reactant: the forward rate rises at once, the
   reverse rate has not changed yet), as AP® answers do; it assumes each rate depends on the concentrations of its own
   reactants. CaCO₃ ⇌ CaO + CO₂ when squeezed: only the reverse rate rises (the forward reaction starts from a solid);
   adding or removing a solid has no rate step at all (surface area would change the rates).
5. **Fixed from the old drill:** squeezing or expanding H₂ + I₂ ⇌ 2 HI was keyed "Q changes; K stays the same"; with
   Δn = 0 Q does not change, so it is now keyed "Neither Q nor K changes".
6. **Energy diagrams** use a hypothetical X + Y → Z (and A + B → C through I) with levels in multiples of 5 kJ/mol.
   In the two-step form the step with the larger activation energy is also the higher peak, so the two common
   readings of "rate-determining step" agree.
7. **Collision energies** use a hypothetical gas with a low Ea (6 to about 30 kJ/mol) so that 3% to 20% of 100 to 400
   molecules reach it; the bars are the distribution's shares rounded to whole molecules (largest remainder).
8. Old problem codes (`?seed=`) open a problem of the same tool, but not the same numbers (the generator now varies the
   temperature, amounts, the size of each change and the reaction).

## ice-drill-n2o4-small-k: the N₂O₄ small K range in the ICE drill (closed 2026-12-22)

The drill's `dinitrogen-tetroxide` context (K<sub>c</sub>) asks small K problems with K<sub>c</sub> between 10⁻⁶·⁵ and
10⁻⁴·² "at this temperature". With ΔH° = +57.2 kJ/mol, K<sub>c</sub> that small needs roughly −40 °C or colder, where
N₂O₄ at 0.05 to 0.5 M is not a gas. The Explore flask and the Equilibrium and kinetics tool use the real constant
(K<sub>p</sub> 0.146 at 25 °C). Options: keep (the problems name no temperature), or move the small K problems to
another reaction. Unchanged in this round (the item ids and the kind stay); found during the lean group 2 depth check.

Closed by the independent review (`docs/tools-v2-reviews/chem-lean2-review-2026-12-22.md`, must fix 3): physically
wrong (K<sub>c</sub> 10⁻⁶·⁵ to 10⁻⁴·² needs about −64 to −24 °C; N₂O₄ freezes at −11 °C). `Ksmall` is now [−2.85, −2.45]
(K<sub>c</sub> 0.0014 to 0.0035, the Explore model's 280 to about 290 K); ids and kinds kept, depth floors still met.

Still open, not blocking (same review): N₂O₄ concentrations in general. Explore at 280 K holds 0.15 M N₂O₄ (about
3.5 atm), above N₂O₄'s vapor pressure there, and the drill's 300 K mixtures at 0.1 M are similar. This is textbook
practice (ideal gas mixtures); a person may want lower amounts or a note in "?".

## chem-lean3-v2: the Buffer calculations tool (open, 2026-12-23)

The new tool `chem/tools/buffer-calculations.html` (`docs/tools-v2-chem-buffer-drills-brief.md`; model
`ApChemMath.bufcalc`). Points for a person:
1. **pKa as written.** Every Henderson-Hasselbalch pH in Explore uses pKa rounded to two decimals (4.74 for acetic acid),
   so 15 CH₃COO⁻ : 7 CH₃COOH reads 5.07 where the full-precision pKa (4.7447) gives 5.0757 → 5.08. Test yourself keys use
   the full value and accept both (pH within 0.02). Confirm.
2. **Half-equivalence reads pKa exactly.** Halfway shows pH = pKa 4.74 at 12.50 mL (HH with equal amounts), while the
   exact pH there (0.0333 M of each) is 4.7451 → 4.75, which the Titration curve reader shows as "pH 4.75 ≈ pKa 4.74"
   (titration-explore point 1). The curve drawn is the exact one; the dot sits at the method's pH (under 0.03 apart).
   Confirm the two tools may word this differently, or ask for "≈" here too.
3. **Where HH stops.** Outside 1 : 10 to 10 : 1 (Halfway one particle from the start, ratio 1 : 19; one before
   equivalence, 19 : 1) the screen shows the exact pH (charge balance with water) and says "ratio past 1 : 10: exact pH".
   Exactly at capacity (Moles first, one form gone, nothing left over) it shows a weak acid or base alone (quadratic).
4. **Amphiprotic pairs.** H₂PO₄⁻ / HPO₄²⁻ and HCO₃⁻ / CO₃²⁻ appear only in pH, added acid or base (inside the range) and
   choose problems: past capacity their acid form would itself take H₃O⁺ (to H₃PO₄, H₂CO₃), and a solution of NaH₂PO₄ or
   NaHCO₃ alone is not a weak acid, so no capacity, titration or Explore past-capacity use. The validator enforces it.
5. **Capacity exceeded.** The pH comes from the leftover strong acid or base over the total volume, ignoring the weak
   conjugate's own contribution; kept only where that is within 0.02 of the exact pH, and never within 10% of the
   capacity (where both readings would be defensible).
6. **Choose a buffer** keys the pair whose pKa is nearest the target (the next one at least 0.5 farther, the best within
   pKa ± 1). Real choices also weigh concentration, toxicity (HCN / CN⁻ is on the list) and compatibility; problems say
   only "best buffer". Mixing equal-concentration solutions assumes additive volumes (100.0 mL total).
7. **Read the curve.** The "read" half-equivalence problems list meter readings from the exact curve (two decimals);
   pKa is the reading at half-equivalence (kept within 0.03 of the true pKa) and K comes from it (within 10% of the
   pair's value). Strong-ish acids (chloroacetic, HF) at low concentration are filtered out where the reading drifts.
8. **Values.** The Unit 8 list (unit8-values): HF 6.8 × 10⁻⁴, HNO₂ 4.0 × 10⁻⁴, HOCl 3.0 × 10⁻⁸, HOBr 2.0 × 10⁻⁹,
   ClCH₂COOH 1.4 × 10⁻³, HCN 6.2 × 10⁻¹⁰, HCO₃⁻ 4.7 × 10⁻¹¹, H₂PO₄⁻ 6.2 × 10⁻⁸, formic 1.8 × 10⁻⁴, acetic 1.8 × 10⁻⁵,
   NH₃ K<sub>b</sub> 1.8 × 10⁻⁵, CH₃NH₂ K<sub>b</sub> 4.4 × 10⁻⁴ (some 25 °C tables differ in the second figure; each
   problem states the value it uses).
9. **Tolerances.** Moles, volumes and concentrations: two units in the third figure, widened by the gap to the same
   answer worked from pKa as written (or from a three-figure equivalence volume); pH and pKa within 0.02; ratios and K
   within 3%. Some teachers grade more strictly.
