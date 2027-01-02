# Site health: search indexing, speed, capacity (status file)

Check of 2026-11-10 (owner asked: why is Google not indexing, is the site fast, can it take many users, are we
ready for teachers) and the fixes for it. Measurements: Project doc `claude/levlprep-site-health-2026-11-10.md`.

## What was found
- Google: nothing blocked. 796 pages indexed, 1,768 "Discovered, currently not indexed" (never crawled). Google
  crawls little (817 requests in two weeks, about 155 of them pages, 98% rechecks of known pages): the domain is
  8 weeks old with 12 links from other sites, and the sitemap grew from 671 to 2,700 URLs in five weeks.
- Our part: 751 Premium lesson stubs (a title and a sentence since the vault, 2026-11-08) were listed and
  indexable, and every sitewide change gave all pages the same `<lastmod>`.
- Speed: fine (edge answers in 30 to 45 ms, pages of 13 to 41 small files, scripts deferred).
- Capacity: static files are unlimited. Limits that matter, all free plans: Workers 100,000 script requests a day
  (directory URLs and every `api.levlprep.com` call), Resend 100 emails a day / 3,000 a month, Supabase 500 MB.

## Fixed in this change
- `scripts/build-sitemap.mjs` leaves out Premium lesson pages (`premiumCourse`, the vault's own rule) and takes
  `<lastmod>` from the page's text: `scripts/sitemap-dates.json` keeps each page's content hash and the day it
  last changed (seeded with the day each page was first added). 2,700 to 2,004 URLs.
- `scripts/build-deploy.mjs`: the stub carries `noindex, follow`; `_headers` caches fonts for a year and course
  covers for a week, and marks the `workers.dev` copy of the site noindex.
- `scripts/build-pricing.mjs`: the Premium Products carry `image`, `availability` and the 7-day return policy
  (Search Console's Product warnings).
- Database: `2026-11k-progress-policies.sql` drops three duplicate `user_progress` policies (applied 2026-11-10).

## Done 2026-11-10 (after the merge, PR #180)
- Sitemap resubmitted in Search Console: read the same day, 2,115 pages, status Success.
- `2026-11k-progress-policies.sql` applied; `user_progress` has only the three `user_progress_*_own` policies.
- Cloudflare, Workers Routes, `levlprep.com/*`: request limit failure mode set to "Fail open (proceed)". Past the
  100,000 a day limit visitors get the GitHub Pages copy (which has no vault) instead of error 1027.

## Search recovery route (2026-11-11, owner)
Owner's rule: search should come back without limiting the site, so nothing is hidden or removed. PR #191 (free
lessons noindex, out of the sitemap) was closed unmerged. Research behind the route is in the Project doc
`claude/levlprep-search-recovery-2026-11-11.md`: Google says a site recovers over months once its systems see the pattern is gone,
and that fewer pages alone does not lift the rest; quality is judged sitewide.
- Audit: a topic's notes and lesson share 3 to 14% of their wording (not copies). 403 of 2,281 listed pages had
  under 250 words of readable text; 137 of them were tool pages.
- Not done, on purpose: retitling lessons. "Interactive Lesson" fits the 60 character title on only about 80 of
  1,221 lessons, so the pages would be inconsistent for no gain. Notes and lesson titles already differ by label.
- Not done (owner): expert review is not available; new courses are not paused.

### Fuller tool pages
`scripts/lib/tool-about.mjs`: each AP® tool page (120, twelve courses) now carries the tool's own intro and
"how it works" (from `<course>/data/tools/<slug>.json`, math rendered) and a link to its notes page, inside the
mount as a closed "About this tool" line. The runtime replaces the mount's contents when it mounts and shows the
same text in its own About panel, so a student with JavaScript sees no change. Median 265 words a page, no new
wording. The pages it did not reach are done in the next section.

### Fuller tool and lesson pages (2026-11-12)
The same closed "About this tool" line for the pages #192 did not reach, each from the page's own data, and each
replaced by its runtime when it mounts:
- A&P's 8 tools (`scripts/lib/anp-tool-about.mjs`, written by `build-anp.mjs`): what is inside (up to 24 items,
  spread across topics, each with its own title and intro or setup; all 83 lab practical set titles; counts and
  examples of word parts), then the notes pages of the topics covered. No answers. `anatomy-3d.js` appends to its
  mount, so it removes the line itself.
- Ochem's 9 tools (`build-tool-pages.mjs`, `<!-- tool-about -->` inside `.tool-root`): tagline, what it teaches,
  each topic with its notes page's own description, and each glossary term with its definition.
- The 21 free ochem lessons (`scripts/build-ochem-lesson-text.mjs`): "Read this lesson as text", the explain
  steps' titles, text and figures (no questions). Premium lessons are skipped (vault rules), and so is
  `formal-charge.html`, which predates the lesson engine.
- The NREMT scenario simulator (`scripts/build-nremt-sim-text.mjs`): each call's title, kind, blurb and opening
  scene, never the choices.
Left as they are, on purpose: the course app pages (practice, exams, flashcards, justify, free response, tools
hubs, about 90 to 150 words each). They are app screens, and filling them would mean the same new wording on
fifteen courses, which is the pattern the search drop is about. Unit and chapter hubs had already passed 250
words except AP® Chem's skills chapter.

### Bing and IndexNow
`scripts/indexnow.mjs` tells Bing and the other IndexNow engines which pages changed (sitemap `<lastmod>` in the
last 2 days) at the end of every deploy; the key is the file `/<key>.txt` at the site root. First run for every
page: Actions, "Deploy Worker and site", Run workflow with "indexnow_all" ticked. Google does not use IndexNow.
Owner step still open: Bing Webmaster Tools (sign in, add levlprep.com by importing from Search Console).

### Trust line and new courses (2026-11-14, owner)
After the 2026-11-14 check (Google still about 9 impressions a day, and a search for "levlprep" is corrected to
"level prep" with the site shown only under "Search instead for levlprep"), the owner chose:
- Author byline. Every AP® and A&P footer (`scripts/lib/*-build.mjs`) and the footer note on tool and justify pages
  (`<course>/assets/tools/*-tools.js`, `assets/pages/justify.js`) now says "Made by Olivier Testa, an EMT and
  pre-med student at UC San Diego" (linked to about.html), then the sources line. The owner chose to stop saying on
  every page that no teacher has reviewed the course, without ever claiming a review: the About and Sources pages
  and each course home's FAQ answer to "Has it been reviewed?" still say it. The teachers pages' alignment note
  dropped the sentence too. The `*-beta-and-report` site rules no longer require it (they still require the report
  buttons); `BETA_NOTE` stays exported but unused in footers.
- New courses and the sitemap. A new course goes live for students as usual, but its folder goes in
  `scripts/sitemap-hold.json` at launch so `build-sitemap.mjs` leaves it out until its pages have real depth;
  then remove it from the list. Courses live before 2026-11-14 are not held.
  Lifted for Biochemistry, Microbiology and Cell and Molecular Biology on 2026-12-28, on the owner's word ("add them"),
  two days after launch: 498 URLs, taking the sitemap from 2118 to 2616. Each has 8 tools, a full question bank and
  77-99 topics, so the pages have the depth the rule asks for. Genetics stays held. Watch the indexed count in Search
  Console: if it falls again, these are the folders to put back.
  A rebuild wanted to bump the lastmod of 1059 notes pages at the same time, because #314 changed one link target
  and one label word in their readable text. That is not a content update, so their real dates were kept and only the
  stored hash moved on; the 16 course homes, which gained an All topics list, did bump. If a shared change touches
  every page's text again, check the diff before letting the dates move: false freshness on a thousand pages is the
  signal this site can least afford.
- Not done (owner): rewriting single pages to beat the pages ranking above them, because it would make those
  pages differ from the rest of their course.

### Course app screens out of Google (2026-12-12, owner)
Search was still flat two months after the drop and the indexed count was falling (793 to 607), so the owner
chose to keep the course app screens out of Google while leaving them unchanged for students. Every course's
practice, exams, flashcards, justify, free response and tools hub pages (82 pages, about 80 to 230 words each,
one template across fifteen courses) are listed in `scripts/lib/app-pages.mjs` (`SEARCH_HIDDEN_PAGES`):
`build-deploy.mjs` adds `noindex, follow` to the deployed copy, `build-sitemap.mjs` leaves them out (2,282 to
2,200 URLs) and `check-site.mjs` agrees. Kept indexed: `nremt/practice.html` and `nremt/exams.html` (their own
builds, 328 and 851 words, matching searched terms). Google's spam policy asks for this kind of page to be
excluded from Search; Mueller says fewer pages alone does not lift a site, so this goes with link earning and the
NREMT author credential. Research: Project doc `claude/levlprep-google-recovery-research-2026-12-12.md`.
This supersedes the 2026-11-11 "nothing hidden" rule for these pages only.

## Open (owner)
1. Search Console: request indexing for the main notes pages (about 10 a day by hand).
2. Workers Paid ($5 a month) removes the 100,000 a day limit. Measured 2026-11-11 in the Cloudflare dashboard: about
   3,800 Worker requests (levlprep-ask 2.5k, levlprep-site 1.3k), under 4% of the free limit, so the "3,800 page views"
   above was really requests. No rewrite rule or analytics trimming needed until daily requests pass about 50,000.
3. Email: Resend free is 100 a day. One class signing in with emailed codes can use it up; Resend Pro ($20 a
   month) before teacher outreach, and raise Supabase's emails per hour (Authentication, Rate Limits).
   2026-11-11: class joins now lead with Google (no email sent; docs/teacher-classes.md, Class readiness), so a class
   mostly stops using the email allowance. The paid plans stay the answer once daily emails pass about 100.
4. Teachers: see the Project doc, section 4 (a real class trial, Google consent screen out of Testing, privacy
   agreement, Class Premium price).
Not done on purpose: long caching of CSS and scripts (file names carry no version, so a deploy would show late).

## A page weeks old on a slow connection (2027-01-02)

The owner once saw a home page from eight weeks before. `sw.js` answered from its cache after 3.5 seconds of waiting, whatever
the copy's age. Now only a copy under a day old (by its Date header) stands in for a slow network; an older one waits. With no
connection at all, a copy of any age still opens. Tests: `scripts/test/service-worker.test.mjs`.
