# Practice depth audit: live tools v2 tools (2026-12-16)

Branch `claude/tools-v2-all` (`/home/claude/wt-int`), read only. 52 live tools (water pollution flagship plus the 51
integrated rows of `docs/tools-v2-pipeline.md`); the arrow pusher is skipped (being fixed separately), so 51 audited.

How counted. Most AP tools run Test yourself through the course drill (`T.drill`) over the tool's model
(`<course>/assets/tools/math/<slug>.js` `generate(rng, ctx, type)`), with contexts from `<course>/data/tools/<slug>.json`.
I loaded each model through the course's own validator loader (`scripts/lib/<course>-tool-checks/_shared.mjs`
`runtime()`), drew 400 seeds per kind exactly as the drill does (pick a context that allows the kind, then generate),
and counted distinct problems with option order, distractor choice, hints and solutions removed (so a reshuffle or a
different wrong option is not a new problem). Kinds that came out small were rerun with 2000 seeds to confirm the cap.
"Stories" is the number of different problem sentences once numbers are blanked out (a numeric drill can be large in
problems and still have one story). AP Bio skills tools were drawn through `ApBioProblems.generate[kind]`; chem drills
through `ApChemMath.{ice,buffer,qk,units}.generate`. Ochem, A&P and NREMT have no generator: pools were counted from the
arrays and data the code draws from. Explore is free play on sliders in every tool unless a picker is noted.

Threshold: a skill a student drills is thin when any kind has fewer than about 20 distinct problems.

## Every live tool

| Tool | Unlimited? (why) | Kinds in Test yourself: distinct problems (stories) | Verdict |
|---|---|---|---|
| APES water pollution | no: flagship concept, a few well chosen cases | chain 21, DO change 330, thermal 12, sewage 118, load 72 | OK for a concept |
| AP Bio osmosis | no: one concept, cases are enough | predict, then run (seeded challenge on 3 systems) + 5 stimulus Qs | OK for a concept |
| AP Bio Simpson diversity | yes: D calculation drill | calculate D: generated, 400/400 per habitat (3 habitats); build a community: fixed challenges | OK |
| AP Bio water potential | yes: Ψ calculation drill | plant cell 400/400; zero crossing 219 (1 story each) | OK (one story per kind) |
| Ochem conformations | yes: Newman and chair analysis | where on the curve: 7 molecules x 6 angles = 42; more stable chair: 8 groups, 1 or 2 groups, positions and up/down (hundreds); check yourself generated | OK |
| AP Bio energy flow | partly: 10% rule math is a drill | 5 fixed stimulus questions + 1 fixed mini FRQ | thin (calc part) |
| AP Bio Hardy Weinberg | yes: HW calculation drill | counts 400/400 (2 ctx), recessive 400/400 (2 ctx); set the alleles: 5 fixed targets | OK |
| AP Bio enzyme activity | no: how factors change rate, a concept | predict, then change (challenges) + 5 stimulus Qs | OK for a concept |
| A&P graphs | yes: graph reading | 76 graphs; value 170, phase 128, shift 114 questions | OK |
| AP Calc tangent tracer | yes: derivative drills | tangent line 304, not differentiable 400, table 400, sketch f' 166, which graph 385, estimate 386 | OK |
| AP Chem units and sig figs | yes: sig figs and units | mult/div 400 (1 story), add/sub 400 (1), gas 400 (1), calorimetry 400 (1), pH 347 (1), **which R 3** | thin (which R: 3; every other kind one story) |
| APES energy flow | yes: 10% rule and NPP math | ten percent 63, reverse 77, NPP 241, efficiency 322, web 93, **pyramid 2** | thin (pyramid) |
| NREMT mnemonics | yes: mnemonics recall | 19 fixed cards (recite each mnemonic); same card every time | thin |
| Ochem resonance | yes: resonance forms | find every form **13 species**; which is more stabilized: random pairs of the same 13 (78); check yourself 6 Qs drawn from the same 13 | thin |
| AP Bio design drills | yes: experimental design | 16 scenarios, so 16 per drill (variables, controls, null, CER, predict) | thin (16 per kind) |
| A&P pathways | yes: pathway order | 208 pathways, each with order, missing step and error drills | OK |
| A&P lab practical | yes: identification | 83 sets, 206 labeled stations (many labels each) | OK |
| NREMT sound trainer | yes: sound recognition | name it **12 sounds, one clip each**; where **9**; when **5** | thin |
| A&P feedback loops | yes: loop parts and type | 49 loops (build, classify, failure); only 5 positive loops | OK (positive loops: 5) |
| A&P predict | yes: predict the cascade | 377 scenarios, 2330 steps, 4 levels | OK |
| NREMT skill sheets | yes: protocol drill | 10 stations, one fixed patient script each, no variation | thin (no variation per station) |
| Ochem 3D viewer | yes: VSEPR shape, R or S | name the shape **15 molecules**; check yourself ~20 molecules of the 23 in the library; **R or S not in Test yourself at all** | thin |
| NREMT flowcharts | yes: protocol drill | 8 protocols read from the page: about 100 next step and branch questions; build it 8 | OK (about 10 per protocol) |
| NREMT body map | yes: find structures, rule of nines | find: 70 structures (rounds of 10); burns: **16 fixed** (11 estimate, 5 paint) | thin (burns) |
| AP Bio chi square | yes: chi-square math | generated 376 to 400 per context (6 contexts); challenges fixed | OK |
| AP Bio rates | yes: rate math | rate 400 per context (3), percent change 400 (2) | OK |
| AP Bio confidence intervals | yes: mean ± 2 SE | 400 per context (5) | OK |
| AP Bio descriptive stats | yes: mean, median, SD | 400 per context (6) | OK |
| Ochem reaction predictor | yes: SN1/SN2/E1/E2 calls | call the path: 8 substrates (all bromides) x 11 reagents x 2 solvents x heat; SN1 and E1 each need a 3° or benzylic (or 2°) substrate + H2O or EtOH + protic, so **about 6 to 10 per path** | thin (SN1, E1) |
| A&P anatomy 3d | yes: identification | 86 structures, name it and point to (systems filter: urinary 3, reproductive 2) | OK |
| NREMT scenario sim | yes: assessment calls | **25 fixed calls**, one per condition, fixed vitals | thin (one case per condition) |
| AP Psych brain map | yes: regions and functions recall | lesion **20**, imaging 54, split brain 32, contralateral 24, locate 22 | borderline |
| AP Psych neuron | yes: neural firing, drugs | trace 196, drug 192, transmitter 52, **parts 6** | thin (parts) |
| AP Chem ICE tables | yes: ICE drill | find K 400 (26 stories), small x 400 (18), perfect square 379 (2) | OK |
| AP Stats interval capture | yes: CI drill | proportion 341, mean 400, claim 380, capture 400 (2 stories each) | OK (2 stories per kind) |
| AP Stats design randomizer | yes: study design drill | **design 13, variables 4, scope 16, procedure 3, confound 6** (4 studies) | thin (worst AP) |
| AP Stats chi-square lab | yes: chi-square test | expected counts 400 (5 stories); **choose the test: 5 studies** (counts change, the answers do not) | thin (chooser) |
| AP Stats data explorer | yes: summary stats | fences 400, resistant 400, describe 400, z score 400, summary 400 | OK |
| AP Stats p-value explorer | yes: p-values | p-value 375, t for a mean 400, meaning 375, errors 400 | OK |
| AP Physics 1 torque balance | yes: torque math | torque 353, balance 371, support 376, α 220 (1 story), inertia 252 (1 story) | OK |
| AP Chem buffers | yes: buffer math | pH 400, ratio 321, add acid/base 400, capacity 400 | OK |
| AP Precalc function lab | yes: function drills | describe 375, identify 356, point map 399, rational 246, exponential 225 | OK |
| AP Chem Q vs K | yes: Q vs K | numbers 400 (15 stories), particle pictures 396 (4) | OK |
| APES age structure | partly: reading pyramids | shape 148, rate 324, TFR 31, stage 56 | OK |
| AP Physics 1 motion graphs | yes: graph reading | signs 396, distance 398, area 399, pick 383, slope 400, turn 71, describe 182 | OK |
| AP HuG FRQ coach | yes: FRQ task verbs | **8 stimuli**: verbs 8, earns the point 8, write a part 27 | thin |
| AP Calc limit explorer | yes: limit drills | vertical 99, IVT 400, one sided 313, squeeze 189, algebra 167, infinity 400, **table 10**, laws 398, continuity 333, graph 389, classify 260, remove 208 | thin (table) |
| AP Calc slope fields | yes: slope field drills | slopes 397, match 400, sketch 212, separate 244, concavity 339, exponential 365 | OK |
| AP Calc Riemann sums | yes: sum drills | table 400, over/under 284, context 399 (3 stories), sigma 117, to a sum 63 | OK |
| AP Calc accumulation | yes: FTC drills | values 400, behavior 400, derivatives 400, chain 72, net change graph 400, tank 400 | OK |
| AP Bio tree reading | yes: reading cladograms | place the traits **3 trees** (14 traits); build a tree **4 trees**; 5 fixed stimulus Qs | thin |

Totals: 51 audited. 48 need practice that does not run out (2 of them only partly: bio energy flow, APES age
structure); 3 are concepts that need only enough cases (water pollution, osmosis, enzyme activity). 32 are OK (or OK
for a concept), 1 is borderline, 18 are thin. The fixed challenge parts inside several bio tools (build a community,
set the alleles, challenges) are small by design and not counted against them, since their generated drills are deep.

## Thin tools, worst first, with fixes

1. **AP Stats design randomizer** (3 to 16 per kind, from 4 studies). Make the study a generated object: pick a
   population (students, patients, plots, mice, stores), a treatment with 2 to 4 levels, a response, a blocking
   variable that matters or not, and random or volunteer sampling; derive design (CR, block, matched pairs, observational),
   variables and units, scope (random assignment yes/no x random sample yes/no), the step by step procedure (number,
   generate, assign) and a confound from the parts. Aim for 100+ per kind; keep the 4 written studies as the seeded set.
2. **Ochem reaction predictor** (SN1 and E1 about 6 to 10 each; every substrate a bromide). Same problem the arrow
   pusher had. Add leaving groups (Cl, I, OTs, OMs, protonated OH), more 3°, 2°, allylic and ring substrates (methyl
   and ethyl cyclohexyl, 1-methylcyclopentyl, 3-bromocyclohexene, cumyl), weak nucleophiles (MeOH, AcOH, HCOOH,
   iPrOH), and draw the path first (equal weight SN1, SN2, E1, E2) then a substrate, reagent and solvent that give it,
   so each path has 50+ distinct flasks.
3. **NREMT body map, burns** (16 fixed). Generate burns: adult or child, a random set of whole and half regions
   (front or back of an arm, the chest, one leg front), and partial patches by the palm rule; answer from the
   REGIONS table already in `nremt/assets/burns.js`. The paint task can take the generated target percent.
4. **Ochem resonance** (13 species for all three parts). Feed the engine a larger list (it enumerates, so any species
   works): enolates and enols of several ketones, carboxylates, amides, nitro, allyl and benzyl cations, anions and
   radicals with ring substituents, phenoxides with o/p groups, conjugated dienes, ozone, azide, nitrate. Target
   60+ species; compare and check yourself then draw from the same list.
5. **NREMT sound trainer** (12 sounds with one clip each; where 9; when 5). Name it repeats the same recording, so
   it is learned as a clip, not a sound. Add a second and third clip per sound where licensed clips exist, and
   synthesize variants on `sound-stage.js` (rate, loudness, site, background breath); generate where questions from
   SITES x BEST, and when questions from the heart strip at varied rates.
6. **AP Bio tree reading** (3 and 4 trees). Generate trees: random topology over 5 to 8 taxa from a pool of real
   organisms with known characters, rotate nodes, and derive the traits to place and the MRCA questions from the
   character matrix; keep the 4 authored trees as the seeded set.
7. **AP Psych neuron, parts** (6). Ask across the drawn neuron's parts and functions both ways (point, name the job,
   what fails if it is damaged: myelin loss, no terminals) and on more cases (sensory, motor, interneuron drawings).
8. **AP HuG FRQ coach** (8 stimuli). Add stimuli (each is authored: maps, tables, a place and a scale) to 25+, and let
   the verb ladder reuse each stimulus with other verbs and other features of it.
9. **AP Calc limit explorer, table** (10 fixed functions). Generate the table function from families with a known
   limit: (a^x - 1)/x, sin(kx)/x, (sqrt(x + c^2) - c)/x, (x^2 - a^2)/(x - a), |x - a|/(x - a) + b, with random
   constants and center, so every table differs.
10. **APES energy flow, pyramid** (2). Generate pyramids from random trophic energies or biomass (inverted biomass in
    oceans, numbers pyramids for a tree) and ask the same reads; the other kinds are fine.
11. **AP Stats chi-square lab, choose the test** (5 studies). Generate the study wording: one sample by categories
    (goodness of fit), several samples (homogeneity), one sample two variables (independence), two groups yes/no (two
    proportion z), from a pool of 20+ settings, with expected counts above or below 5.
12. **NREMT scenario sim** (25 fixed calls, one per condition). Parameterize each call: age, vitals within the
    condition's range, history and findings from lists, so the same chest pain call can be early or late, stable or
    unstable, and grade against the protocol, not one script.
13. **Ochem 3D viewer** (shape 15; R or S has no Test yourself). Add the rest of the 23 library molecules with textbook
    geometry to name the shape, and add an R or S drill: random stereocenters from the library's chiral molecules at a
    random view, ask R or S (the Explore already reads it).
14. **NREMT mnemonics** (19 fixed cards). Generate items from each card's rows: one letter at a time ("in OPQRST,
    R is"), reverse ("which letter covers radiation"), and apply ("the pain goes to her jaw: which letter"), about
    110 letter items plus case items, drawn at random.
15. **NREMT skill sheets** (10 stations, one script each). Vary the patient per run (trauma injuries, medical chief
    complaint and OPQRST answers, BVM findings) from lists in `station-patient.js`; the sheet order stays fixed.
16. **AP Bio design drills** (16 per kind). Add scenarios to 30+; most kinds are authored per scenario, so this is
    writing, not code. A cheaper step: variables and null/alternative can be built from a scenario template (organism,
    factor, levels, measure).
17. **AP Chem units and sig figs** (which R 3; every other kind one story). Add a which R generator over unit sets
    (atm/L, kPa/L, torr/mL, J), and 4 to 6 stories per kind (density, molarity, speed, heat, mass difference,
    temperature change) so the sentence changes, not just the numbers.
18. **AP Bio energy flow** (5 fixed questions for the 10% math). Reuse the APES energy flow generator idea: random
    producer energy and level, ask the energy at a level, the level from an energy, and NPP from GPP and R.

Borderline, not urgent: AP Psych brain map (lesion 20, locate 22, contralateral 24; add regions and both way questions),
A&P feedback loops (only 5 positive loops for classify), A&P anatomy 3d when filtered to a small system, and the one
story kinds in ICE square, interval capture and torque α and inertia (numbers vary, the sentence does not).
