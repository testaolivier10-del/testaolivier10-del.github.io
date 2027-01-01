# Tools v2: Introductory Psychology Two Draws Lab (brief and build notes)

Status file for `intropsychology/tools/two-draws-lab.html` (Chapter 2, topic experimental-design, also sampling-people; Premium). Standard:
`docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 2. Built 2026-12-30; reviewed 2026-12-30: PASS (see below).

## The one main idea
**Chance at the front door decides who the result is about. Chance at the inner door decides if you may say cause.**

## Why students struggle (check 1)
ICOTS10 study of 125 introductory statistics students (link in the plan, read by the planner): before teaching 40.0% thought that random assignment makes people
represent the population; afterwards 23.2% said a result cannot be generalized because assignment was not random. The builder did not open it again.

## Research (rule 10)
| a. Used in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| Rossman and Chance, Randomizing Subjects (run by the planner, opened again by the builder) | Hidden variables balance too, and you can check | Tables and small boxes, wider than its window; only assignment |
| Rossman and Chance, One Variable with Sampling (builder: one sample of 10 drawn, mean 7.900 against 8.001 for the 18,000) | The sample is marked inside the population's own graph | Starts with a box of 18,000 rows; only sampling; no biased way in to compare with |

No third one was looked for: the plan found none that has both draws. d. Ours puts both draws in one building, so each mends its own error and not the other.

## The design
- **Picture:** a town square with 120 people, a hall and two rooms. The color of the shirt shows how keen each one is. A hat with names or a welcome sign stands at each door.
- **Main control:** one switch per door, "as they like" or "the hat draws". The people walk at once. Changing only the inner door sends the same 60 back to the hall.
- **The ruler** splits the gap that is found: whole town, then "who came in" (green, the front door), then "who went where" (pink, the inner door). With a hat, the same arrow is called luck.
- Two signs (cause? whole town?) and one plain sentence (`K.cause().say`), only once everybody has arrived.
- Quiet: 60 or 10 people, Run it again, Run it 100 times (a heap of found gaps that stays off when a door is wrong).

## Test yourself (seeded, no limit)
Look at the shirts (endless pictures), Which draws were random, What may we conclude (20 studies in four versions each: 80 texts), Find the flaw (people, groups or tiny
groups, with numbers), Fix the study (sets the doors on the picture; changing too much is named), Split the gap (typed number, slips named). After an answer the
study runs on the picture with the doors it had. `?seed=4242&type=flaw` opens one.

## Model
`IpsMath.twoDrawsLab`. Keenness m: 120 middle values of a normal curve. Without the course 50 + 4m + luck (SD 2); with it 4 + 3m more, so exactly 4 over the town. "As they
like" ranks people by 2.2m + a logistic draw. found = town + (these − town) + (found − these), exact for every study. Over 400 runs of 60 people: both hats 3.9 ± 1.6, front only 10.9,
inner only 5.9, neither 10.8. All invented, and "?" says so; also said there: one trait only, nobody refuses, nobody drops out.

## Changed from the plan
Shirts instead of scarves (a scarf was too small to read on 40 px people). Two switches instead of one hat to carry: four settings, one tap each. 120 people instead of 200 (phone). No row of
presets: the four settings and "10 people" are the plan's five presets. No course example on the picture for "an online poll": the 20 studies do that.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-two-draws-lab.test.mjs` (9 tests) and the validator (200 problems of each kind: every study counted again person by person, every answer found
  from the shirts or from the words alone).
- `scripts/tools-v2/two-draws-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844 and 667), dark, reduced motion: both doors in every order, quick taps, keys, ten people, 100
  runs, each kind of problem. No page errors, no sideways scroll, no verdict while people walk; the gap of the people drawn in the rooms is the gap that is written.
- Looked at: 390, 768, 1440, light and dark (also 320 and 1024).

## Independent review (2026-12-30): PASS, after two small fixes by the reviewer
- Opened at 390, 768 and 1440, light and dark between them, beside the flagship: real drags or taps, the tour, "?", every kind of problem blank, wrong and right. No page errors. All four settings of the doors, 10 people, 100 runs, a door set right in Fix the study.
- Model redone with a separate simulation (4,000 studies a setting: 4.0, 10.9, 5.9 and 10.8 for 60 people, as the tool) and every problem worked out again person by person or from the words: 4,000 of each of the six kinds, 0 wrong keys.
- Fixed: "One visitor an hour" is not a random sample of visitors (quiet hours count too much); it now draws from the whole year. After 100 runs the sentence called an average of +3.7 "what the course does" beside a town value of +4.0; it now says close to +4.0.
- Source checked in the excerpts of the ICOTS10 paper and its poster: 125 students, 40.0% before (14.4% after) on what assignment is for, and 9.6% before and 23.2% after on "cannot generalize". Both figures match; the paper itself was not read in full.
- Not blocking: Which draws were random and What may we conclude have 80 texts each; on a small phone the ruler needs a short scroll.

## Open
- No real phone, screen reader or student. On a phone the picture is about 660 px tall, so the ruler and signs need a short scroll on small ones.
- With both hats one run is still off by 1.6 on average. That is honest, and the arrow says "luck", but it may puzzle at first.
- Fix the study has few different claims (three per study).

## Files
`intropsychology/assets/tools/two-draws-lab.js`, `.css`, `math/two-draws-lab.js`, `intropsychology/data/tools/two-draws-lab.json`, `scripts/lib/intropsychology-tool-checks/two-draws-lab.mjs`,
`scripts/test/intropsychology-tool-two-draws-lab.test.mjs`, `scripts/tools-v2/two-draws-lab-sweep.mjs`, `assets/covers/tools/intropsychology/two-draws-lab.svg`.
