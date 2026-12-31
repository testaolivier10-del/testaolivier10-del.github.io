# Tools v2: Developmental Psychology Sudden Confusion Lab (brief and build notes)

Status file for `developmentalpsychology/tools/sudden-confusion-lab.html` (Chapter 18, topic dementia, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 3. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**How fast it began, and whether it swings within a day, tell delirium from dementia.** Sudden confusion needs medical care now.

## Why people struggle (check 1): strong, in nurses
- Fick 2007 (PMC2247368): of 29 nurses 83% knew dementia in a written case, 41% quiet delirium, 21% quiet delirium on top of dementia. Hoch 2022 (PMC9675220): 44% of 115 nurses.
  Both read by the planner, not again by the builder. Against it: 206 nursing students knew the signs in a true or false quiz (PMC7183703).
- So facts are not the gap; seeing a person change over time is. No study tested students of this course.

## Research (rule 10), 2026-12-30
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| BCcampus Nursing Virtual Case Studies, case 2: started, the shift report and the first decision read | A real shift; the night nurse tells what the day cannot see | One morning only, told in text; up to 2.5 hours of reading first; the first question is about priorities, not the course |
| Iowa Geriatric Education Center, Delirium and Dementia workbook: page opened, the sorting activity not run | Practices how to report, not only how to name it | Symptoms as loose cards, no person and no time |
| Delirium Game (Focus Games) and ReasonDx | The game's patient is recovering from hip surgery | A login stands before the first, and the second is closed to the public. Neither was used |

d. Ours lets the student visit one man at any hour of three days and any month of two years, and hear the same two questions answered each time.

## The design
- **Picture.** His living room, or a hospital room, with his daughter and a window. Outside, the seasons pass during the months, and the sun, dusk and stars during the last days.
- **Main control.** The road: 21 steps by month, 12 by week, 36 of two hours. The last three days take half of it.
- **What moves.** He sits up, tires, nods, dozes or is restless; he breathes, the drip drips, clouds pass. Two answers in speech bubbles: the months backward (attention) and Sunday (memory).
  Three rows (follows a question, remembers Sunday, mood) are drawn as far as the student has been.
- **Presets.** Slow decline; Quiet, after surgery; Restless at night; Both at once; Low mood after a loss. A preset jumps to now and draws its rows. Play runs through all visits.
- **Reduced motion.** A short fade, a still picture, and Play becomes "Next visit".
- **Safety.** A line in both modes: medical care right away, and the tool cannot check anyone. A red label on the picture while he is delirious (in Test yourself only after the answer). No input box. Tested.
- **Dignity.** He is dressed, addressed and never laughed at; answers are short and plain. The validator rejects belittling words and any mention of self-harm.

## Test yourself (seeded, no limit)
Which course is it?, Find the moment (both on the road), Which sign decides?, New or usual?, Spot the quiet one (four beds), What to report, What to do.
Different problems in 1,500 draws: at least 350 courses, 400 moments, 500 to 1,200 in the written kinds. In the written cases the picture shows the same story.

## Model and accuracy
- The curves are **drawn by hand**, not measured; "?" says so, and no number is shown or asked. Delirium: attention falls within 8 hours, then swings with the hour, lowest at 2 am, highest at 2 pm.
- Read: Merck Manual Professional, Delirium (attention mainly; fluctuates over minutes to hours; may lessen by day and worsen at night; very old people tend to be quiet; new worsening is delirium until proved otherwise);
  StatPearls NBK470399 (hours to days; up to 60% not recognized); NHS, Sudden confusion (emergency care; stay, reassure, short sentences, list of medicines, few questions, do not hold the person);
  Toronto 3D comparison sheet (onset, course, mood; depression often worse in the morning).
- Read as a search excerpt only: PMC8327864, depression and thinking in later life ("I don't know" answers, faster onset). The course notes say the same.
- Exceptions behind "?": Lewy bodies, a stroke, evening restlessness, delirium that lasts.

## Checks run (2026-12-30)
- 11 node tests; the validator reads each course again from its rows and each written case from its words, 300 of each kind; `check-developmentalpsychology-content.mjs` passes.
- Chrome at 1440, 390 (also reduced motion), 844 by 390, 1024, 320, 768 and 1920: drag to both ends, keys, Play, all presets, every kind of problem wrong then right. No page errors, no sideways scroll.
  Seen at 390, 768 and 1440 in both themes.

## Independent review (2026-12-30): PASS, after three small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024 and 844 by 390, motion off), beside the flagship: real drags, every preset and tab, keys, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone: 4,000 seeds of Which course is it? and Find the moment read back from the rows, 0 disagreements; the picture's state matches the words in Which sign, New or usual?, What to report and What to do. The answers of the written kinds were read, not computed.
- Fixed: (1) after Which course is it? the picture stayed at "2 years ago, awake and calm" beside the answer "delirium"; it now goes to the visit that proves it; (2) notes "from the night shift" told of breakfast and lunch: now "from the ward"; (3) "Four courses" stood over a table of three.
- Sources opened (page summaries): Fick 2007 (29 nurses: 83, 41 and 21%), PMC8327864 ("I don't know" answers, short history), Merck (hours to days, minutes to hours, worse at night, quiet in the very old), NHS (stay, short sentences, medicines, few questions, do not stop them moving). All match.
- Not blocking: every patient is a man; on a phone the first cue's arrow points a little right of the knob.

## Open
- Every patient is a man: the rendered people include only one older person who can sit. An older woman needs a new render (`scripts/people/cast.py`).
- The daughter wears the same clothes for two years. The daughter's row of questions is a teaching device, not a bedside test.
- For the reviewer: read Fick 2007 and PMC8327864 in full. No nurse, real phone, screen reader or student has seen it.

## Files
`developmentalpsychology/assets/tools/sudden-confusion-lab.js`, `.css`, `math/sudden-confusion-lab.js` (`DvpMath.suddenConfusionLab`), `developmentalpsychology/data/tools/sudden-confusion-lab.json`,
`scripts/lib/developmentalpsychology-tool-checks/sudden-confusion-lab.mjs`, `scripts/test/developmentalpsychology-tool-sudden-confusion-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/sudden-confusion-lab.svg`.
