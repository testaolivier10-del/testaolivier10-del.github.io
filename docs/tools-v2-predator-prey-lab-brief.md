# Tools v2: Ecology Predator-Prey Lab (brief and build notes)

Status file for `ecology/tools/predator-prey-lab.html` (chapter `predation-herbivory`, topic `predator-prey-stability`, also `lotka-volterra-predation`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 6. Built 2026-12-31; waiting for the independent review.

## The one main idea
**The predator answers late, so the pair can circle. Hiding places calm it, and richer food unsettles it.**

## Why students struggle (check 1)
Fair, read by the planner: of 74 explanations by 26 future biology teachers for ten years of elk and wolves, 27 leaned on the textbook cycle and 19 on "stays stable" (Meister and others 2018). "Populations stay stable to keep nature
in balance" was among the ideas hardest to move (Picone 2008, abstract). No study of reading a phase plane was found: that part is an inference.

## Research (rule 10), in the cloud browser 2026-12-31
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| EcoEvoApps, Predator-prey dynamics, Rosenzweig-MacArthur tab. Raised K from 150 to 400 | Both lines and the loop drawn over faint arrows; waves above it; the loop does widen with K | Eight number boxes; equations first; the two graphs are not linked by a point; the two lines carry no names; no refuge; no animals, no questions |
| dmccreary, Predator-Prey Population Dynamics. Ran it 20 seconds at its settings | Dots that hunt each other above a running graph; "Remove predators" as a button | Both numbers ran into their caps (500 and 100) and stayed flat, so the cycle it promises never showed; no phase plane |

HHMI's page is a handout, not a tool. Yale's phase plane needs a player program. NetLogo Wolf Sheep was not run.

d. Ours ties one point to a living forest, the loop and both waves, and marks how many years late the lynx are.

## The design
- **Picture:** a snowy forest. 1 hare drawn is 10 (20 on a phone), each lynx is one. Lynx walk after hares. A caught hare is replaced by a newborn elsewhere, so the number drawn is that of the graph. Willow bushes are the food, a thicket the refuge.
- **Main control:** the point on the graph, both numbers at once. Let go and it circles. Four words name the quarters ("hares crash"); the one of now is dark.
- **Waves:** hares above, lynx below, on the same years. A tag gives the lag ("1.9 years late").
- **Second:** food for 1000, 1400, 1600 or 2000 hares, and places to hide. Each change starts again from where the student let go.
- **What shows:** 1000 and 1400 settle at 250 hares; 1600 circles between about 90 and 550; 2000 between about 12 and 1140 (paradox of enrichment); 2000 with 100 hidden settles at 350. No lynx: the hares fill the forest.
- **Motion off:** each release shows thirty years at once.

## Test yourself (seeded, no limit)
What happens next, Find the moment, Read the waves, Where both stand still, What a change does, Will the swings last, What a refuge is worth.
Hares and lynx, or rabbits and foxes in a meadow. More than 1,100 different problems of each kind in 1,500 draws. `?seed=77&type=next` opens one. In the wave problems the forest runs through the years shown.

## Model and accuracy
- The Rosenzweig-MacArthur model with the letters of the notes; refuge: only prey above R can be caught. Checked against the notes' lizards, mites and beetles (hump 65 and 105, border K = 210).
- Rates are invented: r 2, a 0.4, m 0.4 a year, c 0.005, h 1/400 year. They are the notes' figure (balance 25, border 150) with ten times the hares, a tenth of the lynx and twice the speed. So a cycle takes about 9 years and lynx peak about 2 years late, close to the notes' 10 and 1 to 2.
- The Canadian record is not claimed as proof. "?" tells the Yukon field test as the notes do, and says that lakes swing less than this model.
- No chance in the model: tiny numbers read "fewer than 10" or "hardly one", and "?" says a real forest could lose its last ones.

## Checks run (2026-12-31)
- Node test: eight levels of food with and without a refuge, balance and fate of the swings by separate code; steps against small steps; phases; sentences; 300 problems of each kind solved again from the words the student sees (waves made again, swings run for a long time).
- Chrome: all buttons and seven kinds of problem (blank, wrong, right) at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; motion off at 390 and 1440. No page errors, no sideways scroll, no sentence is cut.
  Touch drag, arrow keys, 60 frames a second at 390 (on this machine). In 120 looks during walks the animals drawn agreed with the model. Looked at 390, 768 and 1440 in light and dark, 320, 1024 and 844 by 390.

## Open
- No real phone, screen reader or student. On a phone the question stands above the picture; on a phone on its side the waves and the sentence are below the fold.
- The lag tag counts peaks only when a swing is clear (over 12%), so it disappears as swings fade.

## Files
`ecology/assets/tools/predator-prey-lab.js`, `.css`, `math/predator-prey-lab.js` (`EcoMath.predatorPreyLab`), hare, lynx and willow in `eco-art.js` (shared), `ecology/data/tools/predator-prey-lab.json`,
`scripts/lib/ecology-tool-checks/predator-prey-lab.mjs`, `scripts/test/ecology-tool-predator-prey-lab.test.mjs`, `assets/covers/tools/ecology/predator-prey-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that did not build it, in Chrome at 390 (touch), 1024 (dark) and 1440, motion on and off.
- **Model redone** with separate code: balances, the fate of the swings (sign of the trace of the Jacobian) and 200 year walks for all eight sets of food and refuge. All match the brief (1600: 86 to 548 hares; 2000: 12 to 1,140; period 9.0 and 10.4 years; lynx 2.0 years late).
- **3,500 problems, 500 of each kind, solved from their words and from waves integrated again: 0 wrong keys**, one right option each, no named slip accepted as right.
- **Fixed, words on words:** the name of a wave lay on its number ("hares" on "500"); "hares stand still" lay on its own line and on "lynx follow"; "hares recover" crossed the lynx line; the dark word of now was covered by the point.
- **Fixed, rule 14:** in questions with many predators one fox drawn stood for 2 or 5 and nothing said so. The picture now gives the scale of both animals.
- Used: drag by mouse and touch, arrow keys, Home and End, no lynx, no animals, all three steps of "Show me how", "?", all seven kinds blank, wrong and right twice at three widths (42 runs). Check on the first screen every time, no sideways scroll, no page error.
- Not blocking: near rest a sign can read "steady" while the sentence still says which way the last bit goes; the lag tag may cover the end of the hare wave for a moment.
