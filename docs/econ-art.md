# The shared drawn town (`assets/course/econ-art.js` and `.css`)

Owner, 2026-12-24: "some of the tools visuals may be outdated or were done on older models. Can you improve them now".
Every tool's opening screen was looked at. Biology, chemistry, physics, math, genetics, A&P and NREMT held up; the
economics tools and five scenes in Environmental Science and Human Geography were flat boxes and stick people.

What it is: `window.EconArt` returns SVG strings for people, shops, stalls, banks, offices, factories, houses, trees,
hills, clouds, sun, ships, waves, crates, sacks, cars, cranes and roads. Colors live in the CSS, for light and dark.
It is drawing only: no economics, geography or grading is in it.

Used by: all sixteen Macro and Micro tools; `calculation-studio`, `air-pollution` and `climate-change` (Environmental
Science); `city-lab` and `population-lab` (Human Geography). The page builders add it by tool: every kit2 tool in
`build-apmacro.mjs` and `build-apmicro.mjs`, a slug list in `build-apenv.mjs` and `build-aphug.mjs`.

Rules
- Pass the tool's own class as `cls`: it goes on the outer group, so a sweep that counts `.some-class` still counts
  one per thing. A household drawn as two people is one group.
- `state: true` lets a person's shirt take the group's fill, for tools where color means something (lender, borrower,
  long-time resident). Skin and hair never change with it.
- Where a color marks a kind of land use or a state, keep that color on the building and add only windows and shading.
- Do not use it where a plain graph is the lesson.

Fixed in the same pass: the synthesis trainer's bottle names sit inside their labels, the reagent roadmap's last band
reads "Aromatic" (the longer title was cut off), the scenario simulator's blood pressure has its own width, and the
lighting scene in the calculation studio is a room with a floor.
