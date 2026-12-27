# Tools v2: Microbiology MIC Lab (brief and build notes)

Status file for `microbiology/tools/mic-lab.html` (Chapter 8, topic susceptibility-testing, Premium). Standard:
`docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built 2026-12-27. Independent
review: PASS 2026-12-27 (below).

## The one main idea
**A clear zone or a clear tube means growth stopped; size alone does not rank drugs.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Michigan State VIBL antimicrobial module (read through a summary) | Measure zones on a picture with a mouse ruler, look them up in a chart, click S, I or R | Zone, own chart, report | Cutoffs sit beside each zone on one scale, so the size trap is visible; the MIC can be changed; tubes and MBC |
| PraxiLabs disc diffusion (public page read through a summary) | Bench steps in order, then a chart | Nothing copied | No procedure to click through |
| Agar diffusion, Wikipedia | Regression of zone on log concentration, 4 mm agar | Agar depth | |

## The design
- **Tab 1, Disks on a plate:** four made-up drugs on one lawn, beside a report with every drug's own cutoffs on the same mm
  scale. It opens on the point: A 21 mm intermediate, B 18 susceptible, C 16 resistant, D 14 susceptible. The knob sets how much
  of the chosen drug the strain takes (its MIC). "Watch the night" plays drug spreading, lawn growing, edge set.
- **Tab 2, Tubes, then plates:** the same strain and drug in a twofold row (no drug, 0.25 to 16 mg/L). Tap a tube to put 0.1 mL
  on a plate. The MBC is marked only once its plate and the plate of the clear tube below it are there. A, B and C kill, D
  only stops growth, though the strain is susceptible to D. Off the row it says "above 16" or "0.25 or less".
- Numbers, marker, report and hole in the lawn all read one animated value. The cause line names where it settles.
- One color per idea: violet drug, tan bacteria, blue MIC, red MBC; green, amber, brown for the reports.

## Test yourself (seeded, no limit)
Find the MIC, Find the MBC (both tapped on the picture), Kills or only stops, Read a zone, Which drug? (never the largest zone),
Compare two zones (same drug, two drugs, or agar twice as deep). Report words and colors are hidden until answered.
`?seed=77&type=mbc` opens one.

## Model and accuracy
- Drug in a thin sheet of agar from a round 6 mm source (exact solution of the diffusion equation), 4 mm deep, edge fixed at 8 h.
  Drug speeds 0.13 to 0.54 mm²/h: a published set of small antibiotics in agar is 0.6 to 1.2 × 10⁻⁶ cm²/s (0.22 to 0.43 mm²/h,
  PMC172641, read through a summary); the slowest and fastest are our own stretch for a large molecule and a warm incubator.
- Zone cutoffs are the zones of the MIC cutoffs, so the plate and the tubes always give the same report.
- MBC as in the notes: 200,000 per mL at the start, 0.1 mL plated, 20 colonies or fewer is 99.9%; ratio of 4 or less kills.
- Chosen, not derived: survivors in each tube, 8 h, the cutoffs. Said behind "?", with "made up, not about treatment".
- Nothing on how a strain becomes resistant: the knob describes the strain, no steps or causes.

## Checks run (2026-12-27)
- Every drug at every MIC against a separate solver that steps the diffusion equation in rings (within 0.05 mm); 300 problems of
  each type solved again; planted mistakes caught; the notes' worked cutoff (200 per mL).
- Playwright (Chromium): real drags to both ends, keys, rows, disks, every drug in the tubes at 1440, 768, 390 and 320; all six
  types wrong then right at 1440 and 768 light and 390 dark; reduced motion; 844 by 390. No console errors, no sideways scroll.
- Frame time while other jobs filled both cores (load about 20): 44 to 56 ms while moving. Measured again in the review below.

## Open
- Zones change about 1 to 1.7 mm per doubling of the MIC; real tests often show more. Intermediate is therefore narrow (one to
  three mm).
- No cover (`assets/covers/tools/microbiology/` does not exist). No real phone, screen reader program or students.
- On a phone the report's last rows are below the first screen.

## Independent review (2026-12-27): PASS
- **Science:** MIC (lowest amount with no visible growth), MBC (99.9% killed; 0.1 mL plated, cutoff 0.1% of the starting count) match the
  notes and a published tube method (PMC84976, which adds a margin for chance, n + 2√n; the tool, like the notes, uses the plain 0.1%).
  MBC / MIC of 4 or less is bactericidal: PMC5905615. Zones depend on the drug's disk load and spreading: WOAH manual 2.1.1. All three
  read through a summary. The model's tests pass, with the builder's separate solver; no second solver was written for this review.
- **Fixed:** clear tubes were drawn as opaque as milk (now see-through, the rack shows behind); "MIC 0.25 or less mg/L" now reads
  "0.25 mg/L or less"; "1 colonies" for screen readers; "?" now says that a real edge is only close to the MIC, and why a drug that
  kills in the tubes can still be reported resistant.
- **Treatment advice:** none found; every drug is made up and "?" says so.
- **Driven:** 1440 and 390 in both themes, 768 dark: mouse drags to both ends, keys, all four drugs plated, one problem of each type blank,
  wrong, right. Touch drags at 390 and 320, reduced motion. No page errors, no sideways scroll. About 17 ms a frame on the plate tab at 1440.
- **Not checked:** the flagship side by side (its preview page is behind Premium; compared with the Membrane Potential Lab instead), a real
  phone, a screen reader program.

## Files
`microbiology/assets/tools/mic-lab.js`, `.css`, `math/mic-lab.js` (`MbiMath.micLab`), `microbiology/data/tools/mic-lab.json`,
`scripts/lib/microbiology-tool-checks/mic-lab.mjs`, `scripts/test/microbiology-tool-mic-lab.test.mjs`.
