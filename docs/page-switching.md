# Page switching (owner, 2026-12-06)

Status file for how a click from one page to the next looks.

## What the owner saw and decided

- Noticed that "pretty much anything" (Learn to Practice, Read to Interactive) seemed to reload the whole page.
  Cause: the header, course tabs and bottom tabs were drawn by `assets/site-chrome.js` after the page loaded, so
  every new page showed up without its header, then the header dropped in and pushed the page down; parts drawn by
  each page's scripts (the Practice panel's "Loading the settings…", the path, the Read | Interactive switch)
  filled in after that.
- Compared Today, a fade between pages and an instant switch in a preview recorded from the real pages
  (claude.ai artifact "LevlPrep page switching preview"). Found the fade glitchy (two pages overlap for 0.15 s and
  titles and pictures that sit in almost the same place double up). Chose **instant** (the industry standard: Khan
  Academy, Quizlet, Wikipedia) **plus a thin loading bar** for slow connections.
- Rejected for now: rebuilding the site as an app that never reloads (Khan style); a script that swaps only the
  content (Turbo style) stays the next step if instant is not smooth enough.

## How it works

1. **Header baked into every course page at deploy** (`scripts/bake-chrome.mjs`, run by
   `.github/workflows/deploy-worker.yml` after `build-deploy.mjs`, on `.deploy/site` and on the Premium lessons in
   `.deploy/vault`). It opens each page in headless Chromium, takes the header, `.course-nav`, `#levlBottomNav` and
   `#levl-settings-css` that site-chrome.js drew for a signed-out visitor, and writes them into the file, with the
   header heights (`#levl-chrome-h`, phone heights measured once per course). site-chrome.js still runs and redraws
   the same markup (name, XP, theme). Source files are untouched; only the deployed copy is baked. A page it cannot
   bake is left as it was and listed in the deploy log; the deploy never fails on it.
2. **The page appears finished** (`holdFirstPaint` in the same script): each baked page's deferred scripts move
   into `<head>` with `blocking="render"`, so Chrome and Edge wait for them before the first paint (same order, still
   after parsing). Firefox and Safari ignore the attribute and paint as before. Cost: on a first visit with nothing
   cached, the first paint comes about 0.3 to 0.5 s later than before, but it is the finished page.
3. **No animation between pages.** The browser keeps the old page on screen until the new one paints (paint
   holding), so the header stays put and the content swaps.
4. **Next page loaded on hover** (`assets/site-chrome.js`, speculation rules, `eagerness: moderate`): Chrome and
   Edge fetch a same-site link's page when the pointer rests on it. Not `/premium/*`, `target=_blank`, `download`
   or `[data-no-prefetch]` links.
5. **Loading bar** (`assets/site-chrome.js` and `.levl-loadbar` in `assets/theme.css`): 3 px, course accent
   colour, appears only if the next page has not shown 200 ms after a click on a same-site link, and goes with the
   old page. No animation under reduced motion.

## Not done (owner may ask)

- Longer browser caching of CSS and JS with versioned file names: a deploy-time rename is needed so a stale copy
  can never stick; small gain on top of the above.
- Lesson to Read: the textbook opens at the top and then scrolls to the topic (also true before).

## Checking

- `BAKE_CHROMIUM=<chrome path> node scripts/bake-chrome.mjs .deploy/site --only=/bio/` bakes one course locally.
- A baked page has `<header id="site-header" data-baked>`.
