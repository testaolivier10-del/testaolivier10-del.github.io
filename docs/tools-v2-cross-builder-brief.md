# Tools v2: Genetics Cross Builder (brief and build notes)

Status file for `genetics/tools/cross-builder.html`, the first tool of the Genetics course (Chapter 2, topic
two-gene-crosses, free). Standard: `docs/tools-v2-standard.md`. Independent review PASS 2026-12-15
(`docs/genetics-reviews/cross-builder.md`).

## The one main idea
**An offspring ratio comes from gametes combining, gene by gene.** Each seed gets one egg and one pollen grain. Each
gene then splits on its own, so the splits multiply: 3 : 1 times 3 : 1 is 9 : 3 : 3 : 1.

## Research (rule 10)
None of these could be operated from here. "Text" means the page's own text was read; nothing is claimed about how
they feel in the hand.

| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Duke, Cross Simulator (text) | 1 to 3 loci; Meiosis makes gametes, Fertilize makes progeny, shown in a Punnett square with a ratio table | The order: parents, gametes, offspring; 1 to 3 genes | Its example trait set is dogs in a grid; a three gene grid is 64 boxes. Ours has at most 8 jars |
| dmccreary, Dihybrid Cross (text) | A menu per gene per parent, a 4 by 4 square, a bar chart of the 16 boxes | Set one gene of one parent at a time | Bars only restate the square; no sampling, so counts never vary |
| LabXchange, Dihybrid Crosses (summary) | A scroll story of the F2 | Pea seed traits as drawings | A story to read, not a cross to set |
| Elysia Tools, trihybrid cross (text) | Typed genes; an 8 by 8 grid, a forked line diagram, ratio lists | The forked line (branch) diagram for three genes | Typed syntax; a list of text |
| JavaLab, Dihybrid Cross (title only) | Not readable | Nothing claimed | |

The gap: none joins a random draw of gametes to the gene by gene method the notes teach.

## The design
- **Picture:** two pea plants, each grown from its own seed (drawn in the soil, or beside its genes on a phone). Their
  eggs and pollen carry small chromosomes with one allele per gene. In the middle, a wooden sorter: one gate per gene,
  and a glass jar for each kind of offspring. The sorter IS the branch diagram of `probability-multi-gene`.
- **Two and three genes at 390 px:** no Punnett square. Three gates and 8 jars of about 47 px fit a phone; a 64 box
  square does not. The square survives only as a 2 by 2 per gene behind "?", where each gate's share is explained.
- **Controls:** each gene of each parent is one button on the picture (tap: Rr, rr, RR). "+1 seed", "+10", "+100" and
  empty. The tabs 1, 2, 3 genes. No control moves another: a gene keeps its setting while it is not followed.
- **One seed** (2.4 s): its egg and pollen grain light up, fly together, join; the seed shows its genotype and rolls
  left or right at each gate, drawn over the buttons and labels so nothing hides it. 10 and 100 are the same thing
  faster. Below 1000 px wide the page scrolls just enough to show the jars' counts.
- **The jars:** one drawn pea is one seed. The blue line is the expected count at the same scale. Both, and the numbers
  under them, come from seeds that have landed. Peas shrink in steps as jars fill. At most 2,000 seeds.
- **A changed parent** empties the jars (those seeds came from another cross); gates, gametes, plant and ratio follow.
- **Cause line:** "shape 3 : 1 × color 3 : 1 = 9 : 3 : 3 : 1", in the order of the jars.
- **Color per idea:** brown seed shape, yellow and green color, purple flower, blue = expected.
- **Outside the picture in Explore:** 3 tabs, the purpose line (6 words), "Show me how", the cause line.

## Test yourself (same picture, seeded, no limit)
Find the ratio; Find one chance; Find a hidden parent; Find both parents; Choose the parents. "Mixed" by default.
- Wrong answers are answered by gene ("Shape: Rr × RR gives all round. The offspring are 121 round and 39 wrinkled").
- Two hints, then "Show the answer" after one try. Every problem ends with the full working, then "Next problem" and
  "Open this cross in Explore".
- Below 1000 px wide: genes set on the picture are checked right under it; a typed answer folds to its title and
  verdict once right, so the seeds pour in view. The working and "Next problem" follow under the picture (`q.place`).
- One right answer each. Parent 1 is never RR when parent 2 is hidden, and crosses whose data leave a parent open are
  not asked in "Find both parents". In "Choose the parents" the right answer is the ratio: every pair that gives it is
  accepted and the solution says how many there are.
- `?seed=12345&type=back` opens one problem. Records: `cross-builder:<type>-<genes>:answer`.

## Accuracy
- Seed shape (R), seed color (Y) and flower color (P) are Mendel's traits, with the letters the notes use.
- Assumed, said once behind "?": independent assortment, complete dominance, random meeting of egg and pollen.
- Flower color shows only after planting; the flower beside a seed is the one it will have ("?"). In real peas,
  plants with purple flowers have gray-brown seed coats that hide the color inside, so the seeds are drawn peeled
  ("?"). With one gene followed, every plant is YY, so its seeds are yellow ("?").
- Linkage and epistasis are not mentioned.

## Files
`genetics/assets/tools/cross-builder.js` and `.css`, `math/cross-builder.js` (`GenMath.crossBuilder`),
`genetics/data/tools/cross-builder.json`, `scripts/lib/genetics-tool-checks/cross-builder.mjs`,
`scripts/test/genetics-tool-cross-builder.test.mjs`. It mounts on the Tool Studio and kit 2 directly: `gen-tools.js`
has no `studioKit2` adapter yet.
`assets/covers/tools/genetics/cross-builder.svg` is its cover (listed in `index.json` there).

## Checks run (2026-12-15)
- Model: all 819 pairs of parents of 1 to 3 genes against a separate enumeration of every egg with every pollen grain.
  300 seeded problems of each of the 5 types, the accepted answers of each compared with that enumeration.
- Playwright sweep in Explore and Test yourself, also while seeds fall: no overlap, nothing outside the picture or its
  box, counts add up, lines in proportion, no sideways scroll. The build before the review: 360, 390, 768, 1024, 1440 and 1920 light, 390
  and 1440 dark. An earlier build the same day: also 430, 600, 820, 1280, and 768 dark.
- 99 flow checks at 390, 768 and 1440: keys, names, live text, leaving mid animation, hints, answers, links, reduced
  motion, the cap.
- Frames with the CPU slowed 4 times, +200 seeds, no GPU: measured again after the review's change (counts and lines
  update at most 20 times a second): median 17 to 18 ms, 95th percentile 23 to 33 ms, three genes at 1440 included.

## Open
- No real phone, no screen reader program, no students yet. The sweep scripts are not in the repo.
- A part filled top row of peas can stand up to one pea above the line when the count is just under it.
