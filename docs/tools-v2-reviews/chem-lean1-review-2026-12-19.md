# Independent review: AP® Chemistry lean group 1 (2026-12-19)

Branch `claude/tools-v2-chem-lean1` at 3861273d3. Tools: Titration curve reader, Periodic trends and PES, Particle
diagrams. Lean review: content accuracy, new user test, depth, the picture, 390 and 1440 in light and dark. The
builder's ten width sweep was not repeated.

## Verdict: BLOCK

Titration curve reader passes. Periodic trends and PES and Particle diagrams block on content: cause lines and
explanations that contradict the data shown on screen, and Explore and Test yourself that teach opposite rules. Every
must fix below touches content or numbers, so each one needs a content recheck.

## How it was checked

- `node --test scripts/test/apchem-tool*.test.mjs`: 19 pass.
- The generators ran in a vm with `chem-tool-math.js`. I sampled at least 15 problems per kind (20 for salts and
  acids) and checked each key, option and explanation by hand. Titration pH was checked against my own charge balance
  solver (bisection) over 300 seeds per context, at eight volumes each: the largest difference was 4 × 10⁻¹¹ pH. The
  Explore flasks were checked at 0, 5, 8, 12.5, 21, 24.95, 25, 25.05, 26 and 50 mL. Equivalence volumes, half volumes,
  pKa keys (the pH at half-equivalence) and the diprotic pKa₂ were all exact.
- Every ordered pair of the 32 Explore elements was run through the trends cause line logic on all three trends.
  Every pair was also checked against the Spectrum line "every peak moves left".
- Browser (Chromium, with `premium.js` routed to a copy whose `has()` is true; nothing committed): states set through
  `window.__tc2`, `__pt2` and `__pd2`, plus a few real clicks. Shots were taken at 390 and 1440 in light and dark. I
  read the cause line text, walked Test yourself → finished card → Explore, and opened and closed "?" with Esc. No
  sideways scroll, no svg text off screen, no console errors on any of the 12 page × width × theme opens.

## Must fix (all touch content or numbers)

1. **Periodic trends, Explore cause line contradicts the data.** These cases came out of the pair enumeration and were
   confirmed in the browser. Each one also happens with the pair tapped in the other order.
   | Pair, trend | Shown | Right |
   |---|---|---|
   | O → F, Radius | "F: +1 proton, same shell → stronger pull → larger: O 63 → F 64 pm" (F drawn larger) | F is smaller than O. Pyykkö's 63 and 64 are a quirk of that radius set: use a set where F < O (Cordero 2008: O 66, F 57), or label it |
   | Ge → As, Radius | "stronger pull → smaller: Ge 121 → As 121 pm" | The two values are equal, so "smaller" is false. Same data fix (Cordero: Ge 120, As 119), and never print larger or smaller for equal values |
   | Al → Ga, Radius | "1 more shell → farther, weaker pull → smaller: Al 143 → Ga 140 pm" | Real exception (the 10 d electrons between Ca and Ga): the line must not claim weaker pull → smaller |
   | Al → Ga, Ionization energy | "farther, weaker pull → higher: Al 578 → Ga 579 kJ/mol" | Same exception |
   | Al → Ga, Electronegativity | "weaker pull → higher: Al 1.61 → Ga 1.81" | Same exception |
   | Si → Ge, Electronegativity | "1 more shell → farther, weaker pull → higher: Si 1.90 → Ge 2.01" | Same exception |
   | Ca → Ga, Ionization energy | "Ga: +11 protons, same shell → stronger pull → lower: Ca 590 → Ga 579 kJ/mol" | A real s → p dip across the d block. Treat it like the other dips (new 4p subshell) |
   | Al → Ca, Ionization energy | "Ca: more shells, farther left → weaker pull → higher: Al 578 → Ca 590 kJ/mol" | Use "one change each way → compare the data", or name the exception |
   Test yourself already leaves these pairs out ("the data and the rule agree"). Explore needs the same rule: when the
   data disagree with the proton and shell reasoning, the line says so ("exception: …" or "compare the data"). It must
   never state a cause that leads to the wrong result.

2. **Spectrum: "every peak moves left" is false for N → O, P → S and As → Se, and for each in reverse.** The cause line
   reads "N → O → 1 more proton → every peak moves left (1s 39.6 → 52.6)", but on the same screen the 2p peak moves
   right (1.40 → 1.31 MJ/mol). P → S does the same with 3p (1.01 → 1.00), and As → Se with 4p (0.944 → 0.941). The
   "?" text "from one element to the next every peak moves left" has the same error. Right: the inner peaks move left;
   at these three pairs the outer p peak moves right, because the paired electrons repel (the same dip).

3. **"?" in Periodic trends: "Noble gases form no bonds".** This is false: KrF₂ and the xenon fluorides exist, and Kr
   is on the table. Say "noble gases rarely bond, so these bonded radius sets give no comparable value".

4. **Particle diagrams, Pick the picture, acid strength: "about 0.0%".** The explanation reads "only about 0.0% of the
   molecules ionize" and "Half ionized is far too much: about 0.0% ionize". This happens for HCN at 0.10, 0.50 and
   1.0 M and HOCl at 0.50 and 1.0 M, all new in this branch. The real values are 0.0079%, 0.0035%, 0.0025%, 0.024% and
   0.017%. Print two significant figures (for example "about 0.0035%"), or "less than 0.1%".

5. **Particle diagrams: Explore and Test yourself teach opposite rules on zero ions.**
   - Explore Acids draws 0.10 M acetic acid as "about 1 in 75 ionize → none of these 10".
   - For the same acid at the same concentration (0.10 M, N = 4), Test yourself keys "3 CH₃COOH, 1 H₃O⁺, 1 CH₃COO⁻".
     It marks the all-molecules picture wrong because "a picture with no ions shows no acid behavior at all".
   - Every weak acid picture the drill keeps overstates ionization, for example 1 in 4 for 0.50 M HCN, which is
     0.0035% ionized. The filter `if(!acid.strong && pct > 100 / N) return null` (chem-tool-math.js line 774) rejects
     only pictures that understate, and it never fires for these acids. The validator's message and needs-author
     `particles-explore` item 3 describe the opposite of what the code does.
   - Pick one rule and state it in both places. Example: keep the AP convention ("mostly HA, a few ions: draw at least
     one pair so the picture shows an acid"), and rewrite the drill's no-ion explanation to give that reason. Then
     either draw one pair for acetic acid in Explore, labelled honestly ("drawn 1; really about 1 in 75"), or keep 0
     and say the drill's convention is a drawing convention.
   - To the question asked: "1 of 10 HF" and "0 of 10 acetic acid" are numerically honest. 7.9% of 10 is 0.79 and
     1.3% of 10 is 0.13; "about 1 in 13" and "about 1 in 75" are both right. The problem is the contradiction with the
     drill, not the counts.

## Should fix (no recheck)

- **Depth: the dips pool (15) is thin.** It holds 5 dips, each asked as "why" or as "rank" with either neighbor. Four
  honest ways to add problems:
  - Ca/Ga (590 → 579), which must fix 1 needs anyway.
  - Ranking four elements across a period.
  - A graph form: IE against Z, tap the element that breaks the rise.
  - A spectrum form: "O's 2p peak sits right of N's: why?"

  Compare spectra is also thin: 21 unordered pairs, all 1s peaks of neighbors with one explanation. Add 2p and 3s
  peaks and pairs that are not neighbors. The counts in the brief count both orders of a pair as two problems
  (radius 198 = 99 pairs × 2); the real numbers are about 99, 99 and 96. Particle kinds:
  - Limiting reactant (80) and equilibrium (46) are fine.
  - Ions in water (33) is really 11 ions; the number of waters does not change the idea. Salts is 30, acids 81
    (27 acid and concentration pairs).
- **Titration: the HCl flask defaults to phenolphthalein**, but Test yourself keys bromothymol blue as the best
  indicator for a strong acid with a strong base. Default HCl to bromothymol blue, or say in "?" why phenolphthalein
  is used.
- **Periodic trends at 1440 (rule 12):** wide empty bands above and below the table, and the period 2 atoms are about
  80 px across. O and F look the same size. Scale the atoms up and fill the stage.
- **Particle diagrams at 1440, Dissolve and Acids:** the left half of the stage is an empty wall once the crystal has
  dissolved, and the bottles are small (rule 12).
- **Spectrum at 390 (Kr):** the "2s" label sits on the 2p peak. This is text on a shape, which the sweep does not check.
- **Build the after box:**
  - After "Show the answer", the finished card begins "Right: …". Use wording for an answer that was shown.
  - At 390 the boxes' atoms are tiny and their letters run together ("ClCl", "HH").
- **Salts in water options:** "3 FeCl3 formula units" lacks subscripts.
- **The "?" sheet titles do not name what the sheet holds:** "Numbers & setup", "Element & table" and "Atom tally &
  setup". These are pre-existing adapter labels in `chem-tools.js` line 829.
- **Docs:**
  - The titration brief's example "8.00 mL → pH 4.39" is really 4.42, which the tool shows.
  - needs-author `particles-explore` item 3 is worded backwards (see must fix 5).

## What passed

- **Titration curve reader:** every number checked is right and agrees with the others at the same moment:
  - Meter, cause line, curve, marks, the "?" table, and the magnifier counts (floor and ceiling as stated).
  - Acetic acid: pH 2.88, 4.42, 4.75 ≈ pKa 4.74, 8.72 at equivalence, 11.29 at 26 mL.
  - Ammonia: 9.25 ≈ pKa 9.26 (exact: 9.2548 against 9.2553), 5.28 at equivalence.
  - HCl: 7.00 at equivalence, 4.00 and 10.00 one drop either side.
  - The cause line's pKa inequalities (< or > pKa) are right for the acid and for the base.
  - The picture teaches: the stopcock, a drawn burette with its reading, and the curve drawing as titrant lands.
- **Periodic trends data:**
  - Spectrum electron counts add up to Z for all 32 elements, and the peaks fall in energy from 1s outward.
  - The dip values are right: As 944 and Se 941 kJ/mol match NIST.
  - The rank keys and "why" keys are correct. Ion, radius, IE, EN and spectrum identify keys are correct in all
    samples.
- **Particle diagrams:**
  - Limiting reactant, equilibrium (K from the counts), salts ratios and hydration orientation keys are all correct.
  - Explore React shows conserved atom tallies and the right left-over reactant.
  - Dissolve shows the 1 : 2 ratio, with oxygen toward Ca²⁺ and hydrogens toward Cl⁻.
  - HF and HCl counts are right.
- **New user test:**
  - A first visit cue on each tool ("Drag to pour", "Tap or drag into Before").
  - Every tab is reachable, Test yourself → Explore returns to the stage, and "?" opens and closes with Esc.
  - The Build finished card shows "Next problem" and "Try this one again", and no empty Full explanation.
