# F2: cast.py, Sam and his hands (strongest model; this decides whether the video ships)
Read briefs/COMMON.md, then old_a03/cast.py, old_a03/REVIEW.md (what failed last week and how it was fixed), bhands.py,
gate2.py and gate3.py. Look at ref/sam_sheet.png (his head turnaround and expressions) and ref/sam_body.png at full size.
Sam, 26, a lost day hiker: light olive tan skin, short wavy chestnut hair with a fringe, stubble, rust orange hooded
rain shell (hood down) over a charcoal t shirt. He is ONLY ever seen (a) from the front in close and medium close shots
(head, neck, shoulders, upper chest; he sits with his back against a tree trunk, so the trunk is behind him and the
frame cuts below the chest) and (b) as hands in top down inserts. No full body, no walking, no arms in the close shots.
Write /home/claude/lv_b03/cast.py:
- Sam's head as designed outlines MEASURED off ref/sam_sheet.png (front view, top right; the skin and hair silhouettes
  sampled and simplified, features at measured points), on a neck that starts inside the skull and ends inside the
  collar, with the hooded shell and t shirt as one overlapping shape (no seams, no gaps). Flat fill, one shade band away
  from the light, one thin rim on the lit side; a Light parameter (key direction, rim colour, tint, and an extra warm
  beam 0..1 for the flashlight at the end).
- Expression class as in old_a03/cast.py (lid, look, brow, worry, smile, talk off, yaw small, head tilt back against the
  trunk), blink_at(t), breathing. Needed looks: tired eyes down; eyes travelling up along the trunk (curious); worried
  and hungry; watching something to screen right (the deer); weak with eyes half closed and head back; relieved smile
  with warm light crossing the face.
- draw_sam(c, cx, cy, s, e, light, t) for close (head about 620 px tall) and medium close (about 380 px) framings.
- Hand inserts from straight above, each with the forearm and the rust cuff entering from the frame edge, using
  bhands.hand only: palm_open(c, ...) (right hand palm up, slightly cupped; things can rest on it), palm_flat_on(c, ...)
  (palm down, fingers a little spread, resting on bark), two_palms(c, ...) (both hands palm up side by side). Small
  life: a slight finger settle, breathing drift. Props that rest on the hands are drawn by the story builder on top;
  give anchor points (palm centre, finger tips).
Checks you must run and report: a lineup of every expression next to the head sheet (side by side image, look at it at
full size and at 360 px wide); gate2 style check (figure alone on a key colour is one connected region, no background
inside 10 px of the neck and collar); every finger joint inside the ship gate limits (base 90, middle 100, tip 80
degrees, never backward); proportions (hand about one face length). Write gate2.py and gate3.py for THIS cast (replace
the old content) so they can be rerun. Write stills to /tmp/b03/cast/.
