# Tools v2: Organic Chemistry Reagent Roadmap (brief and build notes)

Status file for the v2 rebuild of `ochem/tools/reagent-roadmap.html` (Premium; rollout row 69, group F). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process, 2026-12-16). Plan:
`docs/tools-v2-plans/ochem-reagent-roadmap.md`. Branch `claude/tools-v2-ochem3` (with the Synthesis Trainer), cut
from `claude/tools-v2-all`. NOT merged: one independent review with an ochem accuracy check runs first.

## The one idea
**A reagent is a road from one functional group to another, and a synthesis is a chain of roads.** The picture is a
map of every functional group the course teaches, stacked by oxidation level, with every reaction drawn as a road
labeled with its reagent and conditions.

Two tabs:
1. **One step** — tap a group to stand on it; its roads out light up with their reagents. Tap a reagent and the
   reaction is drawn on a real molecule of one carbon skeleton, with its regiochemistry and stereochemistry.
2. **A route** — tap a start, then a target: the shortest chain lights, and the molecule walks it one road at a
   time with every intermediate named.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, One step (opens here) | Purpose line and "Show me how"; two tabs; the picture: 28 group cards (the one you are on drawn half again as big, carrying its structure), the roads, a reagent pill on every road out, "Whole map" top right; the cause line under it | A card: you stand there, its roads light (the camera eases to it). A reagent pill: the molecule travels that road and the reaction is drawn on a card beside it (regio and stereo under it). "Whole map": all 28 groups at once (the cards read as their short formula there), "Zoom in" goes back. "Test yourself" (top bar), "?" | the back arrow leaves the tool; Esc or × closes a reaction |
| Explore, A route | the same map; the route's roads lit and numbered, the step bar under the picture, "Keeping the carbon skeleton" and "Another route" beside it | Tap a start, then a target. The bar (drag, arrows, Home, End): walks the route, drawing each intermediate. The skeleton switch allows or bars the steps that make or break a C–C bond; "Another route" takes the next route of the same length | as above |
| Test yourself: Plan a route | the map as the picture, with A on the start, B on the target and every step you have taken drawn on it; the side panel: the reagent tiles, what the last step did, Undo, New route, a hint ladder | A tile: the molecule walks that road (or the tile is told what it is really for). The finished card: "Next route" (main), "Try this route again", "Full explanation" (every step with its reagent and its notes), "Quiz: 6 questions", "Read the lesson" | "Explore" (top bar), the "What to practice" dropdown |
| Test yourself: Name the reagent | the molecule and the product drawn with a "?" over the arrow; the side panel: four reagent lines | A line: the verdict, and under Explanation what each wrong one would really have given | as above |
| Test yourself: Name the product | the molecule and the reagent drawn, "?" where the product goes; four product names | A name: the product is drawn, and the wrong ones are told which reagent makes them | as above |
| Test yourself: Which way does it go? | the molecule and the reagent drawn; two or three products drawn as structures | A structure: the regio or stereo rule, and what the rival reagent gives | as above |
| Test yourself: Quiz: 6 questions | the page's quiz (`OchemToolQuiz`), unchanged | Start, Next question, results | Results: "Back to <part>"; "Explore" |
| "?" help sheet | How to read the map, "Show me how", all 66 reagents by family with what each does and how many roads it drives, every group's traps ("what does not work"), and what the tool knows | Show me how: closes the sheet and starts the tour in Explore | Close or Esc |

Deep links: `?g=<group>` opens One step there, `?f=&t=` opens A route on that pair, `?m=puzzle` (with `?pz=a.b`)
Plan a route, `?m=rx`, `?m=prod`, `?m=way` their parts, `?r=<reagent>` the "?" sheet. The link is read before
anything writes to the address (the first fix the sweep found).

## Explore (counted)
Outside the picture: the purpose line (11 words), "Show me how", 2 tabs, the cause line (3 pills), and on tab 2 the
step bar with two quiet settings. About 25 words. On the picture: 28 group cards, the roads, the reagent pills of
the lit roads only, "Whole map", and the reaction card when a road is tapped. No side panel.
- **The map:** five bands (acid level, carbonyl level, alcohol level, alkane level, on a benzene ring), named at
  the left. A card carries its group's structure when it is big enough to read it (the group you are on, the ends
  of a route) and its short formula otherwise, with the group's name under it in its family's colour.
- **The camera:** the picture frames what you are working on: on a desktop the group and its neighbours, on a phone
  the group itself with its reagents in a ring round it and a leader line to each road. "Whole map" shows all 28.
  Nothing a student needs is ever outside the frame; what is past the edge fades, so a half card reads as "the map
  goes on".
- **Every change animated:** the camera eases, the molecule travels the road as a token, the reaction card grows
  from the road, the route's steps light in order. Reduced motion: no travel, the end state at once.
- **Cause line:** "HX (HCl, HBr, HI) → Markovnikov → 2-bromobutane"; on a route "Step 2 of 3: BH₃·THF, then
  H₂O₂ → anti-Markovnikov → butan-1-ol".
- **Takeaway** at the end of a route: "A synthesis is roads you already know, taken in an order."

## Real molecules on a road
A road joins two groups, but a student learns a reaction on a molecule. The Synthesis Trainer's families
(`synthesis-data.js`) say which molecule each group is on one carbon skeleton. Two rules (the review's M1 and M2):
the start is a molecule whose own substitution pattern passes the road's `needs`, so the regiochemistry is real
(but-2-ene is hydroborated to butan-2-ol, never butan-1-ol, and the road to the 1° alcohol is drawn on but-1-ene);
and a road that makes or breaks a C–C bond, joins a second molecule, or is listed in `reagent-roadmap-examples.js`
takes its product from that table, never from the start's own skeleton. Where no family and no table row has a
molecule for a group, the group's own name is used and no question is built from it.

## Review fixes (2026-12-23)
`docs/tools-v2-reviews/ochem3-review-2026-12-23.md` blocked on the molecules drawn on the roads. What changed:

- **Every road is drawn on a start that can really take it (M1).** `roadEx` picks the first family molecule whose
  own substitution pattern passes the road's `needs` (hydroboration to a 1° alcohol is drawn on but-1-ene, never
  but-2-ene), and a road that changes the carbon count (`cc`), joins a second molecule (`final`) or is listed in
  the new `reagent-roadmap-examples.js` is drawn from that table instead of being looked up on the start's own
  skeleton: 1-bromobutane + Mg, CO₂ gives pentanoic acid, butan-1-amine + CH₃COCl gives N-butylacetamide, butanone
  + mCPBA gives ethyl acetate, butanone + I₂/NaOH gives propanoic acid and iodoform, and ozonolysis of but-2-ene
  gives two acetaldehyde. The table says what the generic reagent is here ("CH₃MgBr") and what leaves without being
  drawn ("and CO₂"); the test holds every row to its carbon count.
- **A route walks on one real molecule (M2).** `routeMols` tries every family and every molecule at the start, and
  keeps the walk that draws the most steps; each step is the engine's own product for THAT molecule, so an
  intermediate the next step cannot act on can no longer appear. Routes a molecule can walk all the way are
  offered first ("Another route" steps through them). Where no family can walk a route (a 2° halide to a 3° halide
  is not one skeleton), the steps past the last real molecule are named by their groups, as before.
- **Amines, amides and the join steps (M3, M5).** A family entry is the product of a join step only when it names
  that step (`join`), so no family answers "propanamide" for propan-1-amine + CH₃COCl. `acl-amide`, `est-amide`
  and the two reductive aminations now lead with NH₃, which is the product the families draw, and `amd-dehydrate`
  says in its own words that it needs the two N–H of a 1° amide.
- **PhPr hydroboration (M4).** Banned on 1-phenylpropene in the family (BH₃ gives 1-phenylpropan-2-ol, which that
  skeleton does not carry); "Which way does it go?" asks it on its own, with both alcohols drawn.
- **Birch (M6).** The 1,4-cyclohexadiene it makes has its own pattern, `ring`, which only H₂, Pd/C takes. The
  routes to an alkyne, a 3° halide and a 3° alcohol from an unsubstituted ring are gone (Plan a route: 349 pairs,
  from 389), and the ones left (→ the diene, → cyclohexane, → bromocyclohexane) are real.
- **A name that says two molecules draws two (M7).** `molHtml` draws `f2` beside `f`, or "× 2" for two of the
  same; pent-2-yne + HgSO₄ carries both ketones.
- **"Which way does it go?" is only a regio or stereo call (should fix 1).** The 82 generated items are replaced by
  123 written ones (`reagent-roadmap-examples.js`): Markovnikov against anti-Markovnikov on six alkenes (five
  reagents each), HgSO₄ against R₂BH on five terminal alkynes, Lindlar against Na/NH₃ on five alkynes, syn against
  anti on rings (OsO₄, mCPBA then H₃O⁺, Br₂, H₂) and on chains (meso against racemic, twelve of them), Sₙ2
  inversion against Sₙ1 racemization at a stereocenter, Zaitsev against Hofmann, the less against the more
  hindered carbon of an epoxide, the selectivity of radical bromination, and ortho/para against meta on a ring.
  Every option is an isomer of the key (the test counts the carbons), and each wrong one is told which reagent
  really makes it or why nothing in the course does.
- **Every reaction behind a multi-reagent pill (should fix 4).** The reaction card carries "Reaction 1 of 3 ›",
  which steps through the road's other reactions, each on its own example.
- **No two identical pills (should fix 5).** Where two roads out of the group carry the same reagent, each pill
  says where it goes ("HX → 2° halide"); the "Whole map" button is an obstacle the pill placer avoids; a card name
  or formula too wide shrinks to 11 px and then wraps instead of being cut.
- **The tBuOK example (should fix 7).** `rx1-ether`'s example halide is CH₃I, which tert-butoxide really
  substitutes.

## Recheck fixes (2026-12-23)
The recheck (review file, "Recheck (2026-12-23)") passed M3, M4, M6, M7 and found one class left in M1, M2 and M5:
- M1: 2-methoxy-2-methylpropane is written `CH3OC(CH3)3`; a new test runs a valence check over every formula
  either tool draws (over 800).
- M2: when no molecule walks a route all the way, every step is named by its group (tested over every route).
- M5: the reagent `amine` is "NH₃, R′NH₂ or R′₂NH", so the pills and the route's cause line lead with NH₃ too.
- Which way: the three inner-alkene HBr rivals name HBr, ROOR, and 2-bromobutane's but-1-ene names KOC(CH₃)₃; a
  test refuses "No reagent in this course gives it" where another item shows a reagent making it.
- N1: an aryl halide carries a pattern (`ar` or `ewg`); SNAr needs `ewg`, which bromination and the Sandmeyer never
  give, and the benzyne road ranks second, so benzene → phenol and → anisole are keyed nitrate → reduce →
  diazotize → H₂O.
- Minors: the Amine card's formula wraps inside the card at 1440; names in the question cards wrap rather than clip.

## Practice depth (counted by `scripts/test/ochem-roadmap-v2.test.mjs`)
| Part | Pool | Distinct answers |
| --- | ---: | ---: |
| Plan a route | 349 start and target pairs with a 2 to 5 step route that keeps the carbon skeleton | every route |
| Name the reagent | 148 problems (molecule, product) | 39 reagent lines |
| Name the product | 148 problems (molecule, reagent) | 73 molecules |
| Which way does it go? | 123 written regio and stereo calls, 10 kinds | 96 molecules |
| Quiz | every edge of the graph, as before | |

The three generated kinds are built from 242 (molecule, reaction) pairs: every family molecule and every road out
of it that its own substitution pattern allows. A spec joins a kind's pool only if that kind can ask it fairly:
every wrong option must give a different, real, named molecule and share no reagent with the key, and the key must
not be the only longest or only shortest option (where the chemistry leaves no balanced set, two in three of those
are dropped, chosen by the question's own id, so the length of an answer carries no information: 24%, 19% and 12%
of the three pools, against about 50% for a random key). A deck per kind deals every problem once before any
repeats.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. The old Reagent and Groups modes are the "?" sheet: all 66 reagents with what each does and how many roads it
   drives, and every group's traps. They are reference, not play, and Explore's map already shows what a group
   becomes and what makes it.
2. The route search (two dropdowns) is gone from the stage: you tap a start and a target on the map. The dropdowns'
   job (finding a group by name) is the map itself; the "?" sheet lists every group and reagent.
3. The map's cards carry a drawn structure where there is room to read it and the group's short formula (RCOOH)
   otherwise, which is how a roadmap is written. The group you are on is always drawn.
4. Three generated Test yourself kinds are new (Name the reagent, Name the product, Which way does it go?); the old
   puzzle is Plan a route, with its content unchanged.
5. The SN1 / SN2 / E1 / E2 choice is taught by the roads themselves (the map gives a 3° halide no SN2 road, and
   each road is named for its mechanism with the substrate it needs) rather than by a new drill: the competition
   grid with base strength and solvent is the Reaction Predictor's and the Arrow Pusher's, and a second one here
   would be a second defensible answer.
6. "Keep the skeleton" stays, as a quiet switch on the route tab, worded as what it does.

## Checks
- `scripts/tools-v2/ochem-roadmap-sweep.mjs` at 390 and 1440, light and dark: 36 states and about 182 checks per
  width and theme, 0 failures on the final runs.
- `scripts/test/ochem-roadmap-v2.test.mjs` (pools and fairness, and since the review: every road's drawn product
  and every route intermediate against the engine's own answer for that start, the carbon count of every table
  row, amide substitution, the mixture rule and the new floors), with `tool-content`, `ochem-tools-upgrade`,
  `tools-no-repeat`, `ochem-url-compat` and `synthesis-trainer` passing.
- `build-tool-pages --check`, `check-site`, `check-weight`, `check-tool-use`, `check-legibility` on both pages.

## Open points
In `docs/ochem-needs-author.md` under "ochem-lean3-v2".
