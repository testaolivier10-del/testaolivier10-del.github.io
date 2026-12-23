# The two homes: students and teachers (owner approved 2026-12-22)

Status file. Mockup: the claude.ai artifact "LevlPrep student and teacher homes"; every round's decisions are in the
Project doc `claude/levlprep-two-homes-2026-12-22.md`. Replaces the page in `docs/home-2026-12.md`.

## Rules the owner set
- Two audiences, two pages: students at `/`, teachers at `/teach/`. Every part has a purpose; nothing is shown twice.
- No question to answer on a home page. Titles sit above their pictures and say what the thing is.
- Show the real product, never a made-up version, and no shrunken page screenshots.

## Student home (`index.html`, `assets/home.css`)
- Headline, one facts line (`hero-facts`, written by `scripts/build-pricing.mjs`), courses, "Inside every course", Free
  beside Premium (`hubPricing()`), who made it, four questions (`hubFaq()`).
- Returning students get one Continue bar (`assets/hub-home.js`, space held before paint by `body.is-back`).
- "Inside every course": the osmosis tool itself (`assets/home/osmosis-tool.html`: the tool's own files with all but
  the beaker hidden), written into a frame with `srcdoc` when it comes near the screen. Not `src`: the live site answers
  with a header that blocks framing (set at Cloudflare, not in this repo), so a framed page is a grey box there and
  fine locally; the AP® Biology path (`assets/home/path.webp`, `path-dark.webp`: captures of the real
  path, retake both if the path's look changes) a picture only: it links nowhere (owner 2026-12-22); a real question with its real
  explanations; the first question of AP® Chemistry practice exam 1.

## Teacher home (`teach/index.html`, `assets/home.css`, `assets/teach-home.js`)
- In the HTML, so search engines and AI tools can read it (it used to say only "Loading"). `teach/index.html` also holds
  the app: `html.t-app` (set before the first paint for `?c=`, `?demo=`, `?dept=` or a stored session) shows the app and
  hides the home; `showHome()` in `teach.js` switches between them.
- Signed in with no teacher profile: the home, until "Make your class" is pressed (`levl_teach_make`).
- The picture is the sample class's own data (`scripts/test/teach-home.test.mjs` keeps them equal).

## Classes
- Circles with initials: who picked each answer (`whoDots`), who needs you, who is at each predicted score (teacher home only; the app lists plain names). On the live board
  the circles carry no names, since the whole class sees it.
- The sample class opens on the question the teacher home shows (`#a/a8/questions/<id>`), and "Exit sample class" sits
  where the class switcher is, on every page; it returns to the same place on the teacher home.
- Class Premium: 5 student minimum, on sale once 5 have joined (`docs/teacher-classes.md`).
