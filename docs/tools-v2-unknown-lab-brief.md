# Tools v2: Microbiology Unknown Lab (brief and build notes)

Status file for `microbiology/tools/unknown-lab.html` (topic biochemical-tests; also listed under diagnosing-infections; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-27, waiting for the independent review.

## The one main idea
**Each result splits the list of suspects, so choose the test that splits it best.**

Why students struggle: a paper on this very exercise says they often have trouble organizing observations, choosing follow-up tests and
interpreting results in a logical order (Barnhart 2026, JMBE, PMC13520718). That is an instructor's statement in a published paper, not a
measured result; no study that measured it was found.

## Research (rule 10)
**(a) Opened and used in the cloud browser, 2026-12-27**
1. MicroID Lab Guide (microid.netlify.app, the tool of that paper): entered a gram-negative rod, opened two tests, recorded oxidase negative.
2. Ontario Tech Virtual Lab, Microbiology (virtuallab.tlc.ontariotechu.ca): followed the gram-negative branch down to the oxidase step.
3. Not used: the University of Wyoming "Virtual Edge" key timed out twice. VUMIE is paid (only its description was read).

| | (b) Smart, so we use it | (c) Confusing, missing or annoying, so we fix it |
|---|---|---|
| MicroID | The list shrinks with each result; each test says whom it ruled out; tests are rated by how well they split what is left, and the ratings change | It names the best next test, so the choice is made for the student. The ratings are words ("medium"), with no table to see why. It needs a real culture, and a scenario must be typed before anything happens. No picture of a result |
| Ontario Tech | Real photos and films; results are picked by looking; the path taken stays on screen | One fixed path: the student never chooses a test. It never shows who is still possible. There is no unknown to solve, so any click is accepted |

**(d) Ours is better because** the student chooses the test, sees it react, and sees in the table above it exactly which suspects that
result removes and why.

Changed after using them: "?" now lists whom each test ruled out (from MicroID); the split is shown as a bar and never as "best test".

## The design
- **Picture:** a result table stands over a rack, one column over each test. Tap a test: a loop brings cells, a clock shows the real time,
  the test reacts, the result drops into the "Your unknown" row, and rows that cannot give it are crossed out and leave.
- An empty slot holds a small bar: how the list would split. A phone shows the test in hand large at the front of the bench.
- **Two tabs:** eleven gram-negative rods with nine tests; eight gram-positive cocci with eight tests, where some tests wait for another
  (a test is open only when it is used on every suspect left; tapping it early says what to run first).
- When one name is left, the cells are shown through the microscope. New unknown, Start over. Nothing is graded in Explore.
- **Not color alone:** every result has a sign and a word; "strains differ" is a v; disks use S and R; the blood plate uses β, α and γ.

## Test yourself (seeded, no limit)
Read a result (one or two tests), Who is still possible?, Choose the next test, Name the unknown, Work with a code (three kinds), Can you
trust it? (known cultures that fail; a mix of two species), Find it yourself (on the bench, within the fewest tests that always suffice).
In 400 seeds each type gives 220 or more different problems (Read a result 110 or more). `?seed=4242&type=find` opens one.

## The table and its sources
- **Rule:** + is 90% of strains or more, − is 10% or less, everything else is v. A v never rules anyone out and never counts as a clean split.
- **Gut bacteria:** Farmer and others 1985, Table 1 (PMC271578; the numbers were read in a scanned copy of the paper). They agree with all
  four species in the course's own table (tested). One exception to the rule: *E. coli* motility is v, because CDC 1973 gives 62% and Farmer 95%.
- ***Pseudomonas aeruginosa*:** Weaver and Hollis, CDC 1983 (oxidase 99%, indole 0, H₂S 0, lactose 1, urea 48%); methyl red, Voges-Proskauer,
  citrate and motility from the Univ. of Wyoming MOLB 2210 table. **Oxidase negative** for the gut family: that table and the course.
- **Staphylococci:** SUNY (Ahern) Appendix C, Wyoming, LSU Health, StatPearls NBK482367. *S. saprophyticus*: mannitol v (sources differ);
  coagulase − (SUNY prints 1 to 2+, the others negative). *S. epidermidis*: no zone or weak β, so v.
- **Streptococci:** LSU Health, Wyoming, Patterson (NBK7611), Facklam 1974 (PMC379976), bile esculin PMC104706 (enterococci 99%, viridans 3%).
  *S. pneumoniae* bile esculin is v because LSU prints + and Wyoming −. Up to 10% of *S. pyogenes* resist bacitracin (Patterson); said on "?".
- **Said on "?":** every unknown is a typical strain; *Citrobacter* and *Salmonella* often need one more test; colors depend on the maker.

## Checks run (2026-12-27)
- The whole table against a second copy typed from the sources; splits and fewest tests against a brute force search; 600 unknowns solved in
  random order; 300 problems of each type answered again with separate code; planted wrong keys are caught.
- Playwright (Chromium), about 750 checks at 1440 and 390, and at 390 and 1024 with reduced motion: unknowns in both racks solved by clicks, with
  rows and cause line compared in the middle and at the end; keyboard; three problems of each type with a blank, a wrong and a right answer or
  the answer shown; no console errors, no sideways scroll.
- By eye: 390, 768, 1024 by 768 and 1440, light and dark (not every screen in both); also 320 and 844 by 390.

## Open
- On a phone in Test yourself the question comes above the picture, as in every tool of this frame. Columns are 31 px wide there, and 22 at 320.
- On a phone on its side the picture is taller than the screen.
- Not put beside the Water pollution flagship. No real phone, screen reader program or students.
- Real strains that break a rule are only described, never dealt out as unknowns.

## Files
`microbiology/assets/tools/unknown-lab.js`, `.css`, `math/unknown-lab.js` (`MbiMath.unknownLab`), `microbiology/data/tools/unknown-lab.json`,
`scripts/lib/microbiology-tool-checks/unknown-lab.mjs`, `scripts/test/microbiology-tool-unknown-lab.test.mjs`, cover
`assets/covers/tools/microbiology/unknown-lab.svg`.
