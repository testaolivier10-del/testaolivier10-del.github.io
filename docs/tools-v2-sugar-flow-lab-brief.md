# Tools v2: General Biology Sugar Flow Lab (brief and build notes)

Status file for `generalbiology/tools/sugar-flow-lab.html` (Plant form and transport, topic phloem-sugar-transport, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 3. Built 2026-12-31, waiting for review.

## The one main idea
**Sap moves because of the pressure difference between the two ends of a sieve tube, not the pressure at one.**

## Why students struggle (check 1): strong
- Doherty and others 2023, CBE Life Sciences Education 22:ar23 ([par.nsf.gov 10487490](https://par.nsf.gov/servlets/purl/10487490), opened again 2026-12-31 through WebFetch): written answers on blood and
  phloem flow, 1,050 from 935 students at the start of term. The most common middle level idea: a high pressure pushes harder, so flow is faster, with no second pressure. At the end of term 40% of intro
  majors and 30% of upper division students did not yet reason from the difference. The study gave the pressures; loading sugar was outside it.

## Research (rule 10), 2026-12-31
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| Science & Plants for Schools, Transport of water and sugar in plants (watched in the cloud browser, sunflower and root scenes) | Goes from the whole plant to a cut stem and root, with a small plant that shows where you are; water and sugar as two colors in xylem and phloem side by side | A film with scene buttons: nothing to set. No pressure anywhere, so why sugar moves is not shown |
| Oxford's Pressure Flow Model | Not seen: it asks for an account | |

LabXchange has no phloem simulation (its two hits are on transpiration and plant parts), and four searches found no other working tool. So rule 10 is met with one tool only.
d. Ours puts a gauge at each end and lets the student set both, so a very high pressure that moves nothing can be made by hand.

## The design
- **Picture:** a tomato plant in a garden, cut open from a leaf to a fruit: phloem with sieve plates and companion cells, xylem beside it, a gauge on each end. A slope beside it draws the
  pressure along the tube; no slope, no stream.
- **Main control:** sugar at the leaf. Quiet: sugar at the fruit.
- **Cases:** Leaf feeds fruit (the notes' tomato, 1.3 and 0.7 MPa), High at both ends (1.8 and 1.8, no flow), Spring (a storage root feeds a bud, the stream runs up), Dry soil, Phloem cut.
- **Motion:** sugar goes in, water follows from the xylem, the tube swells, the needle climbs, the sap speeds up. Sugar is unloaded and water returns at the sink. The gauges, slope, speed and sap are read
  from one state, also in mid change. Motion off: the same picture, still, with the arrow and the speed.
- **Colors:** gold sugar, blue water, violet pressure, green the stream.

## Test yourself (seeded, no limit)
Which way, Find the pressure, Fast or slow, Sources sinks and cuts, Sugar delivered, Set both ends. At least 900 different problems of each kind in 1,500 draws. `?seed=102&type=set` opens one. The
questions with other plants show a straight tube, so no picture names the wrong plant.

## Model and accuracy
- Ψp = Ψ − Ψs with Ψs = −CRT at 20 °C: 2.44 MPa for each mol/L. Ψ of the tube equals the xylem beside it. Never below 0 (a limp tube).
- Speed = 0.9 m/h for each MPa. From one vine in Knoblauch and others 2016 ([eLife 15341](https://elifesciences.org/articles/15341), the PDF read through WebFetch): 1.08 MPa at the source, 0.59 at the sink, sap at
  123 µm a second, which is 0.44 m/h. Taking speed as proportional to the difference is the model's step, not a measurement.
- Ring of bark: Citrus trees without fruit had about three times the leaf starch above a girdle and less sugar and starch in the roots ([PMC4243633](https://pmc.ncbi.nlm.nih.gov/articles/PMC4243633)). The problems'
  own numbers are invented within such a range.
- Chosen for a readable picture, and said behind "?": Ψ of the xylem in each case; one tube for thousands; no slow build up after a cut; no extra sugar loaded in dry soil.
- From general knowledge, for the reviewer to check: which parts are sources and sinks by season (potato, carrot, onion, beet, dahlia, bean seedling), and "a car tire holds about 0.2 MPa".

## Checks run (2026-12-31)
- 9 node tests; the validator solves 300 problems of each kind again from their own words; `check-generalbiology-content.mjs`.
- Chrome: real drags to both ends of both knobs and arrow keys at 1440, 1280, 1024, 390, 320 and 844 by 390; every kind of problem wrong and then right; the tour's first step; motion off. Looked at 390, 768 and
  1440 in light and dark. No page errors, no sideways scroll.

## Open
- **Not compared side by side with the flagship:** in the local preview Water pollution shows only its Premium card.
- No real phone, screen reader or student. On a phone on its side the lower knob is below the fold.
- In the third of a second while a needle still climbs, the sentence already gives the final number.

## Files
`generalbiology/assets/tools/sugar-flow-lab.js`, `.css`, `math/sugar-flow-lab.js` (`GbiMath.sugarFlowLab`), `generalbiology/data/tools/sugar-flow-lab.json`,
`scripts/lib/generalbiology-tool-checks/sugar-flow-lab.mjs`, `scripts/test/generalbiology-tool-sugar-flow-lab.test.mjs`, `assets/covers/tools/generalbiology/sugar-flow-lab.svg`.
