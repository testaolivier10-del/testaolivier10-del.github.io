# Coming back to an unfinished exam

Owner decision (2026-12-14): a student who leaves an exam can come back to it. The weekly numbers showed students
leaving exams, and on twelve pages everything they had answered was lost (and for a free student, the one free exam).

## Where

- Eleven AP® exam pages (`<course>/assets/pages/exams.js`; Calculus BC runs Calculus AB's file) and
  `anatomy-physiology/assets/apps/exams.js`, all through one lazy file, `assets/course/exam-save.js`.
- Organic Chemistry (`ochem/assets/exams-page.js`) and NREMT (`nremt/practice-engine.js`) had their own before this.

## How it behaves

- The exam is saved in this browser while it runs: after every tap or typed word, every five seconds, and when the
  page is left. Key `<course>_exam_run_v1` (cleared with the rest of a course's progress, not synced to other devices).
- The Exams page then shows a card above the setup: the exam's name, how many are answered, the time left, **Resume
  exam** and **Discard** (which asks first, and says so when it was the free exam). Start waits until one is chosen.
- Resume goes back to the same question, section and part, with the clock where it stopped (like Pause; every
  course since 2026-12-23, docs/open-work.md), answers locked as they were, typed free responses and checked rubric
  points in place. An option picked but not locked in is not kept.
- The free exam is used once, when the exam starts. Resuming never uses it again and never shows the Premium gate.
- With Premium, an exam left before its first answer is not kept.
- A question that has left the bank since is dropped; if none load, the card says so and keeps the exam.
- A teacher's assignment (`?la=`) never loads or saves any of this.
- If the file does not load, the page works as it did before, with the browser's "leave this page?" warning.
- Event `exam-resume` {course, kind, at, of, hours away}; compare with `exam-quit`.

## Adding a course

Copy the block under "boot" in any `exams.js` (`saver()`), the `SV` lines in `freeExamHtml`, `refresh`, `renderSetup`,
`guard` and `go`. `scripts/test/exam-save.test.mjs` checks all of them on every page.

## Path setup answer (same change)

`path_made` now also carries `use`: `class`, `self`, `learn`, `cram` or `unsure`, the exact answer to "How are you
using LevlPrep?" (before, `learn` and `unsure` were recorded as `self`).
