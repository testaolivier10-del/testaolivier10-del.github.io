# Tools v2: Microbiology Outbreak Lab (brief and build notes)

Status file for `microbiology/tools/outbreak-lab.html` (topic epidemiology-measures; also transmission and vaccines; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (one fix made by the
reviewer, the measles line; see "Independent review" at the end).

## The one main idea
**An outbreak grows while each case makes more than one new case. Protected people bring that number down, to 1 at 1 − 1/R0.**

Does it pass the two checks? **Struggle: thin evidence.** The plan names Eade 2025 (Am Biol Teach 87:122), "very challenging to teach"; the
builder could not open the article (bot check). Betsch and others 2017 (Nat Hum Behav, 2,107 people, seven countries): an interactive
simulation of herd immunity did more than a text, but it measured the intention to vaccinate, not understanding. No study found that
measures what college students get wrong here. **Fit: strong.** Chance, chains and a threshold have to be seen many times over.

## Research (rule 10)
**(a) Opened and used in the cloud browser, 2026-12-28**
1. What Happens Next? (Salathé and Case, ncase.me/covid-19): ran the simulation with R over time and the herd immunity line.
2. Community Immunity Simulator (coding.epidemiological.net): measles preset for a poorly vaccinated school, started and watched to day 15.
3. Outbreak (Simler, meltingasphalt.com): ran the "encounters per day" grid to its end.
Could not be used: the R0 explorer of dmccreary.github.io (marked "not yet implemented", empty).

| | (b) Smart, so we use it | (c) Confusing, missing or annoying, so we fix it |
|---|---|---|
| What Happens Next? | R0 and R now as two bars with a notch at 1; new cases peak just when R passes 1 | Curves only, no people and no chance: every run is the same. A 30 minute page about one disease. No problems |
| Community Immunity | Vaccinated but not immune is its own group; threshold beside effective coverage; assumptions listed | Seven sliders before the first run. Dots drift, and nobody sees who infected whom. One run only, so luck reads as a result. A table of complications |
| Outbreak | One rule added at a time; random; "find the largest rate that does not spread" | Squares, neighbors first, so R0 and 1 − 1/R0 never appear. No vaccines. Alarmed tone |

**(d) Ours is better because** the student sees each case's meetings end in a new case, at a shield or at someone who had it, reads R from the
same picture, and can set one lucky run beside 200.

On this site: Diffusion lab (ideas and migrants on a map), Population lab, Population growth and the statistics tools do not touch R, chains
or attack rates, so nothing is repeated.

## The design
- **How it spreads:** 100 rendered people and a visitor. Next round, Run to the end, 200 outbreaks. One main control: how many people a case
  meets (R0, 0.5 to 18). The graph has the run's bars, 200 faint lines and their average.
- **What stops it:** main control, vaccinated people. The vaccine works in 100, 95, 80 or 50%; isolation stops 0 to 75% of meetings. Each outbreak
  adds a dot (protected people against people infected) beside the line where R starts at 1.
- R now, the counts, the people and the cause line change at one moment, when the lines land.
- **Not color alone:** virus, check mark, whole shield, broken shield, ring.

## The model
Reed-Frost chain: in a round each case meets every other person with chance R0/100, then recovers. All or nothing vaccine; the number protected
is exact (rounded), who it is is random. The visitor is not one of the 100, so R = R0 × people who can still catch it / 100 holds exactly
for that first case. For a resident it is 1% less (nobody meets themselves); this is not said in the tool.
**R0 values:** flu 1.28, middle half 1.19 to 1.37 (Biggerstaff 2014, read; an effective R, said on "?"); COVID-19 early 2020 median 2.79, range 1.4 to 6.49
(Liu 2020, read); smallpox 3.5 to 6 (Gani and Leach 2001, abstract); measles 12 to 18 "often cited", with wider variation (Guerra 2017, abstract).
The buttons set 1.3, 2.8, 5 and 15. Every one of the four was opened again by the reviewer; see "Independent review".

## Test yourself (seeded, no limit)
Attack rate (count people, scale up, which dish, vaccine effectiveness), Incidence or prevalence (bars of illness), R from a chain, R when some are
protected, Herd immunity threshold, Coverage with a real vaccine, Protect the town (on the town), Luck in small outbreaks. The answer is shown on the
town where it can be. In 300 seeds each type gives 150 or more different problems. `?seed=4242&type=chain` opens one.

## Checks run (2026-12-28)
- Exact outbreak sizes against the textbook recursion; 200 outbreaks and the drawn town against those chances; the threshold against a count; the
  worked numbers of both notes pages; 150 problems of each type answered again from what the student sees; planted wrong keys caught.
- Playwright (Chromium), about 2,800 checks: 1440, 1024 by 768 dark, 768, 390, 320, 844 by 390, and 390 and 1440 with reduced motion. People, counts and
  cause line compared during rounds; every setting; keyboard; each type with a blank, a wrong and a right answer; no errors, no sideways scroll.
- By eye: 390, 768 dark, 1024 dark, 1440, 320, 844 by 390. Busiest rounds at a CPU slowed four times: 35 ms a frame (median), 82 at worst.

## Open
- A round is not a time; incidence and prevalence are only in Test yourself.
- On a phone the first cue lies over the slider until the first tap, and in Test yourself the question comes above the picture, as in this frame.
- In a crowded round every new case has a line, but only a share of the other meetings (said on "?").
- Not put beside the Water pollution flagship. No real phone, screen reader or students.

## Files
`microbiology/assets/tools/outbreak-lab.js`, `.css`, `math/outbreak-lab.js` (`MbiMath.outbreakLab`), `microbiology/data/tools/outbreak-lab.json`,
`scripts/lib/microbiology-tool-checks/outbreak-lab.mjs`, `scripts/test/microbiology-tool-outbreak-lab.test.mjs`, cover
`assets/covers/tools/microbiology/outbreak-lab.svg`.

## Independent review (2026-12-28, a reviewer who did not build it): PASS

**The model and the keys, recomputed from scratch.** The reviewer wrote his own forward recursion over (people who can
still catch it, cases now) and compared it with `exact` at six settings: every final size agrees to 1e-9. `quick` and the
drawn town both match that mean within sampling error. `threshold`, `rNow` and `need` agree with a brute force count at
every R0, effectiveness and isolation setting the tool offers, and `need` never differs from ceil(threshold / E) by more
than a person. Then 3,200 problems, 400 seeds of each of the eight types, with the key worked out again from what the
student is shown and nothing else: bars counted off the time chart, generations rebuilt from the chain's parent array,
risk ratios computed from the dish table, the smallest safe number of vaccinated people found by brute force. All 3,200
agree, and every "way" of every type turns up. Incidence against prevalence, attack rate, R from a chain and the
coverage needed with an imperfect vaccine are right, and each wrong-answer line names a mistake a student really makes.

**The disease numbers, each opened again.** Flu: "the median R value for seasonal influenza was 1.28 (IQR: 1.19-1.37)",
24 studies, 47 values (Biggerstaff 2014) - and they are R, not R0, which the tool says. COVID-19: 12 estimates, 1.4 to
6.49, median 2.79 (Liu 2020). Smallpox: "an R0 between 3.5 and 6" (Gani and Leach 2001). Measles: the builder's worry was
right to have. Guerra 2017's abstract says only that estimates "vary more than the often cited range of 12-18" (18
studies, 58 estimates); the figures themselves are in the body. The reviewer confirmed them from two further sources he
opened: CDC's Emerging Infectious Diseases (Delamater 2019, 25:1) gives "feasible measles R0 values of 3.7-203.3" and
adds where 12 to 18 comes from - United States data of 1912 to 1928 (R0 12.5) and England and Wales of 1944 to 1979 (13.7
to 18.0) - calling the use of such old values "likely inappropriate"; a 2025 PLOS Global Public Health serostudy review
finds fewer than 13% of settings with a median in 12 to 18. **Fixed by the reviewer:** the measles line now gives 3.7 to
203 and 18 studies, 58 estimates, and says where 12 to 18 comes from, instead of "under 4 to over 200" taken from the
course. The course notes (`epidemiology-measures.html`, `vaccines.html`) say the same thing in vaguer words and do not
disagree, so they were left alone. 12 to 18 stays the button's range, named as the range that is taught, not as the truth.

**Honesty of the picture.** Mixing is even, and the tool never pretends otherwise. "?" says it in its own section: real
people meet family, classmates and neighbours far more often, so an outbreak can grow in a group with few immune people
even when the whole population is above the threshold. The threshold's own worked answer ends "This assumes that everyone
mixes evenly", and the Herd immunity type keeps a case about unvaccinated people living in a few villages, with the other
options explained. So a student can still leave with the wrong idea only by reading nothing and opening nothing - and
then he leaves with the growth idea, which is the tool's one idea and is not about clustering. Not a block; the clustering
caveat is depth, and rule 6 puts depth behind "?". Drawing only a share of the meetings in a crowded round does not
mislead either: every new case gets its line, the card on the picture gives the true totals ("3 cases, 14 meetings: 13
caught it, 1 had it already"), R is read from the cause line and not by counting lines, and "?" says the lines are thinned.
On a phone that meetings line is hidden for space, so there the counts behind a crowded round are only in the bars.

**Neutral, and no advice.** Nothing tells a student what to do. The second tab is "What stops it", the purpose line is
"Protect enough people and each case makes less than one", and "?" ends "The model shows ideas. It does not predict a real
outbreak, and it is not health advice." No blame, no fear, no word about refusing a vaccine; tetanus is used to show where
herd immunity does not apply at all. Vaccine effectiveness is treated as a number, and the broken shield makes "vaccinated
but not protected" a plain fact of the picture rather than a slogan.

**The two picking checks: the evidence is better than the brief claimed.** The builder could not open Eade 2025; the
reviewer could not either (the publisher refuses automated readers), but confirmed what it is: "Modeling Herd Immunity: an
Introductory Course Activity", Am Biol Teach 87(2):122-127 - a teaching activity, so evidence that the concept is taught,
not that students fail at it. Better evidence exists and was found: **exponential growth bias**, the documented tendency
to read exponential spread as linear. Lammers, Crusius and Gast (PNAS 2020) show across three US studies that people
perceive the virus's growth in linear terms and that instructing them out of the bias changes how they read the growth;
Jäckle and Ettensperger replicated the bias in a sample of students; Schonger and Sele show the framing of the growth
changes how badly people get it; a systematic review protocol (Berg and others) exists for the whole literature. That is
replicated, measured on the misjudgement itself and not only on an attitude, and it is about the tool's own one idea -
whether a chain grows. Check 1 passes clearly. Check 2 is still partly argued from fit: those studies change a perception
with a short instruction, not a threshold with a simulation. Good enough, and much better than one unreadable activity paper.

**Driven as a student who reads almost nothing**, at 1440, 1024 by 768 dark, 768, 390, 390 dark, 390 with reduced motion,
320 and 844 by 390: the main button mashed six times with no waiting, "200 outbreaks" pressed twice in the middle of a
round, the tab switched mid-animation, both ends of both knobs, then six questions each answered blank and then wrong.
No console error, no page error, no sideways scroll anywhere, no empty panel, feedback on every blank and every wrong
answer, "Explore" always there and always coming back. Both knobs are real range inputs: each takes focus, arrow keys move
it, and the picture and the cause line answer. The picture, the counts and the cause line agreed at every moment checked
(40 vaccinated at 95% gives 38 protected, 62 who can catch it, R = 3.1, and the graph's threshold line sits at 80).
Beside the flagship the scene holds up: drawn houses, hills and rendered people, lines between them, no flat blocks.

**Premium, locked.** Tested with `has()` false and `launched()` true, which the builder's preview had removed: the mount is
replaced by the Premium card, the stage is not rendered behind it, the free way out ("Read the free notes on ...") points
at a page that exists, and there is no sideways scroll. One thing is not this tool's to fix: the lock card shows only the
first three of the course's Premium lines, and "Every interactive tool" is the fourth, so a student locked out of a tool
is never told that tools are what he is buying. That is `assets/premium.js` and every course, so it goes to the lead.

**Not fixed, for the lead, not blocking.** On a phone on its side (844 by 390, and 740 by 360) nothing to act on is on the
first screen: the header, purpose line and tabs take 218 px of 390, the scene is sized to the rest, so the town's lower
half, "Next round" and the first cue all start below the fold. One small scroll puts all three on screen and everything
works from there, and the tool cannot fix it alone - `fitHeight` already gives the scene only what is left, and 172 px is
not a town. The same 480 px scene and in-scene buttons are in `unknown-lab`, `gram-stain-lab` and `mic-lab`, all PASSed,
so this is the family's shape and one tool should not break step. The lead should decide it for all of them at once.

**Checked and left alone.** The cue lying over the R0 knob until the first tap (already in "Open", and the cue points at
the button, not the knob); the question sitting above the picture in Test yourself (the shared frame, not the tool);
`transition: none` on the scene is there; the landscape CSS rule is there; the key never asks a student to tell two things
apart by colour alone.
