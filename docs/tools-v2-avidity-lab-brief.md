# Avidity Lab (Immunology, seventh tool, Premium)

Built 2026-12-31 under `docs/tools-v2-standard.md` and pick 7 of `docs/college-courses-3-tools/immunology.md`. Topic
`affinity-avidity`; also `antibody-isotypes`, `agglutination-precipitation`.

**One idea.** Affinity is one site; avidity needs two sites to reach two epitopes at once, so the spacing decides it.

Files: `immunology/assets/tools/avidity-lab.js` and `.css`, `immunology/assets/tools/math/avidity-lab.js`,
`immunology/data/tools/avidity-lab.json`, `scripts/lib/immunology-tool-checks/avidity-lab.mjs`,
`scripts/test/immunology-tool-avidity-lab.test.mjs`, the cover, one entry each in `pages.json` and `course-homes.json`.

## Evidence that students struggle
**Thin, and the plan said so.** No opened study measures students on affinity against avidity; a 2025 perspective
([PMC12443689](https://pmc.ncbi.nlm.nih.gov/articles/PMC12443689)) says teaching absolute specificity leaves "fragmented
understanding", with no data. The pick rests on check 2: the difference is geometric, and geometry is what a drawing can
do and a sentence cannot. The course notes name the slip ("a molecule with ten arms has higher affinity") outright.

## Rule 10: the best existing versions
a. **Opened for the plan (2026-12-30):** Homo Deus Lab's Antibody Binding Simulator (every slider moved, presets applied)
and heyprof's shape-matching antigen and antibody app. No better version was found this round.
b. **Smart, and taken:** Homo Deus names real cases with citations and gives a challenge that asks the student to make up
for a weak fit with valence.
c. **Fixed here:** its valence is a number from 1 to 10 with no geometry at all, so an avidity factor appears from nowhere;
its headline sentence stays frozen while the sliders move (our rule 14, broken in public); its antibodies are clip art that
bind at a distance.
d. **Ours:** the surface, the spacing and the antibody are drawn to one scale, so the arms visibly reach or fail to reach,
and the curve, the words and the picture move together.

## The picture
A particle with its surface protein repeated across it, and under it that surface close up **to scale**: 1 px is a fixed
number of nanometers, the arms are 7 nm each, so the two sites sit the measured 10 to 15 nm apart. The hinge sits exactly
where two 7 nm arms reach both epitopes, so the molecule stands tall at close spacing and flattens as the epitopes move
apart; past the arms' reach it is drawn taut in amber, and past the window one arm waves and the molecule lets go.
Beside it, share of sites filled against free antigen, with a line for one site and a second line when two arms can hold.
**Main control:** the spacing, dragged along a nanometer ruler. **Secondary, quiet:** which antibody, and the dot on the
curve. Six cases.

## The model (`ImmMath.avidityLab`)
- `share = L / (L + Kd)`, the marks at a tenth, one and nine times the Kd, the typical Kd range, the worked IgG and Fab
  case and the cross-reaction rule of thumb: the course notes.
- The avidity factor by spacing: 16.8 at 6 nm, 30 at 13 nm, 12.8 at 20 nm ([PMC8209022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8209022/), opened).
- The window two arms can reach in: about 3 to 17 nm, best near 16, a single site again by 29 nm; a monomeric IgM still
  bivalent at 29 nm ([PMC6420075](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420075), opened).
- The two particles: influenza about 450 spikes 10 nm apart or less, HIV about 14 usually more than 20 nm apart, both about
  120 nm across, an IgG's two sites 10 to 15 nm apart ([PMC2877745](https://pmc.ncbi.nlm.nih.gov/articles/PMC2877745/),
  [PMC6892280](https://pmc.ncbi.nlm.nih.gov/articles/PMC6892280), both opened).
- **Chosen, not measured:** the shape of the curve between the measured points, IgM's extra factor of 3, and every antibody
  named here. "?" says so, and says that the two papers disagree about the far end.

## Test yourself (eight kinds)
`share`, `which` (affinity or avidity, from an experiment), `tight` (the high-Kd trap, with Ka given too), `spacing`,
`gain` (the apparent Kd, both ways round), `cross`, `marks` (go backwards to a concentration), `arms`. Every kind has more
than 150 different problems except the two that are built from written cases.

## Checks
8 node tests and the content check pass; 2,400 seeded problems solved again with separate code, and the avidity curve checked
against its measured points, for one hump, for never falling below one, and for IgM never holding worse than IgG. The tests
found three real faults: a question kind with no answer key, a percentage question whose own answer was so small that three
times it was still marked right, and a cross-reaction question that asked for a share of 0.01%. Driven in the browser at 1440
and 390 in light and dark, plus 768 and 844 by 390 and reduced motion: spacing dragged over its whole range, each antibody,
each case, eight kinds answered wrong and then right. No console errors, no sideways scroll.

## Weak points for the reviewer
- The evidence for the pick is thin, as the plan said.
- The particle is drawn far larger than its 120 nm would be beside a 15 nm antibody; only the close up is to scale, and "?" says so.
- The far end of the avidity curve is an interpolation between two papers that disagree.
