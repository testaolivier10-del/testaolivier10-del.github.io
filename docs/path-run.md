# Path stops that run themselves (owner 2026-12-12)

Status file. Owner: "do 1. make sure you can exit and resume whenever"; mockup approved ("yep thats good"):
canvas "LevlPrep design review mockups", page "Path stops", artboard Path-Run.dc.html.

## What it does
- A practice stop (8 questions on one topic) or a mixed review stop (12 questions on the unit's topics so far) opens
  `practice.html?go=1&ps=<stop id>&topics=<ids>&n=<count>&kind=practice|review&pt=<title>` (AP® and A&P only;
  `assets/course/path.js` `runUrl`). No setup: the questions start at once.
- A navy path bar replaces the page band: back to the path, the stop's name, "a of n", Exit (keeps your place).
- The questions are drawn once (seeded by the stop id, whole stimulus sets kept together) and kept in
  `levlprep_pathrun_v1` `{ "<course key>|<stop id>": { ids, ans, n, title, start, end } }`. Leaving and coming back
  resumes the same questions at the first one not answered ("Questions 1 to 3 saved. Picking up at question 4.").
- Every answer is still recorded by the course (`LevlPremium.noteAnswer`, which `assets/path-run.js` wraps only to
  count). At the last answer the stop is marked done in `<course key>_path_v1` `.done` and a "Stop done" bar offers
  "Next stop" (`index.html#next`: path.js opens the stop that is up) and "Back to path".
- On the path: a started stop says "In progress · a of n"; the Up next card says "Resume · a of n done" with Resume.
- Free response stops open `frq.html?go=1&unit=<unit id>`. NREMT and Org Chem keep their own review links; unit tests
  and practice exams open their pages as before.

## Files
`assets/path-run.js` (lazy, outside the `assets/course` weight budget; started from `practice-panel.js` when `ps=`
is in the address), `assets/course/path.js` (`runUrl`, `prog`, `goNext`, review stops carry `tids`), the AP® engines'
`goSteps` (`o.only`: a stop's exact questions, not the whole set they belong to).

## Improve it (owner 2026-12-13)

A topic's "Improve it" button on the path starts its 8 questions straight away (AP® and A&P): `ps=imp:<topic>`.
assets/path-run.js treats `imp:` runs as extra practice: the done bar says "Practice done" with Back to path, and no
path stop is ticked off. NREMT and Org Chem still open their own Practice for the topic.

## NREMT and Org Chem stops, and no review pages (owner 2026-12-13)

- Practice and mixed review stops in NREMT and Org Chem run themselves too, through each course's own go=1 start:
  NREMT `practice.html?go=1&area=system:<area>&n=8` (a chapter practises its topic area, `NR_AREA` in path.js;
  chapters 5 to 8 and mixed reviews take the exam mix), Org Chem `practice.html?go=1&topics=<ids>&n=8`
  (reviews add `from=studied`). With `ps=` the panel loads path-run in lite mode: the engine picks the questions,
  path-run counts answers (any question, once), shows the bar, and ends the stop at n. On a return the panel sets
  n= to what is left before the engine reads it. Improve it uses the same route.
- No course has a Review page any more. Every AP® course's and A&P's review.html, and NREMT's, only redirects:
  a plain visit to `practice.html?m=rev`, go=1 or start= to `practice.html?go=1&from=due`, mode=flagged to
  `from=flagged`. Org Chem's due review runs on Practice too (owner 2026-12-13): `practice.html?go=1&from=due`
  (chapter=, n=) is run by `ochem/assets/review-page.js` on Practice's own session views while practice-page.js
  stands aside; an empty queue and the way out go to `practice.html?m=rev`, and its review.html redirects too. Teacher review assignments link to
  `practice.html?go=1&from=due`.

## NREMT and Org Chem: exact questions and a score per topic (owner 2026-12-13, replaces lite mode)

- Their stops now run exactly like AP® and A&P: path-run draws the stop's questions once and keeps them, so a
  return resumes the same questions. The panel gives path-run a hook over each engine: `window.NremtPathHook` and
  `window.OchemPracticeHook` ({ list(): [{ id, topic }], run(ids, label) }); the engines skip their own go=1 start
  when `ps=` is present. (The lite branch in path-run is no longer used.)
- NREMT questions carry a question topic, not a chapter: `NR_TOPIC` in path.js maps each chapter to its question
  topic slugs (chapters 1 and 5 to 7 use hand-picked questions, below); stop URLs pass those slugs as topics=.
- Every course keeps a score per path topic. NREMT (`notePathScore` in practice-engine.js) and Org Chem
  (session-runner.js) write `<course>_pq_v1` { qid: { t, right, seen, d, n } }, the AP® progress shape, and path.js
  reads it for mastery, the colours, the legend and practice-stop progress. An NREMT chapter's score is its question
  topics' score, so chapters that share a topic share a score.

## Chapters 1 and 5 to 7, resume names and the free counter (2026-12-15)

From a visitor's emailed feedback; the owner said to fix all of it.

- NREMT chapters 1, 5, 6 and 7 had no question topic, so their practice drew from the whole bank. Each now has 10 to
  14 bank questions picked by hand: `CHAPTER_PICKS` in `nremt/practice-engine.js`, the same keys in `NR_TOPIC`
  (`assets/course/path.js`). A picked question keeps its own topic and also carries `ch` in `nremt_pq_v1`, so it
  counts for both chapters. Add new questions for these chapters to the list.
- An unfinished NREMT session is saved with its name (`label`) and, for a path stop, its address (`path`). The card on
  Practice says that name with "Resume practice", and a path stop resumes as the path stop. "Resume exam" is only for exams.
- Free allowance, every course: a question counts once, when it is checked, not when it opens. `LevlPremium.quota(c)`
  has `open(id)` (may it be shown; spends nothing) and `take(n, id)`; `noteAnswer` spends an opened question; the
  counted ids are kept for the day in `levlprep_quota_v1`, so a reload or a return never charges twice. Flashcards
  still count when the card opens, because the card shows its answer. NREMT results leave out unanswered questions
  for free users, since the review shows the answer key.
- The phone tab bar is hidden while a practice session runs (end of `assets/course/practice-panel.css`).
- Search: one result per section, and "Did you mean" when nothing matches (`LevlSearch.suggest`), site-wide and in
  every course's search.
