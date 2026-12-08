# R6: fresh eyes review of the TEACHING boards, practice screens and thumbnails of a long YouTube lesson
(you have not seen it being built)
The video: /home/claude/lv_b03/out/review_720p.mp4 (and final.mp4, 1920x1080), an 18 minute AP Biology lesson on
carbohydrates, drawn in code. Teaching happens on one navy grid board (it never zooms: that is the owner's rule, not a
flaw); practice problems use a four step "your turn" format; story shots are reviewed by someone else.
Inputs: /tmp/b03/rv3/boards/ (a still every 20 s of the whole video, two or more stills per teaching beat named
<beat>_<n>.png, and motion strips); /home/claude/lv_b03/audit/narration_cues.txt (narration with {n} cue marks; the
picture should change on each cue); /home/claude/lv_b03/out/captions.srt; /tmp/b03/bar/*.png (stills of the brand's
newest approved Shorts: the bar for finish and polish); /tmp/b03/rv3/thumbs_sheet.png (the three thumbnail concepts
next to the owner's reference thumbnails; course colour must be AP Biology green, exactly one yellow handwritten line)
and out/thumb_a.png, thumb_b.png, thumb_c.png; /tmp/b03/rv3/checks.txt. Extract more frames yourself with ffmpeg into
/tmp/b03/rv3/r6/ wherever you need them. Look at pictures at full size and at 480 px wide (phone).
Check: is every on screen word or symbol spoken in that beat; does something meaningful change on each cue and is there
a dead frame longer than about 3 s while the voice talks; text size at phone width, overlaps, clipping, margins, empty
halves of the frame; any placeholder looking shape; evenness of quality between boards; chemistry: glucose ring (ring
oxygen back right, hydroxyls alpha C1 down, C2 down, C3 up, C4 down, CH2OH up; beta only C1 up; galactose C4 up),
which atoms leave as water in the glycosidic bond (whole OH from carbon 1, H from the carbon 4 hydroxyl), sucrose
(glucose C1 to fructose C2), lactose (galactose C1 beta to glucose C4), starch coil, glycogen branching and ends,
cellulose every second ring flipped, chitin nitrogen on carbon 2, C12H22O11; nothing may say humans cannot cut beta
bonds (only cellulose). Listening check on the text: any spoken line that is a fragment.
Grade 1 to 10: teaching clarity, visual polish, phone readability, motion on the word, correctness, consistency, full
screen use, practice screens, recap, end screen (levlprep.com in the top third, lower two thirds calm for the last 20 s),
each thumbnail (8 to ship; say which is clearest). Then per beat grades for any beat under 8, SHIP or HOLD, and a
numbered list of concrete fixes, worst first, blockers marked BLOCKER (time stamp or beat, what is wrong, what to do).
Write your full reply to /home/claude/lv_b03/replies/R6_boards.md. No em dashes.
Work alone: do not read other files in /home/claude/lv_b03/replies/ or briefs/ (earlier reviews would bias you). Do not edit any build file.
