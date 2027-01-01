# Tools v2: Ecology Harvest Lab (brief and build notes)

Status file for `ecology/tools/harvest-lab.html` (chapter `populations-space-risk`, topic `harvesting-populations`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 5. Built 2026-12-31; waiting for the independent review.

## The one main idea
**A fixed catch has a tipping point. A fixed share does not.**

## Why students struggle (check 1)
[Moxnes 1998](https://econpapers.repec.org/RePEc:inm:ormnsc:v:44:y:1998:i:9:p:1234-1248) (abstract, opened again): 83 people, mostly from Norway's fisheries, each with a simulated stock of their own, built 60% too much
capacity and ended 15% below the best stock. The author blames misread feedback. No study of ecology students was found, so for them it is an inference.

## Research (rule 10), in the cloud browser 2026-12-31
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| Oxford University Press, Living Graph: Maximum Sustainable Yield. Raised the effort from 0.25 to 0.6 with r 0.5 | Stock and catch on one time axis: the first catch is large (480) and then fades | Number boxes and an Update button; only a fixed share, so no tipping point; no growth curve; no picture, no questions |
| Kansas State University, Harvesting Models Lab. Drew 2200, 2400 and .09p | Old curves stay in gray, so 2400 (over the maximum of 2250) is seen to crash after 100 years beside one that holds | The student types a formula; the growth curve is left to paper; no bad year; one bare graph |

Two GeoGebra applets (error 503) and the Math Insight applet (no connection) did not open. Fishbanks (MIT) is a class game run by a teacher and was not tried.

d. Ours puts the growth curve, the catch line and the living bay side by side, and lets the student send the same bad year through both rules.

## The design
- **Picture:** a bay in section. A turning shoal (1 fish = 10 t), young fish in the eelgrass (what the stock adds in a year) and crates on the quay (what is landed in a year) in the same unit, so more landed than added can be seen.
- **Main control:** the catch, or under the other rule the number of boats. The line on the graph turns from flat to one that starts at zero.
- **Buttons:** the two rules, "Bad year: 35% die", and under the boat rule "Nets twice as good". Pause and Start over.
- **The same start for both rules:** 120 t and 8 boats both settle at 600 t. One bad year heals under both. Two in a row (253 t, tipping point 300) ruin the quota bay only.
- **Better nets:** the catch jumps, then comes back to the same 120 t from half the fish.
- **After a collapse:** about 1% is left. With the catch at 0 it takes about 10 years to pass 750 t again.
- **Motion off:** each change jumps to its end with the whole way on the strip. A bad year stops at the drop until Go on is pressed, so a second one can follow.

## Test yourself (seeded, no limit)
What happens to the stock (read from curve and line), What the stock adds, The largest catch that can last, The two balance points, A fixed share, Which stock survives, Balance the books.
Cod, herring or snapper. More than 1,300 different problems of each kind in 1,500 draws. `?seed=77&type=read` opens one. The graph is shown first only where reading it is the task. After the answer the years run.

## Model and accuracy
- dN/dt = rN(1 − N/K) − H or − EN, the equations and letters of the notes. Checked against their deer (180 and 115) and mussels (450 and 135). The bay has the mussels' numbers and is invented; "?" says so.
- The history of the Newfoundland cod is told as the notes tell it, with dates. No view on today's quotas, and the bay is not a model of that stock.
- The plan's bad year of 30% became 35%: after two of 30% the stock is at 294, so close to 300 that a second of delay saved it.
- The last 1% of K cannot be caught here. That is a choice for the picture (a way back can be watched), and "?" says real stocks may not come back.

## Checks run (2026-12-31)
- Node test: every quota and every number of boats against small steps and a search over all stock sizes by separate code; two bad years under both rules; the sentences against the state; 300 problems of each kind solved again from the words the student sees.
- Chrome: all buttons and seven kinds of problem (blank, wrong, right) at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; motion off at 390 and 1440. No page errors, no sideways scroll, no sentence is cut.
  Touch drag, arrow keys, 60 frames a second at 390 (on this machine). In 80 looks during walks the sentence and the signs agreed.
  Looked at 390, 768 and 1440 in light and dark, 320, 1024 and 844 by 390.

## Open
- No real phone, screen reader or student. On a phone the question stands above the picture; on a phone on its side the sentence is below the fold.
- On a phone the boat rule adds a second row of buttons, so the picture moves down by one row when the rule changes.

## Files
`ecology/assets/tools/harvest-lab.js`, `.css`, `math/harvest-lab.js` (`EcoMath.harvestLab`), cod, herring and snapper in `eco-art.js` (shared), `ecology/data/tools/harvest-lab.json`,
`scripts/lib/ecology-tool-checks/harvest-lab.mjs`, `scripts/test/ecology-tool-harvest-lab.test.mjs`, `assets/covers/tools/ecology/harvest-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark.

- **Model redone.** dN/dt = rN(1 − N/K) − H or − EN was integrated again in Python (my own stepper) and every kind re-solved from each problem's own words: **2,100 problems, 300 of each of the seven kinds, 0 disagreements**. That includes both balance points of a quota from the quadratic (and my own long runs ending exactly on the upper one), the tipping point, the largest share of a stock a bad year may kill, all four MSY wordings (the share r/2, the catch rK/4, the stock K/2 and K from a stated MSY), the fixed share settling at K(1 − E/r) with its catch, which of the two bays still has fish after a bad year (run out over 600 years in my own code), and the four book-keeping wordings.
- **Fixed, rule 14: the sentence lagged the moving bay.** The line was rewritten at most every 0.09 s while the simulation runs years in a second, so it could state "the stock adds 5 t a year" beside a picture drawing 27 t of young fish (103 of 135 samples differed at 1440, worst 11 t; 69 of 319 at 390, worst 22 t). It is now rewritten every frame the bay moves: **0 of 18 samples that state a growth differ at 1440 and 0 of 219 at 390**, and nothing ever ran ahead of the picture, before or after.
- **Rules:** all 15 hold. The bay in section with a turning shoal, young fish in the eelgrass and crates on the quay in the same unit, beside the growth curve and the catch line, is at the flagship's level and fills the stage at every width in both themes. The first cue is on the first screen everywhere and covers no control; no sideways scroll, no control under 36 px, no overlap, no console or page error. All seven kinds open and draw, and Check is on the first screen at 1440 and 390 for every one of them. 10 node tests and the content check pass.

### Sources to open (no web calls were allowed in this review)
Moxnes 1998 (83 people, 60% too much capacity, 15% below the best stock), the Oxford and Kansas State teaching applets, and the Newfoundland cod history as the notes tell it. The bay's own numbers are the notes' mussels and are said to be invented. Nothing looks wrong: the 35% bad year and the 300 t tipping point in the brief reproduce from the model.
