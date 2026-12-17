# Tools v2: Organic Chemistry Arrow Pusher (brief and build notes)

Status file for the v2 rebuild of `ochem/tools/arrow-pusher.html` (free; rank 18 in `docs/tools-v2-rollout.md`, group B
"builders and drawers"). Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md`. Branch
`claude/tools-v2-arrow-pusher`, cut from `claude/tools-v2-all` (with Resonance v2 merged). NOT merged: an independent
reviewer runs first. The owner showed this tool's old screen as the example of "way too much going on".

## The one main idea (one screen)
**In a mechanism, curved arrows move electron pairs, and those moves make and break real bonds, one step at a time.**
A nucleophile's lone pair becomes a new bond to the electrophile; a bond's pair leaves with the leaving group; a proton
moves from one base to another. Atoms and bonds actually change, intermediates appear, species split and join.

Different from Resonance (atoms never move, no σ bond changes, the forms blend): here σ bonds break and form and the
pieces move. The same board and the same drag, so the two tools feel the same.

## Research (rule 10): what exists and what we took
"Read" means the page's text was fetched and read; none of the apps was run in a browser for this job.

| Source | How it works | Works | Confuses or is missing | What we took |
|---|---|---|---|---|
| Mechanisms (Alchemie), App Store text and Scott, "Is the pen mightier than the app" (Strathclyde, 2021, read) | Drag electron pairs from a bond or atom to another; bonds form as they land; feasibility feedback in real time | With the app students tried several mechanistic steps and used the feedback; on paper they considered one path and drew arrows without the chemistry | Some clicked through to the answer; both groups struggled when the hydrogens an acid–base step needs were not drawn | Drag the pair itself; instant, chemical feedback on the molecule; every hydrogen a step moves is drawn as a ball; Test yourself checks a whole step, so clicking through does not work |
| OrgChem101 "Mastering the Arrows" (uOttawa; Flynn et al., Chem. Educ. Res. Pract. 2020, read) | Videos that pause, a drawing tool for arrows and products, practice with instant feedback, "mapping" (number and highlight atoms and electrons) | Instant feedback was the most praised part; drawing products improved most | "The draw the arrow tool was hard to use"; long arrows hard to read | A forgiving drag (snaps to the nearest target that makes sense, a target almost under the finger is taken as meant); the product is drawn for the student from the arrows, step by step, which is the mapping done for them |
| Oxford "Interactive organic mechanisms" (curly arrow tutorial, read; Flash, not runnable) | SN1, SN2, E1, E2 with quizzes | A short fixed set of core mechanisms | Flash, gone | A short curated Explore set of core mechanisms |
| Resonance v2 on this branch (built and reviewed here; run) | Drag a lone pair or π bond on a ball and stick molecule; held push at ten electrons; spring back with the reason; forms row | Passed review; the drag, held state and spring back test well | Atoms never move (right for resonance, wrong here) | The whole board, shared (`ochem/assets/push-board.js`), with σ bonds as sources, pieces that move, a steps row in place of the forms row |
| Marvin JS and ChemDoodle electron flow arrows (read for Resonance) | Arrow from a source to an atom or bond midpoint, drawn as an automatic curve | Snap to atom or bond midpoint; the student never shapes the curve | No teaching feedback | Kept from Resonance |
| The old LevlPrep Arrow Pusher (run) | Three modes (Ready-made, Build, Challenge), 18 molecules in chips, tap source then tap target, a product pane beside, notes, a bookkeeping table, a mechanism strip | chem-core applies arrows by valence rules, so it can say why an arrow cannot happen; the challenges check by structure | 29 controls on one screen; the product beside the drawing instead of the molecule changing; nothing moves | The engine, its reasons, the 7 challenges and their checking, the 18 molecules and nudges, the quiz, all ids |

What ours does that none of the above do: the student's own arrows change the molecule in place (bonds break and form,
pieces drift apart or come together, charges move), and the row underneath shows where that step sits in the whole
mechanism.

## The design (Explore, one screen)
- **The board, the biggest thing:** the current structure as a ball and stick model on a lit wall (shared with
  Resonance): movable electrons violet (each lone pair two dots in a glow, each π bond a violet second stick), σ bonds
  grey sticks that can be grabbed too, a charge as a red or blue glow with a badge.
- **The main control is the molecule.** Grab a lone pair, a π bond or a σ bond and drag it to where its electrons go:
  the pair rides the finger, the curved arrow is drawn behind it, the nearest atom or bond that makes sense lights. On
  release the electrons fly along the arrow, the bonds and charges change, then the pieces move: a group that broke
  away drifts off, a new bond pulls its partner in. Tap then tap and the keys work too (as in Resonance).
- **Concerted steps:** a first push that leaves an atom past its octet (hydroxide onto the carbon of bromoethane: C at
  10 e⁻; a base onto a proton: H at 4 e⁻) is held: the arrow stays, the atom gets an amber ring and "10 e⁻", the cause
  line says "C: 10 e⁻ → a bond to C must break". The second push completes the step.
- **A push that cannot happen** springs back along a red arrow with the reason in a few words ("C has no lone pair",
  "Not connected", "One bond used twice"). A legal push that rarely happens is made, with a note pill ("1° C⁺: rarely
  forms", "O⁻ leaving: poor").
- **The steps row** on the tray: the mechanism's states as small line drawings (start, intermediate, product), an arrow
  between cards, the one shown framed in violet. A tap plays the textbook arrows to that state.
- **Names on the picture:** at the start the roles (Nucleophile, Electrophile, Leaving group; Base and Acidic H for the
  proton transfer), after a step each species by its formula (C₂H₆O, Br⁻), the count on an atom that is over.
- **Cause line:** "Move a pair → a bond forms or breaks" at the start; after a step the moves and what they made ("New
  O–C bond → C–Br breaks → Ethanol + Br⁻"); a takeaway when the mechanism's last state is reached ("SN2 is one step: a
  bond forms as the old one breaks.").
- **On the picture, quiet:** the mechanism picker and Undo. Purpose line: "Push electrons: bonds break and form, step
  by step." First visit cue: "Drag this lone pair" at hydroxide (shorter words on a narrow picture).
- **One colour per idea:** electrons and arrows violet; negative red, positive blue; an atom past its octet amber; a
  product green; a start grey; an intermediate violet.

### Five mechanisms in Explore (curated)
SN2 (bromoethane + hydroxide, one concerted step), Proton transfer (acetic acid + hydroxide), SN1 ionization
(2-bromopropane), HBr addition (propene + HBr: protonation to the secondary carbocation, then bromide), Acyl
substitution (acetyl chloride + methoxide: tetrahedral intermediate, then chloride leaves). Together: nucleophile to
electrophile, a leaving group leaving, a proton transfer, a π bond as the nucleophile, two step mechanisms with an
intermediate. Opens on SN2.

### What is on screen in Explore (counted; Playwright, opening, 1440 and 390)
Outside the picture: the purpose line (8 words), "Show me how", the cause line (2 pills, 6 words). One control outside
the picture. On the picture: the picker, Undo, the board (one focusable control), one button per state card (2 for
SN2), 6 names (3 roles, "Mechanism steps", "start", "product"), the cue on a first visit. No side panel, no readout
cards. The old screen: 29 controls.

### Explore against Test yourself
- **Explore:** free play as above on the five mechanisms. Nothing graded.
- **Test yourself**, one dropdown "What to practice":
  1. **Draw each step** (the old Mechanism challenge): the 7 challenges with the same ids (`sn2`, `acid-base`, `sn1`,
     `protonate`, `aldol`, `acyl`, `claisen`) in the picker on the stage. The student drags the step's arrows (they stay
     drawn on the unchanged structure, as on paper; only an arrow that cannot start or go where it goes springs back),
     then Check step. Right: the electrons move, the pieces move, the card is revealed. Wrong: the same checking and
     words as before ("Your arrows: … Not part of this step: … Still needed: something to happen at …"), unwanted
     arrows red. The same hint ladder and Show one arrow after a wrong check, the step marker, Show the target, Start
     over, the finished card (Next challenge, Try it again, Full explanation arrow by arrow, Check yourself, the lesson).
  2. **Any molecule** (the old Ready-made and Build your own): the 18 molecules in their four groups with their nudges
     ("Need a nudge?"), pushed freely; every real step kept in the row ("Your steps", tap a card to go back), the old
     notes in the panel (What you drew, Looks right, Worth a second look, Legal, but). Build your own (from "?") loads
     here as "Yours".
  3. **Check yourself: 6 questions**: the page's quiz, `OchemToolQuiz` slug `arrow-pusher`, the same generator and ids
     (`<molecule>:fc:<atom>`, `<molecule>:ec:<atom>`).
- Links keep working: `?start=<id>` (an Explore mechanism opens Explore; any other of the 18, e.g. `e2-butane` from the
  Reaction Predictor, opens Any molecule on it), `?chal=<id>` opens Draw each step, `?build=` loads the builder and Any
  molecule. `#chal`, `#any`, `#check` open Test yourself there.

### What moved
| From the old tool | Where it is now |
|---|---|
| Three modes (Ready-made, Build your own, Mechanism challenge) | Explore (5 mechanisms); Test yourself: Draw each step, Any molecule; Build your own in "?" |
| 18 molecules in chip groups | Any molecule's picker (same groups, ids, nudges) |
| Tap source, tap target on the molecule editor | Drag the electrons on the board (tap then tap and keys kept) |
| "What that produces" pane beside the drawing | The molecule itself changes; species named on the board |
| "Use this as the next step" and the mechanism strip | Steps happen as they land; the row (Your steps) goes back to any step |
| What happened notes, Legal but, commentary | Any molecule's panel; short pills in the cause line |
| Electron bookkeeping table | "?", Formal charges on the board (live) |
| Need a nudge? | Any molecule, the hint button |
| See it in 3D | "?", a link under the mechanism |
| Challenge: Check, hints, Show one arrow, Show target structure, step marker, finished card | Draw each step, same |
| Send to another tool | "?", Build your own, and the … menu |
| Check yourself | Test yourself part 3 |

## Decisions made for the owner
Each is also one line in `docs/tools-v2-owner-log.md`.
1. One screen in Explore; five curated mechanisms; the 18 molecules move to Test yourself, Any molecule.
2. The board, drag, snapping, held push and spring back are Resonance's, shared (`push-board.js`, `push-board.css`).
3. σ bonds can be grabbed (they are what breaks in a mechanism).
4. A first push that overfills an atom is held until the push that makes room.
5. Atoms move after a step (pieces translate; a sketch, no angles); SN2 inversion is not drawn and "?" says so.
6. A steps row (start, intermediate, product) replaces the product pane; a tap plays the textbook arrows.
7. In Draw each step the arrows are drawn and then checked together (Check), as before; no live product.
8. HBr is drawn beside the CH₂ end, so the textbook arrow is Markovnikov; grabbing the π bond at its other end attacks
   with that end (and gets the "1° C⁺" note).
9. Role names on the start (Nucleophile, Electrophile, Leaving group; Base and Acidic H for the proton transfer).
10. Takeaway sentences shortened to two lines on a phone; the full sentence is in "?".
11. Hydroxide in the SN2 molecule drawn a little closer and higher (room for the cue on a phone).
12. On a narrow card, species are stacked in the small drawing.

## Accuracy (checked 2026-11-18; ochem content always gets a check)
- **Engine unchanged:** chem-core applies the arrows (valence rules); the 7 challenges and their checking unchanged
  (unit tested as before); the quiz unchanged.
- **Explore paths:** every step of every mechanism applies with no error, changes the structure, keeps every atom within
  its octet (except the carbocations the steps are about), and its first arrow alone is held where the step is
  concerted (unit tests "arrow pusher v2").
- **Names:** Bromoethane + HO⁻ → Ethanol + Br⁻; Acetic acid + HO⁻ → Acetate + water; 2-Bromopropane → Carbocation + Br⁻
  (secondary); Propene + HBr → Carbocation + Br⁻ → 2-Bromopropane; Acetyl chloride + CH₃O⁻ → Tetrahedral intermediate →
  Methyl acetate + Cl⁻. Checked.
- **Markovnikov:** the textbook arrow gives the secondary cation (unit tested); the other end gives a primary cation,
  flagged.
- **Words checked:** "C: 10 e⁻ → a bond to C must break", "H: 4 e⁻", "SN2 is one step: a bond forms as the old one
  breaks", "A pair takes the H; the old bond's pair stays behind", "SN1 starts with the leaving group going on its
  own", "The + lands on the more substituted C; Br⁻ bonds there", "Add, then eliminate: C=O opens, then closes and Cl⁻
  leaves". No dashes as punctuation in the tool's copy; the engine's sentences are shown with them replaced.
- Not to scale and said so in "?": ball sizes, positions after a step (no bond angles, no inversion).
- Open points: `docs/ochem-needs-author.md`, "Arrow Pusher, tools v2".

## What was built
- `ochem/assets/push-board.js` and `ochem/assets/tools/push-board.css` (new, shared): the board's drawing, arrows,
  motion, drag, snapping, spring back, the small drawings, the colours. Resonance now uses them (its own drawing code
  removed; its sweep passes unchanged at 390 and 1440). `draw()` gained `pieces` (rigid groups that slide) and σ bond
  sources; `css: ['push-board']` in the registry makes the page builder link the shared stylesheet.
- `ochem/assets/tools/arrow-pusher.js` (rewritten; the bank, the challenges, their checking, plausibility and the quiz
  are the old code), `ochem/assets/tools/arrow-pusher.css` (new), the page (inline styles and the molecule editor
  script gone), `kit2: true` in the registry. `window.OchemArrowModel` (paths, outcome, completion, relax, words) and
  `window.OchemArrowChallenge` (as before).
- `ochem/assets/tools.css`: the old arrow pusher rules removed (about 70).
- `scripts/tools-v2/arrow-pusher-sweep.mjs`; unit tests in `scripts/test/tool-content.test.mjs` (4 new; `push-board.js`
  added to its core files).

## Checks run (2026-11-18)
- Sweep, one width per process at 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920: 67 or 68 states and 802 or 806
  checks per width, **0 failures** (the last run after the last change; it includes the words waiting while the pieces
  slide, which a mid change shot caught first). Smallest board share 5.7% (600) to 10%. Contact sheets:
  `/mnt/user-data/outputs/arrow-pusher-v2/sweep/`.
- `check-tool-use` with a local copy of its list: the tool reports frame v2 (open, touch, mode, use; nothing under
  automation).
- Preview: `/mnt/user-data/outputs/arrow-pusher-v2/index.html`; shots (opening, dragging, held, electrons moving, pieces
  moving, product, a tapped carbon, a two step replay at three moments, HBr start, the three Test yourself parts, at 390,
  768 and 1440, light and dark): `/mnt/user-data/outputs/arrow-pusher-v2/shots/`.
- Accuracy: checked by the builder against the engine and the unit tests above; no separate reviewer was available in
  this session, so the independent review should include the ochem accuracy pass.
- Unit tests (tool-content 45, ochem-tools-upgrade, ochem-url-compat, tool-use, ochem-premium, question-ids,
  synthesis-trainer: 110 pass), `build-tool-pages --check`, `check-site`, `check-weight --check`.
- Playwright: mouse and real touch (CDP) drags at 390 and 1440, light and dark, the held push, the step, replays of
  every mechanism, every challenge right and wrong, Any molecule, reduced motion (the sweep), no console errors.
  Performance, CPU x4, a full drag, a held push, a step and a two step replay: median 16.7 ms, p95 50 ms at 390 and
  1440 (machine load average about 9 from other sessions).
- Resonance's sweep after the shared board: 0 failures at 390 and 1440.

## What I am not happy with
- **Wide two molecule scenes are small on a 360 px phone** (Claisen, aldol: two species side by side; the board is
  limited by width). Readable and draggable, but small. Turning the scene a quarter turn on a phone is in the code
  (`V()`) but only when it gains 30%, which these do not.
- Positions after a step are translations of pieces: a bond angle can look odd (OH on the left of the carbon after
  SN2, no inversion).
- p95 frame time sits at the 50 ms bar under load; spikes are the first targets judged at the start of a drag
  (completion search) and the redraw at the end of a step.
- On a phone the product card of SN2 puts Br⁻ under the CH₂ with its badge between them; it reads as a separate ion
  but is close.
- No real phone, no screen reader pass, no real students.

## Review round 1 (2026-11-18, `/home/claude/review-arrow-pusher/REVIEW.md`: blocked on 3 must fix items; all done)
Where this section and the text above disagree, this section is the tool as it is now. The branch first took in
`origin/claude/tools-v2-all` (a8eda9ec; a merge, its `check-tool-use.mjs` kept, both sides of the owner log and the
status table kept).

### Must fix
1. **`?start=<an Explore mechanism>` opens it and keeps the address.** The kit opens Explore on SN2 while it is built;
   a linked mechanism is now loaded after the kit (and Test yourself is shown again if a hash asked for it). Covered by a
   url compat test (every `?start=` the site makes, from the Reaction Predictor's `MECH_LINK` and the course home, lands
   on a mechanism or a molecule; the boot loads it after the kit) and by the sweep (it opens `?start=sn1-secondary`,
   `propene-hbr`, `acetyl-chloride-nu` and `e2-butane` at every width and checks the board and the address).
2. **Claisen cards.** Groups drawn as one unit (Et) count in the small drawings now (`drawFlat(..., { groups: true })`
   in `push-board.js`; Resonance does not pass it and is unchanged), so the esters read –O–Et and the expelled ion
   reads EtO⁻. A badge keeps 2 px clear of every letter and badge (`{ clear: true }`, tried a little further out before
   giving up); letters stop closer to short bonds there, so π lines keep their length. A state molecules.js draws by
   hand (the Claisen and acyl tetrahedral intermediates, same atom keys) is placed as drawn there. The sweep now checks
   letter against letter and badge against letter inside every card.
3. **Two species on a phone.** When the page opens on a phone (under 641 px) and two species side by side would be drawn
   smaller than stacked, they start one above the other (Claisen, aldol, the proton transfer); every state of that
   board follows from it. Pieces that join are now placed the way they are drawn on paper: the new bond leaves the
   joining atom in its widest gap (nearest where the partner was, so SN2's hydroxide stays on the far side from
   bromine) and enters the other atom in its widest gap, turned to land clear of what is there. On a phone the
   intermediates follow this placement (stacked), on wider screens the hand drawings.

### Should fix
- Keyboard: targets in the same order as the drag's snapping, then chem-core's likely ends (an electron poor atom, a
  bond's own end), then distance: hydroxide's pair is offered the carbon first.
- "O⁻ leaving: poor" only when an oxide leaves a carbon on its own; an alkoxide pushed out as a C=O forms again on the
  same carbon (a tetrahedral intermediate collapsing) is not flagged; the full sentence says so. Unit tested (Claisen
  step 2, the acyl intermediate pushed back, hydroxide leaving ethanol).
- An ion in a card is set beside its old partner (level with its middle, clear of it), or under its far corner when
  that draws a narrow card larger: Br⁻ no longer sits under CH₂.
- "Show me how" step 1 points at the whole molecule, so its callout sits above or below it (0 balls under it at 390 and
  1440); names on the board are hidden while the tour is open.
- Performance: label placement measures every obstacle once and tests spots by arithmetic (it measured each try); the
  steps row's small drawings are cached per state and card size; "?" is filled after the frame; the address is written
  after the frame; a two step replay does not repaint between its stages; a change of molecule or the end of a step
  paints the board in one frame and the row and names in the next. Measured with CPU x4 on this machine (load average
  6 to 9 from other sessions, so single frames are noisy: idle frames reach 33 to 50 ms): drag median 16.7 ms; release,
  mechanism switch and replay usually top out at 67 to 117 ms, with occasional spikes above that in the noisiest runs.
  Script time per change is small (the profiler's own functions under 50 ms in total over a full session of pushes,
  a switch and a replay); what remains is the browser's layout and paint of the board. Not proven under 100 ms here.

### Nits
- The held state's screen reader text says the charges are "not settled while a push is held".
- With a note (1° C⁺) the moves keep their own words; the note takes the result's place.
- Not done: the O–Br stick of hydroxide pushed onto bromine can cross another atom while held.

### Checks (this round, after the last change)
- Sweep, one width per process at all ten widths: 71 or 72 states and 810 or 814 checks each (now with the four
  `?start=` links, letters against letters and badges against letters in every card), **0 failures**.
- Resonance's sweep: 0 failures at 390 (44 states) and 1440 (43).
- Unit tests 113 pass (2 new arrow pusher tests in `tool-content`, 1 in `ochem-url-compat`); `build-tool-pages --check`,
  `check-site`, `check-weight --check`.
- Preview and shots regenerated (`/mnt/user-data/outputs/arrow-pusher-v2/`), with the Claisen solved at 390 and 1440.

## Recheck 1 (2026-11-18, PASS; its badge note fixed before the merge)

On a 390 phone the Claisen intermediate card put the alkoxide's minus badge between CH₂ and its O, so it could be
read as either one's; a few badges sat 1 to 2 px from a letter. In the cards (`drawFlat` with `clear`, Arrow Pusher
only, so the Resonance cards do not change) a badge now takes the best place, not the first that fits: inside the
card, nearer its own atom than any other, at least 3.2 units (2 px on a phone, where the cards are drawn at about 0.65)
from every letter and badge, then as close to its atom as that allows, then on the far side from neighbouring
letters. The sweep checks every card badge: at least 2 px from every letter, nearer its own letters than any other,
and never about equally between two letters. It fails on the old code; 360 and 390 pass (72 states, 814 checks, 0
failures); the Resonance sweep at 390 passes (44 states, 397 checks).

## Range: practice that does not run out (owner 2026-11-30; plan written 2026-12-07 before building)

Branch `claude/tools-v2-ochem-arrow-range` (from `claude/tools-v2-all`). The owner: Explore has only 5 mechanisms;
arrow pushing is a skill students need many varied problems for, so this tool should feel like near unlimited
practice. The one idea does not change (curved arrows move electron pairs, and that makes and breaks bonds); only the
range does.

### What range, and why
Arrow pushing is learned by drawing the same few moves (a lone pair to an atom, a bond's pair onto an atom, a π bond as
the nucleophile, a σ bond shifting with its atom) on many different molecules, until the student sees the move, not the
molecule. So the range is (1) every mechanism type an Organic Chemistry 1 and 2 course asks students to draw with
two electron curved arrows, and (2) each type on several molecules and reagents, so the same mechanism is met on
molecules the student has not seen. A menu of five teaches five pictures; this teaches the moves.

Mechanism types (26; grouped as a textbook orders them):
- **Acids and bases:** proton transfer.
- **Substitution and elimination:** SN2; SN1 (ionize, solvent adds, solvent takes the proton); E2 (Zaitsev with a small
  base, Hofmann with tert-butoxide); E1; alcohol dehydration (acid); alcohol + HX (3° by SN1, 1° by SN2); epoxide
  opening under base (less substituted carbon) and under acid (more substituted carbon).
- **Alkenes and alkynes:** HX addition (Markovnikov); acid catalyzed hydration; carbocation rearrangement (1,2 hydride
  shift and 1,2 methyl shift); halogenation through the halonium ion; halohydrin (water at the more substituted
  carbon); HX addition to an alkyne (vinyl cation); acetylide alkylation; keto enol tautomerization (acid and base).
- **Carbonyls:** nucleophilic addition (hydride, a carbanion standing for a Grignard reagent, cyanide, acetylide, then
  the proton); hemiacetal formation (acid); acyl substitution (acid chloride with an alkoxide, a thiolate or ammonia);
  ester hydrolysis by base (saponification, with the final proton transfer).
- **Enolates:** enolate formation (LDA takes the less substituted α H); aldol addition; aldol condensation (E1cB
  dehydration); Claisen condensation (with the final deprotonation that drives it); Michael (conjugate) addition.
- **Aromatic and pericyclic:** electrophilic aromatic substitution (nitration; tert-butyl cation from tert-butanol in
  sulfuric acid; toluene and anisole attacked para, with "ortho too" said); Diels–Alder.

Out of range, said in "?": radical mechanisms (fishhook arrows move one electron; the board moves pairs), and
mechanisms whose reagents the valence engine cannot hold (metals such as Hg, Al, Fe, Mg drawn as atoms; ozonolysis;
hydroboration's four centre step). Simplifications a textbook also makes are named where they appear: "H⁻" stands for
NaBH₄ or LiAlH₄, "CH₃⁻" for CH₃MgBr; anti attack and SN2 inversion are not drawn (positions are a sketch).

### How the problems are made
- A new file, `ochem/assets/tools/arrow-pusher-mechs.js` (`window.OchemArrowLibrary`), holds one template per type. A
  template draws the reacting core at fixed places and fills slots with a substrate and a reagent from the template's
  own tables (alkyl groups, leaving groups, nucleophiles, bases, acids, carbonyls, rings), and gives the textbook
  arrows for each step, the names of each state, the roles to label, and its hints. Every combination that is real
  chemistry is a problem (combinations that are not are left out by rule: no SN2 at a 3° carbon, no identity
  reaction, no SN1 at a 1° carbon). Each problem is registered as a molecule (`OchemMolecules.register`), so the board,
  the links and the steps row treat it like any other.
- Nothing in a problem is an answer key the engine does not check: the arrows are applied by chem-core, every state
  is what the arrows make, and a unit test runs every problem: each step applies with no error, changes the
  structure, keeps every atom within its octet (a carbocation is under, never over), the first arrow of a concerted
  step is held, the named formulas match the species drawn (a condensed formula parser counts atoms and charge), and
  no two atoms overlap. A chemistry fact the engine cannot check (which carbon is attacked, which H is taken) is a
  choice in the template, each with its source below.
- The five curated mechanisms and the challenge molecules stay, with their ids, as the first examples of their
  types (`?start=sn2-bromoethane` and the rest land where they did).

### The navigation map (every screen, every button, where it leads, how you get back)
- **Explore** (opens on SN2, its first example):
  - "Mechanism" picker (on the picture, top left): the 26 types under their group names. Choosing one loads its first
    example (or the one last shown for that type). Back: pick again.
  - "New molecule" (beside the picker): the next example of the same type; after the last it starts again at the
    first. The picker does not move. Back: press again until it comes round, or pick the type again.
  - The board: drag a lone pair or a bond (as before); Undo (top right) steps back one push or step.
  - The steps row: one card per state; a tap plays the textbook arrows to it, or goes back to it. For a mechanism
    longer than the row has room for, the row shows the states around the one shown, with "Step 2 of 4" in its
    heading; the first and last cards stay tappable, so every state is reachable and nothing is a one way door.
  - "?": this mechanism arrow by arrow (as before), the list of types and what is not covered, formal charges, the
    key, the keyboard, Build your own.
- **Test yourself, Draw each step:**
  - "Practice" picker: "Mixed (all 26 types)" (first, the default), then each type, then the seven classic challenges
    (ids kept). A choice loads a problem from that pool. Back: pick again.
  - "New problem" (beside the picker): another problem from the same pool, never the one just shown.
  - The task card, Check, the hints, Show one arrow, Show the target, Start over: as before. Finished: "Next problem"
    (the same pool) and "Try it again".
  - `?chal=<classic id>` opens that challenge; `?chal=<problem id>` opens that problem with its type as the pool.
- **Any molecule** and **Check yourself: 6 questions**: unchanged.

### Sources (each type checked against at least one; see Accuracy below for what was checked)
Klein, *Organic Chemistry* (Wiley), the chapters on acids and bases, substitution, elimination, alkene and alkyne
additions, epoxides, aldehydes and ketones, carboxylic acid derivatives, enolates, aromatic substitution and
pericyclic reactions; Clayden, Greeves and Warren, *Organic Chemistry* (OUP); OpenStax *Organic Chemistry*
(McMurry); Master Organic Chemistry's mechanism pages (URLs in the Accuracy list).

### Accuracy (range, 2026-12-07)
Checked by the engine for every problem (unit tests "arrow pusher v2: every Explore mechanism..." and "arrow pusher
range: ..."): every step's textbook arrows apply with no error and change the structure; no atom past its octet in any
state; the first arrow of every concerted step is held and the rest complete it; every formula in a state's name
(about 600) is a species drawn in that state (a condensed formula parser against chem-core's formula); no two atoms
overlap. Checked by test for what the engine cannot see: HX, water and HX on an alkyne add to the carbon with more
carbons; halohydrin and acid epoxide opening put the nucleophile on the more substituted carbon, base opening on the
less; small bases give the Zaitsev alkene and tert-butoxide the least hindered H; LDA takes the less substituted α H;
EAS bonds the electrophile para to the group.

Sources, by what was read:
- Read in full text for this round (Master Organic Chemistry): halogenation and halohydrin formation (water opens the
  halonium at the more substituted carbon; solvent takes the proton),
  https://www.masterorganicchemistry.com/2013/03/15/alkene-bromination-mechanism/ ; the Claisen condensation (enolate,
  addition, collapse, and the final deprotonation of the β keto ester, pKa about 11 against 16, that drives it),
  https://www.masterorganicchemistry.com/2020/09/14/claisen-condensation-and-dieckmann-condensation/ ; imine formation
  (PADPED; proton transfers drawn as two steps, not intramolecular), which is why imines were left for a later round,
  https://www.masterorganicchemistry.com/2022/03/07/imine-formation-reactions-mechanisms/ ; the E2 mechanism page.
- Seen as search excerpts only (each confirms its type's arrows as drawn): hydrohalogenation and Markovnikov
  (/2013/02/08/markovnikovs-rule-1/), the SN1 mechanism (/2012/07/13/the-sn1-mechanism/), E1 against E2
  (/2012/10/10/comparing-the-e1-and-e2-reactions/), hydride shifts (/2012/08/15/rearrangement-reactions-1-hydride-shifts/),
  nucleophilic acyl substitution (/2011/05/06/nucleophilic-acyl-substitution/), aldol addition and condensation
  (/2022/04/14/aldol-addition-and-condensation/), keto enol tautomerism (/2022/06/21/keto-enol-tautomerism-key-points/),
  enolates (/2022/08/16/enolates-properties-reactions/), the Michael addition (/2023/05/24/michael-addition-reaction-conjugate-addition/),
  the Diels–Alder reaction (/2017/08/30/the-diels-alder-reaction/), ortho, para and meta directors
  (/2018/01/29/ortho-para-and-meta-directors-in-electrophilic-aromatic-substitution/), all on masterorganicchemistry.com.
- Checked for this round against a source each (coordinator 2026-12-07; full text read where marked, otherwise the
  page's mechanism section as returned by the search), all on masterorganicchemistry.com unless named:
  - Acid catalyzed hydration (read): protonation to the more stable carbocation, water adds, a weak base deprotonates
    and H₃O⁺ is regenerated; rearrangements can follow. /2023/09/15/hydration-alkenes-acid/
  - Alcohol dehydration (read): tertiary alcohols go E1 in strong acid; water leaves after protonation; the water
    formed (or HSO₄⁻) removes the β H. The tool writes the acid as H₃O⁺ (sulfuric acid in water).
    /2015/04/16/elimination-reactions-of-alcohols/
  - Alcohol + HX: primary alcohols by SN2, tertiary by SN1, after protonation. /2015/02/27/making-alkyl-halides-from-alcohols/
    and /2012/11/21/deciding-sn1sn2e1e2-1-the-substrate/
  - Epoxide opening, base: SN2 at the least substituted carbon, then proton transfer from the solvent (HO⁻, RO⁻, CN⁻,
    RS⁻ named). /2015/02/10/opening-of-epoxide-with-base/
  - Epoxide opening, acid (read): the oxygen is protonated first, the nucleophile attacks the more substituted
    (tertiary) carbon, whose C–O bond is the weaker. /2015/02/02/opening-of-epoxides-with-acid/
  - Acetylide alkylation: NH₂⁻ forms the acetylide; SN2 with methyl and primary halides only (secondary gives E2).
    /2013/05/01/acetylide-formation-alkylation/
  - Hemiacetal (acid): protonate the carbonyl oxygen, the neutral alcohol adds, a weak base deprotonates (three steps,
    as drawn). /2010/05/28/acetals-hemiacetals-hydrates/
  - Saponification: hydroxide adds, alkoxide is eliminated, then the carboxylic acid (pKa 4 to 5) is deprotonated.
    /2022/10/27/saponification-of-esters/
  - LDA enolate: LDA at low temperature gives the less substituted (kinetic) enolate. /2022/08/19/kinetic-versus-thermodynamic-enolates/
  - EAS nitration: NO₂⁺ is attacked by a ring π pair (C–N forms, C–C π and N–O π break); a weak base (water or HSO₄⁻)
    removes the H from the carbon bearing the nitro group. /2018/04/30/electrophilic-aromatic-substitutions-2-nitration-and-sulfonation/
  - EAS with the tert-butyl cation from tert-butanol and H₂SO₄: Friedel–Crafts alkylation, /2018/05/17/friedel-crafts-alkylation-acylation/
    (excerpt), and the standard undergraduate lab (sulfuric acid turns tert-butyl alcohol into the tert-butyl cation,
    which the aromatic ring attacks; seen as a search excerpt of a lab handout only).
  None of these changed a template: each matched what was drawn.
- Open points and simplifications: `docs/ochem-needs-author.md`, "ap-range".

### What was built (range)
- `ochem/assets/tools/arrow-pusher-mechs.js` (new, `window.OchemArrowLibrary`): 28 templates, 204 problems, each
  registered with `OchemMolecules.register`; `pos` places atoms by hand in a state where the automatic placement
  crowded them (halonium ring, Diels–Alder ring, rearranged cation, opened epoxide, alkyne product, Claisen chain).
  Loaded before `arrow-pusher.js` (page script tag); its own check-weight budget (19.6 KB gzipped, budget 23).
- `arrow-pusher.js`: MECHS = the five curated mechanisms plus the library; `TYPES`, `mechById`, `typeById`; arrows may
  carry an end (`[from, to, end]`); the picker lists types by group; New molecule and New problem (`.ap2-new`);
  practice pools (`poolOf`, `drawFrom`, `chalDef`); `?chal=<problem id>`; the windowed steps row; "?", What this tool
  covers. `arrow-pusher.css`: the picker row and the button; Undo icon only on phones.
- Tests: `tool-content` (names against formulas for about 600 formulas, the regiochemistry, every problem through the
  engine). Sweep: `scripts/tools-v2/arrow-pusher-sweep.mjs` now walks the first example of every type, Mixed and type
  pools in Draw each step with New problem; `--only id,id` and `--all` (every problem).

### Checks run (range, 2026-12-07)
- Unit tests: tool-content 51 pass (3 new or extended for the range), ochem-tools-upgrade, ochem-url-compat,
  tool-use, ochem-premium, question-ids, synthesis-trainer: all pass. `build-tool-pages --check`, `check-site`,
  `check-weight` pass.
- Sweep, one width per process at the ten widths, light, reduced motion (about 265 states and 3,230 checks per width).
  Everything about the board, the names, the cause line, clipping, controls, sideways scroll, the held pushes, every
  state reached through the windowed row, Draw each step solved by the textbook arrows and console errors passes. What
  fails is only the small drawings in the steps row of a few crowded mechanisms (card letters touching, a badge under
  2 px from a letter or between two letters, the second line of a double bond under 6 px): 6 to 18 checks at 768 to
  1920 (mostly Claisen and the rearrangement), 35 to 37 at 430 and 600, 95 at 390 and 196 at 360 (Claisen, EAS,
  halohydrin, aldol condensation, Michael, on 107 px phone cards). Listed below as left.
- Dark mode and Test yourself checked by shots at 390 and 1440.

### Steps row cards made clean (coordinator 2026-12-07)
- The two wider cards idea was dropped (no previous card). Instead each row is checked before it is drawn: if any of
  its cards would draw a bond under 20 px, a double bond's second line under 6.5 px, letters touching, or a charge
  badge under 2.3 px from a letter, nearer another atom's letters than its own, or between two letters, the whole row
  writes each species' formula (the condensed formula from the state's name where it fits the card, else the board's
  Hill formula), in board order. Three cards stay on a phone, so previous and next are always visible. Types written
  this way on their first example: 13 of 28 at 360 px, 8 at 768, 4 at 1440.
- In the cards, ions are set beside the main species only when there are two species (with three or more it put an
  ion against another small molecule, where its badge read as that molecule's).
- `push-board.js` (shared): card letters and badges carry `data-k` (the atom), so the sweep pairs a badge with its own
  letters; a bare carbon's badge has none. Nothing drawn changes; Resonance's sweep rerun.
- Hand placement where the automatic layout misled: the rearrangement's bromide away from the cation, Claisen's chain.
- The sweep draws the same problems every run (seeded) and takes `--dark` (and asserts the page is dark).

### Checks after the cards were made clean (2026-12-07)
- Sweep, one width per process, all ten widths, light and `--dark` (dark asserted): 262 to 263 states and 3,204 to
  3,208 checks per run, **0 failures in all 20 runs**.
- Resonance sweep at 390 (shared `push-board.js` changed): 44 states, 397 checks, 0 failures.
- `check-tool-use` with a local copy of its list holding the arrow pusher: tool-open, tool-touch (explore), tool-mode
  (quiz), tool-use; nothing sent under automation.
- Unit tests (tool-content 51, ochem-tools-upgrade, ochem-url-compat, tool-use), `build-tool-pages --check`,
  `check-weight`, `check-site`: pass.

### Left (range)
- A separate ochem accuracy review of the library (the usage rules ask for one); the independent tools v2 review.

## Depth: a pool per mechanism type (owner 2026-12-16)

Branch `claude/tools-v2-ochem-arrow-range`. The owner: tools meant to feel unlimited must have depth in every kind of
problem; SN1 had about three problems (two substrates), most types a handful. A student practising one type must get a
new problem of that type every time for as long as they keep going (`docs/tools-v2-builder-brief.md`, "Depth, not
just breadth").

### How the pools are made
- Each type's template fills its slots from wider tables (substrates with chains, branches, rings, benzylic and allylic
  carbons; Cl, Br, I; nucleophiles, bases, acids, solvents, carbonyl partners, dienes and dienophiles, ring positions).
  A type's pool is every combination the type's rules allow, written where the combinations are made
  (`sn2ok`, `E2_SET`, `enoOk`, `ALD_PAIRS`, `EAS_E`, ...): SN1, E1 and SN1 alcohol + HX only on a carbon that gives a
  tertiary or benzylic cation; SN2 never at a 3° carbon, at a 2° carbon only with a weakly basic nucleophile,
  tert-butoxide only on CH₃X, an acetylide not on a hindered carbon; E2 with a small base gives Zaitsev, with
  tert-butoxide Hofmann, and a primary halide only with tert-butoxide; HX, water and acid opening of an epoxide go
  Markovnikov (acid opening only where one carbon is tertiary or benzylic); rearrangement only where one 1,2 shift
  gives a more stable cation and no other shift competes; an ester enolate only with its own alkoxide or LDA; an
  unsymmetrical ketone only with LDA (the kinetic side); a crossed aldol or Claisen only with a partner that has no
  α H; no cyanohydrin from a hindered ketone and no cyanide Michael on an aldehyde; Friedel–Crafts alkylation only on
  neutral or activated rings; Diels–Alder groups placed by the ortho, para rule.
- The pool is a list of specs; a problem is built and registered only when it is asked for
  (`OchemArrowLibrary.get`), so the page does not build 1,600 molecules before the first picture (building all of them
  takes about 50 ms in Node; `all()` does it for the tests and the sweep). The first round's 204 problems lead their
  pools in their old order, so their ids (and `?chal=` links) open the same problems (200 of 204 start from the same
  species; some names are now written another way); the four SN2 problems that paired tert-butoxide with a primary
  halide (E2 in every textbook: sn2-14, 20, 39, 51) now open a new SN2 problem under the same id.
- Explore: "New molecule" walks the type's whole pool in a fixed shuffle, so nothing repeats until the pool is used up.
  Draw each step: each type keeps a shuffled deck; New problem deals the next card, Mixed picks a type and deals from
  that type's deck (shared with the type's own pool), and a deck is shuffled again only when it is empty, with the
  problem on screen put last.
- `arrow-pusher.js`: library problems become mechanisms on demand (`libMech`, `allMechs`); the decks (`deal`); hand
  drawn states are matched only against molecules.js records, never against library problems (so a layout does not
  depend on which problems were opened before); the "2° C⁺: borderline" note is not given for a benzylic or allylic
  cation; on a phone, two small species that reach the board's largest scale spread apart (up to 2.4 bonds) to fill
  the board; names on the board are placed with room for text a few per cent larger than first measured (11.5 px
  names render at 12 px after the first layout in Chromium at 430 px), and placed again on the next frame if one grew;
  `view.open`, `view.go`, `view.hold` for the sweep.
- Sweep: `--all` runs every problem of every pool inside the page (open, every state, the first arrow of each
  concerted step held; one frame per state, so it measures what a person sees), about 7,400 states per width;
  `--shard i/n` and `--ids a,b` narrow it. The default run (the first problem of every type, dragged by mouse) and the
  rest of the sweep are unchanged.
- `push-board.js` (shared, two lines): the card fit counts the letters of a CH₃ on a ring (it skipped every atom next to
  a ring, so a ring's CH₃ crossed its card edge); a group drawn as one label (iPr, tBu) no longer throws when its
  letters do not fit at 11 px. Resonance's sweep rerun.

### Pool size per type

| Type | Problems | What varies |
| --- | ---: | --- |
| Proton transfer | 136 | 15 bases × 16 acids, every pair that runs forward by at least 2 pKa units |
| SN2 | 231 | methyl; ethyl, propyl, butyl, benzyl, allyl; isobutyl, isopropyl and sec-butyl (weakly basic nucleophiles only) × Cl, Br, I × 12 nucleophiles by rule |
| SN1 | 99 (+ the Explore only lead) | 11 substrates (tert-butyl, tert-amyl, 3-methyl-3-pentyl, triethylmethyl, 2-methyl-2-pentyl, 2,3-dimethyl-2-butyl, 1-methylcyclohexyl, 1-methylcyclopentyl, 1-ethylcyclohexyl, cumyl, 1-phenylethyl) × Cl, Br, I × water, methanol, ethanol |
| E2 | 150 | 22 substrates and orientations (Zaitsev and Hofmann pairs, cyclohexyl, 1-methylcyclohexyl) × Cl, Br, I × the bases their rule allows |
| E1 | 99 | the 11 SN1 substrates × Cl, Br, I × water, methanol, ethanol (Zaitsev; in a ring the C=C inside it) |
| Dehydration | 36 | the 11 plus cyclohexanol × H₃O⁺, H₂SO₄, H₃PO₄ |
| Alcohol + HX | 43 | the 11 by SN1 × HCl, HBr, HI; 5 primary alcohols by SN2 × HBr, HI |
| Epoxide, base | 50 | 5 epoxides (ethylene, propylene, 2,2-dimethyl, 1,2-epoxybutane, styrene oxide) × 10 nucleophiles (HO⁻, RO⁻, CN⁻, RS⁻, HS⁻, N₃⁻, acetylide, H⁻, CH₃⁻) |
| Epoxide, acid | 28 | 4 epoxides with a tertiary or benzylic carbon × water, 3 alcohols, HCl, HBr, HI |
| HX + alkene | 57 | 19 alkenes (chains, branches, tetrasubstituted, styrenes, 1-methylcyclohexene, methylenecyclohexane, 1-methylcyclopentene) × HCl, HBr, HI |
| Hydration | 19 | the 19 alkenes |
| Rearrangement | 24 | 4 alkenes (hydride and methyl shifts) × HBr, HCl, HI, water, methanol, ethanol |
| Halogenation | 24 | 12 alkenes (cyclohexene and cyclopentene, styrene, 3,3-dimethyl-1-butene) × Br₂, Cl₂ |
| Halohydrin | 48 | the 12 alkenes × Br₂, Cl₂ × water, methanol (a haloether) |
| HX + alkyne | 24 | 6 terminal and 2 symmetrical internal alkynes × HCl, HBr, HI |
| Acetylide + RX | 56 | 7 alkynes × 8 methyl, primary, benzylic and allylic halides |
| Tautomerization | 36 | 9 enols (aldehyde, ketone, aryl ketone, ring) × acid, HO⁻, CH₃O⁻, CH₃CH₂O⁻ |
| Addition to C=O | 70 | 12 aldehydes and ketones (rings, aryl) × H⁻, 3 Grignard carbons, CN⁻, acetylide |
| Hemiacetal | 32 | 8 carbonyls × 4 alcohols |
| Acyl substitution | 72 | 6 acid chlorides and 2 anhydrides × 5 alkoxides and thiolates, 4 amines |
| Saponification | 30 | 6 acyl groups × 5 alkoxy and phenoxy groups |
| Enolate formation | 47 | 15 aldehydes, ketones and esters × the bases their rule allows |
| Aldol addition | 30 | 15 pairs (4 self, 11 crossed) × HO⁻, CH₃CH₂O⁻ |
| Aldol condensation | 30 | the same 15 pairs × HO⁻, CH₃CH₂O⁻ |
| Claisen | 24 | 4 esters × methyl or ethyl (with its alkoxide) × self, benzoate, formate |
| Michael addition | 33 | 7 acceptors (enones, enals, an acrylate, mesityl oxide, cinnamaldehyde) × 2 thiolates, CN⁻, malonate, acetoacetate |
| Aromatic (EAS) | 28 | 15 rings nitrated (6 meta directors, attacked meta; not phenol), alkylation of 7 neutral or activated rings by the tert-butyl and isopropyl cations |
| Diels–Alder | 35 | 5 dienes (butadiene, 2,3-dimethyl, isoprene, piperylene, 2-methoxy) × 7 dienophiles |
| **All** | **1,591** | plus the 5 curated mechanisms that lead their types |

Why some pools are under 30:
- **Hydration (19):** the reagent is fixed (water and acid); every alkene that gives one Markovnikov alcohol without a
  rearrangement and that the board can draw is in.
- **Rearrangement (24), HX + alkyne (24), Halogenation (24), Claisen (24), Epoxide, acid (28), EAS (28):** the
  chemistry, not the drawing: few alkenes have exactly one shift to a more stable cation and no competing one
  (3,3-dimethyl-1-pentene could shift methyl or ethyl); HX adds cleanly only to terminal or symmetrical alkynes; X₂ has
  two halogens that add cleanly; a Claisen needs an ester with two α H and a partner without competing enolates; acid
  opening is clean only with a tertiary or benzylic carbon; Friedel–Crafts fails on deactivated rings.
- **Left out because of the drawing:** tosylates (the board draws OTs as one group, which cannot
  take the leaving pair); 1-methylcyclohexyl E2 by Hofmann (no clean regular ring at Cα with the leaving group anti);
  vinylcyclohexane and cyclopentanone enolates (ring placement); allylic SN1 (two products from one cation, not a
  one answer problem).

### Sources for the new substrate classes (checked 2026-12-16)
- OpenStax *Organic Chemistry* 11.5: SN1 "best for tertiary, allylic, and benzylic halides"; a secondary benzylic
  cation is about as stable as a tertiary one (its worked example treats a secondary benzylic substrate as SN1);
  water and methanol as SN1 solvents. https://openstax.org/books/organic-chemistry/pages/11-5-characteristics-of-the-sn1-reaction
- LibreTexts (Morsch) 11.12, summary of reactivity: primary halides give E2 with a strong hindered base (tert-butoxide),
  SN2 with a good nucleophile; secondary give SN2 with a good nucleophile that is a weak base in a polar aprotic
  solvent, E2 with a strong base; tertiary give E2 with a strong base, SN1 and E1 with a weak one in a protic solvent.
  https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_I_(Morsch_et_al.)/11%3A_Reactions_of_Alkyl_Halides-_Nucleophilic_Substitutions_and_Eliminations/11.12%3A_A_Summary_of_Reactivity_-_SN1_SN2_E1_E1cB_and_E2
- Master Organic Chemistry, epoxide opening with base: the least substituted carbon; hydroxide, alkoxides, Grignard
  reagents, cyanide, thiolate, azide. https://www.masterorganicchemistry.com/?p=8738 . With acid: the more substituted
  carbon; HCl, HBr and HI open epoxides too. https://www.masterorganicchemistry.com/2015/02/02/opening-of-epoxides-with-acid/
  (benzylic under acid: the author's note that attack goes to the carbon best able to hold the + ; Klein, epoxides).
- Master Organic Chemistry, bromination: no shifts (a halonium, not a free cation); alcohol solvents give haloethers by
  the halohydrin mechanism; cyclohexene gives trans 1,2-dibromide. https://www.masterorganicchemistry.com/2013/03/15/alkene-bromination-mechanism/
- Master Organic Chemistry, Friedel–Crafts: strongly deactivated rings (CF₃, NO₂, SO₃H) react poorly; halogens are OK
  (left out here to keep to the clearest cases); a stable cation from protonating an alkene.
  https://www.masterorganicchemistry.com/2018/05/17/friedel-crafts-alkylation-acylation/
- Master Organic Chemistry, Claisen: a crossed Claisen with one enolizable ester; the alkoxide matches the ester's OR.
  https://www.masterorganicchemistry.com/2020/09/14/claisen-condensation-and-dieckmann-condensation/
- Master Organic Chemistry, Michael: enolates (the malonic ester enolate), amines, thiolates; acceptors include
  unsaturated esters and nitriles; 1,2 addition competes (faster at the carbonyl).
  https://www.masterorganicchemistry.com/2023/05/24/michael-addition-reaction-conjugate-addition/ ; OpenStax 23.10:
  donors include β-keto esters and diethyl malonate, acceptors propenal, 3-buten-2-one, ethyl propenoate.
  https://openstax.org/books/organic-chemistry/pages/23-10-conjugate-carbonyl-additions-the-michael-reaction
- Master Organic Chemistry, aldol: a crossed aldol with a non-enolizable partner; Claisen–Schmidt (a ketone enolate
  and an aldehyde); E1cB with heat. https://www.masterorganicchemistry.com/2022/04/14/aldol-addition-and-condensation/
- Master Organic Chemistry, kinetic and thermodynamic enolates: LDA at low temperature, the less substituted enolate
  (2-methylcyclohexanone in its reference 8). https://www.masterorganicchemistry.com/2022/08/19/kinetic-versus-thermodynamic-enolates/
- Master Organic Chemistry, elimination of alcohols: H₂SO₄, TsOH or H₃PO₄ with a secondary or tertiary alcohol: E1.
  https://www.masterorganicchemistry.com/2015/04/16/elimination-reactions-of-alcohols/
- OpenStax 21.5: anhydrides give esters with alcohols and amides with amines; the other half leaves as a carboxylate.
  https://openstax.org/books/organic-chemistry/pages/21-5-chemistry-of-acid-anhydrides
- Diels–Alder ortho, para rule (a group on C1 of the diene: "ortho"; on C2: "para"): the regioselectivity section of
  https://en.wikipedia.org/wiki/Diels%E2%80%93Alder_reaction (Klein and Clayden teach the same rule).
- Unchanged from the first round's list (Accuracy above): Markovnikov, hydride and methyl shifts, acyl substitution,
  saponification, keto enol tautomerism, enolates, EAS directors.
- Open points: `docs/ochem-needs-author.md`, "ap-depth".

### Checks run (depth, 2026-12-16)
- Unit tests: tool-content (every problem of every pool through the engine: arrows apply, octets, held first arrows,
  names against drawn formulas (over 5,000), no overlaps; pool sizes; no repeated problem in a type; Markovnikov,
  Zaitsev and Hofmann, epoxides, LDA, SN1 and SN2 substrates, para and meta), ochem-*, tool-use: 118 pass.
- Sweep `--all` at the ten widths, light and `--dark`: 7,428 to 7,429 states and 89,195 to 89,199 checks per run,
  **0 failures in all 20 runs**, with the default walk (first problem of every type dragged by mouse, Draw each step,
  Any molecule, replays) in each run as well.
- Resonance sweep at 390 (shared `push-board.js` changed): 44 states, 397 checks, 0 failures.
- `check-tool-use` with a local copy of its list holding the arrow pusher, and as committed: pass.
  `build-tool-pages --check`, `check-weight` (mechs 32.8 of 37 KB), `check-site`: pass.

### Ochem accuracy review (2026-12-17) and its fixes
Review: `/home/claude/review-arrow/REVIEW.md` (not in the repo; the first ochem review of the library, verdict BLOCK on
four small items). Fixed:
- **Anhydride names:** the leaving group is written from the carbonyl carbon outward, `(OCOCH₂CH₃)`, not
  `(OCOCH₃CH₂)`. `center()` now writes every bracketed group that way (`br()`: (CH₂CH₃), (CH₂CH₂CH₃), CH(CH₃)₂,
  C(CH₃)₃) and merges equal groups: `CH₃CH(CH₂CH₃)OH`, `CH₃CH₂C(CH₃)₂OH`, `(CH₃CH₂)₂C(CH₃)OH`, `C₆H₁₀(CH₂CH₃)OH`.
- **Isobutyl halides with HO⁻, CH₃O⁻, CH₃CH₂O⁻ are not SN2** (β branched: mostly E2; isobutyl bromide with ethoxide
  gives about 60% 2-methylpropene, Solomons and Wade). `sn2ok` applies `S.branched` to these bases as it did to
  acetylide; isobutyl keeps I⁻, Br⁻, CN⁻, N₃⁻, HS⁻, CH₃S⁻ and the other weak bases. SN2 240 to 231.
- **SN1 with an ethyl on the cation** (tert-amyl, 3-methyl-3-pentyl, triethylmethyl, 1-ethylcyclohexyl; 36 problems):
  the attacking solvent waits at (118, 178) instead of (106, 150), clear of the ethyl's CH₃ at (94, 124).
- **Aldol condensation with an acetophenone donor and ethoxide** (3 problems): the base waits at (222, 234) with its
  chain turned left, out of the phenyl ring.
- Should fixes: `sn1-secondary` (2-bromopropane, ionization only) is `exploreOnly`: in Explore and Any molecule, out of
  SN1 Practice and Mixed (`practiceOf` in arrow-pusher.js); the acyl amine waits lower right (204, 198) for an ethyl or
  propyl acyl group, so the board's names stay apart; phenol is no longer nitrated (dilute HNO₃ alone in textbooks,
  mixed acid oxidizes it; EAS 29 to 28); the water after LiAlH₄, a Grignard reagent or an acetylide is said to be added
  in a second step (the problem's take and the type's ?), still drawn from the start so the proton has a source;
  isopropanol on styrene oxide (acid opening) turned down, clear of the ring.
- New test (tool-content): in every state of every problem no atom of one species is within the two radii of an atom
  of another (every SN1 and aldol condensation state included); isobutyl SN2 only with weak bases; no bracketed group
  written from its far end and no unmerged (CH₃)(CH₃); sn1-secondary out of Practice; no phenol nitration.
- Checks: tool-content 52 pass; ochem-* (56) and tool-use (11) pass. Sweep `--all`: 390 light and dark 7,396 states
  and 88,804 checks each, 1440 light and dark 7,395 states and 88,800 checks each, **0 failures** in all four; resonance
  sweep at 390: 44 states, 397 checks, 0 failures. check-site, check-weight (mechs 34.1 of 37 KB) and
  `build-tool-pages --check` pass.

### Left (depth)
- The independent tools v2 review.
