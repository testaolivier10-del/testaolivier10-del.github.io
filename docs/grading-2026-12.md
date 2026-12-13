# Grading control for teachers (2026-12-12)

Owner brief: teachers get as much control as Canvas, with better design and fewer clicks. Free response a teacher
assigns is graded by the teacher, not the student. Practice gets tries and the score that counts too.

## Owner decisions

- Do all six steps (2026-12-12). Steps that change a screen (2 and 3) get a mockup for the owner first.
- Defaults made for the owner (change them here if he says otherwise):
  - Older assignments grade exactly as before: no `spec.grading` means percent, accuracy, missing work counts as 0
    (what the gradebook average already did), no late cut.
  - Late penalty default: none. Floor default: students keep at least 50% of what they earned.
  - Class defaults: a new assignment copies the late and missing rules of the class's newest assignment that has
    grading rules (no new table).

## Plan and status

| Step | What | Status |
|---|---|---|
| 1 | Grading box in the builder: points, accuracy or completion, tries and best/latest/average on practice (AP courses) and exams, late penalty with a floor, missing work as 0 or left out | Done |
| 2 | Teacher graded free response and a grading screen (answer next to rubric, AI suggests, next student) | Mockup sent 2026-12-12 (artifact MXy5NsUaLQPJbZHwKEVC2e, screen 1), waiting for the owner |
| 3 | Gradebook: categories and weights, drop lowest, excused, override, letter grades, post grades | Mockup sent (same artifact, screens 2 and 3), waiting for the owner |
| 4 | Per student: own due date, extra try, reopen, excuse | Next |
| 5 | Question pools, one at a time with or without going back, partial credit, fix a wrong question and regrade | Next |
| 6 | Preview as a student, settings sentence (done in step 1), assign to several classes with own due dates | Next |

## Step 1, how it works

- `spec.grading` (all optional): `{ by: 'completion', points, late: % off per day, floor: % kept at least,
  missing: 'blank' }`. `spec.tries` and `spec.score` (`best`, `latest`, `avg`) now apply to practice too.
- `assets/class/class-model.js`: `grading(a)`, `grade(a, status, frqScore)` -> `{ f, got, of, cut, why }`,
  `gradeText`, `gradingWords` (the plain sentence). `status` gives `lateDays`; practice with more than one try reads
  each hand in from the class runner's attempt record (`att.past`), like exams.
- `assets/class/class-run.js`: practice with tries can be taken again after hand in; the start card says the tries
  and the rules.
- Teacher app (`teach.js`): Grading group in the builder (between When and Who); the side card shows the sentence;
  gradebook cells, the assignment's Score column, the student page, CSV and the average use `grade`.
- Student side (`class-view.js`): to do rows show the rules; finished rows show "Grade 8 / 10".
- Worker: `gradePoints(a)` and `asPoints` in `worker/src/class-google.js`, used by Classroom (`maxPoints`,
  `assignedGrade`) and LTI (`scoreMaximum`, `scoreGiven`). `teach-integrations.js` sends `grade().f`.
- Tries on practice need the AP class runner (`?la=`); NREMT, ochem and A&P practice stays one graded try.
