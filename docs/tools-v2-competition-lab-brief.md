# Tools v2: Ecology Competition Lab (brief and build notes)

Status file for `ecology/tools/competition-lab.html` (chapter `competition-species`, topic `competition-isoclines`, also `lotka-volterra-competition`, `competitive-exclusion`; Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/ecology.md`, pick 4. Built 2026-12-31; reviewed 2026-12-31: PASS.

## The one main idea
**Two species stay together when each limits itself more than it limits the other.**

## Why students struggle (check 1)
Read by the planner as an abstract: biology majors often struggled with the growth equations and with reading the graphs of competition theory, and earlier ecology classes did not reliably help
(Bliss, Abraham and Meir 2010, no percentages). 37% of introductory students thought that competition happens only between species (Trenckmann 2017). Links are in the plan.

## Research (rule 10), in the cloud browser 2026-12-31
| a. Used | b. Smart | c. Confusing or missing |
|---|---|---|
| EcoEvoApps, Lotka-Volterra competition. Turned on the isoclines, set K2 from 200 to 600 | The ends of both lines are named with their formula and number; the path is drawn from the start to the crossing | Long equations and ten controls come first; the lines are hidden at the start; the axes rescale at each change, so lines seem to jump; nothing moves; no animals, no questions |
| ecodemos, Lotka-Volterra, competition model, run to its balance | The path and the two curves grow while it runs | Still called prey and predators; competition is under "Complications"; no isoclines at all; changes count only after Reset |

The Wolfram demonstration (server update) and Melbourne's app (no answer) did not open. SimBio's lab was not tried.

d. Ours lets the student put the point anywhere, let go and see the pond fill to match, and move the lines themselves by their ends.

## The design
- **Picture:** a pond from above with two newts, blue and rust. Under it the pond as each newt counts it: its own kind plus the rivals at their exchange rate, with K as a mark. So "1 newt 2 = 1.5 of itself" can be seen.
- **Main control:** the point on the graph, both numbers at once. Let go and it walks, pushed by a blue arrow (right or left) and a rust arrow (up or down). The sentence and the bars keep pace.
- **Second:** the four ends of the lines, dragged on the axes. Each moves alone. K and α come out of them. The old lines stay as dashes, and the walk starts again from the same place.
- **Five cases:** both can stay, newt 1 wins, newt 2 wins, first come, the same newt twice (crowding by your own kind is competition too).
- **Motion off:** the walk jumps to its end and the whole path is drawn.

## Test yourself (seeded, no limit)
Which way does it move, Room left and growth now, Place a line (an end, or α from the ends), Who stays in the end, Where both settle, Does the start matter, What saves the loser.
Newts or sunfish. More than 1,000 different problems of each kind in 1,500 draws. `?seed=77&type=start` opens one.
Lines are shown only where reading them is the task; else the graph is a "?" until the answer is in, then the lines are drawn and the points walk.

## Model and accuracy
- The equations and letters of the notes. Checked against their sunfish (214 and 143), newts (75 of 90, 106 of 80) and gobies (27 and 21.7 a year; both stay at α₁₂ 0.8).
- The first come case has the notes' newts. The other cases are invented, and "?" says so. Park's beetles are told as the notes tell them, without fitted numbers.
- Growth rates are equal in Explore. A losing species counts as gone below half an animal. The point moves faster where little happens; "?" says the graph shows direction, not time.
- Generated numbers keep the ends of the lines at least 20% apart, so no outcome is a near thing.

## Checks run (2026-12-31)
- Node test: over 250 random places of the four ends, the rule about the lines against plain small steps; the walk; the sentences; 300 problems of each kind solved again from the words the student sees. Who stays is found by running
  both species, never from the rule. In "Does the start matter" also with r 1.5 times larger for either species, in "What saves the loser" every option is run, breeding three times as fast included.
- Chrome: all cases and seven kinds of problem (blank, wrong, right) at 320, 390, 768, 844 by 390, 1024, 1280, 1440 and 1920; motion off at 390 and 1440. No page errors, no sideways scroll, the picture keeps its height, no sentence is cut.
  Touch drags of the point and of an end, arrow keys, 60 frames a second at 390 (on this machine); the sentence and the bars agree in the middle of each walk. Looked at 390, 768 and 1440 in light and dark, 320, 1024 and 844 by 390.

## Open
- No real phone, screen reader or student. On a phone the question stands above the picture; on a phone on its side the bars and the sentence are below the fold.
- At 390 the two knobs of nearly equal ends step apart, and the ends sit close together in the first come case.

## Files
`ecology/assets/tools/competition-lab.js`, `.css`, `math/competition-lab.js` (`EcoMath.competitionLab`), two newts and two sunfish in `eco-art.js` (shared), `ecology/data/tools/competition-lab.json`,
`scripts/lib/ecology-tool-checks/competition-lab.mjs`, `scripts/test/ecology-tool-competition-lab.test.mjs`, `assets/covers/tools/ecology/competition-lab.svg`.

## Independent review (2026-12-31): PASS
Reviewed by an agent that did not build it, in Chrome at 1440, 1024, 768 and 390, light and dark, motion on and off.
- **Rules:** all 15 hold. The pond with its animals stands beside the flagship's picture and always holds what the point says.
- **Fixed, an unfair wrong choice in "What saves the loser".** In 78 of 400 problems one choice marked wrong would have let the loser stay after a better start (the lines then cross with each K outside).
  Such choices are no longer offered.
- **Fixed, the sentence lagged and, with motion off, stood still (rule 14).** It was written eight times a second beside bars that move every frame, so the two could disagree by a few places; with motion off
  the old sentence stayed while the knob was held. Now 1,927 states read over four layouts: 0 in conflict (before: 123).
- **Fixed, a false sum:** two lines can also fall together with α other than 1. The line then said "just like their own kind" and "69 and 34, together 105". It now has its own sentence.
- **Fixed:** in "Does the start matter" the names "Lake A" and "Lake B" lay under the counts at 1024 and below; on a phone the sentence was below the first screen.
- **Model:** all seven kinds solved from their own words with separate code, 600 each. Who stays was found by running both species, and in "What saves the loser" every choice was run: 0 disagreements after the fix.
- **Known faults:** none left. Check is never inside a scroll box; the lines stay hidden where they would give the answer.
- **Not perfect:** when the two lines end near each other on a small graph, the marks A and B can lie on an end's label after the answer.

### Sources to open (not opened in this review: no web calls were allowed)
Bliss, Abraham and Meir 2010; Trenckmann 2017 (37%). Park's beetles are told without numbers. None looks wrong.
