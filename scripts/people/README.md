# The people in the tools

Every patient and person in the tools is rendered, not drawn: the MakeHuman base mesh, targets, rig, skins, hair and
clothes (all CC0), posed and lit in Blender's Cycles (`pip install bpy`). No real person is shown.

- `human.py` shape, expression, skinning, fitted clothes and hair; `render.py` materials, lights, camera; `tex.py`
  recolored clothes with no logos.
- `build.py who.outfit[.pose]` one patient (`WHO`, `FIT`, `POSES`), 1200 px tall, with its outline, landmarks, burn
  regions and face pictures; `all*.txt` list the ones in use. `pack.py` writes `nremt/assets/people/` (webp and one data
  file per tool). `NOR=1` rebuilds only the data.
- `crowd.py` the standing people of `assets/course/people/` (`LevlFx.art.person`) and the white shirts' masks.
- `acts.py name` strips of someone doing something (`act-*.webp`, `LevlFx.art.act`): pushing, spinning, walking.
- `cast.py who` the psychology cast, one row of poses with hand and head places (`cast-*.webp`, `castjs.py` writes
  `cast.js`, `LevlFx.art.cast`).

Paths at the top of `human.py`, `build.py` and `pack.py` point at the working folder used on 2026-12-27; the assets came
from GitHub mirrors of the MakeHuman and MPFB asset packs. Children are always dressed; newborns wear a diaper.
Animals: `scripts/scene-art/animals.py`, from Quaternius's models (CC0). The Earth: `scripts/scene-art/globe.py`.
