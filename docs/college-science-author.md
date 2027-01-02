# Brief: chapter author (General Chemistry, College Physics, Evolution)

Everything in `docs/college-bio-author.md` applies (format, counts, checks, commits, traps, report), with these changes. Branch
`claude/college-science-courses`. Reports go in `docs/college-science-reviews/<course>-<chapter>-self.md`; doubts for a person in
`docs/college-science-needs-author.md`. Scripts live in `/tmp/<course>/`. Never use `biochemistry`, `bch` or another course's ids.

| Course | Topic(...) | Recipes, read the header of | Reader |
|---|---|---|---|
| General Chemistry | `Topic('generalchemistry','gch',chapter,id)` | `generalchemistry/assets/gch-calc.js` | a first year student with algebra; no chemistry is assumed |
| College Physics | `Topic('collegephysics','cph',chapter,id)` | `collegephysics/assets/cph-calc.js` | a biology or pre-health student with algebra and right triangle trig; no calculus, ever |
| Evolution | `Topic('evolution','evo',chapter,id)` | `evolution/assets/evo-calc.js` (Genetics recipes plus evolution ones) | a sophomore or junior with intro biology and basic genetics |

**These readers know less.** In General Chemistry and College Physics nothing is known until a topic teaches it: define every term and symbol
the first time. A term owned by a later topic is not used before it.

## Not a copy of the AP® courses
LevlPrep already has AP® Chemistry (`chem/`), AP® Physics 1 (`physics/`), AP® Biology and Genetics. You may read their notes to keep facts and
notation consistent. Never copy or lightly reword a sentence, question, data set, figure or worked problem from them: a student may buy both.
Go to the college level: harder multistep problems, real data, the assumptions behind an equation. Choose settings those courses do not use.

## Numbers
- Atomic masses and constants come from the calculator file, so students' answers and ours match. Say in the question any constant that is
  not on a normal equation sheet. Give tolerances that accept answers made with ordinary rounded constants (`rel=0.02` or a sensible `tol`).
- Answers follow significant figures in the explanation, but a student is never marked wrong for an extra digit (except in the topic on them).
- Every unit is shown in every step. `setup` items: list the units with `units=[...]` only if the parser does not know them.
- Physics: g = 9.80 m/s²; angles in degrees (typed sin, cos and tan take degrees); state the positive direction; name the principle first,
  then symbols, then numbers. Diagrams (free body, rays, circuits, fields) are the main figure type, and the picture must be to scale and
  physically right: arrows in proportion, rays that obey the lens equation, field lines that never cross.
- Chemistry: states of matter in equations where they matter, charges with a real minus sign, equilibrium constants without units, ΔG° and ΔG
  kept apart, small x checked by the 5% rule. Molecules are drawn with believable angles and relative sizes. Never give working instructions
  for explosives, toxic gases or drugs.
- Evolution: no goal or need language, no "more evolved", trees read by common ancestors, real field studies named with their source and dates,
  people and human variation described accurately and with respect. Say plainly where biologists still disagree. Evolution is taught as
  settled science, with no commentary on religion.

## Quality bar
Read your notes as a tired student the night before an exam: does each paragraph say one thing, does a concrete case come before the rule, is
each worked problem one they could really meet? No filler, no "it is important to note", no em dashes, short sentences.

Work through your topics in order. Commit after each. At most one browser-free Python process at a time (the machine has two cores and other
authors). Do not run page builds, do not push, do not start other agents.

## Learned from the first chapters (2026-12-28)
- Physics authors use `scripts/college_physics.py` (typed expressions become recipes; one color per quantity; arrows to scale). Read its header.
- Units: the graders read spelled out units (meters, amps, grams per mole). Tiny setup keys are graded relatively, so 1e-19 J is safe.
- The order check flags ordinary uses of a word once a later topic owns it as a term. Name a term narrowly ("nuclear binding energy", since
  "binding energy" in chemistry chapter 9 is an electron's), and do not claim everyday words such as "soluble" or "reduces".
- Look up real values (constants, radii, dates, body data) while writing and name the source in the self report. "From memory" is for the
  reviewer to redo, so keep that list short.
- Search each data set and written problem by setting and numbers. The first authors found and replaced five that matched published problems.
- Evolution authors draw every tree with `scripts/college_tree.py` (its header is the guide). Topic 2.2 teaches relative fitness against the best
  type and against the mean, so say which one is used.
- The unit A (amps) used to be read as "per"; fixed 2026-12-28.
