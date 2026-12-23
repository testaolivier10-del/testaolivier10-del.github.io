# Coming back to unfinished work, and the student test fixes (2026-12-23)

Status file for the 20 fixes from the student test (owner: "build all of these including all the smaller issues").
Findings: Project doc `claude/levlprep-student-test-2026-12-23.md`.

## Unfinished practice sets
- One per course, in this browser: `<course>_set_run_v1` `{ v, at, q, label, mode, defer, ids, ans, left }`.
- `assets/open-work.js` (loaded only when needed) has the saved set, the cards and the exam reader. The AP® courses,
  Genetics and A&P hand it their session through `o.track` (`begin`, `answer`, `end`) in `hookApi.run`.
- Organic Chemistry saves its own richer record in the same key (`ochem/assets/practice-page.js`, `snapshot()` and
  `restore()` in `session-runner.js`), since its next question depends on the answers. NREMT keeps `nremt_inprogress_exam`.
- Reload: same question, answers kept. Leave and come back: Practice shows "Practice set in progress" with Resume and
  Discard. Starting another set replaces it. Not kept: a teacher's assignment (`la=`), a path stop (`ps=`, which
  `assets/path-run.js` resumes) and a retry of misses.
- The timer over a set is saved with it (`window.LevlSetClock`).

## Exams
- Course home and Practice show "Exam in progress" with time left and Resume (`exams.html?resume=1`) while one is open.
- One clock rule: the clock stops while the student is away, in every course. Organic Chemistry and NREMT ran on wall
  time before; both now save the moment of leaving (`savedAt`).
- A link tapped during an exam asks first and says the exam is saved.

## After the daily limit
- A set is filled from the free units, so 10 asked for is 10 served (`fillFree` in `practice-panel.js`, by the rule the
  engines serve by: `Core.locked(unit)`). The yellow line names the free part. Nothing free picked: the limit card.
- NREMT's card stands above the panel once Start is tapped with none left (it was inside a hidden form).

## Organic Chemistry
- "Every chapter" mixes chapters (`E.spread`): a first set takes at most two questions a chapter; later sets lean to weak
  concepts under a cap. Every other mode still stays inside the student's frontier.

## "I don't know"
- Beside Check in every course but NREMT (`LevlStudy.idk`; Organic Chemistry in `session-runner.js`): a miss, with the
  answer and explanation. Not in exams or lessons.

## Smaller
Free part named in the Practice header; banner hidden during a set on phones; NREMT exam timer in a slim bar on phones;
path setup opens on Pick a date and waits for one; "chapters" outside AP®; score card: "Where you're starting" and only
topics that moved, question numbers in NREMT and Organic Chemistry, one way back, level-up inside the card and confetti
from 80%; math in the "?" text of the calculus, precalculus and statistics tools; atom button moved off the answers;
Start visible on a 360 x 640 phone; spelling picks prefer the word that fits the rest of the search; a search naming a
course offers it; shorter text in the phone bar.
