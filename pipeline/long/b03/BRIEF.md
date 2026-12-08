# Shared brief for the scene builders of yt-apbio-03-carbohydrates (1920x1080, 30 fps)
Read briefs/COMMON.md first (rules, blockers, kits). The voice is DONE and the timeline is fixed (17:59).
Then read, in this order and only these:
- PLAN.md: what each beat shows, cue by cue, the fixed colours and THE SUGAR. audit/narration_cues.txt: the narration
  with the {n} cue marks (b03_script.py holds the same text; never edit it).
- base.py (cue, cues, wt word times, ua, tx, hw handwriting, panel, lightbar, board, title, check, cross), kit.py,
  fin.py; mk.py and gr.py (handwritten math and formula helpers; write C6H12O6 with real subscripts).
- The foundations and their notes (API, limits, known flaws): sugar.py with replies/F1_sugar.md (EVERY sugar, chain,
  water molecule and enzyme on screen comes from sugar.py; never draw another ring); cast.py with replies/F2_cast.md
  (Sam and the hand inserts); places.py and deer.py with replies/F3_places.md (the forest and the doe).
- replies/A2_facts.md sections "Drawings and motion" D1 to D4 and the smaller notes: the chemistry your pictures must get right.
- old_a03/ has last week's boards_a.py, boards_b.py, boards_p.py and story.py as worked examples of the format.
- ref/objects.png (foods, animals, organs, plant cell) is the model sheet for every object: build objects in code
  from it (same shapes, colours and finish), never paste the picture.

How a scene file works: it defines draw functions f(c, t) (c = skia canvas, t = global seconds) and SCENES = {beat_key: f}.
A beat's scene is drawn from its start through the gap after it. Times: `t0, c1, c2, c3 = cues(k, 3)`; word times
`wt(k, 'word')`. Stills: `python3 beatsheet.py <key> ...` writes /tmp/b03/bs/<key>_<i>.png (full size) and
/tmp/b03/bs/<key>_sheet.png. LOOK at every still of every beat at full size and fix what you see before you finish.

Teaching boards: call base.board(c, t) first (the one navy grid). The board NEVER zooms or pans. Motion comes from
what is written, drawn, struck, lit or moved ON THE WORD it is spoken. Title top centre via base.title. Everything on
screen is spoken in that beat; few words; no label the narration does not say. Text: Inter via kit.text, handwriting via
base.hw; helper labels at least 40 px, main lines 56 px or more; nothing clipped or overlapping; 90 px margin from
every edge; bottom 60 px clear. Never leave a board empty: from the first second something of the beat is on screen, and
every cue adds or changes something. Beats here are long (25 to 54 s): besides the cue changes, keep small meaningful
motion going between cues (water molecules jiggling, a chain breathing, the lit group pulsing slowly), never a dead
frame for more than 3 s while the voice talks. Detailed rings are legible only at s 0.5 or larger; use tokens below.
Colours are fixed in PLAN.md (alpha amber, beta teal, water blue, bridge coral, enzyme lilac, sugar.GLU / FRU / GAL).
Course accent: AP Bio green (140, 200, 110). Quality must be even across all boards: same title, type sizes, margins,
label style and finish as the other board files (the practice file uses the approved four step "your turn" format).
No em dashes or hyphens as punctuation on screen.
Reply by WRITING your full report to /home/claude/lv_b03/replies/<your file stem>.md: files written, beats covered,
anything in PLAN.md you changed and why, checks with numbers, and every flaw you could not fix.
