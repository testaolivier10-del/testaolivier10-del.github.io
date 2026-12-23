# Independent review: NREMT Drug formulary and Reference cards (tools v2), 2026-12-23

Branch `claude/tools-v2-nremt3`, head `0c0dcc7a2`. Reviewer did not build either tool. Read: `docs/tools-v2-standard.md`,
`docs/nremt-lessons-spec.md`, both briefs, the builder's 11 open points in `docs/nremt-needs-author.md`.

Run: `node --test scripts/test/nremt-formulary-gen.test.mjs scripts/test/nremt-ref-gen.test.mjs` (18 pass);
`nremt-formulary-sweep.mjs` and `nremt-reference-cards-sweep.mjs` at 390 and 1440, light and dark (0 failures; shots
looked at by eye); my own scripts: option patterns over 20,000 seeds per kind, depth recount, deep links and old ids in
Chromium at 390.

## Verdict: BLOCK

The drug cards and reference tables are accurate for EMT scope, and the Explore pictures agree with the state. Five
things block: one deep link crashes the page, one generated kind keys answers that PALS and common EMT texts call
wrong, two numeric kinds give the key away by position, and two cases have a second defensible answer.

## Must fix

1. **`?rc=b<seed>` crashes Reference cards.** `reference-cards.html?rc=b42#test-burns` throws "Cannot read properties of
   undefined (reading 'genEstimate')" and the studio never starts. Every Rule of nines result recorded to the dashboard
   carries that href. Cause: `nremt/reference-cards.html` line 388 calls `G.byId(params.get('rc'))` at load, before
   `burns.js` is fetched. Fix: when the id starts with `b`, keep the raw id and call `G.byId` inside the
   `need('burns.js', ...)` callback (or `need` first, then start). Add the URL to the sweep.
2. **Vitals: keys that PALS and common EMT texts contradict** (`nremt/assets/ref-gen.js`, `genVitals`). Readings are
   only 4 beyond the card's edge, and the card's 6 to 12 month breathing row (24 to 30) is an outlier. Seed examples:
   "a 10-month-old breathing 36" keyed High (340 such items in 20,000 seeds); infant heart rate 164 to 180 keyed High.
   PALS (Red Cross 2025 PALS assessment sheet): infant RR 30 to 53, awake HR 100 to 180; toddler RR 22 to 37, HR 98 to
   140. A common EMT text gives infant RR 30 to 60 from birth to 1 year. Fix: generate a "low" or "high" reading only
   outside the union of the card's row and the PALS row, with at least 10 margin for heart rate and 6 for breathing;
   for the 6 to 12 month row, never ask a "high" breathing question below 60. Keep the card's table as it is (it is
   the notes' table) and add one line in "?" that ranges differ by source.
3. **Systolic floor and burns: the key is the middle value.** Vitals "Below what systolic..." puts the key between the
   others 90% of the time (chance 50%); Rule of nines 88% (distractors from `burns.js` `choicesG`, which is symmetric).
   Fix in `genVitals`: draw distractors from one side more often, e.g. pick a pattern among {key lowest, key highest,
   key second, key third} evenly, then fill with values 4, 8, 10 or 12 away on the needed side. In `genBurns`, deal
   the same way from `choicesG` plus one extra on the short side (the body map shares `choicesG`; fix it there too or
   wrap it here). Assert "key middle" at or under 60% in both tests.
4. **Epinephrine, "lips and tongue swelling" with a normal pressure has a second answer**
   (`formulary-gen.js` DECIDE.epi `other`). Under the NIAID criteria, swollen lips, tongue and uvula count with hives as
   the skin and mucosa (one system); anaphylaxis needs respiratory compromise or low pressure beside it. With BP 96 to
   128 a reader can defend "Hold for now, reassess often". Fix: replace it with "tongue swelling, voice muffled, drooling"
   or "stridor, throat closing", or keep lips only in the hypotensive (`heart`) and Which drug cases.
5. **Naloxone, bloody nose: the key depends on a device most systems do not carry** (`OUT.naloxone.nose`, Explore
   finding `nose`). The only commercial EMT naloxone auto-injector (Evzio and its generic) was discontinued in 2020; the
   2019 Scope keeps "opioid antagonist auto-injector" as a line. "Ventilate, then 4 mg into one nostril" is offered beside
   it and is what most EMTs would do (into the other, undamaged nostril, or with ventilation alone). Fix: in the
   generated case never offer the intranasal choice beside the auto-injector key, and word the key "Ventilate, then give
   it IM by auto-injector, if your protocol carries one"; in Explore make the cause line "spray may not absorb" ->
   "ventilate; IM if carried". Log in `docs/nremt-needs-author.md`.

## Should fix

1. **Give or hold: the lone "Give" option.** Picking the verdict in the minority scores 38% (chance 25%); oral glucose
   67% (two of three cases are give, and its two other holds are never keys). Add glucose hold cases (`notlow`: glucose
   110 with confusion after a fall), and in every drug offer a second give-worded distractor when the key is give
   (the wrong-dose or wrong-route give: "Give 0.3 mg into the buttock" already does this for epinephrine).
2. **Dose and route: wrong-drug distractors.** An oxygen device question offers "One tube between cheek and gum" and
   "4 mg into one nostril"; nitroglycerin offers "81 mg, chewed". Draw the pool from the same drug only (a second
   wrong route or dose per drug, and the other three oxygen devices for oxygen).
3. **Last known well: the key is always the first time in the story** (10,043 of 10,043). Add a story where the later
   time is right (woke at 02:00 normal, back to bed, found at 06:40: last known well 02:00). Also fix the odd clocks:
   "chatting with a neighbor at 02:55" and "breakfast at 04:51".
4. **Stroke Explore: "3 of 3 abnormal, about 70%".** Kothari 1999: one abnormal finding about 72%, all three over 85%.
   Say "one abnormal: about 70%; all three: higher" or show 85% at 3 of 3.
5. **Oxygen target wording.** `DRUG.oxygen.dose`, `OUT.oxygen.give` and WHY say "94% or higher"; the card says 94 to
   98% and that the target is a window. Use "94 to 98%" everywhere.
6. **Epinephrine child weight.** Kids are 14 to 25 kg; the 0.15 mg device is labeled 15 to 30 kg and expert guidance
   suggests switching to 0.3 mg from 25 kg. Use 15 to 24 kg.
7. **COPD case SpO₂ 88 to 89** is already inside 88 to 92%; use 84 to 87.
8. **Activated charcoal "give" with sleeping pills.** A sedative ingestion is the classic reason not to give charcoal
   (the patient may stop protecting the airway). Use the blood pressure pills or "a friend's pills" for the give case.
9. **Pictures.** At 1440 the GCS and vitals stages leave half the width empty (rule 12); the GCS arms are flat sticks
   (builder knows); the APGAR newborn is a blob of circles and ellipses, well below the flagship. In the formulary the
   figure's legs run past the stretcher and under the drug kit at 390 and 1440, and with "Bloody nose" the tag "Nose
   lining damaged" points at the BVM mask; the nosebleed itself is not visible.
10. **Oxygen CO finding** keeps the chip "Woman, 70 · pneumonia" while the cause line is carbon monoxide; change the who
    chip with the finding.
11. **Formulary meta and og description** still say "seven core medications": eight.
12. GCS band "Mild (13 or 14) / Normal (15)": head injury classification calls 13 to 15 mild; say "13 to 15: mild" and
    show 15 as "Normal response" only on the total.

## Accuracy findings (with sources)

Checked and correct for EMT scope: oxygen devices and flows (cannula 1 to 6 L/min, about 24 to 44%; simple mask 6 to
10; non-rebreather 10 to 15, bag full; BVM with reservoir at 15); aspirin 162 to 325 mg chewed and its contraindications;
oral glucose one tube buccal, must swallow; epinephrine 0.3 / 0.15 mg lateral thigh, cautions not contraindications;
naloxone 4 mg intranasal, ventilate first, withdrawal; albuterol two puffs or 2.5 mg nebulized, own prescription;
nitroglycerin 0.4 mg sublingual, systolic under 100 (90), PDE5 24 to 48 h, three doses, head injury; activated charcoal
1 g/kg on order, contraindications; GCS table; APGAR table and acrocyanosis = 1; START order and tags; rule of nines
adult and child (head 18, legs 13.5, sums to 100); Cincinnati tests; side effect lists and NOT_SIDE distractors.

- 2019 National EMS Scope of Practice Model, EMT medications: epinephrine auto-injector (agency supplied), opioid
  antagonist auto-injector and intranasal, inhaled beta agonist, oral aspirin, oral glucose, sublingual nitroglycerin
  limited to the patient's own; activated charcoal is not listed (the course's "some systems, on an order" framing is
  right). [ems.gov, National EMS Scope of Practice Model 2019](https://ems.gov/assets/National_EMS_Scope_of_Practice_Model_2019.pdf)
- Evzio naloxone auto-injector and its generic discontinued, 2020 (must fix 5).
  [Optum](https://workcompauto.optum.com/content/owca/owca/en/insights/blog/clinical-connection-blog/2020/Evzio-auto-injector-and-generic-equivalent-discontinued.html),
  [Enlyte](https://www.enlyte.com/insights/news-release/pharmacy-benefit-management/evzio-naloxone-auto-injectors-discontinued)
- Epinephrine auto-injector weights: manufacturers 0.15 mg for 15 to 30 kg; international guidance 0.15 mg for 7.5 to
  25 kg, switch at 25 to 30 kg (should fix 6). [HMP Global, epinephrine dosing in small children](https://www.hmpgloballearningnetwork.com/site/pln/content/epinephrine-dosing-small-children)
- NIAID anaphylaxis criterion 1 lists "swollen lips-tongue-uvula" as skin and mucosal involvement, with respiratory
  compromise or low pressure needed beside it (must fix 4). [PMC3208961, Table 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC3208961/table/T4)
- PALS ranges: infant RR 30 to 53, HR 100 to 180; toddler RR 22 to 37, HR 98 to 140; preschool RR 20 to 29, HR 80 to 120
  (must fix 2). [Red Cross PALS systematic assessment](https://guidelines.redcross.org/wp-content/uploads/2025/12/PALS-Pediatric-Systematic-Assessment.pdf).
  An EMT text gives infant RR 30 to 60 from birth to 1 year. [WTCS EMT text](https://wtcs.pressbooks.pub/emergencymedtech/?p=42).
  The course's own table (`nremt/notes/life-span-development.html`, Table 8.1) is unchanged by this branch.
- Cincinnati scale: one abnormal finding about 72%, all three about 85% (Kothari 1999; should fix 4).
  [PubMed 10092713](https://pubmed.ncbi.nlm.nih.gov/10092713/). The 85% figure is from the reviewer's knowledge of the
  paper; the search returned no snippet: unverified here, needs author.
- Pediatric assessment triangle: the published categories are stable, respiratory distress, respiratory failure, shock
  (compensated, decompensated), CNS or metabolic, cardiopulmonary failure; there is no named category for breathing plus
  circulation with normal appearance, so the tool's descriptive "Breathing and perfusion both abnormal" is acceptable.
  [PMC4318552](https://pmc.ncbi.nlm.nih.gov/articles/PMC4318552)

## The builder's 11 open points

1. Aspirin 162 to 325 mg: agree (AHA figure, the lesson's).
2. Naloxone IM dose dropped: agree for the card; see must fix 5 on the auto-injector.
3. Activated charcoal card: values are the standard EMT text; agree, keep "rarely used".
4. Daily aspirin "give, per protocol" in Explore, never keyed in cases: acceptable.
5. Albuterol two puffs with a spacer: acceptable (card's figure; protocols vary).
6. Oxygen: calm 98% hold, CO high flow, COPD 88 to 92%: agree; fix the "94% or higher" wording (should fix 5).
7. Glucose time compressed: acceptable, "?" says so.
8. START order and tag words: agree with START.
9. Vitals knob edges read as the older row: acceptable; cases avoid edges.
10. Oxygen percentages: agree.
11. Stroke drawing and "about 70%": agree for one finding; not for three (should fix 4). APGAR newborn: acceptable
    medically (acrocyanosis drawn right); visual level is should fix 9.

## Option patterns (20,000 seeds a kind)

| Kind | Key longest / shortest | Other tells |
|---|---|---|
| Give or hold | 27 / 23% | minority verdict strategy 38% (glucose 67%) |
| Dose and route | 26 / 0% | wrong-drug distractors |
| Which drug | 9 / 38% | none found |
| What it does | 14 / 34% | none found |
| Vitals | 29 / 30% | systolic key middle 90% |
| GCS, APGAR, START | at or under 13% | APGAR key middle 60% (fine) |
| Triangle | 25 / 25% | none |
| Stroke | 12 / 12% | last known well key always the first time |
| Oxygen | 33 / 17% | none |
| Rule of nines | 0 / 9% | key middle 88% |

Positions are even (25% each for four choices). No key echoes the stem more than its distractors in a usable way
(stem echo at or under 15%).

## Screens, links, new user

- Sweeps: 1,488 (formulary) and 1,112 (reference cards) checks a width, 0 failures at 390 and 1440, light and dark;
  feedback visible after an answer; Explore and Test yourself both present.
- Deep links and old ids work: `#drug-naloxone` and `#drug-activated-charcoal` (card flashed in "?"), `?case=d123`,
  `?case=w77`, `#gw`, `?gw=asa-gi`, `#drill`, `?studio=0`; `#pedsVitals`, `#gcs`, `#oxygen`, `?rc=g5#test-gcs`,
  `#test-check`, `#test-apgar`, `?studio=0`. Old record ids `gw:`, `gcs:`, `apgar:`, `pat:` kept. Only `?rc=b...`
  fails (must fix 1).
- New user: purpose lines say what to do; findings, tabs and drug kit read as buttons; "Explore" back from every Test
  yourself part. Phone: the eight tabs scroll sideways (builder notes it).

## Depth

Recounted, matches the briefs: formulary 17,856 / 11,697 / 16,990 / 2,749 distinct problems; reference cards from 900
(triangle) to 19,304 (GCS). Practice feels endless per kind; the small answer sets (START 4, oxygen 5) are inherent.

## Recheck (2026-12-23)

Head `81e566491`. Ran: the two gen tests (20 pass), both sweeps at 390 and 1440, light and dark (1,488 and 1,114
checks a width, 0 failures), my own pattern and depth scripts again (20,000 seeds a kind), the deep links, and the
new shots by eye.

### Must fix from round 1: all done
1. `?rc=b<seed>`: the id is kept and built once burns.js is in (`reference-cards.html`); the page starts and the case
   opens. Done.
2. Vitals: "low" and "high" readings now lie outside both the card's row and the second chart by 10 (heart) or 6
   (breathing); no "normal" breathing question for 6 to 12 months and no "high" one below 66 (seen: 68). Done.
3. Key position: systolic floor key in the middle 49%, Rule of nines 52%, APGAR 36% (chance 50%). Done.
4. Epinephrine: no lip swelling left in Give or hold (0 in 20,000); the airway findings are tight throat and hoarse
   voice, wheezing, tongue swelling with a muffled voice and drooling, stridor. All are respiratory compromise under
   the NIAID criterion. Done.
5. Naloxone: the key reads "Ventilate, then give it IM by auto-injector, if your protocol carries one", and the
   intranasal choice is never offered beside it (0 of 596 nose cases). Done.
   The new distractor "Hold: no proof an opioid was taken" (offered 1,647 times, never keyed) is accurate as a wrong
   answer: every case shows the evidence (a needle, a pill bottle, friends who say fentanyl) plus pinpoint pupils, and
   naloxone is given on suspicion of an opioid overdose with depressed breathing, not on proof. In the "breathing
   adequately" case it sits beside the right hold, but its reason is false, so it is not a second defensible answer.

### New content: accurate
- Glucose hold case: a diabetic confused after a fall, glucose 104 to 132 checked twice, swallows: "Hold: the blood
  sugar is not low" with the head injury named as the other cause. Correct.
- Night-wake story: in bed at 21:30, up normally at 01:55, woke unable to speak at 05:00: last known well 01:55.
  Correct (the last time seen normal, not bedtime).
- GCS band "Mild (13 to 15)": correct.
- Stroke at 3 of 3: "over 70% chance; more than one: higher still". Correct and safe.
- Who chip follows the finding ("Woman, 70 · headache, nausea" with furnace fumes). Charcoal give case no longer uses
  sleeping pills. Oxygen "94 to 98%" everywhere. Child weights 15 to 24 kg. COPD SpO₂ 84 to 87. Meta says eight.
- Give or hold: the "pick the lone Give" strategy now scores 19.6% (chance 25%); every give key has a give-worded
  wrong choice beside it. Dose and route now uses the same drug's wrong doses and routes only.

### Pictures
Better: the nosebleed is drawn and its tag points at the nose; a sheet covers the legs so nothing runs past the
stretcher; the GCS tab fills its right half with the E, V, M step buttons; the APGAR newborn has shading, ears and hair.

### Remaining
Must fix:
1. **GCS, Arms M4 (withdraws): the hand is drawn apart from the arm.** At 1440 the patient's right hand floats about
   30 px below the end of the forearm (shot `1440-light-g-8`); at 390 the hand falls under the "Arms M4" chip, so the
   forearm ends with no hand. Fix in `nremt/assets/ref-v2.js` (the M4 posture): draw the hand at the forearm's end
   point (same transform as the forearm), and add to the sweep's agree probe that each hand's centre is within a few
   px of its forearm's end in every posture.

Should fix:
1. **Vitals "why" calls the second chart "PALS" for infant breathing 30 to 60.** PALS gives 30 to 53; 30 to 60 is the
   EMT text's figure. Change the `PALS` row label in the why line to "the other common chart" (or "PALS and EMT
   texts"), or use 30 to 53 for infants. The margins already hold either way.
2. **Last known well: a text rule still works.** The key is the first time mentioned 75% of the time, and it is always
   the third time from the end (100%): the last two times are always the discovery and the call (or arrival). That rule
   matches the idea (discovery and 911 are never last known well), so it does not block, but a student can apply it
   without reading. Add one story told out of order, e.g. "911 was called at 06:10 by her husband, who found her at
   06:02. She was fine when he left for a run at 05:15; she went to bed at 22:00." (key 05:15, neither first nor third
   from the end).

Verdict: one must fix left (the detached hand). Everything else in round 1 is fixed and accurate.
