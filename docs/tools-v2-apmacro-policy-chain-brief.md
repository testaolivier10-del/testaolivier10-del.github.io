# Tools v2: AP® Macroeconomics Policy chain (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/policy-chain.html` (Premium, rollout row 115, group F, wave 3).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-policy-chain.md`. Branch `claude/tools-v2-macro1` (with AD-AS lab and Multiplier lab).
Waiting for the independent review; not merged.

## The one idea, one screen
**Each link in a policy chain causes the next, all the way to output and prices**, and every market it passes through
moves with it. One screen, no tabs: the five chains are one idea seen five ways (a quiet chain picker).

## Research (rule 10)
From the plan, not reopened (lean process): Chair the Fed (Federal Reserve Bank of San Francisco; seen as text: one
lever, the consequences arrive in order), Brilliant (one step at a time, each kept on the picture), the integrated F
tools here (NREMT flowcharts, A&P pathways). Took: one lever on the acting building, the chain arriving link by link on
a time bar that runs forward and back, each market's shift kept on its graph.

## The design
- A drawn economy across the top (the acting building first, then the places the chain reaches: the central bank, a
  bank, a building site, shops; the Capitol, homes, shops; the Treasury, a bank, a site, a factory; a currency exchange,
  a harbour, shops; a factory and shops), lit as the chain reaches them, with a token travelling along.
- Under it the markets the chain touches, side by side and linked: ample reserves: the **reserve market** (the flat
  part of reserve demand moves with IORB), **investment demand** (drawn here in the renderer's frame: real interest
  rate against the quantity of investment), **AD-AS**; limited reserves (bonds, the discount rate, the reserve ratio):
  the **money market**, investment demand, AD-AS; crowding out: **loanable funds** and investment demand; open economy:
  the **market for the home currency** (invented Tavria and its tav against Orvia) and AD-AS; fiscal and self-adjustment:
  AD-AS. The rate is carried from the rate's market to investment demand as one level (a dotted line). A phone or a
  narrow screen shows one market at a time (the newest one reached) with a switch for the others.
- Main control: the lever on the acting building (up is the family's first direction word: Expansionary, Rates rise,
  Bigger deficit, Inflationary gap). Moving it runs the chain on the time bar (Play, Play again); dragging the time bar
  walks it link by link, forward or back. Each curve shifts when its link arrives and stays; its label waits while it
  moves; E2 (and the axis marks) appear once its link has fully arrived.
- Version switch on the picture: Ample, Bonds, Discount rate, Reserve ratio; Spending, Taxes, Transfers; Home rates,
  Rates abroad; More spending, Tax cut.
- Cause line: one short pill per link reached ("IORB down → policy rate down → loan rates down → investment up → AD
  right → output up, price level up"; a phone: the first, "…" and the newest two); the takeaway at the end.

### What is on screen (counted at 1440 and 390)
Outside the picture: the purpose line (10 words), Show me how, the time bar with Play, the cause line. On the picture:
the chain picker, 1 to 4 version buttons, the town (2 to 4 buildings), the lever, 1 to 3 graphs (one plus a 2 or 3
button switch on a phone).

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | The cue "Push the lever" | Lever: the direction, and the chain runs; time bar and Play: walk the chain; chain picker; version buttons; the market switch (phone); "?"; Show me how | "Test yourself" and "Explore" in the top bar |
| "?" | The chain written out link by link; reading the markets; a box to write the chain in your own words with hints | Show me how | Close or Esc |
| Test yourself | "Chain" (five chains and Write it out) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

### Explore against Test yourself
- Explore: free play, nothing graded. The own-words box with its hints (never a score) is in "?".
- Test yourself: the shared drill, every link a graded step (`policy-chain:<context>:<link>`, as before); the old graded
  "Make it specific" sentence is now the drill kind **Write it out**: the whole chain as one sentence against one that
  skips a link, one with a link the wrong way and one ending on a trap, recorded as `policy-chain:write:<family>` (the
  old record id). `?seed=` and `#quiz` kept.

## Pool sizes (`scripts/test/apmacro-tool-macro1-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Fiscal policy | 1,476 | 1,000 | 6 (spending, taxes, transfers, each way) | 6 |
| Monetary policy | 1,495 | 1,000 | 8 (ample, bonds, discount rate, reserve ratio, each way) | 8 |
| Open economy | 192 | 150 | 16 (home rates or rates abroad, each way, four invented country pairs) | 16 |
| Crowding out | 316 | 250 | 2 (bigger or smaller deficit) | 2 |
| Self-adjustment | 1,472 | 1,000 | 2 (the two gaps) | 2 |
| Write it out | 1,473 | 1,000 | 34 | 30 |
Was 4 problems a kind (variant × direction). Now a situation pool: an invented country, its unemployment and inflation
(or its deficit, or the shock that opened the gap), the cause of a rate change abroad. Every link is written once as a
function of the direction, so "the right link the wrong way" is the same sentence pointing the other way (one length);
short traps were added where the key was the only shortest; the key is the only longest option at most 25% of the time
(Write it out) and the only shortest at most 34% (cap 40%). The open economy's drills now use invented countries and
currencies (the authoring guide's rule; they used the dollar and the euro).

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| Chain picker | The same picker on the picture |
| Version switch (Spending or Taxes; Ample or Limited) | Version buttons, with Transfers, Discount rate, Reserve ratio, Rates abroad, Tax cut added |
| Direction switch | The lever |
| Next link stepper | The time bar and Play |
| Stations row of graphs, "?" for links not reached | Linked markets side by side; buildings not reached are dim |
| Write it out (graded sentence, `policy-chain:write:<family>`) | Test yourself, kind Write it out, same record id |
| Own words box with hints | "?" (Write it in your own words) |
| Drill | Test yourself, ids kept, deeper pools |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Investment demand is drawn in the tool (the renderer has no such kind); the rate is carried across as one level.
2. Write it out became a choice of four sentences (the old one had a blank per link); the record id is kept.
3. The own-words box moved to "?" (hints only, never graded).
4. Rates abroad: the key is "the supply of the home currency increases"; "demand for it decreases", also true, is never
   offered (needs-author `macro-lean1-v2`).
5. Explore's open economy uses the invented Tavria and Orvia, as the drills do.

## Build notes
- `macroeconomics/assets/tools/policy-chain.js`: `explore()` (the town, the markets, `idGraph()`, the cause line),
  `quiz()` (drill with Write it out; the old station figure, which skips the investment link's graph). `window.__pcx`.
- `macroeconomics/assets/tools/math/policy-chain.js`: rewritten: `L(id, fn(d))`, three fiscal and four monetary
  versions, two open versions with `PAIRS`, two crowding versions, `situation()`, `sentence()`.
- `macroeconomics/data/tools/policy-chain.json`: the `write` context; the help text.
- Validator `scripts/lib/apmacro-tool-checks/policy-chain.mjs`: every new chain's order and directions, the open
  economy's directions by version, invented currencies, Write it out's key.
- Sweep: `scripts/tools-v2/macro-policy-chain-sweep.mjs` (21 states; after them a real drag of the lever, frames during
  the run, the takeaway at the end).

## Checks run for the group (2026-12-23, 2 core container, other agents running)
- `node --test scripts/test/apmacro-tool-*.test.mjs scripts/test/tools-no-repeat.test.mjs`: 56 pass (with the new
  `apmacro-tool-macro1-depth.test.mjs`); `apmacro-build.test.mjs`: 15 pass (its fixture `pages.json` carries `kit2`).
- `check-apmacro-content --check`: 0 failing. `build-apmacro --check`: clean (the three tool pages and two tool data
  files rebuilt). `build-apmicro --check`: clean (Micro untouched). `check-weight --check`: all 665 budgets within range.
- `check-site`: no broken local references (a British spelling in a code comment fixed first). `check-legibility` on the
  three pages (desktop and phone): nothing flagged. `check-tool-use` with a local, uncommitted copy of its list (the three
  pages as frame v2, Premium): each sends tool-open, tool-touch, tool-mode, tool-use; nothing under automation. The
  committed `scripts/check-tool-use.mjs` is not edited (its samples are other courses').
- Sweeps at 390 and 1440, light and dark: AD-AS lab 40 states, 750 checks; Multiplier lab 42 states, 638 checks;
  Policy chain 50 states, 792 checks; 0 failures each.
- Perf (CPU x4, the time bar scrubbed): 390 median 16.8 ms, p95 33.3 ms; 1440 median 16.7 ms, p95 50.0 ms.

## Not done, and what I am not happy with
- The town is schematic (simple buildings); the chain's token is a coin, not money, rates and crates.
- On a phone only one market shows at a time; the carried rate is seen only on wide screens.
- No real phone, screen reader or student test; the chains need a teacher's read (`macro-lean1-v2`).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/macro1-review-2026-12-23.md`.
- M1 (must fix): Write it out's wrong sentences share their faults, so no option agrees with the others at every link.
  Two patterns, drawn at random: (A) at one link, two sentences carry the same fault (the right link the wrong way, or
  a trap) and one of them also leaves out another link, the third has the other fault at the same link; (B) one
  sentence is wrong at link k, one at link j, one at both, with the same faults (every sentence then shares as many
  links as every other). The whys name each fault ("one link points the wrong way: it should read …", "… is a trap:
  …", "a link is left out: …"). Over 1,500 seeds a family, the option sharing the most links with the others is the key
  12% of the time (was 100%); `apmacro-tool-macro1-depth.test.mjs` caps it at 40% for every family, with the length cue.
- S1: the fiscal AD links say "times the tax change", "times the change in transfers", "times the change in
  purchases" in the key, the wrong way and the traps, so the prompt's noun no longer marks the key.
- S2: country names keep their capital inside a sentence (`lc` skips the invented countries and "Country …"), in the
  whys and in Write it out ("→ Pellar’s exports …").
- S3: "Banks borrow more (less) from the central bank, so the money supply increases (decreases)".
- S4: the ample-reserves link reads "The policy rate (the overnight interbank rate) falls / rises": a neutral name for
  invented countries; "federal funds" stays among the writing-hint words. "Fed buys" in Money creation stays (the
  review judged it acceptable: the AP® course teaches the Federal Reserve).
- S13: before the lever moves every curve is labeled (DR, SR, AD, SRAS, LRAS): labels hide only while a market moves.
  The carried rate stops short of the r mark and breaks around the "Real interest rate" title, so it crosses no words.
  `ApMacroTools.econ.boxes()` returns both axis titles too.
- S16: on the Test yourself stage the given change is a dot without a number and the links after it are numbered 1 to
  n − 1, as "Answer the n − 1 steps" counts them.
- Perf (S18 was the AD-AS lab's): this tool's markets were already cached; under the container's load (load average
  near 5 on 2 cores, other agents running) the scrub's frame times were not repeatable, so no new number is claimed.
- Checks: as in the AD-AS lab brief; this sweep at 390 and 1440, light and dark, 0 failures.

