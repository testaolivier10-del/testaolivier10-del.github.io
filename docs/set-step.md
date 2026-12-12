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
