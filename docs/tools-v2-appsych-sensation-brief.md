# Tools v2: AP® Psychology Sensation (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-psych2`, with Article studio and Evidence builder);
waiting for the independent review. Premium, unchanged. Decisions are also in `docs/tools-v2-owner-log.md`; contested
points in `docs/appsych-needs-author.md` (`psych-lean2-v2`).

## The one idea
Senses turn energy into signals, and what you notice depends on the signal, the change and your own line for saying
yes. Seven tabs, one idea each (CED topics 1.5 and 1.6, sensation side):
1. **Detect**: where you draw the line trades hits for false alarms (signal detection).
2. **Threshold**: the absolute threshold is the level noticed half the time.
3. **Weber**: the change you need grows with what is already there (Weber's law, drawn).
4. **Adapt**: a steady stimulus fades because the nerve fires less (sensory adaptation).
5. **Eye**: rods work in dim light, cones in bright light (transduction in the retina).
6. **Color**: three cones feed opposite pairs (trichromatic and opponent process, both at once).
7. **Ear**: low pitches by firing rate, high pitches by place (frequency and place theory).

## Research (rule 10)
Lean process (builder brief): no separate research round. The drawings follow the standard textbook figures, each made
into the scene it describes: the two normal curves with a criterion become a lifeguard's whistle line over a lake; the
psychometric curve is a listener raising a hand for each beep heard; Weber's law is two lamps; the cone sensitivity
curves sit under a wavelength slider; the cochlea is drawn unrolled with the place where the membrane bends most.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Detect (opens here; `#detect`) | A lake with a lifeguard; the two curves (empty water, swimmer) with the whistle line; the hit and false alarm pills; four bins (hit, miss, false alarm, correct rejection) | Whistle line (main, drag or arrows): the shaded areas and both pills follow. Visibility, fog to clear: the curves move apart. Watch 20 moments: twenty moments land in the bins, then the takeaway; Watch 20 more | |
| Explore, Threshold (`#threshold`) | A listener, the detection curve (loudness in dB against beeps heard) with the loudness point, "Heard on n% of beeps", the tally | Loudness point (main, drag along the curve): the pill reads the curve there; the 50% line marks the absolute threshold. Play 10 beeps: the listener raises a hand for each beep heard; the tally fills | |
| Explore, Weber (`#weber`) | Two lamps, the starting brightness and the extra light, the JND tick (8% of the start), the verdict pill | Extra light (main, drag): "Looks the same" until the extra reaches the JND, then "Brighter". Starting brightness: both lamps brighter, the JND tick moves out | |
| Explore, Adapt (`#adapt`) | A swimmer in cold water, minutes in the water, "Nerve firing n%", pulses on the nerve, how it feels | Minutes (main): the firing and the feeling fall. Watch 10 minutes: the minutes play, then the takeaway. Move your hand: a change wakes the receptors up again | |
| Explore, Eye (`#eye`) | An eye and a patch of retina with rods and cones; light from starlight to sunlight; the rods and cones pills | Light (main): which cells are active; color appears only when cones work | |
| Explore, Color (`#color`) | Wavelength slider over a spectrum; the three cone curves with S, M, L percents; the two opposite pairs; "You see" | Wavelength (main): the cone percents and the pairs follow. Stare test: stare at the dot 20 s, then the flag turns white and the afterimage shows the opposite colors; Stare again | |
| Explore, Ear (`#ear`) | The uncoiled cochlea and basilar membrane with the peak pill, nerve fibers and their caption | Pitch (main): the peak moves (base for high, tip for low); fibers fire in step below 1,000 Hz, in volleys to 4,000 Hz, not in step above | |
| Test yourself | The drill, 9 kinds: signal detection, absolute threshold, Weber's law, afterimages, adaptation and theories, rods cones and color theories (new), place and frequency theory (new), depth cues, Gestalt | as before | "Explore" (top bar) |
| "?" | Show me how; the models (normal curves, psychometric curve, Weber fraction, cone curves, Greenwood map); sources | | close or Esc |

On a phone the seven tabs wrap to two rows (4 and 3) without their numbers. Leaving a tab stops its timer.

## On screen in Explore (counted, Detect at 1440)
Outside the picture: 7 tabs, purpose line (11 words), Show me how, cause line, Watch 20 moments: about 25 words.
On the picture: the lake, 2 curves with 2 names, the whistle line with its handle, 2 rate pills, 4 bins with counts.

## Explore against Test yourself
Explore: free play, nothing graded. Test yourself: the drill with the "Kind of problem" dropdown, record ids
`sensation:<context>:<step>`, `?seed=` and `#quiz`. Depth cues and Gestalt (the old Perceive tab) are practiced only in
Test yourself, with their figures.

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| Detect tab: criterion and signal strength sliders | Detect: the whistle line on the curves and the fog slider; four bins; Watch 20 moments |
| Absolute threshold and Weber inside Detect | Their own tabs, Threshold and Weber, each drawn |
| Color tab: afterimage scene picker (four squares and the flag), stare time 10/20/30 s | Color: the stare test with the flag (20 s); the squares and other shapes are drill scenes (afterimage kind, 45 answer sets) |
| Adaptation and theories (text cases) | Adapt, Eye, Color and Ear tabs; the cases are drill scenes |
| Perceive tab (depth cues, Gestalt figures) | Test yourself only (depth 35 scenes, Gestalt 20), and "?" |

## Pool sizes (`scripts/test/appsych-tool-depth2.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Signal detection | 3,538 | 2,400 | 484 | 360 |
| Absolute threshold | 2,330 | 1,300 | 13 | 10 |
| Weber's law | 1,095 | 800 | 168 | 120 |
| Afterimages | 2,182 | 1,600 | 45 | 30 |
| Adaptation and theories | 47 | 40 | 6 | 6 |
| Rods, cones and color theories | 60 | 60 | 4 | 4 |
| Place and frequency theory | 175 | 40 | 2 | 2 |
| Depth cues | 49 | 49 | 7 | 7 |
| Gestalt | 40 | 40 | 4 | 4 |
Category kinds are counted as scenes per answer: depth 7 a cue, Gestalt 10 a law, vision 15 a key, hearing 20 a key
(95 and 80 reached), adaptation and habituation 12 each, afterimage 9 shapes a color (floors in the test, review
2026-12-23). Wrong options are always the near concepts (rods for cones, opponent for
trichromatic, place for frequency), never a second right answer. The key is the longest option 9% of the time overall, and at most 40% in every step (tests).

## Accuracy
- Signal detection: equal variance normal model, d' from fog to clear; the pills are the exact areas; the bins are
  draws sorted by the drawn line (the sweep checks every number against the drawn state).
- Weber: brightness fraction 8%; the verdict says "Brighter" only at or past the JND.
- Cone curves: Gaussians at 420, 534 and 564 nm (illustrative, not measured fundamentals); unique hues 475, 510 and
  575 nm for the opponent sketch; the pairs scale with the total cone response, so faint ends move them little.
- Ear: Greenwood's map for the place; firing "in step" to 1,000 Hz, volleys to 4,000 Hz, none above. Hearing scenes use
  only clearly low (under 100 Hz) or clearly high (6,000 Hz and up, or age and noise loss) cases, never the middle.
- Afterimage of black is a light patch; of a color, its opponent.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Seven tabs (Detect, Threshold, Weber, Adapt, Eye, Color, Ear); the old Perceive tab moved to Test yourself.
2. One stare test (the flag, 20 s) in Explore; the other afterimage scenes are drill scenes.
3. Two new drill kinds, `vision` and `hearing`, each with a "where" step; old kinds and record ids kept.

## Checks (2026-12-23)
Sweep `scripts/tools-v2/appsych-sensation-sweep.mjs` at 1440 and 390, light and dark: 192 states, 2,876 checks, 0
failures. Appsych tool tests 82 of 82; content check 0 failing; check-site, check-weight, check-legibility and
check-tool-use (local copy of its list with the three pages) pass.

## Not happy with
- (Fixed 2026-12-23) Hearing had only 16 distinct problems; now 175.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/psych2-review-2026-12-23.md` (BLOCK, M1, M4 and should fixes here).
- **M1.** The adaptation kind no longer draws vision scenes (they live in the vision kind), so Cones and the
  trichromatic theory are never offered together under "Which concept". In the vision kind a step offers cells only
  (rods, cones and two receptor cells of other senses: hair cells, pain, taste or smell receptors) or theories only
  (the other color theory and two theories of other senses), under "Which receptor cells" or "Which theory", so it is
  no longer a choice between two. Validator and test check both.
- **M4.** Hearing: scenes built from a sound source and a pitch, low sources at 33 to 98 Hz only and high ones at 6,000
  to 16,000 Hz only (three wordings each), beside the 16 written scenes: 175 distinct problems. Vision 15 scenes a key
  (28 new), depth 7 a cue (14 new), Gestalt 10 a law (20 new), adaptation and habituation 12 each (11 new). Each new
  scene was written to show one answer only.
- Threshold drill: the 50% point moves (3rd, 4th or 5th column, or halfway between two columns that sit equally far
  either side of 50%), and the curve's steepness varies; the figure's threshold line uses the keyed value.
- Signal detection: the radiology lead is neutral ("trained observers"), so the airport screener fits it; counts of 1
  are singular. The criterion and afterimage-theory distractors were lengthened (the key was always the longest).
- Ear tab: the membrane is drawn apex (low) on the left and base (high) on the right, so the peak moves with the pitch
  slider; on a phone the Peak label sits beside the peak, clear of the pitch tag, and the membrane is a little lower.
- Threshold tab on a phone: the cue reads "Drag the point", short enough to stay clear of the 50% label.
- Every step passes the per-step 40% test (the vision "where" step was 50%).
