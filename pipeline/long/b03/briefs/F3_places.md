# F3: places.py and deer.py, the forest and the deer (strongest model)
Read briefs/COMMON.md, then old_a03/places.py and old_a03/story.py for the pattern. Look at ref/forest_day.png,
ref/forest_dusk.png and ref/deer.png at full size. They are model sheets for composition, colours and light: build the
scenes in code (skia), never paste or trace the pictures.
Write /home/claude/lv_b03/places.py: full frame 1920x1080 backgrounds with three looks set by a parameter:
'day' (overcast afternoon, cool green, pale light shafts), 'morning' (warm mist, the flashback), 'dusk' (deep blue hour;
an optional set of warm flashlight beams far between the trunks, sweeping slowly, with warm spill on nearby trunks).
Views (each a function f(c, t, look, ...) with scene life: mist drifting, fern tips and leaves swaying a little, motes in
the light shafts, parallax under a slow camera push given as a parameter):
- behind_sam: the big trunk Sam leans on (bark plates as flat facets with lit edges) filling the middle of the frame,
  depth layers of trunks behind on both sides, moss and ferns low; made to sit behind a close or medium close person.
- up_trunks: Sam's view straight up: trunks converging toward a bright canopy, shafts coming down; the nearest trunk
  large on one side with room inside it for a column of sugar rings (leave a clean band; return its rect).
- moss_top: the forest floor from straight above (moss, a few leaves, twigs, small roots) for the hand inserts.
- bark_close: bark from close up, flat facets with real depth, room for an inset of chains inside the wood.
- clearing: a side on view a few steps away: ferns and low shrubs with bare twig tips, trunks behind, for the deer.
- dusk_beams: the dusk forest with the beams (the end), and a calm variant whose lower two thirds stay quiet for 20 s.
Write /home/claude/lv_b03/deer.py: a white tailed doe from the side (measured off ref/deer.png, left figure), built as
one connected body in the house style (no outlines, one shade band, soft rim), standing still with her head lowered to
a twig: small real motion only (jaw chewing sideways, an ear flick, a tail flick, breathing, one slow head lift and
lower). She does not walk. draw(c, x, ground_y, s, t, look) plus anchor('mouth'), anchor('belly').
Finish every view with fin.finish(). Check stills of every view in every look at three times, at full size and at
480 px wide, next to the reference. Stills to /tmp/b03/places/. Report draw time per frame for each view.
