# Tools v2: General Biology Life Cycle Lab (brief and build notes)

Status file for `generalbiology/tools/life-cycle-lab.html` (Plant diversity, topic plants-move-to-land; also mosses-bryophytes, ferns-seedless-vascular, gymnosperms-seeds, angiosperms, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 7. Built 2026-12-31, waiting for review.

## The one main idea
**Meiosis makes spores, mitosis makes egg and sperm, and two bodies take turns.**

## Why students struggle (check 1): fair. The plan said to drop it if nothing better was found; this was found on 2026-12-31
- **The mix-up itself, named by instructors, not counted:** the UC Berkeley [Social Tools for Bio](https://nature.berkeley.edu/socialtools/alternation-of-generations) team built an activity because many students in its first biology course
  think that meiosis always makes gametes, as in humans. It gives no scores. Haufler and others 2016, BioScience ([Duke copy](https://dukespace.lib.duke.edu/server/api/core/bitstreams/7d3effe8-40b5-45b9-a804-994656c7348d/content)),
  say that many students struggle with alternation of generations, above all with the gametophyte. An observation, not data.
- **The number of sets, counted:** the Meiosis Concept Inventory ([PMC3846516](https://pmc.ncbi.nlm.nih.gov/articles/PMC3846516)), 193 first year students at the end of term: 31% took ploidy to be the number of chromosomes, 23% took haploid cells
  to be ones with unreplicated chromosomes. A second study ([PMC5589430](https://pmc.ncbi.nlm.nih.gov/articles/PMC5589430/table/T2)), 69 students: 4% circled the haploid cells rightly.
- Still true: the C-Fern lab paper found no significant gain (plan). No study counts "meiosis makes gametes" in plants.

## Research (rule 10)
- a. **No tool was found that lets a student choose the division.** Oxford's animation asks for an account (planner). One more search gave crosswords, quizzes and games on pollination. The Berkeley activity (slides where groups move the parts
  of a cycle into place) was read, not used.
- b. Smart: students place the steps themselves, and mitosis and meiosis stand beside the cycle. c. Fix: nothing shows what a wrong step would give, and it needs a teacher's key.
- d. Ours runs any choice, shows the chromosomes it gives, and grows the next body only from the right one.

## The design
- **Picture:** a forest; the body of this stop at the left, the place where it happens under a magnifier, one cell with its chromosomes under another. Below, the round of stops: green for two sets, gold for one.
- **Main control:** three buttons on the picture: Mitosis, Meiosis, Fertilization. A stop on the round can be tapped. "Watch one round" plays the right steps.
- **Lives:** Moss (opens at the green plant, where students expect meiosis), Fern, Pine, Flower (garden pea), Animal (a wolf, one body).
- **Motion:** chromosomes are copied, line up and part; cells split or join; then the next body grows, spores blow, sperm swim, a pollen tube reaches the egg. While it runs, the line names what the division does; the result is
  said only when the new body stands.
- **Wrong choices:** one set finds no partners; body cells have nothing to join; mitosis in place of meiosis gives spores with two sets.

## Test yourself (seeded, no limit)
Count the chromosomes, Which division, Which body, What comes next, Seeds spores and water, Walk the cycle. At least 900 different problems of each kind in 1,500 draws. `?seed=104&type=set` opens one. Cell, names and round stay covered
until a question is answered.

## Model and accuracy
- Logic, not rates: sets kept, halved or added. Counts: fire moss 13 ([bioRxiv 2020.07.03.163634](https://www.biorxiv.org/content/10.1101/2020.07.03.163634.full.pdf)), C-fern 39 ([PMC9477723](https://pmc.ncbi.nlm.nih.gov/articles/PMC9477723)),
  loblolly pine 12 ([US Forest Service](https://research.fs.usda.gov/treesearch/27560)), pea 2n = 14 ([CCDB](https://ccdb.tau.ac.il/countsByMatchedName/Pisum%20sativum%20subsp.%20sativum)). **Wolf 78 rests on the dog's count** in a list from Wikipedia.
  All were read through WebFetch.
- Said behind "?": three drawn chromosomes stand for a set; no crossing over; no common scale; fire moss plants make eggs or sperm, not both; most flowering plants, not all, have a food store with three sets.
- Counts in the questions are invented, and the species is not named there.
- From general knowledge, for the reviewer to check: sizes in "Which body"; that some green algae have meiosis in the zygote; that pine and pea sperm have no tails.

## Checks run (2026-12-31)
- 8 node tests (every choice at every stop of every life); the validator solves 300 problems of each kind again from their own words with its own table and walk; `check-generalbiology-content.mjs`.
- Chrome: real clicks and a key around the moss, a stop tapped, Watch, the tour's first step at 1440, 1280, 1024, 768, 390, 320 and 844 by 390, and with motion off; every kind of problem wrong and then right; a walk with undo.
  Looked at 390, 768 and 1440 in light and dark, beside the flagship. No page errors, no sideways scroll.
- Speed: 41 to 54 frames a second in headless Chrome without a graphics card, because a grown plant is drawn once and then only sways.

## Open
- No real phone, screen reader or student.
- A question about "an animal" shows an empty forest at the left, so that the wolf is not taken for its answer.

## Files
`generalbiology/assets/tools/life-cycle-lab.js`, `.css`, `math/life-cycle-lab.js` (`GbiMath.lifeCycleLab`), `generalbiology/data/tools/life-cycle-lab.json`,
`scripts/lib/generalbiology-tool-checks/life-cycle-lab.mjs`, `scripts/test/generalbiology-tool-life-cycle-lab.test.mjs`, `assets/covers/tools/generalbiology/life-cycle-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark.

- **Model redone.** I wrote the cycle again in Python from the biology, not from the tool's code: sporophyte (2 sets) → meiosis → spores (1) → mitosis → gametophyte (1) → mitosis → egg and sperm (1) → fertilization → zygote (2) → mitosis, with the animal's own short path (adult → meiosis → gametes → fertilization → zygote). Every kind was re-solved from each problem's own words: **1,800 problems, 300 of each of the six kinds, 0 disagreements**, including the chromosome counts both ways round, the "what if meiosis never happened" doubling, all five "Which division" wordings, the body a cell belongs to, the three-step walks (both the plant and the animal) and the division sequence every "Walk the cycle" goal asks for.
- **The seed problem is right where it is easy to be wrong:** a conifer's food store is the mother's gametophyte and carries one set, not three; the tool says 48, 24, 48 for 2n = 48, and a flowering plant's store is the one with three sets.
- **Rules:** all 15 hold. The drawn moss forest with the body, the place and the cell under two magnifiers, the round of stops below and three division buttons on the picture is at the flagship's level and fills the stage in both themes at every width. The first cue is on the first screen at five of six sizes (on a phone on its side it is 66 px below it) and covers no control; no sideways scroll, no control under 36 px, no overlap, no console or page error. A wrong choice is refused in words ("In animals meiosis makes egg and sperm. But this body has one set…"), which is the teaching. All six kinds open and draw. 8 node tests and the content check pass.
- **Not perfect (not blocking):** the first cue's bubble slightly overlaps the "1 set: n chromosomes" label (no control); at 390 Check is below the first screen on "Count the chromosomes" and "Walk the cycle" (page scroll).

### Sources to open (no web calls were allowed in this review)
The chromosome counts (fire moss 13, C-fern 39, loblolly pine 12, pea 2n = 14, wolf 78 from the dog's count), the Meiosis Concept Inventory figures and the Berkeley activity. The three claims the brief left for the reviewer are sound: some green algae do have meiosis in the zygote, pine and pea sperm have no flagella, and the drawn sizes are in the right order.
