# Design pass (2026-12-12)

Owner approved the "Full design pass" canvas (claude.ai artifact AAw46zQpLBRa198fDrzKVg, page "Full design pass")
and said to make all the changes. Each change has a principle or an owner decision behind it; nothing was removed.

## What shipped

| Change | Where | Why |
|---|---|---|
| Needs work path stops show an up arrow (Strong and Okay keep the check); the key shows the same shapes | `assets/course/path.js` (`ICON.up`, `legendHTML`), `path.css` | WCAG 1.4.1. Simulated deuteranopia: Strong #2E8B57 and Needs work #D9534F both turn olive, 1.29 lightness ratio |
| Colour key only once a stop has a score | `path.js` (`anyScore`) | Nielsen 8 |
| "Make your path" (first visit) is a white secondary button; Start stays the one filled button | `path.css` `.lp-pathbtn.new` | Visual hierarchy, one primary action |
| "All N tools" counts the builder's live list (AP® Bio said 10, Tools page 19) | `scripts/lib/r3-home.mjs` | Nielsen 4 |
| Smaller course band art on phones (132px at 700px and under) | `assets/course/r3.css` (end) | Start in the first screen |
| 4px invisible padding on standalone text links (`.r3 a.go`, `.lp-link`, `.pp-reset`, `.d5-tr-all`, header course name, breadcrumbs) | `r3.css` (end) | WCAG 2.5.8: they measured 18 to 20px tall |
| Textbook prose 18px, capped at 33em (about 70 characters a line; was 86 to 99) | `assets/course/book.css` (end) | Line length 50 to 75 |
| Share row and "Question set for this topic" off AP® lesson steps (`.cx-ls-end` stays, path.js anchors to it) | the eleven `scripts/build-ap*.mjs` lesson templates | Owner decision 2026-11-24 (had come back) |
| Practice: no free-limit banner until 5 or fewer are left; the header says "15 free a day" / "N free left today" | `assets/course/practice-panel.js` (`paintFree`, `paintCount`, `LOW`) | Owner 2026-10-28, gentle nudges at the limit |
| Practice: share and print options behind one "Share or print this set" button (native `<details>`) | `practice-panel.js` `shareRow`, `practice-panel.css` | Hick's law; every session setting stays visible |
| The allowance line under Start (Review, NREMT, ochem engines) waits for 5 or fewer left | `assets/premium.js` `allowanceLine` | Same rule as Practice |
| Empty review queue: the lede is not copied into the panel | `assets/course/study.js` `placeLede` | Nielsen 8, said twice |
| Unopened tools: no "Not tried yet" line and empty bar | `assets/course/r3-tools.css` (end) | Nielsen 8 |
| Flashcard grading help moved from the setup card to under Again / Hard / Good / Easy, all 14 flashcard pages | each course's flashcards script, `study.css` `.cx-how-g` | Nielsen 6 and 10, help in context |
| Progress: "Answer 10 questions" in the empty trend card; "What to work on first" hides its tabs and shows "Start practice" while every view is empty (locked views count as empty; ochem's `html` views keep their tabs) | `assets/course/dash.js`, `dash.css` | Empty states: why and a next step |
| Type scale: page CSS font sizes from 9px to 35px snapped to 12, 14, 16, 18, 20, 26, 34 (ties round up). 18 is the reading size. Tool, figure, simulator, map and teacher stylesheets were left out | `/home/claude/typescale.py` logic, 73 stylesheets | Up to 22 sizes on one page before |

## Not done (recommendations on the canvas)

- Spacing on a 4/8px grid: about half the spacing values are off grid (11, 9, 10, 18, 6, 14px most often). Invisible
  change, code cleanup only.
- Wording that may need a word of explanation ("XP", "Skills track", "Mixed review" next to "Review queue"): the
  owner's call.
- Grouping the 15 homepage courses: the owner decided against it on 2026-10-17 (fewer courses then).
