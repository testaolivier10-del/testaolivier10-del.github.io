# yt-ap-03-body-planes build (2026-11-30 Monday long video build)
Started from the n02 build (pilot format, pacing rules of 2026-11-24). Needs pipeline/people/v5 and v4 plus w1109 lpk.py and art.py at
/home/claude/guy and studio/codechar/kit at /home/claude/short. Work dir /home/claude/lv_a03 with /home/claude/lv -> it.
- a03_script.py (voiced; audit log on top), PLAN.md (what each beat shows), BRIEF.md (the shared brief for the builders).
- vo/ (eleven_v4 takes with word timings; basics, three and cut voiced as two takes split after the practice question).
- tl.py, pausecheck.py, flatlong.py, gate1.py, transcript_check.py, render.py (story beats hard cut, no fade from black).
- figure.py (the one body: three quarter anatomical figure traced from ref/figure34.png, planes through it with layering).
- boards_a.py (promise, a2, a3, b1 to b4), boards_b.py (why, a1, b5, b6, c1, c2, c3, rc; sec_trans is the navel section),
  boards_p.py (three practice moments in the approved "your turn" format).
- scan.py (CT imagery as full frame shots: monitor_axial, scanner, stack, belt, slabs, reformat, monitor_sagittal, crossing,
  two_views, mini_stack; one spine model, the crack in L1).
- cast.py (Dana from the front, Leo from straight above, the hand inserts; heads measured off ref/dana_sheet.png and
  ref/leo_sheet.png; every hand is bhands.hand), places.py (reading room, emergency bay from above), story.py (hook, s1, s2,
  s3, end; shot list in its docstring).
- sound.py (no music; one quiet real effect, the bedside monitor in the bay shots), thumbs.py (b is the pick), pack.py,
  finish.sh (650k video so the file stays under 100 MB), render_chunks.sh. ref/*.png are the Figma AI references.
- REVIEW.md: the reviews and checks.
