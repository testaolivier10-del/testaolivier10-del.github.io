# Tools v2: College Physics Lens Lab (brief and build notes)

Status file for `collegephysics/tools/lens-lab.html` (Chapter 22, topic thin-lenses). Premium. Standard: `docs/tools-v2-standard.md`.
Built 2026-12-28; reviewed 2026-12-28: PASS.

## The one main idea
**Every part of a lens helps make the whole image; the object distance against the focal length decides what kind.**

## Why students struggle (source opened and read)
Goldberg and McDermott 1987 (doi 10.1119/1.15254), a full copy on a UC San Diego course page. Asked what covering the top half of the lens
does, 55% of 23 students interviewed after teaching and 75% of 222 on a multiple choice test said half the image vanishes; 35% and 25% were
right. The two easy rays of a ray diagram often backed the wrong idea: block them and the image must go. After teaching, only 40% in interviews
knew that a screen moved toward the lens shows no image. These are the wrong answers our cover problems use.

## Research (rule 10)
**(a) Opened.** PhET Geometric Optics, lens screen: used with the keyboard (rays set to Many, lens diameter cut from 80 to 60 cm). oPhysics
Concave and Convex Lenses: opened and looked at, nothing dragged. Physics Classroom Optics Bench: did not load from the cloud browser.
**(b) Smart.** PhET: a real object with a real image, a choice of rays, a lens whose width can change. oPhysics: signs and size always in view.
**(c) To fix.** Neither can cover part of a lens. In PhET most of the Many rays miss the lens and run over the controls. oPhysics draws
only the three easy rays, which is what led students astray, and is all numbers.
**(d) Ours is better because** the student covers the lens and sees the whole image stay on the screen, with the light it lost.

## The design
- **Picture:** an optical bench in a dark room, a small lighthouse, a lens on a post. Light runs along every ray.
- **Tab 1, Cover the lens:** pull a card, a coin or a plate with a small hole over the lens, and slide the screen. The panel shows the lens
  from the front and what is on the screen, with the percent of the light.
- **Tab 2, Move the object:** the object slides, the image forms where the rays meet, or where they seem to come from (dashed, with an eye).
  Converging or diverging, f from 4 to 14 cm.
- **On screen in Explore:** purpose line, two tabs, picture, one row of controls, undo, cause line.
- Behind "?": a table with the signs, the two rules, how to read the picture, what is simplified.

## Test yourself (seeded, no limit; different problems in 1000 seeds)
What happens to the image (13 kinds of change, 142 different wordings and answer sets, each on many benches), Place the screen (about 650), Place
the object (230), What kind of image, Image distance, Image height, Find the lens (890 or more each). Rays and image are hidden until the
answer is in; then the bench plays it. `?seed=4242&type=cover` opens one.

| Screen | Leads to | Back |
| --- | --- | --- |
| Explore, two tabs | Test yourself (top bar), "?" | back arrow leaves the tool |
| A problem | What to practice, Check, Hint, Show the answer | Explore (top bar), as it was left |
| Answered | Next problem | Explore (top bar) |

## Model and accuracy
- Signs of the topic curved-mirrors: f positive for converging, dᵢ positive for real, m negative for upside down.
- The screen: a point at height h lands at −(s/dₒ)h + (1 − s/dᵢ)y for light through lens height y. The page adds one whole image for every open
  spot of the lens, as light, so blur and dimming come from the equation. Light goes with the exact open area.
- Said behind "?": ideal thin lens, stretched heights, an eye used to the dark, and that a larger image is also dimmer in life.

## Checks run (2026-12-28)
- Unit test: 4,000 random set-ups, five rays each, against two traced rays; the open area against counting; the notes' worked numbers; 300
  problems of each type solved again another way.
- About 1,800 drawn states, Explore and Test yourself before and after an answer, at 320 to 1024: no tag touching another or a knob, nothing off the
  picture, no sideways scroll, no console errors. By eye at 390, 768, 1024, 1440 and 1920, light and dark.
- Frames while dragging: 17 ms at 390, 35 at 1440 on a busy machine without a graphics chip (page code is under a tenth of that). Slowed 4 times:
  35 to 46 ms at 390 and 34 to 51 at 1440, slowest frames up to 87, over the standard's limit.

## Open
- No real phone, screen reader program or students. The speed needs a look on a real, slow laptop.

## Files
`collegephysics/assets/tools/lens-lab.js`, `.css`, `math/lens-lab.js` (`CphMath.lensLab`), `collegephysics/data/tools/lens-lab.json`,
`scripts/lib/collegephysics-tool-checks/lens-lab.mjs`, `scripts/test/collegephysics-tool-lens-lab.test.mjs`, the cover.

## Independent review (2026-12-28): PASS
Nothing blocks.
- **Science.** Physics solved again from the problem text alone: 1,500 problems of each type (cover problems by the validator), no disagreement.
- **Looked at** in Explore at 390, 768, 1024 and 1440, light and dark (not every pair by eye), beside the flagship, and Test yourself, every type, wrong answer then answer shown, at 390 light and 1024 dark.
- **Fixed.** On phones the Diverging button was cut off in dark mode and the pressed button spilled out of its rounded corners in light mode; the row now fits from 320 px up. "What happens to the image?" went from 77 to 142 wordings and answer sets, with three new kinds, each with its own check: card and moved screen together, object moved and refocused, lens turned around. The row "Rays: real or virtual" is now "Kind". Heavy blur is worked out on a quarter of the cells.
- **Speed.** Drag at CPU x4, load 9 falling to 3, flagship in the same run just before (median 83 to 100 ms, p95 183 to 217): median 17 to 50 ms, p95 33 to 67, once 117 (first run, highest load). No real phone or slow laptop was tried.
- **Rule 10.** Rule 10 parts a to d say plainly what was opened, only looked at or did not load, and why. The other tools were not reopened (no web access at the end of this review), so what parts b and c say about them rests on the builder. Not confirmed: the Goldberg and McDermott percentages.
