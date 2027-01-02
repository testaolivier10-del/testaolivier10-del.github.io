# "From our videos" on the homepage

Status file for the homepage card shown to visitors who arrive from TikTok or Instagram. Read this, not the
chat history. Branch `claude/site-improvements-1025`.

## Why

On TikTok the top search after a LevlPrep post is the account name itself ("levl.prep"), so viewers go looking
for us right after a video. The profile link (`levlprep.com/?ref=tt-bio`, Instagram `?ref=ig-bio`) used to land
them on the general homepage, where the topic they just watched was several taps away. Only about 1 in 5 real
visitors that week was on a phone, though the videos' audience is almost all phones.

## How it works

- `docs/from-video.json`: one entry per Short (posting date, course, plain topic name, the video's hook, the
  notes page that teaches it). Keep it in date order.
- `scripts/build-from-video.mjs` writes `assets/from-video.js` (the list, the drawing code and its styles);
  `--check` runs in CI and `scripts/ci-local.sh`.
- `index.html` keeps only a one-line check in the hero: when the address has a `tt-` or `ig-` ref or the
  browser is TikTok's or Instagram's own, it reserves room for the card before first paint (`fv-wait`, so
  nothing moves) and loads `assets/from-video.js`. Every other visitor downloads nothing extra (the homepage
  is at its weight budget). The card shows the newest 3 Shorts whose posting time has come (from 6pm local
  time on the posting day), newest first and highlighted.
- A tap sends `from-video-open` {course, at} to Umami.

## Keeping it current

The list is filled through 2027-01-02 (nothing was added between Oct 31 and Dec 14, 2026). Each Sunday's weekly run adds the coming week's Shorts (date, course,
plain topic, hook, the notes page from the Short's tracked link) in its weekly search pull request, so no extra
pull request is needed. Pick the page that actually teaches the Short's point, not just the course home.

## Owner step

Set the TikTok profile link to `levlprep.com/?ref=tt-bio` (and Instagram to `?ref=ig-bio`).

## Progress log

- 2026-10-25: built; 14 Shorts from Oct 17 to 31 listed; tested on a phone in light and dark mode.
- 2026-12-14: the seven Shorts of Dec 8 to 14 added; the Oct 31 entry removed (that Short was dropped and never posted).
- 2026-12-28: the nine Shorts of Dec 15 to 26 added. No Short was queued yet for the week of Dec 28.
- 2027-01-02: the gecko (Dec 29) and frozen frog (Jan 2) Shorts added.
