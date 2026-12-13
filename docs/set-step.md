# Question sets one at a time, and centered sessions (owner 2026-12-12)

Status file. Owner: "some of them appear off centered" and "multiple questions about the same thing: see the table
and the question side by side but only one question at a time". Mockup approved: canvas page "Sets, Premium,
Account", artboard Practice-Sets.dc.html.

- Centered: `.cx-session` and the summary view now sit on the page's center line (`assets/course/study.css`); the
  column was 820 px and hugged the left edge of a 1084 px area.
- Sets: `assets/set-step.js`, loaded by `assets/course/study.js` on practice.html and review.html. In a session, a
  `.<course>-set` (11 AP® course prefixes; A&P has no sets) with 2+ questions gets the panel on the left, sticky
  under the header, and one question on the right: dots, "Question 2 of 5 about this data table", and "Next question"
  once the current one is answered. On a phone (under 860 px) the panel comes first and a bottom bar jumps between
  "See the table" and "Back to the question".
- Kept: every question type, flags, explanations, the count, End session, explanations-at-the-end mode. Exams and
  unit tests (exams.html) and printed worksheets keep every question of a set on one page (owner agreed with the
  recommendation for timed exams).

## NREMT practice layout and Review in one place (owner 2026-12-12)

- NREMT practice sessions use the shared flat layout: `sessionLayout(flat)` in `nremt/practice-engine.js` moves the
  progress row, jump numbers and End session into `.nr-bar` above a centered 820 px column (`#quizScreen.nr-flat`,
  rules at the end of `nremt/practice.css`). Timed and adaptive exams keep the rail with the timer.
- `nremt/review.html` is now only a redirect: a plain visit opens `practice.html?m=rev`; `go=1` / `start=spaced`
  open `practice.html?go=1&from=due` (domain and n kept); `mode=flagged` opens `?go=1&from=flagged`. Its levels
  chart and "From the tools" list were removed (owner 2026-12-13); tool misses still record in each tool.
- Review's "Questions from" offers Due for review and Flagged in every course (`practice-panel.js`, `A.flagged()`).
  BANK courses run flagged questions in place (`from=flagged`, `only: true` serves exact questions, not whole sets);
  Org Chem opens `practice.html?mode=flagged`; NREMT clicks its engine's flagged review. Flags never unflag
  themselves (open question to the owner).
- Org Chem still has its own `review.html` (Daily Rounds, Review debt); not part of this change.
