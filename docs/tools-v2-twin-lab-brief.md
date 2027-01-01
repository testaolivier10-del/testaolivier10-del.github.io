# Tools v2: Developmental Psychology Twin Lab (brief and build notes)

Status file for `developmentalpsychology/tools/twin-lab.html` (Chapter 3, topic twin-adoption-studies, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 6. Built 2026-12-30; reviewed 2026-12-30: PASS.

## The one main idea
**A heritability is the genetic share of the differences in one group as it lives now.** Change the homes and it moves, while no gene changes. It is never a share of one
person, and it never explains a gap between two groups.

## Why people struggle (check 1): fair, in biology students
- Batzli 2014 (PMC4152203, read again by the builder): teachers dropped the heritability calculation from a majors course because "students tended to misinterpret the
  meaning of heritability estimates" and, on a low value, "often concluded that there was no genetic basis for variation in the trait".
- Two further searches found no study that measures the other misreadings in students. Wider accounts describe them (Moore and Shenk 2016). Check 2 carries the tool: a
  number that moves while nothing genetic moves cannot be shown by a table.

## Research (rule 10), 2026-12-30
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| "Twin Study Heritability Calculator" (dmccreary.github.io/genetics, opened): the page says what it will do; the simulation itself is still "under development" and runs nothing | Preset values for real traits, ACE split in one bar | Nothing to use; the plan is a calculator: you type the two correlations and read a number |
| Harvard Behavioural Genetic Interactive Modules (index read): a Variance components ACE module, model fitting, a simulator | Honest, full models with real formulas | Written for researchers: matrices, maximum likelihood, Mx; a download for most modules |
| The planner's third tool (app.getsupers.com) could not be found again | A heritability knob | A heritability knob is the mistake: it makes the number look like a property of the trait |

d. Ours has no heritability knob at all: the student changes the homes, and the number moves by itself.

## The design
- **Picture.** A street. Top row: six identical pairs, drawn as the same rendered person twice, in the same shirt. Below: six fraternal pairs, two different people. Each
  pair stands at its house, whose garden and windows show how good that home is, beside a measuring post and a dashed line at the street's average height.
- **Main control.** How different the homes are (C, 0 to 60 cm²). Quiet: Raised apart, Better food for all. Presets: All homes alike, Very unequal homes, Better food for
  everyone, Two towns, Raised apart. Play runs the homes from alike to unequal.
- **Under the picture:** the two likeness numbers, the formula with today's numbers, and one bar split into genes, shared home and everything else.
- **Two towns** draws the same pairs twice, the second town 9 cm shorter because of its water: each town keeps its own heritability, and the gap sits between the dashed
  averages. The towns stand side by side or one above the other, whichever keeps the people larger.
- **Motion.** People grow and shrink, gardens fill in, the bar slides, clouds drift, trees sway. Reduced motion: a fade and a still picture; Play steps.

## Test yourself (seeded, no limit)
Three shares (typed), Change the homes (predict, then try it), Yes or no traits (concordance, typed), What may you say?, A gap between groups, A broken assumption.
Different problems in 1,500 draws: 1,464, 1,319, 1,475, 1,394, 1,246 and 360.

## Model and accuracy
- V = A + C + E with A = 50 and E = 20 fixed; r(MZ) = (A + C)/V, r(DZ) = (A/2 + C)/V, h² = 2(rMZ − rDZ) = A/V. The street starts at A 50, C 30, E 20: the notes' worked
  problem, 0.80 and 0.55, giving 0.50, 0.30 and 0.20.
- Raised apart: a pair shares no home, so r(MZ) = h² exactly. Better food: the mean rises 8 cm and no share moves.
- **The people are dealt, not sampled:** each part of the model gets its own vector over the pairs, standardized and made orthogonal inside the sample, so the correlation
  of the drawn people is the model's to four decimals in every setting. The test checks all of them.
- Real numbers, on "?" only: Polderman 2015 (49% over 2,748 publications), Haworth 2010 (41/55/66% at 9, 12 and 17), Jelenkovic 2016 (143,390 pairs, 0.69 to 0.84 in men
  and 0.53 to 0.78 in women, no trend while people grew taller; opened in the cloud browser).
- Height and invented traits only. No real group, no trait on which such a claim has been used against a group, and the validator rejects a right answer that makes the
  number a share of a person or the cause of a gap.

## Checks run (2026-12-30)
- 11 node tests; the validator re-solves 300 problems of each kind from the words alone and re-derives the model in 168 settings; `check-developmentalpsychology-content.mjs` passes.
- Chrome at 1440 and 390: drag to both ends, keys, both toggles, every preset, Play, every kind of problem answered wrong then right. No page errors, no sideways scroll.
  844 by 390, 1024 by 768 and 320 by 640 were screenshotted, not driven, and the drive ran before the last scene changes (sky, stacking, scaling).
- Seen by eye at 1440, 768 and 390 in light and dark, at 844 by 390, and the quiz at 1440 and 390. The cover was rendered and looked at.
- Two faults found after that first drive and fixed: a predict problem opened on the street **after** the change, which gave the answer away (it now opens on `p.from`
  and moves to `p.st` once the answer is in), and the concordance solution said there were more pairs of one kind when the two groups can be the same size.

## Independent review, 2026-12-30: PASS after fixes
- Driven at 1440, 768 and 390, light and dark, and at 1024, 844 by 390 and 320 in part: a slow drag (never stopped by a growing sentence), keys, presets, Play, every problem kind wrong then right.
- **Fixed in the picture:** the crowded top band (each row now has a head line with its name, the average and the town; nothing lies on the people); people larger at every width; two towns stand side by side or stacked, whichever keeps people
  larger, and fade in; better food and raised apart now move the people instead of jumping; the words under the homes' track were cut off.
- **Fixed in Test yourself:** a change problem could offer "falls, from 30% to 0%" and "goes to zero" together, both right; "raised apart" could start from homes that were all alike, where its reason was false; growth of 8 cm was asked about sleep or
  memory; the placement case measured any trait after musical homes. In Three shares and What may you say? the street is now dealt with the numbers of the question (`st.mix`) and the split stays shut until the answer; in the others a line says that the street is an example.
- 4,000 problems each of shares, change the homes and yes or no traits solved again from the words: 0 disagreements after the fixes. The other three kinds were read, not computed.
- "The same pairs in two towns" does not read as a trick; its sentence is shorter now.
- Opened: Batzli 2014, Jelenkovic 2016, Haworth 2010; all match. Polderman 2015 was found but not opened.

## Open
- Fraternal pairs are drawn as two different people of the same age; nothing shows that they are twins beyond the row label.
- The model file is written to be adapted (nothing in it names a street or this course): Introductory Psychology can mount its own scene on `DvpMath.twinLab`.
- No real student, phone or screen reader has seen it.

## Files
`developmentalpsychology/assets/tools/twin-lab.js`, `.css`, `math/twin-lab.js` (`DvpMath.twinLab`), `developmentalpsychology/data/tools/twin-lab.json`,
`scripts/lib/developmentalpsychology-tool-checks/twin-lab.mjs`, `scripts/test/developmentalpsychology-tool-twin-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/twin-lab.svg`.
