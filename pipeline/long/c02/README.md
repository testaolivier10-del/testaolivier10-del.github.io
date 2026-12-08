# yt-apchem-02-sig-figs build (Monday long build, 2026-12-07 to 2026-12-08)

AP Chemistry 02, significant figures. Topic page: chem/notes/math-sig-figs.html. Playlist "AP Chemistry | LevlPrep".
Started from a copy of pipeline/long/a03 (pilot format, pacing rules of 2026-11-24). It needs pipeline/people (v5, v4) and
the w1109 lpk.py and art.py at /home/claude/guy, and studio/codechar/kit at /home/claude/short. The work dir was
/home/claude/lv_c02; every path in the code points there. The code is in code/.

## Story and plan
- c02_script.py: the voiced script, with the audit log at the top.
- PLAN.md: what each beat shows, cue by cue.
- BRIEF.md and briefs/: the shared brief and the task briefs for the helper agents (audits A1 to A3, foundation F1 and F2,
  scene builders S1 to S5, fresh eyes R1 to R8, fixers X1 to X5).
- STATE.md: the build log, read first on a takeover.

## Voice and timing
- vo/: eleven_v4 takes with word timings, one take per chapter. The calc beats c4, c5 and p3q were voiced as their own take,
  and the c1 line was voiced again.
- voice.py, voice_split.py, voice_patch.py, tl.py (timeline), timing.py.
- Checks: gate1.py (spoken sentences), pausecheck.py, flatlong.py and flatcheck.py, transcript_check.py.

## Pictures
- base.py, kit.py, fin.py, mk.py: the board system, text, handwriting and the finish (grain, warmth). Handwriting uses
  Kalam-700-dot.ttf (Kalam with a round period; its own period read as a comma).
- glass.py: every prop is drawn here:
  - glassware: graduated cylinders, the close view, buret, thermometer, medicine cup, test tube rack;
  - instruments and things: balance, calculator, chain, box, phone, notebook, periodic table tile.
  - Close view rules since round 3: the scale's numbers stand outside the glass, to the right. An estimate between two marks
    is a magnified dotted ruler outside the glass, to the left.
- cast.py: Nia, built from ref/nia_sheet.png and ref/nia_cast.png. Every hand is bhands.hand (the hand's rim is drawn with
  clips). places.py: the chemistry lab, by day and in the evening.
- boards_a.py: promise, why, a1 to a4, b1 to b4. boards_b.py: c1 to c5, cx, rc. boards_p.py: the three practice moments.
- story_a.py: hook and s1. story_b.py: s2, s3 and end.
  - Story actions appear as results after a cut: the chain already on the pan or on the cylinder's bottom (sunk_shot),
    the notebook already written, the calculator already showing its answer.
- scenes.py and render.py (the engine, with hard cuts), render_chunks.sh (two workers), finish.sh (concat, limiter, two pass
  540k encode so the file stays under 100 MB, 720p review copy).
- gate2.py and gate3.py (people), motion_qc.py, stills.py, beatsheet.py, review2.sh, review3.sh and rv4.py (the frames for the
  fresh eyes reviewers).

## Sound, captions, package
- sound.py: no music and no ambience. Two quiet real effects (bubbling where the chain has just sunk, a page turn where the
  notebook comes in), then loudnorm. The limiter pass is in finish.sh.
- pack.py: captions.srt and chapters.txt.
- thumbs.py with thumblib.py: three thumbnails (thumb-1 is the pick). The art in thumbs/ is rendered from cast.py and glass.py.
- ref/: the reference pictures, made with Figma AI (gemini-3.1-flash-image): nia_sheet, nia_cast, lab, props.
- REVIEW.md: every review round, every check with its numbers, and what was changed instead of built.
