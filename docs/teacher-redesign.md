# Teacher pages redesign (owner, from 2026-12-02)

Status file for going through every teacher page with the owner, one at a time: research how others do it, a
short proposal, mockups on the site's real CSS, owner approval. Nothing is built until the pages are approved;
then they are built together and the landing page's screenshots are captured from the final pages.

## The pages (28 screens)

Gallery of every screen as it was on 2026-12-02: https://claude.ai/artifact/LJwZvS7CUFB2RGLqGB2bpN
(signed-in teacher, trial day 9, "Period 3" AP Biology sample; captured from `/teach/?demo=1` with the sample
banner hidden).

## Approved

1. **Landing, signed out** (owner 2026-12-02): option "B with a dark top" in
   https://claude.ai/artifact/4YEKoUPbr9wFm1fLkjV23k (first tab). Dark band, "Know who's stuck before the test.",
   "Make a free class" and "Click around a sample class" (shown on phones too), a line of four facts (price, 15
   courses, Google Classroom, no ads), a viewer of five real screens with tabs, course covers, 3 steps, price and
   privacy cards, teacher questions, final button. Screens in the viewer are captured from the real pages by script
   (`scripts/teacher-redesign/`), recaptured after the other pages change. Canvas/Schoology and "your own
   questions" only claimed once true.
2. **First sign-in** (owner 2026-12-02): https://claude.ai/artifact/QQcsvEvBQGpBDpZGpE53Dt. Three steps with a
   stepper: About you (title Mr./Ms./Mx./Dr./none, first and last name, "Students will see: Ms. Rivera", school
   optional, the school-rules checkbox becomes a line under the button, agreement still recorded); Your first class
   (course covers to tap, several periods at once, "Make 2 classes", course unit order by default); Share the code
   (big code with a period switch, Copy link, Show on screen, Post to Google Classroom once tested; trial line; next
   steps: assign first practice, sample class, class page). Needs: a create-several-classes call and title/first/last
   name in the teacher profile (display name unchanged for students).

3. **Your classes** (owner 2026-12-02): layout 1 "Needs you first" in
   https://claude.ai/artifact/CPrTfGcui7dUFj5ntdHo5v. Band with date, class and student count, the trial line once,
   "Assign to several classes" and "+ New class". A dark "What needs you today" box across all classes (class tag,
   one bold line, its buttons; no grey line under each item, owner; hides when empty). Then one card per class: cover
   strip, course pill, name, students, next due with a done/started/not started bar, Open, Assign, Copy join link.
   Co-teach, department and archived classes as small links at the bottom. Needs: one call that gathers needs across
   classes, and assigning one piece of work to several classes. Later, maybe: a "This week" due-date list.

4. **Class home** (owner 2026-12-02): "Leaner C" in https://claude.ai/artifact/Xt1g31XqeKeCVzMCB2wMuF. Owner rule
   for every page: nothing the teacher already knows or rarely uses (no "last post", no fold buttons, no "now
   teaching", no "teacher" kicker). Band: crumbs, course, class name, student count, "Post to the class"; the join
   code in a small box on the right. Two sections only: "What needs you today" in a white box, a red dot for
   students falling behind and a yellow dot for things to look at, red first, one line and its buttons each, students
   to check on folded in as lines; "Assigned work" as a table (assignment, due, bar with a Done/Started/Not started
   key, done "x of y", not started count; the bar column hides on phones). One link at the bottom: "How the class is
   doing, unit by unit" (Students, Skills). Removed from home: the students box, mastery by unit, the open post box
   (past posts open from the button), weakest topics (only via the needs list or Skills).

5. **Assignments tab** (owner 2026-12-02): layout 2 "One box with tabs" in
   https://claude.ai/artifact/3JvbZAVSNU7XKtsJpChBgV. Band: crumbs, "AP Biology · Period 3", "Assignments", Assign
   work, Your questions (n); no summary line. One white box with tabs Open (n), Scheduled (n), Done (n). Open: due
   soonest first, no due date last. Table as on the class home (assignment with a small type word and an "Optional"
   tag only when optional, due, bar with key, "x of y" done and red not started as links to the students, average,
   a ... menu: Edit, Copy to another class, Print worksheet, Delete). Scheduled: opens, due, for. Done: was due, done,
   red missing, average. Phones: rows of title, then due, done, not started; bar and average hidden.

6. **One assignment** (owner 2026-12-02): the "New" tabs in https://claude.ai/artifact/L5kiDgH7LWfktfYoezfsxG.
   Band: crumbs, title, "Due Thu, Dec 3 · 20 questions", bar with Done/Started/Not started key and "x% correct so
   far", then "Remind the n who haven't started", Edit, ... (send grades, print, copy, export, delete); free response
   adds "Answers to score (n)" first. No number cards, no Topics tab, no "Required" or late date (in Edit). One white
   box, tabs Students (n) and Questions (n). Students has a List | Grid switch (owner's idea; remembered per teacher):
   List = table of student, progress bar with "x of 20 answered" / Not started (red) / Done, coloured score (green 80+,
   yellow 60 to 79, red under 60), finished; not started first, then started, then done by score; click a name for
   their answers. Grid = every student by every question (green right, red wrong, grey not answered), score, "Missed
   by" per column; scrolls sideways on phones. Questions = most missed first under topic headings, "n. question", one
   line "x of y wrong · most picked B", red bar with % wrong, "flagged as confusing" only when flagged; clicking opens
   the answer split and the names of who got it wrong (typed answers: the common wrong answers).

7. **Assign work** (owner 2026-12-02): option 2 "Two steps" in https://claude.ai/artifact/4QjqY8TfmQT6t8GhNRw3zr.
   Owner rule: no less flexibility; every setting of the old builder stays. Band: crumbs, "AP® Biology · Period 3",
   "Assign work", no lede. Stepper "1 What" / "2 When, who and settings". Step 1: five kind tiles with icon and one
   line; the course outline on the page (unit headers with "Whole unit", topic rows with a checkbox, question count and
   "Pick questions"; an opened topic shows its questions with Any skill, Any difficulty and Search filters, a "graph"
   tag on questions with a figure, "Show all n"; a part-ticked topic shows "3 of 20 picked"); under it "Class is weakest
   on 4.3. Use the 3 weakest topics" and "Add your own questions"; then Questions (how many, and where they come from)
   and Which questions (same, different, I'll pick); a bar with the summary and Next. Kind-only settings (mastery
   target and minimum, exam unit, tries, score that counts, the free response) live in step 1 for that kind. Step 2,
   all open, rows with the name left: When (Opens Now/Later, Due date and time, Late work, Counts Required/Optional),
   Who (Whole class/Choose students, Also assign to other periods with "Set dates for each class"), Settings (Time
   limit with the extra time note, Answers and explanations, Order, Tries, Next time "Start new practice assignments
   with these settings"), "Back to What"; right side: "Students will see" summary, Title, "Assign to Period 3", Cancel
   (no paragraph). New to build: single questions with skill and difficulty filters, dates for each class, defaults per
   kind, tries for every kind, and every control in all 15 courses.

8. **Students tab** (owner 2026-12-02): option 1 "Sortable table" in https://claude.ai/artifact/QEMavUNucDaYHxh2Xg7Bsj.
   Band: crumbs, "AP® Biology · Period 3", "Students", "18 students · 2 with missing work", Add students (join code)
   and ... (Export CSV). White box: List, Gradebook, AP® skills switch on the left, Sort (Needs help first, Name,
   Overall) on the right. Table with sortable headers: Student (small "Extra time" tag when set), Required work ("4 of
   5", red "· 1 missing"), Unit 4 (bar and % for the current unit), Overall (green 80+, yellow 60 to 79, red under 60),
   Last active (only when over 3 days, red). Default order: missing work, then not active over 3 days, then lowest
   overall. No grey lines under names, bars or numbers. Click a name for the student page. Phones: Student, Required
   work, Overall.

9. **One student** (owner 2026-12-02): option 1 "Tabs" in https://claude.ai/artifact/CGwH2sPbAEeLAy1ojumKCW. Band:
   crumbs, name, "67% overall · 2 of 5 required done · 1 missing" (missing in red), Assign to <name>, Family report,
   ...; previous and next student in the roster's needs-help order ("2 of 18"). A white "What needs you" box (red:
   missing work with Reopen for her and Excuse; yellow: weakest topic with Assign practice, a flagged question with
   Look at it). Then tabs Overview, Work, Settings. Overview: "Overall, week by week" line against the class average
   (dashed), "By unit" bars coloured by score with a tick for the class average and "Units 5 to 8 not started yet",
   weakest topics with "n of m wrong" in red and Assign practice. Work: table of assignment (kind under, Optional tag),
   due, status (Missing red, Not started, "13 of 20 answered", Done), score, ... (See her answers, Give her more time,
   Reopen, Excuse; for this student only). Settings: extra days, extra time, family report link length and Turn off her
   links, Remove from class. Gone: the five number cards, the bottom boxes' long text. Needs: per-student more time,
   reopen and excuse; a weekly overall history.

10. **Gradebook** (owner 2026-12-02): "New: Scores" and "New: Mastery" in https://claude.ai/artifact/SjWXgsc5Wf2Tx8Ht1VgB3A.
   Band: "Send n new grades to Google Classroom" (only what is new) and Export CSV. Box: List, Gradebook, AP® skills
   switch; Scores | Mastery switch, "Show open work" (off: only work already due), Sort (Lowest first default; first
   or last name for copying grades). Scores: names and average stick while columns scroll; columns grouped by unit,
   newest first, each unit with its average first; finished units fold to one column ("Show n" / "Fold"); each
   assignment header has title (two lines), due date and send status (✓ Sent, "n new to send", Not sent); class
   average row; cells are soft fills (green 80+, yellow 60 to 79, red under 60), Missing as a solid red cell counting
   as 0, Excused grey, a blue dot for late; click a cell to Reopen, Excuse, Enter a score or open the student. Mastery:
   students by unit (units done) and the current unit by topic (topics not started as one column), course mastery
   from all practice, lowest first.

11. **Exam readiness** (was AP® skills; owner 2026-12-02): option 1 "One page" in
   https://claude.ai/artifact/LwLkvQtkfm15cdAH3FrxQC. Every course gets it (AP: likely 1 to 5 scores and AP® skills;
   EMT: chance of passing and the five NREMT areas; ochem and A&P: their own topics). Band: "Exam readiness", lede "If
   the AP® Exam were today, from Units 1 to n. An estimate, not a College Board score." Box: List, Gradebook, Exam
   readiness switch; "Likely AP® scores" with "12 of 18 likely 3 or higher" and a split bar by score (1 to 5 colours);
   "3 or higher, week by week" line with the teacher's goal as a dashed line ("your goal 80% by May"). "Close to the
   next score": students a little practice could move up ("likely 2, close to 3", weakest skill, Assign practice).
   "AP® skills, weakest first": bar coloured by score, a tick for all LevlPrep students in the course, "below/above
   other classes by n points", Assign practice (uses the builder's skill filter). Needs: a goal setting, a weekly
   history, the all-students comparison, per-student likely score.

## In review

12. **One topic** (round 5, 2026-12-02, not approved): https://claude.ai/artifact/KHWhnTBdjB6UCxLbuQZ5qW
   (`mk17.py`; round 4 was `mk16.py`, https://claude.ai/artifact/9kv5i8S22mYj2c9WT9jzLE). Started fresh from research
   (IXL Trouble Spots, Eedi, AP Classroom, Khan, Wayground, Pear, Fiveable; dashboard reviews: show what to do, summary
   first then details; Wiliam: the page serves one decision, reteach or move on). All three: question headings, a
   verdict first, "Which part of 2.3?" bars with a tick for other classes, students shown once, every missed question
   kept as live (x of y wrong, most picked, flagged, answer split, who got it wrong). A: one page with a Wrong ideas |
   Every missed question switch. B: answer on top, problem left, who and reteach right. C: answer box then tabs
   (Wrong ideas, Students with the wrong idea each holds, Questions, Reteach with). Owner rejected earlier: a
   "plan for tomorrow", concept tiles. Owner picked C, then asked to cut every word that adds little and show every
   tab: round 6 https://claude.ai/artifact/BhtJAruVJrdgjfxWJ3GgNE (`mk18.py`): no sub-lines under headings, no headings
   inside tabs, short wrong-idea names, the wrong idea each student holds as a tag, tabs scroll sideways on phones. Round 7 https://claude.ai/artifact/N6ge5DLonzvu98nQScwHgP (`mk19.py`), owner:
   no verdict heading; fix unclear numbers without adding words: top box titled "% of answers right on 2.3" with By
   idea, By student ("8 under 50%"...), By week; right idea as one line under the answers (no green side box);
   names behind "Who got it wrong (n)". Round 8 https://claude.ai/artifact/ALb3DjCLsrXaLQeHASro4d (`mk20.py`): the open
   dropdown is a full-width grey panel, question and buttons on one line, one row per answer (letter, answer, bar,
   "x of 16"), correct answer with green border, fill, letter, "Correct" tag and the explanation inside its row; most
   picked wrong answer red. Phones: the student bar shows numbers with the labels as a key under it. Mockup lesson:
   sections in a shared grid need min-width:0 or one wide child (scrolling tabs) widens the whole page on phones. Round 9
   https://claude.ai/artifact/58TWN3sLD48CU2sZspDgZa (`mk21.py`), owner: Wrong ideas tab removed (same information as
   Questions missed); tabs Questions missed, Students, Reteach with. Every Assign button names what it assigns (owner
   rule for every page: "Assign cholesterol practice to these 10", "Assign 2.4 practice to these 5"). Most picked
   wrong answer shows the bank's why-it's-wrong line in red. Student groups named by score (Under 50%...). Round 10
   https://claude.ai/artifact/9hn39hwdHJWAcg48xDTW3D (`mk22.py`), layout polish: students in two columns per group (lowest
   first reading down, one column on phones), reteach as three cards, "How the class answered" left of the panel's
   buttons, the other-classes key on the By idea line, bar labels not italic.

## Next

One topic (approval), then live, question bank, print, settings, separate pages.

## Process (owner 2026-12-02)

For each page: research what other sites do well and where they are weak or missing something, so ours is
better, not a copy; report findings very simply; then build 3 mockups right away without waiting for a go.

## Mockup tooling

`scripts/teacher-redesign/shoot.mjs` serves the repo and screenshots pages with Playwright (per-shot text patches,
2x crops). `mk.py` to `mk17.py` write the mockup pages (they read each other from `/home/claude/shots/`; copy the folder there and run them in order) into `teach/_mock/` (not committed) on the real CSS.
