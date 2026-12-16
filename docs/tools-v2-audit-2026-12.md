# Tools v2 live tools: new user test and range check (2026-12-07)

Worktree `/home/claude/wt-nav` (branch `claude/tools-v2-nav-fix`, 2257769e), served locally, Premium unlocked only in
the test browser (route on `assets/premium.js`). 50 kit2 tool pages (the 49 integrated rows plus the water pollution
flagship). Each tool: Explore and every chapter tab at 390, Test yourself run to the end or for about 70 answer steps
(wrong answers, Hint, Show the answer, Next), a reload to compare the first problem, a check for content hidden in the
stage at 390 and 1440, and screenshots at 1440 of Test yourself. The shared Test yourself labels and back links were
left to the other reviewer. The arrow pusher's range was skipped. Logs: `logs/`, shots: `shots/`, scripts: `scripts/`.

Severity: **wrong** (teaches or grades wrongly), **can't figure out**, **stuck** (no way on), or *should fix*.

## Shared problem behind several sections: data hidden in the stage on a phone

On the Bio and Stats practice layout (`.ls-stage-body`, overflow auto, about 330 to 470 px tall on a phone) the
problem's data table sits below the fold of an inner scroll box. Nothing shows that it scrolls: the table header is
cut in half and the question panel starts under it. The question asks for numbers that are only in that hidden part.
Measured hidden height in Test yourself at 390: chi-square 533 px (426 px at 1440 too), Bio energy flow 666,
precalc function lab 190, rates 151, APES energy flow 138, CI 123, data explorer 111, descriptive stats 107,
HuG FRQ coach 76, CI capture 55. Fix once in the shared layout: on a phone let the stage take its natural height
(the page scrolls, as Explore already does), or move the data table into the question panel above Part 1; at the
least add a fade and a "Data table, scroll" cue. Per tool impact is in each section below.

## 1. A&P Pathway tracer (`anatomy-physiology/tools/pathways.html`)
**Fixed 2026-12-07** (`claude/tools-v2-fix-anp`): full width figure on phones and the loupe for unsure finger taps (every label and step point can be hit); opens on Trace it; no count or repeated heading; Start over named. See `docs/tools-v2-owner-log.md`.
- **Stuck (390).** Trace it says "Tap it on the figure", but the OpenStax figure is about 270 px wide and the tap
  targets measure 8x4 to 25x9 px (Aorta 8x4, Mitral valve 15x4). The Zoom and Enlarge buttons exist but are hidden at
  390 (checkVisibility false); at 1440 the enlarge button shows. Shot: `shots/anp-path-trace.png`. Fix: show
  Enlarge/zoom on the phone in Trace it (or open Trace it enlarged), and give each part a target of at least 24 px.
- **Can't figure out.** Test yourself opens on Watch (press Play), a demo that repeats Explore; the test is under
  Trace it and Drills. Fix: open Test yourself on Trace it.
- *Should fix.* The picker reads "Blood through the heart and b... 116 of 208" and the same name is repeated as a
  heading under it; "116 of 208" looks like progress to a new user. Drop the repeat heading and the count.

## 2. NREMT Body map (`nremt/body-map.html`)
- **Wrong.** Find it asks "Find the Urinary bladder. Tap it on the body, or pick it by name", and the "Find a part
  by name" list is on screen in Test yourself. Picking the asked name from the list scores "Right" (verified). The
  test can be passed without knowing where anything is. Fix: in Find it, hide the name list, or make the keyboard
  path a list of places/regions (or numbered spots), never the answer's own name.

- **Fixed 2026-12-07** (`claude/tools-v2-fix-nremt`): Find it hides Find a part and the list by name in "?"; the keyboard answers by pointing ("Point with the keyboard": a ring steps through the parts with no names, Choose answers). Owner log.

- **Recheck fixed 2026-12-07**: the keyboard ring is always in view (the camera turns to a part out of view).

## 3. AP Bio Chi-square test (`bio/tools/chi-square.html`)
- **Can't figure out (390 and 1440).** The critical values table (needed for the conclusion part), the observed
  counts table and the line "These are the observed counts. Type the expected counts..." are below the stage fold
  (533 px hidden at 390, 426 px at 1440). Shots: `shots/bio_chi-square-q.png`, `shots/bio-chi-1440-scrolled.png`.
  Fix: see the shared section; at 1440 there is room to put the table beside the chart.
- *Should fix.* The caption "chance curves for df 1 to 4: type df to pick yours" is drawn on top of the curves, and
  "df 1" sits on a crossing line; an empty grey bar sits under the χ² formula until values are typed (looks broken).
  Move the caption above the plot; hide the bar until it has content or label it "Your χ² builds here".

## 4. AP Bio Energy flow (`bio/tools/energy-flow.html`)
- **Can't figure out (390).** Table 1 rows run under the panel and Tables 2 (ocean) and 3 (pesticide) are 666 px
  below the fold; questions 2 to 4 need them. Shot: `shots/bio_energy-flow-q390v.png`.
- **Range.** Test yourself is one fixed set of 8 questions with the same numbers every time (reload gives the same
  first question; no practice picker, no "New numbers"). The 10% rule, GPP/NPP and percent passed on are
  calculations that need fresh numbers. Fix: add New numbers practice like the other Bio math tools (rates, CI).
- *Should fix.* At the end ("Saved: 0 of 4 points") there is no "Do these again" or "New set", only Previous
  question and links out. Add one.

## 5. NREMT Sound trainer (`nremt/sound-trainer.html`)
- **Can't figure out (390).** The "Name the sound" picker floats over the "Systolic murmur" answer button, so one
  of the six answers is unreadable. Shot: `shots/snd-390-heart.png`. Fix: put the picker above the play button.
- **Can't figure out.** Before Play, the answers shown are the six heart sounds; after Play on Everything they switch
  to the three lung sounds. The first list is not the clip's list, and the switch tells the student heart vs lung
  before they listen. "Everything 9 / Heart only 6" reads as a count with no meaning. Fix: always show every sound in
  the chosen set (9 or 6) before and after Play; label the chips "All 9 sounds" / "Heart sounds only (6)".
- **Range.** A lung round is a choice of 3; with 9 sounds the set is thin. At least keep all 9 as choices.
- *Should fix.* The question panel never changes ("Press play, then pick what you hear"): right/wrong, the right
  name and the why appear only in the stage; at 1440 the panel is an empty column. Put the result and one line of
  why in the panel.

- **Fixed 2026-12-07** (`claude/tools-v2-fix-nremt`): the picker heads the stage; the answers are all 9 (or 6) sounds in two labelled rows, the same before and after Play; chips "All 9 sounds" / "Heart sounds only (6)"; the panel shows Right / Not quite, the sound, how it sounds, what it means and Next clip. Owner log.

- **Recheck fixed 2026-12-07**: Try again (new round) in the panel at the end of a round; double colons gone.

## 6. NREMT Mnemonics (`nremt/mnemonics.html`)
- **Can't figure out (390).** Test yourself opens on a reading card; the panel says "Read it, then Fill the letters
  to test yourself", but the Fill the letters button is half cut at the bottom of an inner scroll box (98 px hidden)
  and is not in the panel. Shot: `shots/nremt_mnemonics-q.png`. Fix: put Fill the letters in the panel next to
  Previous/Next (or open Test yourself straight into Fill the letters).

- **Fixed 2026-12-07** (`claude/tools-v2-fix-nremt`): Test yourself opens each card as its test (empty boxes); Show the answers / Try it again is in the panel's action row with Back and Next; cards with no letters are grouped as "Read and recall". Owner log.

- **Recheck fixed 2026-12-07**: Finish on the last card shows an end card with Start again.

## 7. AP Bio Confidence intervals (`bio/tools/confidence-intervals.html`)
- **Can't figure out (390).** Part 1 asks for "SE of Dominant hand", but the table with mean, SD and n is below the
  stage fold (header cut, rows hidden). Shot: `shots/bio_confidence-intervals-q.png`. Fix: shared section.

## 8. AP Bio Descriptive statistics (`bio/tools/descriptive-stats.html`)
- **Can't figure out (390).** The data values the mean/median/SD parts need are below the stage fold (107 px).
  Fix: shared section.

## 9. AP Bio Rates (`bio/tools/rates.html`)
- **Can't figure out (390).** The data table rows (times 0 to 10 and their totals) are below the stage fold (151 px);
  Part 1 asks for a rate from them. Fix: shared section.

## 10. AP Chem ICE tables (`chem/tools/ice-table-drills.html`)
- **Can't figure out (390).** The panel (Step 1 of 4, "Type each value in the I row of the table", Check, Hint)
  comes first; the reaction, the concentrations, Kc and the table you type into come after it, below the picker.
  A new student reads an instruction about a table they have not seen and must scroll down to type, then back up to
  Check. Shot: `shots/chem_ice-table-drills-q.png`. Fix: on a phone put the problem and table first (as buffers
  does with its problem text in the panel), or move the problem text into the panel and put Check under the table.

## 11. A&P Feedback loop builder (`anatomy-physiology/tools/feedback-loops.html`)
**Fixed 2026-12-07** (`claude/tools-v2-fix-anp`): opens on Build it (switch above the cards); no count or repeated heading; `fe-reset`, `pe-reset`, `px-reset` named.
- **Can't figure out.** Test yourself opens on "Watch it work" (a stimulus button and slider, the same play as
  Explore). The test is the second sub-tab, Build it, which then has its own Build / Classify / Predict a failure
  steps. Fix: open Test yourself on Build it.
- *Should fix.* "Body temperature rises 2 of 49" picker plus the same title again under it; the count reads as
  progress. Explore's reset icon button has no name (`fe-reset`); same in pathways (`pe-reset`) and predict
  (`px-reset`).

## 12. NREMT Protocol flows (`nremt/flowcharts.html`)
- **Can't figure out.** Test yourself opens on "Read a chart", a reading screen; the tests are Build it and Drill me
  in the first picker, which at 390 is cut to "Read a c..." beside "Primary assess... 1 of 11". Fix: open on Drill me
  or Build it, and give the mode picker its full name on its own row on a phone.

- **Fixed 2026-12-07** (`claude/tools-v2-fix-nremt`): Test yourself opens on Drill me ("Drill me: what comes next", then "Build it: put the steps in order", then "Read a chart"); on a phone each picker has its own row. Owner log.

## 13. A&P Virtual lab practical (`anatomy-physiology/tools/lab-practical.html`)
**Fixed 2026-12-07** (`claude/tools-v2-fix-anp`): plain words for the blank label boxes (no "mask"); on a phone an unsure tap opens the loupe, so every box can be hit with the whole figure in view (chosen over opening at 300%); no count or repeated heading.
- **Can't figure out (390).** "Select the mask that covers this label" ("mask" is never explained); the hidden label
  boxes are 8 to 10 px tall at 100% and the outer ones are cut by the screen edge. Fix: "Tap the blank label box for
  this part", open phone quizzes zoomed to fit the labels, and keep boxes at least 24 px tall.
- *Should fix.* The picker opens on "Heart internal: frontal section 56 of 83" (looks like you are on item 56).

## 14. AP Bio Tree reading (`bio/tools/tree-reading.html`)
- **Range.** Place the traits has two trees (seven chordates, six plants); Questions is one fixed set of 8. Reading
  trees is a skill that needs many different trees. Fix: generate trees (random topology over a pool of taxa with
  their traits) or add at least 8 to 10 built trees, including rotated-node versions of the same tree.
- *Should fix.* The "Tree" list in Place the traits has no accessible name.

## 15. AP Bio Design drills (`bio/tools/design-drills.html`)
- *Should fix (dead end).* After drill 8 of 8 (Save my score) there is no "Next experiment"; the only way to the
  other 15 experiments is the picker at the top. Add Next experiment at the end.

## 16. AP Stats Chi-square lab (`statistics/tools/chi-square-lab.html`)
- *Should fix (jargon).* Problems say "The table on the stage shows the counts" ("stage" is our word); the heading of
  every problem is "Practice problem". Say "the table above" and name the study in the heading.

## 17. A&P Graph reader (`anatomy-physiology/tools/graphs.html`)
**Fixed 2026-12-07** (`claude/tools-v2-fix-anp`): opens on Questions (also after Explore and on reload); the tab drops "0/7" (the pill says "0 of 7 right"); no count or repeated heading.
- *Should fix.* "Questions 0/7" stays 0 after answers (it counts right ones, but reads as answered); Test yourself
  sometimes opens on Read it. Label it "Right 0 of 7" and open on Questions.

## 18. APES Energy flow (`environmental-science/tools/energy-flow.html`)
- *Should fix (390).* Part of the food web / producer row is below the stage fold (138 px). Shared section.

## 19. AP Precalc Function lab (`precalculus/tools/function-lab.html`)
- *Should fix (390).* For "Exponential: asymptote, ends and zero" the window shows y from 2 to -3 and the curve
  below it is in the hidden 190 px, so the picture looks like an empty grid. Shared section (or fit the window).

## 20. AP Stats Data explorer (`statistics/tools/data-explorer.html`)
- *Should fix (390).* The dot plot's axis title is below the fold (111 px). Shared section.

## Not reported here
- Ochem conformations, reaction predictor, resonance, viewer 3D and arrow pusher label their quiz "Quiz: 6
  questions" (the owner's example of an unclear label); left to the reviewer of the shared quiz labels.
- Drag and draw items (motion graphs "pick the a-t graph", resonance and arrow pushes, 3D shape plus angle, body map
  taps, skill sheets and scenario runs) were checked by hand for the first item and the feedback, not run to the end
  by script. Dark mode was not checked. Outside fonts were blocked, so math glyphs may render differently live.

## Passed (30)
APES water pollution, AP Bio osmosis, water potential, Hardy Weinberg, enzyme activity, Simpson diversity; AP Calc
limit explorer, Riemann sums, slope fields, tangent tracer; AP Chem buffers, Q vs K, units and sig figs; APES age
structure; HuG FRQ coach; NREMT scenario sim, skill sheets; Ochem arrow pusher (range skipped), conformations,
reaction predictor, resonance, 3D viewer; AP Physics motion graphs, torque balance; AP Psych brain map, neuron;
AP Stats design randomizer, interval capture; A&P 3D anatomy, predict.
