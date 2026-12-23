# NREMT interactive lessons: spec and status

Source of truth for the NREMT lessons. Read it before NREMT lesson work and update it in the same commit as any
change. Open questions for a person: `docs/nremt-needs-author.md`.

## Owner brief (2026-10-26)

Olivier: the other courses have an interactive version of the textbook and NREMT does not. He approved building
NREMT lessons after a Read | Interactive toggle for the textbooks, a few chapters at a time, starting with the most
tested ones, each with an accuracy check. This branch is the plan and a pilot; nothing goes live until he says merge.

## Format

One lesson per textbook section (a `sections[]` entry of a chapter in `nremt/assets/study-notes.json`), the same
unit A&P and ochem use (one lesson per topic). A chapter with three sections gets three lessons.

Data: `nremt/data/lessons/<id>.json`, checked by `scripts/lib/nremt-lessons.mjs`:

| Field | What it holds |
|---|---|
| `id` | the file name; also the page name `nremt/lessons/<id>.html` |
| `title`, `chapter`, `section` | the section it teaches (`section` must be in that chapter) |
| `hook` | HTML: a short call that makes the section matter |
| `steps` | 3 or more `{ find, act }`: what the EMT finds and what they do (the NREMT form of A&P's cause and effect chain) |
| `ideas` | HTML bullets: the key ideas |
| `misconception` | `{ wrong, right }` |
| `check` | 3 or more questions `{ q, options[4], correct, why }` |
| `summary` | HTML: one paragraph |

The page has seven parts, in order: Why this matters, What you find and what you do, Key ideas, A common mistake,
Check yourself, Summary, What comes next. It is stepped like the A&P and ochem lessons: a rail with the parts,
Previous and Continue, the part in the URL hash, the last step remembered per lesson, and Continue held until the
step's questions are answered. Finishing every check question marks the lesson done (`nremt_lessons_v1` in
localStorage) and awards 40 XP the first time (`HubProgress.award('nremt', 40)`), the same as A&P.

Each lesson's right answers are spread across A to D at build time (the slots dealt A, B, C, D in turn, then put in an
order seeded by the lesson; the wrong options seeded by the question), so the answer's position has no pattern and a
rebuild never moves it.

## Engine

The A&P lesson scripts (`anatomy-physiology/assets/anp-lesson.js`, `anp-questions.js`) are tied to `AnpCore` and
the A&P question bank, so NREMT has its own small copy of the same behaviour:

- builder: `scripts/build-nremt-lessons.mjs` (`--check` in CI and `scripts/ci-local.sh`)
- page script: `nremt/assets/nremt-lesson.js`; styles: `nremt/assets/nremt-lesson.css`
- the page shell is the NREMT chapter pages' (`scripts/build-nremt-notes-pages.mjs`)

Links from the textbook: the builder writes `window.NREMT_LESSONS` (section id to lesson id, with a leading `*` on a Premium lesson)
between the `nremt-lessons` markers in `nremt/study-notes.html`. Each reader section carries `data-lesson` (empty when
the section has no lesson yet) and `data-lesson-premium="1"` for a Premium lesson; the chapter pages
(`nremt/notes/*.html`) get the same attributes at build time.

Not yet: lesson questions do not go into the NREMT review queue (the queue holds bank question ids). Missed lesson
questions could be mapped to bank questions on the same section later.

## The Read | Interactive toggle (wired 2026-10-26)

`assets/course/read-toggle.js` (shared with the other courses) runs on the reader (`data-rt="book"`), on every
chapter page (`data-rt="book" data-rt-root="../"`, so a remembered lesson still resolves one folder down) and on
every lesson (`data-rt="lesson" data-rt-book="../study-notes.html"`, topic = the section id in `body[data-topic]`).
Read from a lesson opens the reader at that section; Interactive from the reader opens the section's lesson, shows
the Premium tag for a Premium one, and is greyed out for a section with no lesson yet. The old "Interactive lesson"
link under each section heading is gone. The switch is styled in `assets/course/r3-reading.css`, which the lesson
pages load for it.

## Free and Premium (decided 2026-10-26)

Owner: chapters 1 to 8 free, the rest Premium, notes always free, the same rule as the other courses' early
chapters. `assets/premium.js` `COURSES.nremt.freeChapters` is `['ch1', ... 'ch8']` (ids are `ch` + the chapter
number), and the Premium list gains "The interactive lessons after chapter 8". A lesson page checks
`LevlPremium.isFreeChapter('nremt', 'chN')` and `LevlPremium.has('nremt')`; locked, it hides the steps and the card
and shows the free textbook first, then the standard Premium card (`LevlPremium.gate('nremt', 'lessons', 'lesson')`),
as A&P and ochem do, and a pass that arrives later unlocks it in place. A locked lesson's structured data says
so (`lockedLd('.nl-card')`). The four pilot lessons (chapters 12 and 29) are Premium. The free list does not
mention lessons yet, because no chapter 1 to 8 lesson exists; add it with batch 4.

## Accuracy rules

- Teach to current national EMS education standards and the NREMT EMT exam (2025 outline, five domains). Nothing
  beyond EMT scope of practice.
- A lesson only teaches what its textbook section already says. A new medical claim goes into the notes first, with
  its source, or into `docs/nremt-needs-author.md`.
- Every claim is checked against a current source before merge: the course's own notes, Stop the Bleed (American
  College of Surgeons), the current AHA guidelines, and the standard EMT texts. Contested points go to
  `docs/nremt-needs-author.md` rather than being guessed.
- Questions: four options of similar length and the same kind, one clearly right answer, an explanation that says
  why the right answer is right and the tempting wrong one is wrong.
- Every page ends with "For exam study only. Follow your local protocols and medical direction."

## Author line (owner, 2026-12-12)
Olivier passed both NREMT exams (national EMT certification). Every NREMT lesson's closing note starts "Written by
Olivier Testa, a nationally certified EMT (NREMT).", every chapter page carries a "By Olivier Testa, certified EMT"
chip, and both carry an `author` Person with the credential in their structured data
(`scripts/lib/nremt-author.mjs`). The About page says the same. Reason: an honest expertise signal for search
(Project doc `claude/levlprep-google-recovery-research-2026-12-12.md`).

## Review process

1. The author writes the lesson from the section's notes.
2. An independent reviewer (strongest model, not shown the author's reasoning) checks every claim and every answer
   key against current sources and lists findings.
3. Findings are fixed and logged below. Anything a reviewer cannot settle goes to `docs/nremt-needs-author.md`.
4. Olivier reviews the pilot pages before merge.

## Build plan

| Batch | Lessons | Status |
|---|---|---|
| Pilot | Ch 12 Primary Assessment (1 section); Ch 29 Bleeding Control (3 sections) = 4 lessons | built, waiting for review |
| 1 | The most tested: Ch 9 Airway Management (5), Ch 10 Ventilation and Oxygen (3), Ch 11 Scene Size-Up (1), Ch 15 Secondary Assessment (1), Ch 19 Respiratory Emergencies (2), Ch 20 Cardiac Emergencies (2), Ch 21 Resuscitation (3) = 17 lessons | built and reviewed 2026-11-10 |
| 2 | The rest of assessment and medical: chapters 13, 14, 16 to 18, 22 to 28 = 20 lessons | built and reviewed 2026-11-10 |
| 3 | Trauma, environmental and OB: chapters 30 to 36 = 14 lessons | built and reviewed 2026-11-10 |
| 4 | Everything else in textbook order: chapters 1 to 8 and 37 to 40 = 25 lessons | built and reviewed 2026-11-10 |

Section counts in brackets; 80 lessons in all (one per section), 4 of them in the pilot.

Each batch is one PR with its accuracy review, built in textbook order inside the batch.

## Accuracy log

### Pilot (2026-10-26)

- Every claim in the four pilot lessons is taken from the Chapter 12 and Chapter 29 notes in
  `nremt/assets/study-notes.json`; no new medical claim was added.
- Checked against Stop the Bleed material (Global Medical Response, "Stop the Bleed: wound packing, applying a
  tourniquet"): tourniquet 2 to 3 inches above the wound and never over a joint, tightened until the bleeding
  stops; firm pressure on a packed wound for 3 to 8 minutes. The lesson says "at least 3 minutes", which matches.
- Neck wounds: the notes say they are "not packed in the usual sense"; the lesson keeps that wording instead of a
  flat "never pack the neck".
- Independent reviewer pass (2026-10-26, a separate agent not shown the author's reasoning): no wrong answer keys.
  Fixes applied:
  - Direct pressure: the soaked-dressing question's "add more layers" option was defensible from classic texts, so
    it is now "Add more gauze and ease off the pressure", and the stem says firm pressure has failed on a heavy
    bleed (answer: escalate with a tourniquet). "Never remove a dressing" and "don't pile on gauze" are softened to:
    don't peel the dressing off to look; if bleeding continues, escalate rather than relying on more layers
    (contested, `docs/nremt-needs-author.md` item 4). No more "check after 5 to 10 minutes": firm uninterrupted
    pressure, not lifted to check. Adult blood volume about 5 to 6 liters. Hemostatic agents "where protocol
    allows". Added: elevation and pressure points are no longer recommended.
  - Tourniquets: the "no single bone" rationale (the outdated two-bone rule) is gone: never over the elbow, wrist,
    knee or ankle, because the joint's structure stops the artery from being compressed and the nerves there can be
    injured (2023 joint position statement). Trigger: life-threatening limb bleeding (spurting, pooling, amputation)
    or bleeding pressure does not control. "High and tight" only for an unclear source or several wounds.
    Improvised tourniquets often fail (no windlass, too narrow). Neck wounds: occlusive dressing to prevent air
    embolism, pressure that does not compress the airway or both carotids, packing only with caution and per
    protocol.
  - Internal bleeding: no field fix for chest or abdominal bleeding, but long-bone and pelvic fractures are
    stabilized (splint, pelvic binder per protocol); supine, oxygen if indicated, warm, nothing by mouth even if
    thirsty, rapid transport.
  - Primary assessment: a patient who is not alert cannot be assumed to have an open airway, so it is assessed;
    noisy breathing is partial obstruction; jaw-thrust if spinal injury is suspected; OPA only without a gag reflex;
    no NPA with a suspected basilar skull or severe facial fracture. Pulse: present (radial, else carotid), rate,
    strength, regularity. Severe bleeding kills "within minutes". Altered mental status: hypoxia, shock or another
    cause such as hypoglycemia; oxygen if indicated, titrated to SpO2 at least 94%. One high-priority list, the same
    in the steps and the question, with poor general impression, complicated childbirth and chest pain with a
    systolic pressure under 100.
- Notes brought in line (2026-10-26, owner approved): the Chapter 12 and 29 notes in `nremt/assets/study-notes.json`
  now say the same as the reviewed lessons. Chapter 12: an airway that is not alert is assessed, not assumed;
  jaw-thrust for suspected spinal injury; OPA only without a gag reflex; no NPA with a suspected basilar skull or
  severe facial fracture; pulse present (radial, else carotid), rate, strength, regularity; severe bleeding kills
  within minutes; altered mental status includes hypoglycemia, oxygen titrated to SpO2 at least 94%; one
  high-priority list with chest pain and a systolic pressure under 100. Chapter 29: 5 to 6 liters; hold firm,
  uninterrupted pressure without lifting to check; don't peel a dressing off to look, escalate rather than add
  layers; hemostatics where protocol allows; elevation and pressure points no longer recommended; tourniquet trigger
  includes bleeding pressure does not control; never over the elbow, wrist, knee or ankle (joint structure and
  nerves, 2023 joint position statement); high and tight only for several wounds or an unclear source; improvised
  tourniquets often fail; neck wounds get an occlusive dressing against air embolism and pressure that spares the
  airway and both carotids, packed only with caution per protocol; fracture bleeding gets a splint or pelvic
  binder, the patient supine, nothing by mouth. The flashcards, chapter pages and course home were rebuilt from it.
- Accuracy check of the notes update (2026-10-27, independent): accurate, with three must-fix items and polish, all
  applied to the notes and, where they overlap, the lessons. Circulation in the primary assessment runs bleeding
  first (find and control life-threatening external bleeding as soon as you see it), then the pulse (radial in a
  responsive adult or child, carotid in an unresponsive one, brachial in an infant; unresponsive and apneic: no
  more than 10 seconds, CPR if none), then the skin, matching chapters 13 and 21 and the NREMT trauma sheet. The
  escalation table now splits extremity bleeding (direct pressure, then a tourniquet if pressure is ineffective or
  impractical, or at once if life-threatening) from junctional bleeding or anywhere a tourniquet cannot go (packing,
  hemostatic where allowed, or a junctional device), in line with ACS COT 2014 and the 2023 joint statement.
  Polish: pressure over packing to the hospital when no tourniquet can be used; a dressing on top is acceptable but
  escalation is the real next step; START triage treats bleeding with direct pressure or a tourniquet (chapter 39,
  elevation removed); chest pain "especially" with a systolic pressure under 100, and multiple injuries, on the
  high-priority list; snoring, gurgling or stridor as partial obstruction; oxygen to 94% or higher, no higher than
  needed; packing pressure at least 3 minutes for hemostatic gauze, and with plain gauze until bleeding is
  controlled or care is handed over; improvised tourniquets are for a lay rescuer with nothing else (not recommended
  prehospital), too loose occludes only the veins, too narrow damages tissue.

### All remaining lessons (2026-11-10)

Owner asked for NREMT to catch up with the other courses ("do it all"). The 76 remaining lessons were written in one
pass by seven authors (by chapter group) from the section notes, then every lesson was checked by an independent
reviewer (six reviewers, not shown the authors' reasoning) against current sources: 2025 AHA CPR/ECC (cpr.heart.org),
2024 AHA/Red Cross first aid, the ACS 2021 field triage guideline, the 2018 spinal motion restriction statement, CDC,
Stop the Bleed and the standard EMT texts. Logs: `docs/nremt-reviews/lessons-r1.md` to `lessons-r6.md`.

- Reviewers made 168 text fixes in the lessons. No wrong answer key; about ten check questions had a second
  defensible option and were rewritten.
- 137 notes fixes were applied to `nremt/assets/study-notes.json` so the textbook says the same as the lessons
  (same rule as the pilot); flashcards, chapter pages, glossary links and the course home were rebuilt from it.
- 62 contested points and the chapter 27 suicide gap are in `docs/nremt-needs-author.md` and
  `docs/nremt-reviews/needs-decision-2026-11.md`. No check question is keyed on a contested point.
- Not done: no clinician has read any of it. That is still the open item for the whole course.

### Owner decisions on the open points (2026-11-12)

All points in `docs/nremt-reviews/needs-decision-2026-11.md` decided; log and reasons in
`docs/nremt-reviews/decisions-2026-11-12.md`. Two lessons changed: reassessment-and-trending (FIRR label dropped,
check question 5 stem "What is a field impression?") and multisystem-trauma-and-field-triage (red injury patterns and
yellow mechanism summarized in our own words, ACS guideline named). Practice now shows the report button under each
explanation.

### Owner accuracy points (2026-12-22)

Owner's word: take the best current answer for each open point in `docs/accuracy-pass-2026-12-owner.md`.
- Pediatric vitals: `reference-cards.html` (and the monitor's `REF` in `scenario-monitor.js`, the bands in
  `scenario-vary.js`, the flashcards built from the table) now use the AAOS Chapter 8 heart and breathing rates the
  notes use; the infant row is split at 6 months for the two infant breathing ranges. The systolic column stays the
  PALS low-pressure floor and the card says so.
- ACS oxygen: 94% kept; one line added (notes Ch 20 step and takeaway, acute-coronary-syndrome lesson) that AHA gives
  oxygen only below 90% and to follow local protocol.
- Pharmacology (Ch 18, emt-medications): EMT naloxone is intranasal or auto-injector; the 2019 National EMS Scope of
  Practice Model lets an EMT give an agency-supplied inhaled beta agonist where state protocol adopts it (ems.gov).
- `exam-day.html`: 85/15 line replaced (nremt.org says pediatric items run throughout); on-screen calculator line
  removed (not on nremt.org or Pearson); OnVUE line added (Pearson: system test, check-in 30 minutes before, room scan).

### Formulary and reference cards, tools v2 (2026-12-23)
The formulary's drug cards (`nremt/formulary.html`) now say what the reviewed lessons say: aspirin 162 to 325 mg
chewed (was 160 to 324), naloxone 4 mg intranasal or by auto-injector (was "or 0.4 to 2 mg IM"); an activated charcoal
card was added (system dependent, only on medical direction's order). The tools' values and the open points are in
`docs/tools-v2-nremt-formulary-brief.md`, `docs/tools-v2-nremt-reference-cards-brief.md` and
`docs/nremt-needs-author.md`. No lesson changed.

