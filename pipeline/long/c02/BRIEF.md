# Shared brief for everyone building yt-apchem-02-sig-figs (LevlPrep long video, 1920x1080, 30 fps)

Work dir: /home/claude/lv_c02 (never use /home/claude/lv: another video is being built on this machine).
Several agents work here at once on a 2 core machine: write ONLY the files named in your task, never edit another
agent's file, keep scratch files under /tmp/c02/<your file stem>/, and do not run long renders (stills only).
The voice is DONE (out/vo, 17:43) and the timeline is fixed. Do not touch c02_script.py, tl.py, render.py, base.py,
kit.py, fin.py, scenes.py, glass.py, cast.py, places.py or out/. Do not voice anything.

Read first (only these):
- PLAN.md: what each beat shows, cue by cue. c02_script.py: the narration ({n} are the cues).
- base.py (cue, cues, ww/wt word times, ua, tx, hw handwriting, panel, lightbar, board, title, check, cross),
  kit.py (palette, text, hand, pill, chip, arrow, label, calm_bg), fin.py (finish(), camera(), glow(), lgrad(), rr(), poly()),
  mk.py (handwritten math with coloured units).
- old_a03/ holds the previous video's files in the same format as worked examples (BRIEF.md, PLAN.md, boards_a.py,
  boards_b.py, boards_p.py, story.py, places.py, cast.py, scan.py, thumbs.py, ref/). Copy their patterns, not their
  content. Import paths: sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy'].
- glass.py (props; READY), cast.py (Nia, her hands, the hand inserts) and places.py (the lab): read their docstrings, and
  replies/F1_glass.md and replies/F2_cast.md for their limits. Binding limits: readings the viewer must read use
  glass.closeup (whole cylinders are too small); the phone is drawn at s 2.2 or more; EVERY hand is cast.draw_hand (never
  bhands.hand directly); insert hands come from the TOP of the frame; Nia's chain lift is never shown (cut to the hold
  pose); the close shot has no hands; the box lid is shown open or closed, not half way.
- How a scene file works: it defines draw functions f(c, t) (c = skia canvas, t = global seconds) and a dict
  SCENES = {beat_key: f}. A beat's scene is drawn from its start through the gap after it. Times: t0, c1, c2 = cues(k, 2);
  word times ww(k, 'word'). Stills: python3 beatsheet.py <key> ... writes /tmp/bs/<key>_<i>.png and <key>_sheet.png
  (if another builder's module is broken, import yours alone in a small test script instead).
- The narration wins over PLAN.md where they differ: at each cue the picture shows what is being said then.
- ref/*.png are this video's reference pictures (nia_sheet.png heads and expressions, nia_cast.png full body,
  lab.png the place and its light, props.png the glassware, balance, calculator, chain, box). LOOK at them (Read tool).

Rules that decide whether this video ships (the owner's standing rules):
- Everything is drawn in code (skia) in the house flat style: flat colour shapes, no outlines, at most two tones per
  shape plus a soft rim or highlight, real proportions, a soft shadow. NO placeholder shapes (plain circles, stick
  figures, clip art look, emoji). Everything must read at phone size. The bar is the newest approved Shorts.
- Teaching boards: base.board(c, t) first (the one navy grid background). The board NEVER zooms or pans. Motion comes
  from what is written, drawn, struck, lit or moved ON THE WORD it is spoken (cue and word times).
- Everything on screen is spoken in that beat. Few words on screen. No label the narration does not say.
- Text: Inter via kit.text; handwriting (Kalam) via base.hw. Helper labels at least 40 px, main lines 56 px or more;
  nothing clipped or overlapping, at least 90 px from every frame edge, bottom 60 px clear.
- One system: title top centre in cream 54 px xb via base.title; course accent AP Chem cobalt (90, 130, 230); amber
  (255, 190, 80) for the thing being explained now. DIGIT COLOURS everywhere: certain digits cream, the ESTIMATED
  digit amber, digits never measured grey and struck through, zeros that do not count dim blue grey.
- THE GLASSWARE AND PROPS: every graduated cylinder, meniscus, buret, balance, calculator, chain, box, phone and
  notebook is drawn by glass.py (it sets READY = True at the bottom when usable; read its docstring). Do not draw
  another one.
- Accuracy (checked): water's meniscus is concave and is read at its BOTTOM at eye level. 100 mL cylinder: a mark
  every 1 mL, longer every 5, a number every 10, numbers increase upward, read to 0.1 mL. 10 mL cylinder: a mark
  every 0.1 mL, longer every 0.5, a number every 1, read to 0.01 mL. Buret: 0 at the top, numbers increase DOWNWARD,
  a mark every 0.1 mL, read to 0.01 mL. Balance reads to 0.01 g. Calculator shows at most 10 digits.
  Numbers: 25.12 g; 50.0 and 51.3 mL; 1.3 mL; 19.32307692; 19 g/mL; 5.00 and 6.42 mL; 1.42 mL; 17.69014085; 17.7 g/mL.
- People (ship gates, blockers): people look like people: one connected body, normal proportions, every pose
  physically possible, every hand the one hand model (bhands.hand) with a real grip on what it holds, motion with
  weight and cause, nobody turns by a flip or mirror, nothing moves unless a hand or a force moves it. If a pose
  cannot reach that bar, change the shot so it is not needed and say so.
- No em dashes or hyphens as punctuation in any on screen text. No music.
- Never leave a frame empty: from the first second of a beat something of that beat is on screen, and each cue adds
  or changes something. Performance: a frame should draw in well under 0.15 s (cache static pictures).
- LOOK at your stills with the Read tool, full size, and fix what you see before you finish.

When you finish, reply with: the files you wrote, what they cover, anything in PLAN.md you changed and why, and any
flaw you could not fix. Be honest: a named flaw is far better than a hidden one.
