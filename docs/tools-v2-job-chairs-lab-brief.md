# Tools v2: Sociology Job Chairs Lab (brief and build notes)

Status file for `sociology/tools/job-chairs-lab.html` (Chapter 1, topic `sociological-imagination`, free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 1. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**What a person does can decide who is left without a job. The number of jobs, and whether they fit, decides how many are.**

## Why students struggle (check 1, moderate)
- Norris 2013 (Teaching Sociology 41(4), [read](https://www.asanet.org/sites/default/files/savvy/journals/TS/Oct13TSFeature.pdf)): 83 introductory students at two colleges. "Success is
  determined almost completely by effort", reverse coded: 3.08 before a class game, 3.73 after, F(1, 81) = 31.30, p < .001. It shows a belief that a simulation can move, not a
  wrong answer on a test. One group, before and after.
- Andrews, ASA TRAILS: an instructor's opinion that individualism makes stratification hard to teach (from the plan, not reopened).

## Research (rule 10)
| a. Opened in the cloud browser, 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| Musical Chairs of Poverty, Labor Market Simulator. Set to 2010, any job, education: 89 jobs, 100 seekers. **Next and Play stayed greyed out at 600 and 1400 px** (the planner met the same), so the run itself was never seen | Chairs for jobs, real counts per 100 seekers, who loses kept apart from how many | Three settings before anything moves; dots; the number of jobs cannot be changed; no case where training lowers the number |
| Interactive Introduction to Search and Matching Models (GitHub Pages): **the site is gone (404)** | | |

No other online tool for this idea was found. Two class exercises were read about, not used: The Unemployment Game (printed cards, EconEdLink) and Teaching Unemployment with the Jobs Train.

d. Ours lets the student move both levers, the people and the jobs, and shows when each one changes who is on the bench and when it changes the number.

## The design
- **Picture:** an arcade of 22 work places (bakery, bus, clinic, workshop, shop) in cutaway, a lift, a pavement with a bench. Closed jobs have their shutter down, like the shops of the lesson's hook.
  Twenty rendered people work, walk, ride the lift or sit on the bench. A sign counts the people left out.
- **Main control:** Jobs open, 8 to 22. **Quiet:** two steppers, people with a certificate and jobs that need one. A tap on a person gives or takes a certificate.
- **Presets:** Too few jobs. Jobs that need a certificate. Both at once. A big shop closes (20, then 14). More jobs than people.
- **One color per idea:** teal jobs, gold certificate (the same rosette on people and on awnings), rust left out.
- Under the picture, a plain sentence (`K.cause().say`, owner 2026-12-28; no arrow pills): why this many are left out, and after a step what it did ("Somebody else is on the bench now, but the number is still 6").
- Motion: shutters roll, people walk to their place, wheels and ovens run, clouds and trees move. Motion off: people fade in at the new place with a ring around those who moved.

## Test yourself (seeded, no limit)
How many are left? (left, empty jobs, left if all were trained, people to train, percent), Who or how many? (eight kinds of change; fewer, more, other people, same people),
Check a claim (six claims, some too individual, some too structural), Trouble or issue? (two boards; the count can rise while the rate does not; one kind lacks the earlier year),
Which plan reaches most? (a wrong plan plays on the picture), Make it happen. Over 1000 different problems of each kind in 1500 draws (tested). `?seed=21&type=which` opens one.

## Model and accuracy
- Certificate jobs take trained people only; the other jobs take them first, then go down the line. The preference is our choice, said behind "?".
- Tested for every town of the controls: counts equal jobs handed out one by one, and equal the largest possible matching. 14 open jobs leave 6 out whether 0, 4 or 8 are trained;
  12 open and 8 with a certificate leave 6, 4, 2, 0 out as 2, 4, 6, 8 are trained.
- Unemployed people per job opening, Bureau of Labor Statistics ([The Economics Daily, 2025](https://www.bls.gov/opub/ted/2025/0-9-unemployed-people-per-job-openings-for-fourth-consecutive-month.htm)): 6.5 in July 2009, 5.0 in April 2020,
  0.5 in December 2022, 0.9 in January 2025. Read through a page summary; the reviewer should open the table.
- Everything else is invented and says so. In Trouble or issue? the named person's look comes from the problem's seed, so no trouble belongs to a look.

## Checks run (2026-12-30)
- Node test and validator (300 problems of each kind solved again with separate code), `check-sociology-content.mjs`.
- Chrome: real drag, keys to both ends, a tap on a person, tour, "?", mode switch keeps Explore, 72 problems solved on the page, a wrong plan played; picture equal to the model after each.
  Shots looked at: 390, 768, 1440, light and dark; also 320, 844 by 390, 1024, 1920 and motion off. No page errors, no sideways scroll. 60 frames a second at 1024 in software, about 40 at 1920.

## Independent review (2026-12-30): PASS, after small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024, 844 by 390, motion off), beside the flagship: real drags to both ends, keys, every preset, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone as a matching problem with separate code: 4,000 seeds each of How many are left?, Who or how many?, Which plan reaches most? and Make it happen, 0 disagreements. For Check a claim only the number on the bench was
  recomputed, for Trouble or issue? only the rates; their wording was read.
- Fixed: (1) while people walked, sign and sentence already gave the final number beside a bench that did not (rule 14): the sign now counts who sits there, and the verdict waits until all have arrived; (2) in Trouble or issue? a tree
  (phone) or the person (tablet) covered the rate on the board, and the name tag covered the face; (3) the third preset was cut off, and is now "Both at once".
- Source opened (page summary): BLS, all four figures match (6.5, 5.0, 0.5, 0.9).
- Not blocking: evidence is moderate (Norris was not reopened); on a phone on its side the bench is below the fold.

## Open
- No real phone, screen reader or student. On a phone on its side the bench starts below the fold.
- People share six rendered bodies with dyed shirts. In a big swap they pass through each other for a moment.
- `poverty` and `labor-market` (later chapters) could link here; not done.

## Files
`sociology/assets/tools/job-chairs-lab.js`, `.css`, `math/job-chairs-lab.js` (`SgyMath.jobChairsLab`), `sociology/data/tools/job-chairs-lab.json`, `scripts/lib/sociology-tool-checks/job-chairs-lab.mjs`,
`scripts/test/sociology-tool-job-chairs-lab.test.mjs`, `assets/covers/tools/sociology/job-chairs-lab.svg`.
