# AP® Biology: needs a person

Open questions, contested science and anything a human reviewer must confirm. Add to this file
instead of guessing. Each item: id, status (open / pending review / resolved), what, why, what the
course does meanwhile.

## Owner and policy

- **ced-verify** (open). apcentral.collegeboard.org is blocked from the build environment, so the
  topic map (`docs/apbio-dependency-map.json`) was built from secondary sources describing the
  fall 2025 CED. Someone with access should compare unit and topic titles and the exam format
  with the official CED. Meanwhile the course follows the cross-checked map.
  Specifically confirm: (1) topic titles and count (61: U1 7, U2 10, U3 6, U4 6, U5 5, U6 8,
  U7 12, U8 7; some pages still list 3.7 Fitness, which change reports say moved into 7.2);
  (2) science-practice weights (MCQ 25-33 / 16-24 / 8-14 / 8-14 / 8-14 / 20-26%, the 2019
  values; FRQ weights not found); (3) the paraphrased exclusions; (4) formula sheet contents;
  (5) stimulus set size (we use 4-5, as the owner asked); (6) long FRQ points (owner says 9,
  secondary sources say 8-10; we use 9); (7) exam date Monday 3 May 2027 (several schedules
  agree). Map summary with sources: `docs/apbio-ced-map.json`.
- **title-mark** (resolved 2026-10-03). Owner: use "AP® Biology", with the ®, in page titles
  (spec decision 3).
- **teacher-access** (open). The repo has no instructor request flow, so `bio/teachers.html` says
  "Teachers can ask for free access to the rest of the course: email hello@levlprep.com from your
  school address." The owner should confirm that offer (and how access is granted: a coupon, a
  Polar discount, a manual pass) or have the sentence changed.
- **class-discount** (open). No student or class discount exists (`assets/premium.js` has only the
  founding-member offer, 30% off for everyone until 2027-01-31, and `docs/premium.md` lists no
  other). The teachers page says "Ask about discounts for classes" at hello@levlprep.com. Decide
  whether there is one.
- **privacy-schools** (resolved 2026-10-03). `privacy.html#schools` exists (spec decision 20);
  its legal follow-ups are under "Legal and launch" below.
- **frq-gating** (open). The spec puts "all FRQs" in Premium. The FRQ pages gate the workspace
  (rubric, self-scoring) the way lessons are gated: free in Units 1 and 2, Premium elsewhere; the
  prompt and the printable sheet stay open everywhere so teachers can assign them. Confirm.
- **readiness-band** (open). The practice exam's readiness band (1-5) weights MCQ 60% and FRQ 40%
  and uses cut-offs 75/60/45/30% of the composite. It is labelled "Not calibrated: a rough guide,
  not a predicted score." Replace with better cut-offs if a teacher can suggest them.
- **teacher-review** (open). No AP® Biology teacher has reviewed the course. Beta badge and note
  stay until one signs off.

- **tools-premium** (open). Spec: one simulator free, every simulator Premium. Osmosis is free and
  enzyme is Premium. The spec does not say whether the skills tools (stats practice, graph
  builder) and the design drills are Premium; they are free for now. Owner to decide.
- **design-drills-review** (open). The 16 design and argumentation scenarios
  (`bio/data/tools/design-drills.json`, two per unit, written 2026-10-03) replaced the placeholder
  set and are live (no Draft note), but a biology teacher should still review them: the data are
  invented but meant to be realistic (worth checking: the vestigial-wing temperature effect, the
  Himalayan rabbit thresholds, digoxin uptake numbers, the woodlice kinesis account), the "best
  control" in each (several are deliberately plausible), the claim/evidence/reasoning tags
  (graders differ on whether a general-principle sentence or a statistical test counts as
  evidence or reasoning), and the written-answer rubrics. Reviewed 2026-10-03 (docs/apbio-reviews/drills.md):
  five fixes (desiccation design now has two shared generations; wording in antibiotic, rabbit and respirometer
  items); still for a teacher: rabbit thresholds, the Elodea green-light rate (29% of red, low against leaf action
  spectra), the woodlice turning-rate direction and the χ² evidence tag.
- **tool-topic-ids** (open). The tools are tagged with the draft map's topic ids (`_shared.mjs`
  `PLACEHOLDER_TOPICS`); when the final map lands, re-tag any id it renames.

- **openstax-licence** (open, owner, before Premium launch). openstax.org now shows *Biology 2e*
  and *Anatomy and Physiology 2e* under CC BY-NC-SA 4.0 (non-commercial, share-alike) with "may not
  be used in the training of large language models or otherwise be ingested into large language
  models or generative AI offerings without OpenStax's prior written permission". (1) The AP®
  Biology course reproduces no OpenStax text or figure (spec decision 24). Its build helpers did
  fetch OpenStax sections into an AI model to fact-check Units 1-5; decide whether to ask OpenStax
  about that, and no helper does it any more. (2) The A&P course uses OpenStax figures credited as
  CC BY 4.0 on a site that sells Premium. CC licences cannot be revoked for copies obtained while
  CC BY applied, so check when the figures were downloaded (and keep evidence of the licence then),
  or replace them / ask OpenStax. Meanwhile nothing changes in the A&P course.

## Contested science

Raised by the Phase 0 map review (2026-10-03, `docs/apbio-phase0.md`). Each is open until a
person decides; lessons follow the "meanwhile" line.

- **ci-overlap** (open). Non-overlapping 95% CI error bars imply a difference at p < 0.05, but
  overlapping bars do not prove there is none, and "±2 SE" approximates a 95% CI only for large
  samples. AP materials state the overlap rule more strongly than statistics texts. Meanwhile:
  teach "no overlap: likely a real difference; overlap: the data do not show a difference",
  never "overlap proves no difference" (`overlap-rule`, `significance`).
- **atp-yield** (open). Older texts give 36-38 ATP per glucose; current estimates are about
  30-32, and OpenStax 7.4 says the yield varies. Meanwhile: "about 30-32 ATP", with a note that
  older sources say 36-38; no question hinges on the exact number (`atp-yield`).
- **ten-percent-rule** (open). Real trophic transfer efficiencies run about 5-20%. Meanwhile:
  "roughly 10%, varying by ecosystem"; calculations state the efficiency they use
  (`trophic-efficiency`).
- **diversity-stability** (open). The CED says more diverse ecosystems are more stable and
  recover faster; ecologists still debate how general this is. Meanwhile: teach the CED claim
  as a tendency, with evidence, not a law (`ecosystem-stability`).
- **photolysis** (open). Water is split by the oxygen-evolving complex, driven by oxidized
  P680, not by light directly; "photolysis" is common in AP materials but imprecise.
  Meanwhile: "water splitting at photosystem II" as the main term, "photolysis" as an alias.
- **noncompetitive-inhibition** (open). The AP sense ("binds elsewhere, changes the active
  site") covers pure noncompetitive and allosteric/mixed inhibition, which biochemistry texts
  separate. Meanwhile: the AP sense; allosteric regulation is its own concept.
- **organelle-inheritance** (open). Mitochondria and plastids are usually inherited from one
  parent, but plastids are paternal in many gymnosperms and biparental in some plants, and
  paternal mtDNA leakage occurs. Meanwhile: "usually from one parent (in humans, the mother)"
  (`nonnuclear`).
- **ethylene-feedback** (open). Ethylene ripening is positive feedback only in climacteric
  fruit. Meanwhile: say "in fruits such as apples and bananas" (`ethylene`).
- **prokaryote-grouping** (open). "Prokaryote" is not a clade; some curricula avoid grouping
  archaea with bacteria. Meanwhile: "prokaryote" as a cell type (no nucleus), with the three
  domains taught in 7.7.
- **membrane-infolding** (open). Infolding of the plasma membrane as the origin of the
  endomembrane system is a hypothesis, and its timing relative to mitochondrial endosymbiosis is
  debated. Meanwhile: present it as a hypothesis (`membrane-infolding`).
- **extinction-placement** (open). The 2025 CED reportedly dropped the Extinction topic; the map
  teaches extinction in 7.6 (needed by fossils, trees and adaptive radiation). Confirm with the
  official CED (see ced-verify).
- **hw-chi-square-df** (open). A chi-square test of genotype counts against Hardy-Weinberg
  expectations has 3 − 1 = 2 df by the usual goodness-of-fit rule, but 1 df when p is estimated
  from the same sample (statistics texts). Course materials differ. Meanwhile:
  `stats-hardy-weinberg` explains both and its data are chosen so both give the same decision
  (χ² = 11.6), with a "For your exam" box; no item hinges on the choice.
- **ci-two-se** (open). The skills topics use 95% CI ≈ x̄ ± 2SE, as exam materials do; for small
  samples (n = 4-9 in our items) the exact t multiplier is 2.3-3.2, so true intervals are wider.
  Meanwhile: the notes say the exact multiplier is just under 2 for large samples and larger for small
  ones (about 2.3 for n = 9, 3.2 for n = 4) and that the exam uses 2 (`stats-confidence-intervals`,
  second pass 2026-10-06); items use 2SE.
- **nacl-ionization** (open). Items use i = 2 for NaCl and i = 3 for CaCl₂ (formula-sheet
  convention); real solutions ionize slightly less than completely. Meanwhile: the notes call it a
  convenient approximation (`stats-water-potential`).

- **membrane-potential-origin** (open, 2.6). Most of the resting membrane potential comes from K⁺
  leaking out through open channels; the pump's 3:2 ratio adds only a few millivolts. Exam
  materials often say the pump "creates" the potential. Meanwhile: the pump builds the gradients
  and adds a little charge; the K⁺ leak makes most of the potential; a "For your exam" note says
  the short version is acceptable.
- **osmosis-mechanism** (open, 2.7). "Solutes bind water, so fewer free water molecules" is a
  common teaching picture (OpenStax uses it) but not the full physical account. Meanwhile: the
  free-water picture, no question hinges on the mechanism beyond direction.
- **endosymbiosis-host** (open, 2.10). Evidence suggests the host cell was related to archaea,
  and whether it already had a nucleus and endomembranes when it took in the mitochondrial
  ancestor is debated. Meanwhile: lessons say "an ancestral host cell" and draw it with a
  nucleus as a simplification; nothing is asked about the host's identity.
- **metabolic-scaling** (open). Topic 2.2 explains the higher metabolic rate per gram of small
  endotherms by heat loss through a larger surface area-to-volume ratio, the framing the CED uses.
  Physiologists still debate why metabolic rate scales with body mass to about the 3/4 power
  (Kleiber's law) rather than the 2/3 the surface rule predicts, and ectotherms show a similar
  pattern. Meanwhile: the surface-area explanation as the main reason, with no claim that it is
  the whole story; no question asks for a scaling exponent (`metabolic-rate`, `heat-exchange`).
- **permeability-values** (open). The 2.4 bilayer permeability table (stimulus and notes) gives
  values rounded to the nearest power of ten from published synthetic-bilayer measurements, which
  vary between studies by up to an order of magnitude (Na⁺ is reported from about 10⁻¹² to 10⁻¹⁴
  cm/s). Meanwhile: values are labelled approximate, and items use only the ordering and
  powers-of-ten differences (`simple-diffusion`, `selective-permeability`).
- **organelle-outer-membrane** (open, 2.10; review u2b). OpenStax 23.1 and most AP materials say
  the outer membrane of mitochondria and chloroplasts came from the host membrane that engulfed
  the bacterium. Alphaproteobacteria and cyanobacteria have two membranes of their own, and the
  organelles' outer-membrane import proteins (Tom40/Sam50, Toc75) are related to bacterial
  outer-membrane proteins, so many researchers now trace the outer membrane to the bacterium.
  Meanwhile: the engulfing model is taught and asked "according to the model"; the notes add one
  hedging sentence and no longer list "two membranes because the bacterium had two" as a mistake.
- **mitoribosome-size** (open, 2.10; review u2b). Bacterial and chloroplast ribosomes are 70 S;
  mitochondrial ribosomes vary (about 55 S in mammals, about 78 S in plants). Exams usually say
  "70 S". Meanwhile: notes say "built like bacterial 70 S ribosomes" with the variation noted;
  the stimulus table (plant mitochondria, "70 to 78") and the FRQ model (the bacterium's 70 S
  ribosomes) are left as they are.
- **ion-accumulation-active** (open, 2.5; raised by the Unit 2 review, `docs/apbio-reviews/u2a.md`).
  Topic 2.5 and `frq-root-potassium` infer active transport from K⁺ held at a higher
  concentration inside than outside ("diffusion alone could never do that"). For ions this is
  only strictly true for the electrochemical gradient: a root cell's membrane potential (about
  −120 to −200 mV) can pull K⁺ in passively through channels to 100-fold or more (Nernst), and real
  roots in millimolar K⁺ do take much of it up that way. The exam frames uptake against a
  concentration gradient as active. Meanwhile: the concentration-gradient framing; the FRQ sample
  also cites the ATP (nitrogen) result as evidence (`bio-membrane-transport-14`, `-15`, notes,
  `frq-root-potassium` part d). Decide whether to add a "For your exam" note or raise the ratios.
- **cholesterol-cold** (open, 2.3). `bio-plasma-membrane-5` keys "extra cholesterol gives somewhat
  more mixing at 15 °C" from the textbook fluidity-buffer model. In real mammalian membranes,
  which already hold 30-40% cholesterol, loading more cholesterol usually slows protein
  diffusion at any temperature; the buffer effect is clearest against a cholesterol-free bilayer.
  Meanwhile: keyed to the textbook model, which the exam uses.
- **aquaporin-gases** (open, 2.4, low priority). Some aquaporins (e.g. AQP1) have been reported to
  pass CO₂, a claim still disputed. `bio-membrane-permeability-18` keys CO₂ crossing as "no
  change" when aquaporins are blocked. Meanwhile: as keyed (most CO₂ crosses the bilayer).
- **cyanide-gradient-skills** (same point as cyanide-gradient below, for the skills item) (open, low priority; review `docs/apbio-reviews/skills.md`).
  `bio-design-prediction-mechanism-1` keys the H⁺ gradient "down" in cyanide-treated cells that
  can ferment. In intact cells ATP synthase can run in reverse, using glycolytic ATP to pump H⁺
  and hold much of the gradient, so the real fall can be partial. The exam's model (gradient
  runs down, ATP synthase makes less ATP) is what is keyed; ATP made by ATP synthase falls either
  way. Meanwhile: as keyed.
Raised while writing Unit 3 (2026-10-03, branch `claude/apbio-u3`):

- **induced-fit-models** (open). Biochemistry now often describes binding as conformational
  selection (the enzyme already samples the closed shape) as well as induced fit. The exam and
  OpenStax 6.5 use induced fit refining lock-and-key. Meanwhile: induced fit only
  (`enzyme-structure`).
- **optimum-depends-on-assay** (open). A measured optimal temperature depends on how long the
  assay runs, because denaturation takes time. The course mentions this in a going-further box
  and in one data item (`bio-enzyme-environment-24`); exam items treat the optimum as a fixed
  property. Meanwhile: questions give the data and never ask for a "true" optimum.
- **atp-turnover** (open). "About 50 g of ATP in the body, about 50 kg (roughly body mass)
  hydrolyzed per day" is a widely quoted order-of-magnitude estimate; published figures vary.
  Used in the 3.4 hook, notes and `bio-cellular-energy-18` (which asks only for the ratio).
- **calvin-dark** (open). "Light-independent reactions" is kept as an alias of the Calvin cycle,
  and the course stresses that it stops in the dark (several Calvin enzymes are also
  light-activated, which the course does not teach). "Dark reactions" is not used.
- **oxygenic-origin-date** (open). The notes say oxygenic photosynthesis arose in cyanobacteria
  "more than 2.4 billion years ago" (the Great Oxidation Event); when it first evolved is
  debated (estimates run to 3 billion years or more). No question asks for a date.
- **dcmu-water-splitting** (open). `bio-photosynthesis-8` keys "O₂ release stops" when DCMU
  blocks electrons leaving photosystem II. Strictly, PSII can turn over a few times before
  water oxidation halts; over minutes the statement holds. A reviewer should confirm the
  wording.
Raised while writing Unit 1 (2026-10-03, branch `claude/apbio-u1`):

- **gc-stability** (open). Exam materials explain why G–C-rich DNA separates at higher
  temperature by "three hydrogen bonds versus two"; biophysics finds base stacking contributes at
  least as much. Meanwhile: the hydrogen-bond answer is keyed, with a going-further box and a
  "For your exam" line in the Nucleic Acids notes (`complementary-base-pairing`).
- **xylem-capillarity** (open). Many AP-style sources say adhesion/capillary action lifts water
  up xylem; capillarity alone lifts it only centimeters, and the cohesion-tension pull from
  transpiration does the work in tall plants. Meanwhile: Water notes teach the transpiration pull
  through a cohesive column, adhesion as helping hold the column; no item keys capillarity as
  the main mechanism (`capillary-action`, `transpiration`).
- **activated-monomers** (open). Dehydration synthesis is the exam's model for building every
  polymer, but in cells nucleotides arrive as triphosphates (releasing pyrophosphate) and amino
  acids are attached to carriers first. Meanwhile: the dehydration model throughout, with a
  going-further note in Introduction to Macromolecules (`dehydration-synthesis`).
- **glycogen-branching** (open). "More branches give more ends for fast glucose release" is the
  textbook advantage of glycogen; the carbohydrate stimulus deliberately does not claim branching
  explains its (invented) amylase data. The Unit 1 model FRQ (frq-starch-cellulose-model, part d)
  accepts the textbook answer. Confirm this is what the exam expects.
- **lipid-macromolecule** (open). The CED says lipids are not polymers; some texts still call
  large lipids macromolecules. Meanwhile: "large molecules but not polymers".
- **termite-cellulase** (open; Unit 1 review, 2026-10-03). Textbooks (OpenStax 3.2 included)
  credit termites' cellulose digestion to gut microbes, but termites also secrete some cellulase
  of their own, and the share varies between termite groups. Meanwhile: "mainly because of gut
  microbes" (Carbohydrates notes, lesson misconception, `bio-carbohydrates-5`, whose stem already
  says termites make a little enzyme themselves). Confirm the wording.
  wording. (Unit 3 review, `docs/apbio-reviews/u3.md`: holds for the 20-minute assay; kept.)
- **action-spectrum-green** (open, 3.5; review u3). Extracted-pigment spectra and thin algal
  suspensions show a deep green dip, but whole leaves absorb much of the green light that
  reaches them and use it fairly well (McCree-type leaf action spectra give roughly 65-75% of the
  peak rate per photon near 550 nm). `photosynthesis-s1` now says its action spectrum came from a
  thin suspension of green algae, and `bio-photosynthesis-3` grows algal cultures, not plants.
  The notes still say the action spectrum is "lowest in green", which is true but larger in
  algae than in leaves. Meanwhile: as changed; decide whether the notes need a hedge.
- **dcpip-entry-point** (open, 3.5; review u3). DCPIP mostly takes electrons from the
  plastoquinone/cytochrome part of the chain, before photosystem I, not from the end of the
  chain. AP lab materials say it stands in for NADP⁺, and `bio-photosynthesis-6` and `-9` use
  that framing. Meanwhile: the lab framing; no item depends on where exactly DCPIP is reduced.
- **cyanide-gradient** (open, 3.6; review u3). In intact cells after cyanide, ATP synthase can
  run backward, using ATP from glycolysis to hold part of the H⁺ gradient. `bio-cellular-respiration-22`
  keys the intermembrane H⁺ concentration as "down", which is right in direction. Meanwhile: as
  keyed.
- **mitosis-phase-names** (open, 4.5; Unit 4 authoring). The 2019 framework said students would not
  be asked to name or memorize the phases of mitosis; the 2025 wording is unconfirmed (ced-verify).
  Meanwhile: `cell-cycle` teaches the names (with prometaphase) and the order of events, with a
  "For your exam" box; items test events and reasoning, and only `bio-cell-cycle-20` (an ordering
  item phrased by events) and a few options use the names.
- **checkpoint-count** (open, 4.6). Texts differ: G1 checkpoint or restriction point (START in
  yeast); G2 or G2/M; M, metaphase or spindle-assembly checkpoint; some add an intra-S checkpoint
  and put the DNA-damage checks at several points. Meanwhile: three main checkpoints (G1: size,
  growth signals, DNA damage; G2: DNA fully copied and undamaged; M: every kinetochore attached),
  with a "For your exam" box.
- **phase-time-from-fraction** (open, 4.5). Estimating time in a phase as (fraction of cells in
  it) × (cycle length) assumes an even spread of cell ages; in a steadily growing population young
  cells are over-represented, so the estimate is approximate. `bio-cell-cycle-3` states the
  assumption in its stimulus. Confirm that this is the framing the exam uses.
- **steroid-receptor-location** (open, 4.2). Some intracellular receptors wait in the cytoplasm
  (glucocorticoid), others sit in the nucleus (estrogen, mostly); texts say one or the other.
  Meanwhile: "in the cytoplasm or nucleus", with a "For your exam" box; `bio-signal-transduction-intro-19`
  and the 4.2 figure use a cytoplasmic receptor.
- **synaptic-classification** (open, 4.1). OpenStax lists synaptic signaling as its own category;
  the framework groups neurotransmitters with local signaling. Meanwhile: four ranges taught, with
  synaptic grouped under short-distance (local) signaling and a "For your exam" box. Review u4: the 2019 framework also listed quorum sensing among its local-regulator
  examples; the notes present it as the bacterial example without assigning a range, which is compatible.
- **amplification-numbers** (open, 4.3). The rough molecule counts in the `gpcr-camp-cascade`
  figure (1, ~10², ~10⁴, ~10⁴, ~10⁵, ~10⁶, ~10⁸) are the orders of magnitude long used in
  textbooks to illustrate amplification, not measurements; the figure says "rough sizes". Confirm
  they are acceptable or replace with a qualitative column.
- **type-2-mechanism** (open, 4.4). Type 2 diabetes is taught as target cells responding weakly to
  insulin (insulin resistance), with beta cells later failing; items do not attribute it to
  "fewer receptors". Real type 2 also involves raised glucagon and liver glucose output, which
  the items leave out. Meanwhile: as taught.
- **cholera-toxin-chemistry** (open, 4.3). Cholera toxin ADP-ribosylates the Gs alpha subunit,
  blocking its GTPase. Lessons and items say it "changes the G protein so it cannot hydrolyze
  GTP", which is accurate without the chemistry. Confirm the simplification.
- **pertussis-lock** (open; Unit 4 simulator `signal-transduction-amplification`). Pertussis
  toxin locks the *inhibitory* G protein (Gi) in its GDP-bound form, which raises cAMP; the
  simulator's "G protein locked off" applies that kind of lock to the stimulatory G protein and its
  box says so. Meanwhile: as written; confirm students will not read it as "pertussis lowers cAMP".
- **cholera-mechanism** (open; same simulator). OpenStax 9.1 says cholera toxin modifies "a
  G-protein that controls the opening of a chloride channel"; the fuller path is Gs → adenylyl
  cyclase → cAMP → PKA → CFTR chloride channel. The simulator uses the fuller path. Meanwhile:
  fuller path; no item depends on the difference.
- **rb-regulation** (open; `cell-cycle-checkpoints`). OpenStax 10.3 says Rb "largely monitors cell
  size" and is phosphorylated as the cell grows; most texts tie Rb phosphorylation to growth-factor
  signaling through cyclin D–CDK. The simulator uses the growth-factor path (stated in its box).
- **p53-loss-scope** (open; same simulator). OpenStax 10.4 says without functional p53 the cell
  "proceeds directly from G1 to S regardless of internal and external conditions". The model's p53
  loss removes only the DNA-damage holds and apoptosis; cells still need growth factor (or another
  mutation). The model also keeps the p53 G1 hold working in Rb-null cells, though Rb loss weakens
  it in real cells (box says so). Meanwhile: as modeled.
- **2n-4n-labels** (open; same simulator). The DNA histogram is labeled by DNA amount (G1 = 2
  units, G2/M = 4) because a G2 cell is still 2n; many AP® materials call the peaks "2n" and
  "4n". The box mentions both. Confirm the labeling.
- **sim-parameters** (open; both Unit 4 simulators). Molecule counts, rate constants, repair (25%
  per h), apoptosis (5% per h) and G2 escape without p53 (50% per h) are illustrative, not
  measured; phase lengths follow OpenStax 10.3 (G1 9 h, S 10 h, G2 4.5 h, M 0.5 h). Both boxes
  say the numbers are made up in realistic proportions.
- **meiosis-2n-lineups** (open; Unit 5 simulator `meiosis-nondisjunction`). OpenStax 11.1 says the
  number of possible metaphase I alignments is 2<sup>n</sup>. Strictly, mirror-image line-ups give
  the same pair of gamete sets, so there are 2<sup>n−1</sup> distinct line-ups and 2<sup>n</sup>
  distinct gametes. Meanwhile: the tool counts 2<sup>n</sup> *gametes* (and its box notes the
  mirror line-ups); confirm the wording for lessons.
- **meiosis-model-simplifications** (open; same simulator). One crossover per pair at a fixed
  point between the two inner nonsister chromatids; meiosis I nondisjunction always sends both
  homologs to cell 1; meiosis II sends sister chromatid 1 to the first gamete (Try every line-up
  also tries the other arrangements); one nondisjunction at a time; no sex chromosomes; every
  chromatid counts as equal DNA. So with crossing over the model's gamete count (4<sup>n</sup>
  over all line-ups) is far below real meiosis. The box states each rule. Confirm acceptable.
- **meiosis-v2-picture** (open, 2026-12-21; tools v2 rebuild, `docs/tools-v2-bio-meiosis-nondisjunction-brief.md`).
  The Explore picture leaves crossing over out (it is described and counted in "?") and draws a meiosis I error as the
  stuck pair dragged whole to one pole with both kinetochores on that pole's fibers. Real meiosis I errors more often
  come from homologs that lost their chiasmata or premature separation of sister chromatids; the textbook depiction
  is kept. The meiosis II spindle is drawn at right angles to the meiosis I spindle (as in many cells) and the four
  gametes as equal cells (true of sperm; in oocytes meiosis is unequal and makes polar bodies). Confirm acceptable.
- **meiosis-practice-karyotypes** (open, 2026-12-21; Count the chromosomes). The practice organisms' diploid numbers:
  yellow fever mosquito 6, fruit fly 8, thale cress 10, roundworm (C. elegans hermaphrodite) 12, garden pea 14, onion 16,
  corn 20, rice 24, tomato 24, pig 38, cat 38, mouse 40, rabbit 44, human 46, chimpanzee 48, zebrafish 50, cow 60, horse
  64, dog 78, chicken 78 (standard reference values; chicken counts its microchromosomes). Problems treat 2n as an even
  count of homologous pairs including the sex chromosomes, and ask about a nondisjunction of any one pair.

- **trisomy21-origin-numbers** (open, 5.2; Unit 5 authoring). `meiosis-genetic-diversity-s1` uses approximate
  rates of trisomy 21 births by maternal age (6, 8, 11, 26, 91, 333 per 10,000 at 20-45, rounded from the
  widely cited Hook-type tables) and "about 90% of extra copies from the egg, mostly meiosis I". Values vary by
  survey and era; confirm they are acceptable as "approximate".
- **centromere-marker-method** (open, 5.2; FRQ `frq-nondisjunction-meiosis`). Items infer meiosis I vs II from
  DNA types near the centromere (different maternal types = MI, identical = MII), stating that crossing over
  "almost never" happens there. Real studies add caveats (crossovers can occur near some centromeres; mitotic
  errors after fertilization). Meanwhile: as stated in the stimuli.
- **tsd-values** (open, 5.5). The turtle sex-ratio curve (0% female at 26 °C to 100% at 32 °C, pivotal about
  29 °C) is typical of species such as red-eared sliders, not one data set; crocodilians and some turtles show
  other patterns (females at both extremes). The figure credit and stimulus say so.
- **hydrangea-mechanism** (open, 5.5). Blue = aluminum taken up from acidic soil binding the anthocyanin
  pigment (with co-pigments, in cultivars that respond); pink in neutral soil. Simplified, and the pH ranges
  in `environment-phenotype-s1` are illustrative. Meanwhile: as taught, matching the framework's example.
- **fast-plant-linkage** (open; FRQ `frq-dihybrid-chi-square`). The mustard (Fast Plants-style) stem-color and
  leaf-color genes are presented as unlinked and the hairs gene as linked about 14 map units from stem color;
  the experiment 2 data are invented to fit that distance and are not claims about real Brassica rapa
  chromosomes. The stimulus does not name real loci.
- **mito-paternal** (open, 5.4). "An affected father, as a rule, passes a mitochondrial condition to none of his
  children" (notes, `bio-non-mendelian-genetics-14`); rare paternal leakage exists (see organelle-inheritance).

- **u6-illustrative-data** (open, Unit 6 authoring). Several stimuli use invented data in realistic proportions,
  stated as such or as "approximate": the error rates in `dna-replication-s3` (10⁻¹⁰ normal, 10⁻⁸ without proofreading,
  10⁻⁷ without mismatch repair, 10⁻⁵ without both; real mutator strains vary by about an order of magnitude), the
  Okazaki pulse data in `dna-replication-s2` (about half the label in short pieces at 5 s; in Okazaki's real experiments
  most early label was in short pieces, partly because of uracil excision repair), the α-amanitin fractions in
  `transcription-rna-processing-s3`, and the Bicoid gradient in `cell-specialization-s3` (an exponential model, length
  constant 25% of the egg; real embryos shift the hunchback boundary less, roughly 5-10% of egg length per doubling of
  bicoid dose). Confirm acceptable.
- **lac-glucose-mechanism** (open, 6.5 and `frq-operon-sugars`). The glucose effect on the lac operon is taught through
  cAMP-CAP only (low cAMP, no activation). Inducer exclusion (glucose transport blocking lactose uptake) also contributes
  and is the larger effect in some studies. For your exam: the cAMP-CAP explanation is the one expected; items avoid
  keying anything that inducer exclusion would contradict. The lac and trp operons are used by name although the 2025
  framework reportedly no longer names them (see map-enrichment); every item describes the operon in its stimulus.
- **operons-v2-picture** (open, 2026-12-21; tools v2 rebuild, `docs/tools-v2-bio-operons-brief.md`). The Explore
  picture moves the repressor and CAP within the first minute and a half after a change and then follows the model's
  mRNA and enzyme time course (each drawn ribbon or enzyme stands for 10 units, so the basal leak of 1 draws nothing).
  Lactose turns into allolactose at once (also in lacZ⁻ cells, which in reality need a lab inducer); glucose acts only
  through cAMP and CAP. "Which mutant?" uses a trp super-repressor (binds the operator with or without tryptophan) as a
  distractor only; such trpR mutants exist but the model does not hold them. Confirm acceptable.
- **meiosis-practice-sex-chromosomes** (open, 2026-12-22; review fixes, Count the chromosomes kinds `sex`, `sexinv`,
  `origin`). Sex chromosome problems run only in the mammal contexts (XY males, XX females; the chicken is ZW and has
  none); syndrome names (Klinefelter XXY, Turner XO, triple X, XYY) are given only for humans; a YO zygote is never
  made. The inverse problems decide the division from where the extra chromosomes came from ("her two different X
  chromosomes" means meiosis I, "identical copies of one X" means meiosis II, two X from the father means his meiosis
  II, X and Y from the father his meiosis I), with "ignore crossing over" stated: in real cases crossing over makes
  distal markers misleading and studies use markers near the centromere. Confirm the simplification is acceptable.
- **meiosis-practice-stage-counts** (open, 2026-12-22; kind `stage`). "Chromatids (DNA molecules)" counts one DNA
  molecule per chromatid (nuclear chromosomes only, no mitochondrial or chloroplast DNA), and a cell where the sisters
  will fail to separate in meiosis II still has n chromosomes and 2n chromatids at metaphase II. Confirm the wording.
- **operons-practice-cap-mutants** (open, 2026-12-22; kind `op`, ask `cap`). crp⁻ (no CAP) and cya⁻ (no adenylyl
  cyclase) strains: CAP–cAMP binds only with CAP and cAMP; added cAMP restores CAP in cya⁻ cells. cAMP is added only in
  media without glucose, because with glucose inducer exclusion (glucose also slows lactose uptake) would still lower
  expression and the model leaves it out. The model change is optional fields on ApBioMath.operon.state (crp, cya,
  camp); without them the rule is the old one. Confirm.
- **operons-practice-time-course** (open, 2026-12-22; ask `time`). The time questions read the model's course (mRNA
  half-life 2 min, the enzyme stable and only diluted by growth with a 40 min doubling time) and sort each level into
  "still close to before" (under 20 % of the gap closed), "partway" or "already close to the new level" (over 85 %);
  the validator checks that no asked time sits within 4 points of a border. Real lac mRNA half-lives are about 1 to 3
  minutes and doubling times vary with the medium; the numbers are stated in each problem. "Percent left with no new
  synthesis" questions use (1/2)^(t / half-life) for mRNA and (1/2)^(t / doubling time) for the enzyme per cell.
- **operons-trp-levels** (open, 2026-12-22). The owner asked for trp repression at several tryptophan levels "if the
  model supports it honestly". It does not: the model's repressor is on or off with tryptophan present or absent, and
  attenuation (the second, graded trp control) is beyond the course and left out. Graded levels were not added; trp
  depth comes from the time course questions instead. A graded model (repressor occupancy against tryptophan, plus
  attenuation) would need an author's numbers.
- **graph-builder-v2-generated-tables** (open, tools v2, 2026-12-22; `bio/data/tools/graph-builder.json` "templates",
  `graphData` in `bio/assets/tools/bio-skill-problems.js`). Plot the data now makes a new table every time from 23
  experiment templates (9 line, 7 bar, 7 scatter). The numbers come from simple shapes with parameter ranges and a
  little noise (a temperature peak between 32 and 45 °C, a saturating substrate curve, a straight sucrose line crossing
  zero, logistic broth growth, a cube's percent reached falling with size, power-law fish mass, category means in set
  ranges such as stomata 50 to 500 per mm² on five plants) and error bars of 3 to 20% of the mean. They are plausible
  classroom values, not measured data, and the reference scale is checked for full credit, not for realism. Teacher:
  spot check a few tables per template (stomata counts by species and clear-zone diameters by antibiotic are the least
  certain) and confirm the "±2 SE" wording on generated tables. Review fixes 2026-12-22: each seed has its own mass
  range (bean 0.35 to 0.8 g, pea 0.15 to 0.35 g, sunflower 0.05 to 0.1 g) and each amylase its own optimum (saliva pH
  6.6 to 7.0, fungal 4.8 to 5.4, barley 4.8 to 5.6); an error bar never goes below what the quantity can be (0; the
  6 mm disc) or above 100%, so a reading of 0 at time 0 has ±0 and the reference scale starts at 0.
- **graph-builder-v2-which-graph** (open, tools v2, 2026-12-22; contexts `gt-*`). Which graph? keys a line graph for
  means at set values of a continuous variable ("shows these data best"), as the authored sets do; a scatter plot is
  accepted there by many rubrics (graph-line-vs-scatter) but is marked as not the best choice in this part: since the
  review fixes (2026-12-22) that pick gets "Not the best" with "Accepted by many rubrics ... a line graph shows more",
  never a plain wrong. The `gt-numbered-plots` context keys bars for field plots numbered 1 to 4 ("labels, not
  amounts"); confirm. Every scatter context now names which variable is to predict the other ("to see whether arm span
  can be used to predict height"); `gt-nests` keys the female's body mass on x.
- **hwd-v2-practice** (open, tools v2, 2026-12-22; kind `hwd`, `bio/data/tools/hardy-weinberg-drift.json` "practice").
  Predict the population: (a) one generation of selection uses the textbook recursion q′ = (pq·w_Aa + q²·w_aa) / w̄
  with random mating and no drift; (b) gene flow is the one-way island model p′ = (1 − m)p + m·p_m and its closed
  form after t generations, drawn only where p′ moves and the exact answer differs from the linear slip by more than
  twice the tolerance (review 2026-12-22); (c) inbreeding uses AA = p²(1 − F) + pF, Aa = 2pq(1 − F), stated in the
  problem, with F defined as the chance an individual's two copies are identical by descent, marked beyond the AP®
  exam; (d) heterozygote advantage q* = s / (s + t), stated in the problem, marked beyond the AP® exam; (e) founders: the chance that
  n diploid founders carry no copy of an allele of frequency q, (1 − q)^(2n), assuming independent copies (no
  relatives among the founders); the follow-up compares one copy in 2n with q only where the ratio is at least 2, at
  most 0.5, or within 0.8 to 1.25 ("about the same"), not marked (the product rule on the founder effect, 7.3); (f)
  which force: sexual selection was left out on purpose (some texts list it under non-random mating, others under
  natural selection); since the review fixes, 18 scenes, each with its own second question (what follows in that
  population), and `mate-geese` uses assortative mating (each goose pairs with its own color, equal young per pair)
  as non-random mating. Guess N has four sizes (10, 30, 100, 1,000; each kept only when clear cut by how many of 8
  islands lost an allele) and a second question, how many islands lost an allele. The organisms, fitness values and
  migration rates are invented for practice. Teacher: confirm (c) to (e) are worth keeping at this level.
- **hwd-v2-explore** (open, tools v2, 2026-12-22). Explore draws one beetle per adult up to 50 and apportions to 50
  above that ("each beetle 10"); Selection runs at N = 500 (a little drift remains, so lines spread slightly); Gene
  flow at N = 20; Inbreeding (F) at a very large population with the model's genotype shares (100 beetles drawn,
  apportioned). Since the review fixes (2026-12-22) the picture rings round(100F) single beetles as "identical by
  descent", all homozygous (AA and aa as p : q, the pF and qF of the formulas); no pairs are drawn, since F is not a
  share of matings. The cause line on Selection names which allele's copies fall from the lowest fitness and
  reads the direction from the run. Mutation has no tab (too slow to see in 100 generations; in "?").

### bio-lean4-v2 (tools v2, 2026-12-23: Cell cycle checkpoints, Signal transduction and amplification)

- **cc-v2-cyclin-model** (open; `bio/tools/cell-cycle-checkpoints.html`, Cyclins tab). The cyclin curves are a teaching
  model, not data: cyclin E rises from 4 h and peaks at the G1/S boundary (9 h), cyclin A rises through S and is broken
  down early in M, cyclin B rises from late S to a peak at G2/M and is destroyed once every chromosome is attached. The
  cell holds 4 CDK2 (shared by cyclins E and A, which never add up to more than 4) and 4 CDK1 (cyclin B); a gate opens
  when its 4 CDKs carry their cyclin. Cyclin D, CDK inhibitors, Cdc25 and Wee1 (the switch-like activation of
  cyclin B–CDK1) are left out; "CDK always there" is a simplification (CDK levels change little). Confirm it does not
  mislead at AP level.
- **cc-v2-dish-picture** (open). The dish's sectors are sized to hold the drawn cells (G1 150°, S 100°, G2 60°, M 50°),
  not by hours; each phase name carries its hours. One drawn cell is 100 cells of ApBioMath.cellCycle, apportioned by
  largest remainder; held cells sit at their gate with an amber ring. With a spindle poison and damage, the held cells
  in M are split into damaged and undamaged in proportion. Without p53 the G1 gate is drawn broken and the G2 gate shut,
  since the model still holds damaged cells at G2 for a while (half leave each hour).
- **cc-v2-practice-time** (open; Predict the cells, ask `time`). Time in a stage = share of cells × cycle length assumes
  cells divide at random times (the usual AP method; in a growing population young cells are over-represented, so the
  estimate for late stages runs a little high). Cycle lengths used: root tips 16 to 24 h, human cells 20 to 28 h,
  hamster ovary 12 to 16 h, mouse fibroblasts 16 to 20 h.
- **cc-v2-practice-dna** (open; ask `dna`). G1 DNA amounts are rounded values close to published 2C values (human 6.4 pg,
  mouse 6.0, dog 5.8, cat 5.8, chicken 2.5, African clawed frog 6.3, fruit fly 0.36, onion 33.5, maize 5.5, pea 9.1,
  tomato 2.0, rice 0.86); the problem states the amount it uses. Chromosomes are counted as centromeres (anaphase twice
  2n); chromatids are not asked for a cell halfway through S or in anaphase.
- **cc-v2-practice-arrest** (open; ask `arrest`). Keys by rule: no growth factor and a CDK2 blocker stop cells in G0/G1
  (2 units, cyclin B–CDK1 low); a CDK1 blocker at the G2 checkpoint (4 units, low); a spindle poison (colchicine,
  nocodazole, vinblastine) and a cyclin B that cannot be broken down in mitosis (4 units, high; a non-degradable cyclin B
  actually lets sisters separate and blocks exit later, so the option says only "Stuck in mitosis"); Rb lost, Ras stuck on
  or too much cyclin D keep dividing without growth factor; DNA damage with p53: damaged cells rarely divide and die by
  apoptosis if not repaired; without p53 they often divide. Losing Rb also weakens the p53 G1 hold in real cells (the
  model keeps it).
- **cc-v2-practice-gene** (open; ask `gene`). A gain in a proto-oncogene (Ras, Myc, cyclin D, CDK4, HER2) pushes toward
  cancer with one copy; a loss in a tumor suppressor (p53, Rb, p21, p16) needs both copies (two hits); the opposite
  changes do not push toward dividing. Real exceptions: some tumor suppressors act with one copy lost
  (haploinsufficiency) and some p53 mutants block the normal copy (dominant negative).
- **sig-v2-scales** (open; `bio/tools/signal-transduction-amplification.html`). Each row draws molecules at a fixed scale
  (receptor 100, adenylyl cyclase 500, G protein 2,000, cAMP 100,000 or 1,000,000 for a run that would not fit, PKA 1,000,
  phosphorylase kinase 10,000, glycogen phosphorylase 100,000, glucose 200,000 a second). The "× N" between rows is the
  count of a row over the row above, shown only where an enzyme multiplies the signal and hidden after a washout. At rest
  the model's basal counts draw as zero. Epinephrine in the blood is drawn as up to 16 molecules (16L / (L + 20)), a
  picture, not a count.
- **sig-v2-practice-drugs** (open; Follow the signal, asks `drug` and `off`). Keys come from ApBioMath.signal: higher
  when the second dish's count is at least 1.4 times the first, lower at 0.7 or less, about the same between 0.92 and 1.08;
  ratios in between are never asked. Agents: a receptor antagonist; cholera toxin and a mutant G protein that cannot
  break down GTP (locked on); a mutant G protein that cannot pick up GTP (locked off, applied to the stimulatory G
  protein); IBMX and a phosphodiesterase inhibitor; H-89 and a PKA inhibitor. Off: the share of glucose release's rise
  left after washout (more than half, a twentieth to half, under a twentieth; values near 0.5 and 0.05 never asked), and
  what switches each step off in a normal cell (epinephrine leaving the receptor, GTP hydrolysis, phosphodiesterase,
  phosphatases for both kinases). Cholera toxin on liver cells: acceptable as a lab case (hepatocytes carry GM1, and the
  toxin is used to raise cAMP in them), but it needs roughly 15 to 60 minutes before it acts (uptake, transport to the ER,
  ADP-ribosylation of Gs alpha), so since the review fixes of 2026-12-23 every problem says the cells were treated **an
  hour beforehand** (keys unchanged; an hour of pretreatment only strengthens "higher"). The off ask's "left" part is read
  from a figure of the model's glucose release after the washout (the share of the rise left, 0 to 180 s, capped at 100%,
  dashed lines at half and a twentieth, the asked time marked), so the timing classes no longer rest on remembering the
  model.
- **sig-v2-pka-pde4** (open; Follow the signal, ask `drug`, a PKA inhibitor). The model keys cAMP "about the same" with a
  PKA inhibitor: PKA acts only downstream. In real cells PKA also phosphorylates and activates PDE4 and desensitizes the
  receptor (feedback), so blocking PKA would let cAMP rise somewhat above the untreated dish. Fine at AP level, where PKA
  is taught as acting downstream only; no problem asks for the feedback. Review bio4 should fix 11.
- **sig-v2-glucose-1-phosphate** (open; the Signal transduction page and ask `amp`). Glycogen phosphorylase releases
  glucose 1-phosphate, not glucose; the liver turns it into glucose 6-phosphate and then glucose (glucose 6-phosphatase)
  before it leaves for the blood. The model counts "glucose units" off glycogen, and the picture's last row is "Glucose
  out". Where it matters the words say so: "How this model works" and the `amp` problem text say each unit comes off as
  glucose 1-phosphate that the liver cell turns into glucose, and the practice figure's last step reads "glucose
  1-phosphate, then glucose". Review bio4 should fix 12.
- **sig-v2-practice-amp** (open; ask `amp`). The amplification sums use stated per-step numbers (each receptor switches
  on 10 to 100 G proteins, each cyclase makes 50 to 1,000 cAMP a second, a rod's rhodopsin switches on 100 to 500
  transducins a second, each phosphodiesterase there breaks 400 to 2,000 cGMP a second); G protein to adenylyl cyclase
  and transducin to phosphodiesterase are one to one. Realistic orders of magnitude; the problem states every number.

- **lens-induction** (open, 6.6, `bio-cell-specialization-19`). The optic-cup transplant and filter result are the
  classic textbook account; lens induction actually involves several earlier signals, and transplant results differ by
  species. Kept as a simplified example of induction by a diffusing signal.
- **trpR-autoregulation** (open, 6.5; review u6). The trp repressor also represses its own gene, *trpR*, so
  tryptophan lowers repressor synthesis a few-fold. The course says the repressor is "made" and activated by
  tryptophan without mentioning this; the predict item `bio-gene-regulation-16` no longer keys "repressor made:
  no change" (that variable was replaced). Outside the framework; no item depends on it now.
- **lens-induction-species** (open, 6.6; review u6). The flank-transplant result comes from some frog species
  (not all), and the filter (transfilter) result from chick and mouse work, so `bio-cell-specialization-19` now
  says "some vertebrate embryos" instead of "a frog embryo". Keep or simplify further.
- **trp-attenuation** (open, 6.5). Attenuation of the trp operon is not taught; the operon is presented as controlled by
  the repressor alone. Outside the framework; flag if a teacher wants it as going-further.
- **lac-catabolite-mechanism** (open; Unit 6 simulator `operons`). OpenStax 16.2 explains the glucose
  effect only through cAMP and CAP (its Table 16.2: glucose + lactose gives "some" transcription). In
  *E. coli* much of the glucose effect is inducer exclusion (glucose transport inhibits the lactose
  permease, so less allolactose forms), and the cAMP story is debated. Meanwhile: the tool follows the
  CAP–cAMP account and sets "repressor off, no CAP" at 10% of full; confirm.
- **lacz-allolactose** (open; same simulator). Lactose becomes allolactose only through β-galactosidase,
  so a cell with no working *lacZ* cannot be induced by lactose (labs use IPTG). Many AP-style items
  treat *lacZ*⁻ + lactose as "mRNA made, no enzyme". Meanwhile: the model treats lactose as giving
  allolactose in every cell, and the box says so; no question depends on it. Also ignored: the
  permease (*lacY*), polar effects of *lacZ* mutations, and trp attenuation.
- **repressor-blocks-polymerase** (open; same simulator). OpenStax says the bound repressor keeps RNA
  polymerase from binding the promoter; for lac, the repressor and polymerase can bind together and
  the repressor mainly blocks initiation. Meanwhile: the tool says the repressor "blocks RNA
  polymerase" and draws the polymerase off the DNA; confirm the wording.
- **operon-parameters** (open; same simulator). Rates 1 / 10 / 100, mRNA half-life 2 min, enzymes
  diluted by growth with a 40-min doubling, instant input changes and one F′ copy are illustrative
  choices, not measurements; the merodiploid mode is marked "going further" as beyond the course.
- **popgen-model-order** (open; Unit 7 simulator `hardy-weinberg-drift`). The model's life cycle (selection on adults →
  mutation → migration into the gene pool → mating with inbreeding F → Wright-Fisher sampling of N adults) is one
  common textbook ordering; others apply migration to adults or drift to gametes, which changes small-N results slightly.
  Migrants join the gene pool, so migration never makes genotypes depart from Hardy-Weinberg (a real mixing of adults
  can). "Non-random mating" is modeled only as inbreeding (F); assortative mating is not. Meanwhile: the rules are in
  the tool's box and the items say "in this model" where it matters; confirm.
- **hw-drift-chi-df** (open; same simulator; see hw-chi-square-df). The tool shows the χ² decision for both df 2 and
  df 1 and says when they differ; Table 3's data (χ² 0.48 and 16.0) give the same decision under both.
- **tree-group-words** (open; Unit 7 simulator `tree-reading`). Paraphyletic vs polyphyletic is decided from tips
  only: not a clade, and the left-out descendants of the MRCA form one clade → paraphyletic, otherwise polyphyletic.
  Textbooks define polyphyly by the group not including its common ancestor (often traced to convergent traits), which
  tips alone cannot show. Meanwhile: items key only "clade or not"; the words appear in tool feedback; confirm.
- **tree-teaching-values** (open; same simulator). The primate DNA tree uses rounded, ultrametric teaching values
  (human–chimp 1.2%, gorilla 1.6%, orangutan 3.1%, macaque/baboon 6.4%, macaque–baboon 2.0%), close to genome
  comparisons but not measurements; the clock item assumes a 6-million-year human–chimp split and a constant rate
  (answer 15.5 Myr; published orangutan split estimates run about 12-16 Myr). Characters: lampreys counted as having a
  vertebral column (they have only small vertebral elements), "amnion" used for the mouse and kangaroo instead of
  "amniotic egg". Confirm.

- **openstax-license** (open, owner). The OpenStax *Biology 2e* page fetched on 2026-10-03 shows a
  CC BY-NC-SA notice and a no-AI-ingestion line, while the course credits OpenStax figures as CC BY 4.0.
  Check which license applies to the figures already used before launch. The operons tool uses no
  OpenStax text or figures.
- **glycolysis-universal** (open, 7.7). The framework lists glycolysis among features shared by all life. Many archaea
  run modified versions with different enzymes (modified Embden-Meyerhof and Entner-Doudoroff variants). Notes and
  figure say "glycolysis or close variants of it". For your exam: glycolysis is a universal, conserved pathway.
- **two-domain-tree** (open, 7.7, `three-domains` figure). Recent genome data (Asgard archaea) suggest eukaryotes arose
  from within Archaea, a "two-domain" tree. The course teaches three domains with Archaea closer to Eukarya than to
  Bacteria, as the framework does. For your exam: three domains.
- **luca-membrane** (open, 7.7 notes going-further). Bacterial/eukaryotic ester lipids versus archaeal ether lipids
  leave LUCA's membrane unresolved; presented as an open question.
- **illustrative-data-u7b** (open, 7.7-7.12). These stimuli are built for teaching and are not published data sets:
  yeast-human gene swaps (pattern after Kachroo et al. 2015), kdr mosquito curves, E. coli fitness table (shape after
  the Lenski long-term experiment), myxoma virus and rabbit table (pattern after Fenner's surveys), HIV model numbers,
  stream-fish crosses, tetraploid wildflower, snail rib chart, rice blast mixtures (pattern after Zhu et al. 2000),
  wild-cat genetic rescue table (pattern after the Florida panther), sickle-cell survival bars, spark-experiment
  curves and clay-vesicle table (pattern after Hanczyc et al. 2003, about 100-fold). Confirm the stems never present
  them as real measurements.
- **primate-clock** (open, 7.9, `phylogeny-s3`). Pairwise differences (12, 16, 31, 62 per 1,000 bases) approximate
  genome-wide divergences; the orangutan calibration of 15 million years gives 5.8 (human-chimpanzee), 7.7 (gorilla)
  and 30 (macaque) million years. Published estimates vary (human-chimpanzee 5-7, orangutan 12-16).
- **turtle-placement** (open, 7.9, `phylogeny-s2`, `bio-phylogeny-16`). The tree puts turtles as the sister group of
  crocodiles plus birds, the current genomic consensus. Older textbooks place turtles outside the other reptiles.
  Items depend only on crocodile-bird sister status and on birds being inside reptiles, which both views share,
  except `bio-phylogeny-7` (turtle equally related to crocodile and sparrow), which holds under both.
- **lamprey-skull** (open, 7.9 `cladogram-traits`). "Skull" is used instead of "vertebrae" for the lamprey branch
  because lamprey vertebral elements are rudimentary; the figure is otherwise the standard vertebrate cladogram.
- **apple-maggot-sympatry** (open, 7.10). The apple maggot fly is presented as likely sympatric speciation in progress;
  some studies find that part of the variation came from an older allopatric phase (inversions from Mexican
  populations). For your exam: it is the standard example of sympatric divergence by host shift.
- **early-atmosphere** (open, 7.12). Miller-Urey used a reducing atmosphere; many geologists now favor a mostly
  CO₂-N₂ atmosphere, which gives lower yields unless buffered. Notes say so; `bio-origin-of-life-5` asks for the test.
  For your exam: the Miller-Urey experiment shows abiotic synthesis of organic monomers from simple molecules.
- **earliest-life-date** (open, 7.12). 3.5 billion years (stromatolites, microfossils) is used as "widely accepted";
  3.7-billion-year Isua structures and 4.1-billion-year graphite in zircon are contested. First eukaryote fossils are
  given as about 1.8 billion years (estimates 1.6-1.8). For your exam: Earth 4.6, life by about 3.5 billion years.

- **u7a-illustrative-data** (open, Unit 7 topics 7.1-7.6). Invented data in realistic proportions, not measurements:
  mouse enclosures and meadow-plant fitness (`natural-selection-intro-s1`, `-s2`); finch beak depth by hatch year
  (`natural-selection-s1`, modeled on the Daphne Major drought of 1977 and wet year of 1983, not the published values)
  and the grassland-bird tail experiment (`natural-selection-s2`, the design of Andersson's 1982 widowbird study, own
  numbers); the corn oil lines (`artificial-selection-s1`, shaped like the Illinois long-term experiment, values rounded
  and simplified; the notes describe the real experiment) and the antibiotic MIC flasks (`-s2`); the fruit-fly drift
  lines (`population-genetics-s1`, simulated with binomial sampling) and the isolated grouse-like population
  (`-s2`, modeled on Illinois greater prairie chickens, own numbers); the three plant populations and four beetle
  lines (`hardy-weinberg-s1`, `-s2`; line 2 follows q' = q/(1 + q), line 3 q' = 0.9q + 0.01); the canyon layers with a
  hypothetical 14-million-year half-life (`evolution-evidence-s2`); FRQs `frq-finch-drought-graph`,
  `frq-wildflower-drift` and `frq-stickleback-armor` (stickleback *Eda* alleles are real; the counts and the trout
  story are invented). Confirm acceptable.
- **cytochrome-c-counts** (open, 7.6, `evolution-evidence-s1`). Differences from human cytochrome c (chimpanzee 0,
  rhesus 1, rabbit 9, dog 11, horse 12, chicken 13, bullfrog 18, tuna 21, baker's yeast 44, kangaroo 10 in item 5's
  why) are the classic textbook values from older protein-sequence tables; some sources give yeast 45 and differ by
  one elsewhere. Labeled "approximate"; no key depends on a one-position difference. The notes' hemoglobin β table
  (gorilla 1, rhesus 8, mouse 27, chicken 45, frog 67) is the same kind of classic value. Check against a sequence
  database if a reviewer wants exact counts.
- **vestigial-meaning** (open, 7.6). Taught as "reduced, with most or all ancestral function lost", with whale hip
  bones anchoring reproductive muscles as the caution that vestigial does not mean useless. The human appendix is
  deliberately not used (it has immune functions, and older materials call it vestigial). For your exam: a vestigial
  structure is a reduced remnant of an ancestral structure; either wording earns credit.
- **u7a-history-numbers** (open, 7.1-7.6). Figures stated from general knowledge, rounded: peppered moth dark form
  first recorded 1848 and about 98% near Manchester by 1895, the *cortex* transposon dated to about 1819 (2016
  study); Pingelap typhoon about 1775 with about 20 survivors and roughly 1 in 10 islanders with achromatopsia today;
  northern elephant seals reduced to "perhaps a few dozen" in the 1890s (published estimates range from about 10 to
  100) and over 200,000 now; Florida panthers 20-30 in the early 1990s and eight Texas females released in 1995;
  Ellis-van Creveld syndrome about 1 in 200 Lancaster County Amish births; Gorongosa tuskless females about half of
  war survivors against under one in five before; MRSA reported 1961; dogs domesticated at least 15,000 years ago
  (estimates range higher); corn from teosinte about 9,000 years ago; *Tiktaalik* about 375 million years, found 2004.
  Wallace's fever is placed only "in the islands of the Malay Archipelago" (Ternate or Gilolo is disputed).
- **stabilizing-birth-weight** (open, 7.2, `bio-natural-selection-11`). The 1935-1946 London hospital data (Karn and
  Penrose) are the classic stabilizing-selection example; modern medical care has weakened the pattern. The item
  states the dates, so the key holds.
- **fox-correlated-traits** (open, 7.3 notes, `bio-artificial-selection-15`; review u7a). The Belyaev farm-fox floppy ears
  and piebald coats are taught as side effects of selecting tameness (pleiotropy, the usual textbook account). Lord et
  al. (2020) argue the founding fur-farm foxes already carried some of these traits and that the "domestication
  syndrome" link is weaker than claimed. For your exam: correlated traits change when selection acts on genes with
  several effects; the item keys only that idea.
- **scale-eater-handedness** (open, 7.2, `bio-natural-selection-16`, notes; review u7a). Hori's (1993) Lake Tanganyika
  scale-eater is the classic frequency-dependent example and the item says the mouth direction is inherited. Later
  work finds the asymmetry continuous and partly plastic, not a simple two-allele trait. For your exam: rare-form
  advantage keeps both forms near equal frequency; no key depends on the genetics.

Unit 8 (Ecology), raised by its author, 2026-10-03:

- **u8-illustrative-data** (open). Every Unit 8 stimulus and FRQ uses invented numbers modeled on
  classic studies (choice chambers, photoperiod night breaks, a Mauna Loa-type CO₂ record, Paine's
  sea stars, Connell's barnacles, Gause's *Paramecium*, hare and lynx, grassland diversity plots,
  Great Lakes PCBs, an oxygen sag below an outfall). Values are plausible, not measurements, and no
  item depends on matching a published figure. Confirm a label such as "model data" is not needed.
- **trophic-efficiency-10** (open). The "10% rule" is a rule of thumb (real trophic efficiencies run
  from under 1% to about 20%). Meanwhile: notes call it an average and a "For your exam" box says to
  use 10% only when no data are given (`energy-flow-ecosystems`).
- **r-k-selection** (open). Research ecology treats r/K selection as a dated simplification; the
  exam still uses the labels. Meanwhile: taught as two ends of a range, with a "For your exam" box
  (`population-ecology`).
- **hare-lynx-cause** (open). How much of the snowshoe hare cycle is driven by predators and how much
  by winter food is debated; fenced-plot experiments point to both. Meanwhile: notes give both, items
  `bio-population-density-3` and `-5` key the predator-prey lag and food limitation, and a "For your
  exam" box explains the choice.
- **diversity-stability** (open). The diversity-stability link was long contested (models predicting
  the reverse); field experiments support it for community-level production more than for single
  populations. Meanwhile: the general rule is taught with a "For your exam" box (`biodiversity`).
- **trophic-cascade-examples** (decided by the author, confirm). The Yellowstone wolf-elk-aspen cascade
  is contested, so the course uses lake bass-minnow-zooplankton experiments and sea otters instead.
- **otter-orca** (open). The 1990s Aleutian sea otter decline is usually attributed to killer whales,
  but that explanation has critics. `frq-keystone-otter` calls it "the leading explanation"; no point
  depends on the cause.
- **dead-zone-oxygen** (open). Low dissolved oxygen in eutrophic water comes from decomposition of dead
  algae (bottom water, dead zones) and from algal and microbial respiration at night (dawn lows in
  streams). Meanwhile: the course says decomposers use most of the oxygen in deep water and teaches the
  dawn low separately (`ecosystem-disruptions` notes, figure `eutrophication-chain`, stimulus s1).
- **photoperiod-mechanism** (open). Lessons say plants "measure the night" with phytochrome (red light
  to the active form, far-red back, slow reversion in the dark) and leave out the flowering signal
  (florigen/FT protein) and the circadian clock's role. Check this simplification, and that
  long-day plants are fairly described as flowering when the night is shorter than a critical length.
- **kinesis-pill-bugs** (open). The pill bug stimulus (`environment-responses-s1`) builds a humidity
  kinesis into its data (no steering at the border). Real isopods also show other responses; the
  stimulus states its own data, and the items key only what those data show.
- **seal-logistic** (open). `frq-seal-logistic-growth` gives r_max = 0.12 per year and K = 10,000 for a
  gray seal colony; the counts were generated from the logistic equation with small rounding, so
  part (b) (300 per year) matches r_max K/4 exactly. Real colonies fluctuate more.
- **population-growth-model** (open; Unit 8 simulator `population-growth`). The tool steps the formula sheet's
  continuous equations with Euler's method (Δt from 1 to 0.1 years), so with Δt = 1 exponential growth is
  N₀(1 + r_max)^t, below N₀e^(r_max·t); the box says so. Events remove a fixed share at one instant and leave K
  unchanged; N is a real number (no demographic chance). Predator-prey and competition modes were left out
  (8.5 terms). Confirm the wording "per-capita growth rate" for (dN/dt)/N and r_max as its maximum.
- **energy-flow-model** (open; Unit 8 simulator `energy-flow`). Illustrative choices: producer respiration 50%
  of GPP, 10% of each level's stored energy stored by the next (trophic efficiency as a ratio of production),
  consumers respiring 80% of what they absorb (so they absorb half of the level below), 4 kcal per gram of dry
  mass, and turnover rates (P/B) per level that make the open-ocean biomass pyramid inverted. Real trophic
  efficiencies range about 5-20% and endotherms respire more than 80% of assimilated energy; textbooks state the
  "10% rule" against different quantities (energy available, production, biomass). Confirm the definitions.
  Tools v2 (2026-11-18): Explore's cause line says "90% lost as heat" for everything not passed on (the usual AP
  shorthand; the part eaten by decomposers also ends as heat), while "?" splits it into respiration heat and
  decomposers. Confirm the shorthand is acceptable.
- **biomagnification-rule** (open; same simulator). The toxin's concentration rises by retained share ÷
  (1 − respiration share) per level (×5 with the defaults), a simple mass-balance rule; real biomagnification
  factors vary widely by toxin, species and fat content. Biomagnification is taught in 8.7, so the mode is
  labeled "from Topic 8.7" and its item is tagged `ecosystem-disruptions`.
- **u8-review-defaults** (review u8, 2026-10-03). The independent check found every Unit 8 default above
  defensible for the exam: the numbers in `seal-logistic` fit the logistic curve (r_max 0.12, K 10,000)
  to within rounding, the simulators' tables match their models, and no key depends on a contested point.
  Still open for a person: the "model data" label (`u8-illustrative-data`) and the definitions in
  `energy-flow-model`.
- **hibernation-mechanism** (open, 8.1, `bio-environment-responses-17`, notes; review u8). Hibernators
  actively suppress metabolism before and as body temperature falls; the cold then slows reactions further
  (a temperature, Q10, effect). The notes and the item's explanation now say both; the key ("reactions run
  slowly when cold, so it makes and uses far less ATP") is kept as the exam-level idea.
- **migration-cue** (open, 8.1, `bio-environment-responses-19`; review u8). Caged-warbler work (Gwinner) also
  shows a circannual clock that keeps migratory restlessness going under constant day length. The key now
  says day-length change, with food and temperature steady, is enough for migratory behavior, and the
  explanation notes that the design cannot separate day length from an internal yearly clock.

- **carbohydrates-amylase-yield** (open, 1.3; second pass u1). `carbohydrates-s1` (invented data) has
  salivary amylase release 9.2 of 10 mg of glycogen and 7.9 of starch as "sugar" in 60 min. α-amylase
  cannot cut α-1,6 branch points and gives maltose, maltotriose and limit dextrins, so near-complete
  release reads high if "sugar units" means free sugars; read as reducing sugar or small fragments it
  is plausible. No item depends on the absolute values (items 1-5 compare tubes). Meanwhile: kept.
- **exo-enzyme-slowing** (open, 1.2; second pass u1). After the first review, `macromolecules-intro-s1`
  uses an enzyme that cuts single units off chain ends. `bio-macromolecules-intro-3` keys "fewer
  unbroken bonds left" for the slowing release; for an end-cutting enzyme the rate depends more on
  chain ends and on substrate running low than on the total number of bonds. The keyed answer is the
  intended exam-level idea (substrate depletion) and no distractor is better. Meanwhile: kept; a
  reviewer may want "less polymer left to cut" wording.
- **mercury-fat-soluble** (open, 8.7; second pass u8). Notes, glossary, `bio-ecosystem-disruptions-21` and the
  energy-flow tool group mercury with DDT and PCBs as "fat-soluble", stored in body fat. Methylmercury, the form that
  biomagnifies, binds mainly to proteins (thiol groups) in muscle and is excreted slowly; DDT and PCBs are the
  fat-stored ones. The exam-level rule (persistent and poorly excreted, so it biomagnifies) is right, and no key
  depends on where mercury is stored. Meanwhile: kept as written; confirm, or change to "persistent, stored in body
  tissues (DDT and PCBs in fat, mercury mostly in muscle)".
- **choice-chamber-temperature-control** (resolved 2026-10-06, `frq-choice-chamber-light` part c; second pass
  u8). The rubric accepted "run a control chamber with both halves dark", which checks for a side preference but
  does not rule out a temperature difference. That accepted wording and the matching clause in the point are removed;
  heat filter, cool light or matched thermometer readings remain.
- **ci-tool-direction** (open, low priority; `bio/data/tools/confidence-intervals.json`, `genCi` in
  `bio/assets/tools/bio-skill-problems.js`). The generator puts the second group's mean above or below the first at
  random, so the `bean-light` context can produce dim-lamp plants heavier than bright-lamp plants, which reads as
  implausible biology (the other four contexts are fine either way). Not changed (code). Meanwhile: practice numbers
  only; no conclusion depends on the direction. Option: let a context fix the sign, or drop the lamp wording.

## Map content to confirm

- **map-enrichment** (open). Some examples the 2025 changes reportedly dropped or no longer
  name are kept in the map as enrichment: plasmodesmata (4.1), peppered moth (7.2), lac and trp
  operons by name (6.5, needed by the operon simulator), rubisco/RuBP/G3P (3.5; enzyme names
  are outside the exam beyond ATP synthase). Question writers must not treat them as required
  knowledge. Someone with the official CED should confirm.
- **ci-overlap-rule** (pending review). The confidence-interval tool teaches the course rule of
  thumb: ±2 SE bars that do not overlap → the difference is likely significant; overlapping →
  not shown to be significant. Strictly, slightly overlapping 95% CIs can still differ at
  p < 0.05. The tool says so, and its problems avoid bars that nearly touch (`ciBorderline`).
- **graph-line-vs-scatter** (pending review). For means at set values of a continuous
  independent variable the graph builder prefers a line graph but also accepts a scatter plot
  (`alsoAccept`), with a note, since many rubrics take either; for measured individuals only a
  scatter plot counts. A teacher should confirm.
- **ci-wording** (pending review). The tools describe a 95% CI as "the range that very likely
  contains the true mean": fine at this level, not the strict frequentist meaning.
- **water-heating-hydrogen-bonds** (pending review). The water/oil drill explains water's high
  specific heat as heat going into breaking hydrogen bonds before molecules speed up: the
  textbook explanation, a simplification of the physics.
- **chi-square-df3** (resolved 2026-10-03). The critical value for df 3 at p = 0.05 is 7.82 as
  printed on the formula sheet (exact 7.815); the tool accepts 7.81 and 7.82.
- Independent accuracy review (2026-10-03) of both simulators and every skills tool: numbers,
  formulas, tables and fixed answers recomputed and correct apart from df 3 (fixed); wording
  fixes applied (red blood cell swelling, lysis threshold, potato gradient, control definitions,
  salivary amylase, snapdragon notation, the n − 1 reason). Design drills were replaced by the
  real set on 2026-10-03; a teacher review is still open (design-drills-review).
- **osmosis-model-numbers** (pending review). The osmosis simulator's potato numbers (cell sap
  0.33 osmol/L, 45% non-water mass, wall modulus 15 bar) and red blood cell lysis at 1.55× volume
  are illustrative (lysis is tested on mass, which tracks volume here), chosen to give lab-like curves (zero crossing ≈ 0.30 M sucrose at 22 °C,
  hemolysis near 0.46% NaCl). NaCl is treated as i = 2 (real ≈ 1.9); the page says so.
- **enzyme-model** (pending review). Temperature and pH scale Vmax only (not Km); denaturation is
  modeled as instant and reversible. Both simplifications are stated on the page.

## Legal and launch (site registration, 2026-10-03)

- **minor-buyers** (open). terms.html lets someone under 18 buy with a parent or guardian's
  permission (the parent accepts the terms; under 16 the parent should buy, Polar's rule), and the
  dialog and premium.html now say so. A lawyer should confirm that this is enough for a course
  sold to high-school students (contract capacity, Polar's buyer terms, refunds to a parent).
  Meanwhile the existing terms stand, unweakened.
- **student-privacy-laws** (open). A site marketed to teachers for a high-school course may be an
  "operator" under student-privacy laws such as California's SOPIPA and similar state laws. The
  site already does what those require as far as we know (no targeted ads, no profiling, no
  selling, deletion on request), and privacy.html#schools says so. A lawyer should confirm, and
  confirm the 30-day deletion promise to schools.
- **ndpa** (open). privacy.html#schools says LevlPrep is willing to sign the SDPC National Data
  Privacy Agreement (the brief asked for it). The owner should confirm before a district asks;
  the NDPA has security and breach-notice terms to check.
- **retention-unknowns** (open). Not knowable from the code: Umami Cloud's retention of
  analytics, Supabase backups (how long a deleted account survives in a backup), Resend's
  message logs, Cloudflare's request logs. privacy.html points to "How long things are kept",
  which says the providers keep short-lived logs. Look these up and add numbers if they matter
  to a school. Question reports, error reports and the page counter are never deleted by code.
- **cram-kit-claim** (resolved 2026-10-03). The cram kit exists (`bio/cram.html`, spec decision 26),
  so premium.js now lists "The cram kit: a study plan fitted to your weakest units, and timed mixed
  sets" as Premium (no "from March 2027"), and the free list adds "The cram-kit study plan outline,
  printable". The proposed Polar description (spec section 6) was updated to match.
- **free-simulator** (open). The free list says "One simulator"; `ApBioCore.allowed('tools')`
  locks every tool when locked. The tools branch (0.4b) must free exactly one simulator, or the
  line changes.
- **polar-product-name** (open). The product name proposed in the launch checklist (spec section
  6) uses the mark as an adjective with the ®; receipts and Polar's pages then carry it. Confirm,
  or name it "LevlPrep Biology Premium (through June 30, 2027)" instead.

## Tools upgrade accuracy review (2026-10-09)

- **enzyme-reversible-denaturation** (logged). `ApBioMath.enzyme` makes the folded fraction a
  function of temperature alone, so cooling a "denatured" enzyme restores its rate in the
  simulator. Real heat denaturation is often irreversible (aggregation). The explore text says so
  ("This model treats unfolding as set by the temperature alone; many real enzymes stay unfolded
  after cooling"), and the predict mode never asks a hot-then-cool question. Defensible as is;
  owner may want the howItWorks box to say it too.
- **osmosis-bag-nacl** (logged). The dialysis bag model treats the tubing as impermeable to every
  solute, including NaCl. Real dialysis tubing (MWCO ~12-14 kDa) passes Na⁺ and Cl⁻ quickly, so
  a sucrose bag in NaCl would in reality end near the sucrose-only result. The explore mode still
  allows NaCl outside the bag; the "why" text now says real tubing passes NaCl, and the
  Predict challenges use sucrose only for the bag. Owner: drop NaCl from the bag system, or keep
  it as a labeled idealization.
- **simpson-formula-variant** (logged). The review brief described the College Board form as
  1 − Σ n(n − 1)/N(N − 1). The AP Biology Equations and Formulas sheet (and the course's
  architecture doc, tool and every cited study guide) uses D = 1 − Σ(n/N)². The tool keeps
  (n/N)²; the n(n − 1)/N(N − 1) form is the finite-sample (unbiased) variant used in some ecology
  texts and IB. Owner: confirm against the current printed formula sheet (the PDF could not be
  fetched from this container).

## Justification trainer and unit tests (2026-10-17)

New content: 32 prompts in `bio/data/justify/` (spec decision 29), checked by a separate helper that
did not write them (`docs/apbio-reviews/justify.md`: 1 error, 13 fixes, 9 notes). The error (a
chi-square rounded to 8.05 instead of 8.04), every fix and four notes were applied; these stay open:

- **justify-gc-stacking** (open). `u1-gc-content-melting` explains the higher melting point of G-C
  rich DNA by the third hydrogen bond, the usual course explanation; base stacking contributes
  more of the extra stability. Decide whether to add a stacking clause.
- **justify-batch-culture** (logged). `u8-paramecium-logistic` now says fresh food was added every 2
  days, so "carrying capacity" fits the culture (a closed batch culture levels off, then declines).
  Confirm the wording.
- **justify-free-prompts** (open). The first 3 prompts in course order are free and the rest
  Premium (feature `justify`), as in the other AP courses; open to everyone while nothing is locked.
  Owner to confirm, or make the trainer free.
- **justify-hw-df** (logged). `u7-hw-chi-square` gives the critical values for 1 and 2 degrees of
  freedom and its chi-square (8.04) exceeds both, matching the course's stated handling.
- **justify-teacher-review** (open). None of the prompts has been seen by a biology teacher yet
  (Beta note on the page).

## Tool audit fixes (2026-10-27, branch fix-bio-tools)

Accuracy review of the tool fixes (per-part checking with slip messages, water potential Explore,
design-drill setup sketch, CI New sample, rates tangent, meiosis chiasma); every must-fix applied.
These stay open:

- **drills-unstated-controls** (open). After Check, the design drills' setup tags label every
  option that is not the IV, DV, a sample size or a named confound "kept the same", but some setups
  never say so: `seed-respirometer` (time before readings, amount of KOH), `quorum-signal` and
  `antibiotic-step` (starting number of cells), `elodea-light-color` (bicarbonate, water
  temperature), `rabbit-fur-temperature` (patch size), `vestigial-temperature` (larval food). Add a
  clause to each setup ("each tube gets the same amount of KOH ...") or give those options a
  `whyOptions` line.
- **rates-tangent-estimate** (logged; updated tools v2, 2026-11-19). The old tool's draggable tangent showed a
  centered difference between neighbouring readings, so near t = 0 it underestimated the initial rate. The rebuilt
  tool (Rate at a moment tab) uses the slope of a monotone cubic through the six readings (5.65 mL/min at 0 min,
  more than the first minute's 4.90), still shown with "≈". Confirm an estimate from a smooth curve is acceptable.
- **osmosis-explore-plant-cell** (logged, tools v2, 2026-11-17). The rebuilt Osmosis tool's Explore uses an
  idealized plant cell (cell sap 0.30 osmol/L, just full, ψp = 0 in the isotonic solution, wall stiffness 60 bar),
  so it is flaccid at 0.30 M, turgid below and plasmolyzed from the next stop up (0.35 M), as textbooks draw it.
  Real tissue (and the potato core in the tool's questions) starts slightly turgid, so its "no change" solution
  is a little weaker than its cell sap and it passes through a flaccid range before plasmolysis. Owner or teacher:
  is the idealized cell right for free play, or should Explore use the potato core's numbers?
- **enzyme-explore-drawing** (logged, tools v2, 2026-11-18, 3.3). The rebuilt Enzyme activity tool's rate is the
  model's, unchanged. Its picture adds four conventions the model does not have: (1) a denatured enzyme never
  refolds (on a drag back the unfolded ones fade and new enzyme comes in, labelled), though the CED says some
  denaturing can be undone; (2) a pH more than about 3 units from the best is drawn as denaturing and nearer than
  that as a change of the active site's charges only, which is undone (the model has one ionization curve);
  (3) molecules are drawn much faster when warm than the real change in speed; (4) no molecule is drawn unfolded
  until a quarter are unfolded in the model, so nothing looks denatured at the optimum. Owner or teacher: are
  these right for free play?
- **osmosis-tonicity-words** (open, 2.7). The tool names the solution hypotonic, isotonic or hypertonic by its
  solute concentration against the cell's. For a walled cell with turgor, "isotonic" (equal solute) and "no net
  water movement" (equal water potential) are not the same solution; textbooks and AP materials use the words
  both ways. Meanwhile: Explore's two cells are built so the two meanings fall on the same stop (0.30 M), and the
  Predict challenges ask for direction and state, never for the word.
- **osmosis-arrows-settled** (closed 2026-11-17, owner rounds 1 and 2). The settled picture no longer keeps water
  arrows: they are drawn only while water is moving (during a change and in the replay), in the direction it is
  really going, and the cause line tells the same change ("Less solute than before → water potential outside
  rises → water moves back in") only while those arrows show; once settled it is the settled story again. With
  reduced motion a still mark ("water moved in") shows for 2.6 s instead. Nothing left to decide.
- **osmosis-burst-new-cell** (logged, owner round 2). A burst red blood cell does not heal: when the solute is
  raised again the old cell fades and a new cell goes into the new solution, marked "new cell" for about two
  seconds. Teacher: confirm the wording.
- **water-potential-explore-fixed-sap** (logged, tools v2, 2026-11-18). The rebuilt Water potential tool's Explore
  holds the cell's solute potential at −9.8 bar (0.40 M sucrose at 22 °C, rounded to 0.1 bar before adding) while
  the student drags the pressure from 0 to 9.8 bar. A real cell's sap is diluted a little as it takes up water and
  turgor rises; textbooks and the lab manual hold ψs fixed for a walled cell, whose volume changes by a few percent.
  Pressure stops at 9.8 bar, where the cell's total reaches 0, the value of pure water. Teacher: confirm holding ψs
  fixed is right for free play (the practice problems are unchanged and keep 0.01 bar).
- **hw-explore-snapdragons** (logged, tools v2, 2026-11-18). The rebuilt Hardy-Weinberg tool's Explore draws 100
  snapdragons (RR red, RW pink, WW white; incomplete dominance) sorted into the four plots of the gene pool square,
  with the same p in pollen and eggs, in steps of 0.1. Teacher: confirm that (1) writing the alleles R and W on the
  picture (C^R and C^W in "?") is acceptable, (2) a sorted bed is clear enough as a model of a randomly mating
  population (the note in "?" says real plants are scattered), and (3) leaving the hidden carrier of a recessive
  trait to Test yourself is right for free play. Review round 1 (2026-11-18): the hidden carrier is now met in Test
  yourself on a second bed of pea plants (complete dominance), not only in the calculations.
- **hw-pea-bed** (logged, tools v2 review round 1, 2026-11-18). Hardy-Weinberg targets 1 and 3 use a bed of pea
  plants, A purple dominant over a white (OpenStax uses pea plants for its Hardy-Weinberg example). Real peas mostly
  self pollinate, while the bed assumes random mating. Teacher: confirm peas are acceptable here, or name another
  complete dominance species with two flower colours.
- **chi-crit-p01-df1** (closed, tools v2 review round 1, 2026-11-19). The table printed 6.63 for p = 0.01, df 1;
  the College Board's AP Biology "Equations and Formulas" (lab manual Appendix A, two copies seen by the builder and
  the reviewer) prints 6.64 (the exact value is 6.6349). Changed to 6.64 everywhere it is sourced, together:
  `ApBioMath.CHI_CRIT`, the validator, the chi-square notes table and the two chi-square question stimuli. The
  p = 0.05 row (the one this course grades) was already right. Teacher: if the current sheet prints 6.63, change
  those four places back together.
- **chi-explore-pill-bugs** (logged, tools v2, 2026-11-19). The rebuilt chi-square tool's Explore is a choice
  chamber of 40 (or 80) pill bugs; the null hypothesis is "no preference", so each chamber expects an equal share.
  Let them wander has each bug pick a chamber at random with equal chance (the null true). With whole bugs the real
  chance of crossing the p = 0.05 line is not exactly 5%: about 3.9% for 40 bugs in two chambers, 5.7% for 80, 4.52%
  and 4.89% for four chambers (exact binomial and multinomial sums, review round 1); the tool says "about 1
  run in 20" and "?" gives these numbers. The opening (24 wet, 16 dry) is illustrative, not data. Teacher: confirm
  the wording and that a dark card over two chambers is an acceptable "dark" condition.
- **rates-formula-sheet** (closed, tools v2 review round 1, 2026-11-19). `bio/data/notes/stats-rates.html` said rates
  and percent change are "Both ... on the formula sheet". The current AP® Biology Equations and Formulas sheet (as
  quoted by Cognito's "AP Biology formula sheet" page, read 2026-11-19; the College Board PDF link returned 404) lists
  Rate = dY/dt (dY = amount of change, dt = change in time) under Rate and Growth and no percent change formula; the
  older lab manual Appendix A agrees on both. Reworded in the notes ("A rate is on the formula sheet (written dY/dt);
  percent change is not, so learn it.") and in the `stats-rates` lesson's formula line.
- **rates-explore-catalase** (logged, tools v2, 2026-11-19). The rebuilt Rates tool's Explore draws invented
  readings (0, 4.9, 8.3, 10.5, 12.0, 13.0 mL O₂ over 5 min) with four drawing conventions: the upside down
  cylinder's numbers are printed to read the gas volume from the top; one bubble rises per 0.25 mL; the foam's
  height follows the rate at that moment; a potato core's height is proportional to its mass (constant width). The
  core snaps to whole percents of a 4.00 g start and ranges from −30% to +20%, the usual range for potato cores after
  a day in water or sucrose. Confirm none of these misleads.
- **ci-explore-beans** (logged, tools v2, 2026-11-23). The rebuilt confidence intervals tool's Explore draws invented
  heights of two week old bean seedlings: Full light mean 10.0 cm, Shade 16.0 cm, SD 4.0 cm each, 5, 10 or 20 plants a
  tray, with the shade plants taller because seedlings in shade stretch toward the light. Conventions: changing the
  number of plants keeps each tray's mean and SD exactly (new plants are chosen to fit), so only n changes; New sample
  draws plants from the population and rescales them to their own mean and SD rounded to 0.1 cm; error bars are ±2 SE
  (not the t multiplier, see `ci-two-se`); the overlap is worked out from the shown numbers, and "just touch" (0.0 cm)
  counts as no overlap, "unlikely to be chance" (review round 1: touching ±2 SE bars give p of about 0.01 to 0.02,
  Cumming and Finch about 0.01). The opening (10.0 and 16.0 cm, 5 plants) overlaps by 1.2 cm, so the course rule says
  "may be chance" while a t test gives p = 0.045; the live "?" line says "by the course's rule" and points to the
  strict note. Teacher: confirm the shade taller convention and the opening.
- **ds-explore-radish** (logged, tools v2, 2026-11-24). The rebuilt descriptive statistics tool's Explore draws invented
  heights of radish seedlings 7 days after sowing (sown in the order 3.8, 7.6, 5.2, 4.4, 6.6, 4.9, 5.9, 5.5, 4.6, 6.2 cm,
  so the SE falls with every plant added; 3 to 10 plants, fewer on a phone), measured from the soil to where the two seed leaves meet; a plant may be dragged from
  1.0 to 15.0 cm (15 cm is a very tall, stretched seedling, the outlier the tool is about). Statistics follow the
  AP® Biology Equations and Formulas sheet exactly (s with n − 1, SE = s ÷ √n, the even n median the mean of the two
  middle values). Conventions to confirm: mean and median shown to 2 decimals (data to 0.1 cm); mode and range only in
  "?" (with heights to 0.1 cm a small sample often has no mode, and "?" says "none" then); the ±1 SD band and SE
  bracket only on the Problems figure. Teacher: confirm the heights are plausible and the 2 decimal convention.
- **tree-explore-v2** (logged, tools v2, 2026-11-24). The rebuilt tree reading tool's Explore (`bio/tools/tree-reading.html`,
  `docs/tools-v2-bio-tree-reading-brief.md`) says a shared derived trait "arose once, below node N" and that the tips
  above "inherit it": true on these trees under parsimony, but a trait can also be lost later or arise twice
  (convergence), which "?" mentions only as "unless it is lost later". Cladogram nodes are drawn at heights set by
  nesting (how far a node is from its tips), not by time; "?" says so and the primate tree is drawn to scale. "?" calls
  a group that leaves out some descendants "not a clade (paraphyletic; sometimes called a grade)". The six primates and
  the other organisms are original drawings (faces for the primates). Teacher: confirm the wording and that the
  drawings read as the organisms named.
