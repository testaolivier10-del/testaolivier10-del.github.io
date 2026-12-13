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
