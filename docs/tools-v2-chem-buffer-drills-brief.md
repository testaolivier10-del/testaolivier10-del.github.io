# Tools v2: AP® Chemistry Buffer calculations (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-chem3`, cut from `claude/tools-v2-all`); waiting for the
independent review (accuracy check included). NOT merged. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`; contested points are under `chem-lean3-v2` in `docs/apchem-needs-author.md`.

## Which page this is (read first)

The pipeline's `chem3: chem-buffer-drills` names rollout row 105, `chem/tools/buffer-drills.html`. That page was already
rebuilt on 2026-11-24 as **Buffers** (`docs/tools-v2-chem-buffers-brief.md`: two beakers, buffer against water, under
HCl and NaOH droppers; reviewed and integrated). It is the *why* of buffers. The lead's brief for this round asked for a
tool that is different from it and built for the *calculations*: Henderson-Hasselbalch with the ratio drawn, moles
first with the stoichiometry table, capacity, choosing a buffer by pKa and the half-equivalence point, with deep
practice. Rewriting `buffer-drills.js` would have deleted the reviewed Buffers tool and its Explore, so this is a new
page beside it, as the owner's rule asks ("similar tools stay separate: more tools, each more specific"):

| | Buffers (`buffer-drills`, unchanged) | Buffer calculations (`buffer-calculations`, new) |
|---|---|---|
| The idea | A buffer soaks up acid or base and water cannot | A buffer's pH is the log of the ratio of its two forms: moles first, then the ratio |
| Explore | Two beakers, droppers, two pH meters | Four screens: Ratio, Moles first, Halfway, Choose |
| Test yourself | The old drill, ids `buffer-drills:<ctx>:<step>` | Five generated kinds, ids `buffer-calculations:<pair>:<step>` |

The data are `chem/data/tools/buffer-calculations.json` (the build serves each page its own file), not
`buffer-drills.json` as the round's brief said; the validator checks every pair both files list has the same K and
formulas, so the two never drift. The new page is Premium (`"premium": "tools"`, as Buffers), registered in
`chem/data/pages.json`, and links to Buffers from its "?". This adds a ninth AP® Chemistry tool page: an owner decision
(owner log), reversible by removing the page entry. Nothing on the Buffers page changed.

## The one idea (rule 11) and the four screens

**A buffer's pH comes from the ratio of its two forms, so every buffer calculation is moles first, then the log of the
ratio.** Four screens, one idea each, on one lab bench (tabs Ratio, Moles first, Halfway, Choose):

| Screen | The idea | Picture | Main control | The sheet (from what is drawn) |
|---|---|---|---|---|
| Ratio | pH = pKa + log(base / acid) | A beaker of 22 particles (1.00 mmol each, 100.0 mL): the acid form vermillion with its white H; the base form blue with its charge | A knob on a ruler that *is* Henderson-Hasselbalch: the ratio on a log scale on top, the pH under it; each step turns one particle | The counts, pH = pKa + log(n / n), the result |
| Moles first | Strong acid or base reacts first, in moles; capacity | The beaker (5 or 10 mmol of each form) under an HCl and an NaOH dropper | A knob: HCl to the left, NaOH to the right, 1.00 mL of 1.00 M (1.00 mmol) a step; capacity ticks at ± n | The reaction, the Before, Change, After table in mmol, then the pH from the After row (or from the leftover in the total volume) |
| Halfway | At half-equivalence [HA] = [A⁻], so pH = pKa | A burette over a flask whose liquid rises, a lens of 20 particles (0.125 mmol each) | A knob on the titration curve, 1.25 mL (one particle) a step, 0 to 40.00 mL | The volume and counts, the pH line; "pH = pKa" and the guide lines at 12.50 mL, the equivalence line at 25.00 mL |
| Choose | The best buffer has the pKa nearest the target; mix it | Six bottles on two shelves whose edge is the pH scale, each at its pKa with its useful range (pKa ± 1) as a band on the shelf | The target pH knob on the scale (3.20 to 11.00, 0.05 steps) | The pair, ratio = 10^(pH − pKa), V(base form) = 100.0 × ratio / (1 + ratio); two graduated cylinders to that volume and the 100.0 mL beaker |

Buffers in Explore: acetic acid, hypochlorous acid and ammonia (chips; the shelf has six). Phosphate and carbonate are
kept out of Moles first and Halfway (their acid forms are also bases; see Accuracy).

### Navigation map (every screen, every button, the way back)

| Screen | What is on it | Where each thing leads | Back |
|---|---|---|---|
| Explore, Ratio (opens here) | tabs; Buffer chips; purpose line, Show me how; the beaker, the ruler with its knob, the sheet; cause line; Start over (once moved) | knob: particles turn; chip: the other buffer (cross fade); tab: that screen; Start over: 11 : 11 again; Show me how: three callouts; "?": the help sheet; Test yourself (top bar) | |
| Explore, Moles first | as Ratio, plus "Each form" 5 / 10 mmol; droppers; the table | knob: drops fall one by one (or go back one by one) | tabs |
| Explore, Halfway | burette, flask, lens, the curve on graph paper | knob on the curve | tabs |
| Explore, Choose | shelves, the target knob, the cylinders and the working | knob | tabs |
| Test yourself | "Kind of problem" (Any kind and the five kinds), the problem and its figure on the stage, one step at a time (Check, Hint, Show the answer after a try), the finished card (New problem, Full explanation, Read the lesson) | as every drill on the shared frame | "Explore" (top bar) returns to the screen as left |
| "?" | the four screens, Henderson-Hasselbalch, moles first, where the formula stops, what is not drawn, the shelf with its K values, how Test yourself checks, links to the notes and to Buffers | Show me how closes it and starts the tour | close or Esc |

### What is on screen in Explore (counted at 1440, Ratio, opening state)
Outside the picture: 4 tabs, "Buffer" and 3 chips, the purpose line (10 words), Show me how, the cause line (4 pills).
On the picture: the beaker with 22 particles and the key (2 formulas), the ruler (title, 9 ratio ticks, 5 pH ticks, the
knob), the sheet (a heading, 2 count lines, 3 equation lines, the pH). No side panel.

## Research (rule 10)

Seen means the page itself was opened in this round or in the Buffers round (whose table this extends); text only means
only a description could be read. No new search was run (lean process: the Buffers and Titration briefs had the field).

| Source | What it does | What we took |
|---|---|---|
| dmccreary buffer visualizer (seen, Buffers round) | Sliders for [HA], [A⁻], pKa; pH from HH | The ratio as the thing to change; ours draws the two forms as particles and the ruler as the equation |
| Northwestern NetLogo Buffer model (seen, Buffers round) | Coloured dots react; HH everywhere | Which form takes the drop; the exact pH where HH fails |
| Purdue "Evaluating buffer effectiveness" (seen, Buffers round) | Small measured additions; half-equivalence named | Additions in mmol; the half-equivalence screen |
| ChemCollective buffer labs (text only) | Design a buffer at a target pH from stock solutions | Choose: mix two 0.100 M solutions to a volume |
| The Titration curve reader (ours) | The curve drawn from the exact pH | Halfway draws the same exact curve (ApChemMath.titration) |
| Khan Academy and textbook BCA ("ICE" for strong acid) tables (known) | Before, Change, After in moles | Moles first's table, filled from the drops landed |

What ours does better: the numbers are never typed or computed out of sight. The student moves one thing and sees each
quantity of the calculation as something drawn (the counts, the drops in the table, the dot on the curve, the liquid in a
cylinder), and the sheet writes the arithmetic with those very numbers.

## Explore against Test yourself

- Explore: free play, nothing graded. Every change animated (a particle's H fades in or out; a drop falls, its ion meets
  the form that takes it, an H⁺ hops across, the water fades; the cylinders fill), with the counts changing when the H is
  halfway across. A drag back undoes drops one by one in reverse. Reduced motion: the result at once with a cross fade.
- Test yourself: five kinds generated without end by `ApChemMath.bufcalc.generate` (`chem-tool-math.js`, its own block):
  1. **pH from the amounts** (`hh`): concentrations; moles in a volume (with the ratio step); a mixture of two solutions
     (moles from M × L first); the ratio for a target pH; K from a measured pH.
  2. **Strong acid or base added** (`add`): the buffer as concentrations or moles; HCl, HNO₃, NaOH or KOH as moles or as
     a volume of a solution; steps: moles added (when a volume), the After row (base form, acid form), the new pH. The
     figure is the Before, Change, After table, filled as each step is answered.
  3. **Capacity: held or exceeded** (`capacity`): the capacity in moles, the moles left over (0 if none), the pH (HH, or
     the leftover over the total volume). Held and exceeded are about even, never within 10% of the capacity.
  4. **The half-equivalence point** (`half`): the equivalence and half-equivalence volumes, then either pH at
     half-equivalence (= pKa) and the pH at another volume from the ratio of volumes, or pKa read from a table of meter
     readings and K from it; the figure is the exact curve with the readings as dots, the half-equivalence guide drawn
     once that step is answered.
  5. **Choose a buffer** (`choose`): four pairs listed with Ka or Kb; pick the best, its pKa, the ratio, the volume of
     the base form's 0.100 M solution in 100.0 mL. The figure shows the target on a pH scale, then each pair's range.
- Record ids `buffer-calculations:<pair>:<step>`; `?seed=` and `#quiz` open Test yourself; the chem adapter's no-repeat
  block is unchanged and used as is.

### Practice depth (counted by `scripts/test/apchem-buffer-calculations.test.mjs`, 400 problems dealt as the drill deals them)

| Kind | Distinct problems | Distinct final answers | Distinct answer sets | Floors in the test |
|---|---|---|---|---|
| pH from the amounts | 399 | 298 | 380 | 390 / 260 / 360 |
| Strong acid or base added | 400 | 287 | 400 | 390 / 250 / 380 |
| Capacity | 400 | 203 | 400 | 390 / 180 / 380 |
| Half-equivalence | 400 | 160 | 397 | 390 / 140 / 380 |
| Choose a buffer | 399 | 266 | 355 | 390 / 230 / 320 |

Final answers repeat more than problems because a pH has two decimals (a pair's pHs run in steps of 0.01 over about two
units) and a K read off a curve has two figures. Twelve pairs (acetic, formic, hydrofluoric, nitrous, chloroacetic,
hypochlorous, hypobromous acid, dihydrogen phosphate, hydrocyanic acid, hydrogen carbonate, ammonia, methylamine); every
pair appears in every kind it is allowed. The pools are continuous (three-figure amounts), so each kind holds thousands.
A run of 12 with the no-repeat block never repeats a problem and its 12 answer sets all differ.

Also tested: every variant of every kind comes up (no kind is one template); equivalent typed answers count (the key,
the key rounded as shown, three figures, e notation, "× 10^"); work from pKa as written always counts; every authored
slip is outside the tolerance; in Choose the key is the only longest option in under 40% and the only shortest in under
40% of 1200 problems, no pair is the key in more than 45% of the problems it appears in, and the key's pKa is the lowest
or the highest of the four often enough (not "always the middle one").

## Accuracy

- **Model:** `ApChemMath.bufcalc` (pair, react, method, hhOk, generate). `method` is the exam's method: HH with pKa as
  written (two decimals) while both forms are there in a ratio from 1 : 10 to 10 : 1; the exact pH (charge balance with
  water, `ApChemMath.bufferState`, as the Buffers meter) outside it; a weak acid or base alone (the quadratic); the
  leftover strong acid or base over the total volume. The validator checks every Explore state is within 0.03 of the
  exact pH (HH states within 0.02).
- **Validator** (`scripts/lib/apchem-tool-checks/buffer-calculations.mjs`, run by `check-apchem-content`): 300 seeds per
  pair and kind; every key recomputed from the numbers printed in the problem (pKa, HH, M × L, the After row, the
  leftover over the total volume, the equivalence volumes, the readings, the nearest pKa and the mix); HH problems within
  0.02 of the exact pH; capacity never within 10% of the limit; Choose has one defensible answer (the next pair at least
  0.5 farther, the best within its range); half-equivalence readings within 0.03 of pKa; the K values match the Buffers
  drill and have two figures; an amphiprotic acid form (an anion that still has an H to give) is marked and never gets
  capacity or titration problems. Explore: all 19 ratios, every drop of both amounts both ways for the three buffers,
  every titration step (and the curve agrees with the flask), every target on the shelf (the rounded volumes give the
  target within 0.006).
- **Significant figures** (authoring guide): pH and pKa with two decimals (K has two figures); moles, volumes and
  concentrations with three figures; ratios and K with two or three. Volumes are written with their decimal point
  (100.0 mL, 25.0 mL), never "250 mL".
- **Constants:** the Unit 8 values (`docs/apchem-needs-author.md` unit8-values), Kw = 1.0 × 10⁻¹⁴ at 25 °C. No OpenStax;
  no released questions; logs only (Unit 8, after topic 5.3).

## What was built

- `chem/assets/tools/buffer-calculations.js` and `.css` (new); `ApChemMath.bufcalc` appended to
  `chem/assets/tools/chem-tool-math.js` as its own block (nothing above it changed).
- `chem/data/tools/buffer-calculations.json` (pairs, Explore settings), the page entry in `chem/data/pages.json`
  (`"kit2": true`), the generated page, tool data and course pages (`build-apchem`).
- Validator, tests and the sweep `scripts/tools-v2/chem-buffer-calculations-sweep.mjs` (on `chem-lean-sweep-lib.mjs`).
- No change to the kit, the studio, the chem adapter (`chem-tools.js`, its no-repeat block included) or the Buffers page.

## Checks run (2026-12-23)

Run as the round's brief asked (2 cores: only these):
- `node --test` on `scripts/test/apchem-buffer-calculations.test.mjs` (11 pass) and the AP® Chemistry tool tests
  (`apchem-tools`, `apchem-tool-depth`, `apchem-tool-review-fixes`, `-lean2`): 48 pass in all.
- `check-apchem-content` (0 failing, the new validator included), `build-apchem --check` (359 files).
- `check-site`: OK (the page added to `sitemap.xml` and `scripts/sitemap-dates.json` by hand, with its real content hash,
  so other pages' dates do not churn; `build-sitemap --check` lists all 2117 pages). `check-weight --check`: all 665
  budgets in range.
- `check-tool-use` with a local, uncommitted copy listing only this page: tool-open, tool-touch(explore),
  tool-mode(quiz), tool-use; nothing sent under automation. `scripts/check-tool-use.mjs` is unchanged.
- `check-legibility chem/tools/buffer-calculations.html`: nothing flagged (it renders the page as a visitor without
  Premium sees it).
- The sweep at 390 × 844 and 1440 × 900, light and dark (the dark run asserts the page is dark): 112 states and about
  3,300 checks per width, 0 failures. States: Ratio at 2, 6, 11, 16, 20 for the three buffers; Moles first at −8 to +8
  (5 mmol) and −13, −4, 10, 12 (ammonia, 10 mmol); Halfway at 0, 1, 5, 10, 19, 20, 21, 32 (acetic acid, ammonia) and HOCl
  at 10 and 26; Choose at 3.2, 4.0, 5.0, 6.0 (no pair), 7.3, 9.0, 11.0; the Ratio takeaway; the first visit cue; the
  screen fit; Test yourself. Checked at each: clipping, 4 px between texts, no text under 11 px (subscripts included),
  tap targets, the agree probe (counts drawn = the sheet = the cause line; the After row = the drops landed; the dot on
  the curve at the drawn volume; the marks only once reached; the best bottle and the cylinders' volumes give the target
  within 0.006), the phone cause line two rows at one height, no sideways scroll, no console errors. After the states:
  every frame of a fast run (Moles first +8 then back to −3, Halfway 24 then 6 with ammonia, Ratio 20 then 3) has the
  table, the counts and the sheet equal to what is drawn (this found two bugs, fixed: an undo that re-picked the drop
  already going back, and a particle freed while its H was still returning); a real pointer drag to +4 lands 4 drops;
  leaving for Test yourself mid run lands every drop and stops; coming back agrees.
- Perf (`--perf`, CPU × 4, Moles first 10 mmol, +13 then −13): 390 median 16.7 ms, p95 33.3 ms; 1440 median 16.7 ms, p95
  33.4 ms. The particles have their own composited svg layer (the first build, all in one svg, had p95 66.7 ms at 1440).
- Choose's balance (1200 problems): the key is the only longest option 23% and the only shortest 22% of the time; no
  pair is the key in more than 29% of the problems it appears in.
- Looked at by eye: every tab at 390 and 1440, light and dark; Test yourself's table, curve (with a wrong answer: "Not
  yet" and the hint ladder show on screen, not only to a screen reader) and ruler figures.

## Not done, and what I am not happy with

- No real phone, no screen reader pass, no students; the independent review comes next.
- The particles are a convention (a body with or without its H, a charge badge), not the molecules' atoms as in
  Buffers: the key names each form. Clear at every width, less "real" than Buffers' atom drawings.
- The water a neutralization makes is drawn only while it forms, then fades (as in Buffers).
- Halfway draws the exact curve and puts the dot at the method's pH (they differ by under 0.03 pH, under a pixel); at
  half-equivalence the screen says pH = pKa 4.74 where the Titration curve reader says "pH 4.75 ≈ pKa 4.74"
  (needs-author `chem-lean3-v2` point 2).
