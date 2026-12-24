# Tools v2: Organic Chemistry Synthesis Trainer (brief and build notes)

Status file for the v2 rebuild of `ochem/tools/synthesis.html` (Premium; rollout row 103, group F). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process, 2026-12-16). Plan:
`docs/tools-v2-plans/ochem-synthesis.md`. Branch `claude/tools-v2-ochem3` (with the Reagent Roadmap), cut from
`claude/tools-v2-all`. NOT merged: one independent review with an ochem accuracy check runs first.

## The one idea
**The molecule you have after each step decides what the next step can do.** One screen, no tabs: a bench with a
shelf of reagent bottles over a row of round bottom flasks. The shelf holds exactly the reactions the molecule in
the last flask can take; tip one in and the product is drawn in the next flask, with the reagent on the arrow
between them. The old tool had no free play at all: it landed on a graded problem.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | Purpose line and "Show me how"; the picture: the shelf of bottles (up to six, each the reagent line of one reaction), the flasks with their molecules drawn and named, the arrows with their reagents; under it the cause line, the Skeleton picker, Undo the last step, Start over and one quiet goal ("Try to reach: 2-bromopropane") | A bottle: it tips, a drop falls, the new flask slides in with the product drawn and the shelf changes to what THAT molecule can take. Undo: the last flask goes back. Skeleton: another carbon skeleton, from the start. "Test yourself" (top bar), "?" | the back arrow leaves the tool |
| Test yourself: Forward | the problem (start and target drawn, the trail of names) on the stage; the side panel: the reagent choices, what the last pick did, Step back, the hint ladder, the problem picker on the stage | A choice: the engine judges it and says what it really gives (a dead end says why). The finished card: "Next problem" (main), "Solve it backward", "All problems", "Full explanation", "Quiz: 5 questions", "Read the lesson" | "Explore" (top bar), the "What to practice" dropdown |
| Test yourself: Backward | the target on the stage, working back; the side panel: what it was made from | as Forward, backward | as above |
| Test yourself: Which order? (new) | the start and the target drawn with "1. ? 2. ?" over the arrow; the side panel: the two reagents of the route, in a shuffled order | A reagent: the verdict, the molecule after step 1 drawn, and under Explanation what the other order really gives. "Next problem", "Try this one again" | as above |
| Test yourself: Quiz: 5 questions | the page's quiz, unchanged | Start, Next question, results | Results: "Back to <part>"; "Explore" |
| "?" | the problem list with the chapter filter and the ticks (the old Problems sheet), and Random route | | Close or Esc |

Deep links kept: `?p=<id>` opens Forward on that problem, `m=back` Backward; new: `?m=order`. No key opens Explore.

## Explore (counted)
Outside the picture: the purpose line (12 words), "Show me how", the cause line (3 pills), the Skeleton picker,
Undo, Start over and the goal line. About 25 words. On the picture: the shelf with up to six bottles, two to four
flasks (the last three or four of the chain; a count of the earlier ones at the left), the arrows and their
reagents. No side panel.
- **Drawn as the real thing:** glass bottles with a cap, a label and liquid; round bottom flasks with a neck, a
  lip, liquid and a shadow on the bench; the bench and shelf in wood. The molecule in each flask is the course's
  own structure drawing, with its name on a small card under the flask (never over the liquid).
- **Every change animated:** the bottle tips, a drop falls into the flask, the new flask comes in; reduced motion
  gets the end state at once. The cause line waits while the drop falls, so the product is never named before it is
  drawn.
- **Cause line:** "HBr (or HCl, HI) → Markovnikov → 2-bromopropane"; with nothing done yet, "propene → 6 reagents
  work on it → tip one in".
- **The one optional goal** (flagship rule 10): a molecule two real steps from the bench's start, named not graded;
  it ticks to "Made it" when the bench reaches it.
- **Takeaway** after three flasks: "Each product decides what the next step can do."

## Review fixes (2026-12-23)
`docs/tools-v2-reviews/ochem3-review-2026-12-23.md`. What changed here (the roadmap's own fixes are in its brief;
both tools read the same families, so M3, M4, M5 and M7 are fixed in `synthesis-data.js` and apply to both):

- **Acylating an amine (M3).** A family entry is the product of a step that joins a second molecule only when it
  names that step (`join`), so the generator can no longer end a route at "propan-1-amine → CH₃COCl →
  propanamide": there is no molecule for it on the skeleton, so those targets are gone from the pool. The amide
  the families draw really is the 1° one, and `acl-amide`, `est-amide` and the two reductive aminations now lead
  with NH₃.
- **1-Phenylpropene (M4).** Hydroboration is banned on the PhPr skeleton, with the reason a student is given: BH₃
  puts the boron on C2, so the product is 1-phenylpropan-2-ol, which this skeleton does not carry. The bench no
  longer offers it, and no route goes through it.
- **A fully substituted amide is never dehydrated (M5).** With NH₃ on the arrow the amide is RCONH₂; the road says
  so in its own words, and a test walks every generated route and every route of the map to prove none dehydrates
  an N-substituted amide.
- **A mixture is drawn as two molecules (M7).** `structSvg` draws a second structure (`f2`) beside the first, so
  pent-2-yne + HgSO₄ shows pentan-2-one and pentan-3-one.
- **Which order? is a real ordering problem (should fix 2).** The old pool asked which of two reagents reacts with
  the start at all. The new one (`synthesis-order.js`, 104 problems) is 104 pairs where BOTH orders are real
  reactions and only one makes the target, because the group already on the ring decides where the next one goes:
  a halogen or an alkyl group against a meta director on benzene, KMnO₄ before or after nitration or
  halogenation (the side chain directs ortho/para, the COOH it becomes directs meta), the Clemmensen reduction
  before or after halogenation, and nitration or acetylation before reducing to an aniline (which would take three
  bromines). Both orders are drawn step by step once the student has picked, with the reason in one sentence.
- **Cis and trans on the butane skeleton (should fix 3).** Lindlar and Na/NH₃ on but-2-yne now give cis-but-2-ene
  and trans-but-2-ene, drawn that way, as they already did on pentane and hexane.
- **The bench's count matches the reagents that work (should fix 6).** Every reaction the molecule can take is on
  the shelf, a shelfful at a time (six, four on a phone): the cause line says "6 of 10 reagents on the shelf" and
  "More reagents (10 in all)" brings the rest.
- **Which order? at 1440 (should fix 8).** Before the pick the question is centered on the stage; after it, both
  orders are drawn, the one that works first.

## Recheck fixes (2026-12-23)
- The pentane and hexane benches open on pent-2-yne and hex-3-yne (`benchStart` on the family); no bench opens on
  a molecule with an empty shelf (tested on every family).
- Which order: a two-step reagent reads "1. KMnO₄, HO⁻, heat; then H₃O⁺", and names wrap at 390 instead of
  clipping. The eight benzophenone problems drew the second ring as a chain (the builder has no phenyl
  substituent), so they are replaced by isobutyrophenone and valerophenone ones: still 104.
- The generated pool is 789 problems (the table above says so).

## Practice depth (counted by `scripts/test/ochem-roadmap-v2.test.mjs`)
| Part | Pool | Notes |
| --- | ---: | --- |
| Forward | 36 curated problems + **789 generated**, 2 to 5 steps, on every one of the families' skeletons | 92 distinct targets; the old generator used six skeletons and 2 to 4 steps |
| Backward | the same pool, from the target | |
| Which order? (new) | **104** pairs where both orders are real reactions and only one makes the target | 10 first reagents, 5 kinds of trap |
| Quiz | unchanged (the best first step of a curated problem) | |

Every generated problem is proved on the roadmap's own router before it joins the pool, and the test replays all
789 of them: the shortest route arrives, the step count matches, and the start and target are real drawn molecules.
"Which order?" is written in `synthesis-order.js` rather than generated: every pair is two reagents that both
react with the start, where only one order makes the target, for a reason the course teaches (which group directs
the next one). The wrong order is drawn step by step with what it really makes, never a bare "wrong".

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Explore is new: the old tool had none. Forward and Backward keep their content, their ids and their records
   exactly; they are now two parts of Test yourself instead of two modes.
2. Which order? is a new kind: ordering is where a real synthesis goes wrong. Since the review (2026-12-23) its
   problems are written, not generated: a generated pair could only be "the other reagent does nothing here",
   which is a recognition drill, and the ordering traps a course really teaches are the directing-group ones.
3. The generated pool now covers every skeleton in `synthesis-data.js` (789 problems since the 2026-12-23 review fixes, up from the six skeletons'
   handful) and runs to five steps. It is built once, after the first picture is on screen, never before it.
4. The problem list with its chapter filter moved into "?" and shows only in Forward and Backward.
5. The bench offers no C–C step (`cc: []`): on one skeleton the question is which functional group comes next, and
   a step that changes the carbon count is a different question (the Reagent Roadmap's route tab says the same).

## Checks
- `scripts/tools-v2/ochem-synthesis-sweep.mjs` at 390 and 1440, light and dark: 23 states and about 120 checks per
  width and theme, 0 failures on the final runs.
- `scripts/test/ochem-roadmap-v2.test.mjs` (the generated pool, Which order?, the bench, and since the review:
  amide substitution, the mixture rule and every drawn product against the engine's own answer), with
  `tool-content`, `ochem-tools-upgrade`, `tools-no-repeat`, `ochem-url-compat` and `synthesis-trainer` passing.
- `build-tool-pages --check`, `check-site`, `check-weight`, `check-tool-use`, `check-legibility`.

## Open points
In `docs/ochem-needs-author.md` under "ochem-lean3-v2".
