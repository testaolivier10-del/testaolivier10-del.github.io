# Tools v2: Developmental Psychology First Weeks Lab (brief and build notes)

Status file for `developmentalpsychology/tools/first-weeks-lab.html` (Chapter 4, topic teratogens, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 5. Built 2026-12-30; reviewed 2026-12-30: PASS.

## The one main idea
**Each part of the body is built on its own days, many of them before a pregnancy is noticed.** So timing says what could be disturbed, and never what was.

## Why people struggle (check 1): strong for timing, in women aged 18 to 24
- CDC 2008 (MMWR 57(1), opened): 2,003 US women, 2007, by telephone (32% answered). Of those aged 18 to 24, 61% had heard of folic acid and 6% knew that it is taken before a pregnancy.
- PubMed 11267734 (risk of drugs rated above what is known) could not be opened, twice. It is not used. No study tested students of this course.

## Research (rule 10), 2026-12-30
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| MotherToBaby, Critical Periods of Pregnancy (opened; the neural tube bar tapped, no dates typed) | A color for shape and another for working; "all or none"; says that dates are estimates | Asks for a real person's dates; 15 bars over 40 weeks; tapping gives a paragraph; no embryo at work |
| mysimulator.uk teratogen explorer (worked by the planner; its page was gone and its search did not load for the builder) | Drag a week and windows light up | A "cumulative risk" number that means nothing, no embryo, no clock named |
| UNSW Embryology, stages (tables read; the site was shut down for service in the browser) | Real stages by day | Tables and photographs for medical students |

d. Ours shows the embryo building itself while an ordinary calendar shows nothing, on both clocks at once.

## The design
- **Picture.** Left, a kitchen: a real month's calendar, a person, a test, a tree in the window that comes into leaf. Right, the embryo of that day beside a ruler. Below, one road of 12 weeks with a bar per part and both clocks.
- **Main control.** The day, 0 to 84. Quiet: Mark an exposure. Presets: Before anyone knows; The neural tube closes; Hands take shape; A late exposure; Folic acid at the test.
- **The embryo is our own 3D model** (`scripts/scene-art/embryo.py`, spheres and tubes placed by hand for seven days after the Carnegie stages; 24 rendered frames, 140 KB). Its back, day 17 to 30, is lit live from a height map,
  so the zipper closes smoothly. Cells, ball and layers are painted. Rerunning the script also writes the frame places to `/tmp/first-weeks-embryo.json`, which is pasted into the page as `STRIP`.
- **Motion.** Cells divide, the ball sinks in, the tube zips shut from the middle, the heart beats, limbs grow, calendar pages turn, the person takes the test and calls. Reduced motion: a fade, a still heart, Play steps a week.
- **Safety.** A line under the picture in both modes sends people to a doctor or midwife; "?" names MotherToBaby. No date is asked for. No risk number, tested in every text. Every "could it" answer ends with the kind sentence.

## Test yourself (seeded, no limit)
Change the clock (typed, five forms), What is being built?, Does the timing fit?, Folic acid and the tube (typed and choices), Shape or growth, What comes first? The road is the instrument: it starts at day 0 and the student drags.
Different problems in 1,500 draws: clock 832, forming 232, could about 1,390, folic 613, kind 344, order 358. In the clock kind the doctor's row is hidden until the answer.

## Model and accuracy
- Days and lengths: Carnegie stage table and timeline (UNSW), length after day 56 from its fetal table. Windows: the course chart and Moore's chart in LifeMap's table, which differ by days. Problems use only days on which
  they agree (`core`, `past`), never a day near an edge.
- "n weeks" is n full weeks on either clock, so the tube closes at 4 weeks, or 6 weeks pregnant, as in the notes.
- The brain is never an answer to "already formed". Eyes and ears are never called finished for an exposure problem before their bar has ended.
- Said on "?": an invented 28 day cycle, sizes on screen, a slow heart, exceptions to all or none.

## Checks run (2026-12-30)
- 10 node tests; the validator solves 300 problems of each kind again from their words; `check-developmentalpsychology-content.mjs` passes.
- Chrome at 1440, 390 (also reduced motion), 844 by 390, 1024 and 320 by 640: drag to both ends, keys, presets, mark, Play, every kind wrong then right. No page errors,
  no sideways scroll at any of them. Seen by eye at 1440 light and dark, 390 light, 768 dark, 844 by 390, 1024, and the quiz at 1440 and 390; the last label changes
  were not shot again.

## Independent review, 2026-12-30: PASS
- Driven at 1440, 768 and 390, light and dark (one screen at 320): a slow drag to both ends (it never stopped when the sentence grew a line), keys, presets, Play, every problem kind wrong then right. Next to the flagship the picture holds.
- Embryo, days 22 to 36, against UNSW's Carnegie table and its pages for stages 12 to 14: length, somites, both ends of the tube, eye, ear and hand plate fit. **Fixed in the model and rendered again:** arm and leg buds showed on day 24, before
  their stage (arms now from about day 26, legs from about day 28), and the gill arches were too faint. The yolk sac is still only a stump. This was a check against tables, not by an embryologist.
- Fixed: at 768 the two views of days 22 to 30 were too wide (the embryo was cut off and labels lay on it); on a phone the lowest of five labels lay under the ruler; Check sat in a scroll box under 1000 px.
- 4,000 problems each of clock, forming, could and folic solved again from the words: 0 disagreements. Order was left to the validator; shape or growth was read. No blame found in the texts: every "could it" answer still ends with the kind sentence.
- Opened: MMWR 57(1) (2,003 women, 32%, 61%, 6%), CDC on folic acid (400 micrograms, a month before), MotherToBaby (the number; that it is free was not on the page seen). UNSW gives day 23 for the first heartbeat in its timeline, the tool about day 22.

## Open
- For the reviewer: someone who knows embryology should look at the model of day 22 to 36 (the yolk sac is only a stump of the stalk).
- The calendar's person is one person with one kind of day. On a phone on its side the road starts at the fold. No real phone, screen reader or student.

## Files
`developmentalpsychology/assets/tools/first-weeks-lab.js`, `.css`, `first-weeks-embryo.webp`, `math/first-weeks-lab.js` (`DvpMath.firstWeeksLab`), `developmentalpsychology/data/tools/first-weeks-lab.json`,
`scripts/scene-art/embryo.py`, `scripts/lib/developmentalpsychology-tool-checks/first-weeks-lab.mjs`, `scripts/test/developmentalpsychology-tool-first-weeks-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/first-weeks-lab.svg`.
