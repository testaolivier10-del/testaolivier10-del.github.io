# yt-apbio-03-carbohydrates build (2026-12-07 Monday long video build, finished 2026-12-08; HELD DRAFT, see REVIEW.md)
Short id b03, AP Biology, topic page bio/notes/carbohydrates.html, playlist "AP Biology | LevlPrep".
Started from the a03 build (pilot format, pacing rules of 2026-11-24). Needs pipeline/people/v5 and v4 plus w1109 lpk.py
and art.py at /home/claude/guy and studio/codechar/kit at /home/claude/short. Work dir /home/claude/lv_b03 (no lv symlink).
Two leads built it: the first to the round 1 fixes, the second (after a usage limit stop) from there; STATE.md has the log.

- b03_script.py (audited and voiced; one end beat line re voiced after review round 2), PLAN.md (what each beat shows),
  BRIEF.md and briefs/ (the shared brief, the builder, fixer and reviewer briefs), audit/ (narration, claims, practice).
- vo/ (eleven_v4 takes, one per chapter, with word timings), tl.py (timeline), voice.py and voice_split.py.
- sugar.py: THE sugar (Haworth ring, tokens, alpha chains that coil and branch, beta chains, bundles, enzymes); every board
  and story inset draws sugars with it. objects_a.py and objects_b.py: the small pictures (foods, cells, organs).
- boards_a.py (promise, why, m1 to m4, g1 to g3), boards_b.py (t1 to t3, c1 to c4, rc; the open spiral and the rolling
  curl live here), boards_p.py (the four practice moments in the "your turn" format).
- cast.py (Sam from the front, bust only; no hands anywhere in the final cut), places.py (forest, trunk, moss from above,
  clearing, dusk), deer.py (the doe from ref/deer.png), story_a.py (hook, s1, s2: wrapper, daypack, blood vessel and brain
  capillary, gut wall), story_b.py (s3, s4, end: liver and fat cards, bark window, fiber card, doe and microbes card, the
  team's flashlights, blanket, sandwich and pack, end card).
- render.py, scenes.py, render_chunks.sh (two workers, 1500 frame chunks), sound.py (no music; forest ambience twice),
  pack.py (captions, chapters, youtube.md), finish.sh (two pass H.264 sized under 100 MB, AAC 192k), thumbs.py (A is the pick).
- Checks: gate1.py, gate2.py, gate3.py, pausecheck.py, flatlong.py, transcript_check.py, motion_qc.py, beatsheet.py, stills.py.
- ref/*.png: the Figma AI references (sam_sheet, sam_body, deer, forest_day, forest_dusk, objects).
- REVIEW.md: the reviews and every check.
