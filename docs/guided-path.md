# Guided study path (status file)

Approved 2026-11-03: Olivier went through the clickable prototype on the real AP® Biology page
(https://claude.ai/artifact/RUMefAKiLoKZ2qG2VX7fdQ) and said "build it", for every course at once.
Decisions behind it are in the Project doc `levlprep-guided-path.md` and below.

## What it is
A personal path through a course, built from three quick questions, that only uses what the course already has
(notes, lessons, practice, review, exams). It is there to follow, never a lock: every unit stays open, and jumping
around never undoes anything.

## The three ways to study (first question)
1. **On my own.** The course order, a solid line. Start from the beginning or tick what you already know.
2. **Alongside a class.** The student says what the class is on. The path is: covered (done), the missing
   prerequisites, the class topic, a review, then faded stops marked "if your class follows the usual order".
3. **Cramming.** A class test (pick topics and a date) or the whole exam (weakest first). Ends on the date, then asks
   what is next.
Skipping the questions gives "on my own" from the beginning. Changing mode keeps everything.

**Class mode is off for now (owner, 2026-11-04):** it comes back once teacher classes exist. The setup offers only
"On my own" and "Cramming"; a saved class path loads as "on my own" (what it marked covered still counts as done).
The class code in path.js (anchor, prerequisites, picker, check-in) is kept, unused, for that return.

## Redesign (owner, 2026-11-04; design canvas https://claude.ai/artifact/1nEhGFgYb2XEX2bF3wCdd9)
- **Path page, one view** (no "this stretch / whole course" toggle). Left: title, a one-line meta with Change, the
  selected stop's card (Start, Already know it?, Mark done) and the course map: every unit with its topics as small
  numbered squares (S for a skill, a star for the unit test). Tapping a square scrolls the path to it and selects it.
  Sticky on desktop, stacked above the path on phones. Right: the whole course drawn as one winding path, a section
  per course unit: its topics in order (skills woven in), a practice set every 4 topics, a review, the unit test,
  and a full practice exam at the very end. Finished part solid in the course color, the rest gray dashes.
- A practice, review or test stop is done once marked, or once any later topic is done. The current stop is the
  first one not done. Stop keys: a topic's id, else `x:p<unit>-<n>`, `x:r<unit>`, `x:t<unit>`, `x:exam`.
- Cramming draws its own stops on the same path, as one section.
- **Home card:** before a path exists, "Create your personalized path" (the three questions as chips, Create my
  path, Open full path). After: "Up next" with Continue and Open full path over a small path of the last two stops
  done, the current one and the next three. No "you are here" label: the current stop is the large yellow one.
- Without a path, the Path page still draws the course-order path, with a "Create my path" card on top.

## The path is the course home (course redesign r4, owner 2026-11-05)
Decision 2 of `docs/course-redesign-r4.md` (mockups `docs/redesign-r4/mockups/Main` and `HomeReturning`). Every
course's `index.html` is the path; the Path tab and page go away.
- Layout (`scripts/lib/r3-home.mjs` `r3HomeMain`, used by every home builder): the cover band without buttons; two
  columns, the side column on the LEFT (Up next with Start/Continue, Already know it?, Mark done; Create your
  personalized path before a path exists, else Your path with the setup line, any banners and Change; Course
  progress, the selected stop's unit as numbered squares; Ways to study) and the path on the RIGHT, one `<details>`
  section per course unit with the header number, "Unit n · x to y% of the exam", name and "n topics" / "k of n
  topics" (skills are not counted as topics unless a unit has nothing else). Only the current stop's unit is open;
  others open on tap; "Show every unit" opens them all. Phone: the path first, the side cards after.
- First paint: `r3-home.mjs` `pathSkeleton()` writes the unit headers and the first stop from
  `assets/path/<key>.json`, so nothing jumps; an inline script hides the side cards' first paint (`.lp-ret`) for a
  returning student until path.js has drawn them. Without JavaScript each section links its first topic.
- `assets/course/path.js` `renderHome()` replaces the old Path page and home card: same state, stops and setup.
  `trackHTML()` draws one unit's stops into its section when it is open (`drawUnit`, on the `toggle` event and on
  resize). Tapping a stop selects it into the Up next card (scrolled into view when off screen); a square in Course
  progress opens its unit and scrolls to the stop. "Back to your path" links and the setup now go to the home.
- Styles: first paint in `assets/course/hub.css` (end of file), stops and the rest in `assets/course/path.css`.
- Below: Video lessons and Tools (tool cards without descriptions). Only for a visitor without this course's
  Premium (`LevlPremium.launched(k) && LevlPremium.has(k)` through `onChange`; premium.js is now loaded on every home):
  the 4 exam fact chips, the course's Premium card from `scripts/lib/pricing-section.mjs` `courseSection()` (moved
  out of `build-pricing.mjs`, which imports it, so premium.html and the home share one function; shown open), and
  the FAQ cut to 4 questions plus a link to About. The "In this course" list, the hero path card and the old
  Free/Premium plan cards are gone.
- `<dir>/path.html` is a redirect stub to the home (`scripts/build-path-pages.mjs`: script keeping query and hash,
  meta refresh, canonical, plain link).
- Left to Part A (chrome): removing the Path tab from `assets/site-chrome.js` (and its `mountPath` test for
  `path.html`, harmless now).

## Rules (so no student gets stuck)
- The class is the boss: the path never claims to know the teacher's next topic.
- One tap to re-center ("My class is on…", or any topic in the whole course view). Progress belongs to topics, not to
  places on the path, so re-centering costs nothing.
- The path asks instead of assuming: after the class topic is done, after a few days away, when the student opens a
  topic that is not on the path.
- Covered is not known: a "3 question check" can skip a stop; misses come back through Review as always.
- No dead ends: a Premium lesson stop shows that the notes and practice finish it for free ("Mark this stop done").
- No guilt: a missed day changes the pace line only.
- Wording follows the mode ("your class" only in class mode).

## Files
- `scripts/build-paths.mjs` writes `assets/path/<course>.json` for all 12 courses (`--check` in CI): units, topics in
  course order with their pages, free flags, prerequisites and search words. Sources, never copied by hand:
  - AP® courses: `<dir>/assets/<pfx>-curriculum.js` (order, free) and `docs/<ap>-dependency-map.json` (concepts).
  - A&P: `anatomy-physiology/assets/anp-curriculum.js`, `docs/anp-dependency-map.json`, free chapters from premium.js.
  - Ochem: `ochem/assets/curriculum.js` (topic `dependsOn`), free modules from premium.js.
  - NREMT: `nremt/assets/study-notes.json` chapters (no prerequisite map yet, so no "before this" stops).
- Prerequisites are derived, not written: topic B is a prerequisite of A when a concept taught in A depends on a
  concept taught in B, B comes earlier in the course, and B is not already implied by another prerequisite of A
  (transitive reduction). At most 3 per topic, with the concept that links them as the reason.
- `scripts/build-path-pages.mjs` writes `<dir>/path.html` for every course: since r4 a redirect to the course home.
- `assets/course/path.js` (`window.LevlPath`) and `assets/course/path.css`: the setup, the Path page (this stretch and
  whole course), the course home card, the end-of-page card on lessons and notes, and a small card at the end of each
  topic in the textbook (`renderBook`, `.lp-secend`: Mark done while it is to do, Done and Continue once done; NREMT
  after a chapter's last section). Loaded lazily by `assets/site-chrome.js` (`mountPath`) on the Path page and course
  home, and on lessons, notes, `learn.html` and NREMT `study-notes.html` once a path exists, so no page needs a new tag.
- Read vs Interactive (consistency audit 2026-11, section A): `assets/course/read-toggle.js` puts the switch on the
  textbook, every notes page and every lesson, and the "← Previous topic" / "Next topic →" strip (`.rt-end`) at the
  end of each textbook topic; the path card goes in that strip. A student who chose Read
  (`levl_book_mode_<dir>.mode === 'read'`) is sent by the path to `learn.html#<topic>` (NREMT
  `study-notes.html#chapter-N`). A locked lesson is never remembered or opened on its own: the book scripts mark it
  `data-lesson-premium` from the course's own lock rule, and the textbook pages load premium.js for that.
- Shared labels: "Mark done" / "Done" (path cards, ochem's textbook toggle), "← Previous topic" / "Next topic →"
  (notes pages and textbook), "Next lesson →" (end of a lesson; ochem and NREMT lessons gained it).
- Mark done on the path fires `levl:pathchange`; the textbook rails (`*-toc.js`, ochem `textbook.js`) tick a topic
  done when the course or the path has it done, so done looks the same in every view.
- `assets/site-chrome.js`: the Path tab after Home in every course's tabs and the phone bar.
- State: `<storagePrefix>path_v1` per course (`{ v:1, mode, anchor, covered:{}, done:{}, cram, seen }`). On this
  device only, like the exam date (`<course>_exam_date`, which the path reads and writes). Lessons and answers come
  from each course's own progress, which syncs as before, so what a student finishes shows on every device.

## Stretches
A stretch (now: one section of the path) is one course unit in course order. AP® skills units are spread through the year, so their topics belong to
the course unit they sit in (`courseUnits()` and `stretchOf()` in path.js); before 2026-11-04 the path showed a whole
skills unit as the stretch (owner report: AP® Bio started on every stats skill after 1.1).

## Done means
A topic stop is done when the course records its lesson as finished (AP® and A&P `lessons`, ochem
`ochem_progress[id].completed` or `ochem_textbook_read`, NREMT `nremt_lessons_v1`: any lesson of that chapter;
`courseDone()` covers NREMT since 2026-11-04), or the student marked it done (passed the check, "I already know
this", or "Mark done" on a path card, in a lesson, notes page or the textbook). Practice answers do not move the path
(the Path page says so in its note line). The textbook rails show the same done set.

## Checks
- CI: `build-paths.mjs --check` and `build-path-pages.mjs --check` (checks.yml and scripts/ci-local.sh).
- The shared `/assets` budget went 341 -> 341.5 for the tab and loader in site-chrome.js (scripts/check-weight.mjs).
- Clicked through on every course (2026-11-03): Path page, setup in each mode, whole course view, home card, a
  notes page's end card, mark done, cramming with searched topics, the check-in after 5 days away, phone width
  (390px, no sideways scroll) and dark mode.

## Open
- NREMT has no prerequisite map; its class mode re-centers but adds no "before this" stops.
- Ochem has no per-topic accuracy, so cramming orders its topics by course order.
- The prototype's Learn tab merge into the whole-course view is left for later (owner to decide).

- 2026-11-06: Your path offers the AP® day by day cram plan (cram.html) from about 7 weeks before the exam and in
  exam review, and the phone's sticky button names the next stop (`paintSticky`). See docs/course-redesign-r4.md.

## Home "Your path" card is one button (owner, 2026-11-24, canvas Version C)
The old card ("Your path / On my own / Change") read like a label, and a student who skipped setup saw it without
ever having made a path. Now the whole card is one button that opens the setup (`#lpSetup` in `renderHome`,
`assets/course/path.js`; look in `assets/course/path.css`): before a path exists a navy "Make your path / Pick how you
are studying" card with a gold arrow; after, a white "Your path" card with the summary line ("Course order · Exam
Mar 14", plus the pace when there is one) and "Edit path ›". The day by day cram link and the banners sit under it.

## The end of an interactive lesson is one button (owner, 2026-11-24)
Under each step a lesson shows only Continue. The path card (`#lpEnd`) is no longer drawn on lesson pages (it stays
on notes pages; the textbook's section cards are unchanged). On the last step the lesson's own next button is the one
way on: with a path, `lessonNext` in `assets/course/path.js` points it at the path's next stop and names it ("Next:
Bond polarity"); without one it is the next lesson in course order. NREMT keeps its own Next lesson (a chapter holds
several lessons). Organic Chemistry: the engine's done box is "Lesson done" plus that one button and the tool
suggestion (`ochem/assets/lesson-engine.js`), the "Next lesson" line under every step is gone
(`assets/course/read-toggle.js`), and the Read / Builds on / Leads to rows are hidden on lesson pages in
`assets/course/r3-reading.css` (still in the HTML for the notes link check and `build-leads-to.mjs`; mechanism pages
keep them). A&P: the extra next-step box after "Lesson complete" is gone. AP lessons keep the share row and the
"Question set for this topic" link under the step (not decided yet).


## Built (2026-12-11, owner: build the approved course home in the most usage friendly way)
Live in `assets/course/path.js`, `path.css`, `hub.css`: side column fits with no scroll of its own and sits on top on
phones; Practice, Review, Exams as one row; Your path card (ahead or behind pill, exam date, this week bar, Edit);
Up next card shows minutes; a practice stop after each lesson (AP and A&P, done at 8 answers on the topic), a mixed
review after each week's goal worth of topics and at every unit end, unit test, free response (AP), a halfway practice
exam (AP) and 2 (AP), 3 (NREMT) or 1 practice exams at the end; mastery per topic (`mastery()`: latest answer per
question, harder ones weigh more, full credit at 6 questions, 100% needs 2 separate days) colours done stops with
their % and "Improve"; tap any stop to go there (press animation, reduced motion respected); a yellow or red stop
opens the improve card; "On pace is here" tag and this week's ring up to a goal line; unit headers have a bar; the
"missed a few days" banner and minutes a day are gone. Pace: state keeps `made`, `base`, `wk` (Monday week, goal).
Not built yet: new setup questions, starting check offer, Mark done moved to lesson pages, class mode on teacher
dates, wins, saving the path to the account, A&P and ochem class exam dates.
2026-12-11 later: setup asks "How are you using LevlPrep?" (alongside my class, on my own for the exam, just learning,
not sure), where to start (with Not sure), the deadline, time a week (sets the weekly goal when there is no date) and,
on my own, lesson first or questions first (`S.style = 'q'` sends Continue to practice until the topic has answers).
After ticking covered units an optional "Take a quick check" offer opens. Mark done left the Up next card (it is at
the end of every lesson and notes page). Progress uses the same mastery formula (dash-ap.js); Strong is 80% and up.
Cramming is no longer offered in setup (exam prep is part of the plan); paths already in cram mode keep working.
2026-12-11 later: the path syncs to the account (`registerNamespace(KEY + '_path', [SK, EXAM_KEY])`, default merge:
done and covered union, reload on `levlprep:synced`); a quiet "Sign in to keep your path on every device" line for
signed-out students; small wins as toasts (weekly goal, each finished unit; existing finished units are acked
silently on first load); after the exam date a "How did it go?" banner with Pick a new date or Just reviewing.
2026-12-11 later: class mode on LevlPrep classes: when `LevlClassStudent.list()` has a class for the course, the pace
pill follows the teacher's current unit (topics before it are "on pace"), the card names the class, and assigned topics
still to do say "Class · due <date>". The path redraws once the class list arrives after sign-in.
2026-12-11 later: A&P and ochem ask for up to 4 class exam dates (`S.exams`); the last sets the pace, and from 7 days
before each one a "Practice test: your exam <date>" stop sits right after Up next. The "Switch to exam review?" banner
no longer shows for students on their own (exam prep is part of the plan).

## Path stops that run themselves (2026-12-12)

Practice and mixed review stops open their exact questions with no setup, and keep your place: see `docs/path-run.md`.
The colour key now sits inside the "Your path" header card, and the handwritten "jump anywhere" line was removed (owner).

## One path for every course (owner 2026-12-13)

Every course's path works the same, apart from what a course does not have (free response is AP® only).
- A "Practice: <topic>" stop follows every lesson in every course (`perT = !!D.practice`). AP® and A&P run the
  exact questions (path-run); NREMT and Org Chem run their own Practice from the address (path-run lite).
- Every topic node shows the lesson icon; the number stays in the title.
- Unit tests and exams are the Exams tab's own exams, started at once with the settings that fit; no premade tests
  (`unitTestUrl`, `examUrl` in path.js): AP® `exams.html?go=1&mode=unit&unit=&len=20&timing=std`, A&P unit quiz
  `mode=unit&chapter=`, Org Chem chapter test `kind=chapter&chapter=&len=20&timing=std`; finals AP® `mode=full`,
  NREMT `exam=full`, Org Chem `kind=final`, A&P a 50-question custom exam over every chapter. NREMT's Exams tab has
  only the full exam, so its path has no unit tests. The AP® `unit-tests/` pages are no longer on the path.

## No cram kit; cramming is a path choice (owner 2026-12-14)

The day by day cram kit is gone. Each AP® course's cram.html only redirects to `index.html#cram`, which opens the
path setup with "Cramming for a test" picked (a fifth answer to "How are you using LevlPrep?", every course). It
asks class test or the exam (and for a class test which topics and when) and builds the cram path: weakest topics
first, mixed sets, timed practice, then test day. `review` and `cram` are out of every course's `data/pages.json`
(the builders no longer write those pages; their hand-made redirects stay), the path has no cram link, the Exam
tab has no cram line, and the exam date cell shows in every course's Exam settings.

## Short path and All topics (owner 2026-12-27)

Why: in session recordings visitors opened the unit cards on the course home looking for a topic, and got the winding
path instead of a list. Approved on a mockup (Project doc levlprep-path-topics-mockup-2026-12-27); live in every course.
- Path: no unit cards. One trail: the last finished stop, the current one and the next four (`drawTrail` in path.js).
  "See full path" draws every stop with a label where each unit starts; "Change where you start" opens the setup.
- The header says "Unit 5 of 8 · Heredity" and "Your path" (no course name, no exam percentage). Once a path is made,
  Edit, pace, exam date and the weekly bar sit in it (`#lpMine`); the separate "Your path" card is gone. The colour key
  and the sign-in line sit under the trail.
- All topics (`#topics`; `topicList` in scripts/lib/r3-home.mjs paints it first, `renderTopics` in path.js redraws it with
  progress): units left, topics right, full width; a list that opens in place under 760px. A row is only the topic's
  name and opens the textbook there (`bookUrl`), which has the Read | Interactive switch and the practice button. The
  first paint has every unit but only the first one's topics (page budgets), linked to the notes pages.
- "Find a topic" jumps there: in the path's header, and in the Up next card under 900px.
- Notes pages: "Practice this lesson" now opens that topic's practice (it opened the lesson); the side card's link to
  the lesson is called "Interactive lesson" (scripts/lib/r3-reading.mjs).
- Watch: events `topic_find`, `topics_unit`, `topic_open`, `path_full`; before this, 1 of about 44 course home visits in
  30 days went on to Learn.
