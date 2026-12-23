# Tools v2: NREMT Reference cards (brief and build notes)

Status file for the v2 rebuild of `nremt/reference-cards.html` (free; rollout row 44, group C, "might be split").
Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process). Branch
`claude/tools-v2-nremt3`, built with the Drug formulary in one session. NOT merged: waiting for the independent review
(with the NREMT content accuracy check). Plan: `docs/tools-v2-plans/nremt-reference-cards.md`. Decisions for the owner
are also in `docs/tools-v2-owner-log.md`; open medical points in `docs/nremt-needs-author.md` ("Formulary and reference
cards, tools v2").

## The one idea
The numbers an EMT scores a patient by come from what you can see on the patient. Each reference is used on a drawn
patient: change the patient and the score, the range or the tag follows the card's own table.

## Eight tabs (one card each; the owner's list plus the old page's triangle)
| Tab | The picture | The control | What it teaches |
|---|---|---|---|
| Vitals by age | the course's figure for the age (infant, toddler, child, adult), grown to its length beside a ruler; a heart beating at the middle of the normal heart rate, lungs breathing at the middle rate, a cuff gauge with its needle at the lowest acceptable systolic | the age knob along the foot (21 stops: 2 weeks to 17 years, then adult) | rates fall as the child grows; 70 + 2 × age for 1 to 10 |
| GCS | an adult on the stretcher, the arms drawn in each motor posture (obeys, localizes, withdraws, flexion, extension, none) and animated between them; your voice bubble for eyes to voice; a gloved trapezius squeeze or nail-bed pinch for pain; the patient's words in a bubble | taps Eyes, Words, Arms step each part down | three parts scored apart and added, 3 to 15, the band |
| APGAR | a newborn drawn for the card on a warmer: skin pink, acrocyanosis or blue; a stethoscope and the count; the face (none, grimace, cry); limbs limp, some flexion or flexed; the cry | five taps | five signs, 0 to 2 each; care never waits for the score |
| Pediatric triangle | a toddler through a doorway: half closed eyes and pallor (appearance), retractions (breathing), mottled pale skin (circulation) | tap a side of the triangle | which sides are abnormal names the kind of sick |
| Rule of nines | the course's front and back figures (the body map's), regions shaded on tap, the share on each region, the total and the sum | tap regions; Adult or Child chart | the burned shares add up; the child chart |
| START triage | a casualty on the road with a tag on the wrist; the chest's breathing shown | five steps in START's order (walks, breathing, rate, radial pulse, commands), each a tap; the step that decides is outlined, later steps grayed | the first failed step sets the tag |
| Stroke scale | a woman with eyes closed and hands held out (one sinks), her smile (even or drooping), the phrase she says | taps Smile, Arms, Speech | one abnormal test is enough (about 70%); note last known well |
| Oxygen devices | the patient with a cannula, simple mask, non-rebreather (its bag goes flat below about 10 L/min) or BVM; the cylinder and flowmeter | device chips and the flow knob (0 to 15 L/min) | each device works only in its range; approximate percentages |

On screen (counted, every tab): 8 tabs, 1 purpose line (8 to 11 words) and "Show me how", 1 picture with its controls
on it and at most 4 words on the picture besides numbers, 1 cause line (2 to 3 pills). Every change is drawn (arms
move over 0.5 s, regions fade over 0.28 s, the heart beats, the bag collapses), the cause line follows the picture.

## Test yourself (nine parts, through `NremtStudio.kit2`)
One generated part per tab (`nremt/assets/ref-gen.js`, rounds by `nremt/assets/case-round.js`), ten a round; Test
yourself opens on the part of the tab you were exploring. The old "Score a patient" cases (4 GCS, 3 APGAR, 3 triangle)
are dealt among the generated ones as multiple choice with their old record ids (`gcs:`, `apgar:`, `pat:` + the first
40 characters). "Check a reading" keeps the old vitals check (`vitals-check.js`, ungraded). Records
`tool: 'reference-cards'`, id `<prefix><seed>`, href `reference-cards.html?rc=<id>#test-<part>`.

Depth in 20,000 seeds (`scripts/test/nremt-ref-gen.test.mjs`, floors asserted):
| Part | Distinct problems | Distinct answers | Key only longest / shortest |
|---|---|---|---|
| Vitals (low, normal or high; the systolic floor 1 to 10) | 7,159 | 11 | 29% / 30% |
| GCS (the E V M triple and total; distractors one level off) | 19,304 | 45 | 0% / 0% |
| APGAR | 8,192 | 11 | 0% / 0% |
| Triangle | 900 | 8 | 25% / 25% |
| Rule of nines (burns.js's own generator) | 19,066 | 150 | 0% / 9% |
| START | 15,619 | 4 | 12% / 13% |
| Stroke (which Cincinnati test; time last known well, every choice a time from the story) | 12,417 | 350 | 12% / 12% |
| Oxygen | 10,231 | 5 | 33% / 17% |
The test also recomputes answers from each case's own words (the vitals reading against the row, START in START's
order, the GCS total, APGAR with no heart rate) and checks every table in `ref-gen.js` against the tables in the page
(the flashcards and search read those).

## The old tool and where each part went (nothing dropped)
| Old | v2 |
|---|---|
| Vitals mode: age slider, three vital buttons, type a value check, tap a table row | Explore tab 1 (the knob); the type a value check is the Test yourself part "Check a reading"; the table in "?" |
| GCS, APGAR, triangle tap columns with a live total | Explore tabs 2 to 4 on drawn patients |
| "Score a patient" practice (10 cases), hints, Show the answer, records | dealt inside the GCS, APGAR and triangle parts, same ids; the hint is the feedback after an answer |
| Why per mode (lead lines and notes); Details with the four tables and sources | "?": what you are looking at, then every table with its lead line and notes (still in the page for the flashcard builder and search) |
| `#pedsVitals`, `#gcs`, `#apgar`, `#pat`, hashchange, `?studio=0` | unchanged; new `#burns`, `#start`, `#stroke`, `#oxygen`, `#test-<part>` |

## Decisions made for the owner (also in the owner log)
1. Eight Explore tabs: the four cards plus the owner's rule of nines, START, stroke scale and oxygen devices.
2. GCS and stroke draw the arms in posture over the course's figure (the figure's own arms are left out there).
3. The APGAR newborn is drawn for the card (the course's figures are older babies).
4. The Rule of nines reuses burns.js's region table and its generator (the body map's quiz), not a copy; burns.js and
   ref-cards.js are fetched when first needed (page weight).
5. The old practice cases become multiple choice in the generated parts, with their record ids.
6. An age on the edge of two rows reads as the older row (said in "?").

## Checks (2026-12-23)
`node --test scripts/test/nremt-*.test.mjs` (the NREMT tests and the two new files): 107 pass. NREMT content checks
(`build-nremt-flashcards`, `-lessons`, `-notes-pages`, `-glossary`, `-notes-toc`, `-qmeta`, `-sim-text` with
`--check`): all up to date. `check-site`: OK after one spelling fix. `check-weight --check`: within budget (new shells
`nremt/formulary-v2` 24.5 of 25.5 KB, `nremt/ref-v2` 26.5 of 27.5, `nremt/kit2` 13.7 of 14.5; pages 12.6 and 11.7).
`check-legibility` on both pages: no findings. Sweep (`scripts/tools-v2/nremt-reference-cards-sweep.mjs`, on the shared
runner `nremt-lean-sweep-lib.mjs`; 74 states a width: every tab's landmark states, first visit cue, screen fit, Test
yourself answer with visible feedback; the agree probe recomputes the ranges, totals, reading, burned total from the
shaded regions, tag, count and oxygen range): 390 and 1440, light and dark, 1,112 checks each, 0 failures. The burned
total counts with the regions' fade, and every cause line waits 0.48 s for the picture's fades. `check-tool-use.mjs`
with a local list: frame v2 (see the formulary brief for the shared sample). Preview:
`/mnt/user-data/outputs/nremt-reference-cards-v2/index.html`; shots in `/mnt/user-data/outputs/nremt-reference-cards-v2/shots/`.

## What I am not happy with
- The drawn arms (GCS, stroke) are flat shapes beside the rendered body; they read, but they are not at the figure's
  level. Arm drift seen from the front is a weak picture.
- Eight tabs scroll sideways on a phone (the active tab is scrolled into view).
- No real phone, no screen reader pass, only Chromium.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/nremt3-review-2026-12-23.md` (BLOCK, five must fix). All must and should fix done.
- **Must fix 1, `?rc=b<seed>` crash.** A Rule of nines id keeps its kind at load and builds the case inside the
  `burns.js` fetch; the sweep opens `?rc=b42#test-burns` and checks the question shows with no page error.
- **Must fix 2, vitals.** "Low" or "high" readings lie outside both the card's row and the PALS row (Red Cross 2025), by
  at least 10 for heart rate and 6 for breathing; "normal" readings lie inside both; no "high" infant breathing below
  60, and no "normal" breathing question for 6 to 12 months (the two charts do not overlap there). The card's table is
  unchanged; "?" now says ranges differ by source and that Test yourself asks low or high only outside every common
  range. The test recomputes each answer against both rows.
- **Must fix 3, the key in the middle.** The systolic floor, the Rule of nines (burns.js's slips plus a nine or half a
  nine on the short side), and also GCS and APGAR now choose the key's place among the four evenly. Key in the middle:
  vitals 49%, rule of nines 52%, GCS 56%, APGAR 36% (were 90%, 88%, 81%, 60%); the test asserts 60% or less.
- **Should fix 3, last known well.** A new story where the later time is right (up normally in the night, back to bed,
  found unable to speak in the morning); the neighbor story runs in the afternoon and breakfast at 07:00 to 08:55. The
  key is the first time in the story 75% of the time (was 100%).
- **Should fix 4, stroke.** "One abnormal: about 70%", "More than one: higher still" (no unverified number).
- **Should fix 5.** The oxygen case says "titrated to 94 to 98%".
- **Should fix 12, GCS bands.** "Mild (13 to 15)", "Moderate (9 to 12)", "Severe (8 or below)"; the total shows 15 as
  "Normal response".
- **Should fix 9, pictures.** At 1440 the GCS picture shows each part's scale beside the patient (Eyes 1 to 4, Words 1 to
  5, Movement 1 to 6) with his level lit and named; the vitals instruments are larger. The GCS and stroke arms are
  tapered limbs with a lit edge, a sleeve, an elbow and a hand with a thumb (not sticks). The APGAR newborn is redrawn:
  a big round head with a soft crown, ears, puffy closed eyes, nose and cheeks, a round belly with the clamped cord,
  tapered arms and legs that draw up with tone, fists and feet that take the appearance colour.
- Depth after the fixes (20,000 seeds): vitals 6,456 problems and 11 answers; GCS 19,250 and 45; rule of nines 19,066
  and 150; stroke 12,443 and 148; the others unchanged.

## Recheck fixes (2026-12-23)
- **Must fix, the GCS hand.** Every hand is drawn at its forearm's end, turned along the forearm (it was drawn at a third
  point, which in Withdraws (M4) left it about 30 px below the arm). The Arms chip sits below the patient's right hand,
  and the gloved pinch for M4 sits by the withdrawn hand. The sweep now checks, in every GCS posture (M6 to M1) and the
  stroke arms, that each hand's centre is within 3 px of its forearm's end and that no chip covers a hand (82 states a
  width).
- **Vitals why line.** The second chart is "the other common chart" (infant breathing 30 to 60 is the EMT text's
  figure; PALS gives 30 to 53).
- **Last known well.** A story told out of order (the call, the finding, "fine when her husband left for a run at
  05:15", bedtime; key the run). The key's place from the end now varies (third from the end 80%, second 20%); the
  test asserts no place holds more than 90%.
