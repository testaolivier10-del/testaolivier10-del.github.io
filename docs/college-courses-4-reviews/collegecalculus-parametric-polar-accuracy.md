# Calculus chapter 19, parametric and polar curves: second reader (2026-12-30)

All 136 questions were solved before looking at the keys. **No wrong keys.** Every number and typed key was compared with a second value (Python, SymPy). Both written problems were solved again. All 16 figures were looked at.
Content check, map check, `checkFrq` and the scan for later terms: clean.

## Changed
- Written problem on icing: new curve, x = 4 sin t + (5/2) sin 2t, y = 12 cos t + (3/2) cos 2t (a balloon with a knot). Crossing (0, -9.18) at cos t = -4/5, slopes 2.4 and -2.4, speed 9 + 4 cos t - 4 cos 2t, length 18 pi,
  integral of x dy = -111 pi/2 (large loop minus knot), slowest at (0, -10.5). Checked in SymPy; one crossing only (searched numerically). File id and 10 points kept.
- `parametric-calculus` 1 to 4: the notes solve the same loop. New curve x = t^2 + 1, y = 9t - t^3 with a table.
- `polar-graphs` 5 to 8: the notes and the figure solve r = 1 + 2 cos(theta). Now r = 3 + 6 sin(theta) with a table. 13: the notes give the interval of cos(theta/2). Now cos(theta/3), 3 pi.
- `polar-tangents` 1, 2: the figure and its alt text gave the slope 1/2 and the vertical tangent. The set now has a table; 1 asks at pi/3 (-sqrt(3)/9), 2 at pi.
- `polar-area` 5: the figure printed 2 pi/3 at the crossing, and the alt text gave both angles. Now "crossing".
- `polar-coordinates` notes: the slip on r = 6 sin(theta) ruled out an option of question 5. Now 5 cos(theta).

## Typed answers
Equal and common wrong forms went through `CclCas.grade`; every authored mistake gives its own hint, none is accepted. No wrong form was accepted.
- `parametric-calculus` 1, `parametric-curves` 10: (9-3t^2)/2t and x^-1/2 are read by the usual rules and marked wrong. Each now gets a hint about the brackets.
- `polar-length` 5: a rounded factor was told "1 times the right one". The question now asks for the exact root, and two rounded forms get a hint.
- For `ccl-cas.js`: a typed mixed number, 9 1/3, is read as 9 times 1/3; 2√2π/5(...) is sent back with a request for brackets, which is fine.

## Not confirmed
- The microphone patterns: the author read them, the second reader did not open that page.
- Originality: one search for the new icing curve, titles only, nothing with this curve. No search for the other questions. `college_overlap.py`: formulas and stock phrases.
- Nothing was tried in a browser.
