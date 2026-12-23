# Independent review: AP® Psychology tools v2, lean group 2 (2026-12-23)

Tools: Sensation, Article analysis studio, Evidence builder. Branch `claude/tools-v2-psych2`, head 806fe033e.
Briefs: `docs/tools-v2-appsych-{sensation,article-studio,evidence-builder}-brief.md`. Lean review: content accuracy
(generated problems sampled per kind and checked by hand), Explore words against the drawing, the new user test,
depth per kind, browser at 390 and 1440, light and dark. Allowed tests run: the three appsych tool tests and
`appsych-tool-depth2.test.mjs`, 25 of 25 pass.

## Verdict: BLOCK

Four must fixes. Three of them change content and need the content recheck (M1, M2, M4). M3 changes option
wording only.

## Must fix

**M1. Sensation, "Adaptation and theories" kind: a second right answer (content).**
`genAdapt` takes its theory scenes from the whole `THEORY` bank and asks "Which concept best explains this?" with
`THEORY_NEAR`, so Cones and Trichromatic theory are offered side by side. Over 1,200 seeds, 7 scenes are affected:
- `rg-blind` ("One of the three types of cones in his retinas does not work normally"): the key is Trichromatic
  theory, but Cones is also right.
- `missing-s`, `anomaloscope`, `camera`: the key is Trichromatic theory, but Cones can also be defended.
- `leaves` ("tell apart dozens of shades of green"), `paint`, `wire`: the key is Cones, but Trichromatic theory can
  also be defended.

The new `vision` kind avoids this by asking "Which cells…" or "Which theory…", but the old kind still draws the
same scenes with the general question.
Smallest fix: in `genAdapt`, draw theory scenes only from keys outside `VISION`, or reuse `genSense`'s question
wording for vision scenes. Either way, never offer the cell and its theory together under "Which concept".

**M2. Evidence builder, `watching-others` s4 (the camper on the climbing wall): the evidence does not back the claim
it is keyed to (content).**
s4 measured a confidence rating ("rated themselves more sure they could do it"). Its `supports: ["copy"]` keys it as
backing "Children often take up behaviors they see other people do". Its keyed links (`efficacy`, `observational`,
`modeling` for s4) also say it "changed how they approached their own climb" or "changed behavior", but no climbing
was measured.
What is shown: s4 as strong evidence for "copy", for example seed 286 with C(i) keyed to Source 1 = s4 and C(ii)
keyed to Self-efficacy. What is right: a belief rating is not taking up a behavior.
Smallest fix: either change s4's measure to a behavior (how high each child climbed, or whether they tried the
wall) and keep the links, or remove "copy" from `supports` so that s4 becomes a source that does not back the
claim.

**M3. Article studio, Part E (generalize): the key can be found without reading, 100% of the time (option wording,
pre-existing on main).**
`stepGeneral` always offers:
- the key, "Yes: because…" or "No: because…";
- the same reason with the opposite verdict;
- a sample-size option;
- a design-flaw option.

When the key is Yes, it is the only option that starts with Yes. In every case, the key is the member of the
identical-reason pair whose verdict appears only once. Over 3,000 sampled problems this held 100% of the time.
This is the part the AAQ scores on participant characteristics, so the drill does not test it.
Smallest fix: drop the flipped-verdict twin, or give it a different, wrong trait. Spread the verdict words so the
key's verdict is never the odd one out (for example a "Yes" sample-size option when the key is Yes).

**M4. Sensation depth: hearing and Gestalt are below the depth rule (content).**
The builder brief asks for "pools of dozens to hundreds per kind". Hearing has 16 distinct problems (8 scenes a
key) and Gestalt has 20 (5 a law). Both are menus that a student exhausts in one sitting.
Floors I recommend (distinct scenes, each scene showing one answer only):

| Kind | Now | Floor |
| --- | --- | --- |
| Hearing | 16 | 40, 20 a key |
| Gestalt | 20 | 40, 10 a law |

Hearing is easy to generate: a sound source and pitch for clearly low cases (20 to 100 Hz) and clearly high cases
(6 to 16 kHz), or a damage or implant story. That gives hundreds of problems while keeping the middle range out.
The other kinds:

| Kind | Now | Floor |
| --- | --- | --- |
| Vision | 32 | 60, 15 a key (should) |
| Depth | 35 | 49, 7 a cue (should) |
| Adaptation against habituation | 13 scenes (7 and 6) | 24, 12 each, once M1 removes the vision scenes |
| Signal detection, threshold, Weber, afterimage | thousands | met |

## Should fix

Sensation
- The new `radiology` context has the lead "A hospital studies how well its readers spot problems." but deals the
  airport screener setting under it (seed 1, "…an airport screener looks for a knife in a bag"). Split the settings
  into two contexts or make the lead neutral. The lead is new on this branch.
- "1 false alarms" (seed 3): the plural is wrong when the count is 1.
- Threshold drill: every problem has the same detection row (0, 3, 14, 50, 86, 97, 100%), with 50% always in the
  middle (fourth) column. The key is always the centre intensity. Vary the slope and offset, and sometimes put the
  50% point between two columns.
- The key is always the longest option in `sdt:criterion` ("More hits, but also more false alarms." and "Fewer false
  alarms, but more misses.") and in `afterimage:theory` ("Opponent-process theory"), 100% of the time. Even out the
  lengths.
- In the `vision` and `hearing` kinds, the question splits "Which cells…" from "Which theory…". That rules out two
  of the four options, so the step is effectively a choice between two. This is acceptable as the price of M1, but
  consider offering the two non-matching category options from the other sense (as hearing already does), worded
  so they are clearly the wrong category for the scene, not obviously the wrong kind of word.
- Ear tab: the pitch slider runs low on the left, but the membrane drawn under it runs base (high) on the left. The
  peak moves the opposite way to the thumb. Consider flipping one of them, or adding a short arrow.
- Threshold tab at 390, first visit: the cue "Drag the loudness point" covers the 50% axis label.

Article studio
- Result tab: the brief's What moved table says Predicted, No difference and Opposite were kept, but the tab has
  only the dragged result and New sample. Restore the three buttons or correct the brief.
- The Explore verdict says "Opposite to the hypothesis" while the drill says "Refutes". Use one word.
- Method tab: the "Experiment" label shows before either Coin flip or They choose is picked, and neither option is
  shown as pressed. At 390 the switch sits on top of the queue of people.
- The Part B "what" distractor always ends ", as the participants experienced it during the study". This tail is a
  tell; vary it.
- Part C (r, null result): the feedback "Right: it names the groups…" names groups that a correlation does not have.
- The kind picker ("Parts to practice") never renders, here and in the Evidence builder (pre-existing). `drill()`
  keeps only kinds that a context matches by `types`, `mode` or `kind`, and these contexts have none, so it keeps
  no kinds. The design, results and ethics kinds (and in the Evidence builder, evidence and reasoning) cannot be
  reached from the page, yet the brief's pool tables count them. Add `types` to the contexts, or let contexts
  without `types` match every kind.
- `quiz-reread` comes up in about 6 of 24 clicks on New study (about one in four). Weight the factory contexts up.

Evidence builder
- `sleep-thinking` link `memory-consolidation` for s3 is garbled: "…so the nappers made fewer errors and missing that
  sleep harms memory." It is keyed text.
- The link for `problem-focused` on s1 is weak: friends "can help a student solve everyday problems directly" is
  not the student's own coping. The `emotion-focused` link for s2 (a study group) can also be argued as
  problem-focused. Explore accepts both for s2, which is consistent with the data, but the drill keys only one.
  Consider removing the s1 problem-focused link.
- The key is the longest option in `linkB` and `linkC` about 50% of the time (with ties counted as not longest).
  Lengthen the definition and bare-name distractors a little.
- Depth: 6 questions with 30 sources. The deals vary, but a student meets every question within a session. A floor
  of about 12 to 15 questions over time would match the depth rule better.
- Twin rule, `sympathetic` and `fff`: see the contested points below. Soften the feedback for that pair only.

## Contested points (psych-lean2-v2), judged

- **"Not an experiment" for self-chosen groups.** Fair. It is not a true experiment, and the AAQ never asks for
  "quasi-experiment". Should: say "Not an experiment (no random assignment)" or add one line in "?" that some books
  call it a quasi-experiment.
- **The 2 SE rule.** Fair as labelled. It uses the standard error of the difference from ten scores a group, close to
  a t test (critical t about 2.1 with 18 df), and "?" says it is a teaching rule.
- **Consent.** Fair. Every sampled case was checked:
  - Children and teens: parental consent plus assent, never set against adult consent.
  - Public naturalistic observation: never asked about consent.
  - Deceptive templates (bystander, foot in the door): the summary describes the debriefing.
  - The caffeine factory template is double blind but discloses the possible placebo in consent, so it needs no
    debriefing. That is correct.
- **Cone curves and opponent sketch.** Fair as labelled. At 580 nm Explore shows S 0, M 59 and L 95%, with red-green
  near neutral and "yellow", which is plausible.
- **The ear.** Fair. Greenwood's map was checked (500 Hz peaks about 72% of the way to the apex). The fiber drawing
  matches the caption: one fiber fires on every wave under 1 kHz.
- **Adaptation against habituation.** Fair. The habituation scenes all carry "can still hear it when he listens", and
  the adaptation scenes carry a steady stimulus whose sensation fades. The `watch` scene lacks the "even when trying"
  cue but is the textbook case.
- **Afterimage of black as white.** Correct.
- **TENS as gate control.** Correct, the usual textbook use.
- **Surgeons' green spots (opponent) and the anomaloscope (trichromatic).** Both are correct. The anomaloscope
  scene describes protanomaly and names the three receptor kinds.
- **Twin concepts.** Fair for testing effect and retrieval practice, spacing and distributed practice, observational
  learning and modeling, and memory consolidation and consolidation theory. The sympathetic nervous system against
  fight-flight-freeze is debatable: a structure against a response, which readers may accept as two concepts.
  Capping it is the safe advice, but the feedback states the cap as fact. Should: "readers may treat these as one
  idea; use a clearly different concept".

## Accuracy sample (what was checked)

More than 15 problems a kind were dumped from the generators and checked by hand.
- **Signal detection:** outcome naming; hit and false alarm rates, including the wrong-denominator mistakes;
  stricter and more lenient criterion against sensitivity.
- **Absolute threshold:** 50% definition.
- **Weber:** JND = k × I. The verdict is "noticed" only when add ≥ JND, and the generated adds never land exactly on
  the JND. The fractions are textbook (weight 2%, brightness 8%, loudness 5%, salt 8%).
- **Afterimages:** opponent colour, and black to white.
- **Adaptation and the theories:** see M1.
- **Depth cues:** all 35 scenes read. `bricks` also says "clear" and has the relative-size look, which is
  borderline; texture gradient is still the textbook key.
- **Gestalt:** all 20 scenes read.
- **Article studio:** method, IV and DV, operational definition, sampling and generalizing, ethics, what results
  support. Every number in the summary, Part C and Part F agrees with the generated study.
- **Evidence builder:**
  - Claims checked: defensible against topic, question, summary and oversimplified.
  - Evidence checked: cited against uncited, wrong citation, method detail, same source.
  - Concepts checked: restricted topic words and research words are refused; every source's link text was read
    (M2 and the should fixes above).

No myths found. Options are shuffled at display time (the Sensation generator keys index 0, and the drill shuffles).

## Explore: words against the drawing

These were checked at the states I set:
- **Detect:** pills against curve areas and the line, and the bins against the drawn moments.
- **Threshold:** pill against the curve.
- **Weber:** JND point on the graph, and the verdict against the lamps.
- **Adapt:** firing against minutes.
- **Eye:** rods and cones pills against light.
- **Color:** cone percents against the Gaussians.
- **Ear:** peak place against Greenwood, and fiber pulses against caption and wave count.
- **Article studio Result:** means against the dot positions, and the verdict against both groups (including "Sat
  higher" for the walking study, and a null start state).
- **Method:** the "They choose" keen counts against the cause line.
- **Evidence builder:** tight and slack strings against the slot words and the cause line, for every concept card
  on one source, the cite toggle, same source and different sources.

No disagreement was found apart from the label shown before a pick on the Method tab (should fix above).

## New user test

- **Every tab:** reachable by click, and the tabs wrap to two rows at 390.
- **Test yourself and back:** Test yourself hides the stage; Explore brings it back. "?" opens and closes with Esc.
  No console errors.
- **Evidence board, mouse drag:** the finding goes to Evidence 1, and every concept card goes onto the link.
- **Evidence board, keyboard:** Enter on a finding, Tab 3 times, Enter on the slot. Space on a concept, Shift+Tab,
  Enter on the link. Focus ring 3 px, live region announces.
- **Evidence board, touch at 390:** tap then tap works.
- **1024 × 768:** the claim, three sources, both slots, the concept cup and the cause line all fit in one screen
  with no inner scroll (claim 150 to 238, cup 565 to 659, cause line 677 to 719 px). The builder's worry does not
  occur.
- **Width and colour checks:** no sideways scroll at 390 or 1440, light and dark, on any tab; the dark run is really
  dark.

## Floors to add to `appsych-tool-depth2.test.mjs` after the fixes

- Distinct scenes per key: hearing 20 a key, Gestalt 10 a law, vision 15 a key, depth 7 a cue, and 12 each for
  adaptation and habituation.
- Per step, not overall: the key may be the unique longest option at most 40% of the time.
- A structural check for Part E: the key's verdict must not be the only one of its kind.

## Recheck (2026-12-23)

Head 8e47ac12a. Content recheck with my own scripts (the models loaded through `runtime()`, not the builder's tests) and
reading, plus a browser check (Chromium, 1440 and 390, Premium unlocked by a test-only copy of `premium.js`).

### Verdict: BLOCK (M2 fails on new content; M1, M3, M4 pass)

**M1. PASS.** 600 problems (300 adaptation, 300 vision): no option set holds a cell (Rods, Cones) beside a colour
theory, no adaptation problem draws a vision scene, no step offers both Sensory adaptation and Habituation except the
adaptation step itself, no duplicate options. Vision steps ask "Which receptor cells" (rods, cones, two cells of other
senses) or "Which theory" (the other colour theory, two theories of other senses).

**M3. PASS** on what was asked. 6,000 Part E problems: two Yes and two No every time (the key's verdict is never the
odd one out); the key is the unique longest option 35.1% of the time. All 18 Part E problems I read have one right
answer. Residual tell (should): the three distractors always use fixed stems ("N participants is a large enough
sample", "..., so the result may not hold for X", "the participants were X themselves, so..." or "the participants
were X, who differ from Y"), so the key is the only free-written option 100% of the time; a student who has seen a
few can pick it without reading. Fix: two or three wordings for each stem. Also the flaw option doubles its clause
when the flaw text already has one: "No: the lecture was recorded, so a live class may differ, so the result may not
hold for adults in their 50s." (and "the test came only a week later, so the result may not hold for longer delays,
so the result may not hold for..."). Fix: drop the tail when `ctx.flaw` contains ", so ".

**M4. PASS.** Distinct problems over 5,000 seeds: hearing 175 (place 80 scenes, frequency 95), Gestalt 40 (10 a law),
vision 60 (15 a key), depth 49 (7 a cue), adaptation 12 and habituation 12 scenes. Generated pitches: low 33 to 98 Hz,
high 6,000 to 16,000 Hz (the 100 Hz in the low list is the written `bass` scene); no low scene mentions the base or a
high pitch, no high scene mentions firing rate; a/an correct. Every new depth, Gestalt, adaptation, habituation,
vision and hearing scene read: accurate, one answer each, no myths. One small fact (should): `HEAR_LOW` `hum`, "an
electric transformer" at 50 or 60 Hz; transformer hum is mainly at twice the mains frequency (100 or 120 Hz). Fix:
change the source to one that really sits at 50 to 60 Hz (for example "a ship's diesel engine").

**Threshold data. PASS.** 6,000 problems: the 50% point (3rd, 4th or 5th column, or halfway between two columns)
interpolates to the key every time, and the figure's threshold line `T` equals the key every time. Pre-existing nit:
some percents cannot come from the stated trial count (21% of 50 trials, 8% of 40).

**Kind picker. PASS.** In the browser, "Parts to practice" renders in both drills at 1440 and 390; each kind
(Article studio: whole AAQ, A and B, C and F, D and E; Evidence builder: whole EBQ, A B(i) C(i), B(ii) C(ii)) gives a
problem of that kind (title and step count checked). No console errors.

**M2. The camper fix PASSES; M2 as a whole FAILS on the new questions.** `watching-others` s4 now measures height
climbed and its links match. Every source's `measure` is one of its keyed claims' `measures` (script, all 12
questions). But reading all 12 questions with what the drill actually offers (I listed every "does not support"
source in B(i) and every "does not explain" concept in B(ii) over 1,500 seeds a type), these are offered as wrong yet
are defensible, most with feedback that is false for that source:

| Question | Step | Offered as wrong | Why it is right | Fix |
| --- | --- | --- | --- | --- |
| expect-perceive | B(i), claim `expect` | s4 (smudged went/want in a trip sentence), about 48% of those problems | same design as s1 (B/13), which is keyed to `expect`; the data's own top-down link for s4 says the sentence guided expectation | add `expect` to s4 `supports` |
| expect-perceive | B(ii) on s4 | Perceptual set ("No one was set up to expect a particular stimulus") | a sentence context is the textbook perceptual set case | add a `set` link for s4 |
| attention-notice | B(i), claim `miss` | s4 (more open tasks, fewer unexpected alerts noticed) | same logic as s1, which is keyed to `miss`; the selective-attention link for s4 says exactly this | add `miss` to s4 `supports` |
| attention-notice | B(ii) on s1 | Selective attention (feedback: "measured how fast people found a change", false for s1) | phone call holds attention, billboards missed; s2 (phone walkers) is keyed to it | add a `selective` link for s1 |
| attention-notice | B(ii) on s2 | Cognitive load (feedback: "did not add a second task", false: a phone call) | s1 (phone while driving) is keyed to it | add a `load` link for s2 (and s0: counting passes) |
| attention-notice | B(ii) on s4 | Inattentional blindness (feedback: "searched for something they were told to look for", false) | unexpected alerts in plain view missed while attention is on tasks | add an `inattentional` link for s4 |
| consequences | B(ii) on s1 | Law of effect (feedback: "compared reward schedules", false for s1) | tokens follow on-task behavior, which became more frequent; s0 and s4 are keyed to it | add an `effect` link for s1 |
| stress-health | B(ii) on s1 and s4 | Endocrine system (feedback: "did not involve a stressor that would keep stress hormones high", false: a semester of hassles, burnout) | same reasoning as the keyed s0 link (stress hormones weaken immunity) | add `endocrine` links for s1 and s4 |
| learned-fear | B(ii) on s3 | Conditioned response (feedback: "did not measure a response to a stimulus paired with something unpleasant", false: the tone was paired with shock, sweating measured) | the CR (sweating to the tone) weakened | add a `cr` link for s3 (s1's dislike is also a CR with the same false feedback: add s1 too) |
| group-opinions | B(ii) on s3 | Informational social influence (feedback: "the right answer was clear", false: an opinion) | like-minded posts supply new arguments, the same logic as the keyed s2 link | add an `informational` link for s3 |

Every fix is a data line in `psychology/data/tools/evidence-builder.json` (then rebuild the asset copy); after them
each of these sources still has at least one non-fitting concept to offer, and the measure rule still holds.

Borderline, not blocking (judge when fixing): `rewards-motivation` (pre-existing) offers Extrinsic motivation and
Self-determination theory as wrong for s0 and s3, though the data's own s2 links use the same crowding-out and
autonomy logic; `expect-perceive` offers s0 (a price label) as not backing `context`; `group-opinions` offers
Informational social influence for s4 (towel card) and Social norm for s1 (Sherif's study is the classic norm
formation case).

Should (wording, new questions):
- `stress-health` claim `heal` says "Ongoing stress", but s3 lowers short-term stress before surgery and measures days
  to recover. Fix: "Stress can slow the body's healing and recovery."
- `attention-notice` s1 inattentional link: "looked right at billboards but did not see them"; the source did not
  track gaze. Fix: "failed to notice billboards in plain view".
- `group-opinions` s3 confirmation link ends "so discussion among people who agree made opinions more extreme": the
  source is correlational and about reading, not discussion. Fix: "...which fits reading agreeing views going with
  more extreme opinions".

Everything else in the six new questions read as accurate and AP fit: numbers match the classic studies where one is
copied (Cohen cold study, caregiver wounds, towel cards, Asch, the clown on a unicycle, the gorilla), consent and
debriefing are stated where needed, and the refused claims are clearly refused.

## Second recheck (2026-12-23)

Head ca363ec7f. My own scripts again (models through `runtime()`), 2,000 seeds a type for each of the 12 Evidence
builder questions (72,000 problems), every wrong source offered in B(i) and every wrong concept offered in B(ii)
listed with the feedback shown for it, and read.

**Evidence builder: PASS.** No concept or source is marked wrong while defensible, and no wrong-option feedback is
false for the source it is shown on. The new links (top-down, perceptual set and schema on the wine; perceptual set on
the trip sentence; selective attention, cognitive load and inattentional blindness on the phone, gorilla and alert
sources; law of effect on tokens; endocrine on hassles and burnout; conditioned response on extinction and taste
dislike; informational influence on the forum and the towel card; normative influence on the polarization study;
social norm on Sherif; extrinsic motivation, self-determination and overjustification on the reward sources) are
accurate and fit the AP course. Every `offFor` and `against` reason is true of its source, and `notOffered` keeps
social norm out of the polarization sources. The three wordings are fixed. One borderline left for the owner, not
blocking: `group-opinions` s2 (polarization) is still offered as not backing `conform`, now that its normative link
says the students "wanted to fit in"; the result is views growing stronger, not answers matched to a group, so I
accept it.

**Diesel hum: PASS.** A ship's diesel engine at 50 or 60 Hz is a fair low source (the firing rate of a medium speed
marine diesel sits in that range), well inside frequency theory.

**Part E: FAIL on the tell asked about.** The doubled ", so" is gone (0 in 6,000), the verdicts are still two and two,
and the key is the unique longest 30.1% of the time. But each wrong option is still built from a fixed set of stems
(now three a kind), so the key is still the only free-written option, and every stem repeats the question's
population word for word: in 58.9% of 6,000 problems the key is the only option that does not contain the population
phrase from the question, so a student can pick it without reading. Fix: in `stepGeneral`, make one of the three
wordings of each wrong option leave out `g.pop` (for example size: "Yes: with N people taking part, the sample is big
enough to generalize."; flaw: "No: <flaw>, so the finding may not carry over."; misread when the key is No: "Yes: the
people studied were exactly the group the question asks about."), or end every key with the population phrase, so
that the population word is not a tell (target: the key is the only option without it at most 25% of the time).
