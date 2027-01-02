# Tools v2: Evolution Beak Selection Lab (brief and build notes)

Status file for `evolution/tools/beak-selection-lab.html` (Chapter 2, topic measuring-selection, free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built 2026-12-28; independent
review the same day: **PASS** (last section).

## The one main idea
**Selection changes who survives. The next generation shifts only if the trait is inherited. No bird ever changes its beak.**

## Why students struggle (check 1)
- **The study named in the plan could not be read.** Abraham, Meir, Perry and Herron 2009 (doi 10.1007/s12052-009-0142-3): Springer
  answered 503 and a second try was refused, so nothing here rests on it. The reviewer should open it.
- Read instead: Kalinowski, Leonard, Andrews and Litt 2013 (PMC3763015, open). Before teaching, a quarter to a half of a college class
  thought that the environment changes individuals or that need drives evolution. It cites 50% (Bishop and Anderson 1990) and 70%
  (Nehm and Reilly 2007) of students who still held a wrong idea after courses built to fix them. In their essays, heritability scored
  lowest of the three parts (variation, heritability, reproductive success). That is this tool's second knob.

## Research (rule 10)
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing | 
|---|---|---|
| Science Simulations, Darwin's Finch Beak Evolution. Used: 80% large seeds, a prediction, two seasons | Seeds as the one environment knob; a histogram; asks for a prediction | Finches are colored dots; who died is never shown; each season swaps the flock at once; heritability is fixed at 1, so the key contrast cannot be made; ten seasons before the prediction is answered |
| PhET Natural Selection. The builder saw the first screen only. The reviewer played it with keys (`?screens=1&supportsInteractiveDescription=true`): a mate, the brown fur mutation, wolves, two generations | Living animals in a place, food and predators as switches | Two fur colors, so no average to shift; always inherited |
| HHMI BioInteractive, Beak of the Finch quiz film. Opened, film not played | The real birds and island | A film with questions, nothing to set |

d. Ours shows the same fifty birds before, after and as parents on one ruler, and lets the student switch inheritance off and watch the shift vanish.

## The design
- **Picture:** finches stand in line by beak depth on a shared ruler. Above, the adults, the dead left as pale shapes. Below, their young.
  Flags for the three averages: gray before, orange survivors, blue green young, with an arrow for each shift.
- **Tab 1, One dry season:** Seeds left (main knob), Beaks are inherited (second knob, between the two flocks). Play the season shows it in order.
- **Tab 2, Many generations:** the young replace the old; each average is a dot on the same ruler, going down the page, six generations.
- A bird never slides along the ruler, also not on a drag. It fades where it stood, and another bird appears elsewhere.
- Birds peck and hop all the time. Drawn with its beak differences enlarged, said behind "?".

## Test yourself (seeded, no limit)
Selection differential, Relative fitness (best type or mean), The next generation (find the young, the heritability or the survivors),
Did it evolve?, Explain the change (six questions; wrong answers are the documented wrong ideas, each answered), Make it happen (on the
picture). Finches, mussels and beetles. Different problems in 1500 draws: over 1000 of each kind; Make it happen has about 290 in all.
`?seed=102&type=diff` opens one.

## Model and accuracy
- 50 birds in steps of 0.4 mm: mean 9.40, SD 0.80. Boag and Grant 1981 (Science 214:82, Table 1, read): 9.42, variance 0.68, 642 birds.
- At the hardest setting 6 of 50 live and S = +0.60 mm. Measured in 1977: 85 of 642 and +0.54 mm. Between: a logistic curve of our own.
- About 76% of the variation in the measured traits was heritable (same paper), so the knob starts at 0.75.
- Young: old mean + heritability × S, dealt as 50 birds with the same spread; the drawn mean is within 0.004 mm of the rule.
- Simplified, and said behind "?": fixed luck, equal breeding, 50 young, constant spread, usual conditions for the young.

## Checks run (2026-12-28)
- All 275 settings (five starting flocks, 11 seeds, 5 heritabilities) recounted bird by bird; six generations at every setting; 300 problems of
  each type solved again from the counts on the picture.
- Chrome: real drag to the end, keys, Play, seven presses of Next generation, "?", each problem type wrong then right at 1440 light and 390
  dark, reduced motion at 390; 320, 768, 844 by 390, 1024 and 1920 for layout. No page errors, no sideways scroll.

## Open
- The named study (above). No real phone, screen reader or student.
- Chapter 2 students meet heritability here before Chapter 8; the words "share of the shift" carry it, and "?" says where it is taught.
- On a phone the first cue covers a few birds until the first drag.

## Independent review, 2026-12-28: PASS
- Model recounted with separate code: 50 birds, mean 9.40, SD 0.80; every season from the first flock, survivors and young at all five heritabilities
  (young within 0.004 mm of the rule); 400 problems of each type (Make it happen: the stated solution is accepted). No errors.
- Rule 10: a to d are honest. The finch simulation was opened again and says itself that it works as if heritability were 1.0; it also gives
  9.4 to 9.96 mm for 1977. PhET has two fur colors, always inherited, as the table says.
- Why students struggle: PMC3763015 read again, every number here is right. Abraham 2009 is still unread (the request to open it was not approved).
  The numbers from Boag and Grant were not checked against the paper itself.
- Seen at 390, 768, 1024 and 1440, light and dark, beside the unlocked flagship; keys at seven sizes; wrong then right answers.
- Fixed: on narrow screens the knobs covered "no", the small seeds and the large seed at the ends of their tracks.
- Left, small: on a phone the first cue still covers the top birds until the first drag.

## Files
`evolution/assets/tools/beak-selection-lab.js`, `.css`, `math/beak-selection-lab.js` (`EvoMath.beakSelectionLab`),
`evolution/data/tools/beak-selection-lab.json`, `scripts/lib/evolution-tool-checks/beak-selection-lab.mjs`,
`scripts/test/evolution-tool-beak-selection-lab.test.mjs`, `assets/covers/tools/evolution/beak-selection-lab.svg`.
