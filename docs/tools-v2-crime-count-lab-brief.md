# Tools v2: Sociology Crime Count Lab (brief and build notes)

Status file for `sociology/tools/crime-count-lab.html` (Chapter 8, topic `crime-statistics`, Premium). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-4-tools/sociology.md`, pick 3. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**The police count is thefts × the share who call × the share written down. It can rise while crime stays the same or falls.**

## Why students struggle (check 1: strong that crime is misjudged, thin on this exact point)
- Vandiver and Giacopassi ([abstract](https://www.ojp.gov/ncjrs/virtual-library/abstracts/one-million-and-counting-students-estimates-annual-number-homicides); the paper was not read): of 323 introductory students almost half put yearly
  US murders at 250,000 or more. That shows misjudged crime, not a mix-up of reported and real crime. No study of that mix-up was found, by the planner or in one more search here.
- A class exercise exists on the recording step (Journal of Criminal Justice Education 1998, doi 10.1080/10511259800084231, abstract only): criminology students classify and count cases, then compare with the official totals.

## Research (rule 10)
| a. Opened in the cloud browser, 2026-12-30 | b. Smart | c. Confusing or missing |
|---|---|---|
| FBI Crime Data Explorer, crime trend. Looked at the opening chart (assault, five years); no filter changed | Draws the share of people covered beside the count: both plunge in the last months of 2026 | Never says in words that the fall is missing reports; opens on assault; long tables |
| NCVS Dashboard (BJS). Used: property crime, then only thefts reported to the police | Victims' answers since 1993, with a switch for reported or not | Two settings to combine by hand; charts only; no police count beside it |

No tool was found that lets a student change the reporting rate. d. Ours puts both counts of the same thefts side by side, and the student moves the one thing the headline leaves out.

## The design
- **Picture:** a street of houses with twenty residents, a card for each theft (bikes, parcels or cars; no thief, no bad neighborhood). Those who call hold a phone, and the cards of their column turn
  blue. Slips fly to the police desk; a survey worker goes from door to door. Two desks with stacks for last year and this year on one scale. A newspaper reads only the log.
- **Main control:** Victims who call, 10 to 80%. **Quiet:** Thefts this year (60 to 200), Written down (50 to 100%).
- **Presets:** Two years alike. New phone line. More thefts. Less theft, higher count. Officers write down less. Cars against small thefts.
- **One color per idea:** green all thefts and the survey, blue reports and the log, rust what is not written down.
- Under the picture a plain sentence (`K.cause().say`): first what the student did, then, once the stacks stand still, what it caused. The desk percents and the headline wait for the same moment, so nothing disagrees midway.
- Test yourself hides what would give the answer (the log, the street, the headline) and plays it in afterwards.

## Test yourself (seeded, no limit)
Find the police count (count, percent change, thefts missing), Find the real number (from a log and a survey, or the reporting rate), What really changed? (thefts, calls, recording, two at once),
Which source shows it? (police, victim survey, self-report), Fix the headline, Make it happen (five kinds of goal). Over 1000 different problems in 1500 draws for five kinds. **Which source** is thinner: eleven cases
in about 220 wordings. `?seed=33&type=what` opens one.

## Model and accuracy
- Whole slips. Every setting (720) was recounted theft by theft in the test. 120 × 25% = 30; phone line 120 × 40% = 48; less theft 100 × 45% = 45; more thefts 160 × 25% = 40; officers 120 × 25% × 60% = 18; cars 120 × 75% = 90.
  The plan's 37.5% for the phone line became 40%, because the knob moves in steps of 5.
- US 2024: 25.4% of other thefts and 75.0% of car thefts reported ([Criminal Victimization, 2024](https://bjs.ojp.gov/document/cv24.pdf), Table 4).
- England and Wales: 19% of reported crimes not recorded, burglary 11%, audit of November 2012 to October 2013 ([HMIC](https://hmicfrs.justiceinspectorates.gov.uk/news/news-feed/victims-let-down-by-poor-crime-recording/)); then police count +2% and survey −7% for 2014
  ([ONS](https://www.ons.gov.uk/peoplepopulationandcommunity/crimeandjustice/bulletins/crimeinenglandandwales/2015-04-23)).
- What the survey leaves out: [The Nation's Two Crime Measures, 2011–2020](https://bjs.ojp.gov/content/pub/pdf/ntcm1120.pdf) (homicide, crimes against shops, children 11 or younger, people without a home or in institutions).
- All were read through page summaries; the reviewer should open the tables. The survey here asks every home; "?" says that a real one asks a sample.

## Checks run (2026-12-30)
- Node test and validator (300 problems of each kind solved again with separate code), `check-sociology-content.mjs`. The sentence and the headline checked against the counts for all 720 settings.
- Chrome: real drag, keys to both ends, steppers to their ends, tour, mode switch, 72 problems solved on the page after a wrong choice where there are choices. Shots looked at: 390, 768, 1440, light and dark; also 320, 844 by 390, 1024, 1920 and
  motion off. No page errors, no sideways scroll. In software 45 to 60 frames a second up to 1024, 23 at 1920.

## Independent review (2026-12-30): PASS, after one small fix made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024, 844 by 390, motion off), beside the flagship: real drags to both ends, keys, every preset, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Model redone from the words of the question: 4,000 seeds each of Find the police count, Find the real number and What really changed?, 0 disagreements. Fix the headline: the kind of change was recomputed. Make it happen: checked with
  the tool's own checker that the model answer passes and the start does not. Which source shows it?: the eleven cases were read, not computed.
- Fixed: some problems spoke of garden tools, or only of bikes, while the cards show bikes and parcels (rule 15). All now say bikes and parcels.
- Sources opened (page summaries): BJS 2024 Table 4 (25.4% and 75.0%), HMIC (19%, burglary 11%, November 2012 to October 2013), ONS (+2%, −7%, and the reason given is better recording), The Nation's Two Crime Measures (what the
  survey leaves out). All match.
- Not blocking: Which source is thinner than the rest; the student evidence is thin on this exact point; on a phone on its side the desks are half hidden.

## Open
- No real phone, screen reader or student. On a phone on its side the desks are only half visible at first.
- In Explore the space under the cards stays empty until thefts rise above 120; it is the room for 200.
- The twenty residents stand for 1 in 20 victims each; only "?" says so.

## Files
`sociology/assets/tools/crime-count-lab.js`, `.css`, `math/crime-count-lab.js` (`SgyMath.crimeCountLab`), `sociology/data/tools/crime-count-lab.json`, `scripts/lib/sociology-tool-checks/crime-count-lab.mjs`,
`scripts/test/sociology-tool-crime-count-lab.test.mjs`, `assets/covers/tools/sociology/crime-count-lab.svg`.
