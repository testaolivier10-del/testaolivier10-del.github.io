# Tools v2: AP® Microeconomics Game lab (brief and build notes)

Status file for the v2 rebuild of `microeconomics/tools/game-lab.html` (free). Standard: `docs/tools-v2-standard.md`;
builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/apmicro-game-lab.md`. Branch
`claude/tools-v2-micro3` (with Graph studio). Waiting for the independent review; not merged. The last course tool on the
old frame: `scripts/check-tool-use.mjs` no longer needs an old-frame sample (Game lab now reports frame v2).

## The one idea, three screens
1. **Matrix**: a cell is a Nash equilibrium when neither firm gains by switching alone (CED 4.5); dominant strategies
   by both comparisons; whether the outcome is the joint best.
2. **Moves first**: the same game as a tree, solved by backward induction; what moving first is worth.
3. **Cartel**: why a price-fixing deal breaks down (cheating pays each firm more whatever the rival does) and what a
   payment for cheating does to it.

## Research (rule 10)
From the plan, not reopened (lean process): The Evolution of Trust (players drawn as people, payoffs as coins),
EconGraphs game theory (best responses marked in the matrix), Duolingo (tap, instant result). Taken: two firms drawn as
two buildings across a street with the matrix as a board between them, every payoff a stack of coins, the arrow method
on a tap and the underline method on a button.

## Explore
- **Matrix.** The row firm's building on the left (blue), the column firm's on the right (orange), the board on posts
  between them. Each payoff is its number and a stack of coins (one coin is 10, a thin coin 5, red below zero; the
  stack is drawn from the same number as the label). Main control: tap a cell (`K.tap`): an arrow in a firm's colour
  runs to the cell that firm would switch to, with "+gain" on it; a cell no arrow leaves gets "Nash". Quiet: "<firm>:
  best replies" on each building underlines that firm's better payoff against each choice of the other, one comparison
  at a time (the compared column or row tinted); with both, the cells with both payoffs underlined get "Nash"; "Joint
  best" rings the largest combined payoff; a knob under the board taxes (left) or subsidizes (right) one firm on one
  strategy, the coins move and the marks wait until they settle. Game picker: Price war (dilemma), Advertising (one
  dominant strategy), Pick a standard (two equilibria), Sale week (none).
- **Moves first.** The tree (leader at the root, the follower's two decision points, four ends with both payoffs) beside
  the same matrix; "First:" switch; "Solve backward" steps: the follower's better branch at each point, the leader's
  pick, where it ends (and the Nash equilibrium of the game played at once ringed in the matrix).
- **Cartel.** Two cement plants, the deal (Keep the deal, Keep the deal) marked, every pull to switch drawn as arrows.
  Main control: the fine a cheater pays its rival (0 to 60): coins move from cheater to rival in the two off-diagonal
  cells; past what cheating adds both ways the deal is the Nash equilibrium; between the two gains, two equilibria.
- Cause line from what is drawn; the takeaway names the numbers. Counted at 1440: outside the picture the tabs, the
  purpose line, Show me how, the cause line; on the picture the picker, Start over, two best-reply buttons, Joint best,
  the knob, the board (4 cells, 8 numbers, 8 stacks).

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Matrix (opens here) | The cue "Tap a cell" | Cells; best replies (two); Joint best; tax or subsidy knob; Game; Start over | Tabs; "Test yourself" and "Explore" in the top bar |
| Moves first | Solve backward | Solve backward (4 steps, then Start again); First: (two firms); Game; Start over | Tabs |
| Cartel | Drag the fine | Fine knob; Start over | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | Kind of problem (six) | Check, Hint, Next question; finished card links | "Explore" in the top bar |

## Test yourself (ids kept: `game-lab:<context>:<step>`, `?seed=`, `#quiz`)
Kinds dominant, nash, best, change (old step keys kept) and two new: **sequential** (`plan`, `end`, `edge`: the
follower's plan, where the tree ends, what moving first is worth against the game played at once; the tree is drawn in
the figure above the matrix) and **cartel** (`payoff`, `nash`, `holds`: a payoff after the fine or the gain from
cheating, every Nash equilibrium after the fine, does the deal hold). Rewritten for fairness:
- the proof step: four arguments of one build (two comparisons with numbers and the conclusion those numbers give);
  the slips read the other firm's payoffs, the wrong line of the matrix, the combined payoffs or a swapped pair, so
  only reading the matrix finds the key (it was always the longest option);
- the joint-best step: who gains by switching alone from the joint best (neither, one firm, the other, both), the four
  answers equally often (it was found by a minority vote 61%);
- the change step: the same four options always (stays, or moves to each other cell), each equally often;
- the cartel step: a two by two of the right or a slip's numbers and the verdict holds or breaks down.

## Pool sizes (`scripts/test/apmicro-tool-micro3-depth.test.mjs`, 800 seeds a kind and context)
| Kind | Problems | Answer sets | Worst guesser |
| --- | --- | --- | --- |
| Dominant | 800 | 800 | 39% (a word only one option has) |
| Nash | 800 | 800 | under 30% |
| Best | 800 | 800 | (no choice step) |
| Change | 800 | 800 | 37% (length rate) |
| Sequential | 800 | 95 | 36% (text rate), the key's place 35% |
| Cartel | 800 | 773 | 34% |
Floors are 80% of these (four contexts each).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Matrix from `ApMicroMatrix.html`, tap a cell, arrows | The board drawn on the street; tap with arrows |
| Best responses Both / per firm, cells marked twice Nash | Best replies per firm (underlines, animated) |
| Tax or subsidy slider; Details: who the policy hits | Knob on the picture, on each game's fixed target (`policy`); the target choice moved out (decision 2) |
| Details: edit any payoff | Removed from Explore (decision 3); Test yourself deals new games every time |
| Details: every comparison in words | The cause line's takeaway and "?" |
| Readout list, "most combined" in Details | Joint best button; the cause line |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Three tabs: Matrix, Moves first, Cartel; two new drill kinds (sequential, cartel).
2. The tax or subsidy hits each game's fixed firm and strategy (the old "who the policy hits" picker is gone).
3. Editing payoffs left Explore (four fixed games show the four shapes; Test yourself deals endless games).
4. The collusion payment is modelled as a fine a cheater pays its rival (contested: `micro-lean3-v2`).
5. Ties a knob makes are shown honestly: no strict gain, no arrow (weak Nash).

## Build notes
- `microeconomics/assets/tools/game-lab.js`: `explore()` (`window.__glx`), `quiz()`; `game-lab.css` (`.glx-*`, `.glq-*`).
- Model `math/game-lab.js`: `backward`, `cartelPays`, `cartelGains`, `balanced` (key length rank spread), the six kinds.
- Validator `scripts/lib/apmicro-tool-checks/game-lab.mjs`: own arithmetic for the tree and the cartel.
- Sweep `scripts/tools-v2/micro-game-lab-sweep.mjs` (27 states; numbers against the drawn payoffs, coins against the
  numbers, arrows as strict gains, tree and matrix numbers agree; a real tap, a fine drag with frames, the cue).

## Not done, and what I am not happy with
- The buildings are simple; the coins are small in phone cells.
- Full ten-width sweep not run (lean round: 390 and 1440, light and dark).

## Checks run (2026-12-23)
`node --test` on the micro3 depth test (2 pass) and every apmicro tool test (60 pass); the apmicro content check (0
failing); build-apmicro and build-apmacro `--check`; check-site; check-weight; check-legibility on both pages (clean);
check-tool-use (Game lab reports frame v2); sweeps at 390 and 1440, light and dark: Game lab 62 states and 1,000
checks, Graph studio 96 states and 1,432 checks, 0 failures each.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/micro3-review-2026-12-23.md` (BLOCK, five must fixes; three here).
- **M1, Cartel at a fine of 20.** Both gains of the Explore cartel are 20, so a fine of 20 ties every comparison: the
  takeaway now says cheating adds nothing either way and all four cells are weak Nash equilibria; the band between two
  gains is written from the Nash set drawn. Fine 20 is a sweep state.
- **M2, the deal in the drill.** The caption is the problem's last sentence, so it now carries the deal and the fine
  ("The firms agree to both play Wait (cheating is Release), and a firm that cheats pays the other 25 thousand
  dollars." / "...; nothing stops either firm from cheating."); the sequential problem ends with who moves first.
- **M3, does the cartel hold.** Built as the proof step: the key and up to three slips' numbers (before the fine, the
  rival's payoffs, the fine the wrong way, the fine with no payment to the rival, the wrong line of the matrix, the
  combined payoffs, a swapped pair), each option drawing the conclusion its own numbers give (holds, breaks down, or
  neither choice dominant), clear verdicts first. The depth test gained a consistency guesser for this step.
- **M4, the Test yourself tree.** The follower's choice words sit staggered on their branches (one high, one low), the
  tree is drawn at up to 680 px with 13 px labels, and the sweep checks every game and leader's tree for text overlap.
- **Should fixes.** The drill matrix colours the second firm's payoffs without the underline (in Explore an underline
  is a best reply). Where the game played at once has no or two Nash equilibria, Moves first compares the leader's
  payoff leading and following (from both trees) and says when moving second pays, as in Sale week.

## Recheck fixes (2026-12-23)
- The quiz tree is no longer capped at 320 px by the shared figure rule (`.gl-qtree .glq-tree{max-width:none}`); its
  labels are 15 px in the drawing, and the sweep's tree probe checks every rendered text is at least 11 px and 4 px
  clear of every other.
- "Does the cartel hold": no slip reorders the key's own numbers (a swapped pair, both swapped, the cases swapped, the
  wrong line), and none shares three numbers with it, unless nothing else is left; a breakdown problem always has a
  fine below both gains (with no fine every slip would reorder the key's numbers). The depth test gained the
  case-pairs guesser. Explore's Cartel still starts at no fine.
