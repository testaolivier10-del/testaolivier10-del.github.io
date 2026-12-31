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

## Independent review (2026-12-31): PASS after a rebuild of the picture
By an agent that did not build it. As built it was **below the visual standard and partly wrong**; the reviewer redrew it. Used in Chrome at 390 (touch, light and dark), 844 by 390, 1024 (dark), 1280 by 720 and 1440, motion on and off.
- **Picture, was:** stick figures in a scene two thirds empty; the stem of the bound antibody pointed *into* the surface; an IgM was drawn as an IgG with two arms; a Fab had a stem; the caption of the ruler, the numbers under it and one label were covered or cut.
  **Now:** Fab, IgG and IgM made of their domains, to one scale, arms down on the epitopes and the stem away from the surface; the second arm swings home or waves in red, a stretched hinge is an amber thread; the IgM holds with as many arms as reach; free antigens are carried by as many arms as the curve says; the spacing is written between the two epitopes. The questions use the same drawings.
- **Model redone** with separate code: the curve, the marks, the factor at 6, 13 and 20 nm.
- **4,000 problems, 500 of each kind, solved from their words.** Faults, all fixed:
  - *Which grip is tighter*: the answer was "Antibody 1" every time. Now either (the validator had demanded antibody 1; it now reads both constants from the words).
  - *What the spacing does*: the answer said that two arms "can no longer reach" at 24 and 26 nm, while the model still gave a factor of 4 and the picture showed both arms holding. The far spacing is now 29 nm or more.
  - *How much avidity gains*: a factor of 1,500 was refused when worked out from the rounded numbers, and the text called 13 to 30 the measured range. It is gone.
  - *What share is filled*: shares under 2% were refused after honest rounding. They are gone, and whole percents are taken.
  - After that: 0 wrong.
- **Rule 14:** "The spacing that fits best" stood at 16 nm, where the tool's own curve gives 23 times, against 30 at 13 nm. It stands at 13 now, and "?" still tells what the origami found. At 3 nm the sentence said "cannot reach"; the epitopes are too close there.
- The sentence under the picture is down from four numbers to two; the shares stand in the key of the plot, which no longer lies on the curves. British spellings gone. "Show me how" points at the knobs.
- Not blocking: on a phone on its side the key of the plot comes close to the curve; "Arms, affinity and avidity" has five questions; the evidence that students struggle is thin, as the plan said.
- Not opened again (no web in this review): the four papers.

**Redrawn again 2026-12-31 after the review (pictures only; the model, the problems and the reviewer's geometry untouched).** Plasma instead of black, a particle that carries as many spikes as the spacing gives (1,500 drawn at most), a two layered skin and three part spikes in the close up, every protein lobe lit, and on a wide screen the antibody in use drawn large with its parts named. The first cue stands above the ruler, where the scene no longer cuts it off. The question pictures use the same art.

**Second redraw looked at by the reviewer (same day): still PASS.** Both ends of the ruler with all three antibodies, free antigens, all eight kinds at 390 and 1440, 844 by 390: no error, geometry intact. Fixed: the key of the curves was hard to read in the dark theme. Not blocking: at 40 nm the bracket is faint on the skin.
