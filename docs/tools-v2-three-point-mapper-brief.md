# Tools v2: Genetics Three-Point Mapper (brief and build notes)

Status file for `genetics/tools/three-point-mapper.html` (Chapter 6, topic three-point-crosses, Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-15. Review PASS 2026-12-15:
`docs/genetics-reviews/three-point-mapper.md`.

## The one main idea
**The rarest offspring show which gene is in the middle, and the counts show how far apart the genes are.**

## Research (rule 10)
None of these could be operated from here: a summary of each page was read, so nothing is claimed about how they feel.

| Source | What its page says | What we took | What we do better |
|---|---|---|---|
| dmccreary, Three-point cross | Switch a crossover on or off in two regions; colored chromatids; a table of expected counts | Color that follows the homolog | Genes slide, offspring are sampled, and the rarest pair is seen to change |
| dmccreary, Linkage mapper | Pick a fly or corn example; frequencies, a map drawn to scale | The map drawn to scale | Any map; the eight classes, not finished pair totals |
| Duke, Test Cross Linkage | Type eight counts, or get a new problem | Unlimited problems; traits you can see | Every step is asked, checked and explained |
| Radford, 3 point test cross | New data on a button; warns that the letters are not the order | The same warning, as a design rule | Feedback and worked steps |

The gap: none links where a gene sits to which offspring are rare.

## The design
- **Two ideas, two tabs.** "Slide the genes" goes from map to offspring. "Read the counts" goes from offspring to map,
  one press a step, in the order and words of `three-point-crosses` and `interference`.
- **Slide:** a plant cell with a duplicated chromosome pair (purple and orange, as in the notes' figures), three genes
  to drag, eight jars of flowers. Each offspring keeps its own random draws, so sliding a gene re-sorts the same
  offspring and the piles change smoothly. The rarest pair is marked amber only when it really is the rarest; if chance
  or a small sample says otherwise the cause line says so.
- **Distances are counted from the jars.** The outer pair has its own line: "R and T alone: 28.0 cM, 3.6 too short".
- **+1 offspring:** the crossovers happen, one chromatid leaves in an egg, the tester's pollen joins, the flower
  lands. +100 is the same faster. At most 1,000.
- **Traits:** petal color (R), center (D), petal edge (T): each flower shows its three alleles. The plant is invented.
- **Read and Test yourself:** a notebook page for the map. What a step finds flies from its jars onto it.
- **Color per idea:** purple and orange = homologs, amber = middle gene and rarest pair, blue = distance.

## Test yourself
One step at a time (six steps), Find the middle gene, Whole problem, From a map to offspring. Mixed by default.
- Wrong answers name the slip (doubles left out, the other interval, coincidence given for interference, ...). Two
  hints, the answer after one try, full working at every step, earlier steps kept in a list.
- 12.4, 12.4 cM, 12.4% and 0.124 are all read as the same distance. A typed unit is believed (0.124% is not 12.4), and
  a whole number that only needs its decimal is asked again without counting as a miss.
- All four phases, every middle gene, about one problem in five with a missing pair. 500 or 1,000 offspring.
- Data rules: no two classes tie, the smallest single is at least 1.8 times the largest double, and the right order
  needs clearly the fewest crossovers.
- `?seed=12345&type=whole` opens one problem. Records: `three-point-mapper:<type>-<step>:answer`.

## Accuracy
- Explore assumes independent intervals (interference near 0) and at most one crossover per interval per gamete, so 1%
  recombinants is 1 cM. Said behind "?", with the note that real counts fall short over long distances.
- Only crossovers on the strand that ends up in the gamete are drawn ("?").

## Checks run (2026-12-15)
- Model: over 1,000 places of three genes against a separate walk along the strands; 300 random maps of 4,000 offspring
  against a separate simulation and the `threePoint` recipe; the notes' worked problems. 300 seeded problems of each
  type, solved again by brute force and by the recipe, one right answer each.
- Browser: 360 graded answers (40 problems of each type) worked out by a separate script from the page's spoken text,
  all right. Text overlap, text and buttons outside the picture and sideways scroll at 12 window sizes from 320 to
  1920, in reduced motion. All flows at 390, 768 and 1440; light and dark across them (dark: Explore at 1440, Test
  yourself at 768 and 1440). No console errors. Keyboard order and names, leaving mid animation.
- Frames: see the review. What stands still (chromatids, jars, labels) is kept as a picture and copied, the flowers' canvas
  covers only the jars, and the page's text is written once a frame, last.

## Open
- No real phone, Safari, Firefox, screen reader program or students yet. The browser scripts are not in the repo.
