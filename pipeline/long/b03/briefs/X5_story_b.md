# X5: fix story_b.py, deer.py and the beam part of places.py. Read briefs/FIXCOMMON.md first. Reply: replies/story_b_fix1.md
You may edit story_b.py, deer.py and, in places.py, ONLY the dusk beam code (dusk_beams and its helpers).
The hand inserts scored 5 to 5.5 and the sandwich shot and the flashlight shot were blockers. Decisions of the lead:
- REMOVE every hand from s3, s4 and end. s4 895 to 900 s (hand on bark): instead stay in bark_close and push toward the
  packed chains window, or cut to Sam's close up looking at the trunk beside him. s4 900 to 905 s (bark on the palm):
  instead a flake of bark lying on the moss (places.moss_top) with the "fiber" card; the flake must read as bark at
  phone size (curved plate, rough outer face, pale inner face).
- end 1042 to 1052 s (sandwich on flat palms): no hands. Show the sandwich in its wax paper lying on an orange rescue
  blanket on the moss in a pool of warm flashlight light, with a flashlight lying beside it throwing that light (props
  built in code, real proportions), and the amber "starch" card (units a third larger than now). The narration says
  "The first thing they hand him is a sandwich"; nobody is shown handing it.
- end 1032.6 to 1037.9 s (flashlights between the trees): the review saw floating orbs, flat wedge beams, blurred box
  stubs where beams meet trunks and a beam lying across a nearer trunk. Rebuild: NO visible light sources and no
  wedges; instead two or three soft warm glows moving slowly behind the trunk layers far away (drawn BEFORE the nearer
  trunks so trunks always cut them cleanly), each with a faint soft cone of lit mist that swings a little, warm rims
  on the edges of the trunks they pass behind (thin gradients that follow the trunk edge, no boxes). It must read as
  people with flashlights coming through the mist without showing a person. Check a strip of 16 frames and crops
  at full size where glow meets trunk. Keep dusk_beams(calm=1, beams=0) for the end card unchanged.
- cellulose colour: the review found cellulose units teal in s4 but green in the hook and at the end. Use glucose green
  rings (sugar.GLU) with teal bonds everywhere in your shots.
- the deer (deer.py): during the head lift add a small weight shift (the withers and shoulder dip and recover a few
  pixels, the near foreleg stays planted), keep the neck's length constant through the lift (it stretched like a tube
  in the middle frames), make the sideways chew visible at this size, let the twig spring back when her mouth leaves it
  (places.clearing tug). She still does not walk. Check a strip of every second frame through the whole lift.
- fix 11 (1052 to 1055 s: the trunk window must not sit empty for 2 s) and fix 12 (microbe circle and starch card
  units a third larger).
- s3 676 to 684 s: let the shoulders drop a little with the head (within cast's ranges).
Run python3 gate2.py and gate3.py again and report.
