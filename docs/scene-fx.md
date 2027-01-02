# Scene art and motion for every tool (`assets/course/scene-fx.js`, `.css`)

Owner, 2026-12-27: "just improve the look of each tool ... in terms of the visuals and like animation. it should just
clearly display the information its trying to convey so dont go crazy where its hard to see whats what but dont hold back
either. so like animating things and showing movment where things move could be good as well." Not asked: rethinking how a
tool works. This also changes tools-v2 rule 13 for him: things that move in life (smoke, rain, water, fish, cars, leaves)
move in the picture, calmly, all the time; nothing moves that would be read as data when it is not.

`window.LevlFx`, loaded on every tool page after tool-kit2 (all course builders; the EMT pages by hand):
- `live(host)`: the CSS motion classes (`fx-drift`, `fx-sway`, `fx-swim`, `fx-float`, `fx-wave` ...) inside host share one
  clock, so redrawing the SVG on a drag never makes a cloud or a fish jump back. Call it once per scene box.
- `canvas(host, { draw, step, before })`: smoke, haze, rain. Stops off screen; with motion off it draws one still frame.
- People (2027-01-01): the owner found the rendered 3D people "goofy" and wanted them to "fit the rest of the style". He chose flat drawn
  people with faces. All 41 pictures in `assets/course/people/` are now drawn by `scripts/people/drawn/build.mjs` (same names, frames and
  places, so no tool changed). The EMT patients (`nremt/`) stay rendered ("the emt people can stay"). Where a row below says rendered
  people outside EMT, they are drawn now.
- `art.person`, `art.cast`, `art.act`: drawn people standing, in a pose (psychology) or doing something (strips);
  `art.animal`: rendered animals, some grazing or walking; `art.lab`: a quiet classroom behind an experiment. How they are
  made: `scripts/people/README.md`. `EconArt` (docs/econ-art.md) uses the same people, trees and sky.
- `art.*`: clouds, ridges, trees (with health), fish, water plants, waves, sun, stars, grass, molecules, as SVG strings.

Rules
- Pictures keep their colors in dark mode; labels sit on theme pills.
- Counts that mean something stay exact and are checked by the tool's sweep in `scripts/tools-v2/`.
- Motion off (the site's switch or the device's) gives a still, complete picture.

## Status
See the table at the end; before shots of all 380 screens were taken on 2026-12-27 to choose the order.

| Tool | Redrawn |
| --- | --- |
| Env Sci, Air pollution | sky by the hour, city that lights up at night, haze that thickens with the model, molecules instead of dots, sunlight splitting NO2, driving cars with exhaust; acid rain with plume, storm cloud, falling rain, woods and lake life that thin |
| Env Sci, Climate change | all four tabs: melting glacier and rising sea, coral, greenhouse layers, people and houses |
| Env Sci, Dose and response | lake with fish, Daphnia, osprey |
| Env Sci, Energy chain, Energy flow | power stations and machines that run; plants that sway, animals that move, a flowing band of grain |
| Env Sci, Earth and climate | a real Earth (`scripts/scene-art/globe.py`), moving air, a town through the seasons, rain on the wet slope, warm water and rain moving across the Pacific |
| Env Sci, Cycles | sea with fish, power station with smoke, storm, meltwater, beads that run along the paths open to the atom |
| Env Sci, Population growth | rendered deer that graze, sea, savanna, river; elephants, mice, birds and oysters redrawn |
| Env Sci, Soil texture | layers that wave and darken, stones, cracks, worms, water soaking down; a garden |
| Env Sci, Age structure, Calculation studio | rendered mother and children, town; smoke, steam and gas clouds |
| EMT: Reference cards, Mnemonics, Formulary, Flowcharts, Scenario simulator, Skill sheets | every patient is a rendered person who fits the case's age and sex; APGAR newborns with three tones and blue skin that spares the diaper |
| All economics tools, City lab, Population lab | through EconArt: rendered people (a shirt still carries the state color), trees, moving sky, ships that rock |
| Physics | a classroom behind every bench; a rendered skateboarder, spinning skater and warehouse worker |
| Chemistry | the lab wall got its window and rail |
| Psychology: Social influence, Development, Conditioning, Memory, Sensation, Article studio | the rendered cast with poses and expressions |
| Human Geography, Borders lab | fields, woods, houses, running river; sea in section with fish, rig and container ship |
| A&P, Worked-example calculators (Body size) | one rendered man at five weights, fitted to the height and BMI |
| Statistics, Data explorer | rendered people on the number line |

Not redrawn one by one (they get the shared motion clock only): the calculus, precalculus and other statistics graphs,
organic chemistry, genetics, biology, and the anatomy cutaways.
