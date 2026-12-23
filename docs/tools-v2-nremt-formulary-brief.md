# Tools v2: NREMT Drug formulary (brief and build notes)

Status file for the v2 rebuild of `nremt/formulary.html` (free; rollout row 106, group M). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process). Branch
`claude/tools-v2-nremt3` (from `claude/tools-v2-all`), built with the Reference cards in one session. NOT merged:
waiting for the independent review (with the content accuracy check NREMT gets). Plan: `docs/tools-v2-plans/nremt-formulary.md`.
Decisions made for the owner are also one line each in `docs/tools-v2-owner-log.md`; open medical points in
`docs/nremt-needs-author.md` ("Formulary and reference cards, tools v2").

## The one idea
One finding on the patient decides whether the drug goes in or is held. The rollout's verdict on the old page: no free
play, the landing was graded, the stage mostly empty.

## Scope (owner's bar)
EMT scope only: the 2019 National EMS Scope of Practice Model and the course's chapter 18 list. Eight drugs: the seven
the course carries or assists with (oxygen, aspirin, oral glucose, the patient's own nitroglycerin, epinephrine
auto-injector, naloxone, the patient's own bronchodilator) and activated charcoal, which the course says some systems
carry, given only on medical direction's order. No paramedic drug or route is shown. Each drug shows its dose and
route and who authorizes it ("Standing order", "Needs medical direction", "Only on an order"); "?" says plainly that
the state and the medical director set scope and that the protocol is the authority.

## Research (rule 10)
| Source | Seen how | What we took |
|---|---|---|
| The plan's group M (Duolingo, Quizlet Match) | text only | instant right or wrong on the item, short rounds: Test yourself only |
| Full Code Medical Simulation, Body Interact | text only (earlier NREMT briefs read their listings) | findings drawn on the patient and the monitor, not listed |
| NREMT clinical judgment item types | text only | the student changes a finding and sees the decision change |
| The NREMT v2 tools on this site (mnemonics, scenario simulator) | opened and read | the rendered figure on a stretcher from above, the shared face, gloves, the frame |
| The old page (origin/main = tools-v2-all) | opened and read in full | every part kept, see below |

## What is on screen in Explore (counted)
1 purpose line (8 words) and "Show me how"; 1 picture: the row of findings (2 to 5 chips, the main control), the
patient on the stretcher (rendered figure, clothes, hair, the shared face with eyes, pupils, lips, sweat, hives,
pallor), the monitor (HR, BP, SpO2, RR, and glucose for oral glucose; out of range in red), the tray slot (the
finding's prop and its tag with a leader to the patient), the drug in a gloved hand (eleven drawn devices), its caption
(name, dose and route, authority), the device's own tag (whose prescription), the stamp (Give, Assist or Hold), "Give
it" when the stamp says so, the patient chip, the kit of eight drugs; 1 cause line (3 pills). About 25 words outside
the picture.

- A finding: the picture changes first (numbers count over 0.9 s, the prop fades in, eyes close), then the stamp turns
  over (a 0.17 s flip), then the cause line: [the finding] -> [why] -> [Give / Hold]. One at a time; tap again to take
  it away. Child (epinephrine) cross fades to the child figure and the 0.15 mg dose.
- Give it: the device travels to its site (mouth, under the tongue, cheek, nose, lateral thigh; the cannula or mask
  goes on the face for oxygen), the monitor counts to the new numbers, the face changes, then two pills name what it
  does and its side effect, and the cause line says [what you gave] -> [the change on the monitor] -> [side effect].
  "Take it back" returns the patient. Explore says in "?" that it shortens minutes to seconds.
- Takeaway once every finding of a drug has been tried: "What stops you matters more than what starts you."

Findings per drug (every one from the drug's card or the course lessons): oxygen (SpO2 98% and calm: hold; furnace
fumes: high flow whatever SpO2 reads; known COPD: titrate to 88 to 92%), aspirin (allergy band, coffee ground vomit, age
15, cannot swallow: hold; took 81 mg today: give, per protocol), nitroglycerin (BP 86/58, sildenafil last night, three
doses taken, his wife's prescription, head injury: hold), oral glucose (responds only to pain, drowsy mid dose: hold),
epinephrine (hives only: hold and reassess; age 72 with heart disease: still give; child of 20 kg: 0.15 mg), naloxone
(breathing 16 and talking: hold; bloody nose: give by auto-injector), albuterol (a friend's inhaler, too tired to use
it, only Advair: hold), activated charcoal (drowsy, drain cleaner, refuses, no order yet: hold).

## Test yourself (three parts, through `NremtStudio.kit2`)
1. **New patients** (new, first): generated cases (`nremt/assets/formulary-gen.js`, rounds by
   `nremt/assets/case-round.js`), ten a round, chips to keep to one kind. Records `tool: 'formulary'`, id `<kind><seed>`,
   href `formulary.html?case=<id>#cases` (rebuilds the same case).
   - Give or hold: a full chart for one drug with every fact a choice could turn on; exactly one finding (or none)
     decides it; choices a reader could defend beside the key are never offered (high flow for a hypoxic patient, the
     auto-injector when the nose is clear).
   - Dose and route; Which drug (drugs a reader could defend are never offered, the drug's name never in the stem);
     What it does (action, or an expected side effect with distractors only from effects that drug does not have).
   - Depth in 20,000 seeds (`scripts/test/nremt-formulary-gen.test.mjs`, floors asserted): give or hold 17,856 distinct
     problems and 30 distinct answers; dose 11,697 and 9; which drug 16,990 and 7; what it does 2,749 and 19. Key only
     longest 27 / 26 / 9 / 14%, only shortest 23 / 0 / 38 / 34% (all at or under 40%).
2. **Give or withhold deck**: the old deck of 20 patients, unchanged (`formulary-cards.js`), swipe kept, ids
   `gw:<card id>`, `?gw=` and `#gw` deep links.
3. **Question drill**: the bank questions, unchanged (`formulary-drill.js`), `#drill`.

## The old tool and where each part went (nothing dropped)
| Old | v2 |
|---|---|
| Give or withhold? deck, Drill my misses, Deal a new deck, See the whole card | Test yourself part 2, unchanged |
| Question drill | Test yourself part 3, unchanged |
| The seven drug cards | "?", with an eighth (activated charcoal) and two course fixes (aspirin 162 to 325 mg; naloxone intranasal or auto-injector) |
| `#drug-<name>` from Search | Explore on that drug, its card flashed in "?" |
| The mode switch (#fxMode) | hidden; its two modes are parts |

## Decisions made for the owner (also in the owner log)
1. Explore is one picture with a row of findings and a kit of eight drugs; the old deck and the drill are Test
   yourself parts; a generated part "New patients" opens first.
2. Activated charcoal added (the course names it as system dependent), with an "Only on an order" tag and a card in "?".
3. Two card values brought to the course's lessons: aspirin 162 to 325 mg (was 160 to 324), naloxone "4 mg intranasal,
   or by auto-injector" (was "or 0.4 to 2 mg IM"). Logged in `docs/nremt-needs-author.md`.
4. Findings are one at a time (the cause line always names one reason).
5. "Give it" shows the drug's action and one side effect on the patient; time is compressed and "?" says so.
6. New shared NREMT pieces: `nremt/assets/emt-figure.js` (the drawn patient on a stretcher, with an arm-less option for
   posed arms) and `nremt/assets/case-round.js` (a round of generated cases); the adapter `nremt-kit2.js` is unchanged.

## Checks (2026-12-23)
- `node --test scripts/test/nremt-*.test.mjs`: 107 pass (the new `nremt-formulary-gen.test.mjs`: depth floors per kind,
  four distinct choices, key never only longest or shortest more than 40%, the key never in the stem, ids rebuild, no
  dash punctuation, the defensible-choice exclusions, side effect distractors, the cards' course values, every Explore
  finding's stamp agreeing with its cause line).
- NREMT content checks (`build-nremt-flashcards`, `-lessons`, `-notes-pages`, `-glossary`, `-notes-toc`, `-qmeta`,
  `-sim-text`, all `--check`): up to date. `check-site`: OK. `check-weight --check`: within budget (`nremt/formulary-v2`
  24.5 of 25.5 KB; page 12.6 of 13.2 KB). `check-legibility` on both pages: no findings (one line through the narrow
  caption found and fixed).
- Sweep `scripts/tools-v2/nremt-formulary-sweep.mjs` (92 states a width: every drug's opening, every finding, each drug
  given; first visit cue; screen fit; Test yourself answer with visible feedback; agree probe: stamp, every monitor
  number, the caption's dose, the cause line's verdict, the chips): 390 and 1440, light and dark, 1,488 checks each,
  0 failures. Frames (`nremt-formulary-frames.mjs`): about 940 frames a width at 390 and 1440, the cause line's verdict
  never before the stamp and the numbers, 0 failures.
- `check-tool-use.mjs` with a local copy of its list: formulary and reference cards report frame v2 (tool-open,
  tool-touch, tool-mode, tool-use; nothing under automation). The shared check, which I may not edit, still expects the
  formulary's old frame and now fails on that one line: the integrator flips its sample to `v2` (or picks another
  old-frame NREMT tool).
- Preview: `/mnt/user-data/outputs/nremt-formulary-v2/index.html`; shots in `/mnt/user-data/outputs/nremt-formulary-v2/shots/`.

## What I am not happy with
- The patient lies flat seen from above (the course's figure); a seated patient would read more naturally for chest
  pain. The devices are simple drawings at the size of a hand.
- On a 1440 screen the tray between the monitor and the device has empty floor.
- No real phone, no screen reader pass, only Chromium.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/nremt3-review-2026-12-23.md` (BLOCK, five must fix). All must and should fix done.
- **Must fix 4, epinephrine.** "Lips and tongue swelling" with a normal pressure is gone from the give cases (lips with
  hives are one system under the NIAID criteria); the airway findings are now "throat feels tight, hoarse voice",
  "wheezing, short of breath", "tongue swelling, voice muffled, drooling" and "stridor, throat closing". The lips stay
  only in the hypotensive Which drug case. The test asserts no give or hold chart carries the lips line.
- **Must fix 5, naloxone and a bloody nose.** The key reads "Ventilate, then give it IM by auto-injector, if your protocol
  carries one", and the intranasal dose is never offered beside it (a new hold distractor "Hold: no proof an opioid was
  taken" keeps four choices). Explore: the mask is lifted, the blood is drawn from both nostrils down the lip, the tag
  "Nose lining damaged" points at the nose, the cause line reads "Bloody nose -> spray may not absorb -> Ventilate; IM if
  carried", the caption "IM auto-injector, if carried". Logged in `docs/nremt-needs-author.md`.
- **Should fix 1, the lone Give.** Oral glucose gained a hold case (glucose 104 to 132, checked twice, confused after a
  fall: "Hold: the blood sugar is not low"); a give key always has a give-worded wrong choice beside it (a wrong dose or
  route per drug: "Give 81 mg, swallowed whole", "Assist with 0.4 mg, swallowed whole", "Give the whole tube at once,
  lying flat", "Assist with her inhaler, ten puffs at once", "Give it, and press it on if refused", "Give oxygen by
  cannula at 15 L/min"). Picking the lone verdict now scores 20% (was 38%; chance 25%); naloxone 30%, glucose 22%. The
  test asserts 35% or less.
- **Should fix 2, dose and route.** Distractors are the same drug only: three wrong doses or routes per drug, the other
  oxygen devices for oxygen. Key only longest 22%, only shortest 0%.
- **Should fix 5, 6, 7, 8.** Oxygen "94 to 98%" everywhere (dose, the give choice, why, the Explore cause line); child
  weight 15 to 24 kg; the COPD case SpO2 84 to 87; the charcoal give story is never sleeping pills.
- **Should fix 9, pictures.** The patient is clipped to the stretcher and a sheet covers the legs above the kit, at
  every width; the nosebleed is drawn and the tag points at it.
- **Should fix 10, 11.** The who chip changes with the finding ("Woman, 70 · headache, nausea" for furnace fumes, "sore
  wrist" for the calm patient); the meta and og descriptions say eight.
- `scripts/check-tool-use.mjs`: its NREMT sample now expects frame v2 (the one line the coordinator allowed).
- Depth after the fixes (20,000 seeds): give or hold 17,870 problems and 31 answers; dose 11,627 and 9; which drug
  16,990 and 7; what it does 2,749 and 19.
