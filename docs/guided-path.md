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


## Path redesign (owner 2026-12-08, round 1 in review)
https://claude.ai/artifact/2Le8R4pD1tEbkXQPpki6bL (`scripts/path-redesign/mk36.py`; pages `<course>/_ph-*.html`, ignored
by git). One layout for all 15 homes, shown in AP Biology and NREMT. Reader questions: what do I do now; how far along
am I and am I on pace; what is next and can I go elsewhere. Research: Duolingo's 2022 path (a single path answered
"am I using it right?", but learners missed choosing and seeing their progress areas), Khan Academy Reimagined (course
progress summary; Path and List views; Start or Continue per unit), Brilliant (start where you want). Today's page:
every finished stop stays on the winding path, so Up next is far down; unit counts ("5 of 7 topics") ignore skills and
practice stops; NREMT sections are named after their first chapter. All three: Up next first (Continue, Already know
it?, Mark done), "N of 61 topics done" with a weekly pace from the exam date (new: path.js `pace()` gives minutes a
day only in cramming; a two-week buffer before the exam is an owner decision), exam weight and a bar per unit, NREMT
sections renamed (Foundations of EMS; Airway and patient assessment; Communication, medicines and medical
emergencies; Poisoning, behavioral emergencies and trauma; Trauma, environment, pregnancy, special patients and
operations), Your path and Edit path kept. A: the winding path with finished stops folded into one line. B: the open
unit as a checklist. C: a course strip to the exam date, then Up next and the next three stops. Independent review
fixed: NREMT has no unit tests, B's phone layout, a Path/List toggle (against the one-view decision), Mark done on
every Up next, phone order (path first), "Up next · lesson".

## Path rules (owner 2026-12-08, agreed before round 2 mockups)
Round 1 above was set aside: the owner wants how it works, what it shows and how it looks thought through first.
Agreed rules (owner answers in brackets where he changed or confirmed something):

Who it covers: AP students (alone, in a LevlPrep class, in a school class not on LevlPrep), NREMT (in a course, or
waiting to test), A&P and ochem (several class exams), crammers, students with no date; signed in or not, free or
Premium, phone or laptop.

1. Setup, three questions, each with "not sure", all skippable. (a) What are you studying for: an exam on a set date
   (AP date prefilled; NREMT date or "not booked yet" then "about when": within a month, 1 to 3 months, later); my
   class exams (A&P, ochem: add dates any time); my LevlPrep class (code; prefilled if joined); a school class not on
   LevlPrep (the unit it is on now, optional next test date); just learning (course order, no pace). (b) Time a week:
   1 to 2 h, 3 to 4, 5 or more, not sure (= 3 to 4). (c) Where to start: the beginning, or tick units covered.
   Skipped setup: course order, no pace, a small "Set your exam date" link. Exam under 3 weeks away: offers cramming
   (weakest first). Date passed: asks for a new date or "just reviewing". Signed out: saved on the device, joined to
   the account at sign in.
2. Starting check: optional, only for ticked units, 5 questions per unit. Right answers mark the topic "already know
   it" (done, still open); missed topics stay on the path; skipped check: ticked units count as done and their topics
   go into mixed reviews.
3. Stops and when each is done (never needs a passing score; Already know it / Mark done everywhere): Learn (lesson
   or notes: lesson finished, notes read to the end, or Mark done); Practice (one topic, every question answered);
   Mixed review (every question answered); Unit test, or Section check for NREMT (submitted); Full practice exam
   (submitted, even partly); Free response, AP only (submitted).
4. Length, shown on every stop ("about 12 min"): Practice 8 questions, Mixed review 12, Unit test about 20, full exam
   real length or a half version.
5. [Owner: one place only.] No separate "Today" box: the path itself is the one place that shows what to do now.
   How this week's share shows on the path is a design question for the mockups.
6. [Owner: follow the research.] Mixed reviews fixed in place (one every 4 Learn stops and one at each unit's end),
   smart inside: missed questions first, then topics untouched for 5 weeks, then a few from earlier units (spacing and
   interleaving research). First unit with nothing missed: reviews that unit.
7. [Owner: follow the research.] Full practice exams: AP three (halfway, then two in the last 4 weeks, 7 days apart);
   NREMT three in the last 4 weeks, 5 days apart; A&P and ochem a practice test 3 to 5 days before each class exam
   entered. Under 4 weeks left: fewer, still days apart. No date: halfway and end of course.
8. Last 4 weeks before the exam are Exam prep: mixed reviews of the weakest topics, the practice exams, and any topics
   not done, highest exam weight first.
9. Finished early: straight into Exam prep. No date: "Course complete" plus a weekly mixed review.
10. Pace source: LevlPrep class = the teacher's date per unit; school class not on LevlPrep = the unit given, at the
    usual pace, asking "still on Unit n?" every 2 weeks; exam date = new topics finished 4 weeks before, spread evenly;
    college class exams = each block's topics finished 5 days before that exam; no date = no pace.
11. Class pace and exam pace disagree: the class runs the path; one line if the exam pace says behind.
12. Ahead or behind: one line counted in Learn stops ("On pace", "2 topics ahead", "3 topics behind") and a marker on
    the path. 3 or more behind: a catch-up plan for the week (topics to go faster on, this week's target); nothing is
    deleted.
13. Time away: 7 or more days, the first stop is a 5-question warm-up on the last topics done; 30 or more days, also
    asks whether the date or class changed. No penalty, no "you missed X days".
14. Score on a stop: % right on that stop's questions as a color, strong 80%+, okay 55 to 79%, needs work under 55%;
    tap for the %. Notes only: done without a color (the interactive lesson's questions give a score). Redone: latest.
15. Scores do not fade; a topic untouched for 5 weeks gets "due for review" and goes into the next mixed review.
16. Wins: a check and a short line per stop; a summary card per unit; "Weekly goal met". No daily streak (broken
    streaks make students more likely to quit; Khan Academy retired its streak).
17. Missed days: nothing turns red; the pace line and plan update.
18. Class students can add their own stops; teacher stops are marked with the class name and cannot be removed.
19. Leaving a class keeps everything done and asks for an exam date; two classes in one course: pick which sets the
    path; each course has its own path.
20. AP: one exam date (prefilled), unit tests, free response stops, skills where first needed. NREMT: section checks,
    adaptive practice exams near the end, pace from "about when" if not booked. A&P and ochem: several exam dates,
    each block ends with a practice test 3 to 5 days before its exam; no dates, course order.
21. No stop is ever locked; a Premium lesson stop finishes with the free notes and practice. Free daily question
    limits still apply: the stop says so and keeps the place.
22. Study reminders (opt-in, as today) say what is left this week.
23. Saved to the account (new: today the path is on the device only); signed out it stays on the device and merges at
    sign in, done on either counts as done.
Also agreed (2026-12-08): every stop's finish line is completion, never mastery; work done outside the path counts;
a teacher sees who is ahead or behind on the class path.

## Path redesign round 2 (2026-12-08, in review)

Built on the "Path rules" above. Artifact `Wd5VBrrqL2zMKrfea9MUpv` ("Course path, round 2"); generator
`scripts/path-redesign/mk37.py` (mockups `bio/_pr-*.html`, `nremt/_pr-*.html`, not committed). Three designs: A one
winding path, B a list grouped by week, C units on the side plus the B list. Same in all: one place only (the next
stop is a big card on the path with Continue, Already know it?, Mark done), the Your path card (goal, ahead or
behind, topics done, pace that finishes new topics 4 weeks before the exam, this week's share), this week marked on
the path up to "This week's goal ends here", finished stops folded with the last two shown, a "Unit 2 starts" divider
when the week crosses a unit. Weekly goal: the pace rounded up (AP Biology 3.3 a week gives 4 topics, which also
closes 1 behind). Samples: AP Biology 5 of 61, 1 behind, 11 stops this week (about 2 h 40 min); NREMT 7 of 40,
planned Feb 20, 2 ahead, 12 stops (about 3 h 35 min). Independent review done; its fixes applied (unit divider,
NREMT review after chapter 12, planned date shown, three AP practice exams, phone layout).

## Path redesign round 3 (2026-12-08, in review)

Owner rejected round 2: too long and busy, too much text, top card too much, did not feel like a path. Round 3:
artifact `7bNs7bY1c6tormR3GmLQJF`, generator `scripts/path-redesign/mk38.py` (mockups `_p3-*.html`, not committed).
Changes: one stop per topic (lesson then 8 practice questions inside it), only the next stop has words (a bubble
with name, minutes, Start, Already know it?), a slim top line (exam date, ahead or behind, this week's topics as
bars; the pace math moves to Progress), finished stops folded into coloured dots, this week ringed in yellow up to
a dashed "End of this week's goal" line. A winding trail, B straight trail, C one line of dots per unit (whole
course on one screen). Mark done moves into the lesson and notes pages (decision to confirm with the owner).
Independent review done and its fixes applied.

## Course home round 4 (owner 2026-12-08: start over on the current layout; plan approved, in review)

Owner set aside rounds 2 and 3 (new layouts). Keep today's home (side column, winding path, unit list), clean it up,
and build in the plan he approved: setup (how are you using LevlPrep: class on LevlPrep, alongside a school class,
on my own with a date, just learning, not sure; time a week; where to start with an optional 5 question check; for
solo students, lesson first or questions first), every step skippable with Not sure; the plan (each topic comes back
3 times: its practice, a mixed review about a week later, again a few weeks later; review gap scaled to the time to
the exam; practice 8 questions, mixed review 12 after every 4 lessons and at unit end, unit test about 20, AP free
response; practice exams as in the Path rules; last 4 weeks exam prep); completion per stop; ahead or behind with an
"On pace is here" tag on the path; scores coloured on every done stop; this week ringed up to a goal line. Side
column must fit with no scroll of its own (today hub.css gives it overflow-y:auto); on phones it goes on top.
Artifact `UeN3yngPeRxYZv2g6R1WQA`; generator `scripts/path-redesign/mk39.py` (mockups `bio/_ph4-*.html`, not
committed; draws with a copy of path.js's track code). Independent review done and fixes applied. Open: whether
skills count toward "every 4 lessons" (the mockup counts them).
Round 4 owner edits (2026-12-08): simpler Up next card (stop, time, Continue, Already know it?; Mark done moves to
the end of lesson and notes pages) and Your path card (ahead or behind, exam date, this week bar). Tap any stop to go
straight to it, with a button press (the dot sinks). Tapping a yellow or red done stop opens a card with the score
and "Improve it" (8 questions on that topic, misses first); those labels also say "Improve". Unit headers get a
progress bar under "k of n topics" (owner liked it from round 2).
Owner decisions after round 4 (2026-12-08):
1. Lesson and practice stay two stops; the practice is always needed.
2. Follow the research on mixed reviews: proposed to place them by time, not by count (one at the end of each week's
   goal and one at each unit end; questions from topics about 1 week back and about 3 to 5 weeks back). Skills are
   topics like any other. Waiting on owner OK.
3. A stop's colour is a mastery score, not a test grade: built from every question answered on that topic anywhere
   (lesson, practice, reviews, tests, exams), can always reach 100%, goes up and down. Proposed model in the chat
   (recent answers weigh more, harder questions count more, repeats count less, 100% needs right answers on 2 or
   more separate days). Waiting on owner OK.
4. "Already know it?" runs a quick 3 question check first.
More owner answers (2026-12-08, late): 5 class mode as described, yes. 6 exam prep: "on pace" must include the prep
weeks; how long prep lasts follows research and depends on whether the student has been through everything. 7 catch-up
plan: dropped (owner: unnecessary; the ahead/behind line stays). 8 warm-up after time away: dropped for now (mixed
reviews already bring back older topics). 9 starting check: never forced; a student who says they covered units gets
an offer ("take a quick check to make sure"); covered topics count as done with no colour until answered. 10 wins:
yes. 12 A&P and ochem several exam dates: yes. 11 NREMT: explained again in the chat.
Owner answers (2026-12-09): free response stops: students self-score now; owner wants the AI grader for every Premium
student with no visible limit and little work or money for him (proposal in the chat and in docs/frq-grader.md).
Weeks start Monday; after the exam date "How did it go?" plus new date or just reviewing; signed out: one quiet
"Sign in to keep your path on every device" line. Agreed as proposed: open scrolled to Up next, one mastery number
everywhere (path, improve card, Progress), work outside the path counts, Premium lesson stops finish with free notes
and practice and daily limits keep the place, editing the plan keeps everything done, teachers see ahead/behind,
reminders say what is left this week, keyboard and screen reader support and reduced motion, path saved to the
account.
