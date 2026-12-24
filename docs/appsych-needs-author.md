# AP® Psychology: open questions for a person

Things a person (the owner, or an AP® Psychology teacher) should decide or check. Add to this file instead of
guessing; mark an entry resolved with the date and move it to the end.

## ced-text: learning objectives for Topics 2.7-5.5 were read only through a third-party copy (open, 2026-10-27)

All 35 topic titles are official (the Course at a Glance; they agree with every title the CED extract showed).
The CED PDF extraction stops in Topic 2.6, so the `objectives`, `knowledge` and `exclusions` in
`docs/appsych-ced-map.json` for 2.7 to 5.5 come from Lumisource pages that reproduce the CED codes, cross-checked
against Fiveable (`source` marks them [3P]). Topic 3.3 (Gender and Sexual Orientation) had no essential knowledge
readable at all. A person with the CED should check Units 3-5 and 2.7-2.8 before launch.

## exclusions: some exclusion statements are third party (open, 2026-10-27)

Read in the CED: genetics vocabulary (1.1), the sodium-potassium pump and unlisted neurotransmitters, hormones and
glands (1.3), psychoanalytic dream theory and unlisted sleep disorders (1.5), unlisted monocular cues (2.1).
Third party only: Maslow's hierarchy of needs (4.4), psychosexual stages (3.6, 4.4), names of emotion theories
(James-Lange, Cannon-Bard, Schachter-Singer; 4.7), pragmatics (3.5), delayed, trace, simultaneous and backward
conditioning and expectancy theory (3.7), prenatal stage names (3.2), labeling cognitive abilities and
disabilities (2.8), unlisted disorders (5.4). The authoring guide treats all of them as excluded; confirm against
the CED, and if one is not excluded, the map gains its concept.

## practice-weights: the Section I practice weights are third party (open, 2026-10-27)

The CED table was not readable. The weights in `docs/appsych-dependency-map.json` (`practices[].mcqWeight`:
1 Concept Application 60-70%, 2 Research Methods and Design 20-30%, 3 Data Interpretation 5-15%; Argumentation is
Section II only, which is official) are ranges around the 65/25/10 split Fiveable, Achievable and Cognito agree
on. `checkForms` checks forms against them only when the map sets `"practicesConfirmed": true`.

## mcq-sets: how many multiple-choice sets, and of what kind (open, 2026-10-27)

The exam page says Section I has more graphs, charts, tables and figures than before, standalone items plus sets
sharing one study description or data display (third party). No official count was found. `EXAM_SETS` in
`scripts/lib/appsych-exams.mjs` allows 2-6 study sets, 2-6 data sets and 0-4 figure sets per form until a
person confirms the format (a Bluebook test preview or a released practice exam would settle it). Phase 3 chose
10 sets of 2-5 questions per form (form 1: 4 study, 3 data, 3 figure; form 2: 5 study, 5 data, 2 figure; 35
and 37 of 75 questions in sets), on the reading that the revised exam leans on study summaries and data.

## frq-scoring: AAQ and EBQ rubric lines follow the 2025-2026 scoring guidelines (open, 2026-10-27)

The part structure (AAQ A-F with F worth 2; EBQ A, B(i), B(ii) worth 2, C(i), C(ii) worth 2) and the AAQ Part D
change (identify a safeguard the summary describes and how it was applied, from the October 2025
clarifications) are official. The wording of each rubric line in our FRQs is our paraphrase of what the
guidelines reward; a teacher should read the first few before Phase 3 copies the pattern. The restricted-term
lists differ per prompt; ours are modeled on 2025 set 1 and 2026.

## frq-grader: the AI FRQ grader is not wired for this course (open, 2026-10-27)

`worker/src/frq-grade.js` (`FRQ_COURSES`) and `worker/src/frq-calibration.js` grade the other AP® courses'
10-point rubrics. The AAQ and EBQ (7 points; the EBQ's two-point reasoning with a restricted-term rule and a
different-concept rule for C(ii)) need their own conventions and calibration cases before the grader can be
turned on for psychology (`docs/frq-grader.md`). The FRQ page self-scores meanwhile, as every course does by
default.

## replication: classic studies to teach with their replication status (open, 2026-10-27)

The authoring guide asks for honesty about replication. A person should agree the wording for the classic
studies most likely to appear: the Stanford prison study (methods and demand characteristics criticized; not
named in the CED), Milgram's obedience studies (partial replications under modern ethics), ego depletion and
power posing (failed large replications; not in the CED), the facial feedback hypothesis (the CED says mixed
evidence), the marshmallow test (weaker in larger, more diverse samples), Little Albert (ethics; generalization
unclear), Harlow's monkeys (contact comfort; ethics), Loftus and Palmer (misinformation, robust). Authors add
entries here as they meet others.

Merged from the Phase 1 self-reports (Phase 3, 2026-10-27), each taught as stated; a teacher should approve the
wording: Milgram named as history with Burger's (2009) partial replication and later archival critiques of the
debriefing (`research-ethics` notes, A; `social-situations`, E); the Stanford prison study only in a myth box
(coaching of guards, demand characteristics, the BBC 2002 study; E); oxytocin "trust spray" (later large studies
did not reliably replicate; B, 1.3); Phineas Gage (how much and how long his personality changed is debated; B);
cognitive dissonance with the 2024 multilab replication (Vaidis et al.: attitude change replicated, the high- vs
low-choice effect did not; E); the bystander effect as replicated for individuals, with Philpot et al. (2020) CCTV
data and the misreported Genovese case (E); actor-observer bias softened per Malle (2006) (E); Bobo doll limits (E);
facial feedback (the 17-lab pen-study replication found no effect, later multilab work small effects for some
methods; F, 4.7); the unnamed arousal-injection study (later attempts did not fully replicate; F); stereotype
threat (real but smaller and less consistent than early studies; C, 2.8); word priming robust, behavioral priming
not replicated (C); growth mindset (small average effect, larger for struggling students; C); the marshmallow test
and Harlow (1958) with its ethics and the generalization limit (D).

## help-scope: the 988 note outside Unit 5, and for non-US readers (open, 2026-10-27)

The note is on 5.3-5.5 (required). Phase 3 kept it on 3.6 Social-Emotional Development, beside the adverse
childhood experiences section (abuse, neglect), through `HELP_EXTRA`, and removed it from 5.1. Confirm 3.6, and
decide whether non-US readers get a line (for example "outside the US, contact local emergency services or a
crisis line").

## frq-order: FRQs refiled to the topic they unlock with (resolved, 2026-10-27)

Phase 3 added the check (an FRQ may not use a term taught after its latest topic) and refiled the six that failed
by adding the topics they use: `frq-heredity-environment-aaq`, `frq-research-methods-aaq` and
`frq-stats-correlation-aaq` (+ Ethics in Research, so part D), `frq-forgetting-aaq` (+ Descriptive Statistics and
Statistical Significance), `frq-retrieving-memories-ebq` (+ Forgetting, for the forgetting curve as a concept);
`frq-health-psychology-ebq` reworded ("physical or mental health", not "well-being"). `frq-development-methods-aaq`
already listed 3.6 and passes. Teachers who assign the heredity AAQ before research ethics should know part D
needs it.

## milgram-detail: Milgram on the research ethics notes page (open, 2026-10-27)

Author A names Milgram as history and notes later reviews found the debriefing was not always complete or
immediate, plus Burger's (2009) partial replication. The CED names no researchers; confirm this level of detail.

## poll-1936: the 1936 Literary Digest poll (open, 2026-10-27)

The research-sampling hook and notes give about ten million ballots mailed and more than two million returned,
and name both causes (the mailing list and who chose to reply) because accounts disagree. Confirm.

## effect-size: Cohen's benchmarks in stats-significance (open, 2026-10-27)

About 0.2, 0.5 and 0.8 standard deviations are called small, medium and large (Cohen not named), with the caveat
that importance depends on the question. Confirm the CED wants benchmarks at all.

## wording-cautious: claims kept cautious on purpose (open, 2026-10-27)

Slow breathing "associated with" a shift toward parasympathetic activity (A, 1.2); brain maturation "into the early
to mid 20s" (D; the end point is debated); Piaget's ages as typical with the sequence holding up better than the
ages, Erikson as a framework (D); attachment stability as moderate and ACEs as population risk, Felitti et al.
(1998) as the first report from a study that surveyed 17,000+ adults (D); media violence as a small, debated
average link (APA 2020: no evidence for criminal violence; E); the IAT as a research tool with low test-retest
reliability (E); posttraumatic growth smaller in prospective studies than people report (F); tend-and-befriend
and universal emotions (recognized above chance, better within one's own culture, debated; F); repression taught
with the mainstream caution (C, F); multiple intelligences without naming Gardner (C); short-term memory "about
seven, newer estimates about four chunks" in notes, "a few items, about 20 to 30 seconds" in the figure and
glossary (C); sleep clearing brain waste as a tentative finding mostly from animal studies, glia "about as numerous" as neurons (B, Phase 4 review). A reviewer should confirm each.

## numbers-secondary: figures taken from secondary sources (open, 2026-10-27)

Ebbinghaus's savings (58.2, 44.2, 35.8, 33.7, 27.8, 25.4, 21.1% at 20 min to 31 days): three values checked
against a secondary source, the rest the standard textbook table (C). Asch's "about a third of trials, about three
quarters at least once" in prose (E). Confirm against a primary source.

## sensitive-scope: 3.3 Gender and Sexual Orientation and Unit 5 categories (open, 2026-10-27)

3.3 had no readable essential knowledge (`ced-text`); author D wrote to the title and mainstream science (sex vs
gender, gender identity incl. transgender and nonbinary as normal variation, gender roles and typing, Hyde 2005,
sexual orientation with twin data, Ganna et al. 2019, the fraternal birth-order effect, no parenting cause, change
efforts ineffective and harmful); the accuracy reviewer should check scope and tone. Unit 5 (author G): DID causes
taught as debated (trauma vs sociocognitive model); OCD, hoarding and PTSD placed by the DSM-5-TR, not beside the
anxiety disorders as the third-party CED copy lists them; ataque de nervios and taijin kyofusho as "cultural
concepts of distress"; DSM-5-TR time rules in our words (MDD 2 weeks, PDD 2 years adults and 1 year youth, mania 1
week, hypomania 4 days, GAD 6 months, PTSD more than 1 month, schizophrenia 6 months); treatment evidence (exercise
about as effective as CBT and medication for mild to moderate depression, CBT gains lasting longer after
treatment stops, DBT's origin, lithium and blood tests, hypnosis and memory). Check each against the manual and
current reviews.

## figures-schematic: brain figures and the hypnogram (open, 2026-10-27)

The brain figures are schematic (lobe borders; deep structures dashed on a midline view); a teacher should
confirm they read correctly. The hypnogram's y labels now read Awake, REM and N1-N3 (Phase 3: `ApPsychPlot`
measures its tick labels, so the short codes W and R are no longer needed).

## page-title-dash: built page titles use an em dash (open, 2026-10-27)

`courseTitle` (`scripts/lib/page-title.mjs`, shared by every course) writes "Topic — AP® Psychology | LevlPrep".
The no-em-dash rule is for our writing; changing the shared separator changes every course's titles and search
snippets, so it is the owner's call.

## mental-health-line: the help line wording on disorder pages (resolved, 2026-10-27)

Owner approved the short 988 note as proposed (spec decision 11). Phase 3 (spec decision 12) made it a lesson
field: `"help": true` prints one shared line (`HELP_LINE` in `scripts/lib/appsych-build.mjs`) at the end of the
lesson summary and on the notes page; required on 5.3-5.5, refused when pasted. 5.1 (health psychology) dropped it:
stress and coping is not a disorder topic. 3.6 keeps it beside its adverse childhood experiences section (see
`help-scope`). What non-US readers see is still open (`help-scope`).

Spec section 1 asks for a short note pointing to real help (988 in the US) on disorder pages. The authoring guide
proposes one line in `<p class="psy-help">`. The owner should confirm the wording, whether it appears only on
Unit 5 disorder and treatment pages or also on health psychology (5.1), and what non-US readers see.

## identity: accent, cover, icon, headline and ranks (resolved, 2026-10-27)

Owner approved the identity with the cover moved to the blue family (spec decision 11): cover `#07608A` with a gold accent `#FFD23F` and a light-blue head `#8CC8E8`, clearly apart from Statistics' dark steel `#0E3A52` and Chemistry's cobalt. The text below is the original proposal.

Spec decision 5. Accent: deep cerulean `#084F78` (dark `#A8D8F0`); cover a deep purple `#33184A` with a lilac
accent `#D99CFF`, a head in profile with the brain and a gold spark (`assets/covers/appsych.svg`); headline
"AP® Psychology, from neuron to society."; ranks Curious Observer to Psychology Legend. The cover's purple sits
near Organic Chemistry's indigo cover (`#241A63`); if the two read too alike on the hub, shift the psychology
cover toward magenta (hue about 310).

## free-tier: Unit 1 and the research skills chapter (resolved, 2026-10-27)

Owner approved (spec decision 11).

Spec decision 9 (proposed): Unit 1 and the seven research skills topics free, 13 of 42 topics (31%); free
trainers article-studio, neuron and brain-map. Owner to confirm.

## exam-date: Friday 14 May 2027, Session 2 (resolved, 2026-10-27)

From the College Board exam page and student course page (framework.md section 5). `assets/exam-date.js` and
the cram kit's default use it.

## justify-prompts: the "Make it specific" prompts (resolved, 2026-10-27)

Written: 46 prompts in `psychology/data/justify/` (Units 1-5 and the research skills chapter, 7-8 each), every
AAQ and EBQ skill the checker knows, a slot builder on every prompt, the first 3 free. Every study is invented
and labeled; every derived number is in `JUSTIFY_NUMBERS`. The content check's skip is gone: it now requires
40+ prompts and 6 to 9 per chapter (`JUSTIFY_PER_CHAPTER`); research skills ids start `rs-`.

## tool-audit-2026-11: conditioning model and one Milgram figure (open, 2026-11-10)

From the hands-on tool audit (`docs/tool-audit-2026-11.md`), for the accuracy reviewer:

- **Spontaneous recovery in the conditioning lab's model** (`psychology/assets/tools/math/conditioning-lab.js`,
  `classical`). Before: a rest moved the association toward 45% of its peak, so after only a few tone-alone
  trials the first tone after the rest showed fewer drops than the last one before it, under a caption saying
  the response came back. Now: a rest gives back 45% of what extinction took away, the recovered level is the
  ceiling for the next rest (each later recovery is smaller) and two rests in a row count once. It is a
  teaching model, not data; check that "smaller each time" and "45%" are fair to teach. Drill records
  (8 to 10 extinction trials) still pass the tool check: recovery above the end of extinction, below acquisition.
- **Milgram, orders by telephone.** The social influence tool shows 22.5% (9 of 40; Milgram, 1974). Several
  textbooks print 20.5%. Left as it is.


## neuron-v2: teaching simplifications in the rebuilt neuron (open, 2026-11-23)

From `docs/tools-v2-neuron-brief.md`, for the accuracy reviewer:

- **Myelin speed.** The Myelin tab draws a myelinated stretch 7.5 times faster than a bare one (0.12 ms against
  0.9 ms); real myelinated axons conduct about 50 to 100 times faster than unmyelinated ones. "?" says so. A
  stripped stretch still conducts slowly here; in multiple sclerosis conduction can also fail (also in "?").
- **Excitatory minus inhibitory.** Inputs are added as one push with one time course (net mV); real EPSPs and IPSPs
  differ in shape and timing. Fair at AP® depth (Myers: excitatory minus inhibitory must pass threshold)?
- **Ions.** Two Na⁺ and two K⁺ are drawn crossing per spike; the K⁺ channel is drawn open from 0.5 to 3.2 ms after
  threshold, the Na⁺ channel locked (inactivated) until 2 ms. Check the wording "Na⁺ locked".
- **Colours.** GABA is drawn pink (inhibitory); the other seven green, although dopamine, serotonin and
  norepinephrine can excite or inhibit depending on the receptor.
## brain-map-v2: the redrawn brain map (open, 2026-11-23)

From the tools v2 rebuild of the Brain map (`docs/tools-v2-brain-map-brief.md`), for a teacher or reviewer:

- **Deep parts on the midline view.** The hippocampus, amygdala and reward center (nucleus accumbens) are not on a
  midsagittal cut; they are drawn see-through where they would project, over the thalamus and brainstem, as many
  textbook limbic figures do. Check that the projection reads correctly and does not suggest they lie on the midline.
- **Short cause line phrases** (`REGIONS[k].job`, `.hurt` in `psychology/assets/tools/math/brain-map.js`). Points to
  confirm: "parietal: ignoring one side of space" (neglect mostly follows right parietal damage; the full text says
  so); "pons: relays to the cerebellum; sleep, breathing"; "thalamus: relays the senses (not smell) to the cortex";
  "hippocampus: no new memories of facts and events (H.M.)" (H.M.'s lesion was bilateral medial temporal, which
  "?" says).
- **Auditory cortex** drawn on the superior temporal gyrus below the lateral fissure (it lies mostly inside the
  fissure, on Heschl's gyrus); the visual cortex at the occipital pole outside and along the calcarine sulcus inside.
- **Split brain**: the picture draws the signal from both eyes through the optic chiasm to the hemisphere opposite
  the visual field, and the motor paths crossing low in the brainstem. Speech is drawn in the left hemisphere ("for
  most people" in "?").

## psych-lean1-v2: Memory lab, Conditioning lab and Development rebuilt (open, 2026-12-22)

From the tools v2 rebuilds (`docs/tools-v2-appsych-memory-lab-brief.md`, `-conditioning-lab-brief.md`,
`-development-brief.md`), for the accuracy reviewer:

- **Memory lab, forgetting card.** The fact card's ink opacity is the model's percent kept (20% floor), so the ink never
  fully disappears. The model's numbers on day 30 (no review 20%, three reviews crammed on day 1 26%, days 1, 3 and 7 46%; each review adds a small lasting 2 points, review fix 2026-12-23) are illustrative; "?" says so.
- **Memory lab, plans.** "Explaining it from memory to a friend on days 1, 4 and 10" and "Writing out what you remember
  on days 1, 6 and 20, then checking" are keyed as spaced retrieval practice, like flashcard self-testing. Fair?
- **Memory lab, serial position lists of 12 and 15.** Primacy is still positions 1 to 3 and recency the last three.
- **Conditioning lab, the CS label.** The tone is labeled CS once the association reaches 0.25 (a teaching threshold);
  before that, "Tone: neutral".
- **Conditioning lab, scenes.** UCRs to check: the fish "darting up to eat" (approach to food), the dog's "excitement at
  being petted", "feeling alert from caffeine", "gripping the armrest in fear". Generalization stimuli: a coffee
  grinder's whine for a drill's whine, a peach smoothie for mango, and so on.
- **Conditioning lab, schedules.** The FI story "studying increases as Friday's homework check nears" is the textbook
  approximation of a scallop, not a strict FI. The extinction question uses only clear comparisons (partial beats
  continuous; variable beats fixed); FR against VI and the like are never asked. Schedules run 5 simulated minutes.
- **Conditioning lab, operant stories.** "Pulls on the leash: the walk stops until the dog sits" is keyed negative
  punishment (a pleasant thing, walking, is removed); "takes the stairs: the cramped elevator ride is avoided" negative
  reinforcement. The classical drill records now run 6 to 12 pairings and 6 to 12 extinction trials (was 8 or 10); the
  validator still requires recovery above the end of extinction and below the end of acquisition.
- **Development, Piaget.** Object permanence drawn from 9 months (Piaget about 8 months; Baillargeon found expectations
  earlier: "?" says so). The pill shows textbook ranges (7 to 11 for concrete) while the model's band runs to 12.
- **Development, parenting grid.** A dot at exactly 5 counts as high (5 and 5 is authoritative), as the model's
  `parentStyle` always did; a teacher might prefer the middle to read as undecided.
- **Development, attachment drawing.** Each pattern's leaving and reunion poses are drawn small and respectful; check
  that the disorganized reunion (comes near with the head turned away, then freezes) does not read as harm.

## psych-lean2-v2: Sensation, Article studio and Evidence builder rebuilt (open, 2026-12-23)

From the tools v2 rebuilds (`docs/tools-v2-appsych-sensation-brief.md`, `-article-studio-brief.md`,
`-evidence-builder-brief.md`), for the accuracy reviewer:

- **Article studio, self chosen groups.** The Method tab labels a comparison of groups people chose for themselves "Not
  an experiment". Some textbooks call it a quasi-experiment; the drill never asks it, but check the label reads fairly.
- **Article studio, the verdict.** "Supports" when the two predicted groups differ by more than 2 standard errors of the
  drawn scores: a teaching rule of thumb, not a significance test. "?" says so.
- **Article studio, consent.** Naturalistic observations in public places are never asked about informed consent (none
  is needed there); the caffeine placebo template keys deception plus debriefing. Check the consent wording per sample
  (assent and parental consent for children, consent for adults; never offered against each other).
- **Sensation, cone curves and opponent sketch.** The cone curves are smooth Gaussians at 420, 534 and 564 nm and the
  opponent pairs use unique hues 475, 510 and 575 nm: illustrative, not measured fundamentals.
- **Sensation, the ear.** The place is Greenwood's map; firing "in step" to 1,000 Hz, volleys to 4,000 Hz, none above
  (round textbook numbers). Hearing drill scenes use only clearly low (100 Hz and under) or clearly high (6,000 Hz and
  up, age or noise loss) cases, so the middle range where both theories apply is never keyed.
- **Sensation, adaptation against habituation.** Adaptation scenes are steady stimuli the receptors stop signaling
  (cold water, a ring, a smell); habituation scenes are the person no longer responding to a noticed stimulus. Check
  the scene cues hold that line.
- **Sensation, afterimage of black.** A black shape's afterimage is keyed as a light (white) patch.
- **Sensation, gate control.** A TENS device easing back pain is keyed as gate-control theory (its usual textbook use).
- **Sensation, new vision scenes.** "Surgeons see green spots after looking at red blood" (opponent process) and "an
  eye doctor's color test: needs more red light to match a yellow" (trichromatic, an anomalous long-wavelength
  receptor) are the two least textbook scenes; check them.
- **Evidence builder, twin concepts.** These pairs are treated as one idea for C(ii): the testing effect and retrieval
  practice; spacing and distributed practice; observational learning and modeling; memory consolidation and
  consolidation theory; the sympathetic nervous system and fight-flight-freeze. The scoring guidelines do not list
  twins; a reader might accept some pairs as different. Fair?
- **Review answers (2026-12-23, `docs/tools-v2-reviews/psych2-review-2026-12-23.md`).** All judged fair. Changes made:
  the label now reads "Not an experiment (no random assignment)" and "?" mentions quasi-experiment; the sympathetic
  nervous system and fight-flight-freeze pair is still capped, but its feedback says readers may treat them as one
  idea. New for review: six new evidence questions (expectations and perception, groups and opinions, learned fear,
  stress and health, consequences, attention), with twins top-down processing and perceptual set, exposure therapy and
  systematic desensitization; the variable-ratio scenes (a prize or badge after an unpredictable number of rounds or
  books) and the caregiver wound-healing source (non-assigned groups) are the least textbook. Generated hearing scenes
  use 33 to 98 Hz and 6,000 to 16,000 Hz only.

## psych-lean3-v2: Social influence and Stats lab rebuilt (open, 2026-12-23)

From the tools v2 rebuilds (`docs/tools-v2-appsych-social-influence-brief.md`, `-stats-lab-brief.md`), for the
accuracy reviewer:

- **Asch's ally.** The Conformity tab draws the published 5.5% for one partner who answers right (Asch, 1952) only from
  3 people up, because the partner condition was run with a larger majority; below 3 it says "not run". Check the
  partner condition's majority size against the 1952 and 1956 reports before widening it.
- **Darley and Latané's seconds.** The Bystanders board draws the mean time to report the seizure as 52, 93 and 166
  seconds (alone, 1 other, 4 others), as widely reprinted from the 1968 paper. Check against the paper's table.
- **Festinger and Carlsmith's ratings.** The Dissonance board draws how enjoyable the task was rated later (−5 to +5):
  no lie −0.45, $1 +1.35, $20 −0.05, as widely reprinted from the 1959 paper. The "tension" bar is labeled as the idea,
  not a measure.
- **Milgram pairings.** Phone, run-down office and refusing peers are shown only with the learner heard through the
  wall (the voice-feedback baseline they were run against); every other pairing says "not run". The drill's
  legitimacy change ("a shabby back office") compares 47.5% with the Yale baseline of about 63%.
- **Sketches.** Why go along (normative or informational), Group decisions (polarization or groupthink), Attribution
  and Persuasion draw the idea with no published numbers, and each board says "A sketch of the idea".
- **Calm crowds as informational influence.** The bystander kind keys a person who reads others' calm as "no
  emergency" (the smoke-filled room) as informational influence, and a recognized emergency left to others as
  diffusion of responsibility. Some books call the first "pluralistic ignorance"; the AP® framework names only the
  two concepts offered.
- **Conformity changes in the drill.** Private answers lower only normative conformity; a clear situation lowers, and
  experts or a harder judgment raise, only informational conformity; a group of friends one wants to join raises
  normative conformity; beyond three or four people adding more changes little (Asch). Check that each is fair to key.
- **Stats lab, significance.** The Significance tab and the drill use a teaching model: two groups with SD 10 (or the
  study's stated SD), the difference against its standard error and the two-sided normal p value. A t test would give
  a slightly larger p with small groups; drill p values within .012 of .05 are never generated, so the verdict is the
  same either way. Effect size words use the usual 0.2, 0.5 and 0.8 marks for d; the drill uses only small (0.3 or
  less) or large (0.8 or more) d so the size step has one answer.
- **Stats lab, the standard deviation.** Explore and the spread drill divide by n (the population formula, as the
  course's statistics library does); "?" says so and the drill never asks for an SD by hand, only to compare.
- **Stats lab, skew shapes.** The forty Explore scores and the drill histograms come from a smooth stretch of the
  normal curve (a teaching model); the drill keys a shape only when the mean and median differ by at least 15% of the
  spread (skewed) or by at most 4% (symmetric).

- Review fixes (2026-12-23), for a person to confirm: (1) the obedience change "two others given the same order obey at
  once" is keyed "More likely"; the recheck accepted the direction (peers pull both ways in Milgram: 10% and 92.5%),
  and the feedback says no study ran this exact case; (2) resolved by the recheck: Age is now keyed positive (younger adults taller, bigger feet,
  better recall); (3) the Zimbardo line in "?" (guards coached, never properly replicated, the
  BBC prison study by Reicher and Haslam, 2006, found something different); (4) Asch's ally shown from 6 people up.
