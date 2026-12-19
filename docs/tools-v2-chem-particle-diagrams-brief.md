# Tools v2: AP® Chemistry Particle diagrams (brief and build notes)

Status: built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`, with Titration curve reader and Periodic
trends and PES); waiting for the independent review. Plan: `docs/tools-v2-plans/chem-particle-diagrams.md`. Standard:
`docs/tools-v2-standard.md`. Owner decisions are also one line each in `docs/tools-v2-owner-log.md`.

## The one idea
**Particles rearrange but are never lost.** Three tabs, one idea each: React (a reaction regroups the same atoms; the
reactant that runs out first limits the product), Dissolve (an ionic solid splits into its ions in the formula's
ratio, each wrapped by water), Acids (a strong acid gives every proton to water, a weak acid keeps most).

## Research (rule 10)
Lean process: the plan's research stands (PhET Reactants, Products and Leftovers: choose reactant counts, see products
and leftovers at once; AACT particle diagram conventions for ions with water; PhET Build a Molecule's grab and drop; as
text in the plan). Taken: the Before and After boxes, leftovers shown whole, a tray to drag from, water oriented by the
ion's charge.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, React (opens here) | Tabs React / Dissolve / Acids; quiet Reaction dropdown (four reactions); purpose line, Show me how; Before and After boxes with an arrow; atom tallies under them; the tray (one dish per reactant); the cause line; Empty the box (once a molecule is in) | a dish: tap adds one molecule to Before, or drag it in; a molecule in Before: tap takes it out; Reaction: a new pair of empty boxes (cross fade); Empty the box: both boxes empty; Show me how: three callouts (a dish, the After box, the tabs) | |
| Explore, Dissolve | quiet Salt dropdown (NaCl, CaCl₂, AlCl₃); a crystal on a watch glass; a beaker of water; the key (ion counts, then the ratio) | the crystal: tap or drag it into the water and it dissolves; Salt: a new crystal and fresh water; Start over: the crystal back, fresh water | the React tab |
| Explore, Acids | three bottles (HCl, HF, acetic acid, 0.10 M); a beaker with ten water molecules; the key | a bottle: tap (or drag) pours ten molecules, then those that ionize hand H⁺ to their water; another bottle empties the beaker and pours; Start over: water only | the React tab |
| Test yourself, Build the after box | the Before box and your After box on the stage; the side panel: "Kind" (limiting reactant or equilibrium), the particles with + and −, Check my box, Empty the box, feedback, the atom tally | Check my box: Correct opens the finished card (Next problem, Try this one again); Not yet gives the reason and Show the answer (which finishes it) | "Explore" (top bar); "What to practice" dropdown |
| Test yourself, Pick the picture | the drill (unchanged plus Salts in water), "Kind of picture" dropdown | as before | "Explore"; the dropdown |
| "?" | React, Dissolve, Acids, what Test yourself has, how it checks, notes link | Show me how starts the tour on React | close or Esc |

## The design (Explore)
- React: two sealed glass boxes on the course's lab wall, "Before" and "After", an arrow between; molecules drawn atom
  by atom (H white, O red, N blue, C gray, Cl green), at most 8 of a reactant and 10 in all; the tray under Before (wide)
  or under both boxes (narrow). A change redraws Before at once; then every atom of Before flies along an arc to its
  place in After and the atoms regroup into product molecules (0.76 s); the reactant left over keeps its molecules,
  ringed in vermillion and named on the After title row ("1 O₂ left over", only when something reacted). The tallies
  ("Atoms: H 8 · O 6") are counted from the drawn atoms, and the cause line follows the landing: "4 H₂ + 3 O₂ → 4 H₂O,
  1 O₂ left over → H₂ ran out first". Exact amounts: "both used up exactly", then the takeaway "Count atoms: the same
  atoms are on both sides, only the partners change." One reactant only: "no O₂ → nothing reacts".
- Dissolve: the crystal is a lattice of drawn ions (cations purple, anions green, labelled with their charge; sizes
  from ionic radii, at least 11 px so the label fits; "?" says not to scale). Tapped or dragged in, it drops into the
  water and the ions come away one by one (0.28 s apart); four water molecules close in on each, oxygen toward a cation,
  hydrogens toward an anion. The key counts separated ions ("Ca²⁺ 2 Cl⁻ 4") and adds "ratio 1 : 2" when all are free;
  the cause line: "2 CaCl₂ → 2 Ca²⁺ + 4 Cl⁻ → ratio 1 : 2 → each ion wrapped in water".
- Acids: ten water molecules (faint) in the beaker; a bottle pours ten acid molecules, one beside each water; then each
  that ionizes passes an H (drawn crossing, counted at halfway) to its water, which becomes H₃O⁺ with a charge sign and
  the acid becomes its anion. HCl all ten; HF one (7.9% at 0.10 M, "about 1 in 13"); acetic acid none of these ten
  (1.3%, "about 1 in 75"). Cause: "HF: weak acid, Ka 6.8 × 10⁻⁴ → about 1 in 13 ionize → 1 H₃O⁺ + 1 F⁻, 9 HF".
- Under 30 words outside the picture: 3 tabs, one dropdown, the purpose line, Show me how, the cause line, the button.

## What moved (nothing dropped)
| Old tool | Now |
|---|---|
| Build it mode (+/− per kind, drag, Check my box, Show the answer, New problem, Empty the box, the atom tally) | Test yourself "Build the after box", same grading and feedback; the finished card names "Next problem" |
| Pick the picture | Test yourself "Pick the picture", unchanged ids; a new kind "Salts in water" |
| Contexts: ions in water, limiting reactant, equilibrium counts, acid strength | Explore: React (limiting), Dissolve (ions in water as a whole salt), Acids; equilibrium counts in Test yourself only (it is Q vs K's idea) |
| `?seed=`, `#quiz` | Unchanged; `#build` opens Build the after box |

## Practice depth (Test yourself)
Distinct problems in 1500 seeds (`scripts/test/apchem-tool-depth.test.mjs`): ions in water 33 (eleven ions, now with
Li⁺, Ca²⁺, Al³⁺, I⁻, Ba²⁺, × four to six water molecules; was 6); salts in water 30 (ten salts, 1 : 1 to 1 : 3, × 2 to 4
formula units; new); limiting reactant 80; equilibrium counts 46; acid strength 81 (eleven acids, strong and weak, at
two or three concentrations, × 4, 6 or 8 particles, keeping only pictures where one ion pair in N does not overstate the
weak acid's ionization; was 4). Build the after box draws from the limiting and equilibrium generators (80 and 46).

## Accuracy
- Ka values: the drill's (acetic 1.8 × 10⁻⁵, HF 6.8 × 10⁻⁴, HOCl 3.0 × 10⁻⁸, formic 1.8 × 10⁻⁴, HCN 6.2 × 10⁻¹⁰, benzoic
  6.3 × 10⁻⁵); percent ionization from `ApChemMath.weakAcid`. Strong acids: HCl, HBr, HI, HNO₃, HClO₄.
- The validator (`scripts/lib/apchem-tool-checks/particle-diagrams.mjs`) now checks the salts kind (keyed ions in the
  formula's ratio and charge balanced, no units or atoms), four to six waters for hydration, and one ion pair in N
  against the weak acid's percent for every N.
- Open points: needs-author `particles-explore`.

## Checks run (2026-12-18 and 19, the lean group: Titration curve reader, Periodic trends and PES, Particle diagrams)
- Sweeps on the group's runner (`scripts/tools-v2/chem-lean-sweep-lib.mjs`, after the Buffers sweep): one width per
  process at 360, 390, 430, 600, 768, 820, 1024, 1280, 1440 and 1920, light and dark (the dark run asserts the page is
  dark), each at its screen height: 0 failures for all three tools. Titration 27 states per theme (three flasks at 0 mL,
  5 mL, half-equivalence, 21 mL, equivalence, 26 mL, 50 mL; another indicator; the takeaway), about 1,420 checks a width;
  Periodic trends 20 states (828 checks); Particle diagrams 23 states (952 checks). Each state checks clipping, 4 px
  between texts, no text under 11 px, tap targets acting on what is drawn under them, the phone cause line at most two
  rows and one height, no sideways scroll, no console errors, the screen fit and the first visit cue, plus each tool's
  own agreement probe (numbers, counts, labels and the cause line against what is drawn; see each sweep's header). After
  the states each sweep makes real taps and drags (the stopcock dragged to Drip with every frame checked, "+1 drop",
  Start over, leaving mid pour; a table cell, the ion button, a peak; a dish tap, a drag into Before, a molecule tapped
  out, the crystal, a bottle, leaving mid pour) and opens `#quiz`.
- Perf (CPU x4, `--perf`): titration Fast pour 390 px median 16.7 ms, p95 33 to 50; 1440 px median 16.7 to 33, p95 50
  (two svg layers: the wall, bench and graph paper painted once behind). Periodic trends eight picks: median 16.7, p95
  33.3 at both. Particle diagrams twelve molecules added: median 16.7, p95 16.8 at both. The flagship in the same session
  (Buffers sweep `--perf`): median 33.4, p95 100.1 at 1440; this machine is loaded, re-time on a quiet one.
- `node --test scripts/test/apchem-*.test.mjs`: 107 pass (new `apchem-tool-depth.test.mjs`: pool floors per kind for all
  three tools, the Explore flasks against their drill contexts, the rank form, the salts ratio); `check-apchem-content
  --check` 0 failing; `build-apchem --check`, `build-apcalc --check`, `build-apmacro --check` clean; check-site OK (after
  American spellings); check-weight: all 665 budgets in range.
- check-tool-use with a local, uncommitted copy of its list holding the three pages: tool-open, tool-touch(explore),
  tool-mode(quiz), tool-use for each; nothing sent under automation.
- Not done: no real phone, no screen reader pass, no independent review yet.

## Review fixes (2026-12-19)
Review: `docs/tools-v2-reviews/chem-lean1-review-2026-12-19.md` (BLOCK on must fixes 4 and 5).
- Must fix 5, one rule for zero ions: both parts follow the AP drawing convention, `ApChemMath.particles.weakPairs`
  (the nearest whole number of the real share, never zero). A weak acid picture shows mostly HA with at least one ion
  pair, because a picture with no ions shows no acid behavior and one with many shows a strong acid. Explore's acetic
  acid (1.3%, about 1 in 75) now draws 1 of 10, and the cause line reads "CH₃COOH: weak, Ka 1.8 × 10⁻⁵ → 1 in 75 ionize (1.3%): 1 pair drawn to show it" (the key above the beaker gives the counts); HF (7.9%) draws 1 of 10, close to
  the real share. "?" (Acids) states the convention and that Test yourself uses it. The drill's filter
  (`weakPairs(pct, N) !== 1`) drops a picture only when one pair in N would understate the share; its comment, the
  validator's messages and needs-author `particles-explore` items 1 and 3 now describe that. The drill's no-ion
  explanation gives the real percent and the convention.
- Must fix 4: percent ionization prints to two significant figures (`pctText`: 0.0035%, 0.017%, 1.3%), and "about 1
  in N" with commas (`oneIn`: 1 in 29,000). The validator fails any "0.0%". The data file's howItWorks no longer says
  "a few percent".
- Tests: `scripts/test/apchem-tool-review-fixes.test.mjs` (no 0.0% over 600 seeds and the real percent always printed;
  the drill's keyed picture has `weakPairs` pairs; Explore calls the same function and never draws none).
- 1440 (rule 12): in Dissolve and Acids the source (watch glass, or three larger bottles, 104 × 130) and the beaker
  (up to 620 wide) are one group centred in the stage, and the molecules in the beaker may draw larger (scale cap 1.5).
- Build the after box: after "Show the answer" the line and the finished card begin "The answer: …" (not "Right:");
  at 640 px and narrower the Before and After boxes stack, each the card's width, so atoms and letters read.
- Salts in water: the formula unit option reads "3 FeCl₃ formula units" with subscripts.
- "?" sheet tab: "How each view works" (was "Atom tally & setup").
- Depth counts as the review measured them (ions in water is 11 ions; acids 27 acid and concentration pairs) are left
  as they are: the review called limiting reactant and equilibrium fine and asked for no change to the others.
- Checks (2026-12-19, after these fixes): `node --test scripts/test/apchem-*.test.mjs` 115 pass (new
  `apchem-tool-review-fixes.test.mjs`, 8 tests); content check 0 failing; `build-apchem`, `build-apcalc`, `build-apmacro
  --check` clean; check-site OK; check-weight all 665 budgets in range; the three sweeps at 390 and 1440, light and dark,
  0 failures (trends 828 checks, particles 952, titration 1425 and 1426 per width). Not done: the other eight widths.
