# Independent review: AP® Psychology tools v2, lean group 3 (2026-12-23)

Tools: Social influence, Stats lab. Branch `claude/tools-v2-psych3`, head 2965d05bf.
Briefs: `docs/tools-v2-appsych-{social-influence,stats-lab}-brief.md`. This was a lean review covering five things:
content accuracy (problems generated for every kind, read by hand, and every Stats lab number recomputed outside the
model), Explore words against the drawing in each state, the new user test, depth per kind, and the browser at 390
and 1440 in light and dark. Allowed tests run: `appsych-tool-social-influence`, `appsych-tool-stats-lab` and
`appsych-tool-depth3`, 18 of 18 pass.

## Verdict: BLOCK

Five must fixes. M1, M2, M3 and M5 change content and need the content recheck. M4 is a one-character text fix.

## Must fix

**M1. Social influence research steps: the key can be found by its form alone (content).**
In the four research pools (`CONF_STUDY`, `OBEY_STUDY`, `BY_STUDY`, `FEST_STUDY`), only keys carry an
"(Author, year)" citation:
- conformity: 4 of 5 keys
- obedience: 5 of 5 keys
- bystander: 2 of 5 keys
- dissonance: 2 of 4 keys
- distractors: 0 of 21

Absolute words ("every single", "never", "always", "no one", "only ever", "completely", "exactly") appear in 16 of
21 distractors and 3 of 19 keys. A test-wise student can answer most research steps without the content: pick the
option with a citation, or else the one without an absolute.
Shown: conformity seed 3, where the only cited option, "(Franzen and Mader, 2023)", is the key. Right: options that
cannot be told apart by form.
Fix: give about as many distractors as keys a citation (a real study with a wrong finding or direction), or move every
citation into the feedback. Rewrite the distractors as plausible wrong numbers or directions with no absolutes.

**M2. Obedience research feedback states a false range (content).**
`OBEY_STUDY.wrongs[0]` feedback says "Rates ranged from 10% to 65% depending on the situation". Across Milgram's
conditions, obedience to 450 V ran from 0% to 92.5%:
- 0% in the conditions where the learner demanded the shocks go on, or where two experimenters disagreed;
- 92.5% when a peer pressed the switch and the participant only read the words (Experiment 18).

Right: "In the conditions shown here, 10% to 65%; across all of Milgram's conditions, from none to over 90%."

**M3. The change in a "predict" step often does not fit the scene, and once it gives a second right answer (content).**
The change texts are fixed per kind and applied to every scene in it:
- **Obedience, `uniform` (second right answer).** "The person giving the order wears an official uniform and badge"
  is keyed "More likely". It is also drawn for scenes whose authority is already in uniform: the security guard,
  flight attendant, drill sergeant, lifeguard, museum guard, police officer, and the doctor in a white coat. That is
  7 of the 14 obedience scenes. Nothing changes, so "About as likely" is defensible.
  Examples: seed 5008 (the lifeguard) and seed 5016 (the museum guard), both keyed "More likely".
- **Obedience, `phone` and `office`.** These are drawn for the lifeguard and museum guard too. "Gives it by phone
  instead" and "comes from someone with no clear authority, in a shabby back office" make no sense there.
- **Conformity, `partner`, `private`, `smaller` and `larger`.** These are drawn for scenes with no answer to give:
  - normative scenes: the sneakers, laughing at a joke, staying quiet in meetings, the group-chat rule;
  - informational scenes: the fork at dinner, the fire drill, lunch at a new school, the climbing knot.
  For example, "One person in the group gives the correct answer first" is drawn for the subway (seed 4), the
  courtyard lunch (seed 5) and the fire drill (seed 13).
- **Bystander, `clear`.** "The person in trouble had clearly shouted, 'Help, I need an ambulance!'" is drawn for calm
  scenes that have no person in trouble: smoke, gas, a bang, a siren, dripping water, an alarm (seed 7001 smoke,
  seed 7002 gas). The survey line "someone helped within one minute" has the same problem in those scenes.
- **Bystander, `named`.** "You, in the red jacket, call for help" is drawn for the group chat, the video call and the
  neighborhood post (seeds 7005 and 7006).

Smallest fix: give each scene a list of the changes that fit it, or keep these changes to the scenes that have an
answer, an onlooker or a victim. Keep `uniform` away from authorities who are already in uniform.

**M4. Reciprocity scene 1: a token bug shows the name twice (text).**
`'… # feels # should send money.'` renders as "Elijah feels Elijah should send money." (compliance seed 13001).
Fix: `#s`.

**M5. Stats lab, `shoe-memory` scatter: the third-variable step contradicts the problem (content).**
- `signs: [1, -1, 0]` allows r ≈ 0, and step 2 then keys "Little or no correlation". `causeStep` can still ask
  "Which could be a third variable that explains this correlation?" and key Height or Age (seed 47175: r = 0, keyed
  "Height…").
- The lead says "adults' shoe size", but the Age key reads "in a mixed sample of children and adults could raise
  both".
- With a negative r (seed 94689, r = −0.3, keyed Height), "raise both" is the wrong direction.

Fix: skip the third-variable variant when the sign is 0, and rewrite the two keys so that they fit an adult sample
and either sign (or drop the variant for this context).

## Should fix

- **S1. Attribution depth.**
  - The first step's "Situational" option is never the key.
  - The first step's actor-observer and self-serving options spell out the bias that step 2 asks for.
  - Add scenes keyed situational, for example a person explaining someone else's act by the circumstances, or
    explaining only their own act.
- **S2. Persuasion depth.**
  - Steps 2 and 3 follow from step 1: central always keys "Stronger evidence…" and "Long-lasting…"; peripheral
    always keys a famous face and "Short-lived…".
  - Step 1 offers Groupthink, Cognitive dissonance and foot-in-the-door as "routes", so it is really a choice of two.
  - The 24 scenes carry the central-or-peripheral judgment, but the 4 answer sets are thin. Add a step that changes
    motivation or ability (distraction, time pressure, personal relevance) and asks which route follows, and use
    route-like distractors.
- **S3. Groups.**
  - The "reduce it" distractors are about meetings ("the leader announces a favorite choice…"), so they are
    obviously wrong for the deindividuation scenes (masks, anonymous apps).
  - The loafing effort step offers "Better than alone / Worse than alone". It should say "More / Less effort than
    alone".
- **S4. Compliance.**
  - The "Why does it work?" step repeats step 1 with four fixed sentences.
  - Foot scene 6, "a free one-day trial, then a full year", leans toward reciprocity, because a free trial is a gift.
    Use a small request instead.
- **S5. Conformity pool wording.**
  - `CONF_STUDY.right[2]` starts "The same review found…", but it is often shown without the review it refers back
    to (seeds 1 and 9).
  - The key "Answering privately … lowered conformity" can appear beside the distractor "Giving answers privately …
    made conformity rise sharply", so one gives the other away (seed 12).
- **S6.** `BY_STUDY` feedback "The classic studies were face to face" is wrong for the intercom study. Say "in labs
  (the smoke-filled room was face to face) and later in public footage".
- **S7.** The obedience `office` change, "someone with no clear authority, in a shabby back office", overstates
  Bridgeport, where the same experimenter gave the orders under a little-known firm's name. Suggested: "The same
  order comes from a little-known firm in a run-down office building, not a famous university."
- **S8. Pronouns that can be misread.** Fixed "she" or "he" plus a same-gender protagonist reads two ways. For
  example, "A support agent reads from a required script… Sofia thinks she is cold and uncaring" (attribution seed
  11002). Affected scenes:
  - fae 4, 8, 9, 10
  - actorObserver 1, 2, 3, 5, 7, 10
  - halo 7
  - confirmation 2, 5

  Use "the agent", "the cashier" and so on.
- **S9. Explore words against the drawing.**
  - Persuasion, low care with "Unknown actor": the pill says "The famous face decides".
  - Persuasion, high care with weak reasons: the pill says "The change lasts", but the cause says "weak reasons
    fail".
  - Conformity cause line: "1 person say B first" should be "says".
  - "Judging alone → 0.7% went along": no one is there to go along with. Say "errors alone".
  - Correlation: the "Stress?" third-variable tag stays on screen-time and sleep when r is dragged positive.
- **S10. Phone layout at 390, light and dark.** The sweep reports 0 failures, but it missed these:
  - The "Dissonance" tab pill overflows its border.
  - The tap icon covers the end of the chip labels: "Ally: off/on", "Like-minded", "Wants harmony", "Change data",
    "Change test", and "People per group: 20", where the number is hidden, so information is lost.
  - Drag handles sit on the labels "An hour of turning pegs" (Dissonance) and "Driver who cut in" (Attribution).
  - Stats Normal: the "You: 108" pill covers the 100 and 115 axis labels.

  1440 is clean in both themes, and neither page scrolls sideways.
- **S11. Stats significance.**
  - The leads say "{n} students were randomly assigned", which reads as the total. The model and Explore use n per
    group, so say "{n} per group". Read as a total, a few problems would flip under a real test, for example
    n = 10 with d = 1.2.
  - The size feedback says "small (about 0.2)" when d is 0.25 or 0.3. Say "small (under 0.5)".
- **S12. Stats scatter distractors.** The `notThird` distractors (dot color, test font, the printing day) cannot be
  variables of the people, so they are eliminated without thought. Use plausible variables that touch only one side.
- **S13. Help sheet.**
  - The brief promises a Zimbardo line (a contested study, not drawn), but the sheet has none.
  - The Festinger and Carlsmith line prints "no lie -0.45, $1 1.35, $20 -0.05". Use a true minus sign and +1.35.
- **S14. Skew.** Four of the five contexts always give the same shape, so the story predicts the answer. Not wrong,
  but more mixed contexts (like `commute`) would test the histogram rather than the story.

## Contested points (psych-lean3-v2), judged

- **Asch numbers: match.** The tool shows 0.7, 2.8, 12.8, 33.3, 35, 32 and 31.3% (mean errors 0.33, 1.53, 4.0, 4.2,
  3.84 and 3.75 of 12) for alone, 1, 2, 3, 4, 8 and 10 to 15 people (Asch 1951, 1956). About 75% went along at least
  once and about 25% never did. 12 of 18 trials were critical.
- **Asch's ally: acceptable, but say more.** The 5.5% partner figure is right. As far as I know, the partner was
  tested with a majority of about six or seven, so showing 5.5% at 3 and 4 people still extrapolates. Either show it
  from 6 up, or keep the gate at 3 and keep the sheet's note ("tested with a larger majority") next to the board.
  Not blocking.
- **Milgram conditions: match.** Wall 65%, voice 62.5%, same room 40%, touch 30%, phone 22.5%, Bridgeport 47.5%, two
  peers refuse 10%. Phone, Bridgeport and peers were variants of the voice-feedback procedure, so the "not run"
  pairings are right. Burger (2009) 70% against 82.5% and Haslam and colleagues (2014) about 43% across 21
  conditions: match. See M2 for the wrong range and S7 for the office wording.
- **Darley and Latané: match.** 85, 62 and 31% before the end of the seizure, 100, 85 and 62% eventually, and mean
  times of 52, 93 and 166 s: these are the 1968 table. The smoke-filled room, 75% alone: match.
- **Festinger and Carlsmith: match.** −0.45 control, +1.35 for $1, −0.05 for $20 on a −5 to +5 scale.
- **Michaels and colleagues (1982): match.** 71 to 80% and 36 to 25%. **Latané, Williams and Harkins (1979): match.**
  82% and 74% in believed groups of 2 and 6.
- **Sketches: fine.** Each one is labeled on its board.
- **A calm crowd as informational influence: acceptable.** The AP® framework offers no pluralistic-ignorance option,
  and the scenes are written so that informational influence is the only fit. A diffusion scene always shows a clear
  emergency.
- **Conformity changes: each one is fair to key once the scene fits (M3).** Private answers lower normative influence
  (Deutsch and Gerard). A clear situation lowers informational influence. Experts or a harder judgment raise it. A
  group one wants to join raises normative influence. Beyond 3 or 4 people, more change little (Asch; a few later
  studies found small rises, so "about as likely" is fair).
- **Significance teaching model: fine.** I recomputed the drill p values from n per group and d (15 of 15 match), and
  the 0.012 margin keeps t and z on the same side. See S11 for the n wording.
- **SD dividing by n, and the skew thresholds: fine.** I recomputed Explore's SD (texts set 1.83, wide set 8.99), and
  each skew key matches its data (15 of 15).

## Accuracy sample

**Social influence.** I read at least 15 generated problems per kind (conformity, obedience, bystander, groups,
attribution, compliance, dissonance, persuasion), with feedback for some. I also read every scene in the look-alike
banks:
- normative 14 and informational 14
- groupthink 12 and polarization 12
- facilitation 24 and loafing 12
- diffusion 14 and calm 10
- fae 12 and actor-observer 12
- central 12 and peripheral 12
- foot 10 and door 10

Apart from the M3 change texts, M4 and S4's foot scene, exactly one concept fits each scene, and the feedback's
"Here, …" line is true of the scene shown. I found no myths. The ethics lines are present for Milgram and Festinger.

**Stats lab.** I generated 15 problems for each of the 9 kinds and recomputed them independently in Python. These all
match the keys, with 0 mismatches:
- mean, median and range
- the new mean after an outlier, which measure moved, and the skew side
- range and population SD
- z for both tests
- rule percents
- between-band sums
- Pearson r of the drawn points (always within 0.06 of the key, with the words matching the strength bands)
- p from d and n

No option was a second right answer apart from M5. Apart from S12, no key in the stats choice steps gives itself away by length,
form or repeated phrase.

## Explore against the drawing

I set 36 Social influence states and 24 Stats lab states and read every board, number and cause line. All the
published values match the figure at that moment:
- Asch percent against seats and the ally, including "not run" below 3
- Milgram "n of 40" and the filled figures against the condition, with "not run" pairings
- bystander percent and seconds
- dissonance rating
- audience and team bars
- the decision average against the markers
- dot-plot mean, median and mode against the dots
- z, percentile and the count of 200 against the curve
- r against the scatter
- p and the verdict against the difference and group size

Exceptions: S9's words.

## New user test

- Every tab is reachable by tap and comes back: 10 in Social influence, 6 in Stats lab.
- "?" opens the sheet, and Esc closes it.
- "Test yourself" opens the drill, and "Explore" returns to the tabs.
- The "Kind of problem" picker lists all 8 Social influence kinds and all 9 Stats lab kinds. Choosing each one draws
  a problem of that kind, with a title that matches. Check gives feedback, with a hint after a miss.
- There were no dead ends and no console errors.

Unclear labels, all from S10: the hidden "People per group" number, and the chip labels covered by icons at 390.

## Depth per kind

The scene and data pools are deep: every kind has 10 to 24 written scenes per class, or generated data. The keys are
narrow in three places:
- **Persuasion: thin.** The scene pool carries the one judgment, but steps 2 and 3 follow from it (S2).
- **Attribution: thin.** Effectively three answer sets (S1).
- **Skew: acceptable.** 5 keys, but the data are new every time and the student must read a fresh histogram. The fix
  is to vary the shape per context (S14).

Every other kind meets the brief's floors (the depth test passes).

## Recheck (2026-12-23)

Head 3b7220a6b. A content recheck of M1 to M5 using my own scripts (`M.rng` seeds through the model's `generate`;
none of the builder's tests) and reading by hand. Code was not changed.

**Verdict: FAIL on M5 only, plus one new must fix (N1).** Both are fixed by changing one line of data or one label.

| Must fix | Result |
|---|---|
| M1 research options | PASS |
| M2 Milgram range | PASS |
| M3 predict changes fit the scene | PASS (wording fix to `peersObey` below) |
| M4 `#s` | PASS (0 "Name verb Name" in 12,000 problems) |
| M5 third variable | FAIL: gating passes; the Age third variable is doubtful |

### M1: PASS
- **Citations and absolute words.** I read all four pools, 19 keys and 25 distractors:
  - No option carries a citation.
  - The absolute words "every", "never", "always", "only", "no one", "completely", "exactly" and "all" appear in no
    option.
  - Two options use a softer quantifier: OBEY "above 85% in most of the ones he ran" and FEST "usually ... rarely".
    Neither is a giveaway.
- **Mirrors.** A key's mirror never appears beside it, because `studyStep` filters by topic.
- **Keys are true to the studies:**
  - Franzen and Mader 2023: about a third.
  - Bond and Smith 1996: 133 studies, collectivism, the US decline.
  - Asch: about a quarter never conformed.
  - Deutsch and Gerard 1955: private answers.
  - Burger 2009: 70%, against 82.5%.
  - Haslam and colleagues 2014: about 43% across 21 conditions.
  - Milgram's conditions: phone 22.5%, refusing peers 10%, same room 40%, touch 30%.
  - Fischer and colleagues 2011, Philpot and colleagues 2020 (about 9 of 10), the intercom study (85% against 31%), the
    smoke-filled room (75% alone), and the Genovese correction.
  - Festinger and Carlsmith 1959: +1.35 against −0.05. Aronson and Mills 1959. Brehm 1956.
- **Distractors.** Every distractor is false.
- **Minor, optional:**
  - Over 3,000 seeds per kind, the key is the shortest option in 39% of conformity steps and 35% of obedience steps
    (25% would be chance). It is the longest in only 2% of obedience steps. The cue is weak.
  - `CONF_STUDY.wrongs[1]` ("about 80% of answers ... went along") appears beside the 2023-replication key ("about a
    third") in 322 of 591 such steps. Two options then contradict each other on the same quantity. Give that wrong
    option the topic `replic` as well, so it is filtered out with that key.

### M2: PASS
The feedback reads "In the conditions shown here, 10% to 65% went to the end; across all of Milgram's conditions,
from none to over 90%." That matches the seven conditions the tool draws (10 to 65) and the full record:
- 0% when the learner demanded the shocks go on, or when two experimenters disagreed;
- 92.5% in Experiment 18.

### M3: PASS
I generated 300 predict steps, 100 each of conformity, obedience and bystander (seeds 90001 on), which gave 138
distinct scene and change pairs. I read every pair:
- Every change fits its scene.
- No uniform change remains.
- Phone, office and "clear" are drawn only where they make sense.
- The bystander `named` change is reworded for the chat, the call and the post.
- Every keyed direction follows the research cited in its feedback. The phone condition's 22.5%, Bridgeport's 47.5%
  against Yale's 65%, Asch's partner (about a sixth), one person (about 3%) and the plateau are all right.

**"Two others given the same order obey at once", keyed More likely: keep, but reword.**
- The direction is defensible. Peers' actions steer obedience strongly in both directions:
  - Experiment 17: two refusing peers, 10%.
  - Experiment 18: a peer pressed the switches while the participant only read the words, 92.5% to the end.
  - Conformity research, including Milgram's 1964 group-pressure study, shows that people move toward what peers do.
- What is not supported is the current feedback, "it is the reverse of Milgram's finding". Milgram never ran the
  reverse condition.
- "Unlike before," also suggests the others had done something different before, but the scene never mentions them.

Exact replacements:
- `whyDir.peersObey`: "Seeing others carry out an order makes going along feel normal and refusing feel harder, so
  obedience is likely to rise. No study ran this exact case, but Milgram found that peers pull hard both ways: when two
  peers refused, 10% went to the end, and when a peer pressed the switches while the participant only read the words,
  92.5% did."
- In `OBEY_DEF.peersObey` and every `FIT.obedience` peersObey text, change "Unlike before, # sees" to "This time, #
  sees".

**N1 (new, must fix): informational "clear" changes have a second defensible answer.**
- The predict label asks "how likely is # to go along?". Most informational "clear" changes give the answer without
  saying whether it agrees with the group.
- Example: scene `informational:1` (drawn in my run). The new hire copies blazers, and then "An email from the boss spells out
  the dress code for the visit". If the email says blazers, Zoe still matches the coworkers, so "About as likely" is
  defensible. The key is "Less likely".
- The same problem affects scenes 0 (the trail sign), 2 (the fork card), 5 (the exit signs), 7 (the review site), 8
  (the photo sign), 11 (the printed tip) and 13 (the knot poster).
- Scene 9 is borderline: the darker shade is easy to see, but the text does not say which one it is.
- Scene 10's lunchroom sign is fine, because it points away from the courtyard.
- The research measures reliance on the others, not whether the person's choice matches theirs.
- Exact fix (one line in `genConformity`): for `cls === 'informational'`, end the predict label with "Compared with
  before, how likely is # to rely on what the others do?" Keep "go along" for normative scenes. The partner, experts
  and harder keys still read right with this label.

### M5: FAIL (gating passes; one third variable is not factual)
- **Gating passes.** I generated 200 third-variable steps across screens-sleep, study-scores and shoe-memory:
  - Every one has |r| ≥ .3, and every direction fits the sign: 0 problems found.
  - The step never appears for the 82 shoe-memory scatters with r = 0.
  - No step offers two third variables.
- **The Age third variable is doubtful.** The text reads "Age: adult feet tend to grow a little with age, while memory
  scores dip", with dir −1. It was shown in 9 of 200 steps.
  - The claim that individual feet lengthen somewhat with age (ligaments slacken, arches flatten) is real.
  - In a cross-sectional adult sample, though, older people were born earlier. They are shorter on average, because
    of the rise in height across the 20th century and height lost with age, so they tend to have smaller feet, not
    bigger.
  - Age is therefore more likely to produce a positive shoe-memory correlation than a negative one. The keyed
    direction cannot be defended.
- Exact replacement entry for `shoe-memory.thirds[1]`: `["Age: younger adults tend to be taller, with bigger feet, and
  also score higher on memory tests", "People born more recently are taller on average, so they tend to have bigger
  feet, and younger adults also tend to score higher on memory tests, which would make the two rise together: a
  positive correlation.", 1]`. `thirdWhy` and `rightWhy` can keep "sex or age".
- **Should fix: study-scores, Prior knowledge (dir +1).** The text reads "Prior knowledge, which could make studying
  easier and scores higher".
  - Making studying easier does not raise study hours. Students who already know more often study less, which would
    push the correlation the other way.
  - The feedback "may choose to study more" is a stretch.
  - Exact replacement: `["Motivation to earn good grades, which could raise both study time and scores", "A student who
    cares about grades may study more and also work harder on the test, so both rise together.", 1]`. Change the
    `rightWhy` "interest or prior knowledge" to "interest or motivation".

### Other content read
- **Attribution, persuasion and compliance: no second defensible answer, and the feedback is true.** I read 15 problems
  of each kind (seeds 77013 to 77195, step 13).
  - The actor-observer scenes give both the person's own act and the other person's, so the actor-observer key beats
    the fundamental attribution error.
  - Self-serving scenes ask about the success or the failure explicitly.
  - The persuasion shift, message and last steps follow ELM correctly.
  - Compliance's transfer step is clean.
- **Optional wording fixes:**
  - **Pronoun before the name.** Reciprocity scene 6 ("A coworker covers her shift on short notice. Later, Priya ...")
    and foot scene 3 ("A classmate borrows one page of her notes ... and Priya says yes") put a pronoun before the name.
    Use "#'s" for the first mention.
  - **Door-in-the-face scenes.** The reciprocity-norm feedback could say "Door-in-the-face works partly through
    reciprocity (a smaller request feels like a concession to return), but the technique named for this pattern is
    door-in-the-face."
- **N2 (new, should fix): the feedback on BY_STUDY "online" is inaccurate.**
  - It says "the effect also shows in public footage". Philpot and colleagues (2020) found that help became more likely,
    not less, as bystanders were added. That is the pool's own key.
  - The intercom study was not face to face.
  - Exact replacement: "The classic studies were in person (the smoke-filled room had people sitting together), and a
    review of more than 100 studies found the effect across many face-to-face settings (Fischer and colleagues, 2011)."
- **Zimbardo line in "?": accurate and dated.**
  - Stanford 1971 and Reicher and Haslam (BBC, 2006) are both right, and the usual criticism (coaching, never properly
    replicated) is there.
  - One optional change for neutrality: "the guards were coached on how to behave" states a disputed point as fact.
    Suggested wording: "recordings released later show the guards were encouraged to be tough (Le Texier, 2019), which
    Zimbardo disputed".

### To clear the block
Required:
- the M5 Age entry;
- the N1 label;
- the `peersObey` feedback and "This time" wording.

Optional: Prior knowledge, N2 and the M1 topic tag. Only M5 and N1 need another look, and checking the edited strings
is enough.
