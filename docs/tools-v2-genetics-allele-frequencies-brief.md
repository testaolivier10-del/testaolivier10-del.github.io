# Tools v2: Genetics Allele Frequencies (brief and build notes)

Status file for `genetics/tools/allele-frequencies.html` (Chapter 12, topic hardy-weinberg-genetics, Premium). Standard:
`docs/tools-v2-standard.md`. Built 2026-12-15; independent review PASS 2026-12-15 (`docs/genetics-reviews/allele-frequencies.md`). Not published (the course is hidden).

## The one main idea
**Allele frequencies stay put unless something pushes them.** One push at a time, each on its own tab, always against the
same flat line. Words and symbols are those of the Chapter 12 notes (p, q, p² + 2pq + q², relative fitness, m, drift, 2N).

## Research (rule 10)
The starting points are our own AP® Biology Hardy-Weinberg and drift tools (`docs/tools-v2-hardy-weinberg-brief.md`, its
research table included). No new outside tool was looked at for this one.

| From them | What changed |
|---|---|
| Hardy-Weinberg: organisms with incomplete dominance, so every genotype is seen | The population moves through generations; a static p by q bed is left to the Biology tool |
| Drift: draws of 2N copies, lines of p, population size | The flock itself is drawn, not a jar of marbles; ten runs at one press; selection and migration join it |

## The design
- **Picture:** a flock of chickens on an island: BB black, BW blue-gray, WW white. Every bird drawn is one bird. Three cards
  count the birds that are drawn, with the count Hardy-Weinberg expects (or the fitness); a bar shows p and q.
- **Next generation (2.4 s):** the push acts (a hawk crosses and caught birds vanish; birds without chicks go pale; newcomers
  hop off a boat), the flock turns into eggs, the eggs hatch. +10 plays fast; then only as many birds as needed change.
- **Graph:** p by generation, 0 to 50. Earlier flocks stay as pale lines (three on Selection and Migration, named when there
  is room; all of them on Drift). The knob at generation 0 sets the starting p.
- **Tabs:** No push (start with all three colors, or with no gray birds: one round of random mating brings p², 2pq, q²).
  Selection (hawks catch white; gray and white; black and white; fitness 0.8, 0.5 or 0). Drift (10, 40 or 160 birds; "Run 10
  flocks"). Migration (1, 5 or 20% newcomers; the mainland's p is 0.1). Each tab keeps its own flock, settings and lines.
- **Cause line:** "white caught → W loses copies → p 0.50 → 0.57". At generation 50, or after ten flocks, a takeaway.
- **Colors:** amber = p; blue = expected, or where p is heading; red = the push. The birds keep their own colors.

- **Small screens** (review): up to 640 px the graph stands right under the picture and the settings follow it; a press scrolls
  just enough to show the line. On a phone on its side the two stand next to each other. Below 1000 px the cards are above the
  time buttons, so the first cue covers no count. In Test yourself below 1000 px the picture stands under the verdict and
  answers there; the six lines of "Name the push" stand over the choices (`seat`).

## Test yourself (same picture, seeded, no limit)
Count the alleles; Expected genotypes (eggs that hatch when you are right); Carriers (chicks that all look healthy, carriers
ringed afterwards); After selection; After migration (the push is then played); Name the push (six lines on the graph).
Wrong answers name the slip (counting birds instead of copies, square root when you can count, pq for 2pq, no division by the
mean fitness, shares swapped). Two hints, then "Show the answer". `?seed=5151&type=select` opens one problem.
Records: `allele-frequencies:<type>[-<case>]:answer`.

## Accuracy
- Blue-gray as the heterozygote of black and splashed white is a standard case of incomplete dominance in chickens. The
  letters B and W, the hawks, the island and all numbers are invented; "?" says what is simplified.
- On No push, Selection and Migration p is worked out exactly (a very large flock) and 100 birds are drawn to the nearest whole
  bird. Only Drift draws at random: each chick takes one random copy from each of two random parents.
- "Black and white" gives black a fitness halfway between white's and 1, so the balance p = t / (s + t) is always 2/3.
- A starting flock on Drift carries exactly p, so 10 birds at 0.5 are 3, 4, 3 and not 2.5, 5, 2.5.
- Checked against the numbers of the notes (0.575; 0.375 and 0.0481; 0.125 and 0.1925; 0.87), against GenCalc, against separate
  copy counting, and by simulation: 20,000 rounds of drift (no direction, variance pq/2N, heterozygosity down by 1/2N) and
  1,500 flocks run to fixation (share fixed for B equals the starting p).

## Left out, and why
- Mutation as a push: at 1 in 100,000 it moves p from 0.50 to 0.49975 in 50 generations, so there is nothing to see. "?" says so.
- Two pushes at once, bottlenecks, effective population size, inbreeding and the chi-square fit test: other ideas; the notes
  and the written problems have them.

## Checks run (2026-12-15)
- Tests: 8 pass; 300 seeded problems of each of the 6 types, one right answer each, keys found again by counting copies.
- Playwright, Explore on all four tabs and settings: 320, 390, 768, 844 by 390, 1024, 1440, 1920; dark at 390 and
  1440. Cards equal the birds drawn, p equals the copies in the flock (Drift), no overlap, no sideways scroll, no page errors.
- Test yourself, all six types answered wrong then right at 390 (dark), 768 and 1440. Keyboard order, names, live text, reduced
  motion, fast presses, leaving mid animation.
- Script time a frame with the CPU slowed 4 times, 160 birds: median 1 to 6 ms, 95th percentile 19 to 66 ms on a busy machine.

## Open
- No real phone, no screen reader program, no students; frames at a CPU slowed 4 times are only measured on a shared machine (see the review).
