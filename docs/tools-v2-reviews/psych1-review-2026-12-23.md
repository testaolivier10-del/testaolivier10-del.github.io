# Independent review: AP® Psychology lean group 1 (Memory lab, Conditioning lab, Development)

Date: 2026-12-23. Branch `claude/tools-v2-psych1`, head 03033655b. Reviewer: independent (did not build).
Inputs: the three briefs (`docs/tools-v2-appsych-{memory-lab,conditioning-lab,development}-brief.md`),
`docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/appsych-authoring-guide.md`, `psych-lean1-v2` in
`docs/appsych-needs-author.md`. Local only. Lean review: content accuracy, Explore numbers against the picture, new
user test, depth, 390 and 1440 in light and dark. The builder's ten width sweep was not repeated.

## Verdict: BLOCK

Five must fixes. Four are content: a forgetting plan distractor that the tool's own model makes the best answer, a
classical record that shows drops to a neutral tone, a first tone-alone trial labeled "Extinction", and a Piaget option
set with a second defensible answer. The fifth is depth: Erikson and Studying age are menus of a few fixed stories. The
rest holds up. 18,764 numeric keys recompute independently with 0 wrong (serial means and falls, spacing means,
forgetting drops, classical readings, block means and phases, methods means; 1,500 seeds a context). Explore's numbers,
ink, pills and cause lines agree with the drawing in every state I checked, apart from M2 and M3. Every tab, "?" (Esc
closes it), Test yourself (all kinds in the dropdown) and the way back work at 390 and 1440 in both themes, with no
console errors. The typed recall works from the keyboard: focus lands in the notepad after the list, the input has a
visible label ("Type each word you remember, then Enter"), Enter takes each word, Tab reaches Done, and each lit word is
announced in a polite live region ("island, position 1"). Forgiving scoring works (capitals, a plural, one typo).

## Must fix

| # | Tool, where | Exact case | Shown | Right | Touches |
|---|---|---|---|---|---|
| M1 | Memory lab, Test yourself, The forgetting curve, step `fix` | Any problem that deals the distractor "Listening to a recording of the notes once, on day 29." (`NOFIX`, math/memory-lab.js 311) | Keyed wrong with "One review the day before the test helps for a day, but most of the material was already gone by then." The question is "Which plan would most likely keep more of the material by day 30?" The tool's own model, which Explore draws: review on day 29 gives 86% on day 30; the keyed plans give 43% (days 1, 3, 7), 55% (1, 4, 10), 62% (2, 5, 12), 81% (1, 6, 20). A student who dragged a review to day 29 in Explore picks it and is told it is wrong | Drop this distractor, or ask about the long run ("a month after the last review", "for the final exam in June") so the day-before review is plainly worse. Keep the why true to the model | content |
| M2 | Conditioning lab, the classical model (`classical()`, math/conditioning-lab.js 60), Explore Classical and the drill `phases` | Explore: first tap on the dish. Drill: every record (seed 1: trial 1 = 4 drops) | Explore, during trial 1 before the food arrives: "Tone: neutral" with the tube counting "CR: 1 drop", "CR: 2 drops", then "CR: 4 drops"; the label turns to "Tone: CS" only after. After 7 tone-alone trials: "Tone: neutral" with "CR: 1 drop". After the rest, before any tone: "Tone: CS" with "0 drops". Drill text: "the drops of saliva the dog produced when the light came on on each trial" with 3 or 4 drops on trial 1, before any pairing. Cause: each trial records V after that trial's update | Drops at the tone on trial n come from the association before trial n: 0 on trial 1, the end of acquisition level on the first tone-alone trial, the recovered value on the first trial after the rest. The tube, the record point and the CS label use that same value (the UCR drool comes after the food). Rerun `recordOk` and the depth floors | numbers, content |
| M3 | Conditioning lab, Explore Classical | Open the tab, tap the speaker first (no pairing yet) | Cause line: "Extinction: Trial 1: tone alone → down to 0 drops"; the record legend "Squares: food given" appears with no food given | A tone alone before any pairing is not extinction: e.g. "Tone alone: a neutral tone brings no drops yet". "Extinction" only once a CR has been learned. Legend only once a food square is drawn. (Also "down to 1 drops": should fix 2) | content |
| M4 | Development, Test yourself, Piaget's stages, step `concept` | Sally-Anne story (age 3 to 3.6, "points to the box, where the marble really is"), keyed Theory of mind; truck and video call stories, keyed Egocentrism (`CONFUSE`, math/development.js 120 to 127) | Sally-Anne: "Egocentrism" offered with "Egocentrism (Piaget's sense) is trouble taking another person's point of view... That is not what Leo shows here." A 3-year-old who answers from what he himself knows is failing to take the doll's point of view: a second defensible answer. Truck for Mom: "Theory of mind ... That is not what Nia shows here", though not grasping Mom's different wants is a theory of mind gap | Do not offer the twin concept on these stories: drop Egocentrism from the Sally-Anne failure set and Theory of mind from the two egocentrism sets (use object permanence, conservation, pretend play, scaffolding). The cookie story (passes false belief at 4.5 to 6) can keep Egocentrism | content |
| M5 | Development, depth of Erikson's stages and Studying age | `ERIKSON_T` (8 stories), `METHOD_T` (4 stories) | Erikson: one story per stage, always the same ("Who am I really?" is always identity; "Me do it!" always autonomy); the brief's 714 "problems" are names and ages. Studying age: 4 study descriptions (2 per design) for the design and weakness steps; only the mean step varies. A student who keeps going sees the same few stories, which the depth rule forbids for category kinds | At least 4 to 6 varied scenes per Erikson stage (settings, behaviors, both resolutions, e.g. mistrust as well as trust) and 8 to 12 study descriptions per design (different measures, ages, intervals, a cohort-sequential distractor if wanted). Raise the test's floors to count stories, not names | content |

Recheck after the fix pass: M1 to M5 all touch content or numbers, so the recheck covers all five (only these).

## Should fix

1. Conditioning lab labels drill, follow-up `rec` (math/conditioning-lab.js 233): "After weeks of the pine smell of
   the air freshener with no the car's winding motion" and "with no being yelled at by the boss". Use "without". It
   appears in about one labels problem in eight.
2. Conditioning lab cause line: "Extinction: Trial 13: tone alone → down to 1 drops". Singular for 1.
3. Memory lab forgetting `shape` why: "One day cost 29 points, 16 days later on only 8" when the second drop is days 14
   to 30 reads as if it starts 16 days later. Say "the 16 days from day 14 to day 30 cost only 8".
4. Memory lab model: "Cram: 3 reviews on day 1" gives exactly 20% on day 30, the same as no review, and "?" states it
   ("20% with three crammed on day 1"); one review on day 2 gives 20.1%, while the drill why says "One review helps a
   little". Massed review does help somewhat, just much less than spaced. Consider a small lasting gain per review (or
   word "?" and the cause line as "barely more than no review").
5. Memory lab Word list, after recall, timer tapped: the student's filled dots move onto the "Counting" curve while the
   "(you)" tag stays on the faint "At once" curve (390 dark screenshot). Keep the dots on the student's own condition or
   put them on the card row.
6. Development Piaget ranges: Explore's pill says "Concrete operational (7 to 11)" and "Formal operational (12 and up)";
   the drill's whys say "about 7 to 12 years" and "about 12 to adulthood years" (grammar). Align with the pill and fix
   "adulthood years".
7. Development attachment, avoidant play phrase: "Noah busies itself with a puzzle". Use the child's pronoun.
8. Development claim and parenting whys start "Not this one. No." (doubled). Drop one.
9. Conditioning lab schedule step `sched`: the same-dimension distractor's why does not say what is wrong (FR key, VR
   option: "Ratio schedules depend on how many responses; here the reward depends on responses, and the requirement is
   fixed"). Name the fixed or variable error directly.
10. Conditioning lab operant `name` whys: with negative reinforcement keyed, the Positive punishment option gets "Negative
    does not mean bad..." Tailor it (added, and the behavior goes up). Story "A parent hands over candy to a crying
    child, and the crying stops. ... the behavior becomes more frequent": say "the parent gives in more often" so the
    behavior is not read as the child's crying.
11. Development Studying age data: "30 people in each of five age groups" with 5 to 7 scores listed; reaction times are
    drawn from one range for every group (oldest group 264 ms against the 40-year-olds' 302 ms; 6-year-olds about
    290 ms). Say "a sample of scores" and draw times that rise with age in adults and fall through childhood.
12. Depth, smaller: The aging mind has 6 stories for 4 concepts, Adolescence 10 for 8, Piaget 15. Add scenes.
13. `docs/appsych-needs-author.md`, psych-lean1-v2: "days 1, 3 and 7 about 70% on day 30". The model and "?" give 43%.
    Correct the doc.

## Contested points (psych-lean1-v2), judged

- Forgetting card ink with a 20% floor: fine, "?" says the numbers are illustrative.
- "Explaining it from memory to a friend" and "Writing out what you remember, then checking" as spaced retrieval
  practice: fair, both are retrieval.
- Primacy 1 to 3 and recency the last three in lists of 12 and 15: fine (the delayed curve and the means agree).
- CS label at 0.25: acceptable as a teaching threshold once it uses the pre-trial value (M2).
- UCRs (fish darting up to eat, dog's excitement, alertness from caffeine, gripping the armrest) and the generalization
  stimuli: all fine.
- FI homework and refresh stories as scallop approximations; extinction compared only partial against continuous and
  variable against fixed: fine.
- Leash keyed negative punishment, stairs negative reinforcement: fine.
- Object permanence from 9 months with the caveat: fine. Pill 7 to 11 against the model's 12: see should fix 6.
- Parenting dot at exactly 5 counts as high: acceptable (5 and 5 shows authoritative, 4.9 and 5 authoritarian).
- Disorganized reunion ("Comes near, head turned, freezes"): drawn small and calm, does not read as harm.

## Depth (my count)

Numeric kinds have depth: serial (lists of 10, 12, 15; four fillers), spacing, forgetting and the classical records
give hundreds of different data sets and answers. Category kinds: Proactive or retroactive (19 scenes), UCS to CR (24
scenes with follow-ups), schedules (24 templates), consequences (36 stories), attachment (3 phrasings per part, per
pattern), parenting (15 homes) vary enough. Erikson (8) and Studying age (4) do not (M5); aging mind, adolescence and
Piaget are thin (should fix 12). Key position is shuffled; the longest option is the key within the test's 40% bound;
two-option steps (which memory, added or removed, reinforced or punished) give nothing away by count.

## New user test (390 and 1440, light and dark)

- Memory lab: "Tap Start" cue on Start; the list plays, the notepad opens with focus, words light their cards, Done
  turns the cards and draws the class curves with "You: n of 10". The timer before Start means "count first", after
  recall it swaps the bold class curve (labeled on the timer: "Tap the timer: the class after counting"). Forgetting:
  the deck tap adds 1, 3, 7 (1, 4, 10 on a phone); pill, ink and cause line match the curve. Interference: each locker
  plays its recall and names the arrow correctly.
- Conditioning lab: dish, speaker and window are labeled ("Tone + food", "Tone alone", "Rest a day"); see M2 and M3.
- Development: the age knob works by drag, Home, End and arrows (aria-valuetext "Age 3 months"); task answers match the
  age (6 months stops looking, 12 months lifts the cloth, 5 says the tall glass has more, 7 and 11 conserve, 12
  reasons "if... then"); bars past 20; Erikson scene and question follow the knob; the door plays leave and reunion,
  then "Start again"; the parenting dot changes words, pose and quadrant, and the cause line matches.

## Checks run

- `node --test scripts/test/appsych-tool-depth.test.mjs scripts/test/appsych-tool-{memory-lab,conditioning-lab,development}.test.mjs`:
  25 pass, 0 fail.
- Independent recompute of numeric keys (script outside the repo): 18,764 keys, 0 wrong.
- Sampled at least 16 generated problems for each of the 15 kinds and read keys, options and whys.
- Browser: real taps, typing and keyboard at 390 and 1440, light and dark; Premium unlocked in the test browser only.
