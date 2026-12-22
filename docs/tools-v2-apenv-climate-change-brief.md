# Tools v2: AP® Environmental Science Climate change (brief and build notes)

Status: built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`, with Soil texture and Dose and response);
waiting for the independent review. Plan: `docs/tools-v2-plans/apenv-climate-change.md`. Standard:
`docs/tools-v2-standard.md`. Pattern: the lean group 1 briefs and their review fixes. Premium, unchanged. Decisions
made for the owner are also one line each in `docs/tools-v2-owner-log.md`; contested points in
`docs/apenv-needs-author.md` (lean group 2 section).

## The one idea
Two problems students mix up, and two more effects of CO₂, one tab each: Greenhouse (more CO₂ traps more of the
heat the ground gives off), Ozone layer (CFC chlorine thins the layer, more UV reaches the ground; CO₂ does not),
Ocean pH (the sea takes in CO₂ and turns more acidic; shells get harder to build), Sea level (land ice raises the sea,
floating ice does not; warm water expands).

## Research (rule 10)
Lean process: the plan's research stands (PhET Greenhouse Effect: two kinds of light drawn differently, a thermometer
on the picture; NASA SVS ozone and sea level stills: real dates on the CFC control; En-ROADS: one change moves the
result at once). Taken: the two lights, the thermometer, dated ticks. Improved: a drawn town, beach, reef and coast;
every count and word read from what is drawn.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Greenhouse (opens here; `?ch=greenhouse`, old `?ch=air` too) | Tabs, purpose line, Show me how; sky, sun, town, field, factory and smokestack, CO₂ molecules in the air, yellow sunlight rays down, red infrared rays up (some caught by molecules and sent back down), thermometer on a post with "+n °C over time", the CO₂ pill; ticks 1850, Today, Doubled on the plume's track; cause line | the plume knob: 280 to 1,200 ppm; let go at 560 or more: the takeaway | |
| Explore, Ozone layer (`?ch=ozone`) | The ozone layer high up (blue molecules), violet UV rays (stopped in the layer or reaching the ground), green chlorine atoms, fridge and spray can, a beach with an umbrella, pills "Ozone n DU" and "UV-B here ×n" | the chlorine knob: None to Very high (ticks Before 1930, Today, Peak 2000); ozone molecules break apart as chlorine rises | |
| Explore, Ocean pH (`?ch=ocean`) | CO₂ in the air, arrows into the sea, H⁺ ions and carbonate ions in the water, corals and oysters on the floor, a buoy with a pH dial; pill "Carbonate ions: plenty / fewer / scarce" | the CO₂ knob in the sky (ticks 1850, Today, Doubled) | |
| Explore, Sea level (`?ch=sea`) | Greenland's bedrock with its ice sheet, floating sea ice, a harbor with houses 2 m up and a ruler post 0 to 8 m, a thermometer in the water; pill "Sea level +n m" | tap the sea ice: it melts, the ruler stays; tap Greenland: it melts, meltwater runs, the sea rises 7.4 m; the quiet water knob 0 to 3 °C; "Bring the ice back" (beside the cause line once melted) restores both with a cross fade | |
| Test yourself | the drill, unchanged in kind ("Kind of problem": 5 kinds), steps, figure, finished card | as before | "Explore" (top bar) to the tab as left |
| "?" | Show me how; the four models with their sources | Show me how closes "?" and starts the tour | close or Esc |

## The design (Explore)
- The drawn value eases toward the setting each frame; molecule counts, rays, the thermometer, pills and the cause
  line are all read from the drawn value, so they agree mid change.
- Greenhouse: forcing 5.35 ln(C/280), warming 3 °C per doubling (the drill model). Molecules drawn = round(ppm/28);
  rays sent back = round(4 + 0.55 × forcing) of 10 (a picture of the idea, "?" says so).
- Ozone: DU = 300 − 180 × chlorine; whole ozone molecules = round(DU/300 × 26) and the DU shown is read back from them;
  UV rays reaching the beach = round(2 × UV-B factor), UV-B factor (300/DU)^1.2.
- Ocean: pH = 8.2 − 0.6 log₁₀(C/280); carbonate ions ∝ 10^(pH − 8.2), H⁺ ∝ 10^(8.2 − pH); shells thin and corals
  pale gradually (no animal dies on screen).
- Sea level: rise = 0.00021 × 700 m × ΔT + Greenland melted × 7.4 m; the water line is drawn from it and the ruler
  pill read from the line.

## Pool sizes (Test yourself depth, `scripts/test/apenv-tool-depth.test.mjs`, 1,200 seeds per context)
| Kind | Distinct problems | Floor | Distinct final answers | Floor | How |
| --- | --- | --- | --- | --- | --- |
| Greenhouse effect vs ozone | 736 | 300 | 368 sets of three keys | 150 | pools of 8, 8 and 6 items (was 4, 4, 3) |
| Percent change in CO₂ | 76 | 60 | 76 | 60 | NOAA annual means for 19 years, pairs at least 10 years apart |
| Ocean acidification | 340 | 250 | 38 | 30 | pH to two decimals, drops 0.03 to 0.40 |
| Sea level | 857 | 500 | 185 | 150 | depths 200 to 2,000 m, warming 0.1 to 1.2 °C, four ice question forms (two "would NOT", two "WOULD") |
| CO₂ equivalent | 350 | 250 | 174 | 150 | tonnes in ranges, two GWP forms (largest, smallest) |
Context ids, step keys and record ids are unchanged (`climate-change:<context>:<step>`).

## Moved out of Explore (nothing dropped)
- The year buttons and "Doubled: 560 ppm": named ticks on the CO₂ tracks (the Keeling numbers stay in the drill).
- The CFC preset chips: ticks on the chlorine track.
- The Greenland percent slider: a tap that melts the whole sheet (partial melt is not a separate idea).
- The readout graphs under the picture: the thermometer, the pills and the cause line.

## Decisions made for the owner
1. Four tabs, one control each on the picture.
2. The ozone control is chlorine from CFCs in the stratosphere, not CFC use.
3. Sea level ices are taps with "Bring the ice back".
4. Pools widened inside the old contexts (ranges in the data), validator updated (NOAA year table, ice forms, GWP forms).

## Weak spots
- The greenhouse sky is busy at 360 px (ten infrared rays and five sunlight rays).
- The ozone depth of loss is the Antarctic hole drawn over a beach (said in "?").
- Corals and oysters are simple shapes.

## Checks (builder, 2026-12-21)
See the shared checks paragraph in `docs/tools-v2-apenv-soil-texture-brief.md`.

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/apenv-lean2-review-2026-12-22.md`.
- M3: the thermometer reads to +7 °C (`TH_MAX`), so the mercury, the pill and the cause line give the model's warming
  to 1,200 ppm (+6.1 at 1,150, +6.3 at 1,200).
- M4 and should fix 1: one rounding, `seaM` (two decimals under 1 m, one above), for the ruler pill and the three cause
  lines. Sea ice after warming: "Floating sea ice melts → adds 0 m → sea level +0.44 m"; the pill under the ice reads
  "Sea ice gone: adds 0 m".
- Should fix 2: a named CO₂ tick (1850, Today, Doubled) under the knob's ring or tag is hidden, and the tag then names
  it ("420 ppm, today"); boxes worked out in picture units once per drawing. The sweep now checks the HTML tag and knob
  against the visible tick labels.
- Should fix 3: below 220 DU the ozone pill reads "Ozone 144 DU, an Antarctic spring hole".
- Should fix 4: the cause line's ppm is the pill's (whole ppm while the knob eases), on Greenhouse and Ocean pH.
- Should fix 5: the gases drill stem is "They are two different systems. Answer each part." (no answers in the stem).
- Should fix 7: a whole number pH prints as "8.0".
- Should fix 8: 25 ozone molecules, 12 DU each: peak chlorine draws 10 and reads 120 DU, the model's floor.
- Sweep: new states for 1,150 and 1,200 ppm, warm then sea ice, Greenland then warming, and the knob back on 560 and
  420; checks for the CO₂ pill against the cause line, the warming against the model, the ruler pill against the cause
  line, and DU never under 120.
