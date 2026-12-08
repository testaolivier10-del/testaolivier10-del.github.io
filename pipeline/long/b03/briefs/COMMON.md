# Shared rules for everyone building pieces of yt-apbio-03-carbohydrates (LevlPrep long video, 1920x1080, 30 fps)
Work dir: /home/claude/lv_b03 (never /home/claude/lv; another video is being built on this machine at the same time).
Scratch files only under /tmp/b03/<your file stem>/. Write ONLY the files named in your task. No long renders, stills only.
2 cores shared: keep test loops small. Do not voice anything. Do not touch b03_script.py, tl.py, render.py, base.py, kit.py, fin.py.
Read first: PLAN.md (what each beat shows; fixed colours; THE SUGAR), b03_script.py (narration; may still change a little).
Engine: kit.py (palette, text, hand writing font, pill, chip, arrow, label, calm_bg), fin.py (finish(), camera(), glow(),
lgrad(), rr(), poly()), base.py (cue times, word times, hw handwriting, panel, lightbar, board, title, check, cross).
old_a03/ holds last week's video in the same format as worked examples (boards_a.py, boards_b.py, boards_p.py, story.py,
places.py, cast.py, figure.py, scan.py, thumbs.py, BRIEF.md, REVIEW.md). Copy patterns, never content.
Kits on sys.path: /home/claude/guy (lpk.py, art.py, people v5), /home/claude/short (codechar kit). bhands.py is the ONE hand model.
The bar: the newest approved Shorts (sources in /tmp/m/pipeline/w1109, w1110, w1130; read only). House flat style: flat
colour shapes, no outlines, at most two tones per shape plus a soft rim or highlight, real proportions, soft shadows, depth
by hazy layers, scene life (slow small ambient motion). NO placeholder shapes (plain circles, stick figures, clip art, emoji).
Owner's blockers (ship gates): people look like people (one connected body, normal proportions, no gaps at joints), every
pose physically possible, hands are the one hand model with real finger joints, all motion has weight and cause, nobody
turns by a flip or mirror, nothing a real body could not do. If a pose or move cannot reach that bar, do NOT fake it:
say so in your reply so the shot can be changed.
No em dashes or hyphens as punctuation in any on screen text. Look at your own stills with the Read tool at full size and
fix what you see. Performance: a frame should draw in well under 0.15 s (cache static pictures as skia.Picture or images).
Reply with: files written, their API in a few lines, what you checked (with numbers), and every flaw you could not fix.
A named flaw is far better than a hidden one.
