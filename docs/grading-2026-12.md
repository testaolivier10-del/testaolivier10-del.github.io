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
| 2 | Teacher graded free response and a grading screen (answer next to rubric, by student or by question, post grades) | Done 2026-12-15 (mockup approved by the owner the same day: artifact MXy5NsUaLQPJbZHwKEVC2e) |
| 3 | Gradebook: categories and weights, drop lowest, excused, override, letter grades; Settings > Grades | Done 2026-12-15 (same artifact) |
| 4 | Per student: more time (also reopens), excuse, change a grade, another try | Done 2026-12-15; another try 2026-12-16 |
| 5 | Question pools, one at a time with or without going back, partial credit, fix a wrong question and regrade | Done 2026-12-16 except partial credit (see below) |
| 6 | Preview as a student, settings sentence (done in step 1), assign to several classes with own due dates | Done 2026-12-16 |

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

## Steps 2 to 4, how they work (owner 2026-12-15)

Owner decisions: the AI never scores for the teacher. The rubric starts blank; "AI suggestions" is off by default and only
adds a note per point. A missing 0 is the first score dropped.

- **Database** (`scripts/sql/migrations/2026-12d-grading.sql`, tests `scripts/test/grading-sql.test.mjs`):
  `classes.grade_rules`, `class_frq_work.posted_at`, `class_grade_changes` (one row per grade changed by hand: `f` 0 to 1,
  `excused`, `due_at`). `teach_grades` (rules, work, changes; loaded with every class report), `teach_grade_set`,
  `teach_frq_post`. `teach_frq_score` takes `done` (false while only some parts are marked) and `at` (when the answer read
  was turned in; a score never lands on a newer one). `class_frq_submit` refuses closed and already graded work, unless
  the teacher gave more time after grading. `class_mine` and `class_report_get` carry `work` (its score only once posted),
  `change` and the student's own due date. Apply the migration before the site change goes live.
- **Model** (`class-model.js`): `status` reads `a.work` and `a.change`; `grade(a, st, frq, change)`; `gradeRules` (defaults:
  weighted, Homework 20, Tests 50, Free response 30, or 40 and 60 without free response; nothing dropped; letters 90, 80,
  70, 60; grades shown when posted), `overallGrade`, `letter`. Only required, graded work counts; a category with nothing
  graded yet is left out of the weights.
- **Teacher pages** (`teach-grading.js` and `.css`, loaded when one opens): `#grade/<assignment>[/<student>]`,
  `#students/gradebook`, `#settings/grades`. The question and a drawn graph show in a shadow root with the course's styles.
- **Mastery** (2026-12-15, mockup approved 2026-12-02): `#students/mastery`, the Scores | Mastery switch on the gradebook.
  The same students by unit, the current unit opened by topic (a click on another unit opens that one). The numbers are
  the class home's and student page's (`D.members[].um`, `.tm`, `.overall`); a dash means nothing answered there yet.
  Units nobody has reached or practiced are left out. A topic's name opens `#topic/<id>`. Its own Export CSV.
- **Student** (`class-frq.js`): Turn in under the answer boxes on the question page; the rubric, sample, self score and AI
  grader stay hidden there until the teacher's grade is posted. My class, `join.html` and the family report show the
  posted grade and comment. Parts named like `B(ii)` and drawn graphs are sent too (they were dropped before this).
- The sample class (`/teach/?demo=1`) has all of it, nothing saved.

Live 2026-12-15: migration applied, PR #262.

Open: grade history; hiding grades of work the site
scores itself (students see those as they finish); a teacher's own questions still release answers by the class's due date
for a student with more time.

## Steps 4 to 6, the rest (owner 2026-12-16)

- **Another try** (`2026-12f-class-tries.sql`, applied 2026-12-16 as `2026_12f_class_tries`): `class_grade_changes.extra_tries`
  (0 to 10); `teach_grade_set` takes `tries`; `teach_grades` and `class_mine` carry it as `change.tries`. The gradebook
  cell menu (`teach-grading.js`) has Give another try and Take the extra tries back, on exams and AP® practice.
  `status` and the class runner add the extra tries to the limit (a one try practice becomes a practice with tries).
- **Question pools**: in "I'll pick them" mode, "Each student gets N of the M, at random" (`controls.draw`; `spec.count`
  becomes N). The class runner draws each student's own N with a seed of the assignment and the student's id.
- **No going back** (exams): `controls.noBack`; the runner hides the exam pages' `*-ex-prev` button and `*-ex-navwrap`
  question list. Practice was already one question at a time with no going back.
- **Fix a wrong question**: the assignment's Questions tab has Give everyone credit and Don't count it per question
  (`spec.regrade { id: 'credit' | 'drop' }`; kept through edits). `status` regrades practice from the course rows and
  every try from its own record: tries record the questions right (`att.ok`, past tries `qs` and `ok`) from 2026-12-16;
  an older try uses the course's last answer to that question.
- **Preview as a student** (AP® courses, not free response): a button under Assign in the builder and in an
  assignment's ... menu. The teacher page leaves the assignment (and the teacher's own questions in it) in
  `levlprep_class_preview_v1` and opens the student link with `&preview=1`; the runner shows a band, keeps tries in
  memory, sends nothing and the course page records nothing.
- **Several classes with their own due dates**: each ticked class under Also assign to gets its own due date (late window
  kept the same length).
- **Partial credit**: not built. The questions that have parts already score each part: free response by rubric point,
  question sets one point per question. Multiple choice items have one answer. It needs a question type with several
  right answers (select all that apply) in the teacher's own questions first.
