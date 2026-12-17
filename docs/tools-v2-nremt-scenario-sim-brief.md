# Tools v2: NREMT Scenario simulator (brief and build notes)

Status file for the v2 rebuild of `nremt/scenario-sim.html` (Premium; row 23 in `docs/tools-v2-rollout.md`, group N,
"scenario simulators"). Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md`. Branch
`claude/tools-v2-nremt-scenario-sim`, cut from `claude/tools-v2-all`. NOT merged: an independent review comes first.
Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`; open medical points in
`docs/nremt-needs-author.md` ("Scenario simulator, tools v2 Explore"). Uses the NREMT adapter
(`nremt/assets/nremt-kit2.js`) unchanged.

## What the old tool does (origin/main = claude/tools-v2-all for these files)
25 branching EMT calls written in the page (`SCENARIOS`, 257 nodes). A list of call cards (six, then "All 25 calls,
by kind" with category chips); a call shows a monitor (`scenario-monitor.js`: ECG and pleth traces, HR, SpO2, NIBP,
RR with age flags, numbers only from each node's vitals line, a drift toward the worse node at ten time critical
forks), an anatomical body to examine (survey chips, front and back, skin, callouts from the case's words, the care
layer `scenario-care.js` draws tourniquet, mask, CPR hands, pads...), the situation and the choices in the side
panel, "What happened" after a costly choice, then the debrief: outcome, the path with "Go back to this decision",
the score card (`LevlCard`), each costly choice recorded for Review (`NremtToolResults`, id
`<scenario>:<node>`), Next call and Try again; analytics `scenario-start` and `scenario-finish`; `?scenario=<id>`
from Review starts that call; Premium (`NremtGates.canUse('scenarios')`, no free allowance).
The rollout's verdict: "Lands on a list of call cards with no picture."

## The one main idea
**Each choice on a call changes the patient.** Explore lands on a call already under way: the patient drawn where
the call happens, the monitor beside them, and the call card (a clipboard) with what you see and what you could do.
Pick an action and the care goes onto the patient, the monitor's numbers slide to what the case says happens next,
the skin, eyes, breathing and bleed follow the case's words; only then does the card turn to what happened, and the
line under the picture says what you did, what changed and whether the numbers got better or worse. The other branch
is one tap away (the numbered decisions on the card).

## Research (rule 10)
| Source | Seen how | How it works | What we took |
|---|---|---|---|
| Full Code Medical Simulation | Only as text (store listing and an independent review page, read for the flowcharts and skill sheets rebuilds; the app cannot run here) | A virtual patient, live findings, an action tray, a debrief of what was missed | The patient as the picture, the actions as the control, the debrief in the scored run |
| Body Interact | Only as text | A patient whose state and vitals change with each action; scored cases | Every action changes the patient visibly; the score stays out of Explore |
| NREMT clinical judgment items (case studies) | Only as text (the Registry's descriptions) | A case unfolds in phases; each answer is judged against the case | The case's own words decide what is drawn |
| The flagship and the two NREMT group N/F tools on this site (skill sheets, flowcharts) | Opened and read (flowcharts from its branch) | A drawn patient beside a clipboard; the item settles onto the patient; labels wait for the picture; a cause line | The same frame: patient + clipboard, gloved hands, labels kept off the face and the care, words after the picture |
| The old LevlPrep page | Opened, used, read in full | As above | Everything moved to Test yourself unchanged; the monitor, the care rules and the callout words reused in Explore |

What ours does that none of them do: every branch of every call can be walked back and tried again on the same drawn
patient, and the picture never claims a number or a sign the case does not state.

## The design
- **Picture** (`nremt/assets/scenario-explore.js`, `.css`): the course's rendered figure (BodyParts3D, `body-figs/`)
  for the patient's age and sex (adult, woman, child, toddler, infant; from the opening sentence), with clothes
  clipped to the body, a drawn face (eyes open, half closed or closed; lips; sweat) and hair. Lying patients are seen
  from above on their surface (road, gym floor, alley concrete, living room boards and rug, pool deck by the water,
  a car's back seat, bathroom tiles, a towel, bedroom carpet, kitchen tiles with the wet patch); sitting or standing
  patients are seen from the front, head to mid thigh, in their setting (store shelves, kitchen, backyard fence and
  lights, a house's siding, street by day and by night, bedroom, group home, parking lot with a car, the race with
  its barrier and mile 19 sign). On a wide stage a lying patient lies across the picture, head left; on a narrow one
  head up, framed head to below the knees. A sitting patient who needs compressions or the AED is drawn on the
  ground (the picture fades across).
- **The monitor** is the run's own `NremtSim.Monitor`, smaller, as a device on the scene (top right; a strip across
  the top on a phone): the ECG trace and HR, SpO2, NIBP, RR with the age flags.
- **The care** (`NremtSim.care.care`, the old tested rules over the choices taken, plus the case's own "You apply
  direct pressure"): tourniquet with windlass and TQ tag, gauze with a gloved hand pressing, oxygen mask with its
  bag, blow by, bag valve mask with a hand sealing it, compressions (two stacked gloves; a child one; an infant two
  thumbs) pumping at 109 a minute, AED pads with leads to the AED, epinephrine auto injector at the thigh, naloxone
  at the nose, glucose gel at the cheek, inhaler, collar, splint, blanket, cold packs. Each settles on from slightly
  larger; off, it fades. Sizes in centimetres scaled to the patient's length (an EMT's adult hand on an infant is
  large, as it is).
- **The signs** (`stateOf`): the newest step that speaks of a sign decides it, its last word wins, sentences about
  someone else (the mother says...) and, in a birth, about the baby are skipped. Pale, blue (only while the drawn
  SpO2, when given, is under 94), mottled, hot; sweat; hives; eyes; a limb wound that spurts (jets at the drawn heart
  rate), oozes under gauze or stops; a pool that grows with each step it bled and never shrinks. Breathing: a chest
  sheen at the drawn RR; none when the case says no breathing; the bag squeezes at an assisted rate the case gives.
- **Main control, on the picture:** the choices on the call card (A, B, C, D; 44 px at least). A tap: the chosen card
  turns teal, the others fade; the picture changes (about 1.1 s, the monitor's slide); then the card turns (What
  happened, Now), the words on the patient appear (the new care first, then the newest and worst findings; at most
  three, two on a phone; never on the face or the care) and the cause line completes.
- **Cause line:** [what you did, first words] → [the biggest change in the drawn numbers, "HR 118 → 110", or the
  newest finding] → [Better | Worse | No change] (from the reference ranges, never from the choice). At an ending
  [what you did] → [Good / Mixed / Poor outcome], then the takeaway "Poor outcome. Tap a number on the card to try
  another way." At the opening [Man, 28] → [the first finding].
- **One colour per idea:** what you did teal; what it did to the patient warm brown; better green; worse red.
- **Card head:** the call's name, Back (one decision), Start over; under it the numbered decisions so far (ringed
  green, red or grey by the numbers), each a tap back. "Time critical" tag at the case's ten waiting forks.
- **Purpose line:** "Pick what you do next. Watch the patient answer." One cue on the first visit: "Pick what you would
  do" beside the first choice. "Show me how": three steps (the choice, the patient, going back).
- **Test yourself** ("Run a call", one part): the old run, unchanged and scored, in its own stage: the list of calls,
  the monitor with its drift, the body to examine, the debrief with the path and "Go back", the score card, the
  Review records, Next call. New: leaving it mid call pauses its monitor and the hesitation clock (the time away does
  not count as hesitating).
- **"?":** what you are looking at, nothing invented, better or worse, the colours, going back, time critical and the
  scored run, the figure credit.

On screen in Explore at 1440 (counted, opening): the call picker; the purpose line and "Show me how"; the picture
(the patient in their setting, the monitor, 1 to 3 words on the patient, the who chip); the card (name, Back, Start
over, the situation, "What do you do?", 2 to 4 choices); the cause line (2 pills). Outside the picture: 1 control
(the picker) plus the link. The landing's text is the case's opening (about 50 words) and its choices.

## Deep links
`#call-<id>` opens Explore on that call (picking a call writes it). `?scenario=<id>` (Review's links) opens Test
yourself and starts that call's scored run, as before. `#test` and `#run` open Test yourself. No hash: Explore on s1.

## What the old tool did and where it is now (nothing dropped)
| Old | Now |
|---|---|
| Call list, six then all 25 by kind, category chips | Test yourself, unchanged; Explore's picker (grouped by the same kinds) |
| Monitor, flags, drift at time critical forks | Explore: the same monitor, no drift (a "Time critical" tag); Test yourself: unchanged, drift included |
| Body to examine (survey chips, front and back, skin, DCAP-BTLS lines, care drawn) | Test yourself, unchanged; in Explore the same callout words on the drawn patient and the same care rules, drawn |
| What happened, situation, choices | Explore's card; Test yourself unchanged |
| Debrief, path, go back to a decision, score card, Review records, Next call, Try again | Test yourself unchanged; Explore has its own going back (numbers on the card), Start over, Next call, no score and no records |
| `scenario-start` / `scenario-finish` events | Unchanged in the run; Explore sends the same events with `mode: 'explore'` |
| Premium gate | Both modes show the gate when locked (checked in the sweep) |
| `?scenario=<id>` | Starts that run in Test yourself |

## Decisions made for the owner
(Also one line each in `docs/tools-v2-owner-log.md`.)
1. Explore is a drawn call (patient, monitor, call card) with free going back; the scored run is Test yourself, unchanged.
2. Explore has no hesitation drift and records nothing; time critical forks carry a tag instead.
3. "Better / Worse / No change" is read from the drawn numbers against the reference ranges, not from the choice;
   a costly choice is explained by the case's own "What happened".
4. Sitting and standing patients are drawn from the front, head to mid thigh (the same picture whether they sit or
   stand); they are laid on the ground when compressions or the AED start.
5. Settings, clothes and hair are made up per call from the opening's place; the patients stay the course's figures.
6. Explore sends `scenario-start` / `scenario-finish` with `mode: 'explore'` (the run's events unchanged).
7. `#call-<id>` is new; `?scenario=<id>` still starts the scored run (now in Test yourself).
8. A short check-weight shell `nremt/scenario-explore` (36 KB) and the nremt shell 28.8 → 30.4, the page 62.2 → 62.7.

## Accuracy
No case text, number, choice, consequence, ending or care rule was changed. New words: the cause line's first words
of a choice (cut from the choice), the who chip, the item names (Tourniquet, Oxygen mask...), the bleed's three
words (Spurting bleed, Still bleeding, Bleeding stopped / Tourniquet holds) and "?". Drawing choices that need a person:
`docs/nremt-needs-author.md`, "Scenario simulator, tools v2 Explore".

## Checks (2026-11-19)
- Sweep `scripts/tools-v2/nremt-scenario-sim-sweep.mjs`, one width per process (every opening, each call walked to
  an ending by the first and by the last choice, light; openings and first-choice endings, dark): 360 7644, 390 7636,
  430 7664, 600 7664, 768 6974, 820 6974, 1024 7376, 1280 7376, 1440 7358, 1920 7366 passed, 0 failed.
- Frames run (390, 1440; reduced motion; deep links; locked; Test yourself to the score card and Review records;
  leaving mid change): 61 passed, 0 failed. Performance, CPU x4, same process as the flagship's drag, load average
  about 1: choices median 16.6 ms, p95 21 to 37 ms at 390 and 1440; the flagship median 16.6 ms, p95 17 to 22 ms.
- Preview `/mnt/user-data/outputs/nremt-scenario-sim-v2/index.html` (the body figures and care rules inlined by hand,
  as for the flowcharts preview); shots in `shots/` (openings, mid change frames, after, endings, Test yourself; 390,
  768, 1440, light and dark).
- `node --test scripts/test/nremt-*.test.mjs scripts/test/kit2-spots.test.mjs`: 72 passed (new: Explore's drawn state).
- check-site and check-weight pass; check-tool-use on a local copy listing this page reports tool-open,
  tool-touch(explore), tool-mode(quiz), tool-use, nothing under automation.

## What I am not happy with
- Posture: a few nodes put the patient face down or on their side (s21 prone restraint, recovery positions); the
  picture keeps them face up or upright (only compressions and the AED lay a seated patient down). The cause line and
  card say it; the picture does not.
- The figures are mannequins with drawn faces; the infant in his mother's arms (s12) lies on her lap with no arms drawn.
- Some steps have no numbers and no named finding, so the cause line has two pills (what you did, nothing more).
- The Explore file is large (about 31 KB gzipped JS) because 20 settings are drawn in code.

## Review round 1 (2026-11-19): BLOCK, fixed the same day
Review: `/home/claude/review-nremt-scenario-sim/REVIEW.md` (16 must fix). First `claude/tools-v2-all` was merged in (the
NREMT flowcharts with it; its `scripts/check-tool-use.mjs` kept). No case text, number or choice changed.

Must fix, done:
1. **Return of breathing and pulse.** `RESOLVE` (scenario-care.js) knows "breathe on his own", "breath of his own",
   "starts to breathe", "then cries", "no further shock"; Explore's `careOf` reads the case's words step by step (a later
   choice that puts care back wins): compressions stop at the return of circulation, the bag comes off once he breathes
   adequately, the eyes open. s6_shock_good: "Breathing now", no hands; s18_compressions: he breathes and cries.
2. **Negations.** A sentence that denies it ("never actually confirmed he has a pulse", "isn't going to start
   breathing") no longer resolves anything (`NEG`, in the care layer and in Explore).
3. **Hands off for the analysis and the shock.** A step that says the AED analyzes, "everyone is clear" or a shock is
   advised takes the hands off the chest for that step; the next step that resumes compressions puts them back.
4. **s3 "Coughing".** Each region's words come from its newest step only, and the newest sentence about her cough or
   voice decides: "stops coughing ... can't make any sound" reads "Cannot cough" (red).
5. **s15.** A vitals line about the newborn ("Newborn HR 128 · ...") is never the mother's: the monitor holds her
   numbers, the signs and words skip it; after the birth the belly fades and "Contractions", "Crowning" and the birth
   words leave her.
6. **"Birth" fallback removed** (care layer: no word when nothing about the birth is named; the run benefits too).
7. **Better / Worse only for a meaningful change** (HR 10 or 10%, systolic 10, RR 4, SpO2 2 points; otherwise "About the
   same"); no pulse is carried across steps from the vitals or the case's words, so a patient pulseless throughout reads
   "Still no pulse", never a new "Worse".
8. **The auto injector is drawn** (from the dose count).
9. **No oxygen mask under compressions or the bag, or with no pulse.**
10. **The newborn (s18):** two thumbs on the lower breastbone with the hands round the chest, the baby visible, the
    blanket off the chest; any newborn compressions run 3:1 (three compressions, then a breath: 90 and 30 a minute).
    Where the step's own words already say he breathes and cries, the picture shows that end state (no compressions).
11. **s12:** mottling is a lacy net below the neck (never spots, never the face), named at the neck where it shows; he
    lies in his mother's arms (her forearm under him with his head in the crook of her elbow, her hand under his bottom,
    her other forearm across his tummy) on her lap.
12. **Shared drawing.** `nremt/assets/patient-draw.js` (`NremtPatientDraw`) holds the glove and two finger glove, the
    two handed compressions with forearms, the face (with half closed eyes as an option), the bag valve mask, the pads
    and leads, the AED, the cloth gradients, the keep-out list and the word placement. `flow-explore.js` and
    `scenario-explore.js` both use it. The flowcharts' drawing is byte identical before and after the move (its svg
    captured at 68 states, 390 and 1440, both orders of arms), and its kept sweep passes (390: 1226, 1440: 1184, 0 failed).
13. **Weight:** `nremt-kit2.js` and `patient-draw.js` are their own shell `nremt/kit2` (6.2 KB); `nremt` stays 28.8
    (measured 27.7); Explore 35.7 of 36; the page 62.5 of 62.7.
14. **Text:** the TQ tag's letters are sized from the picture's scale (11 px at least, checked in the sweep); the small
    monitor says "no probe" (fits) and, once a reading was given, nothing (the run's monitor too).
15. **s21 face down:** the patient lies prone (the back figure, the back of his head) with an officer's knee and shin
    across his upper back, named "Knee on his back", until the case says he is moved off his front.
16. **Performance:** the picture is three layers (the setting, the patient, the care) so a change repaints only its
    own; the ground's grain and grass are small pattern tiles (no hundreds of dots); the pool lives in the patient's
    layer; the small monitor draws without glow at screen resolution, every other frame; a phone's picture height is
    set once per width; the words are placed one frame after the card turns; the card's text animates on its own layers.
    Measured with the CPU x4 under a load average of 6 to 7 (other sessions): see the checks below; to remeasure on a
    quiet machine.

Should fix, done: the s8 opening never names a count; Enter on a choice moves focus to the first new choice; the live
region has no double period; the inhaler is held beside the face (never through the mask); the bag comes off once he
breathes on his own; the AED pads word points at a pad, and a small child shows the back pad's edge; on a phone the cause
line sits right under the picture and the monitor is slimmer. Not done (logged in `docs/nremt-needs-author.md`): side
lying and sitting forward poses (s9, s16, s17, s11), s3 carried by her father; empty floor beside a lying patient on
wide stages.

Sweep checks added: items 1 to 9 and 15 as named cases in the frames run; in every walked step no oxygen mask under
compressions and no "probe" word after a reading; at every state the TQ letters at least 11 px, the SpO2 unit not cut,
no count or "Birth" named.

Checks after round 1 (2026-11-19):
- Sweep, one width per process: 360 8940, 390 8972, 430 8957, 600 9016, 768 8308, 820 8286, 1024 8614, 1280 8328,
  1440 8476, 1920 8176 passed, 0 failed.
- Frames run: 79 passed, 1 failed, the performance check: CPU x4, load average 6 to 10 (other sessions), choices at
  1440 median 17.9 ms, p95 65 ms, the flagship's drag in the same process p95 20 ms; at 390 p95 49 ms (flagship 19 ms).
  Main thread CPU per choice fell about a third after the layers (Performance metrics, 867 to 620 ms over 2 s at 1440)
  but the noise of the machine is larger than the difference: to remeasure on a quiet machine before the final merge.
- The flowcharts on the shared drawing: svg byte identical at 68 states; its kept sweep 390 1226 and 1440 1184 passed,
  0 failed.
- NREMT and kit tests 72 passed; check-site and check-weight pass; no conflict markers.
- Also found and fixed: under the site's reduced motion rule every property gets a tiny transition, which left the
  drawing's placement a frame behind when the words were placed (words on the face); placed groups never transition.

## Recheck 1 (2026-11-19): BLOCK, fixed the same day

Must fix:
- N1. s3: once the grape is out the pin reads "Crying", not "Coughing", to the ending. An ending's words look back over
  the call, so they no longer set what the patient does now (they had brought "Coughing" back from "effective cough").
- N2. s18's right path plays the step as the case tells it: thumbs and bag at 3:1 for 4 s, then the hands come off, the
  eyes open and the words say "Crying" (label and cause line). "Continue ventilation until his own breathing is
  adequate" keeps the bag on.
- N3. "Worse" for a lost pulse only when an earlier step showed one; a first finding of no pulse reads "No pulse".
- N4. The cause line no longer splits a colon between digits ("Begin compressions at 3:1").
- N5. The infant's encircling hands are the shared glove, two of them around the chest, thumbs on the lower sternum.
- N6. Postures drawn, each change through the layers' cross fade:
  - On the left side or the recovery position (s16, s17, s9, s8's wrong choice): a side lying pose in
    `patient-draw.js` (`PD.lateral`: head in profile, both arms forward, upper knee bent, lower leg straight), sized
    to the body; labelled "On her left side" or "Recovery position"; the oxygen mask and blow by drawn at the profile.
  - Sitting: patients whose opening seats them (s11 on a kitchen chair, hands on her knees; s10 on the edge of his
    bed; s2 on a bench; s20 on her bed) sit, knees toward us, the seat drawn. s11 "Lay her down" lays her flat for
    2.6 s, then she sits back up as the words say; s10 "Lay him flat" lays him flat.
- N7. Picture taller than wide (the 1024 stage): the monitor runs across the top and the patient lies head up, sized
  to the picture, as on the phone.

Should fix: s15 draws the newborn on her mother's chest once the case says she is born, and a step about the baby
names the baby ("Baby HR 128, crying"), not the mother's steady numbers; s14 "AED pads" points at the back pad's edge;
s12's mother's arm and hand are shaded with an edge and a soft light; the infant threshold is inclusive (s18 80 → 72
reads "Worse"); the `nremt` budget is 28.0. Not done: s3 carried by her father (logged).

Weight: `nremt/scenario-explore` 36 → 40 KB and `nremt/kit2` 6.2 → 7.4 KB for the poses, the newborn and the 3:1
sequence (owner log).

Sweep checks added (frames run): N1 (s3 no "Coughing" after the clear, "Crying" when it clears), N2 (in motion: the
thumbs and the bag after picking compressions, then hands off and "Crying"; the bag kept on the next step), N3 (s6
first checks not "Worse"), N4 ("3:1" whole in the cause line), N6 (s16, s17, s9, s8 drawn on the side with the pose
and its word; s10 flat; s10 and s11 seated; s11 laid down then seated again).

Checks after recheck 1 (2026-11-19):
- Sweep, one width per process: 360 8952, 390 8959, 430 8864, 600 8999, 768 8220, 820 8145, 1024 8565, 1280 8567,
  1440 8594, 1920 8518 passed, 0 failed.
- Frames run: every functional check passes (104). Performance at CPU x4 swings with the machine's load (other
  sessions, load average about 7): one run passed (390 choice p95 29.6 ms, 1440 24.8 ms against the flagship's 20 and
  17.5), the last two failed (p95 58 to 92 ms with the flagship itself at 25 to 38). To remeasure on a quiet machine.
- Flowcharts kept sweep (patient-draw.js gained `lateral`, which they do not call): 390 1226 and 1440 1184 passed.
- NREMT and kit tests 72 passed; check-site and check-weight pass; no conflict markers.

## Recheck 2 (2026-11-23): BLOCK, fixed

- R1. An ending's words look back over the call, but its sentences about the patient now ("he's unresponsive") still
  set the eyes and the words. "Unresponsive" (unresponsive, goes limp, stops responding) outranks the cough or crying
  word on the head: s3's last path reads "Unresponsive" first with the eyes closed; s1's poor ending reads
  "Unresponsive", eyes closed, no "Alert".
- R2. The side lying and seated poses are rendered from the same BodyParts3D skin as every other figure
  (`scripts/build-pose-figures.mjs`, method in `scripts/body-figures/pose.js`). The skin is posed by rotating its
  vertices about joints measured from the skeleton (femur, tibia and humerus ends), with smooth weights, before it is
  subdivided and smoothed; rendered orthographically and shaded in the figures' own style (inflated silhouette, the
  mesh's light, the same skin palette); clothes and hair coloured per pixel from each point's place in the unposed
  body, so they bend with it; a soft line where one part lies over another. Eight figures, one per case and posture
  (s16, s17, s9, s8 on the side; s11, s10, s2, s20 seated), loaded on demand (`body-figs/pose.js` and its images).
  - On the side: the recovery position (upper hip and knee bent, the upper hand by the face, the lower arm forward);
    s16 and s17 carry the gravid belly. The oxygen mask and blow by sit at the posed mouth.
  - Seated: a three quarter view, so the thighs coming toward us read; the face drawn on the turned head (the same
    drawn face, narrower). s11 sits forward with her hands on her knees (the hands placed by search through the pose,
    so the arms really reach). The chair (seat, legs, back), the store's bench and the edge of the bed are drawn
    from the figure's own hip, knee and foot points.
  - The skin colours (pale, blue, mottled, flushed) tint only the bare skin of a posed figure (its own skin outline).
  - A posture is drawn only where its posed figure exists; elsewhere the view stays as it was.
  - The s15 newborn is shaded (a lit, rounded skin, a towel and a soft shadow).
- R3. `patient-draw.js` is back to its round 1 state (no pose in it); `nremt/kit2` is back to 6.2 KB (measured 6.1).
  Explore measures 40.4 KB; its budget is 40.8.
- Should fix: s9 reads "On her side": the side is named only when the case names it.

Sweep checks added: R1 (s3 limp: "Unresponsive" first, eyes closed; s1 poor ending: "Unresponsive", eyes closed, no
"Alert"), R2 (each side and seated state is drawn from a posed figure; seated draws the seat), s9 names no side.

Checks after recheck 2 (2026-11-23):
- Sweep, one width per process: 360 9044, 390 9052, 430 9053, 600 9019, 768 8484, 820 8361, 1024 8629, 1280 8546,
  1440 8439, 1920 8624 passed, 0 failed.
- Frames run: 120 passed; the one failure is performance at 1440 (choice p95 81.8 ms against the flagship's 19, load
  average 3 to 4 and rising to 10 from other sessions; 390 passed at p95 21.4 against 18.4). To time on a quiet machine.
- Flowcharts kept sweep: 390 1226 and 1440 1184 passed (`patient-draw.js` identical to round 1).
- NREMT and kit tests 73 passed; check-site and check-weight pass.

## Recheck 3 (2026-11-24): BLOCK, fixed

1. Seated at the opening: a call with a posed figure fetches `body-figs/pose.js` before its first drawing and works the
   view out again then, so s2, s10, s11 and s20 open seated on their seat, with no standing frame first. Other calls
   never fetch it.
2. One face when seated: the mesh's nose, lips and brow are pressed back under the drawn face (seated poses only; the
   side poses keep the profile).
3. The recovery position: the upper hand is placed by search at the lower face (in front of the cheek, on our side),
   the lower arm bent at a right angle toward the head. The profile has an eye (open, half or closed, as the drawn
   faces) and a mouth.
4. The child (s9): her own gentler angles (`sideKid`), and the arm/leg split measured every 20 mm of height (one width
   had cut the outer thigh off the leg, which deformed the limbs and tore the trousers).
5. Hands and feet: mittens (fingers drawn together and shortened a little, smoothed harder), a rounded palm, the toes
   drawn back; socks or shoes on every posed patient (footed pyjamas for the small children). The trousers' tears and
   the shirt's shoulder notch came from the same arm/leg split and the neckline; both fixed (the neckline is low at
   the front, higher behind, and covers the shoulders).
6. s17's top is teal (both in the standing figure's `CLOTH` and the posed build).

Should fix: `pose.js` has its own data budget (9 KB, measured 7.7); repeated words are dropped (a label whose words
another label already says, as s2's "Alert" beside "Alert, in pain"). Explore measures 41.1 KB; budget 41.4.

Sweep checks added: s2, s10, s11 and s20 open seated on their seat from a posed figure; no `pose.js` for a call
without a pose; the side pose has an eye and a mouth; s2 says no word twice.

Checks after recheck 3 (2026-11-24):
- Sweep, one width per process (all ten, run before the new four-width rule arrived): 360 8885, 390 9170, 430 9198,
  600 9151, 768 8324, 820 8452, 1024 8469, 1280 8559, 1440 8495, 1920 8332 passed, 0 failed (1280's first run lost its
  browser under load and was rerun).
- Frames run: 126 passed; the two failures are performance at load average 9 to 10 (390 choice p95 74.7 ms against the
  flagship's 30.3; 1440 757 ms against 40.6). To time on a quiet machine before the merge (pipeline note).
- Flowcharts kept sweep at 390: 1226 passed. NREMT and kit tests 73 passed; check-site and check-weight pass.

## Recheck 4 (2026-11-24): BLOCK, fixed

- B1. Only this step's own words can make the head read "Unresponsive", and not when they say the patient breathes,
  moves, opens the eyes or has a pulse back; an older step's "unresponsive" never outranks the newest finding. s6 after
  the shock reads "Breathing now" again. "Unresponsive" replaces only a cough, crying or alertness word on the head,
  and is not added beside "Not breathing" or "No pulse" (so s14 keeps "Not breathing" while pulseless).
- B2. The seated face: the drawn nose is back (the mesh's is pressed flat under it), and the drawn face is a little
  smaller across and down (0.8 by 0.84) and nearer the head's middle, so the mouth sits inside the jaw line.
- B3. The seated feet stand on one floor line: nothing hangs below it, the toes end blunt and rounded; the silhouette's
  edge pixels take a neighbour's colour, so no skin rim shows around a sock or a shoe.
- Not changed for performance: placing the words already reads the drawn boxes once a placement; the reviewer's trace
  puts the cost in script, style and paint, not in the pose images.

Sweep checks added: s6's right path ("Breathing now" after the shock, no "Unresponsive"); s14 keeps "Not breathing".

Checks after recheck 4 (2026-11-24):
- Sweep, one width per process: 360 8928, 390 8943, 430 8982, 600 9131 (before a machine restart), 768 8395, 820 8381,
  1024 8525, 1280 8459, 1440 8309, 1920 8293 (after it, same code) passed, 0 failed.
- Frames run: 129 passed; the one failure is performance at 1440 under load average 8 (choice p95 68.1 ms against the
  flagship's 36.6; at 390 26.7 against 28.8 passed). To time at 1440 on a quiet machine before the merge.
- Flowcharts kept sweep at 390: 1226 passed. NREMT and kit tests 73 passed; check-weight passes (Explore 41.2 of 41.4,
  `nremt/kit2` 6.1 of 6.2, `pose.js` 7.4 of 9).


## Depth (2026-12-16, branch `claude/tools-v2-depth-nremt`)
The depth audit found 25 fixed calls, one patient each: after a run or two the student knows the patient, not the
condition. Each call now plays a different patient each time it starts (`nremt/assets/scenario-vary.js`), in the
scored run and in Explore (Explore keeps its own copy of the calls so a run never changes its patient). What varies,
and why the clinical logic cannot change:
- **Age** inside a range the condition and the picture's age group allow (motorcycle crash 18 to 45, stroke 64 to
  90, hip fracture 76 to 94, croup 2 to 4, febrile seizure 1 to 4, asthma 5 to 10, sick infant 2 to 5 months, the
  injured infant 5 to 8 months...). Rewritten everywhere it appears, a spelled title age too ("The Eight-Year-Old
  Whose Wheezing Stopped"), with the article ("an 8-year-old").
- **Sex** in the 9 calls whose words name no woman or girl and whose condition does not depend on it (s1, s5, s6, s8,
  s10, s13, s22, s23 and the croup call's father who becomes a mother); every male word becomes its female word. The
  other way round is not done: "her" can be "his" or "him", and no rule picks right every time.
- **Vitals**: one shift per measure for the whole call (HR 2 to 6, SBP 2 to 8 and DBP 2 to 4 in adults, RR 1 to 2,
  SpO2 1, temperature 0.2 to 0.4 °F), kept only if no value in any step crosses a clinical cutoff or leaves one it sits on, so the monitor's flag never
  changes (review 2026-12-16; tested against the monitor's own judge) (HR 60, 70, 90, 100, 120,
  140...; SBP 90, 100, 140, 160...; DBP 90, 110; SpO2 90, 94, 95; temperature 100.4, 104, 105). So every difference
  between steps is exactly as written (the monitor's drift and "better or worse" are unchanged) and every number keeps
  its meaning (a severe range pressure stays severe, a low saturation stays low). Numbers quoted in the words ("a
  pulse of 118", "178/112") follow the same shift. Children keep their blood pressure (the low cutoff depends on age);
  the hip fracture keeps its pulse (the words say "the low fifties") and its lying and sitting pressures.
- **Words at the start**: one way of saying the complaint ("It feels like someone is sitting on my chest", "a tight
  squeezing that goes up into her jaw"), one piece of history and one thing around the patient, each fitting the
  condition and changing nothing in the care: no medicine an EMT gives, no position, no limb in a bleeding or
  fracture call, no sign the picture reads as a change of state (eyes, breathing, crying), no word about pregnancy
  outside the OB calls (the care layer reads it).
- **Not varied**: the setting (each scene is drawn for its place, and several cases turn on it: the heat at mile
  nineteen, the cold night, the car's back seat); the newborn (every heart rate sits on a resuscitation cutoff of 60,
  80 or 100, and a word about the mother turns the picture into the birth); the choices, branches and endings.
- "Try this call again" keeps the same patient; "Next call" and a new start give a new one; `?v=<seed>` opens a given
  patient, `?v=0` the call as written. Record ids for Review are unchanged (`<scenario>:<node>`).
- **Pool**: distinct patients (opening words and first vitals) in 400 seeds per call: s1 350, s2 347, s3 79, s4 292,
  s5 134, s6 343, s7 344, s8 323, s9 47, s10 69, s11 69, s12 197, s13 93, s14 36, s15 380, s16 165, s17 130, s18 1,
  s19 112, s20 241, s21 79, s22 310, s23 263, s24 187, s25 6 (about 4,500 in all). Review fixes: s5 capped at 17, the
  s1 "low speed" and the s22 cough lines dropped (the cough is the call's reveal).
- **Sources**: the calls' own clinical logic as reviewed in this brief; normal and abnormal vital sign cutoffs from
  AAOS *Emergency Care and Transportation of the Sick and Injured* (12th ed., vital signs and pediatric chapters) and
  the AHA guidelines (SpO2 target 94% and above; severe range pressure in pregnancy 160/110); age bands for croup,
  febrile seizures and hip fracture from the same text; National EMS Education Standards (2021), Assessment and
  Medicine sections.
- **Checks**: `scripts/test/nremt-scenario-vary.test.mjs` (25 calls x 400 seeds: same nodes, links and endings;
  every vital on the same side of every cutoff and one shift per call; age in range; no male word left after a
  swap). Sweep 390 (9,287 passed) and 1440 (8,664 passed), light and dark, each run on random patients; the frames
  run passes except the CPU throttled perf line, which fails the same way on the commit before this change under
  the machine's load (base: median 21.5 and 71.2 ms; this branch 26.2 and 80.5 ms): not caused by the variation.
