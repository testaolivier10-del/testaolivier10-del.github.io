# Score card (end of every session)

## v5, design B "split board" (owner approved canvas 2026-12-20, live)
Canvas: https://claude.ai/artifact/5vysTinE5WKhEbcXLLiceB (board B). Same `LevlStudy.end(o)` API, so every course
and mode picks it up; styles are `.cx-v5` / `.cx5-*` in `assets/course/study.css` (the v3 and v4 card styles left).
- Navy panel, left: kind and course, the big score (counts up), the handwritten line, the level bar with the XP this
  session earned (study.js adds up `levl:xp` events since the last card; an "+N XP" chip is the fallback), small
  pills (time only on a timed run, estimate, unanswered, the course's chips; never XP or streak), and "Badge earned"
  only when `o.badges` has one. Streak is not on the card (owner 2026-12-20).
- White side: "What changed": mastery for the topics in the set (`LevlStudy.topics` rows; before is what this device
  last showed, `levl_mast_seen_v1`, after is the row's `mastery`; a ghost bar shows the old value) and a
  "Path stop done" chip when `assets/path-run.js` just finished a stop (`window.LevlPathDone`; the old navy
  `.pr-done` bar is skipped or removed when a card is drawn). Then "You missed N" with each miss one tap from You
  said / Answer / why / lesson. A page whose `o.next` is not from `topics()` still shows it under "Where you lost
  points".
- Footer: Back to course (the course folder's index), one quiet link (the step or `also[0]`), Retry misses (outline)
  and the one next step (navy): Next stop on a path stop, else `o.stepHtml` (LevlNextStep) or `o.step`.
- Kept: the invite line, extras, more, "See all N questions", the daily limit card, the signed-out save line
  (account.js looks for `.cx-endp3 .cx-endp-card`, which the white side carries) and the share button.
- Under 5 questions: no mastery section.

### Same everywhere (owner 2026-12-20, second pass)
- Footer words never change: Back to course, Practice again (quiet link; the main button when there is no other next
  step), Retry N missed, and the main button: "Next: <stop name>" after a path stop (`queue` in `<course>_path_sum_v1`,
  written by `assets/course/path.js` saveSum and read by `assets/path-run.js`; "Next stop" if unknown), else the
  course's recommendation. A course's "Another set like this" becomes Practice again; other `also` links are gone.
  Practice again calls the page's own again handler when it has one, else reloads the same address (a path stop's
  address without `ps`).
- Misses carry question numbers ("Q4"): study.js records the order of `LevlPremium.noteAnswer` ids each session.
- Missed and Flagged tabs: every course's flag sends `levl:flag` { course, id, on, stem } (shared `flags.js`,
  `ochem/assets/flags.js`, NREMT `toggleFlag`); questions flagged during the session list under Flagged.
- Badge earned: after the card draws, study.js lazy-loads `profile-badges` and `class/class-model` (LevlLazy) and
  works out the course's badges as Profile does; any not in `levl_badges_seen_v1` shows as "Badge earned · <name>".
  A study page's first visit records the badges already earned, so old badges never show as new.

## v4 (owner approved canvas 2026-11-14, live)
Canvas: https://claude.ai/artifact/PEmVSWMZnqfaLpSSYXQPP9. Same `LevlStudy.end(o)` API; every course and mode picks it up.
Every card answers: how did I do, what did I get wrong, what next, where did the points go. Nothing else.
- Band: kind and course, score, one handwritten line (names the weak area from `topics()`, else an honest word),
  bar, one meta line (estimate, time, unanswered, at most 3 items; any chip naming XP is dropped).
- Card: misses one line each (3, then "Show all N"); tap opens You said / Answer / why / lesson. One main button
  and one alternative: Retry leads when there are misses, the next step (o.step or LevlNextStep) is the
  alternative. Backlog counts over 20 read "Review due questions" (`capLabel`, `assets/next-step.js`). `also` is
  used only when no step or retry exists. Signed out: one quiet "Saved on this device only" line in the card
  (`assets/account.js`) instead of the floating prompt.
- "Where you lost points": `topics()` lists only missed areas (name, right/total, Study); the rest in one line.
  `bars()` returns nothing (one breakdown only). Mastery, "vs last time", Personal best, path line: gone.
- `o.kept` (every question) folds under "See all N questions". NREMT: topic areas, XP, print and Back to Start
  left the card; readiness shows only after a full or adaptive exam.
- The 80% NREMT milestone celebrates only the attempt just finished (`LevlMilestones.check(course, topic, attempt)`).

## v3 (2026-11-07, replaced)

Owner approved the improved mockup on 2026-11-07 ("make that live"). One layout for every course and mode, drawn by
`LevlStudy.end(o)` in `assets/course/study.js` with styles in `assets/course/study.css` (`.cx-endp3`).

## Layout
1. Course colour band: kind of session and course, big result (right/total), one handwritten line (Kalam) that says
   what happened (honest at both ends), right/missed/unanswered bar, chips (time and pace only when timed, "vs last
   time", unanswered, mode-specific), and the path line (path % and up next, from `<course>_path_sum_v1`, which
   `assets/course/path.js` saveSum writes).
2. White card over the band's foot: what you missed (`LevlStudy.miss(q, pick, href)`; first 3 shown, "+ N more";
   each opens its explanation), earned badges only (personal best), the main button, Retry N misses, quiet links.
3. Below: topics (`LevlStudy.topics`, misses first, mastery with an arrow for the change since this device last
   showed that topic, one Study button on missed topics only), breakdowns (`LevlStudy.bars`), and the full answer
   list (`o.kept`) when feedback was held to the end.
Under 5 questions: band, misses and buttons only. Motion: count up, bar fill, card rises; off for reduced motion.

## Free response, justify and NREMT scenarios
These pages do not ship study.js and study.css; `assets/course/card-loader.js` (`LevlCard`) loads both the first time
a result is drawn. `LevlCard.frq` and `LevlCard.justify` build the card from the ticked rubric, so each course's
`frq.js` and `justify.js` only call them.
- Free response (`<course>/assets/pages/frq.js`): one question per page, so the card appears under the rubric when
  the student presses Save my score. Points of points; each part with an unticked point is a miss (the part's prompt,
  the points it still needs, its full-credit sample); a chip names the part that lost the most when one part lost
  more than any other. Next question goes to the next question not yet scored.
- Justify (`<course>/assets/pages/justify.js`): the card appears under the checklist on Save my check; sound reasons
  of the checklist; each point not made is a miss with the model answer that earns it. Rewrite and Next move into
  the card (the old row hides until the next check).
- NREMT scenarios (`nremt/scenario-sim.html`): at the end of a call; calls right of the scored forks (the same forks
  that go to Review), the outcome as the handwritten line, a chip for critical misses (a miss at a time-critical
  fork, `NremtSim.HESITATE`), each wrong call with the right one and what it cost. Next call, Try again and All
  scenarios are the card's buttons; the dock keeps the Review note and the next step, the stage keeps the outcome
  text and the path with Go back to this decision.

## o
`{ course, kind, title, right, total, skipped, unit, hand, chips:[text], sub, timed:{used,limit,pace}, missed:[...],
missedTitle, badges:[text], step, retry, also, stepHtml, extras, next, nextTitle, more, kept, estimate:{label,value,range} }`

## Storage (this device)
`levl_card_v1` last percent and best per course and kind; `levl_mast_seen_v1` mastery last shown per topic;
`levl_card_path_v1` path percent last shown.

## Exam results (2026-11-07)
Every exam results screen draws the card: the nine AP courses' `<course>/assets/pages/exams.js` (calculus-bc runs
calculus's), `anatomy-physiology/assets/apps/exams.js` and `ochem/assets/exams-page.js`. Kind is the exam kind (Unit
test, Mixed timed set, Practice exam; A&P Unit quiz, System exam, Final exam, Custom exam, TEAS style set; ochem
Chapter test, Midterm, Cumulative final), the exam's own label is a chip, `timed` is the whole exam's clock (unpaused
time; pace from the multiple choice section), free response points and "time ran out" are chips. Below the card: the
review queue line, the readiness band explanation (or the course's "no score is estimated" note), the A&P TEAS note,
ochem XP, the breakdowns, then the full answer list with its All/Missed (and ochem Flagged) filter, the Premium card
and "Another exam". A&P and ochem keep their LevlNextStep next step and the share button (after the card). A Section
II timed section (no multiple choice) scores its rubric points on the card.

## Not built
The estimated AP score needs its own scoring model per course; `estimate` is supported but nothing sets it yet.

## Flashcards (every course, 2026-11-07)
kind 'Flashcards', unit 'knew it': cards whose first grade this session was not Again, out of cards graded. The hand line
counts cards whose interval is longer than when the session met them ("N cards moved up a box"). Chips: ended early,
new cards left today, due now or "Next due <when>", due by tomorrow (NREMT, ochem), the grade tally, XP. The missed list
is the cards first marked Again (front, back; a long back shows its first sentence and opens to the whole), titled by
when they come back. Main button: study the cards left today (through LevlNextStep on A&P, ochem and NREMT), else
Practice questions; Retry runs the missed cards again as a no XP run that keeps their schedule; quiet "Change the deck".
Topics (by topic, or topic area on NREMT) show when the session touched more than one.
The estimated AP score needs its own scoring model per course. `estimate` shows only the existing readiness band
(bio, chem, physics, calculus full practice exams, "rough, not calibrated"); no new model was made.

## NREMT practice results
`nremt/practice-engine.js` renderEnd draws the card (#nrEnd) for practice sets, weak spots, missed, flagged, review,
timed and adaptive exams: timed chips, unanswered, the adaptive verdict as the handwritten line and its pass
likelihood as `estimate`; below, the 5 domains as the topics table (Notes on missed rows), the adaptive passing line
block, readiness, topic areas per domain, and the full answer list with All / Incorrect only / Unanswered only.
"vs last time" and "Personal best" are off for one-question pages (free response, justify, scenarios).
