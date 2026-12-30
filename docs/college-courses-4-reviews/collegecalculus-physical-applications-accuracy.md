# Calculus chapter 12, Length, work and mass: second reader's report (2026-12-30)

All 102 questions and both written problems were solved by hand before the keys were opened; the numeric keys were then compared by script. **No wrong key**, one wrong mistake value. Units and physics (N, J, kJ, kPa, ft-lb,
weight against mass, depth against height) were checked in each item, and every worked example was recomputed: correct.

| Where | Change | Why |
|---|---|---|
| arc-length 9 | mistake value (11^(3/2) − 2^(3/2))/3 ≈ 11.22, not 9.22 | the integral of the derivative alone |
| center-of-mass, plate figure | centroid, dashed lines and the label 8/5 removed, also from the alt text | they were the answers to questions 2 and 3 |
| center-of-mass 5 to 8 | new paddle, 1.5 m: 2.2 kg, 0.943 m, 0.769 m | the notes figure shows the balance point of the old one; 7 also printed the moment of 6 |
| hydrostatic-force, gate figure | "width L(z)", not "width 10 − z" | answer to question 1 |
| hydrostatic-force 4 | no longer prints the average pressure | times the area it is the answer to 2 |
| hydrostatic-force 9 | 15 m, 147 kPa | 9, 13 and a worked example all had 117.6 |
| hydrostatic-force, notes | gate 5 m wide (196,000 N); slope 2 m down over 3 m | same result as 9 and 13; same slope as 14 |
| surface-area-revolution, globe figure, caption | R/2 marks and "half below, half above" removed; an arrow h instead | answers to 5 and 7 |
| surface-area-revolution 1, 2 | "without roots", "as one root" | the starting form typed as it stands passed |
| work-springs-ropes, spring captions | no "three times as much" | answer to 3 |
| work-pumping, cone figure | no "radius y/2" | half of the answer to 1 |
| work-pumping 7 | another cistern, 600 kJ, 20 minutes | it printed the answer to 5 |
| arc-length 16, work-pumping 16 | a second right option | plural questions with one right answer |
| arched window (c) | says that the number to check is ȳ | the prompt asks for several things |

**Typed answers (both chapters):** all 61 `expr` items, about 490 forms: equal forms, common wrong forms, the starting form and every authored mistake. Nothing wrong was accepted, apart from point 3. For `ccl-cas.js` (not changed):
1. A mixed number, `10 2/3` or `5 1/3 pi`, is read as a product and marked wrong with "Not this value". Better: send back "Type 32/3 or 10 + 2/3".
2. `-sinh x/2` is read as (−sinh x)/2 and marked wrong without a note. The preview shows it.
3. A long decimal passes as exact: 6.3212 for 10 − 10/e, 54.4543 for 52π/3, 3.14159 for π. Shorter ones, such as 3.1416, are refused.

**Facts read:** mean radius of the Earth 6371 km, sea water 1025 kg/m³, air pressure 101.325 kPa, water 1000 kg/m³ (Stull, Practical Meteorology, appendix B, LibreTexts); sea water also in The Physics Factbook.
**From general knowledge:** 62.4 lb/ft³ and 1 ft-lb ≈ 1.356 J.
**Originality:** one search for the arched window, titles only: windows in tanks are common, and no title shows this one. Overlap list, longest runs: file fields and stock phrases. The kettle was not searched.
**Figures:** all 12 looked at, five redrawn or relabeled (one of them in chapter 11) and looked at again. In the arch figure the label 3 stands a little above its height to stay clear of the curve.
**Not checked:** no page was built, nothing was tried in a browser.
**Checks:** content check, map check, `checkFrq` and the scan for later terms (explanations too) are clean.
