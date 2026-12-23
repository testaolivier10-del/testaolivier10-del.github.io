# Teacher classes (status file)

Free response grading, the gradebook and grade settings changed on 2026-12-15: `docs/grading-2026-12.md` is newer than this
file wherever they differ (students turn in on the question page, not on join.html).

Free classes for teachers: a teacher makes a class for one course (the ten AP® courses, EMT (NREMT), organic
chemistry, A&P), students join with a code, the teacher assigns work and sees where every student struggles.
Research report and owner decisions: the Claude doc "LevlPrep Teacher Interface: Research Report"; approved look: the
"LevlPrep Teacher Mockups" artifact (2026-11-04), built with the real course styles (r3 band, dashboard design F,
path card).

## Status (2026-11-04)

- v1 is live (migration 2026-11b applied 2026-11-04).
- v2 is built and integrated on branch `teach-v2` (one PR, "Teacher classes v2", superseding #137 #139 #140 #141).
  Not merged, SQL 2026-11c/d/e NOT applied, Worker NOT deployed. Everything that needs the Worker or a new flag is
  off until the owner steps at the end of this file.
- Sample class without signing in: `/teach/?demo=1` (AP® Biology) and `/teach/?demo=1&course=nremt`; department
  view `/teach/?demo=1&dept=1`.

## Class readiness (2026-11-11, branch `class-ready`)

Owner asked for the email limit, Google sign-in, Class Premium and hide scores to be fixed before teacher outreach.
- **Join with Google first.** `join.js` opens sign-in with purpose `class` (`PURPOSE_SUB.class` in `assets/account.js`:
  "Use your school Google account"), and keeps the class code through Google's redirect (sessionStorage
  `levlprep_join_code_v1`, 15 minutes), which used to drop `?c=`. Settings, Join code tells teachers to ask for
  Continue with Google. A Google sign-in sends no email (the Resend limit) and is what Classroom matching needs.
- **Hide scores.** `classes.hide_scores` (migration `2026-11l-class-ready.sql`), set on Settings, Class details
  ("What students see") through `teach_update_class`; `class_mine` returns it; `class-view.js` then drops the average
  score tile and the scores on done work in My class. Teacher pages do not change. A student's own course pages
  (practice, dashboard) still show their own numbers.
- **Class Premium.** Price (owner: "research optimal pricing"; research in the Project doc
  `claude/levlprep-class-pricing.md`): $5 a student for the school year, at least 5 students ($25; was 10 until 2026-12-22), sold only once
  5 students have joined (counted by the Worker, so a student cannot pose as a class), never more than
  $99 a class; from 20 students the class gets all 40 seats. Over 40: the quote form. Table `class_premium` (one row
  per paid order; seats add up), `class_premium_until(user, course)`, and `my_premium()` now returns the later of a
  student's own pass and their class's cover, so the site, the vault and the free limits follow. Seats go to members
  in the order they joined; the owner and co-teachers are covered without a seat; an archived class covers no one.
  Worker `worker/src/class-premium.js`: `POST /class/premium/checkout` (a teacher of the class; the price is set by the
  Worker as an ad-hoc fixed price on one Polar product, `"class"` in `POLAR_PRODUCTS`), `order.paid` and
  `order.refunded` through `premium.js` (`isClassOrder`). The pass ends June 30, 2027 (Hawaii) for every course. The
  founding discount is not applied. Refunds: by email within 7 days (refund the order in Polar; the webhook removes
  the seats). No self-serve refund and no pass-ending email for class orders yet.
- Card: Settings, Class Premium and paperwork (`premiumCard()` in `teach.js`; its numbers `CP` must match
  `CLASS_PRICE` in the Worker).
- Tests: `scripts/test/class-ready-sql.test.mjs` (PGlite: seats, order of joining, refunds, own pass wins, hide
  scores), `scripts/test/worker-class-premium.test.mjs`.

Done 2026-11-11: PR #193 merged (Worker deployed); `2026-11l-class-ready.sql` applied and checked (class_premium with RLS
and no browser access, the four Worker-only functions granted to service_role only, `my_premium()` reads class
cover, hide_scores in `teach_update_class`, `teach_class_report` and `class_mine`); Polar product "LevlPrep Class
Premium" (private, `c979654e-d531-4aaa-aeff-e19f13fd4b21`) added as `"class"` to `POLAR_PRODUCTS` and deployed;
Google consent screen already In production (no verification needed); Supabase Auth rate limits for sign-ups and
sign-ins and for code verifications raised from 30 to 100 per 5 minutes per IP (a class shares one school IP);
emails stay 100 an hour. Still open: one test purchase with a 100% discount code.

Owner steps for this change, in order:
1. Merge the pull request (deploys the Worker; Class Premium checkout answers "not set up yet" until step 3).
2. Supabase SQL editor: run `scripts/sql/migrations/2026-11l-class-ready.sql` (idempotent). Until then the hide
   scores switch does not save and the teacher report has no `premium` field (the card shows as not bought).
3. Polar: make a one-time product "LevlPrep Class Premium" (any price; the Worker sets the real one), then add
   `"class":"<product id>"` to the Worker's `POLAR_PRODUCTS`. Buy once with a 100% discount code to check the seats
   arrive; the ad-hoc price call has not been tried against Polar yet.
4. Google Cloud console, project `levlprep-classroom`, Google Auth Platform, Audience: press "Publish app" (Testing
   to In production). Every scope is non-sensitive, so there is no review; in Testing only listed test users can
   connect and their connection expires after 7 days.
5. Supabase, Authentication, Rate Limits: raise emails per hour (the default is low for a class signing in at once).

## Trial and paid classes, exam tries, class work on every device (owner 2026-12-01)

Owner: free classes with free-plan limits break homework (a 20-question assignment stops at 15; a student's own
practice blocks the assignment), so teachers get a free trial and then pay, as IXL and Fiveable do.
- **Trial.** One per teacher (`teacher_trials`, migration `2026-12a-class-trial.sql`). Starts when one of their classes
  reaches 5 students (`class_student_count`, the teacher not counted; started from `class_join`) and runs 30 days.
  While it runs every student in that teacher's classes has Premium in the class's course (`class_premium_until`
  now also returns the owner's trial end, so `my_premium()`, the site and the vault follow).
- **After the trial.** `teach_save_assignment` refuses new work unless the class has Class Premium seats
  (`class_can_assign`); edits to existing work still save. The class, its results and every student's free account
  stay. Teacher pages show one line (`trialNote()` in `teach.js`): waiting (students so far), days left, or ended,
  with Get Class Premium; the Assign page shows the Class Premium card instead of the builder once it has ended.
  `teach_class_report` returns `class.trial` and `class.can_assign`. Pricing unchanged ($5 a student, $50 minimum,
  $99 cap). The landing and the Class Premium card say it.
- **Exam tries.** `spec.tries` (1 default, 2, 3, 5, 0 = no limit) and `spec.score` (`best` default, or `latest`),
  set in the builder for exams in every course. `LevlClassModel.status` counts only the first tries after the
  assignment opened and is done from the first finished one (a retake never makes it late). AP® runner:
  `attRetake` moves a finished try to `att.past` and starts fresh ("Take it again" on the start card while tries are
  left). Other courses: the exam history's first tries count; My class hides Try again once they are used.
- **Every device.** `class-student.js` registers `levlprep_class_att_v1`, `_done_v1`, `_hold_v1` (namespace `class`)
  and `<course>_picks_v1` for account sync, each with a record-by-record merge (fuller attempt, earliest done, first
  held pick). `class_push` merges into the stored summary (`class_merge_summary`), so a device that never saw an
  attempt cannot erase it.
- **Sync downloads** (site health): `assets/account.js` first reads only `updated_at`; when it is the version this
  browser last saw, nothing changed here and no key was registered since, the sync stops there. The 30-second timer
  skips hidden tabs. Measured before: about 276 full downloads a day per signed-in user.
- Tests: `class-trial-sql.test.mjs` (PGlite), `class-model.test.mjs` (tries), `account-sync.test.mjs` (quiet sync).

### Round two (owner 2026-12-02)

- **Trial work stays open.** Work assigned during the trial stays unlimited for students until its due date (or late
  date), even after the trial ends (`class_free_until`, migration `2026-12b-trial-work.sql`; `class_mine` adds
  `free_until` per assignment). `premium.js` `has()` honours it for a class link (`?la=` AP®, `?cw=` other courses,
  added by `class-student.js` `href()`), signed in only. The teacher sees "Due after your trial ends. Students can
  still finish this with no limits." under the Due cell.
- **Checkout on the page.** Class Premium opens Polar's embedded checkout over the teacher page
  (`LevlPremium.openCheckoutUrl`, loaded on demand), then polls `teach_class_report` until the seats appear.
- **Self-serve refund.** `POST /class/premium/refund` (`classPremiumRefund`): the class owner, the newest paid order,
  within 7 days, no email. `class_premium_state` returns `refundable_until` (migration `2026-12c-class-refund.sql`),
  which shows a two-click "Refund this purchase" button on the Class Premium card.
- **Ending email.** `runClassEnding` (every cron tick): 35 days before a paid class order ends (late May for June
  30), one email to the teacher who paid, unless a later order is queued or the class is archived; recorded in
  `class_premium.ending_reminded_at`.
- **Joining without Google (2026-12-23).** Join opens the same box as checkout (Google, or a six digit code by email, no
  password; `codeFirst()` in `account.js`), and says so when a school blocks Google sign-in.
- Open from this round (task list in the readiness doc): IT note,
  standard teacher tools in all 15 courses, every question type for teacher questions, Classroom/Canvas/Schoology
  tests, full live retest.

## Locked assignments, same questions, hand-picked questions (owner 2026-11-23)

Owner: an assignment's settings are locked for students; it opens on the work itself, not on the Practice page's
settings (that page is for studying on your own); timed work asks once more before the clock starts; a teacher
chooses whether everyone gets the same questions; a teacher can assign a hard concept inside a topic.

- **The bug behind it.** Since the Practice panel (2026-11-06) the AP® start card was drawn but hidden behind the
  panel, so every `practice.html?la=` link showed the settings. `practice-panel.js` `watch()` now adds `is-class` to
  the wrap while the card (`.lvr-card`) or its loading line is in the engine, which hides the panel
  (`practice-panel.css`). An assignment this device does not know still falls back to the regular page with a note.
- **No way into the settings.** "Practice on your own instead" is gone from the start card; "Not now" goes back to
  My class (`./#class`).
- **Second step for timed work only** (owner agreed: untimed practice stays one press). AP®: Start on the card turns
  into "Start the clock now?" with Start now / Not yet (`intro()` in `class-run.js`; not asked when the clock is
  already running). NREMT, ochem, A&P exams: the same question on the My class button (`data-lvx="sure"` in
  `class-view.js`), because their exams start as the page opens.
- **NREMT, ochem and A&P links start the work at once** (`LevlClassModel.href`, each page's `go=1` contract), with
  the teacher's count and every assigned topic: A&P `practice.html?go=1&from=new&topics=&n=`, review `from=missed`;
  ochem `practice.html?go=1&topics=&n=`, review `from=missed`; NREMT `practice.html?go=1&from=new&area=system:<area>&n=`;
  exams `exams.html?go=1&...`. New: `topics=` (comma list) in `practice-panel.js` `parseSet`/`runOpts` and in
  `ochem/assets/practice-page.js`. These courses still have no runner, so nothing stops a student from opening the
  Practice page by hand; the teacher's numbers come from the topics answered, as before.
- **Which questions** (`spec.controls.same`, `spec.controls.pick`; AP® courses, builder cell in Controls):
  Same for everyone / Different for each student / I'll pick them (practice only). Not chosen: same for required,
  timed or exam work, different for optional practice (`qmode()` in `teach.js`); an edited assignment keeps what it
  was saved with, so older assignments stay "different". Review and mastery are always each student's own.
  Runner: practice draws with `sameOrder(blocks, assignment id)`; an exam's draws run with `Math.random` swapped
  for `seedRnd(assignment id)` during `begin()` (every draw happens before the questions load); `pick` serves
  exactly the ticked bank questions (`pickBlocks`, a set's figure kept). Shuffle still changes the order per student.
- **Concepts inside a topic.** Questions carry no tag below the topic (the index's `st` is the stimulus, not a
  section), so "I'll pick them" is how a teacher targets one concept today: the builder lists the topic's
  questions and the count each topic has. Real concept tags would be a content job per course (ochem already has
  them for its own practice, `?concept=`).
- Also fixed: `CLASS_DIRS` in `site-chrome.js` left out `human-geography`, so an AP® Human Geography class never
  loaded the student side (My class, the summary push).
- Checks: `scripts/class-browser/assign-ap.py` (all twelve AP® courses), `assign-other.py`, `assign-builder.py`;
  unit tests in `class-run.test.mjs` and `class-model.test.mjs`. `run.py` and its two neighbours were already
  failing on main (they wait for the pre-panel setup form); they now press Start through the second step but are
  otherwise not repaired.
- Open: A&P or ochem review with nothing missed lands on the Practice page with "Nothing to redo right now"; NREMT
  practice still drills a whole area; same questions and hand-picking only on the AP® courses.

## Simplified pages (owner 2026-11-08)

Owner asked to simplify the teacher interface while keeping every feature, approved the mockup ("LevlPrep teacher
pages, simplified", https://claude.ai/artifact/3ojuisZySxXq63uRJpJHk1) and asked for it live. The live pages must look
and work like that mockup.
- Inner pages use the course inner tabs' short band (`sband()` in `teach.js`, `.tm-sb`), content pulled up over it
  (`.tm-body`). Only the signed-out landing keeps the big band (`band()`, `frame(..., true)`).
- Tidied 2026-12-22 (owner: "like the original just cleaned up", keep the colours; end of `teach.css`, scoped to
  `.t-app`): the header has no kicker, no current crumb, and its buttons at the right; rarely changed settings fold
  and the closed row says what they are set to (`fold()`, key kept open over redraws); one student has tabs
  Overview, Work, Settings and report; past due work on the class page folds when there are two or more.
- Tabs 7 to 5: Class, Assignments, Students, Live, Settings (+ Assign). Gradebook and AP® skills are views of Students
  (`#students/gradebook`, its Mastery side `#students/mastery`, `#students/skills`); old `#grades` and `#skills` links redirect.
- Class home: today list, mastery by unit; rail with Students to check on and Tell the class (posted ones folded).
  "Where the work stands" and the hero Assign/Gradebook buttons are gone (they repeated the Assignments tab and the
  tabs). Join code is a small card in the band.
- One assignment: action row Edit, Remind N students, Send grades, More (Print worksheet, Export CSV, Delete); views
  Students (with the integrity table and free-response scoring under it), Questions, Topics (`#a/<id>/questions`,
  `/topics`). `teach-integrations.js` `place()` moves its cards into slots: `#lvtSlotRemind`, `#lvtSlotGrades` (both
  in drop-down panels; a button shows only when its card is there and not hidden), `#lvtSlotFrq`.
- Questions (assignment and topic pages) fold to one line: stem, % wrong, flags, the wrong answer most picked.
- Assign: the student Practice panel's layout (`practice-panel.css`): kind tiles, the kind's settings, a summary with
  the title and one button. Topics and "your questions" are drop-downs of checkboxes that stay open while picking
  (`B.openMs`). Every earlier setting is kept.
- Student page: mastery and assignments, weakest topics and flags, then one card with accommodations, the family
  progress report (`LevlTeachIntegrations.student(ctx)`, moved here from Settings) and Remove from class.
- Settings: side menu, one section at a time (`#settings`, `/join`, `/class`, `/people`, `/connect` owner only,
  `/school`); `settings(ctx)` takes `part: 'connect' | 'school'`.

## Owner decisions (2026-11-04)

- Teachers free, no verification at launch. Students stay on the free tier with its limits unless the teacher buys
  Class Premium at a discount (checkout not built; the quote form and settings page say to email).
- Pilot AP® Biology; the code works for every course above. v2: "build all of that" (everything competitors have
  or teachers ask for).
- Teacher sees scores, mastery, completion, last active, misses, flags and the answers picked. No streaks, no minutes.
- Teacher entry: footer link and a line on Premium; nothing on the homepage (changed 2026-11-04: a "For teachers" header link and a homepage strip).
- Assignments: practice, review, mastery, exam, free response; required or optional; due dates, late window, chosen
  students. Parents are never emailed; reminders are only sent when the teacher presses Send.

## Files

- Database: `scripts/sql/migrations/2026-11b-classes.sql` (v1), `2026-11c-classes-v2.sql` (A1: co-teachers,
  announcements, mastery, teacher questions, submissions, live mode, departments, copy class),
  `2026-11d-classes-integrations.sql` (C: mail log, report links, Google and LTI links, quotes, FRQ scoring, purge),
  `2026-11e-classes-courses.sql` (B: course check accepts `nremt|ochem|anp`), `2026-11f-classes-google-ids.sql`
  (Google Classroom without Classroom emails: `class_google_matches`, `class_announce_take`,
  `class_ext_links.announced_at`). `schema.sql` carries all five, in that order, word for word apart from comments. Tables are reached only through functions; `teach_*` for teachers,
  `class_*` for students. Codes are 8 characters from pgcrypto; code lookups capped at 30 an hour per account;
  summaries at 120 KB.
- Model: `assets/class/class-model.js`: `COURSES` (flags `ap`, `frq`, `unitExams`, `unitWord`, `need`, `bank`), one
  reader per progress shape (`READ`), `summarize` (progress, mastery, picks, flags, exams, lessons, `done`, `att`),
  `status` (grading rules below), `curriculum`, `href`, bank lookups. NREMT topic map: `assets/class/nremt-map.js`
  (built by `scripts/build-class-maps.mjs`; rerun after an NREMT bank change, `--check` and the test fail otherwise).
- Student side: `assets/class/class-student.js`, lazy loaded by `assets/site-chrome.js` (`CLASS_DIRS`) on class
  course pages for signed-in visitors; pushes the summary (at most once a minute, only on change) and loads
  `assets/class/class-view.js` + `class-view.css` on the course home: a **Path | My class** switch under the band (My
  class only for a student in a class; opens on My class when something is due or a live session is open, else Path;
  last view kept in sessionStorage; addresses `#path`, `#class`, `#class/assign`, `#class/results`, `#class/info`).
  My class has a side menu: Overview (due, done, average score, next up, practice to strengthen, latest announcement,
  live link), Assignments (To do, Optional, Done, Missing as plain lists), Results (topic mastery with words, weak-topic
  practice card, finished work with scores) and Class info (what the teacher sees, leave class, join another). Scores and
  mastery only, no letter grade, no comparing students; "Practice to strengthen" never changes class numbers. All
  computed in the browser from `summarize` and `status`. Design spec: Design artifact "Class view" (2026-11). Join page: `join.html` +
  `assets/class/join.js` (also "Your classes" and sending FRQ drafts). Answer picks: one line in each course's
  question code writes `<course>_picks_v1`.
- Assignment runner (AP® courses): `assets/class/class-run.js` + `class-run.css`, fetched only when the address has
  `la=<assignment id>`; small hooks (`LA`, `CLS`, `classBoot`) in each AP® course's `practice.js` and `exams.js`.
- Teacher app: `teach/index.html` + `assets/class/teach.js` + `teach.css`. Hash routes: home, work, a/<id>, assign,
  students, s/<id>, grades, settings, topic/<id>, skills (AP® only), live, bank, print/<id>; `?dept=1` department.
  Sample data: `assets/class/teach-demo.js` (18 made-up students mid-term from real question ids, in memory).
- Integrations: `assets/class/teach-integrations.js` (cards on Settings and the assignment page),
  `assets/class/class-frq.js`, `assets/class/report.js`; pages `teach/report.html`, `teach/quote.html`,
  `teach/lms.html`, `teach/lti.html`, `teach/privacy-agreement.html`; Worker `worker/src/class-mail.js`,
  `class-google.js`, `class-lti.js`, `class-frq.js`. Live mode: `live.html` + `assets/class/live.js`.

## Contract between the parts

- `teach.js` loads `teach-integrations.js` and on Settings and each assignment page renders
  `LevlTeachIntegrations.settings(ctx)` / `.assignment(ctx)` (HTML) into its box, then calls `.wire(ctx)`. ctx:
  `{ where, demo, classId, cls, role, box, call, members: [{id, name}], rep, assignment }`; `rep` is the report the
  page already holds (members with summaries), so no second fetch. The integrations also accept ctx without `rep`
  (they then load `teach_class_report` through `ctx.call`). `role: 'co'` hides Google, LMS and grade passback.
- Assignment kinds: `practice`, `review`, `mastery` (`spec = { topics, target: 0.8, min: 10, qn }`; `qn` = questions
  per topic for full mastery, saved by the builder so the student's page and the teacher's agree), `exam`, `frq`.
- Controls (practice, review, mastery, exam; optional) in `spec.controls`: `{ timeLimit: minutes|null, shuffle,
  release: 'now'|'after_due'|'after_submit', questions: [teacher question ids] }`. `class_mine` returns
  `extra_time` per class (multiplier). Controls run only on the ten AP® courses for now; the builder says so for
  NREMT, ochem and A&P, whose students do the work on the course's usual pages.
- Student links (`class-student.js` `href`): every course uses `LevlClassModel.href` (table below; NREMT, ochem and
  A&P links changed 2026-11-23, see "Locked assignments"). On the AP®
  courses practice, review, mastery and exam links also carry `la=<id>`, and review and mastery go to
  `practice.html?la=<id>`. FRQ links and all NREMT, ochem and A&P links stay plain.
- Attempts on the student's device: `levlprep_class_att_v1 = { <aid>: { start, end, n, c, tabs, answers, graded } }`;
  `summarize` copies it into `summary.att` (40 newest, 60 answers each); `status` prefers it when
  `spec.controls.timeLimit` is set.
- Teacher questions: `class_questions` (teacher-owned, single choice). Students read them with
  `class_questions_for(p_assignment)`; `correct` and `why` only when answers may show (release `now` or missing, the
  student's due date with extra days passed, or submitted with `after_submit`). Picks go in once with
  `class_submit(p_assignment, p_picks)` (table `class_submissions`), which returns the keys when they may show.
- Live mode: `class_live` (one open session per class) and `class_live_answers`; teacher polls `teach_live_state`
  every 2 s, students `class_live_state`; no Realtime.

## Grading rules (`class-model.js` `status`)

- Practice: N answers in the assignment's topics since it opened. Review: questions missed at some point and redone
  since it opened (no answers at all is not done; answers with nothing to redo is done). Mastery: every listed topic
  at `target` with at least `min` answers in them since it opened; `doneAt` is when the target was first reached.
  Exam: a non-partial unit test of that unit, or a full exam. Free response: a score saved since it opened.
- Done after the due date: late inside the late window, missing when late work is not accepted or the window closed.
- The student's browser records when it first saw each assignment done (`levlprep_class_done_v1`), so a later redo
  never makes finished work late. Teacher numbers come from the student's own browser (by design, like the rest of
  the site's progress).

## What v2 adds

Teacher app (A1):
- Assign to several classes at once (same course, whole class). Copy a class (same order, assignments shifted by N
  days, new code, no students; teacher questions it uses are copied into the copier's bank).
- Announcements (5 newest to students). Mastery assignments. Exam controls in the builder; extra time per student
  (1, 1.25, 1.5, 2, 3).
- Teacher question bank (`#bank`), picked into assignments. Printable worksheet or test with versions A/B and an
  answer key (`#print/<id>`; single choice only, graph stimuli left out).
- AP® skill report and predicted score (`#skills`, AP® only): each unit's mastery weighted by the midpoint of its
  exam weight range over the units reached; under 20% is a 1, under 40% a 2, under 60% a 3, under 80% a 4, else a 5
  (whole numbers since 2026-12-22, the low end of the old ranges); under 30 answers gives none. Labelled "Estimate"
  and "Not a College Board score". `assets/teach-home.js` BANDS shows the sample class's own scores.
- Integrity: time used against limit times extra time and tab leaves, on the assignment page and in the gradebook.
- Live mode (`#live` projector view; students on `live.html`).
- Co-teachers by code: same rights minus deleting the class or assignments, removing students, archiving, sharing
  with the department and managing co-teachers. Department view (`?dept=1`): counts and averages only, no names.
- Fixed: the join page took 6-character codes while the database makes 8.

Course engines (A2, AP® courses):
- Start card and sticky strip (teacher, title, clock, tab leaves, mastery progress). Practice clock = timeLimit x
  extra_time, runs from the first Start, survives reloads, hands in at zero. Exams: the exam's own clock scaled to the
  limit; no pause in a class exam. Tab leaves counted while timed work runs.
- Held answers grade silently and stay out of `<course>_progress_v1` until release (`levlprep_class_hold_v1`);
  `after_due` shows "See your answers" after the due date. Mastery always gives feedback.
- Shuffle of question order (stimulus sets kept whole) and teacher options. Teacher questions are marked `own` and
  never enter progress, review, mastery or the free allowance.
- A failed load re-enables Start; a free-plan student who used the course's free exam is told so on the start card.

Other courses (B): NREMT, organic chemistry and A&P classes. Readers for `anp_progress_v1` (+ `anp_prefs_v1.examHistory`,
now written by `assets/apps/exams.js`), `nremt_mastery` / `nremt_exam100_*` / `nremt_cat_history` (topics from
the NREMT map: six areas as units, 25 topics, filed by each question's own area), ochem `ochem_items_v1` (new, written
by `diagnostic-engine.js applyResult`, 1500 newest) plus older misses from `ochem_mastery_v1`. Pick hooks in each.
`nremt:progress` fires once per finished session after the exam history is saved; `class-student.js` carries on
without topics if the NREMT map fails to load. No Skills tab, score band or AP® wording; no FRQ tile; NREMT has no
unit exams.

Links (`LevlClassModel.href`, relative to the course home; AP® links add `la=` as above):

| Course | Practice | Review | Exam |
| --- | --- | --- | --- |
| AP® | `practice.html?topic=` | `practice.html?la=` | `exams.html?unit=` / `?mode=full` |
| A&P | `practice.html?topic=` (first topic) | `review.html` | `exams.html?mode=system&chapter=` / `?mode=final` |
| Ochem | `practice.html?topic=&count=` | `practice.html?mode=mistakes` | `exams.html?kind=chapter&chapter=` / `?kind=final` |
| NREMT | `practice.html?system=<area>` (no sub-topic filter; the builder says so) | `review.html?start=review` | `exams.html` (full only) |

Integrations (C), all behind the Worker and flags:

| Item | What it does | Where |
| --- | --- | --- |
| Reminder emails | Teacher ticks missing / not started students and presses Send; Worker checks ownership, looks up addresses (teacher never sees them), plain text through Resend. 1 per student per 20 h, 200 a day per teacher, 60 per request; one-click stop link. | `worker/src/class-mail.js`, `class_mail_take` |
| Family progress report | Printable page (`?c=&s=`) and an expiring share link (1 to 30 days, SHA-256 stored, dies with the membership). No parent emails. | `teach/report.html`, `class_report_get` |
| Google Classroom | `CLASS_GOOGLE` (`"on"` in `wrangler.toml`). Non-sensitive scopes only, no app verification: `openid`, `email`, `classroom.courses.readonly`, `classroom.rosters.readonly`, `classroom.coursework.students`, `classroom.announcements` (no `classroom.profile.emails`, so Classroom gives no addresses). OAuth (refresh token AES-GCM under `CLASS_SECRET`), link a course, roster match by Google account id: a member matches when their Supabase `auth.identities` row (provider `google`) has `provider_id` (or `identity_data->>'sub'`) equal to the Classroom `userId` (`class_google_matches`, service role only; nothing about identities or emails reaches the browser). Matches are stored in `class_ext_members`; unmatched roster students are listed by name with a note that they join with the class code (no matching by name). "Post the join link in Classroom" creates a Classroom announcement (class name, `join.html?c=<code>`, one line of instructions), owner only, once per 10 minutes per class (`class_announce_take`), with a "Copy join link" fallback. No invite emails (the `invite` mail kind and its stop rows are left in the tables, no longer written). Post coursework; grade passback on Send, matched students only. | `worker/src/class-google.js` |
| Canvas / Schoology (LTI 1.3) | `CLASS_LTI`. OIDC login and launch (RS256, single-use nonce), deep linking, AGS score passback, Canvas JSON config, JWKS. Registrations start `pending`; the owner activates each from an emailed 14-day `/lti/activate` link. Not yet tried against a real Canvas or Schoology. | `worker/src/class-lti.js`, `teach/lms.html`, `teach/lti.html` |
| Quote / purchase order | Signed-in form, emailed to `CLASS_SALES_TO` (default hello@), receipt to the account. Polar only invoices paid orders, so POs are answered by email. | `teach/quote.html` |
| Privacy for districts + DPA | Data table, FERPA, COPPA (13+), retention, deletion, subprocessors; fillable DPA in the SDPC NDPA structure, marked unsigned. | `teach/privacy-agreement.html` |
| Teacher FRQ scoring | Student sends a draft from "Your classes"; teacher ticks rubric points and comments. AI first pass only with `FRQ_GRADER` on and a model in `CLASS_FRQ_PASSED_MODELS`, 60 a day per teacher, a suggestion the teacher must save. | `class_frq_*`, `teach_frq_*`, `worker/src/class-frq.js` |

The mail log, expired report links and used launch nonces are cleared hourly (`class_purge`, from the Worker cron).
Co-teachers may send reminders, make report links and score free responses; Google, LTI and grade passback stay with
the owner.

## Checks (integration of `teach-v2`, 2026-11-04)

- `node --test scripts/test/*.test.mjs` with `PGLITE` set: 2101 pass, 0 fail, 0 skipped (includes
  `class-model`, `class-run`, `classes-v2-sql` on PGlite, `worker-classes`, `sql-migration`).
- PGlite: `scripts/test/pglite/classes-integrations.mjs` 70 pass. From scratch, 11b -> 11c -> 11d -> 11e applies and
  re-applies cleanly, and `schema.sql` alone applies cleanly; both give the same 53 class functions (same bodies) and
  22 tables (same columns); a class can be made for apbio, nremt, ochem and anp and a bad course is refused.
- `build-class-maps`, `build-apcalc`, `build-apcalcbc` and every other `--check` in `scripts/ci-local.sh` (worker
  build, sitemap, weight, pricing) pass; `check-site` passes. Fixed here: the Premium FAQ line for the new courses was
  edited in `premium.html` only, now in `scripts/build-pricing.mjs`.
- Playwright (Chrome): `scripts/class-browser/run.py` 270 pass (all ten AP® courses), `held-resume-start.py` 39
  pass, `submit-card.py` 6 pass. Every teacher view, every assignment page and print view of `?demo=1`,
  `?demo=1&course=nremt` and `?demo=1&dept=1` at 1280 and 390 px: no page errors, no horizontal scroll, integration
  cards drawn on every assignment page. Student card on AP® Bio and Chem homes: `la=` links; on NREMT, ochem and
  A&P homes: plain links equal to `LevlClassModel.href`.
- Earlier per-stream reviews (no XSS or ownership holes; fixes in) are in the git history of the four branches.
- Classroom without emails (branch `classroom-no-emails`, 2026-11-04): `worker-classes` covers the exact scope list,
  matching by Google id (`provider_id` and `sub`; a same-named student is not matched), no email lookup, the
  announcement text and its 10-minute limit (given back when Google refuses), owner only; `sql-migration` checks 11f
  against `schema.sql` and its service-role grants. PGlite: `classes-integrations.mjs` 82 pass (11f grants, matches,
  announce limit); 11b -> 11f applies twice cleanly and `schema.sql` alone gives the same two functions and
  `class_ext_links` columns.

## Gaps (said in the UI or left out)
- PR #175 (card footnote overlap) is replaced by the My class view; the old "From your teacher" card is gone.

- Controls (time limits, shuffle, held answers, teacher questions) only on the AP® courses; FRQ assignments take no
  controls; teacher questions are single choice only, and in a full exam with calculator parts they sit in the
  no-calculator part.
- Print: no graph stimuli or non single-choice items.
- NREMT practice links drill a whole area; ochem has per-question history only from this change on; NREMT and ochem
  picks, `ochem_items_v1` and the NREMT map are per device; no skills report or score band outside AP®.
- LTI not yet tried on a real Canvas or Schoology. Class Premium: no self-serve refund, no ending email.
- Google Classroom matches only students who signed in to LevlPrep with Google (the account in the roster); a
  student who signed in with an emailed code shows as not matched and gets no Classroom grade. Not yet tried against
  a real Classroom course.

## Owner steps, in order

Done 2026-11-04: steps 1 and 2 (PR #142 merged, Worker deployed, 11c/11d/11e applied and checked: 53 functions,
24 tables, all RLS on, nothing granted to the browser on tables); step 3 Google part (project `levlprep-classroom`
under testaolivier10@gmail.com, Classroom API on, consent screen in Testing with the six scopes and the owner as test
user, Web client "LevlPrep Classroom", secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CLASS_SECRET` set,
`CLASS_GOOGLE = "owner"` in wrangler.toml). Left: try Connect Google Classroom, Search Console + Google verification,
LTI (step 4), DPA/SDPC (step 5).

1. Review and merge the PR "Teacher classes v2" into main. Merging also deploys the Worker (step 6); with no new
   secrets or flags set, every new Worker feature stays off, so this is safe. Do step 2 the same day: until then
   v2 teacher pages call functions that do not exist yet (they show errors, nothing breaks for students).
2. Supabase SQL editor, in this order: `scripts/sql/migrations/2026-11c-classes-v2.sql`, then
   `2026-11d-classes-integrations.sql`, then `2026-11e-classes-courses.sql`, then `2026-11f-classes-google-ids.sql`
   (2026-11b is already applied). Each is
   idempotent; rerunning is safe.
3. Worker secrets and flags (Cloudflare dashboard, Worker, Settings, Variables; or `wrangler secret put`):
   - `CLASS_SECRET` = `openssl rand -base64 48`. Reminders, report links and stop links need it plus the existing
     `RESEND_API_KEY` / `REMINDER_FROM`.
   - Google Classroom: signed in as testaolivier10@gmail.com, Google Cloud project `levlprep-classroom`; Google
     Classroom API enabled; OAuth consent screen (External) with exactly the scopes in `GC_SCOPES`: openid, email,
     classroom.courses.readonly, classroom.rosters.readonly, classroom.coursework.students,
     classroom.announcements (all non-sensitive, so no Google verification; done 2026-11-04). A Web OAuth client
     with redirect URI `https://api.levlprep.com/class/google/callback`. Secrets `GOOGLE_CLIENT_ID`,
     `GOOGLE_CLIENT_SECRET`. `CLASS_GOOGLE = "on"` is in `wrangler.toml`; it stays off until the secrets and
     `CLASS_SECRET` are set. Run `2026-11f-classes-google-ids.sql` (step 2) before teachers check a roster.
   - Optional: `CLASS_SALES_TO` if quotes should go somewhere other than hello@levlprep.com.
   - The AI first pass on FRQ scoring needs nothing extra: it follows `FRQ_GRADER` and the eval results.
4. LTI (Canvas / Schoology): `node scripts/lti-keygen.mjs` -> secret `LTI_PRIVATE_KEY`; `CLASS_LTI = "owner"`;
   try it on a Canvas where you can add a developer key (a school test instance or an Instructure sandbox); activate
   each school's registration from the emailed `/lti/activate` link after checking it with the school; then `"on"`.
5. DPA and SDPC: read and approve `teach/privacy-agreement.html` and the district privacy text; sign each school's
   DPA; list LevlPrep on the SDPC registry. When the first integration goes live, bump "Last updated" on
   `privacy.html` and `terms.html` together (check-site wants them equal). Decide Class Premium pricing for quotes.
6. Deploy the Worker: the merge in step 1 runs `.github/workflows/deploy-worker.yml`; check it succeeded in Actions
   (or run it by hand there) after the secrets in steps 3 and 4 are in. Flag changes in the dashboard take effect
   without a redeploy.
