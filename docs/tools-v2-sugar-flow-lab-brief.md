# Tools v2: General Biology Sugar Flow Lab (brief and build notes)

Status file for `generalbiology/tools/sugar-flow-lab.html` (Plant form and transport, topic phloem-sugar-transport, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 3. Built 2026-12-31, reviewed 2026-12-31: PASS.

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
- No real phone, screen reader or student. On a phone on its side the lower knob is below the fold.

## Files
`generalbiology/assets/tools/sugar-flow-lab.js`, `.css`, `math/sugar-flow-lab.js` (`GbiMath.sugarFlowLab`), `generalbiology/data/tools/sugar-flow-lab.json`,
`scripts/lib/generalbiology-tool-checks/sugar-flow-lab.mjs`, `scripts/test/generalbiology-tool-sugar-flow-lab.test.mjs`, `assets/covers/tools/generalbiology/sugar-flow-lab.svg`.

## Independent review (2026-12-31): PASS
Reviewed by an agent that did not build it, in Chrome at 1440, 1024, 768 and 390, light and dark, motion on and off.
- **Rules:** all 15 hold. Set beside the flagship's shot, the cut plant is at the same level: drawn material, full width, one color per idea.
- **Fixed, the sentence ran ahead (rule 14).** The line gave the final pressure, difference and speed while the needles still climbed. It now gives what the gauges show:
  1,272 frames read over four widths, 0 in conflict.
- **Fixed, a wrong reason in "Fast or slow?".** "The leaf end falls by 0.5 MPa" could be larger than the whole difference, so the sap would have turned around while the text said "slower". The change is now always smaller than the difference.
- **Fixed:** at 1024 the line grew by a row and moved the picture; on a phone the labels "phloem" and "xylem" hung free beside the tube and now have a line to it.
- **Model:** pressures and speeds redone by hand from the cases. All six kinds solved from their own words with separate code, 600 each, and "Set both ends" over all 529 settings of
  each of its 600 problems (317,400 checks): 0 disagreements.
- **Known faults:** none left. Check is never inside a scroll box; the gauges and the sap wait for Check where they would give the answer away.
- **Plant facts checked from knowledge:** the sources and sinks by season, and about 0.2 MPa in a car tire, are right.
- **Not perfect:** rule 10 rests on one tool that could be opened; "Set both ends" has only about 150 different texts in 600 draws (the starting points differ).

### Sources to open (not opened in this review: no web calls were allowed)
Knoblauch 2016 (1.08 and 0.59 MPa, 123 µm a second: 0.44 m/h and 0.9 m/h per MPa follow from these); Citrus girdling (PMC4243633); Doherty 2023's counts. None looks wrong.
