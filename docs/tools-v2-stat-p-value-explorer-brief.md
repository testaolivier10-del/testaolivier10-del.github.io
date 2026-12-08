# Tools v2: AP® Statistics p-value explorer (brief and build notes)

Status file for the v2 rebuild of `statistics/tools/p-value-explorer.html` (rollout row 82, group G, wave 13, Premium).
Plan: `docs/tools-v2-plans/stat-p-value-explorer.md`. Standard: `docs/tools-v2-standard.md`; builder rules:
`docs/tools-v2-builder-brief.md`. Branch `claude/tools-v2-stat-p-value-explorer`, cut from `claude/tools-v2-all`.
NOT merged: an independent review comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`. The fifth AP® Statistics tool on the kit: it reuses `ApStatTools.studioKit2` and the
`"kit2": true` page flag (spec decision 23).

## The one main idea (two tabs)
1. **The p-value:** assuming H₀ is true, the p-value is the share of all possible samples at least as extreme as ours,
   in the direction Hₐ names.
2. **Errors and power:** if the truth is a different p, the power is the chance the test catches it (rejects H₀); α
   and β trade off, and n, α and the distance from p₀ set the power.

Vocabulary and rules as the CED (revised 2026-27 inference units) and `docs/apstat-authoring-guide.md`: one
proportion z test with p₀ in the SE; one sample t test with df = n − 1; one or two tails from Hₐ; "fail to reject",
never "accept"; the p-value sentence "Assuming the true proportion is 0.5, there is a 0.0808 probability of getting a
sample proportion of 0.535 or more by chance in a random sample of 400"; Type I = α, Type II = β, power = 1 − β.

## Research (rule 10)
"Seen" means the page was fetched and read here; none of the interactives could be operated (no browser for them).

| Source | How it works | What we took |
|---|---|---|
| The old LevlPrep tool (`origin/main`, read and used) | The null curve (blue), the observed statistic as a handle or a slider, the p-value shaded by Hₐ, a dashed α cutoff, z or t under the axis; Errors and power with the true p's curve (vermillion), the rejection region, α, β, power and a 2 × 2 table; Why and Details sheets | All of it (see "What moved") |
| Kristoffer Magnusson, "Understanding Statistical Power and Significance Testing" (rpsychologist.com/d3/NHST, seen as text) | A one sample z test: H₀ and Hₐ curves, α, β and power shaded, sliders for n, α, effect size, one or two tailed; a note that power is undefined when the true effect is in H₀ (the test then rejects α of the time) | Two heaps with the shares named on them; n and α beside the picture; at p = p₀ the lower heap's rejection share is named "Type I", not power |
| Rossman/Chance applet collection (seen as text: the index only) | Simulated samples under H₀ as dots; count those as extreme | The null as a pile of samples (here a heap of tokens, not a simulation, so the lit share is the p-value exactly) |
| StatKey randomization test for a proportion (Lock5; seen as text) | A dotplot of randomization samples, tails picked by direction, the proportion beyond the statistic | Tails lit from Hₐ's direction |
| Art of Stat web apps index (seen as text) | Lists its significance test apps; not operated | Known by name only |

What ours does that none of these do: the null distribution is a heap of the things being sampled (ballots, survey
cards, batteries) on a table, our result is a flag standing on the ruler, and the lit part of the heap is exactly the
p-value at every frame; the power tab stacks the two worlds on two shelves under one red rejection band, so the
upper heap's share in the band is α and the lower heap's is the power, and n zooms the ruler.

## The design
- **Tab 1, The p-value.** A hall wall, a wooden table with a cream ruler on its front (the statistic's numbers and the
  z or t row under them). On the table a heap of tokens filling the area under the null density (normal for a
  proportion, t with n − 1 df for the mean, height scaled so its peak fills the room), outlined in blue; its name over
  the peak ("If p = 0.5", "If μ = 10 h"). Our result is a flag on a pole standing on the ruler at the observed value,
  its cloth reading "Our poll / p̂ = 0.535". The part of the heap at least as extreme as the flag in Hₐ's direction is
  lit in the course colour; a pill over it reads "p-value 0.0808" (two sided: "p-value 0.1615 (both tails)" over
  the centre); a thin line drops from the pill into the lit tail when it crosses no label. The α cutoff is a thin
  solid red line from the label row to the table, named "α = 0.05" on its outer side.
- **Tab 2, Errors and power.** Two shelves on the same wall: above, the heap if H₀ is true (blue, "If p = 0.5");
  below, the heap if the true p is the dragged value (orange, "If the true p = 0.550"). A red band past the cutoff
  covers both shelves ("Reject H₀" at its outer end). The upper heap's part in the band is red ("α 0.05"; two sided
  "α/2 0.025"), the lower heap's part in the band is green ("power 0.639") and the rest orange ("β 0.361"). At
  true p = p₀ the tags read "Type I 0.050" and "correct 0.950".
- **Main control:** tab 1 the flag (the kit's knob at the pole's foot; drag, keys, or press anywhere on the heap and
  it comes to the finger); tab 2 the true p (the knob under the lower heap). Proportion flags snap to whole counts
  (p̂ = x/n), the mean to 0.01 h, the true p to 0.001.
- **Quiet, under the cause line:** tab 1 Hₐ (p > 0.5, p ≠ 0.5, p < 0.5) and Start over; tab 2 "− n = 400 +" (the
  study's sizes: 100, 200, 400, 800 for the bond; 60, 125, 250, 500 for recycling), α (0.01, 0.05, 0.10) and Start over.
  The study picker sits beside "Show me how" (in tab 2 the battery study is disabled, "(p-value tab)").
- **Animates:** a drag moves the flag and the lit tail with the finger; a key moves the flag over 240 ms. An Hₐ switch
  lights a tail from the heap's outer edge in toward the flag (or the mirror value) and puts one out toward the edge
  (520 ms), the cutoff lines fade with their tails and slide to the new critical value; α slides the cutoff (450 ms);
  Start over walks everything back (600 ms). Tab 2: the true heap slides with the knob; an n step zooms the ruler and
  both heaps over 620 ms; α slides the cutoff and the band. A study, a typed n, a tab change cross fade. Reduced
  motion: the result at once with a 260 ms cross fade.
- **Every number is read from the picture as drawn:** positions are written to 0.01 px and each value is read back
  from its written position (the flag's pole, each lit tail's inner edge, each cutoff); the p-value is the lit share
  of the heap from those edges, the drawn α is the tail area past the drawn cutoffs, weighted by how lit each tail is
  (mid switch); the cloth, the pill, the α label and the cause line come from those. Tab 2: the true p as drawn moves
  in 0.001 steps (its label's digits), the cutoff is read back from where it is drawn, and power, β, α and the cause
  line come from those and the drawn n (mid zoom).
- **Cause line:** tab 1 "p̂ = 0.535 → z = 1.40 → p-value 0.0808 → > 0.05: fail to reject H₀" (the mean: "x̄ = 9.60 h →
  t = −1.67, df 24 → p-value 0.0543 → > 0.05: fail to reject H₀"; phones drop the "=" and the df); tab 2 "n 400: true
  p 0.550 → power 0.639 → β 0.361", at p₀ "true p = p₀ → rejects 0.05 = α → Type I error".
- **Takeaways** (once each per study, when the change has settled): crossing α after a drag ("Below α: a result this
  extreme would be rare if H₀ were true. Reject H₀." / "Above α: chance alone often gives a result like this. Fail to
  reject H₀."); Hₐ to two sided ("both tails count, so the p-value is twice one tail"); tab 2: n up or down, α up or
  down, a drag farther from p₀ that adds at least 0.1 power.
- **Cue:** "Drag the flag" beside the knob, once per device. "Show me how" (three steps: the flag, Hₐ, the second
  tab) from the purpose line and "?".
- **Height:** phones: the picture is what is left of the screen under the head and above the cause line, so the
  picture, the knob and the cause line show together (390 x 844, 375 x 667, 360 x 740); wider screens: the frame gives
  the stage its height (1024 x 768, 1280 x 800 checked), no inner scroll.

### What is on screen in Explore (counted at 1440)
Outside the picture: 2 tabs, the purpose line (8 words), the study picker, "Show me how", the cause line (4 pills,
about 12 words; tab 2: 3 pills and "n 400:"), tab 1 the Hₐ toggle and Start over (2 controls), tab 2 the n stepper,
the α toggle and Start over (3 controls). On the picture, tab 1: the heap's name, "α = 0.05", the p-value pill, the
cloth (2 lines), the ruler's numbers (5 to 9) and z row, the knob. Tab 2: 2 heap names, "Reject H₀", "α 0.05",
"power 0.639", "β 0.361", the ruler's numbers, the knob.

### Explore against Test yourself
- **Explore:** as above; nothing graded.
- **Test yourself:** unchanged: the drill (four kinds: pvalue z test, tmean t test, meaning, errors), its figure
  (`pFigure`, `eFigure`, `picSvg`, kept as they were), first tries recorded as `p-value-explorer:<context>:<step>`;
  `?seed=` and `#quiz` open it. Premium, as before (the page's lock card unchanged).

### What moved (nothing dropped silently)
| From the old tool | Where it is now |
|---|---|
| Studies: library bond, recycling habit, battery life | Kept; the picker beside "Show me how" (short names) |
| The null curve with the observed statistic as a handle | The heap and the flag (tab 1) |
| The slider for the observed result (successes out of n, or x̄) | The flag's knob (keys too); a typed result in "?" (a count, a proportion, a percent, "214/400") |
| The p-value shaded by Hₐ (one or both tails), the mirror line | The lit tails; the mirror line dropped (both lit tails show it) |
| The dashed α cutoff and its "α = 0.05 cutoff" label | A thin solid red line, "α = 0.05" |
| Axis in the statistic's units with z (or t) under it | The ruler, two rows |
| Dock: Hₐ (<, ≠, >) and the observed result | Hₐ under the cause line; the result is the flag |
| Errors and power: null and true curves, rejection region, α, β, power | Tab 2: two shelves, the red band, the shares named on the heaps |
| Dock: true p, n, α | The true p is the knob; n a stepper (any n in "?"); α a toggle |
| The 2 × 2 table of decision against truth | "?" (with the current numbers) |
| Why (the reasoning), Details (the study, n, α, every number with its formula, Table A route) | "?" |
| The note "Errors and power are shown for a proportion, as in topic 3.8" | The cause line's lead when the battery study is switched away from; "?" |
| The cue "Drag the observed result along the axis" | "Drag the flag" |
| Test yourself drill, figures, record ids, `?seed=`, `#quiz` | Unchanged |

## Decisions made for the owner (also in the owner log)
1. The null distribution is a heap of the things sampled (ballots for the poll, survey cards, batteries) filling the
   area under the density, each token standing for many samples; not a simulation, so the lit share equals the
   p-value at every frame.
2. Our result is a flag standing on the ruler; the old slider went (keys on the knob, a press on the heap, a typed
   value in "?" replace it).
3. Hₐ is a quiet toggle under the cause line in tab 1 (in tab 2 it is in "?"); α is in "?" in tab 1 and a quiet toggle
   in tab 2; n is a stepper in tab 2 with each study's sizes and any n in "?" (at least 10 / min(p₀, 1 − p₀) for large
   counts; 5 to 200 for the mean).
4. Tab 2 shows the two proportion studies only: choosing it with the battery study switches to the library bond with a
   lead in the cause line, and the battery option is disabled there ("(p-value tab)"), as the old tool did.
5. The true p's range is 2.6 SE (at the study's own n) toward Hₐ and stops at p₀ on the other side (2.6 SE both ways
   for ≠; the old slider allowed ± 5 SE): a true p on H₀'s side of a one sided Hₐ makes H₀ true, so it has no power or
   Type II error to show (recheck 1 must fix). Tab 2's ruler zooms with n and Hₐ so both heaps fit; n never moves the
   true p, and an Hₐ change moves it only when it would sit on H₀'s side, to p₀ (Type I view).
6. Two sided: one pill "p-value … (both tails)" over the centre; no mirror line. In tab 2 the α tag reads α/2 beside
   the cutoff on the truth's side, and the power tag counts both bands ("?" says so).
7. A tiny p-value lights a tail too thin to see; no minimum drawn width (it would break lit share = p-value); the pill
   reads "p-value < 0.0001" and "?" says why. (The plan suggested a minimum width.)
8. At true p = p₀ the lower heap's tags read "Type I 0.050" and "correct 0.950", and the cause line "true p = p₀ →
   rejects 0.05 = α → Type I error": the rejection rate there is α, not power.
9. An Hₐ switch lights tails from the heap's outer edge inward and puts them out toward the edge; the cutoff lines fade
   with their tails, so the drawn p-value and α change continuously (read from the drawn edges).
10. Every number is the unrounded value of what is drawn, positions written to 0.0001 px (review round 1; was a 0.01 px
    read back); tab 2's true p moves in 0.001 steps as drawn.
11. The 2 × 2 table, the reasoning, the conclusion and every number moved to "?".
12. Takeaways once each per study, only when the picture has settled (list above); the "does not prove H₀" note is in
    "?" (the takeaway is short enough for two phone rows).
13. On phones the cause line drops "=" ("p̂ 0.535", "z 1.40") and the t test's df; "Reject" without "H₀" on the band.
14. Colours: H₀ world blue, true world orange, power green, rejection and Type I red, the p-value the course colour,
    our result the ink flag.

## Accuracy
- Every p-value is `ApStatDist` through `pValueExplorer.test` (z1prop with p₀ in the SE; t1 with df n − 1); power is
  `pValueExplorer.errors` (normal model of p̂, SD √(p(1 − p)/n) under the truth). Checked against SciPy 1.18 for the
  three studies and edge cases: 214/400 (z 1.40; one sided 0.0808, two sided 0.1615), 63/250 (p₀ 0.3, less: 0.0488),
  230/400 (0.00135), 180/400 (less 0.02275), x̄ 9.6, 10.5 and 9.2 h (df 24 and 9, all three directions), power at
  0.55 with n 400 (α 0.05: 0.6394; α 0.01: 0.3715), two sided n 800 (0.8086), recycling at 0.242 (0.6485), and p = p₀
  (0.05 = α): 26 cases, every one equal to 1e-9.
- The heap is the normal model of p̂ (continuous); real sample proportions are whole counts out of n. The flag moves in
  whole counts, so its p̂ is always possible; the lit share is the normal model's p-value, as on the exam.
- Open points: `docs/apstat-needs-author.md` "p-value explorer v2".

## What was built
- `statistics/assets/tools/p-value-explorer.js` (Explore rewritten on the kit; Test yourself, its figures and the
  drill config unchanged), `p-value-explorer.css` (v2 rules appended), `statistics/data/tools/p-value-explorer.json`
  (`explore.purpose`, `explore.takeaways`, each study's `short`, `flag`, `noun`, `token`, `nChoices`, `story`; a new
  intro and how it works), `statistics/data/pages.json` and the build test's fixture (`"kit2": true`), the rebuilt page
  and tool data. The model is unchanged.
- `scripts/tools-v2/stat-p-value-explorer-sweep.mjs` (ten widths, one process each, light and dark; `--frames`;
  `--perf`; `--shots`).

## Checks run

### First build (2026-11-30)
- `node --test scripts/test/apstat-*.test.mjs` (167 pass), `check-apstat-content` (0 failing), `build-apstat --check`
  (the other trainers unchanged), `build-apcalc --check`, `build-apmacro --check`, `check-site` (no broken
  references), `check-weight --check` (626 budgets within range); `scripts/check-tool-use.mjs` with a local copy of its
  list (playwright 1.63): the page sends tool-open, tool-touch (explore), tool-mode (quiz), tool-use, nothing under
  automation. The locked state is unchanged (the Premium card, no tool, no console errors).
- Sweep, one process per width, light and dark (the dark runs assert `data-theme="dark"`, set through
  `localStorage.nremt_theme`): **1,460 passed, 0 failed** over the ten widths (142 to 150 a width): the first visit with
  its cue, the flag at each end, two sided (far and near), less, α 0.01 and 0.10, n 60, Start over, recycling (and at its
  right end), the battery t test (two sided at its right end, less at its left end), tab 2 (the switch to a proportion),
  the true p at each end, at p₀ and back, n 800 and 100, α 0.01 and 0.10, two sided (and at its left end), less,
  recycling at n 500, Start over, back to tab 1, Test yourself and back; `#quiz` and `?seed=12345#quiz` at 390 and
  1440. Each state checks clipping, 4 px between labels, labels clear of the curves, the cutoffs, the pole, the cloth and
  the knob, text at least 11 px, the heap the largest part, sideways scroll, the phone cause line (two rows, constant
  height), that the knob, the picture and the cause line show together with no inner scroll in both tabs (360 x 740,
  375 x 667, 390 x 844, 1024 x 768, 1280 x 800 and every width at its own height), that "?" is filled and names the
  current p-value, and AGREE (every number read back from the drawn flag, lit edges, cutoffs, knob and ruler).
- Frames: **80 passed, 0 failed** at 390 and 1440, AGREE after every animation frame: a real pointer drag out and back,
  a fast reversal, a press on the heap away from the knob, keys (arrows, Shift, Page Down, End, Home), Hₐ two sided,
  Hₐ less reversed mid change to greater, α in "?", Start over, a study change and drag, to tab 2, a true p drag out
  and back, n steps (the zoom), α in tab 2, keys in tab 2, leaving to Test yourself mid change and back (clean), back to
  tab 1, a real touch drag at 390 (the flag moves, the page does not scroll), reduced motion (at once, with the cross
  fade).
- Perf, CPU x4, the same run as the flagship, on a loaded machine (load average 3.8 to 4.6 on 2 cores): flag drag p95
  33.3 ms at 390 and 1440; true p drag p95 16.8 ms at 390 and 33.3 ms at 1440; n zoom p95 33.4 ms at 390 and 66.7 ms at
  1440 (medians 16.7 ms). The flagship's fertilizer drag in the same runs: p95 83 to 100 ms at both widths.
- Statistics against SciPy 1.18: 26 cases (see Accuracy), all equal to 1e-9.
- Test yourself by hand: `?seed=12345#quiz` opens the cereal t test; a wrong df (24) gets "Not yet" with the df = n − 1
  hint; a wrong numeric try draws "yours" on the figure.
- Preview: `/mnt/user-data/outputs/stat-p-value-explorer-v2/index.html`; shots in `shots/` (every sweep state at 390,
  768 and 1440 light and dark; mid animation frames `mid-*` at 390 and 1440: drag, key, two sided, swing, true p, zoom,
  α).

## Not done, and what I am not happy with
- No real phone, no screen reader pass, no real students; the independent review is still to come.
- Tab 2's ruler is wide enough for the true heap anywhere in its range, so at the study's n each heap fills about half
  the width (less at n 800); the rest of the shelf is the heaps' thin tails.
- The tokens are a texture at desktop sizes (scaled up to 1.6 times); the heap reads as a heap of cards, not as
  individual samples.
- A two sided power tag counts both bands but sits beside one; the far band's share is usually under 0.001.
- The drop line from the pill into the tail is left out whenever it would cross a label or the flag's cloth, which is
  often at the study's opening state.
- The n zoom at 1440 reached p95 66.7 ms under load (the flagship was 100 ms in the same run); re-time on a quiet machine.
- The phone portrait heap is tall and narrow (4.3 SE each side), so the ballots in a thin tail are slivers.

## Review round 1 (2026-11-30): BLOCK, fixed
`/home/claude/review-stat-pval/REVIEW.md`. Tab 1's statistics matched SciPy in 616 states; nothing from the old tool
was dropped beyond one About sentence. Must fix:
1. **M1** On phones the quiet row (n, α, Start over) now wraps (`.pv2-acts` takes the full width and wraps under 641 px);
   Start over is never cut off.
2. **M2** Every shown number is now the value of what is drawn computed unrounded (the flag, each lit edge, each cutoff),
   and positions are written to 0.0001 px; the opening p-value is 0.0808 at every width, as "?" and SciPy say. The
   sweep reads each number back from the drawn positions and accepts only the rounding of that value (2e-6 either side).
3. **M3** "?" at true p = p₀: the truth column of the 2 × 2 table reads "Truth now: p = 0.5 (H₀ true)" with "Type I error
   0.050 = α" and "Correct 0.950 = 1 − α", and the bullets say there is no Type II error and no power while H₀ is true.
4. **M4** The flag keeps the proportion last set on it (S.ph), so n there and back gives our count back (214 at 400 →
   200 → 100 → 200 → 400); the cloth names n on tab 1 ("Our poll of 400"), so a tab 2 n change is never silent. The
   sweep checks the round trip.
5. **M5** The drawn α is its own value (`Dr.al`); the cutoffs sit where the lit tails hold it ((wR + wL) × tail = α), so
   α stays the chosen one through an Hₐ swing in both tabs and the decision never compares with a passing value. The
   sweep checks drawn α equals the chosen α in every frame where only Hₐ moves.
Should fix, all done: at p₀ the lower heap's rejection share is red and its tag "Type I" is red; tab 2's true p
range is 2.6 SE toward Hₐ and 0.5 SE the other way (both ways for ≠; a true p already outside after an Hₐ change widens
it, so Hₐ never moves it), with a 3.3 SD margin, so the heaps fill about half to three quarters of each shelf; an Hₐ
change from "?" in tab 2 slides (the band and cutoff fade across, the ruler narrows or widens); the token pattern
starts on each table or shelf line (whole ballots rest on it); the takeaway above α reads "Above α: not rare enough under
H₀ to rule out chance. Fail to reject H₀."; the phone label rows are 25 px apart (the pill 4 px clear); paths take a
point every 6 px while n zooms; "?" says "each ballot" (survey card, battery), "less than a 0.0001 probability", and the
pill reads "> 0.9999" at the far end; the pill's leader finds a clear way beside the labels, the cloth, the pole and
the cutoffs, and the pill slides over the lit tail to meet it when needed; the About sentence on Test yourself is back.
Also fixed in the round: entering tab 2 from the battery study, or Start over, set the true p's range before Hₐ had
changed, so a drag to 0.55 stopped at 0.513; the range is now set first (the sweep checks the true p reaches 0.55). A
takeaway now goes the moment anything moves (it lingered a frame on an α change in tab 2).

Fix round checks (speed rule): sweep at 360 (with the 360 x 740 and 375 x 667 fits), 390, 1024 and 1440, light and dark
(dark asserted), **620 passed, 0 failed**; frames **80 passed, 0 failed** at 390 and 1440 (now also: drawn α equals the
chosen α through every Hₐ swing, n there and back keeps our count, the cloth names n, at p₀ the Type I share is red);
AP Stats tests 167 pass, content check 0 failing, `build-apstat`, `build-apcalc`, `build-apmacro --check`, `check-site`,
`check-weight`. Perf on a loaded machine (load average 3.3 to 3.7), CPU x4, same run: flag drag p95 33.4 ms at 390 and
49.9 ms at 1440; true p drag p95 33.3 ms at both; n zoom p95 50.0 ms at 390 and 66.7 ms at 1440 (medians 16.7 ms);
the flagship's fertilizer drag p95 100 and 150 ms. The n zoom at 1440 still wants a quiet machine re-time.

## Recheck 1 fixes (2026-12-07)

Must fix: tab 2's true p range stops at p₀ on H₀'s side of a one sided Hₐ (`kFor`: `[0, 2.6]` / `[2.6, 0]`, ≠
unchanged), and an Hₐ change that would leave the true p on H₀'s side brings it to p₀ (`paSide`, `setHa`) in place of
widening the range, so power, β and "Type II" never show while H₀ is true (decision 5).
Should fix, all done: the knob's `aria-valuetext` at p₀ uses the Type I wording (and adds the Type II probability
elsewhere); "?" says a two sided p-value is "twice the area of the tail beyond our result" (the drill hint likewise);
tab 2's ruler numbers sit below the knob (yb + 36 / 40) so the number under the true p always shows and none is hidden;
tab 2 has its own one time cue "Drag the true p" (`cue2`, key `apstat-p-value-explorer-true`, shown on its tab only);
the battery "?" says "the t distribution with df = 24 for t = (x̄ − μ₀)/(s/√n), drawn on the x̄ scale".

## Recheck 2 fixes (2026-12-07)

Three more places named power while H₀ was true, all fixed: (1) the n and α takeaways at p₀ use H₀ true wording ("H₀
true: any n rejects α of the time, and each rejection is a Type I error"; "H₀ true: a larger / smaller α means more /
fewer Type I errors"), the `far` takeaway is guarded too; (2) the picture's svg title at p₀ says the lower heap's
rejections are "all Type I errors, since the null hypothesis is true"; (3) `paintE` and the cause line use `h0True(d)`:
the drawn true p at p₀, or on H₀'s side of a test drawn mostly one sided (Hₐ weight under 0.5 there), shows the Type I
view (red share "Type I", "correct", cause "true p … → rejects … → Type I error", title without power). Start over
from a true p on H₀'s side of the study's Hₐ starts the true p's slide from p₀ and paints that first frame at once.
The sweep's AGREE now checks the title and the H₀ side wording on every state and animation frame, the takeaways at p₀,
and a frames run "Start over from ≠ with the true p below p₀".
