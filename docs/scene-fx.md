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
