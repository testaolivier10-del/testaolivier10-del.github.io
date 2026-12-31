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
