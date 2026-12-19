# Tools v2: AP® Chemistry Periodic trends and PES (brief and build notes)

Status: built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`, with Titration curve reader and Particle
diagrams); waiting for the independent review. Plan: `docs/tools-v2-plans/chem-periodic-trends-pes.md`. Standard:
`docs/tools-v2-standard.md`. Owner decisions are also one line each in `docs/tools-v2-owner-log.md`.

## The one idea
**Coulomb's law explains each trend: more protons pull harder, more shells sit farther. A photoelectron spectrum is the
atom's shells read as peaks.** Two tabs, one idea each: Trends (atoms drawn to scale) and Spectrum (peaks).

## Research (rule 10)
Lean process: the plan's research stands (Ptable's tap and colour map; AACT's PES introduction, peaks by subshell and
height by electrons; McCreary's PES visualizer and PhET Build an Atom, an atom drawn with shells; all as text in the
plan). Taken: the table coloured by the trend and the tap; atoms with shells that change size; peak labels by subshell;
the exam's axis direction.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, Trends (opens here) | Tabs Trends / Spectrum; chips Radius / Ionization energy / Electronegativity; purpose line, Show me how; the table (main groups, periods 1 to 4), a legend (lower, higher); one or two atoms drawn to scale with labels (name, the trend's value, protons and shells) and an ion button where the element has ion data; the cause line | a cell: draws that element (the first tap adds a second atom beside the first; later taps replace the older); a chip: the table recolours, the labels and the cause line give that trend; the ion button: the atom turns into its ion (and "Back to Cl atom" undoes it); Show me how: three callouts (a cell, the pull arrow, the ion button) | |
| Explore, Spectrum | the same table (plain cells), the atom (electrons coloured by subshell), its configuration, the spectrum | a cell: that element's atom and spectrum (the cause line compares it with the one before); a peak: lights its electrons, the cause line names it; a second tap on it unlights | the Trends tab |
| Test yourself | the drill (unchanged), "Kind of question" dropdown, Problem steps, finished card | as before | "Explore" (top bar) |
| "?" | the atoms, the pull arrow, the dips, ions, spectra, a data table for every main group element through period 6 (with electron affinity), sources, the explanation that earns the point for the drawn pair, how Test yourself checks, notes links | Show me how closes "?" and starts the tour on Trends | close or Esc |

## The design (Explore)
- Table: 8 columns (groups 1, 2, 13 to 18) with a gap and a thin rule where the d block would be; cells tinted on one teal
  ramp by the chosen trend (lighter = lower, said by the legend, never by colour alone: the drawn atoms carry the
  values). Noble gases are grey on Radius and Electronegativity (no value). Cells are real buttons (arrow keys move).
- Atoms (Trends): the cloud's radius is the element's atomic radius times one scale (potassium, 227 pm, the largest
  drawn, fills half a slot); a glowing nucleus; one ring per shell inside the cloud, electrons as dots (outer bright
  blue, core grey); an arrow from an outer electron to the nucleus whose width follows (Z − core electrons) / r², the
  same estimate everywhere. A second atom slides in beside the first at the same scale; a change grows or shrinks the
  atom from the slot's old size (0.45 s), the labels wait for the picture. An ion uses its six-coordinate ionic radius
  and loses or gains electrons. Noble gases have no bonded radius: drawn at their period's halogen size, no edge, and
  the value says "no bonded radius".
- The dips: with Ionization energy chosen and Be/B, Mg/Al, N/O, P/S or As/Se drawn, the electron that explains it is
  ringed and named ("new 2p", "paired 2p").
- Spectrum: the atom at one schematic size (not a size comparison; "?" says so) with electrons coloured s, p, d; the
  spectrum on one fixed log axis for every element (0.3 to 2000 MJ/mol, decreasing to the right), a narrow peak per
  subshell, height in electrons (gridlines at 2, 6, 10), labels by subshell (staggered when close). Changing element:
  "Na → Mg: 1 more proton → every shared peak moves left (1s 104 → 126)"; N → O: "1 more proton: inner peaks move left →
  2p moves right (1.40 → 1.31): O’s paired 2p electrons repel" (P → S and As → Se too; see the review fixes).
- Cause lines (three pills, two rows at 360 px): "Cl: +6 protons, same shell → stronger pull → smaller: Na 186 → Cl
  102 pm"; "K: 1 more shell → farther, weaker pull → larger: Li 152 → K 227 pm"; "O: two 2p electrons pair up → they
  repel → lower: N 1402 → O 1314 kJ/mol"; "Cl⁻: 1 more electron, same 17 protons → more repulsion → larger: Cl 99 → Cl⁻
  181 pm"; one atom: "Na: 11 protons, 10 core electrons → +1 pull on shell 3 → 186 pm"; a peak: "3d peak → 10
  electrons, 9.13 MJ/mol → shell 3". A diagonal pair says when both changes point one way, and otherwise "one change
  each way → compare the data".
- Under 30 words outside the picture: 2 tabs, 3 chips, the purpose line (8 words), Show me how, the cause line.

## What moved (nothing dropped)
| Old tool | Now |
|---|---|
| Full table (transition metals, periods 5 to 7) and the "show values" option | The main groups of periods 1 to 4 on the picture (the ones with spectra); every main group element through period 6 with all values in "?"; transition metals not shown (the rule marks the gap) |
| Electron affinity trend | "?" data table (the least regular trend, not asked by the exam's comparisons here) |
| Compare two elements button | A second tap |
| Across and down bars | The cause line and two atoms side by side |
| Ions (18) | The ion button on each drawn atom with ion data (periods 1 to 4); all 18 in "?" |
| Exceptions text (In, Sn, Tl, Pb; dips; F's electron affinity) | The dips on the picture; the rest in "?" and Test yourself never asks them |
| Shell picture, configuration, rough Zeff | The drawn atom, its labels and the cause line |
| Spectrum and its subshell labels | The Spectrum tab |
| The drill: 7 kinds, ids `periodic-trends-pes:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged, except the dips kind gained a rank form (new step id `rank`) and As → Se |

## Practice depth (Test yourself)
Distinct problems in 1500 seeds (`scripts/test/apchem-tool-depth.test.mjs`): radius, ionization energy and
electronegativity about 170 to 200 each (every pair in one period or group of periods 2 to 5 that the data and the rule
agree on, both orders); ions 44; identify from a spectrum over 100 (element × the subshell asked); compare spectra 42;
the ionization dips 15. The dips are bounded by the real dips of periods 2 to 4 (Be/B, Mg/Al, N/O, P/S, As/Se): each is
asked as "why" or as "rank these three" with either neighbour (the rank form is new). No honest generator can add
more dips; the review should weigh that.

## Accuracy
Data: the tool's json (radii Cordero 2008 covalent and metallic, since the 2026-12-19 review fix, NIST ionization energies, Pauling electronegativity, NIST
configurations, the course's PES values; sources in "?"). The pull estimate (Z − core) / r² is the course's "rough
effective nuclear charge" over distance squared; "?" says it is an estimate and that the rings are a model. Open points:
needs-author `trends-explore`.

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
Review: `docs/tools-v2-reviews/chem-lean1-review-2026-12-19.md` (BLOCK). Every decision is a row in the owner log.
- Must fix 1, the cause line against the data. Covalent radii are now Cordero 2008 (O 66 > F 57, Ge 120 > As 119 pm;
  carbon's sp³ 76), one set, source in the json. The pair logic moved into `ApChemMath.trends.exploreCause` (pure, so
  node runs it): the proton and shell reasoning is printed only when the values shown agree with what it predicts.
  Otherwise the line names the exception and its reason: Al/Ga (radius, ionization energy, electronegativity) and
  Si/Ge (electronegativity) "Ga: ten 3d electrons in its core → exception: d electrons shield poorly, so Ga pulls
  harder"; Ca/Ga ionization energy "Ga: new 4p subshell → farther, shielded by 4s" (like Be/B); Al/Ca ionization
  energy "exception: Al’s lone 3p electron is easier to remove"; Cordero's own flat spots (Ge, Se, Br all 120 pm, As
  119, so As → Se rises 1 pm) "exception: compare the data". Equal values print "same: …", never larger or smaller.
  `scripts/test/apchem-tool-review-fixes.test.mjs` runs all 2,976 ordered atom pairs × trend and every pair with an ion
  and fails on any reasoning that predicts the wrong direction (my own enumeration found no exception beyond the
  review's list except the Cordero flat spots and C/Se electronegativity 2.55 = 2.55, which prints "same").
- Must fix 2, Spectrum: `ApChemMath.trends.specCompare` checks every shared peak; N/O, P/S and As/Se (either order) say
  "inner peaks move left; 2p moves right: O’s paired 2p electrons repel" (or "N has no paired 2p electrons"). "?" says
  the same. Tested for every pair.
- Must fix 3: "?" says noble gases rarely form bonds (krypton and xenon form a few compounds with fluorine and oxygen),
  so these bonded radius sets give them no comparable value. A new "?" section, "When the data break the rule", lists
  the exceptions the cause line names.
- Depth (should fix): DIPS gains Ca → Ga (590 → 579); the dips kind has four forms (why, rank three, rank four, and a
  spectrum form for the paired electron dips: "O’s 2p peak sits to the right of N’s … Why?"): 15 → 33 distinct.
  Compare spectra asks the 1s, 2p or 3s peak, whichever is a core peak of both atoms, of atoms up to eight apart: 42 →
  150 distinct (unordered). The earlier counts counted both orders: real unordered counts are radius 93 (Cordero drops
  six pairs the 3% gap rule now rejects), ionization energy 99, electronegativity 96, ions 44. The graph form (tap the
  element that breaks the rise) was not built: it needs a new answer type. Old dips and compare problem codes open
  different problems.
- 1440 (rule 12): taller table cells fill the left half; the atoms' scale cap rose (K about 160 px radius, was 150) with
  the two atoms at a quarter and three quarters of their area. One scale for every atom is kept, so K (227 pm) still
  bounds the size; O (66) and F (57) now differ visibly.
- 390, Kr's spectrum: a peak label now clears any taller neighbour's bell under it and steps up past every label it
  would touch (the "2s" sat on the 2p peak).
- "?" sheet tab: "How it works & data" (was "Element & table").
- Checks (2026-12-19, after these fixes): `node --test scripts/test/apchem-*.test.mjs` 115 pass (new
  `apchem-tool-review-fixes.test.mjs`, 8 tests); content check 0 failing; `build-apchem`, `build-apcalc`, `build-apmacro
  --check` clean; check-site OK; check-weight all 665 budgets in range; the three sweeps at 390 and 1440, light and dark,
  0 failures (trends 828 checks, particles 952, titration 1425 and 1426 per width). Not done: the other eight widths.
