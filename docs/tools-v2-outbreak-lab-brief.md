# Tools v2: Microbiology Outbreak Lab (brief and build notes)

Status file for `microbiology/tools/outbreak-lab.html` (topic epidemiology-measures; also transmission and vaccines; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review: not done yet.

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
(Liu 2020, read); smallpox 3.5 to 6 (Gani and Leach 2001, abstract); measles 12 to 18 "often cited", with wider variation (Guerra 2017, abstract; the
"under 4 to over 200" is the course's figure and was not read again). The buttons set 1.3, 2.8, 5 and 15.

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
