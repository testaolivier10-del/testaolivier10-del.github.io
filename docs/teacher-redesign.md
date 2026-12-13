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

12. **One topic** (owner 2026-12-02): round 10 in https://claude.ai/artifact/9hn39hwdHJWAcg48xDTW3D (`mk22.py`; history of
   rounds 4 to 9 in git log of this file). Band: crumbs, course, unit, period, topic title, "Assign practice on 2.3".
   Top box "% of answers right on 2.3" with three labelled parts: By idea (one bar per idea in the topic, coloured by
   score, a tick for other classes, the key on the label line), By student (split bar "8 under 50%", "5 at 50 to
   69%", "5 at 70%+"; on phones numbers in the bar and the labels as a key under it), By week (line chart, Period 3 and
   other classes dashed). No verdict heading, no summary sentence. Then one box with tabs: Questions missed (n) first,
   Students (n), Reteach with (n). Questions missed: most missed first, question, "flagged n" tag only when flagged, red
   bar, "x of y wrong"; opened = grey panel, "How the class answered" left, buttons right ("Assign <idea> practice to
   these n", "Who got it wrong (n)", "Show on screen"), one row per answer (letter, answer, bar, "x of 16"), the
   correct answer green (border, fill, letter, "Correct" tag, its explanation line), the most picked wrong answer red
   with the bank's why-it's-wrong line. Students: groups Under 50%, 50 to 69%, 70%+ each with one named button
   ("Assign 2.3 practice to these 8", "Assign 2.4 practice to these 5"), students in two columns lowest first reading
   down (one column on phones), name, bar, %; click a name for the student. Reteach with: three cards (Notes,
   Lesson, Video) with Show and Assign. Owner rules from this page, for every page: every Assign button names what it
   assigns; numbers must say what they measure through one heading, not extra sentences; no "Wrong ideas" grouping
   (banks are not tagged by misconception). Build notes: idea tags drive By idea and "<idea> practice" (fall back to
   "2.3 practice" when a question has no single idea); hide an idea with under about 10 answers.

13. **Live** (owner 2026-12-02, approved: option A and round 3 results; rounds: https://claude.ai/artifact/2mcTLFCyQG3bFyTGatSGT8 (`mk23.py`). Live today: start
   form (weakest topics / a topic / own questions, how many, single-choice note, "what students do"), then a framed
   screen: class, join address, Full screen, End; "n of m", topic, question, options; reveal shows % per option, the
   right one and why; "n of 18 answered" with the names of who answered; Reveal, Next, Finish. Research: Pear Deck
   keeps responses anonymous on the projector and names in a private teacher dashboard; Plickers shows names ticking
   as students answer and a graph without names; Desmos has anonymize and pause; Mazur's peer instruction: over 70%
   right explain and move on, 30 to 70% discuss and revote, under 30% reteach; Kahoot study: low-stakes game review
   was low anxiety, a minority find a live leaderboard stressful (no leaderboard proposed). All three: bigger question,
   2 by 2 answers, nothing shown before reveal, reveal like the one-topic panel, new "Talk it over, then vote again"
   (both votes shown), new results screen and "Last live" on start. A: count and dots, no names. B: projector shows
   question and count; the teacher's phone (private) shows answers so far, who has not answered, Reveal, Skip. C:
   names light up as students answer (never their pick), a Names switch. Round 2
   https://claude.ai/artifact/4KBRL5NvLNV2ULbiGQ1J78: owner wants it more fun but decided no leaderboard for now (stress);
   students answer on any device (top bar: "Join on any phone or laptop"); review page laid out as numbered steps (set
   it up, question open with A/B/C side by side, reveal, second vote, results) saying who sees each screen. Owner picked A and approved the rest; results were boring, so round 3
   https://claude.ai/artifact/U1DUjQQtdRBNdbkAsPETtp (`mk24.py`): new class recap on the projector after the last
   question (no names: class score ring, vs last live, biggest second-vote jump, everyone answered, question tiles,
   Finish); teacher results with the same summary, question tiles coloured by score with "up from n%", and Needs
   more practice (under 70%) with "Assign practice on these 3 to Period 3".
   Build notes: students answer on any device; the second vote opens the same question again and only stores both
   votes; the recap compares with the class's last live; no leaderboard (owner, for now).

14. **Your questions** (owner 2026-12-02, approved: layout A, round 2; round 1: https://claude.ai/artifact/68zQMwkfzwhnBrMnEraNDg
   (`mk25.py`). Live today: list of questions (topic, stem, choices with the right one), Edit, Delete; form on the right
   (topic, question, 2 to 6 choices with a radio for the right one, add a choice, why it's right, Add/Save, Cancel);
   lede with count, uses and privacy. Research: Wayground imports by pasting, spreadsheet, Google Form or document;
   Kahoot's creator has a question list on the left with duplicate and delete and a spreadsheet import; item-writing
   rules (Haladyna and Downing): choices of similar length, avoid "all of the above", avoid NOT. All three add: how
   each question did in the teacher's classes, grouping by topic with filters and search, Duplicate, writing tips only
   when triggered, What students see (A), Paste many with * before the right answer. A: list and editor side by side.
   B: edit in place. C: table and editor drawer. Owner picked A and asked for more question types, bulk upload and pictures:
   round 2 https://claude.ai/artifact/7ZY8DYz7P8GbPiPuUGsonz (`mk26.py`): Type buttons (Multiple choice, Select all with
   all-or-nothing or part credit, Typed answer with accepted answers, ignore capitals, small typos, number range, Free
   response hand graded with points and what a full answer includes, not in Live, True or false); Picture on any
   question with a description; type and picture tags plus a type filter in the list; Paste or upload (paste, or a
   spreadsheet from our template, problems named by row). Needs: image storage, new item types in the student player,
   free response in Answers to score.

15. **Print** (owner 2026-12-02, approved: option A, settings left and the page right; round 1: https://claude.ai/artifact/SDKfMH4p84iyQJViSRbfoN (`mk27.py`). Live today:
   questions (n), version A or B (question order), answer key on its own page (letter and why), own questions first,
   choices dealt per version, text and table stimuli only (no graphs), single choice only, Name and Date, Print, Back.
   Research: Canvas prints a blank quiz or a key, in medium, large or extra-large text; Brightspace and ExamView print
   several scrambled versions with a key each (ExamView up to 26, an answer strip, a version map); answer and bubble
   sheets (Gradescope, ExamView); large print is 16 to 18 pt (UW DO-IT, APH: 18 pt and up). All three: up to 4
   versions (questions and choices), every question type and pictures print (line for typed, box for free response),
   Large print (18 pt) for all or for students set on their student page, an answer sheet with circles and a version
   box, Save as PDF, preview exactly as printed. A: settings left, page right. B: settings bar, thumbnails of every
   page, one big. C: what to print for the class with copy counts (A to every other student, B to the rest, large
   print for 2, keys, answer sheets), Print all. Needs: a Large print student setting.

16. **Class settings** (owner 2026-12-02, approved: option A, side menu with current values, late work kept as shown; round 1: https://claude.ai/artifact/KHvnoZn12DvxW2AjPFykrf (`mk28.py`). Live
   today: side menu with Unit order (arrows, Set as now, Save order), Join code (copy link, show on screen, new code,
   Google tip), Class details (name, archive, delete, hide scores, copy class with date shift), Co-teachers and
   department (share toggle, department view), Google Classroom and LMS (owner only), Class Premium and paperwork.
   Research: Google Classroom settings are class details, general (invite codes: show, copy, reset, turn off; stream)
   and grading (categories, scale, visibility), and admins can set default grading for new classes; switches should
   save immediately and not sit with a Save button (NN/g, Primer, PatternFly). All three add: Students can join on/off,
   a Grades and what students see section (missing = 0, optional doesn't count, late work, students see scores, exam
   goal), new assignment defaults per kind, switches that save at once, archive and delete apart in red. A: side menu
   with each section's current value. B: one page with a jump list. C: overview cards with current values, Change
   opens the section. Late work credit is new and optional (no owner decision yet).

17. **Family progress report** (owner 2026-12-02, approved: option A, what needs doing first; teach/report.html, round 1: https://claude.ai/artifact/EXEF4zUuX65rAfvKwKCNvr
   (`mk29.py`). Live today: course, student, teacher's class, date, last studied; tiles (mastery %, x of y done,
   missing); mastery by unit with a note on how it is counted; assignments table (title, kind, optional, due, status,
   late, score, teacher comment); source line, link expiry, Print or save as PDF. Research: Kraft and Rogers 2015,
   weekly one-sentence teacher messages cut failure to earn credit from 15.8% to 9.3%, improvement messages most;
   Bergman and Chan, automated missing-work texts cut course failures about 38%; about 1 in 5 US students speaks
   another language at home, three quarters Spanish. All three: teacher's note at the top (typed when making the
   link), English | Espanol (not the teacher's words), plain words (% of recent answers right, Not yet), phone list
   instead of a table. A: what needs doing first. B: a short letter (needs doing, going well, to work on). C: numbers
   and a week-by-week chart against the class average.

18. **Department view** (owner 2026-12-02, approved: option B of round 3; /teach/?dept=1, round 3:
   https://claude.ai/artifact/HQ993eV3qygvaV1P6x2kQo, page `d3-b` in `mk32.py`; rounds 1-2 `mk30.py`, `mk31.py`;
   a round 4 with openable units was not wanted). One course at a time (course tabs); unit grid per class with an All
   classes row (class unit score = mean of the topics it has started, "4 of 10" when partial, the unit teaching now
   outlined, All classes needs two or more classes); the 3 lowest topics across the course, all classes together, with
   each class's number; Students and work (students by mastery under 50 / 50-69 / 70+, active this week, required work
   on time); short definitions; teachers, Copy the code, Leave; numbers only. Real topic numbers and names from
   `assets/path/<course>.json`. Screens looked at: Khan admin (course > class rows), IXL group-by (students per level),
   Wayground common assessment (average rows above classes). Open: names beside coloured class numbers invite some
   comparison of teachers; kept the names.

19. **Canvas and Schoology setup** (owner 2026-12-02, approved: option A, one checklist; teach/lms.html, round 1, 2026-12-02): https://claude.ai/artifact/9vuHfY5eDCK5xhvsQ9qBac
   (`mk33.py`). Reader: the school's LMS admin, often sent the page by a teacher. Questions: is this for me and what do
   teachers get; what to paste where; how to give LevlPrep the IDs and know it worked; what is shared. Research: vendor
   admin guides (Canva, Perusall, Sail, MATLAB Grader, ScreenPal, Packback, Amplify, OER Commons) all follow Admin >
   Developer Keys > + LTI Key, then install by Client ID; the clearest put each value in the step that uses it, pre-fill
   the LMS's fixed addresses, and end with a test step; weak ones make admins email IDs and wait. All three: "Not the
   LMS admin?" with copy and email, three cards for what teachers get, Canvas or Schoology picker, values with Copy in
   each step, a shorter form (Canvas address instead of token URL; test or beta issuer under a link), extras in closed
   sections. A: one checklist. B: form beside the steps. C: one step at a time, plus a status screen after saving
   (worker `POST /lti/platforms/mine` already returns pending or active; the page would need to call it). Found: the
   live save message says teachers can add LevlPrep now even while the registration waits for a check.

20. **Open from your LMS** (owner 2026-12-03, approved: option A, one list; teach/lti.html, round 1, 2026-12-02): https://claude.ai/artifact/6RP6dCDfK83oBNUGCDGfz6
   (`mk34.py`). Readers: a teacher inside Canvas picking LevlPrep work (signed in as me; which class and assignment;
   what students get, graded or not; what next), and a student opening it (right place; one thing to do). Research:
   Canvas assignment_selection deep linking (one resource per pick, students launch the returned URL); Edpuzzle shows
   details and an Assign button before returning; a common complaint is the wrong thing showing after Save; Safari
   blocks third-party cookies in frames, so new-tab is the standard fix. All three: signed-in line with Switch (new),
   Required or Optional with one line on scores (out of 100, only for students who open it from the LMS), "set the
   due date and press Save" (the deep link carries no date), site header and footer hidden in the frame, a new-tab link
   on sign-in screens, the LMS named (new: Worker must pass the platform name). A: one list with class buttons. B: two
   steps, the picked assignment opens with details. C: today's two menus plus a preview card. Shared screens: sign in,
   no class, no assignments, join first, sending, errors (server's reason shown), outside an LMS.


21. **Privacy for districts** (owner 2026-12-03: research and pick the best; teach/privacy-agreement.html, built
   directly on the page). Research: district reviewers ask first what is collected, who sees it, third parties and ads
   (1EdTech in EdWeek); checklists want a clear no-selling promise and no profiling (MOREnet); districts reuse signed
   NDPAs through Exhibit E (GovTech, SDPC registry); Khan Academy signs state NDPA versions. Built: a "For district
   reviewers" box at the top (the NDPA promise, Open the draft, Email us), contents as pills, At a glance as cards
   with the promises first, the data table as cards (labels per field) at every width, subprocessors as cards on
   phones. No legal wording changed. Reviewed independently.
22. **Class Premium quote** (owner 2026-12-03: pick the best; teach/quote.html, built directly). Research: most
   teachers don't need a quote (Byrdseed); a business office needs a quote before a PO, then vendor papers (Special
   Learning, Fiveable's document request form, Starfall). Built: the card price first ($5 a student per class, at
   least 10, never more than $99 for up to 40, until June 30, 2027; from `CP` in teach.js) with "Buy in your class's
   Settings"; when to use the form; a "Send me" list (written quote, data privacy agreement; sent as a line in notes);
   fields grouped; the Polar and purchase order text in a closed section. A W-9 option was left out (owner decision).

## In review

## Next

All pages are approved. Build them live (owner 2026-12-03: "make all live on the site"); see Build.

## Build (owner 2026-12-03)

Work on `teacher-redesign` (same code as main plus these docs and scripts), merge to main after each stage passes
`scripts/ci-local.sh` and an independent review. Each stage updates this section.

- Stage A, pages outside the teacher app: live on main 2026-12-03 (`62347e9fc`): privacy for districts, quote, LMS
  setup A (`assets/class/lms-page.css`, `lms.js`: picker, Canvas address builds the token URL, status from the save
  response), open from your LMS A (`lti-page.css`, `lti.js`; the Worker adds `&lms=Canvas|Schoology` to the launch
  fragment; Switch re-runs the picker for a new account; site menu and footer hidden in a frame). Left in Stage A:
  family report A (layout now; teacher note and Spanish need Stage C).
- Before merging: move `teach/_mock/` out of the repo folder (check-site reads it), run `node scripts/build-worker.mjs`
  after Worker edits, and run `node --test scripts/test/worker-*.test.mjs` (the deploy runs it; ci-local does not).
- Stage B, the teacher app (`assets/class/teach.js`) on today's data: landing, your classes, class home, assignments,
  one assignment, students, one student, gradebook, one topic, settings, print, department, your questions (list and
  editor), live (layout), exam readiness (what data exists today).
- Stage C, new features the approved pages need (each needs Worker or SQL work; migrations are the owner's step):
  first sign-in (title and names, several classes at once); needs across classes and assign to several classes;
  per-student more time, reopen and excuse; weekly overall history; score entry in the gradebook; exam readiness goal,
  history, all-students comparison and likely scores for every course; idea tags on questions; live on any device
  (join page, second vote, recap against the last live); question types (select all, typed, free response, true or
  false), pictures and paste/upload, with the student player; print versions and a Large print student setting;
  settings (joining on/off, grades section, defaults per kind, late work credit after an owner decision); family
  report teacher note and Spanish; LMS registration status on the setup page.

## Open for the owner

- The privacy policy and the district page list GitHub Pages as the host; levlprep.com is served by Cloudflare since
  2026-11-08 (GitHub Pages is the fallback). Both pages need the same fix; legal wording, so the owner's call.
- On the district page the "Why" column of two rows (progress summary, Google Classroom link) lists data, not a
  reason; the card labels make this visible. Rewording needs the owner.
- A W-9 on the quote page (sole proprietor: SSN or EIN). Left out until decided.
- Late work credit (settings): no decision yet.
- Approved mockups with known errors, fixed when built: Live recap "+7" should be "+10" (`mk24.py` hard-codes it);
  family report label "% of recent answers right" misdescribes mastery (build it as "Mastery" with its one-line meaning).

## Process (owner 2026-12-02)

For each page: research what other sites do well and where they are weak or missing something, so ours is
better, not a copy; report findings very simply; then build 3 mockups right away without waiting for a go.

## Mockup tooling

`scripts/teacher-redesign/shoot.mjs` serves the repo and screenshots pages with Playwright (per-shot text patches,
2x crops). `mk.py` to `mk17.py` write the mockup pages (they read each other from `/home/claude/shots/`; copy the folder there and run them in order) into `teach/_mock/` (not committed) on the real CSS.

## Stage B progress (2026-12-11)
Live: Your classes layout 1 (band with date and counts, "+ New class" and co-teach in dialogs, class cards with cover
strip, Open, Assign, Copy join link; department and archived as links; the needs box across classes waits for Stage
C), Class home "Leaner C" (join code box in the band, Post to the class in a dialog, What needs you today with red and
yellow dots, Assigned work table with a Done/Started/Not started key, one link to the unit by unit view) and the
Assignments tab (one box, tabs Open, Scheduled, Done, table with average and a ... menu), one assignment (bar with
key and "x% correct so far", Remind the n who haven't started, Edit, Send grades, ...; tabs Students and Questions,
not started first; the Grid view is not built yet) and the Students tab (sortable table, needs help first; phones show
Student, Required, Overall). Styles: `tw-*` at the end of `assets/class/teach.css`; tables turn into card rows under
700px. Gradebook and AP skills stay wide tables that scroll sideways on phones (like other gradebooks). Still to do in
Stage B: one assignment Grid view, one student, gradebook, one topic,
settings, print, department, your questions, live, exam readiness, family report.

## Class cards, option A (owner 2026-12-13)

Canvas "LevlPrep class cards" (claude.ai artifact SLx5umWmCPDaZPww9p4DT6). Each card on Your classes: the course cover
(`/assets/covers/<course>.svg`) with the course name in its colour and the class name; then students, a help chip
("N need help" or "All on track") and "Teaching <unit>"; Open class, Assign, and Copy join link as an icon button.
The chip and unit come from `classHealth()` in `assets/class/teach.js`: each class's report, one at a time, run
through `compute()` and `behind()` (the class home's own "falling behind" rule, uncapped), then the open state put back.
