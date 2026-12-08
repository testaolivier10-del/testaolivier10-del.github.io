# b03 build state (takeover lead 2; updated 2026-12-07 23:50)

## Done
- Script audited, voiced eleven_v4 (17:59 first, now 18:00 after one line re voiced); Project copy updated
  (claude/levlprep-pipeline/long/b03_script.py, header "audited, voiced").
- Round 1 fresh eyes HOLD (replies/R1_story.md, R2_boards.md); fix round 1 (replies/*_fix1.md).
- Lead 2 fixes before round 2 (strips in /tmp/b03/lead2/): wrapper redrawn, curls roll up from the far end, rc answers
  on their words, t3 "one end" label replaced by a ring mark, p1a and p2a pictures larger, deer neck sag.
- Round 2 fresh eyes HOLD (replies/R3_story.md story 5.5; R4_boards.md boards about 7.5, thumb A 8 ships).

## Round 2 fixes (lead 2, 23:00 to 23:33)
Story
1. Medium shots gone (his body ended at a ground slab): hook 0 to 4 is a close at z 1.42 (px -60), hook 25.9 to 30
   a close at z 1.5 with the card; s3 656 and 676 closes with Sam right (cx 1290) and left (cx 720).
2. Deer: head stays down browsing through all of s4 (the raised pose scored 4); lift = 0, chew on.
3. Rescue: line re voiced (outro chapter, 663 credits): "They have brought food, and the first thing out of the pack
   is a sandwich." Shot: sandwich (opaque wax paper) on the blanket by their flashlight, the team's red pack open
   beside it in dusk light. No hands. Timeline: only the end beat changed (DUR 1080.02); sound, captions, youtube
   rebuilt (sound.py, pack.py); Gate 1 0 flags; pause check passed; transcript 99.7 percent, 0 failures.
4. Science: brain capillary wall is sealed (tight junction marks at cell borders) and glucose crosses through the
   middle of a wall cell on GLUT1 carriers in both membranes (story_a._carriers, V_GATES moved to cell centres).
5. 252.2 lens fades in near full size (no red dot); s4 starts on Sam close ("that is Sam's problem") before the bark
   window; bark flakes replaced by Sam close left with the fiber card right.
Boards
6. BLOCKER c1: the carbon 4 number stands outside its corner in sugar.ring (all numbered rings), as boards_a.nums.
7. g1 370 to 372: dashed line carbon 1 to bridge and bridge glow on "made it". p3a: amylopectin larger, lower right,
   branch points glow on "branched", the trap pill flares on "wrong". rc: "build structure" tag 22 px lower.
Not done (non blockers, named for the next round): c4 enzyme seating, amylose as a side view helix, enzyme shape
redesign, g3 intestine, why numerals, c3 N size, p4a label, g2 CH2OH stick, m2 galactose, rim light and bark texture,
s2 wrapper design match, gut lumen colour, rescuer silhouettes, thumb B and C fixes.

## Render 4: chunks c0 c5 c6 c7 c11 c12 c13 c14 c15 c17 c18 c20 c21 re rendering from 23:33 (N 32401); old ones
in /tmp/b03/old_parts4_r3/. Then finish.sh, bash /tmp/b03/checks3.sh (rv3 extraction), hand back NEED HELPERS with
briefs/R5_story.md and briefs/R6_boards.md (replies R5_story.md, R6_boards.md).

## Render 4 done, encoded 00:31 (2026-12-08): out/final.mp4 95.2 MB, 18:00.04; review_720p.mp4.
Checks (/tmp/b03/rv3/checks.txt): -14.3 LUFS, peak -1.3 dBFS, 0 black, pause check passed, Gate 1 0, gate2 0 of 114,
gate3 pass, transcript 99.7 percent 0 failures. Reviewer inputs: /tmp/b03/rv3/story (119), /tmp/b03/rv3/boards (152).
Voice credits this session: 663 (outro). Next: round 3 reviewers R5_story, R6_boards.

## Round 3 HOLD (story 6.5, deer blocker); boards SHIP. Round 3 fixes done (01:00 to 01:30, 2026-12-08):
deer hind legs with hocks, cloven hooves, twig in mouth, microbes card tied to stomach; rescue close shadow instead of
halo; end frame team lights alive and brand type; s3 fat card; s1 and s4 openers reframed; one wrapper design.
Render 5 (c0 c4 c5 c9 c13 c17 c18 c20 c21), encoded 01:59: final.mp4 95.2 MB, 18:00.03; checks /tmp/b03/rv4/checks.txt
(-14.3 LUFS, -1.3 peak, 0 black, Gate 1 0, gates 2 and 3 pass, transcript 99.7). final/ packaged (mp4, review, thumbs,
captions, youtube.md, chapters, README, REVIEW, code/). Project: README and REVIEW saved, coverage map entry 03 made.
Next: round 4 story review briefs/R7_story.md (reply replies/R7_story.md). Boards not changed since round 3.

## Round 4 (R7_story.md, last round): story 6.5, one science blocker (fat drawn turning into glucose). Fixed after it:
s3 card split (fat -> energy bolt; other molecules -> new glucose), s2 gut lumen olive brown with carriers in the gut
cells, rescue close light pool halved and shadow softened. Chunks c9 c13 c20 re rendered; encode and checks to /tmp/b03/rv5.
STATUS: HELD DRAFT under the review bar (people shots 6 to 7.5; Sam flat and face only, deer stiff, low story motion);
science correct; boards and thumb A passed. Coverage map entry 03 set to "draft built, held, waiting for Olivier".
Final: encode 04:19, checks /tmp/b03/rv5/checks.txt unchanged (-14.3 LUFS, -1.3 dBTP, 0 black, Gate 1 0, transcript 99.7). final/ and Project README, REVIEW updated. DONE (held draft).
