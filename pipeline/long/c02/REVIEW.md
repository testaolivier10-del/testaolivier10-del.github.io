# REVIEW: yt-apchem-02-sig-figs

State: see the bottom of this file ("Status").

## Script audits (independent agents, before voicing)
- Why audit (A1, 25 items): fixed every gap. Examples: why density identifies gold, both density ranges shown at the
  payoff, why 1.42 has three significant figures, and why the "fewest" rule is fair. Exact numbers were moved to the calc
  chapter. Details are in the log at the top of c02_script.py.
- Fact check (A2): 41 of 42 items confirmed. Sources: College Board scoring guidelines 2023 to 2026, 2025 and 2026 free
  response directions, the 2025 Chief Reader Report, OpenStax Chemistry 2e 1.5, LBMA. The claim that an answer may be off
  by one significant figure is not a current College Board rule (it appears only in a 1994 document), so it was removed.
- Human read (A3, 30 marks): the lines were rewritten for the ear. Long digit runs are announced and numbers that look
  alike are kept apart.

## Voice
- eleven_v4, one take per chapter. The calc beats c4, c5 and p3q have their own take, and the c1 line was voiced again.
- About 16,200 of this video's 18,000 credit cap were used. The account has 109,292 credits left (checked 2026-12-08).
- Gate 1 (spaCy, spoken sentences): 182 sentences, 0 flags.
- Pause check: passed.
  - Length 17.74 min, 2,556 words, 166 words a minute while talking.
  - Silence after a sentence: median 0.94 s (154 measured), 10 under 0.5 s (each one listed, where the voice ran two
    sentences together). Median at commas 0.52 s.
- Flatness check and transcript check: see "Checks on the rendered video".

## Fresh eyes reviews (independent agents; nobody was told a flaw was by design)
| round | story and people | boards and practice |
|---|---|---|
| 1 (stills) | R1: 6.5 | R2: 7.5 |
| 2 (stills) | R3: 6 | R4: 6.5 |
| 3 (stills) | R5: 6 | R6: 6.5 |
| 4 (rendered video, final round) | R7: 6.5 | R8: 7 (thumbnail 7) |

### Round 1 blockers and fixes (fixers X1 to X5, then the lead)
- An arm came down from the sky and the hand never let go in the hand inserts. All hand inserts were removed and replaced
  by shots without hands.
- Nia's forearm was too short. Fixed: drawn ratio 0.86, was 0.57.
- The chain swung like a stiff rod. Now a flexible chain whose tail lags. The swing speed comes from each shot's own sway,
  so it is right on every frame.
- Boards crossfaded into each other (ghosting). Now hard switches.
- Margins, overlaps, text that was too small, and thin openings: fixed board by board.
- Lead fixes:
  - eye lines;
  - the brown eye icon;
  - thermometer numbers;
  - the ghost "1" segment;
  - shot lengths (the glances are now 1.2 s and 1.5 s, and the phone shot was cut from the end);
  - the c1 layout;
  - p3q thread.

### Round 2 blockers and fixes
- **Webbed thumb on the bench hand.** The hand's rim was a path operation that failed for one light direction and filled a
  see through web. It is now drawn with clips; checked at 3x.
- **The chain lowered itself into the cylinder.** Changed instead of built: the three moments are result shots. A whole
  cylinder on the bench, the chain coiled on its bottom under the water, and air bubbles rising for the first moments.
  The close views cut from the old level to the new one on "rose".
- **The same wide shot of Nia holding the chain was used three times.** The s1 and s2 repeats were cut. In s2 her close
  shot now runs on.
- **Close views:**
  - Scale numbers stand outside the glass (never crossed by the water line, never moving).
  - Estimates are a magnified ruler outside the glass, not printed looking marks.
  - The empty placeholder outlines were removed.
- **why board:** the sum is now 13.0 ÷ 3.00 = 4.333333333, so the "3 measured" bracket shows no truncation.

### Round 3 blockers and fixes
- **The metal bars slid across the bench.** Now a hard cut from the gold to the grey bar.
- **The notebook wrote itself and the calculator typed itself in s2 and s3.** Story props no longer change by themselves:
  the page is already written when we cut to it, and the calculator already shows its input and answer. Highlights on
  the display stay as graphics.
- **The hook calculator stood upright on the bench.** It now lies flat, seen from above.
- **Climax face:** let down but sure, with a small exhale.
- **a1 parallax was drawn backwards.** Fixed: the line of sight crosses the scale on the near glass, so the eye above
  reads high and the eye below reads low.
- **c2:** the planned "12.4 gives 167.8" and "12.6 gives 170.5" lines are restored, with no overlap.
- **c5:** shows 23.8 °C − 21.3 °C = 2.5 °C again.
- **Nits fixed:**
  - buret labels fit inside the window;
  - stage changes are hard switches (no half dim board before a cue);
  - close view numbers are at least 44 px and the estimate ruler is about three times larger;
  - full titles from the first frame;
  - the c4 box no longer clips the 7, and the kept guard digit is dim cream;
  - "always count";
  - the clock's hour hand follows its minutes.

### Round 4 fixes (final round; the whole video rendered again)
- **Handwriting:** decimal points looked like commas. The handwriting font (Kalam) now has a round period
  (Kalam-700-dot.ttf).
- **c4:** the kept 7 of 8.736 read as a 1 because of the faint unlit segments around it. Faint segments now show only on
  blank places of the display.
- **Thermometers (why, c5):** each number had a tick touching it, so it read as a minus number. The ticks are gone and
  a 0 was added.
- **p1a and p1q:** 7.4 is now labelled on the close view.
- **Chain size:** the chain now looks about the same size, a pile of a few mL, in both cylinders (it displaces 1.3 to
  1.42 mL). Before, the pile looked like about 7 mL in the 100 mL cylinder and about 0.6 mL in the 10 mL one.
- **Hook balance:** the reading is already settled at 25.12 g when we cut to the balance (no jump from a wrong value).
- **Openings:**
  - c3 shows the column grid and the two masses (dim) from its first second.
  - b1 shows the numbers it will discuss in its panels, instead of bare "?" cards.
- **p3q:** the end view shows both the 25 and the 26 mark.
- **Small fixes:** "holds 10 mL" is inside the margin, and the p2a trap line stays bright.
- **Thumbnail pick:** bigger, brighter chain, Nia with her doubt face, a larger struck number. Ship check: background hue
  226 degrees against the accent at 223, one yellow line.

### Changed instead of built (honest)
- No hand does any story action (weighing, lowering, dividing, packing). Each action is shown as its result after a cut,
  because the hand inserts did not reach the bar.
- Nia's lift of the chain is never shown; we cut to the hold pose.

### Known flaws left
- The bent elbow in the hold pose is a round sleeve bulge.
- The chain leaves the fist as one strand over the fingers.
- The hook's first seconds show a still pose.
- Two number typefaces between chapters (Inter in read and count, Kalam in calc).
- Small board nits: rc row 2 marks, the b4 superscript, b1 samples, b2 bracket, c1 chain size.

## Checks on the rendered video (final render, 2026-12-08 05:40)
- **ffprobe:** 1920x1080, H.264, 30 fps, 1064.53 s (17:44.5). AAC audio 1064.52 s. 92.0 MB.
- **Loudness (ebur128):** -14.4 LUFS integrated, true peak -1.4 dBTP, LRA 3.1 LU.
- **Black frames (blackdetect, 0.5 s):** none.
- **Transcript check (ElevenLabs Scribe, same audio as the final render):** 99.7 percent match (2,554 of 2,556 words), 0 failures. Two terms were heard
  differently: "buret" as "burette" (the same word) and "Nia's" as "Mia's" at 12:48.
- **Motion check (motion_qc):**
  - 84 single frame jumps, almost all of them planned hard cuts;
  - 148 stretches where the picture does not change for 1.5 s or more while the narrator talks, mostly boards holding
    between cues and story props held still on purpose;
  - 0 stutters.
- **People gates:**
  - Gate 2: 67 samples, 0 not one body, 0 with background at a joint.
  - Gate 3: 57 poses, 0 failed (elbow flexion 8.8 to 140 degrees, limit 145).
- **Flatness check (long rule, per chapter take):** NOT passed. Stretches of 15 s or more flagged as flat (the windows
  overlap):
  - intro 5, read 24, count 9, calc 11, recap 4, outro 2;
  - pitch range within a sentence: 7.8 to 9.2 semitones;
  - over acted: 0.

  Fixing this means voicing again, and only about 1,800 credits of this video's cap are left.
- **Thumbnails (ship check):** background hue 226 degrees against the cobalt accent at 223. The sheet is
  thumbs/out/ship_sheet.png, with the course references above.
  - Background: AP Chem cobalt, radial #1d3a8a to #0a1230 with the faint grid.
  - Exactly one yellow line: "read it, count it, round it".
  - The pick is thumb.png (the calculator digits struck down to 19 g/mL, with Nia doubtful). thumb-b shows the 51.3 mL close
    view; thumb-c shows 0.04050 and its 4 significant figures.

## Status
HELD DRAFT, under the review bar. The final fresh eyes round scored story 6.5 and boards 7; the pass mark is 8.
- The people shots score 6.5 to 7.5.
- No hand does any story action: each action is shown as its result after a cut.
- In her shots Nia stays nearly still, and the same centred head and shoulders framing repeats.
- The voice flatness check fails (see the checks above).
- What holds up: all the science and arithmetic on screen was checked correct by every reviewer, and the video passes
  loudness, black frames, transcript, pause, Gate 1 and the people gates 2 and 3.
