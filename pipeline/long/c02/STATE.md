# STATE: yt-apchem-02-sig-figs (c02), takeover 2026-12-07 evening

## Done
- Script audited (A1 why, A2 facts, A3 human), saved to Project claude/levlprep-pipeline/long/c02_script.py.
- Voiced eleven_v4 (incl. c1 re-voice), about 16,200 of 18,000 cap used. out/voice.wav, out/timeline.json, 17:44.5.
- Gate 1: 0 flags. Pause and transcript checks passed.
- Foundation: glass.py (F1), cast.py (F2). Scenes: boards_a/b/p.py, story_a/b.py (S1 to S5).
- Round 1 fresh eyes on stills: story 6.5 (replies/R1_story.md), boards 7.5 (replies/R2_boards.md).
- Round 1 fixers X1 to X5 done (replies/X*.md).
- NO full render yet.

## Lead fixes after round 1 (takeover, done; backups of the files before in /tmp/c02/lead/*.before.py)
1. Eye lines: hook, s1, s2 medium hold shots now look at the chain (look x -0.08/-0.06, y 0.62) (story_a, story_b).
2. Chain lag on every frame: Pose.swayf (the shot's sway function) gives Pose.sway_v analytically in nia_shot (story_a
   set_sway_v, story_b inline), so single stills and render chunk starts show the bowing chain. Checked with an out of
   order strip (/tmp/c02/lead/swing_strip.png).
3. Bent elbow bulge: tried enlarging the cast.py sleeve overlay twice; both looked worse (the forearm showed through).
   Reverted; still a named flaw.
4. glass.py: closeup numbers whose mark the water sits on are drawn just UNDER the surface line (never crossed);
   _eye iris brown; thermometer(numbers=True) prints 10, 20, 30 (used in why); small balance displays have no ghost
   segments; calculator ghost is an even faint 8 on every place (why showed stray segments of the hidden answer).
   Whole cylinder scale numbers (12 to 16 px) left as decoration.
5. Calculator key press: not added (a key going down with no finger is worse); named flaw.
6. Short glances: hook glance 1.2 s (balance shot 2.1 s, settles at 1.45 s); s1 medium starts 0.65 s before c3 (1.5 s).
7. End: phone shot cut; box 3.0 s then her relieved face 3.4 s.
8. c1: the display starts centred and 12 percent larger, slides right as the chain comes in.
9. Openings: c3 (sum row cells and answer outline wait dim), p2a (answer 2 slot taller, to the 1500 row), p3a (outlines
   for the division row, calculator, answer), a3 (close view outline).
10. p3q: thread drawn in the end close view (right of the numbers); view numbers: on-mark number under the surface,
    just-above number lifted clear.
11. Promise display digits 39 px: not changed (10 digits must fit a 395 px panel; the 150 px "7.14" carries it).
12. Project script refreshed (first line "audited, voiced 2026-12-07").

## Round 2 reviews (R3 story 6, R4 boards 6.5): fixes done (backups /tmp/c02/lead/*.r2.py)
- Webbed thumb: the bhands.hand rim was a path op (diffp) that failed for one light direction and filled a see through
  web; it is now done with clips. Checked at 3x.
- Self lowering chain: restaged as RESULTS (story_a.sunk_shot: whole cylinder, chain coiled on the bottom under water,
  air bubbles rising for the first moments, no hand). Hook tTube..c3; s1: 50.0 close view -> sunk shot -> 51.3 close
  view on "rose"; s3: 5.00 close view -> 10 mL sunk shot -> 6.42 close view. The chain feed code is no longer called.
- Reused wide shot: s1 medium cut; s2 medium hold cut (her close shot runs from tM, frown on "trust"). Only the hook
  keeps the wide shot (first use, balance at 0.00 before weighing).
- glass.closeup: scale numbers OUTSIDE the glass, right of the tube, joined by a tick (never crossed, never move);
  one format per scale (4.0, 3.5); estimates (subdiv) are a magnified dotted ruler outside the glass, left of the tube,
  the k-th part as an amber pointer; brackets moved left. All callers switched (a1, a4 with the eye on the left, p1a,
  p3q, p3a label_vals [25, 26], story_b tube()). p3q end view range 25.15 to 26.65.
- why: 13.0 / 3.00 = 4.333333333 (bracket shows no truncation); "3 measured" cream.
- Placeholder outlines removed everywhere (slot() retired, c3, c4, rc, a3, p3a).
- c4 extra digits: light blue frame and label (amber stays the estimated digit); "2 significant figures earned" cream.
- Unspoken numbers: c2 masses replaced by "the mass shifts by more than 1 g"; c5 readings replaced by "two
  temperatures / subtracted first".
- a3 "estimate: hundredths" chip on "estimate" (1.7 s lit); "holds 10 mL" over the 10 mL cylinder.
- Clock hour hand follows its minutes.
- Not done (minor): two number typefaces (Inter in read/count boards, Kalam in calc); rc row 2 marks; b4 superscript;
  b1 samples; b2 bracket; c1 chain size; c3 card size; end shots have no hand; c5 keeps the 51.3 - 50.0 callback.
- Review 3 DONE: review3/ (135 story frames, 69 board frames, sheets, 6 strips); gate 2 0 of 67, gate 3 0 of 57. Briefs R5_story.md, R6_boards.md.

## Next
review2.sh DONE (story 135 frames, boards 69, 28 sheets, 6 strips; gate 2 0/67, gate 3 0/57), then NEED HELPERS for R3_story / R4_boards (round 2).
Then: full chunked render, motion QC, gates 4 to 6, thumbnails, captions, youtube.md, README/REVIEW, final/.

## Round 3 (R5 story 6, R6 boards 6.5): fixes done (backups /tmp/c02/lead/r3/)
Story props never change by themselves (notebook already written, calculator already keyed, metals hard cut, hook
calculator flat from above), climax face, a1 parallax fixed, c2 values and c5 temperatures restored, hard stage switches,
numbers >= 44 px and fitted, larger estimate ruler, titles full from the start, c4 box and guard digit, clock.
## Render and package (2026-12-08)
- Full chunked render started 02:11 (render_chunks.sh N=31936, out/parts3). sound.py fixed (fftconvolve) -> out/mix.wav
  (-15.7 LUFS; with the finish.sh limiter -14.4 LUFS, -1.5 dBTP). finish.sh at 540k video + 160k audio.
- final/: thumb.png (thumb-1), thumb-b.png, thumb-c.png (cobalt bg, hue 226 vs accent 223), captions.srt (410 cues),
  chapters.txt, youtube.md, README.md, REVIEW.md (checks section to fill). Still to do: concat/encode, checks, code/,
  Project README/REVIEW, round 4 briefs from rendered frames.
- DONE 03:40: final/yt-apchem-02-sig-figs.mp4 (92.0 MB, 1064.53 s, -14.4 LUFS, -1.4 dBTP, no black), review_720p.mp4,
  code/ refreshed, README.md and REVIEW.md (also in the Project: claude/levlprep-pipeline/long/c02/). Checks: transcript
  99.7% 0 failures; motion_qc 80 jumps/144 frozen/0 stutter; flatness NOT passed (55 flagged stretches, overlapping).
- Round 4: review4/ (rv4.py from final.mp4; story 135, boards 69, strips 8, every20 54; checks.txt). Briefs
  briefs/R7_story.md, R8_boards.md -> replies/R7_story.md, R8_boards.md. Coverage map entry NOT marked yet (held draft).
## Round 4 (final round; R7 story 6.5, R8 boards 7): fixes done, full re-render into out/parts4 started 04:28
round period font (kit.py -> Kalam-700-dot.ttf), ghost segments only on blank places, thermometer numbers (no dash, 0),
7.4 labels on p1q/p1a, chain pile sized for both cylinders (glass.cylinder Lc 90/1150, link 6, pile_tall), balance
already settled, b1 and c3 openings filled, p3q view 24.75 to 26.45, holds 10 mL x 1700, p2a fade, thumbnail pick
rebuilt (hue 226.4). STATUS: HELD DRAFT under the bar (REVIEW.md Status).
- FINAL 05:45: re-render done (parts4), final/yt-apchem-02-sig-figs.mp4 92.0 MB -14.4 LUFS -1.4 dBTP no black,
  motion 84 jumps/148 frozen/0 stutter. final/ complete; Project README/REVIEW updated. HELD DRAFT under the bar.
