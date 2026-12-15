# Tracking plan (owner, 2026-12-13)

Status file for the deeper site analytics. The owner wants analytics that answer every question he could want to
know about the site, to improve it. Existing tracking is in `docs/analytics-plan.md`; this file adds to it.
He does not watch session recordings himself: Claude reviews them and reports patterns.

## Step 1: tracking check (done 2026-12-14)

- **Answer tallies work in every course.** Calc AB, Calc BC, AP Chem, Macro, Micro and Stats practice had page views
  but almost no rows in `question_stats`. Tested in headless Chrome on the source and on a locally built and baked
  deploy copy (`build-deploy.mjs` + `bake-chrome.mjs`): every course calls `LevlPremium.noteAnswer` and sends
  `track_answers` when the page is hidden. Nothing was broken.
- **Why the gap:** `page_views` counted every browser that ran the page, including scripted browsers and crawlers
  that run JavaScript (the Dec 12 calculus spike: 174 views, 0 answers, not in Umami). `track_pageview` had no
  automated check, unlike Umami. Fixed: `trackPageview()` in `assets/account.js` skips webdriver browsers and bot
  user agents. People who open the setup panel and leave without starting still count as views; the funnel below
  will show how many.
- **Dec 2 burst of 45 accounts:** all are `levlprepofficial+...` test accounts from the teacher readiness live and
  load test (`claude/levlprep-teacher-readiness-2026-12-01.md`). Not real users. Reports must leave out
  `email like 'levlprepofficial+%'`. Deleting them still needs the owner's OK.

## Step 2: the questions and the events that answer them

Tool: **PostHog Cloud (US), free plan**: 1M events, 5K session recordings, 1,500 survey answers a month.
Estimate at today's traffic: about 1,200 human visits a week x about 35 events = about 180K events a month.
Umami stays until PostHog has run 4 weeks side by side; then decide whether to drop it.

| Question | Answered by |
|---|---|
| 1. What do new visitors do first, and where do they leave? | pageview and pageleave (automatic), paths and exit pages, first-touch `src` as a person property |
| 2. Do they come back? | retention by week, split by `src`, first course, signed in or not |
| 3. Which features get used, which are ignored? | the feature events below, per page and course |
| 4. Are students learning? | `answer` already in Supabase; add `session-end` {pct}; mastery change per topic from progress sync; May outcome question (`/outcome` route) |
| 5. Why do people buy or not? | existing `premium-*` funnel plus `pricing-view` {scroll depth}, the feature they hit the limit on, checkout steps |
| 6. Why do they do what they do? | recordings (Claude reviews), 3 one-question surveys |
| 7. Do teachers get set up and use it? | `class-create`, `assign-create`, `class-join`, time from first teacher page to first assignment |
| 8. Do ChatGPT app users come to the site and stay? | `src=chatgpt-app` from the app's tagged links; same funnels |

### New events (names short, properties only from fixed lists, no free text)

- Practice: `session-start` {course, mode, n, timer, from: panel|path|assignment|link}, `session-end`
  {course, mode, answered, of, pct, mins}, `mode-pick` {course, mode} on the Practice panel.
- Path: `path-made` {course, how: questions|class}, `path-stop` {course, kind}, `path-resume`.
- Learn: `read-toggle` {to}, `lesson-step` {course, step, of} (sampled 1 in 3), `lesson-done` {course}.
- Tools: existing `tool-open`, `tool-mode`, `tool-use` sent to PostHog as well.
- Flashcards: `cards-start`, `cards-end` {n}.
- Account: `signup` {method}, `signin` {method}, `reminders-on`.
- Search: `search` {results: 0|1-5|6+}, `search-pick`.
- Teachers: `class-create`, `assign-create` {kind}, `class-join`, `grade-send` {lms}.
- Navigation: `nav` {tab} on the course tabs and bottom tabs.

### Recordings (Claude watches, not the owner)

- 60% of sessions longer than 3 s are recorded (project setting), about 3,000 a month at today's traffic, under
  the free 5K. Claude does not watch them all: the weekly run picks the problem ones (a `js-error`, a rage or dead
  click, a checkout started and not finished, a practice session left before its third question, a first visit
  that leaves within 30 s) and reads those with PostHog's Replay Vision.
- Every typed field masked; no recording on Account, sign-in or checkout pages.
- The weekly analytics run (Project doc `claude/levlprep-ops-analytics.md`) pulls those recordings through the
  PostHog MCP and AI summaries and writes patterns in plain words, with counts, never single anecdotes.

### Surveys (one question, shown at most once per browser, never during a timed exam)

1. After a first practice session: "Was anything confusing?" (no, a little, yes + optional short text).
2. On leaving the Premium page without buying: "What stopped you?" (price, not sure it helps, just looking,
   other).
3. Day 7 for returning visitors: "What do you use LevlPrep for?" (class, AP exam, NREMT, other).
   Stopped 2026-12-14 (owner): the path setup asks the same thing, so read `path_made` by `use` (class, self,
   learn, cram, unsure) and course instead.

## How it is wired

- Script loaded lazily after first paint, never for webdriver or bot browsers, never for opted-out browsers
  (owner's browsers and `?notrack=1` already opt out).
- Sent through `api.levlprep.com/ingest` (Worker proxy, like Umami), so the same datacenter and crawler filter
  applies and ad blockers do not drop real students.
- Anonymous by default (`person_profiles: identified_only`). On sign-in, identify with the same hashed id Umami
  uses (`acct`, SHA-256 of `levlprep:` + user id). No names, emails or answers text.
- Privacy page updated in the same change (what PostHog records, masking, opt out).

## Owner steps

1. Create a free PostHog account (US cloud) with the LevlPrep Gmail; create a project "LevlPrep".
2. Paste the project key (public, safe in page code) and a personal read-only API key for Claude's reports where
   the other LevlPrep keys live.

## Status

- [x] Step 1 tracking check and page counter fix
- [x] Owner approves this plan (2026-12-13: "go ahead with setting everything up")
- [x] PostHog account (owner); connected to Claude (PostHog MCP). Project LevlPrep, id 815602, US cloud, Pacific
  time, authorized URL https://levlprep.com, recordings on (0.60, 3 s minimum, 30 days), surveys, heatmaps and
  dead clicks on
- [x] Wiring (PR, `claude/posthog`): `mountPostHog()` and `ph()` in `assets/analytics.js` (same gate as Umami, only
  on levlprep.com; `localStorage.levlprep_ph_test = '1'` turns it on elsewhere for testing), the first-party forward
  `posthogProxy()` in `worker/site/index.js`, `session-end` from the shared end card (`assets/course/study.js`),
  every Umami event and every answer also sent to PostHog, privacy page. Tested in headless Chrome under the pages'
  CSP: script, config, events, recordings and surveys all load from levlprep.com/ingest with no errors.
- [x] First weekly review (2026-12-14): the bot lists now also name Google-Safety (it opens every link in a new YouTube
  description), Meta's externalagent (the Dec 12 calculus spike) and Google Web Preview. The video tag counter
  (`track_ref`) and the Premium funnel counter (`count_premium_step`) skip automated browsers like the page counter
  does, and a blocked `/ingest/*` script is no longer filed as a site error (490 reports in a day).
  Still open: scrapers that send a normal Chrome 148 to 150 agent are not caught in the browser, so the Supabase
  counters stay too high (Dec 14: 791 page views against about 80 in PostHog). Read people from Umami and PostHog,
  which go through the Worker's datacenter filter; use Supabase for answers, accounts and sales.
- [ ] Remaining feature events in the list above (path, read toggle, cards, search, teacher) as each area is
      touched; autocapture covers clicks on them meanwhile
- [ ] Recording rules and surveys
- [ ] Weekly run reads PostHog
