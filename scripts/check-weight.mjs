/* A byte budget for the pages that matter.

   This site has argued carefully about weight before. Splitting the question
   bank in two took the first question on screen from 4467 ms to 2394 ms on a
   throttled connection; the two typefaces were pulled off Google's CDN to save
   a third-party round trip before first paint. Those were real decisions with
   measured results, and nothing defended them afterwards. The next commit that
   adds a 300 KB script to the shared header undoes the font work and nobody
   notices, because a page that got slower still looks exactly the same.

   So: what a page costs on arrival, against a number written down.

   WHAT IS COUNTED
   ---------------
   The HTML plus every same-origin stylesheet, script and font it references,
   gzipped, because that is what crosses the wire. Scripts count even though
   every one of them is deferred — deferred means "does not block the parser",
   not "free": it is still downloaded during load and still has to arrive
   before anything on the page responds.

   Not counted: images, which are decorative or lazy; and anything fetched
   later by JavaScript, which is a different budget and often a deliberate one.
   The 2.3 MB question bank is fetched after paint precisely so that it is not
   in this number, and folding it in here would erase the distinction that work
   was for.

   THREE BUCKETS, NOT ONE NUMBER
   -----------------------------
   Every page loads the same shell: theme.css, the two typefaces, account.js,
   site-chrome.js and the rest of /assets/. That is most of a first visit and
   nothing at all on every visit after, since it is one cache entry for the
   whole site. Counted into all fifteen page budgets it would put every page
   within a few KB of every other — exactly the resolution at which a
   page-specific regression disappears. So:

     site      /assets/**             shared by every page, both courses
     course    <course>/assets/**     shared by every page of one course
     page      the HTML, plus whatever is neither of those

   Each shell is budgeted once. Each page is budgeted on its own bytes, which
   is the number that actually moves when somebody adds something to it.

   THE NUMBERS ARE A RATCHET
   -------------------------
   Same rule as the answer-tell check in check-site.mjs: lower a budget when a
   page gets lighter, never raise one to make a build pass. Raising one is a
   decision to make the site slower — fine occasionally, and worth a sentence
   in the commit message saying why.

     node scripts/check-weight.mjs            report everything, pass or fail
     node scripts/check-weight.mjs --check    exit non-zero if over (CI)
*/
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const check = process.argv.includes('--check');

/* Measured, then rounded up by roughly a tenth. Not round numbers on purpose:
   a budget picked for looking tidy has slack built into it that nobody knows
   is there, and the first regression spends it silently.

   About 130 KB of the site shell is the two typefaces, which are woff2 and so
   already compressed — gzip does nothing to them and they are the floor this
   number cannot go below without dropping a weight or a character set. The
   rest, ~95 KB, is theme.css and the shared modules, and that is the part any
   commit can move. */
// AP® Human Geography's course shell budget (see its entry below): measured 77.1 KB in Phase 0.
const HUG_SHELL = 80;
const GEN_SHELL = 92;
const SHELL_BUDGETS = [
  /* The video lesson block's stylesheet and player (assets/video/), loaded
     only by pages that show a video; measured 3.5 KB. Thumbnails are images,
     not counted here, and load lazily from this site. */
  /* 4 -> 4.5 (course redesign r4, Part C): the preview strip at the top of a topic and its Close video; 4.2 KB. */
  ['assets/video', 4.5],
  /* The shared 3D body's engine, assets/body3d/viewer.js (2026-10-27, docs/tools-upgrade.md "3D anatomy"): moved
     out of nremt/assets when the A&P 3D anatomy tool began to share it, without its EMS content (now
     nremt/assets/body-content.js). Loaded only by the body map and the A&P tool. The model (3.3 MB) and three.js
     load on demand, as before, and are not counted. */
  /* Measured 14.8 KB (the old nremt/assets/body-viewer.js with its content was 26.5 KB). */
  /* 15 -> 16 (2026-10-27): landmark dots, so pulse points and other landmarks can be tapped on the model. */
  /* 16 -> 16.4 (tools v2 NREMT body map, 2026-11-18): viewer.js project(), flying() and the frame and hover events
     a card on the picture follows; measured 16.3 KB. */
  /* 16.4 -> 17 (the same tool, review round 1, 2026-11-19): project() points at the nearer of a pair (the kidneys)
     and offset() slides the view above a card docked on a phone; measured 16.8 KB. */
  /* 17 -> 19.2 (tools v2 A&P 3D anatomy, 2026-11-19, docs/tools-v2-anp-anatomy-3d-brief.md): the opt in fade (every
     change of look eases), selectFly and fadeOthers (with set()), the loading still that cross fades to the live body,
     settling(), project() of one piece and of the whole drawn box, and frame() with room and a side; measured 19.0 KB. */
  /* 19.2 -> 21 (the same tool, review round 1, 2026-11-19): selectOnTop (the named part drawn in a second pass over
     everything, taps there pick it, the ring on its own surface), ghostContext, hit(); measured 20.6 KB, with some
     headroom as the review asked. */
  ['assets/body3d', 21],
  /* The tools v2 kit, assets/course/tool-kit2.js and .css (docs/tools-v2-standard.md): loaded only by tools rebuilt to
     v2, so it is its own shell, not part of every course page's assets/course (review of the Lab practical, 2026-11-18).
     Measured 33.0 KB with K.spots (the explorers' named places, with its miss, card sizing and find-it mode: about
     5.5 KB). */
  /* 34 -> 34.6 (tools v2 A&P 3D anatomy, 2026-11-19): K.spots for 3D viewers (project, wait, the ring, a card's second
     line); measured 34.1 KB. */
  /* 34.6 -> 35 (tools v2 AP Psych brain map merged on top, 2026-11-24): K.spots under(), the part drawn under the
     finger; measured 34.6 KB with both. */
  /* 35 -> 36 (tools v2 Test yourself navigation review, 2026-12-07): the "More below" cue and the natural height
     Test yourself stage on phones (tools audit 2026-12, data hidden in the stage); measured 35.5 KB. 35.8 KB with the
     "Question below" cue on phones and tablets (nav fix recheck, 2026-12-16). */
  ['assets/course/kit2', 36.5], // 36 -> 36.5: the plain sentence (K.cause().say) and Play that keeps its own place; measured 36.3
  /* A&P Predict the change's Explore, tools/predict-explore.js and .css (docs/tools-v2-anp-predict-brief.md): loaded only
     by that tool's page (its landing), so it is its own shell, not part of every A&P page's (review round 1). Four drawn
     body systems and the chain engine. Measured 32.8 KB in review round 1; 33.3 KB after recheck 1 (the adaptive ambient rate, the keep-out for the "before" word, arrows held until the shown number moves). */
  ['anatomy-physiology/predict-explore', 34],
  /* NREMT scenario simulator, tools v2 Explore (nremt/assets/scenario-explore.js and .css): its own shell, loaded only
     by scenario-sim.html. Measured 35.3 KB (the drawn settings, five patient figures' clothes, faces and care). */
  /* 41.4 -> 48 (tools v2 depth round, 2026-12-16): scenario-vary.js, a different patient on every start of each of the
     25 calls (age bands, vitals cutoffs, the words each call may add), counted here as it loads only on this page;
     measured 47.6 KB. Premium page only; no other page pays for it. */
  ['nremt/scenario-explore', 48], // 36 -> 41.4 (rechecks 1 to 3; measured 41.1; recheck 3 added the profile face, the call's pose fetched before its opening and the repeated-word filter): postures drawn from posed figures (side, seated: the seat, the turned face), laid flat then up, the newborn after a birth, the 3:1 sequence. The posed figures themselves (body-figs/pose.js and its images) load on demand, like case.js
  /* The NREMT v2 shared pieces: nremt-kit2.js (the adapter) and patient-draw.js (the drawn patient, review round 1 of the
     scenario simulator). Measured 6.1 KB. */
  /* 6.2 -> 14.5 (tools v2 formulary and reference cards, 2026-12-23): emt-figure.js (the drawn patient on the
     stretcher, from the rendered figures, with clothes, hair, the shared face and the states) and case-round.js (a
     round of generated cases in Test yourself) are shared NREMT v2 pieces too; measured 13.9 KB. */
  ['nremt/kit2', 14.5],
  /* NREMT formulary and reference cards, tools v2 Explore and their generated cases (formulary-gen.js and
     formulary-v2.js; ref-gen.js and ref-v2.js): each loads only on its own page, so each is its own shell, as the
     scenario simulator's is. Measured 24.9 KB and 26.9 KB (2026-12-23). Review fixes the same day: 25.5 -> 26.3 (a
     glucose hold case, give-worded wrong choices, same-drug dose choices, the sheet and the nosebleed; measured 25.7)
     and 27.5 -> 30.6 (vitals against two charts, even key places, a fourth stroke story, the GCS scale at 1440, the
     drawn arms and the redrawn newborn; measured 30.0). */
  ['nremt/formulary-v2', 26.3],
  ['nremt/ref-v2', 30.6],
  /* 249 -> 253 for cross-device sync (audit 2026-10, Fix-first 5). A sync
     used to replace whole namespaces and pull only on sign-in, so two signed-in
     devices erased each other's progress. account.js now carries a per-key
     three-way merge, conditional writes with retry, pull on load and focus,
     and failure reporting; the merge rules moved there from
     progress-backup.js (-0.8 KB) so a restore and a sync share one copy.
     Measured 252.0 KB. */
  /* +1 (so 253 -> 254 after the merge) for the October 2026 security audit: premium.js now checks
     the signed-in user before trusting a cached pass and reports failed
     refreshes, and site-chrome.js shows the service worker's new-version
     toast (together about 1.1 KB gzipped, after trimming their comments). */
  /* 254 -> 254.5 for the free-vs-Premium pass (audit 2026-10, W2): the purchase
     dialog now shows Pass-or-extend's conditions next to the price instead of
     behind a link, and links the pricing page (about 0.15 KB gzipped). */
  /* 254.5 -> 260 for the UX and accessibility pass (audit 2026-10, W7). On
     every page: one shared header for course and site pages with the phone
     menu and 44px targets, the "/" search overlay, the More sheet's inert
     handling, footers lifted out of main, the tutor's dialog semantics,
     right/wrong marks, dark-mode scrims and contrast, reserved space against
     layout shift, two elevation tokens (site-chrome.js, theme.css, tutor.js,
     motion.js, account.js, about 4.7 KB gzipped). Measured 259.2 KB.
     260 -> 260.5 for the follow-up: the one breadcrumb component and the
     written monospace/arrow rule with its --disclose token. Measured 260.1 KB. */
  /* 260.5 -> 279 is a change of ruler, not of weight (audit 2026-10, W8). The
     shell now also counts the scripts site-chrome.js mounts on every page
     (motion, reminders, announcer, analytics and the assistant's button),
     16.6 KB that were always downloaded and never measured. In the same pass
     two every-page downloads left: the assistant itself (assets/tutor.js,
     23 KB) now loads on the first reach for its button, and the Supabase SDK
     (about 45 KB from jsDelivr, never counted here) loads only for a stored
     session or the sign-in dialog. Measured the old way, the shell would be
     about 298 KB plus the SDK; it is 277.2 KB. account.js grew 0.6 KB for the
     lazy SDK and the plain-fetch page counter. */
  /* 279 -> 280 for the engagement pass (2026-10, docs/engagement-plan.md):
     the share button and streak toast in motion.js, LevlLazy/LevlNextStep in
     site-chrome.js (share, milestones, next-step and cross-course themselves
     load on demand, outside the shell), the ?ref= capture in analytics.js and
     the end-screen styles in theme.css. About 2.1 KB, 0.3 KB of it won back by
     trimming comments. Measured 279.9 KB. */
  /* 280 -> 281 for registering AP® Biology (docs/apbio-spec.md, 0.5): the
     fourth course in every generated course list, premium.js's fixed-date
     pass and per-course on-sale switch, and the URL-safe course key.
     Measured 281.4 KB with the engagement pass. */
  /* 282 -> 283 for registering AP® Chemistry (docs/apchem-spec.md, Phase 0):
     the fifth course in every generated course list, its premium.js entry and
     the theme tint. Measured 281.9 KB (from 281.4). */
  /* 283 -> 283.5 (2026-10-10): account.js pendingUserId/settled and the premium.js guard that stop the
     Premium reload loop (a signed-in member's page rendered locked, unlocked and reloaded forever). */
  /* 283.5 -> 287 (2026-10-11): the one-step checkout sign-in (account.js checkout and code modes,
     premium.js pending-buy resume and courseOfPass) and video link tracking (analytics.js attributedRef,
     account.js trackRef, premium.js crediting each funnel step). Measured 286.5 KB; 0 sales on 1,150
     paywall views made the checkout path worth the bytes. */
  /* 287 -> 288 for registering AP® Physics 1 (docs/apphys-spec.md, Phase 0):
     the sixth course in every generated course list, its premium.js entry,
     ranks, tutor starters, search source and the theme tint. Measured 287.0 KB
     (from 286.6). */
  /* 288 -> 288.5 for registering AP® Calculus AB (docs/apcalc-spec.md, Phase 0):
     the seventh course in every generated course list, its premium.js entry,
     ranks, tutor starters, search source and the theme tint. Measured 287.9 KB
     (from 287.0 with the AP® Physics 1 launch changes). */
  /* 288.5 -> 290 for the 2026-10-17 polish (A and B together measured 289.5 KB) (docs/polish-2026-10-17.md, A9 to
     A11): the assistant button docked in the phone header instead of over the
     text, the course footers' gutter, and the hub cards' course tints shared
     from the course tint rules. Measured 288.8 KB after trimming, with B on top below. */
  /* plus (polish 2026-10-17, B): the still "+N XP" chip for reduced
     motion, the folded "units not started" group and inline row actions in
     the shared dashboard. Measured 288.8 KB on its own. */
  /* plus AP® Statistics' registration (Phase 0, measured 289.0 KB alone, from 288.4). */
  /* 291 -> 296.5 for the analytics depth work (docs/analytics-plan.md, 2026-10-20): analytics.js now
     filters automation and the owner, works out the first-touch source, batches anonymous answer tallies and
     reports exams left halfway (+4.3 KB, comments cut). The per-page measurements and the one-time survey
     card were moved out to LevlLazy modules loaded after idle, so they are not in this number.
     Measured 296.0 KB. */
  /* 296.5 -> 297.5 for registering AP® Environmental Science (docs/apenv-spec.md, Phase 0): the ninth course in
     every generated course list, its premium.js entry, ranks, tutor starters and loader, search source, exam date
     and the theme tint (+1.0 KB measured alone). */
  /* 297.5 -> 330.5 for the site redesign (docs/site-redesign.md, owner 2026-10-25): the two display faces now at
     the end of assets/fonts/fonts.css so every page can use them, Inter 800-900 and Kalam 700, cut to latin
     (20.5 KB and 12.5 KB of woff2, which gzip cannot shrink). They carry the channel look's headlines; body text
     stays Nunito, and font-display: optional means a face that is late is skipped, never waited for.
     Measured 330.0 KB. */
  /* 330.5 -> 332 for redesign round 2 step 1 (docs/site-redesign.md): theme.css section 9, the shared
     channel look every page now uses (grid ground, ring cards, display headlines, .tone/.hand helpers, the
     new top bar, tabs and footer) in place of each page restyling itself. Measured 331.7 KB. */
  /* 332 -> 333 when all six round 2 steps are combined: the steps' own additions (study.css session look,
     quick-answer.css) land in the same shared assets bucket. Measured 332.1 KB. */
  /* 333 -> 334 for the price presentation (PR #85, owner 2026-10-25): per-day prices, the never-renews and
     refund line and the competitor comparison in assets/premium.js. Measured 333.4 KB. */
  /* 334 -> 335 for registering AP® Psychology (docs/appsych-spec.md, Phase 0): the tenth course in every
     generated course list, its premium.js entry, ranks, tutor starters and loader, search source, exam date
     and the theme tint (+1.0 KB measured: 334.4 KB). */
  /* 335 -> 338 for the Free vs Premium table (owner 2026-10-28, docs/trust-conversion-plan.md): each course's
     comparison rows, the table and direct-checkout code in assets/premium.js and the table styles in
     theme.css, so the dialog on every page shows the same table as premium.html (+2.8 KB measured). */
  /* 338 -> 340 for Invite friends (owner 2026-10-29, docs/invites.md): assets/invite.js (lazy, loaded only after
     a good session, on the account page, or for a signed-in visitor with invite work), the invite code in
     share.js and the r= capture in account.js (+1.1 KB measured: 339.1 KB). */
  /* 340 -> 341 for registering AP® Precalculus (docs/apprecalc-spec.md, Phase 0): the eleventh course in
     every generated course list, its premium.js entry, ranks, tutor starters and loader, search source, exam
     date, the theme tint and the shared selector twins (+1.1 KB in those files; the shell measured 339.7 KB, its largest page load). */
  /* 341 -> 342 for registering AP® Macroeconomics (docs/apmacro-spec.md, Phase 0): the thirteenth course in
     every generated course list, its premium.js entry, ranks, tutor starters and loader, search source, exam
     date, the theme tint and the shared selector twins (measured 340.9 KB with it; 342 keeps the usual margin). */
  /* 342 -> 342.5 for the guided study path (docs/guided-path.md, owner 2026-11-03): the Path tab, its icon and
     the loader in site-chrome.js (+0.2 KB, comments cut). path.js, path.css and the path data load later and
     only on course pages, so they are not in this number. */
  /* 342.5 -> 342.8 (consistency audit 2026-11): the four fix batches combined (shared footer links, path load on
     the textbook, Sign in wording, the allowance string). Measured 342.6 KB. */
  /* 342.8 -> 346.5 (course redesign r4, docs/course-redesign-r4.md): five tabs and the settings menu in
     site-chrome.js (Part A) plus the shared practice-panel and learn helpers loaded by every course page.
     Measured 346.1 KB. */
  /* 346.5 -> 346.9 (Practice v2, 2026-11-06): exam-date.js exports write for the panel's Exam date row and
     every course practice page loads it; measured 346.7. */
  /* 346.9 -> 347.1 (cram plan to Home, 2026-11-06): site-chrome.js lights Home on the cram page; measured 346.9. */
  /* 347.1 -> 347.6 (sounds and dark mode in the username menu, owner 2026-11-07): account.js and theme.css. */
  /* 347.6 -> 348.4 (free limits on the account, owner 2026-11-08, docs/premium-vault.md): premium.js reports and
     reads back the daily questions and free exams of a signed-in free user. Measured 348.1 KB. */
  /* 348.4 -> 349 for registering AP® Microeconomics (docs/apmicro-spec.md, Phase 0): the fourteenth course in
     every generated course list, its premium.js entry, ranks, tutor starters and loader, search source, exam
     date, the theme tint and the shared selector twins (measured 348.7 KB with it).
     349 -> 349.8 for registering AP® Human Geography (docs/aphug-spec.md, Phase 0), the fifteenth course, the
     same lists again (measured 349.3 KB with both). */
  /* 349.8 -> 352 (reminders offered in every course, owner 2026-11-10, docs/reminders.md): reminders.js reads what
     is due in every course, offers email where push cannot work and asks once after a new account. Measured 350.8 KB
     with fourteen courses; with AP® Human Geography in its course list as well, see the launch log. */
  /* 352 -> 353.5 (the daily limit card, owner 2026-11-13, docs/trust-conversion-plan.md): limitCard() in premium.js
     and its .premium-limit styles in theme.css, plus the --gold token. The old card's score and tomorrow lines were
     removed. Measured 353.2 KB.
     353.5 -> 353.8 (Progress and Profile, owner 2026-11-13, docs/progress-profile.md): assets/profile.js (loaded
     only by profile.html, but every file in /assets counts here) and the Profile entry in both menus. Measured 353.5 KB. */
  /* 353.8 -> 354.3 (Profile v2, owner 2026-11-23, docs/progress-profile.md): assets/profile-badges.js, the badge sets and
     their drawn art (loaded only by profile.html, but every file in /assets counts here). */
  /* 354.3 -> 354.6 (owner 2026-12-02, docs/teacher-classes.md "Round two"): premium.js has() honours class work assigned
     during a teacher's trial until its due date, and openCheckoutUrl puts the Class Premium checkout on the page. */
  /* 354.6 -> 355.2 (owner 2026-12-06, docs/page-switching.md): site-chrome.js adds hover prefetch and the
     loading bar shown after a slow click; theme.css the bar's style (+0.4 KB measured). */
  /* 355.2 -> 356.5 (owner 2026-12-11, docs/guided-path.md "Built"): the course path plan, mastery, pace and setup in
     path.js, path.css and hub.css. */
  /* 356.5 -> 358 (owner 2026-12-12, "for ranking you should be able drag them"): assets/drag-order.js, loaded only on the
     first press on a ranking item, and its 8-line loader in site-chrome.js. */
  /* 358 -> 361.5 (owner 2026-12-13, "go ahead with setting everything up"): the PostHog loader, ph() and the URL cleaning in
     assets/analytics.js (docs/tracking-plan.md). PostHog's own script loads after idle from /ingest and is not in the shell. */
  /* 361.5 -> 362.3 (owner 2026-12-14, docs/settings.md): the Settings page script (settings-page.js) and its menu row. */
  /* 362.3 -> 362.8 (2026-12-15, docs/path-run.md): the free allowance counts a question once, when it is checked
     (premium.js quota().open and the day's counted ids); measured 362.6. */
  /* 362.8 -> 363.3 for registering Genetics (docs/genetics-spec.md, Phase 0), the sixteenth course, hidden: its row in
     each course list, its Premium entry and its two color rules. Measured 363.2 KB. */
  /* 363.3 -> 364.2 (owner 2026-12-19, docs/premium-flow-2026-12.md): 3 days of Premium for a new account (premium.js
     startTrial and its one-line note), the simpler limit card with its invite line and styles; measured 364.0 KB. */
  /* 364.2 -> 364.8 (owner 2026-12-19): the header streak chip, design B (two-tone flame, "days", grey until studied
     today); measured 364.6 KB. */
  /* 366 -> 366.5 for registering General Chemistry, College Physics and Evolution (docs/college-science-courses.md):
     their rows in each shared course list and their color rules. Measured 366.9 KB live, with their Premium entries. */
  ['site', 371 /* 369 -> 371: the five courses of 2027-01-01 live, with their Premium entries (369.9 KB); */ /* 367 -> 369: five more college courses in the registry copies (367.9 KB) */], // Student test fixes (2026-12-23, docs/open-work.md).
  /* The shared course layer, assets/course/ (docs/course-shell.md): base.css
     on every course page, plus the glossary popups (glossary-tip.js) on every
     reading page and the glossary page's script and styles there. Counted on
     its own because only course pages load it. Measured 10.5 KB with the
     glossary work (W-A). 14 -> 17 once book.css, study.css/js and hub.css/js
     joined it (W-B, W-C, W-D), each replacing four per-course copies; the
     /assets every-page ruler stayed under its old 282. Measured 16.0 KB.
     17 -> 19.5 (calm tools P1, docs/tools-calm.md): tool pages also load the shared Tool Studio (tool-studio.css/js, about 3.4 KB); an A&P tool page measured 19.4 KB.
     19.5 -> 20.5 (calm tools shared fixes): the Tool Studio took over the courses' workarounds (stepper without done,
     one mode listener, closed-<details> focus trap, footer as a group in About, slim bar and back/All tools options);
     the ochem and AP Chem copies left their own shells. Measured 20.0 KB.
     20.5 -> 21.5 (calm tools student tests): hint placement that keeps off the bar and caption, the sticky
     primary row, the stepper's Next tone and focus rules, one-line pills, segment contrast. Only tool pages
     load tool-studio.*; other course pages do not pay for it. Measured 21.2 KB. */
  /* 21.5 -> 22 (honest labels, docs/tools-calm.md): the named second-tab button in the dock. */
  // 22 -> 25.5 (2026-10-13): Tool Studio phone layout and the Enlarge view (docs/tools-calm.md, "Phones").
  // 25.5 -> 26 (polish 2026-10-17): flags.js (D1) and the hint that sits inside a big answer box
  // instead of over the question text (justification trainers). Measured 25.5 KB.
  // 26 -> 35 (redesign round 3, docs/site-redesign.md): r3.css, the shared round 3 system (course homes, B1), and
  // r3-inner.css and r3-db.js (exams, progress, exam day, unit tests, B3; r3-db.js retired 2026-10-27 with the five-question dashboard), r3-tools.css (tools hubs, tool page bands, free-response, cram and teachers pages, B5). Each loads only on the
  // round 3 pages that use it. Measured 34.5 KB with all five steps combined.
  /* 35 -> 36 for the fixes after round 3 went live: tap-to-open questions, phone card stacking, the textbook
     Contents panel and the progress page column fit. Measured 35.2 KB. */
  /* 36 -> 39.6 for the consistency pass (docs/consistency-audit-2026-11.md): C1-C7 (the Tool Studio's lock screen
     around a course's Premium card, Start over in every tool's menu, hint bubbles that keep off every control, the
     12 px phone floor, the strip kept free under Enlarge) plus B7/B8 (the shared end-of-session panel LevlStudy.end
     and keyboard legend in study.js and study.css, which replace three course-specific layouts). */
  /* 39.6 -> 40.9 (course redesign r4): path.js now renders the course home (Part B). Measured 40.6 KB. */
  /* 40.9 -> 41.9 (r4 gaps, 2026-11-05): practice-panel.js gains the A&P custom exam choices and Review by
     chapter (ochem) and domain (NREMT). Measured 41.6 KB. */
  /* 41.9 -> 45.3 (Practice v2, 2026-11-06): practice-panel.js draws every setting as its own row with the
     not-applicable reasons, the summary and sharing, and runs the question set and its clock; measured 45.0. */
  /* 45.3 -> 49.3 (Practice v3, 2026-11-06): practice-panel.js draws a 3-column grid per mode (tiles, the
     multi-unit drop-down, free-response and justify pickers by question, card types, cram plan, remembered
     settings) and practice-panel.css the tiles, grid and sticky bar; measured 49.0. */
  /* 49.3 -> 49.9 (Practice v4 B, 2026-11-06): practice-panel.js groups the settings and shows short lists as
     buttons, practice-panel.css the three columns and segmented choices; measured 49.6. */
  /* 49.9 -> 50.4 (cram plan to Home, phone Start bars, 2026-11-06): path.js cramLink and paintSticky, the Practice
     phone bar in practice-panel.js and .css; measured 50.2. */
  /* 50.4 -> 52.1 (end screen v2b, owner 2026-11-07): LevlStudy.topics and .bars plus their styles, shared by every course. */
  /* 52.1 -> 56.4 (score card v3, owner 2026-11-07): LevlStudy.end v3 and .cx-endp3 styles, measured on claude/score-card. */
  /* -> 57.0 (score card v3 on every mode, owner 2026-11-07): study.js and study.css plus card-loader.js. */
  /* -> 57.2 (overlap sweep 2026-11): the answer chip rules name Env Sci's, Macro's and Psychology's marks; measured 57.1 KB. */
  /* 57.2 -> 57.4 (same change): study.js wire() offers reminders after every score card; measured 57.3 KB. */
  /* 57.4 -> 57.7 (class assignments, owner 2026-11-23): practice-panel.js hides its settings while a teacher's
     assignment card is up and reads topics= for assigned practice; measured 57.5 KB. */
  /* 57.7 -> 58.1 (Review's Flagged source, owner 2026-12-12): practice-panel.js offers Due or Flagged in every
     course and runs flagged questions in place; measured 58.0 KB. */
  /* 58.1 -> 58.6 (owner 2026-12-13): NREMT and Org Chem path stops run themselves (path.js liteUrl and its chapter
     to topic-area map, practice-panel.js starting path-run in lite mode); measured 58.3 KB. */
  /* 58.6 -> 59.3 (owner 2026-12-19, docs/premium-flow-2026-12.md): the invite box in every score card (study.js
     inviteBox and .cx-inv) and the limit card at the end of a session; measured 59.1 KB. */
  /* 59.3 -> 61.2 (score card v5, design B, owner 2026-12-20, docs/score-card.md): the split board (level bar,
     mastery before and after, path stop chip) in study.js and study.css, after dropping the v3 and v4 card styles;
     measured 60.8 KB. */
  /* 61.2 -> 63.6 (same card, owner 2026-12-20 second pass): question numbers, the Missed and Flagged tabs, the
     badge check, one footer wording, and the path's queue of stops for "Next: <stop>"; measured 63.3 KB. */
  /* 63.6 -> 66.6 (student test fixes, owner 2026-12-23, docs/open-work.md): resume, full sets after the limit and exam cards in
     practice-panel.js, "I don't know" in study.js, the exam leave prompt in exam-save.js; measured 66.2 KB. The saved
     sets themselves are assets/open-work.js, loaded only when there is one. */
  ['assets/course', 66.6],
  /* 52.1 -> 56.6 (score card v3, 2026-11-07): study.js end() and the .cx-endp3 styles (56.4 measured before this
     branch), plus card-loader.js and the card's Tool Studio fixes for FRQ, justify and NREMT scenarios; measured 56.6. */
  /* 52.1 -> 56.5 (score card v3, owner 2026-11-07, docs/score-card.md): LevlStudy.end, miss and the .cx-endp3 styles; measured 56.4 KB. */
  /* 7 -> 11 for the NREMT flashcard deck: its page script,
     nremt/assets/flashcards-page.js (5.3 KB gzipped), loads only on
     flashcards.html but is counted here like every script in nremt/assets —
     the same place ochem's deck script is counted. No other NREMT page got
     heavier. */
  /* 11 -> 11.4: the flashcard deck's shared deck card and by-topic list (W-C). */
  /* 11.4 -> 16.5 (tools upgrade, U-NREMT-cases): the scenario simulator's live
     patient, nremt/assets/scenario-monitor.js (monitor, traces, tap-to-assess
     body; ~5 KB gzipped), loads only on scenario-sim.html, which makes that
     page the largest measure of this shell. The other new tool scripts
     (flow-build, formulary-cards, vitals-check, mnemonic-check) load only on
     their own pages and are smaller. */
  /* 16.5 -> 21 (visual polish 2026-10): the scenario sim's patient is the body
     map's own model rendered flat (body-figures.js loader 0.8 KB, scenario-monitor.js
     +2.2 KB; figure data and images fetched on demand), plus illustrated tool visuals
     drawn inline (bedside monitor traces, drug icons, age pictograms, phonocardiogram,
     about +1 KB). Re-measured after merging both. */
  /* 21 -> 22 (patient anatomy view, 2026-10): scenario-monitor.js +1.6 KB gzipped for the
     patient's short callouts (the word list that turns a case sentence into "Right thigh /
     Spurting bleed", the side-by-side callout layout) and the Front/Back toggle. Loads only on
     scenario-sim.html; the anatomy images are fetched on demand and not counted. */
  /* 22 -> 26.5 (calm tools P1, docs/tools-calm.md): the Tool Studio frame's NREMT side,
     nremt-studio.js/.css plus the tool's own studio/<slug>.css; measured 26.2 KB on scenario-sim.html. */
  /* 26.5 -> 27 when the five round 3 steps are combined (docs/site-redesign.md): the NREMT exam bar and band
     script (B3) and the tools band (B5) both land in the NREMT shell. Measured 26.5 KB. */
  /* 27 -> 28 (tool audit fixes 2026-10-27, branch fix-nremt-tools): the per-tool studio CSS grew (scenario picker
     chips and icons, the drawn flowchart shapes, the skill station flags, the formulary end summary) and the
     scenario monitor says "probe not on yet". Measured 27.2 KB on scenario-sim.html. The new reference-cards and
     search scripts load only on their own pages. */
  /* Held at 28 (tool fixes 2026-11-10, task nremt-weight): the simulator's care layer (care rules, pins that change,
     the pregnancy and the drawn gear, with their styles) is nremt/assets/scenario-care.js, fetched by the monitor when
     the first patient is shown, so it is not counted here. Measured 28.0 KB on scenario-sim.html. */
  /* 28 -> 28.3 (tool cleanup pass 3, 2026-11-11): scenario-sim.css styles "Check vitals" (the monitor waits at a
     call's opening) and the six-call picker's "All calls" button. Measured 28.2 KB on scenario-sim.html. */
  /* 28.3 -> 28.8 (tool frame F2, docs/tools-frame-notes/nremt.md): task heads, the stage dropdowns and finished
     cards in the tool CSS. Measured 28.5 KB. */
  /* 28.0 -> 28.5 (rendered patients, 2026-12-27, docs/scene-fx.md): body-figures.js places the rendered pictures; measured 28.3. */
  ['nremt', 28.5], // 28.8 -> 28.0 (tools v2 scenario sim recheck 1): the v2 shared pieces left this shell (nremt/kit2); measured 27.7
  /* 92 -> 96. This is a first-paint cost on EVERY ochem page, so it is worth
     saying what moved rather than just moving the number: the course went from
     64 topics to 83 across four new chapters, and three shared files grew with
     it — concepts.js (64 concepts to 84), curriculum.js (one entry per topic)
     and lesson-concepts.js (one entry per lesson). That is the shell doing its
     job rather than a regression.

     96 -> 108 across five chapters, and the growth is still proportional:
     the course went from 83 topics to 108, so concepts.js (84 -> 110),
     curriculum.js and lesson-concepts.js each gained twenty-five entries.
     About 1.4 KB gzipped per chapter, which is what a chapter of course map
     costs and is the number to check against the next time this is raised.
     Phase 3 is finished at this point, so the next raise should be treated
     as a question rather than a formality.

     108 -> 112, asked as a question rather than taken. Phase 4 deepens four
     existing chapters by two sections each, so this is eight topics, not a
     chapter — and it costs about the same 1.4 KB gzipped per pair that a
     chapter of course map cost above, because the per-topic content is the
     same three entries. The measured overrun at 112 topics was 0.8 KB, so 4
     KB covers the remaining three pairs with room to spare and this should
     be the last raise of Phase 4.

     112 -> 116, and the paragraph above was wrong. It predicted 4 KB would
     cover three more pairs; two pairs used it up and the third went 1.4 KB
     over. The error was in the per-pair figure, not the arithmetic: a pair
     costs closer to 1.8 KB than 1.4, because these eight concepts carry
     longer `teach` strings than the Phase 3 ones did — they are corrections
     to ideas the course already taught, so each has to say what the earlier
     statement got wrong as well as what is true. That is content doing its
     job, but it means per-topic cost is not the constant the earlier note
     assumed, and a future estimate should be measured rather than
     extrapolated.

     This is the last raise in the phase because the phase is finished at 116
     topics, not because the headroom is comfortable. The next chapter that
     lands should take the teach-string saving instead: moving those strings
     to a fetched file roughly halves concepts.js, at the cost of one request
     on the pages that actually surface a teach block, and it is worth more
     now than when it was first noted because the strings have grown.

     116 -> 102, DOWN, because the teach-string saving above was taken. The
     118 `teach` strings now live in ochem/assets/concept-teach.json and are
     fetched by session-runner.js on the two pages that render one, so
     concepts.js went from 113 KB to 54 KB on disk and the shell measured
     92.8 KB gzipped afterwards. The budget is a ratchet, so it follows the
     measurement down: 102 is that number plus the same tenth of headroom
     every other budget here carries. The next chapter costs what it costs
     without the prose — nearer 1 KB gzipped than the 1.8 measured above.

     The remaining obvious saving, if one is ever needed, is that
     ochem/index.html loads lesson-concepts.js for one call in ochem-home.js;
     splitting that call out would take 4.4 KB off the home page, though not
     off this number, since the lessons still load the file. */
  /* 102 -> 103, and this one is small enough to be worth stating plainly
     rather than absorbing. Practice questions can now carry a structure
     drawn above the stem, and the machinery for that lands in two shared
     files: a `register` hook in molecules.js so a second record file can
     join the same lookup table, and the .q-molecule sizing rules in
     ochem.css. Together they measured 0.5 KB gzipped, which put the shell
     0.1 KB over a budget that had 0.4 KB of headroom. The records
     themselves are NOT here — they are in question-molecules.js, which only
     practice.html and review.html load and which has its own line in the
     data budgets below. So this raise buys the hook, not the content, and
     the content cannot come back to this number later. */
  /* 103 -> 104 for the flashcard deck, and only for the part of it that has
     to be on every ochem page: the sync merge for its schedule and the XP rule
     in ochem-xp.js. The merge cannot live on the deck page alone — an account
     push replaces the whole 'ochem' bucket with what the current page
     registered, so a key only the deck page knew about would be deleted from
     the account by the next sync from any lesson. Measured 103.2 KB after the
     comments were cut down; the deck itself (page script, scheduler, cards)
     is on flashcards.html's own lines below, not here. */
  /* 104 -> 105 for two tetrahedral intermediates in molecules.js. The
     acyl-substitution and Claisen mechanism pages drew their collapse step
     on the starting materials, because no intermediate existed to draw it
     on; a student was asked to eject a leaving group from a molecule that
     had no bond to it. The records live in the shared library because the
     mechanism pages look molecules up there. Measured 104.5 KB. */
  /* 105 -> 106 for the readability pass, which is the one thing here that
     grows by chapter. Every rewritten lesson gains steps (8 became 10 to 14,
     because a term is now taught in its own step before a question uses it),
     and lesson-concepts.js maps each graded step to its concepts, so the map
     grows with the lessons. Stale comments were already cut from that file
     once to stay under 105; it measured 105.0 KB with ¹H NMR mapped and two
     Spectroscopy lessons still to come. Five chapters remain after this one,
     at roughly 0.1 KB each. If it needs to move again before the pass ends,
     take the saving noted above (lesson-concepts.js out of ochem/index.html)
     or move the map to a fetched file, rather than raising again. */
  /* 108 -> 110.5 (audit 2026-10, W7): keyboard access for every hand-drawn
     clickable atom (ochem-nav.js), hit areas on practice atoms, the phone
     lesson rail and reserved card space (ochem.css), rail labels from step
     titles (step-back.js). Measured 109.9 KB. */
  /* 110.5 -> 111: shared classes in session-runner.js and the free line (W-C). */
  /* 111 -> 112: atomic masses in periodic-table.js (also loaded by AP Chemistry). */
  /* 112 -> 113 (visual polish): molecules.js places lone pairs between bonds,
     draws swept arrowheads on the curve tangent and trims bonds to the label
     for the textbook-style tool structures. Measured 112.5 KB. */
  /* 113 -> 115 (tool audit 2026-10): the shared renderer draws skeletal rings,
     charge badges and 26-unit bond tap bands, and chem-core gains the H-label
     convention and destinations() for the arrow pulse. Comments were trimmed
     first. Measured 114.5 KB. */
  /* 115 -> 115.5 (tools v2 release 2026-11-30): main's latest changes plus the
     tools v2 frame together measure 115.1 KB. */
  ['ochem', 115.5],
  /* The A&P course runtime (anp-core, questions, nav, glossary tooltips,
     anp.css) plus whichever app or tool script the page loads. Measured
     37.3 KB at the Phase 1 pilot. 44 -> 46 (audit 2026-10): the lazy bank
     (index first, chapters on demand, explanations after the answer) adds
     about 1.5 KB to the exams page's scripts and saves up to 4 MB of bank
     fetches on Practice, Review and Exams. */
  /* 46 -> 46.5 (audit 2026-10, W8): anp-questions.js wraps a figure
     question's image in <picture> with its AVIF copies (0.2 KB gzipped), which
     saves a phone roughly 60% of each figure's bytes. */
  /* 46.5 -> 47.5 (tools upgrade P1-A&P, 2026-10): every tool page loads the
     shared tools/tool-kit.js and .css (item picker, Keep going strip, body
     map label list), about 4 KB gzipped; the lab practical page, the
     heaviest, measured 46.8 KB. */
  /* 47.5 -> 48 (visual polish 2026-10): the 3D button's body icon and the shared illustration code; measured 47.7 KB. */
  /* 48 -> 49.5 (simplify pass 2026-10): the shared first-step line, segmented mode switch and Why? / More options disclosures in tool-kit.js/.css; lab practical measured 49.3 KB. */
  /* 49.5 -> 53.5 (calm tools P1, docs/tools-calm-notes/anp.md): each tool's Tool Studio arrangement and AnpToolKit.studio; lab practical measured 53.1 KB. */
  /* 53.5 -> 54 (honest labels): per-tool names for the second tab. */
  /* 54 -> 56 (tool audit fixes 2026-10-27): the pathway tracer draws every pathway as a map with a small
     icon per kind of step (30 icons) and its drills place steps on it; measured 54.8 KB on the heaviest page.
     The 3D anatomy tool (same day) measured 54.1 KB, inside this. */
  /* 56 -> 56.4 (teacher classes, other courses, 2026-11-04): the answer-pick line in anp-questions.js and the exam
     history and picks exams.js writes for a class (docs/teacher-classes.md). Measured 56.1 KB. */
  /* 56.4 -> 57.5 (tool redesign 2026-11, docs/tool-review/done/anp-redesign.md): the pathway tracer and Predict the
     change load tools/scene.js and .css, the figure plates with numbered pins, route, token and callout. Measured 56.8 KB. */
  /* 56.4 -> 57.5 (tool review 2026-11): the lab practical opens a tall figure fitted to the width and
     puts the first-run ring on a label with room; the pixel work (leader lines, drawn extent) is in
     tools/lab-fit.js, and the new calculator and loop pictures in calc-art.js and loop-scenes.js, all
     loaded on first use. Lab practical measured 57.2 KB. */
  /* 57.5 -> 58 (tools pass 3, docs/tool-review/pass3/anatomy-physiology.md): Predict's whole dial names and larger
     dials without a figure, the chain diagram taking the run feed's place. The lab practical's view split and the
     leader-line work sit in tools/lab-fit.js (first use). Predict measured 57.7 KB. */
  /* 58 -> 60 (tool frame F2, docs/tools-frame-notes/anp.md): the chooser as a stage dropdown with Search all, the
     finished cards in four tools. Measured 59.6 KB. */
  /* 60 -> 61 (tools v2, docs/tools-v2-anp-graphs-brief.md): the Graphs tool's five drawn Explore screens
     (tools/graphs-explore.js and .css, 24 KB gzipped) beside the old engine it keeps for Test yourself. Measured 60.3 KB. */
  /* 61 -> 68 (tools v2, docs/tools-v2-anp-lab-practical-brief.md): the Lab practical's Explore (tools/lab-explore.js
     and .css, 6.7 KB gzipped) beside the old engine it keeps for Test yourself (1.6 KB more in lab-practical.js).
     Measured 67.4 KB; 68.7 KB after review round 1 (blank picture taps, the fade order on a tab change). */
  /* 69 -> 70 (new user audit fixes 2026-12, docs/tools-v2-audit-2026-12.md sections 1, 11, 13, 17): sure finger taps
     on the pathway and lab figures (AnpToolKit.tapPick; the loupe itself is tools/loupe.js, loaded on first use), Test
     yourself opening on its test, plain words for the blank label boxes. Lab practical measured 69.9 KB. */
  /* 70.3 -> 71.8 (picture questions side by side, owner 2027-01-02, spec decision 110): the layout in anp.css and the
     enlarged picture in anp-questions.js. Lab practical measured 71.6 KB. */
  ['anatomy-physiology', 71.8], // Tools v2 release merge (2026-12-23): main's student-test fixes plus the tools branch together measured just over (under 0.05 KB); +0.3 KB headroom
  /* AP® Biology (bio/, a fork of the A&P runtime): bio-core, questions, nav,
     glossary tooltips, bio.css, the generated curriculum, plus the app script
     a page loads (exams.js, the largest, with pages.css and frq-kit.js).
     Measured 45.5 KB on the exams page before any unit was published;
     A&P's 46.5 is the reference. */
  ['bio', 50],
  /* AP® Chemistry (chem/, a fork of the AP® Biology runtime, with the
     numeric grader for units and significant figures). Bio's 50 is the
     reference. Raised 50 -> 52 at publish (2026-10-06): with all nine units
     and the math chapter out, the generated chem-curriculum.js lists every
     topic as live and the exams page's shell measured 50.2 KB; the extra is
     course data, not code. */
  ['chem', 53.4], // Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): about 0.1 KB. Forgiving units in chem-questions.js (tools v2, units-sig-figs, 2026-11-18: g/ml, per, KJ, atmospheres, a stray full stop): the shell measured 52.7 KB before and 53.1 KB after (0.4 KB more), so the budget rises 0.4 KB, 52.8 to 53.2
  /* AP® Physics 1 (physics/, a fork of the AP® Chemistry runtime). Before
     any unit is published; Chemistry's 52 is the reference. */
  /* 52 -> 52.2 (consistency audit 2026-11): the shared end panel call and the exam-day reference cards. Measured
     52.0 KB. */
  /* +0.3 (teacher classes v2 A2, 2026-11-04): the ?la= hooks in practice.js and exams.js that hand a class
     assignment to the lazy assets/class/class-run.js (docs/teacher-classes.md). */
  ['physics', 53.5], // Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Calculus AB (calculus/, a fork of the AP® Physics 1 runtime), plus
     the math layer every question page loads: the expression parser
     (calc-expr.js) and the TeX-to-MathML renderer (calc-math.js), 13.8 KB
     gzipped together, which replace a math library several times their
     size; tool pages add the plot helper (6.5 KB). Physics' 52 is the
     reference; measured 66.0 KB on the exams page before any unit is
     published. 67 -> 68 at launch (docs/apcalc-spec.md decision 12): the
     curriculum with every topic live and calc-math.js breaking long inline
     chains at "=" for phones; measured 67.5 KB.
     68 -> 68.5 (polish 2026-10-17, D1): the flag hook in calc-questions.js and the
     Flagged practice mode and exam flag list; measured 68.1 KB.
     68.5 -> 69.5 for AP® Calculus BC (docs/apcalcbc-spec.md, Phase 0): BC pages run this same
     runtime, so each file reads its course from window.ApCalcCourse (key, name, id prefixes, FRQ
     types, no band or score link) and the question engine calls BC's interval grader; the grader
     itself is BC's own file (calculus-bc/assets/cbc-interval.js). Measured 69.4 KB.
     69.5 -> 69.7 (BC integration pass, 2026-10-31): the small-value guard in calc-questions.js
     (below 0.005 a decimal must be right to three significant digits, BC only); measured 69.5 KB. */
  /* 69.7 -> 70.3 (consistency audit 2026-11): the end panel call, Retry and review links in Review, the exam-day
     reference cards (D16) in exams.js, and calc-core.js calling the milestones check after a lesson (D4). */
  /* +0.3 (teacher classes v2 A2, 2026-11-04): the ?la= hooks in practice.js and exams.js that hand a class
     assignment to the lazy assets/class/class-run.js (docs/teacher-classes.md). */
  ['calculus', 71.6], // Student test fixes (2026-12-23, docs/open-work.md). Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Statistics (statistics/, a fork of the AP® Calculus AB runtime),
     plus what every statistics question page needs (docs/apstat-spec.md
     section 7): the distributions library (stat-dist.js, 6.4 KB gzipped:
     normal, t, chi-square, binomial, every test and interval the course
     uses, accurate to 1e-12, in place of a statistics library), the graders
     for numeric kinds, intervals and conclusions (stat-grade.js, 4.2 KB),
     and the statistics input in the parser and the engine (3.6 KB).
     Calculus' 68 is the reference; measured 80.9 KB on the exams page before
     any unit is published. 82 -> 83 for the launch (docs/apstat-spec.md
     decision 15): the flag hook and Flagged mode (as calculus' 68 -> 68.5),
     the setup value step and the tiny p-value wording; measured 82.6 KB.
     83 -> 83.2: the answer-pick line for teacher classes (docs/teacher-classes.md), one line in every AP® renderer. */
  /* 83.2 -> 83.5 (consistency audit 2026-11): the same end panel and reference cards. Measured 83.2 KB. */
  /* +0.3 (teacher classes v2 A2, 2026-11-04): the ?la= hooks in practice.js and exams.js that hand a class
     assignment to the lazy assets/class/class-run.js (docs/teacher-classes.md). */
  ['statistics', 84.7], // Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Environmental Science (environmental-science/, a fork of the AP®
     Statistics runtime, docs/apenv-spec.md decision 1): the calculation
     recipes (env-calc.js) in place of the distributions library, and the
     unit-aware graders (env-grade.js: numbers with units and scale words,
     the named slips, the "Make it specific" slots and hints). Measured on
     the exams page before any unit is published: 82.2 KB, against
     Statistics' 82.7 (the recipes are smaller than the distributions).
     83 -> 85.5 at the launch (docs/apenv-spec.md decision 12): Phase 3 and the
     reviews grew the unit parser and normaliser (seconds, ng, kL, °C, metric
     tons, compound divisors, "per", scale words; decision 11) and the shell
     carries all nine published units; measured 85.0 KB. */
  /* +0.3 (teacher classes v2 A2, 2026-11-04): the ?la= hooks in practice.js and exams.js that hand a class
     assignment to the lazy assets/class/class-run.js (docs/teacher-classes.md). */
  /* 85.8 -> 86 (consistency audit 2026-11 with teacher classes v2): end panel, reference cards and the ?la= hooks. */
  ['environmental-science', 87.3], // Student test fixes (2026-12-23, docs/open-work.md). Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Psychology (psychology/, a fork of the AP® Environmental Science
     runtime, docs/appsych-spec.md decision 1): ApPsychStats (psy-stats.js,
     descriptive statistics and the normal curve) in place of the calculation
     recipes, and no setup parser (psy-expr.js is gone: no calculator, no
     typed setups). Environmental Science's 85.5 is the reference until it is
     measured in Phase 0. */
  ['psychology', 85.5],
  /* AP® Precalculus (precalculus/, a fork of the AP® Calculus AB runtime,
     docs/apprecalc-spec.md decision 1): the same math layer (pcalc-expr.js,
     domain-aware for logs and inverse trig, and pcalc-math.js), no score
     calculator, the "Make it specific" builder carried from AP® Psychology.
     Calculus' 68.5 was the reference before any unit was published.
     68.5 -> 71.5 at the launch (docs/apprecalc-spec.md decision 20): the
     curriculum now lists all five chapters, and Phases 3-4 added form-aware
     expr grading (decision 15), the exam config and the "Make it specific"
     builder; measured 70.9 KB. */
  ['precalculus', 72.8], // Tools v2 release merge (2026-12-23): main's student-test fixes plus the tools branch together measured just over (under 0.05 KB); +0.3 KB headroom. Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Calculus BC (calculus-bc/, docs/apcalcbc-architecture.md): its own files only, the
     curriculum, the accent (cbc.css) and the interval grader (cbc-interval.js); the runtime it
     runs is AB's and counts in the calculus shell above. Measured 8.1 KB before any unit is published
     (the curriculum lists all 121 topics already); 10 leaves room for the built flags. */
  ['calculus-bc', 10],
  /* AP® Macroeconomics (macroeconomics/, a fork of the AP® Psychology runtime,
     docs/apmacro-spec.md decision 1): ApMacroCalc (mac-calc.js) in place of
     ApPsychStats, the graph model and renderer (mac-graph.js, every graph
     item and FRQ graph part) and its grader in mac-grade.js. Measured 81.5 KB
     in Phase 0 before any unit is published (AP® Psychology's 69.2 plus the
     graph module); 83 left room for the built curriculum. Raised to 89 at
     integration (2026-11-03): the builders' renderer work (labels, arrows,
     axis marks, key.alt) and the integrator's (straight PPC, point names,
     label placement, keyResponse) took mac-graph.js from 9.6 to 14.5 KB
     gzipped; measured 87.1, with the same room for the curriculum. */
  /* +0.3 (teacher classes v2 A2, 2026-11-04): the ?la= hooks in practice.js and exams.js that hand a class
     assignment to the lazy assets/class/class-run.js (docs/teacher-classes.md). */
  ['macroeconomics', 90.8], // Tools v2 release merge (2026-12-23): main's student-test fixes plus the tools branch together measured just over (under 0.05 KB); +0.3 KB headroom. Coming back to an unfinished exam (2026-12-14, docs/exam-resume.md): about 0.2 KB of hooks; the rest is the lazy assets/course/exam-save.js. Score card on exam results (2026-11-07): LevlStudy.end replaces each exam summary; measured about 0.1 KB more
  /* AP® Microeconomics (microeconomics/, a fork of the AP® Macroeconomics runtime, docs/apmicro-spec.md
     decision 1): ApMicroCalc in place of ApMacroCalc, the graph engine extended with areas, curved
     curves, lines and two panels (mic-graph.js), and the payoff matrix (mic-matrix.js). Measured 111.1 KB at Phase 0 (2026-11-09): mic-graph.js alone is
     about 27 KB gzipped, against about 9 KB for the Macro graph it replaces. Raised to 119 at the launch
     (2026-11-10, docs/apmicro-reviews/launch.md): the built curriculum of the 40 published topics (Macro grew
     the same way) and the phone legibility fixes in mic-graph.js, mic-core.js and mic.css; measured 117.5. */
  ['microeconomics', 119],
  /* AP® Human Geography (human-geography/, a fork of the AP® Psychology runtime,
     docs/aphug-spec.md decision 1): ApHugCalc (hug-calc.js) in place of
     ApPsychStats, the model item (hug-model.js) on every question page, the
     task verbs on the FRQ kit; maps are SVG files drawn at build time, so
     they are images, not shell. Measured in Phase 0 before any unit is
     published (HUG_SHELL below). */
  ['human-geography', HUG_SHELL],
  /* Genetics (genetics/, a fork of the AP® Environmental Science runtime, docs/genetics-spec.md decision 1):
     GenCalc (gen-calc.js) and the expression parser (gen-expr.js). Pedigrees are drawn at build time, so
     gen-pedigree.js is not shell. GEN_SHELL above, measured at Phase 0. */
  ['genetics', GEN_SHELL],
  ['nutrition', GEN_SHELL],
  ['developmentalpsychology', GEN_SHELL],
  ['sociology', GEN_SHELL],
  ['intropsychology', GEN_SHELL],
  ['collegecalculus', 95], // measured 94.3: the math keyboard and the symbolic grader
  ['generalbiology', GEN_SHELL],
  ['immunology', GEN_SHELL],
  ['biostatistics', GEN_SHELL + 2], // the statistics calculator: measured 93.1 KB
  ['humanphysiology', GEN_SHELL],
  ['ecology', GEN_SHELL],
  ['evolution', GEN_SHELL],
  ['collegephysics', GEN_SHELL],
  ['generalchemistry', GEN_SHELL],
  ['cellbiology', GEN_SHELL],
  ['microbiology', GEN_SHELL],
  ['biochemistry', GEN_SHELL],
];

/* One entry per page whose weight is worth defending, which is not the same as
   every page. These are the doors people come in through and the pages they
   spend time on; a budget on all 180 would be 180 numbers nobody maintains. */
const BUDGETS = [
  // The front doors. A first-time visitor's whole impression of whether this
  // site is fast is formed on one of these three.
  /* 6 -> 6.1, and ochem/index.html 11 -> 11.2, for the tighter CSP every page
     now carries (the two exact script files it may load, the one Worker
     host, form-action): about 100 more bytes of policy per page, on pages
     that were already within a few bytes of their budgets. */
  /* index.html 6.1 -> 6.6 and nremt/index.html 9 -> 9.1 (audit 2026-10, W2): the
     hub states what is free and the price from premium.js, and both pages'
     structured data now list each course's passes as offers instead of
     claiming the course is free. W7's one-sentence hero should give some back. */
  /* 6.6 -> 7.3 (audit 2026-10, W7): the hero's one-sentence lede and
     primary button, the returning student's Continue card drawn inline before
     first paint (a deferred script would push the page down), and a distinct
     line icon per course card. Measured 7.1 KB. */
  /* 7.3 -> 7.8 (audit 2026-10, W8): the three-question FAQ (affiliation,
     price, is it free), shown on the page and repeated as FAQPage data, plus
     the Organization's founder and contact. Measured 7.6 KB. */
  /* 7.8 -> 8.5 for AP® Biology once a unit is published: its hub card, its
     pass in the FAQ and the structured data's offers, and the College Board
     sentence (build-pricing.mjs). Measured 8.1 KB with Unit 1 published. */
  /* 8.5 -> 8.8 for AP® Physics 1's launch (docs/apphys-spec.md decision 11):
     its hub card, its pass in the FAQ and the offers. Measured 8.6 KB. */
  /* 8.8 -> 9.0 for AP® Calculus AB's launch (docs/apcalc-spec.md decision 12):
     its hub card, its pass in the FAQ and the offers. Measured 8.9 KB. */
  /* 9.0 -> 9.4 for the 2026-10-17 polish (A2, A5, A6): the Free and Premium
     cards in place of one paragraph, the generated facts row and the grid
     that keeps the last card from sitting alone. The FAQ price answer got
     shorter. Measured 9.3 KB. 9.4 -> 9.8 for AP® Statistics' launch
     (docs/apstat-spec.md decision 15): its hub card, its pass in the FAQ and
     the offers. Measured 9.6 KB. 9.8 -> 10.1 for AP® Environmental Science's
     launch (docs/apenv-spec.md decision 12): its hub card, its pass in the FAQ
     and the offers. Measured 9.8 KB. */
  /* 10.1 -> 11.3 for the redesigned homepage (docs/site-redesign.md): the answer-it-here question with its
     explanation, the founder line, the course covers' markup and the steps. Measured 11.1 KB. */
  ['index.html', 11.3],
  /* +0.1 each here and on ochem/index.html (audit 2026-10, W7): every page
     preloads its one text face (Nunito, latin) so it is ready at first paint
     with font-display: optional, which removed the font-swap layout shift. */
  /* 9.2 -> 10.4 for the Start here / Review queue / Today's goal row every
     course home has (docs/course-shell.md, W-D): its first-visit markup and
     the script that fills it from the practice-engine records. Measured
     10.3 KB. */
  /* nremt/index.html 10.4 -> 10.6 (2026-10-08, trust plan): the founder line under the hero. */
  /* 10.6 -> 11.2 (polish 2026-10-17, B): the body map art and its credit, the
     full footer and the level card's first-visit line. Measured 11.0 KB. */
  /* 11.2 -> 12.5, 7 -> 8.5 for the AP® homes and so on: site redesign round 3 (docs/site-redesign.md, boards
     R10-Home-*). Every course home now carries the board's whole layout, nothing removed: the course map as a
     contents list, a try-one question, the level and goal card brought back, the FAQ and the About row. */
  ['nremt/index.html', 12.5],
  /* 10 -> 11. The home page lists every chapter's topics, so it grows by a
     line of markup each time the course gains a section; the generated list
     crossed 10 KB gzipped when the reactivity chapter gained its energy-
     diagrams section. Nothing on the page got heavier per topic — there are
     simply more topics — and the saving noted above (splitting the one
     lesson-concepts.js call out of ochem-home.js, worth about 4.4 KB) is
     still available if this ever needs to come back down. */
  /* 11.3 -> 11.6 (audit 2026-10, W9): the reorder split two chapters out
     (IR & Mass Spectrometry; Organometallic Bonding & Grignard Reagents) and
     added two topics (cyclopropanation, electrocyclic and sigmatropic
     reactions), so the generated path gained two chapter nodes and two
     topic lines. Measured 11.5 KB. */
  /* 11.6 -> 11.8 (polish 2026-10-17, B10): the level card's first-visit line. */
  /* 11.6 -> 12.3 (polish 2026-10-17, C5): "Try a step" was a hand-typed mock
     with no explanation; it is now a real practice-bank question, generated by
     build-ochem-home.mjs, with its explanation as the no-JavaScript answer, as
     on the A&P and AP homes. Measured 12.0 KB; with B10's first-visit line on top, 12.3. */
  ['ochem/index.html', 13.5], // round 3 course home, see nremt/index.html

  // The busiest page on the site, and the one the bank split was for.
  /* 40 -> 44 in the 2026-10 audit follow-up: the runner gained a check step
     with feedback after every untimed answer, a next step on the results
     page, drills by 2025 exam domain or by topic area, exam-domain stats and
     quota-capped length pickers (about 3.9 KB gzipped of engine). The bank
     itself, the page's real weight, is a separate fetch and got lighter.
     44 -> 45 in the W1 review: the "All domains" drill now splits its length
     by the exam weights, and the domain-tagging rule is written next to
     DOMAIN_TARGETS so later tagging stays consistent (about 0.2 KB). */
  /* 45 -> 45.2 for the engagement pass: the one-line share and next-step
     hooks on the results screen. Measured 45.1 KB. */
  // 45.2 -> 48: the shared step builder and "Your numbers" rail, with
  // nremt/practice-study.js mapping it onto the engine's controls (W-C).
  /* 48 -> 48.4 (polish 2026-10-17, B11): XP paid as each answer is checked. */
  /* 48.4 -> 48.7: per-question tallies and exam-quit hooks in practice-engine.js (analytics depth). */
  /* 48.7 -> 49.5 (redesign round 2, 2026-10): the session and results restyle in practice.css. */
  /* 49.5 -> 49.9 (redesign round 3, B2): the session rail's Read the notes and Keyboard cards in
     practice-engine.js (board R10-Practice-Question). Measured 49.6 KB. */
  /* 49.9 -> 55.2 (tools upgrade, 2026-10-27): the exam's drag-and-drop and options-table items, dragging build
     lists and the Adaptive exam (engine routing, results, setup) in practice-engine.js and practice.css. The item
     interactions themselves are in nremt/assets/tei-items.js (course bucket). Measured 54.8 KB. */
  /* 55.2 -> 57 (consistency audit 2026-11, B1/B5/B7): answers recorded as each is checked (recordLive), the
     end order with what to study next by domain, and Review at the daily limit. Measured 56.6 KB. */
  /* 55.2 -> 55.6 (teacher classes, other courses, 2026-11-04): the answer pick and progress event in
     updateMastery (docs/teacher-classes.md). Measured 55.4 KB. */
  /* 57.4 -> 58.5 (course redesign r4, Part D): the one-panel mode picker. Measured 58.2 KB. */
  /* 58.5 -> 59.1 (r4 gaps, 2026-11-05): Review by domain and how many (the panel's review areas and the
     engine's reviewPick). Measured 58.8 KB. */
  /* 59.1 -> 59.6 (Practice v2, 2026-11-06): the engine starts a practice set from the panel (from, area, diff,
     n) and exposes the clock's submit; measured 59.4. */
  /* 59.6 -> 59.8 (question audit 2026-11-06): practice-engine.js deals the choices afresh each visit; measured 59.6. */
  /* 59.8 -> 61.1 (score card 2026-11-07): renderEnd draws LevlStudy.end on the results, plus its CSS; measured 61.0. */
  /* 61.1 -> 62.8 (per-option lines 2026-11-10): the engine loads option-whys.json, maps each line through the
     deal and shows it under its option in practice, the answer list and the score card, plus the list's CSS;
     measured 62.7. */
  /* 62.5 -> 63.6 (2026-12-15, docs/path-run.md): hand-picked questions for chapters 1 and 5 to 7, session names and
     path stops on the resume card, the free allowance counted on Check; measured 63.4. */
  ['nremt/practice.html', 64.9], // Student test fixes (2026-12-23, docs/open-work.md). 62.3 -> 62.5 (2026-12-14): the first-paint script reads text size and motion too (docs/settings.md). // 61.5 -> 62.3 (2026-12-12): Review moved here from review.html (levels chart, tool misses, flat session bar; docs/set-step.md). Measured 62.0 KB.
  // was: // 62.8 -> 61.5 (2026-11-13): the readiness card left Practice (docs/progress-profile.md)

  // Long reading pages. study-notes.html was forty chapters of prose in one
  // file — 172 KB gzipped, every reader downloading forty chapters to read
  // one — and the note here said the fix was to move CHAPTERS into a fetched
  // JSON file rather than raise the budget again. That is now done: the page
  // is an 18 KB shell and the chapters are 144 KB of JSON fetched alongside
  // it, budgeted under DATA_BUDGETS below. First paint no longer waits on
  // thirty-nine chapters nobody asked for.
  ['nremt/study-notes.html', 24], // 22.6 -> 24 (2027-01-02): three more chapter 1 video cards, stacked (measured 23.2); +1 (2026-10-26): inline JSON for the chapter video cards (#lpv-reader, docs/video-lessons.md); +0.5 (r4 Part C): the Learn band and strip cards
  // 21.5 -> 22.6 (2026-11-10): 76 more interactive lessons (4 -> 80), each a section id and a lesson id in
  // window.NREMT_LESSONS for the Read | Interactive switch. The map was first cut to those two strings (it carried
  // an unused title and a spelled-out href and premium flag: 23.6 KB before, 22.4 after); the rest is inherent.
  ['nremt/glossary.html', 10],

  // Added when the scenario set went from eight cases to twenty-five and the
  // page went from 73 KB to 168 KB raw. Measured at 46.5 KB gzipped and
  // budgeted at 50. Like study-notes.html, every case is inline and a reader
  // who opens one downloads all twenty-five; if this number needs to move
  // again, move the data out of the page instead.
  // 50 -> 51.5 (tools upgrade): the monitor and patient panel styles and the
  // call layout, inline in the page. The case data is unchanged.
  /* 51.5 -> 52 (visual polish 2026-10): the bedside monitor's styles; measured 51.6 KB. */
  // 52 -> 53 (simplify pass 2026-10): the pick-a-call cue and the short-window sticky rule; it sat 0.1 KB under.
  /* 53 -> 55 (calm tools P1): the inline Tool Studio arrangement (stage/dock/Why, the call so far); measured 54.3 KB. */
  /* 55 -> 57 (tool audit fixes 2026-10-27): the picker's category chips with seven drawn icons, the end screen's
     Try again / Next call pair and the unclamped opening call; measured 56.3 KB. The case data is unchanged. */
  /* 57 -> 57.2 (score card at the end of a call, 2026-11-07): the scoring and card call in the page; measured 57.1 KB, a hair over a 57.1 budget. */
  /* 57.2 -> 57.6 (tool cleanup pass 3, 2026-11-11): the picker opens on six calls and the monitor waits behind
     "Check vitals" at a call's opening; measured 57.5 KB. */
  /* 57.6 -> 61.5 (fuller tool pages, 2026-11-12, docs/site-health.md): each call's title, kind, blurb and opening
     scene in a closed "About this tool" line, for readers without JavaScript and crawlers. Measured 61.2 KB. */
  /* 61.5 -> 62.2 (tool frame F2): the call head, the call switcher and the finished card. Measured 61.9 KB. */
  ['nremt/scenario-sim.html', 63], // 62.2 -> 62.7 (tools v2): the run moved into Test yourself, deep links, kit2 wiring; 62.7 -> 63 (depth round 2026-12-16): a new patient per start, Try again keeps it, Explore's own copy of the calls; measured 62.9
  // learn.html is a shell whose only real weight is the static table of
  // contents generated into it for readers without JavaScript — one line per
  // section. It crossed 3.0 KB when the IUPAC Nomenclature chapter added four
  // sections, so the budget follows the book: this is the contents list doing
  // its job, not the page getting heavier per section. If it needs moving
  // again for any reason OTHER than new sections, find out why first.
  // Raised to 5 KB when the self-study pass added four sections (energy
  // diagrams, carbocations, cis/trans & E/Z, prochirality): 121 lines now.
  ['ochem/learn.html', 7], // +2 (2026-10-26): inline JSON for two topic video cards (#lpv-reader, docs/video-lessons.md)

  // One textbook section, standing in for the other 120. They became real
  // pages when the ochem prose was made readable without JavaScript
  // (scripts/build-notes-pages.mjs); hybridization.html is the largest of
  // them, so a budget here defends the worst case rather than a typical one.
  // The median section is 5.9 KB.
  //
  // Raised from 18 to 19. Two things, of which only one is a decision. The
  // page had already drifted from the 17.0 KB this budget was set against to
  // 17.9 as its prose grew, which nothing flagged because it was still under.
  // The decision is the remaining 0.36 KB: every notes page now carries a
  // LearningResource and a BreadcrumbList, which is what the lesson pages have
  // always had and what made the written half of the course legible to a
  // search engine as something other than undifferentiated HTML. That is worth
  // a third of a kilobyte on the largest of them. If this needs moving again,
  // check whether the prose grew before assuming the structured data did.
  /* 19 -> 20.2 (2027-01-02): the video strip and chapters for hybridization part 1 (measured 19.4), and part 2, public on Jan 4. */
  ['ochem/notes/hybridization.html', 20.2],

  // Search. Both build a large index at runtime; this is the shell, not the
  // corpus, for the same reason as practice.html above.
  ['nremt/search.html', 6],
  /* tools v2 formulary and reference cards (2026-12-23): measured with their own shells (nremt/formulary-v2, nremt/ref-v2). */
  ['nremt/formulary.html', 13.2], // measured 12.6
  ['nremt/reference-cards.html', 12.3], // measured 11.7; burns.js and ref-cards.js fetched when first needed
  ['ochem/search.html', 8],

  // One lesson and one mechanism, standing in for the 68 pages built on the
  // same engine. If these grow, they all did.
  //
  // Raised from 6 to 10 when the readability pass rewrote Acids & Bases. They
  // all did grow: the pass puts each lesson's diagrams inline as generated SVG
  // (a lesson that asks about a shape now draws it), and the median lesson went
  // from about 5 KB to 12 KB gzipped as each chapter was rewritten. pka.html,
  // rewritten last of the early chapters, went from 5.2 to 9.0 KB for the same
  // reason: three new figures and three new steps. The ceiling leaves it 1 KB,
  // the headroom it had before. If it moves again without new figures or
  // steps, find out why first.
  /* 10 -> 11.5 (owner, 2026-11-24): a lesson now sits inside the textbook, so it carries the Learn band and
     the course contents rail (25 chapters, the open chapter's lessons). Measured 11.2 KB. */
  ['ochem/lessons/pka.html', 11.5],
  // e2.html sat at 10232 bytes and the ceiling is 10240, so the empty
  // <div class="course-nav"></div> every course page now ships — 30 bytes
  // raw, 8 gzipped — landed exactly on it. That div is the second chrome row
  // reserving its own height instead of being inserted by script and pushing
  // the page down 47px; on this page's own measurements it takes the layout
  // shift from 0.44 to 0.37, and on the tool pages from 0.85 to 0.10. Eight
  // bytes for that is the right trade. Raised to 11 to leave the page the
  // headroom it had before, not to let it grow.
  ['ochem/mechanisms/e2.html', 11.1], // 11 -> 11.1 (2026-12-14): the first-paint script reads text size and motion too (docs/settings.md).

  // The flashcard deck. Its styles are inline, since no other page draws a
  // card; its scripts (flashcards-page.js, flashcard-scheduler.js) sit in
  // ochem/assets/ and so are measured in the ochem shell when reached from
  // here, which is why the shell's largest measurement still comes from a
  // lesson rather than from this page.
  ['ochem/flashcards.html', 3],
  /* 5 -> 3 above: the deck's card styles moved out of the page into
     /assets/flashcards.css (1.9 KB gzipped, counted in the site shell) so the
     NREMT deck can share them; since the course shell (W-C) they are part of
     /assets/course/study.css with the other study-page styles. Its page carries only the deck-view panels
     ochem gets from ochem.css; the scheduler it shares is in ochem/assets. */
  // 3 -> 3.1: one link to the downloadable Anki deck (docs/anki-decks.md, 2026-12-24).
  ['nremt/flashcards.html', 3.1],
  // The glossary page is a shell plus every term's name (the definitions are
  // the JSON file below). Measured 8.3 KB at 502 terms.
  ['ochem/glossary.html', 10],
  /* 5 -> 7 for the redesigned A&P home (ochem's layout): the level card, the
     chapter path as a real list of 27 links with their snake placement, and
     one real bank question with its explanations, all in the markup so they
     read without JavaScript. Measured 6.4 KB; ochem's home is budgeted at 11. */
  /* 7 -> 7.3 (polish 2026-10-17, B10): the level card's first-visit line. */
  ['anatomy-physiology/index.html', 8.3], // round 3 course home, see nremt/index.html
  /* 10 -> 10.6 (audit 2026-10, W7): the stepped view is in the markup and a
     tiny inline script opens the saved step before first paint, which took
     an A&P lesson's layout shift from 0.27-1.0 to under 0.1. Measured
     10.4 KB. */
  /* 10.6 -> 10.8 (polish 2026-10-17, D2): the phone step toggle ("Step 1 of 11") and the
     lesson.css link, so a lesson starts on the first phone screen. Measured 10.7 KB. */
  /* 10.8 -> 12.5 (owner, 2026-11-24): a lesson now sits inside the textbook, so it carries the Learn band and
     the course contents rail (every chapter, the open chapter's topics). Measured 12.3 KB. */
  ['anatomy-physiology/lessons/heart-chambers-valves.html', 12.5],
  /* 19 -> 19.5 (audit 2026-10, W8): each figure's <picture> with its AVIF
     srcset (about 0.03 KB gzipped a figure) in exchange for AVIF images. */
  /* 19.5 -> 19.8 (redesign round 3, B4, docs/site-redesign.md): the notes page's cover band and its side
     column (Check your understanding, In the reader) from scripts/lib/r3-reading.mjs, about 0.3 KB on
     every notes page; this is the largest notes page. Measured 19.6 KB. */
  /* 19.8 -> 20.1 (course redesign r4, Part C): the share menu in the band and the video strip markup. */
  ['anatomy-physiology/notes/cardiac-cycle.html', 20.1],
  /* 3 -> 4.2 and 3 -> 3.7 (fuller tool pages, 2026-11-12, docs/site-health.md): the closed "About this tool"
     line listing what is inside (scripts/lib/anp-tool-about.mjs). Measured 4.0 and 3.5 KB. */
  ['anatomy-physiology/tools/predict.html', 4.2],
  ['anatomy-physiology/tools/lab-practical.html', 3.7],
  /* The 3D anatomy tool's page (2026-10-27). Its runtime is counted in the anatomy-physiology shell
     (tools/anatomy-3d.js and .css) and the site shell (assets/body3d/viewer.js, which the NREMT body map
     loads too); the model and three.js load on demand and are not counted, as on the body map. */
  /* 3 -> 3.8 (fuller tool pages, 2026-11-12): its "About this tool" line, as predict.html above. Measured 3.6 KB. */
  ['anatomy-physiology/tools/anatomy-3d.html', 3.8],
  ['anatomy-physiology/exams.html', 3],
  /* AP® Biology: the home, the app shells and, once a unit is published, its
     first lesson, notes page and unit sheet (BIO_PAGES below, from what the
     generator has written, so nothing here names a topic before it exists).
     The A&P numbers are the reference. */
  ['bio/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['bio/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['bio/exams.html', 3],
  ['bio/frq.html', 3],
  /* 40 -> 30 (2026-10-03): the glossary page is now an index, as A&P's
     (spec decision 22, A&P decision 69): every term once, as a link, with
     the definitions drawn from glossary.json by bio-glossary-page.js. 15 KB
     with Units 1-4 (441 terms, about 23 bytes gzipped per term); the whole
     course should land near 25 KB. */
  ['bio/glossary.html', 30],
  /* 3 -> 5 (W-D, docs/course-shell.md): the hub was a placeholder shell; it
     now lists all 19 published tools as cards in the page itself, so it
     reads without JavaScript. Measured 4.4 KB. */
  ['bio/tools.html', 5],
  /* AP® Chemistry: as AP® Biology's (CHEM_PAGES below for the first lesson,
     notes page and unit sheet once a unit is published). */
  ['chem/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['chem/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['chem/exams.html', 3],
  ['chem/frq.html', 3],
  ['chem/glossary.html', 30],
  ['chem/tools.html', 5],
  /* AP® Physics 1: the same (PHYS pages below once a unit is published). */
  ['physics/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['physics/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['physics/exams.html', 3],
  ['physics/frq.html', 3],
  ['physics/glossary.html', 30],
  ['physics/tools.html', 5],
  ['calculus/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['calculus/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['calculus/exams.html', 3],
  ['calculus/frq.html', 3],
  ['calculus/glossary.html', 30],
  ['calculus/tools.html', 5],
  ['calculus-bc/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['calculus-bc/practice.html', 4.2], // r4 Part D one-panel picker, measured 3.8 KB; Practice v3 tiles, measured 4.1 KB
  ['calculus-bc/exams.html', 3.1], // 3 -> 3.1: the shared footer row adds Teachers and What's new (audit 2026-11, D3)
  ['calculus-bc/frq.html', 3],
  ['calculus-bc/glossary.html', 30],
  ['calculus-bc/tools.html', 5],
  ['statistics/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['statistics/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['statistics/exams.html', 3],
  ['statistics/frq.html', 3],
  ['statistics/glossary.html', 30],
  ['statistics/tools.html', 5],
  ['statistics/formula-sheet.html', 12],
  ['environmental-science/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['environmental-science/practice.html', 3.8], // Practice v2 card and sharing column, measured 3.6 KB
  ['environmental-science/exams.html', 3],
  ['environmental-science/frq.html', 3],
  ['environmental-science/glossary.html', 30],
  ['environmental-science/tools.html', 5],
  ['environmental-science/formula-sheet.html', 12],
  ['environmental-science/justify.html', 5],
  ['psychology/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['psychology/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['psychology/exams.html', 3],
  ['psychology/frq.html', 3],
  ['psychology/glossary.html', 30],
  ['psychology/tools.html', 5],
  ['psychology/formula-sheet.html', 12],
  ['psychology/justify.html', 5],
  /* AP® Precalculus: as AP® Calculus AB's (its first lesson, notes page and unit sheet once a unit is published, below). */
  ['precalculus/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['precalculus/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['precalculus/exams.html', 3],
  ['precalculus/frq.html', 3],
  ['precalculus/glossary.html', 30],
  ['precalculus/tools.html', 5],
  ['precalculus/formula-sheet.html', 12],
  ['precalculus/justify.html', 5],
  ['macroeconomics/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['macroeconomics/practice.html', 3.8], // r4 Part D one-panel picker, measured 3.4 KB; Practice v3 tiles, measured 3.7 KB
  ['macroeconomics/exams.html', 3],
  ['macroeconomics/frq.html', 3],
  ['macroeconomics/glossary.html', 30],
  ['macroeconomics/tools.html', 5],
  // 15: published, every term on the page links to its glossary entry (the 29 rows and nine drawn graphs measured 14.2 at launch).
  ['macroeconomics/formula-sheet.html', 15],
  ['macroeconomics/justify.html', 5],
  ['microeconomics/index.html', 8.5], // as macroeconomics/index.html
  ['microeconomics/practice.html', 3.8],
  ['microeconomics/exams.html', 3],
  ['microeconomics/frq.html', 3],
  ['microeconomics/glossary.html', 30],
  ['microeconomics/tools.html', 5],
  // 24: eighteen drawn graphs (cost curves, firm and market panels, the factor and externality graphs), measured 22.3 at Phase 0.
  ['microeconomics/formula-sheet.html', 24],
  ['microeconomics/justify.html', 5],
  ['human-geography/index.html', 8.5], // round 3 course home, see nremt/index.html
  ['human-geography/practice.html', 3.8],
  ['human-geography/exams.html', 3],
  ['human-geography/frq.html', 3],
  ['human-geography/glossary.html', 30],
  ['human-geography/tools.html', 5],
  ['human-geography/formula-sheet.html', 15],
  // 26: "Models you must know", 26 models each drawn as inline SVG with its key, claim, limit and example (measured 22.7 at Phase 3).
  /* 26 -> 27.5 (tool visuals 2026-11, docs/tool-review/done/hug.md): Rostow, the epidemiological transition, the
     world system, gravity and rank-size are drawn as the models themselves instead of numbered boxes, and the page
     carries those figures. Measured 26.1 KB. */
  ['human-geography/models.html', 27.5],
  ['human-geography/justify.html', 5],
  ['genetics/index.html', 8.5], // as environmental-science/index.html
  ['nutrition/index.html', 8.5], // as environmental-science/index.html
  ['developmentalpsychology/index.html', 8.5], // as environmental-science/index.html
  ['sociology/index.html', 8.5], // as environmental-science/index.html
  ['intropsychology/index.html', 8.5], // as environmental-science/index.html
  ['collegecalculus/index.html', 8.5], // as environmental-science/index.html
  ['generalbiology/index.html', 8.5], // as environmental-science/index.html
  ['immunology/index.html', 8.5], // as environmental-science/index.html
  ['biostatistics/index.html', 8.5], // as environmental-science/index.html
  ['humanphysiology/index.html', 8.5], // as environmental-science/index.html
  ['ecology/index.html', 8.5], // as environmental-science/index.html
  ['evolution/index.html', 8.5], // as environmental-science/index.html
  ['collegephysics/index.html', 8.5], // as environmental-science/index.html
  ['generalchemistry/index.html', 8.5], // as environmental-science/index.html
  ['cellbiology/index.html', 8.5], // as environmental-science/index.html
  ['microbiology/index.html', 8.5], // as environmental-science/index.html
  ['biochemistry/index.html', 8.5], // as environmental-science/index.html
  ['genetics/practice.html', 3.8],
  ['nutrition/practice.html', 3.8],
  ['developmentalpsychology/practice.html', 3.8],
  ['sociology/practice.html', 3.8],
  ['intropsychology/practice.html', 3.8],
  ['collegecalculus/practice.html', 3.8],
  ['generalbiology/practice.html', 3.8],
  ['immunology/practice.html', 3.8],
  ['biostatistics/practice.html', 3.8],
  ['humanphysiology/practice.html', 3.8],
  ['ecology/practice.html', 3.8],
  ['evolution/practice.html', 3.8],
  ['collegephysics/practice.html', 3.8],
  ['generalchemistry/practice.html', 3.8],
  ['cellbiology/practice.html', 3.8],
  ['microbiology/practice.html', 3.8],
  ['biochemistry/practice.html', 3.8],
  ['genetics/exams.html', 3],
  ['nutrition/exams.html', 3],
  ['developmentalpsychology/exams.html', 3],
  ['sociology/exams.html', 3],
  ['intropsychology/exams.html', 3],
  ['collegecalculus/exams.html', 3],
  ['generalbiology/exams.html', 3],
  ['immunology/exams.html', 3],
  ['biostatistics/exams.html', 3],
  ['humanphysiology/exams.html', 3],
  ['ecology/exams.html', 3],
  ['evolution/exams.html', 3],
  ['collegephysics/exams.html', 3],
  ['generalchemistry/exams.html', 3],
  ['cellbiology/exams.html', 3],
  ['microbiology/exams.html', 3],
  ['biochemistry/exams.html', 3],
  ['genetics/frq.html', 3],
  ['nutrition/frq.html', 3],
  ['developmentalpsychology/frq.html', 3],
  ['sociology/frq.html', 3],
  ['intropsychology/frq.html', 3],
  ['collegecalculus/frq.html', 3],
  ['generalbiology/frq.html', 3],
  ['immunology/frq.html', 3],
  ['biostatistics/frq.html', 3],
  ['humanphysiology/frq.html', 3],
  ['ecology/frq.html', 3],
  ['evolution/frq.html', 3],
  ['collegephysics/frq.html', 3],
  ['generalchemistry/frq.html', 3],
  ['cellbiology/frq.html', 3],
  ['microbiology/frq.html', 3],
  ['biochemistry/frq.html', 3],
  ['genetics/glossary.html', 30],
  ['nutrition/glossary.html', 30],
  ['developmentalpsychology/glossary.html', 30],
  ['sociology/glossary.html', 30],
  ['intropsychology/glossary.html', 30],
  ['collegecalculus/glossary.html', 30],
  ['generalbiology/glossary.html', 30],
  ['immunology/glossary.html', 30],
  ['biostatistics/glossary.html', 30],
  ['humanphysiology/glossary.html', 30],
  ['ecology/glossary.html', 30],
  ['evolution/glossary.html', 30],
  ['collegephysics/glossary.html', 30],
  ['generalchemistry/glossary.html', 30],
  ['cellbiology/glossary.html', 30],
  ['microbiology/glossary.html', 30],
  ['biochemistry/glossary.html', 30],
  ['genetics/tools.html', 5],
  ['nutrition/tools.html', 5],
  ['developmentalpsychology/tools.html', 5],
  ['sociology/tools.html', 5],
  ['intropsychology/tools.html', 5],
  ['collegecalculus/tools.html', 5],
  ['generalbiology/tools.html', 5],
  ['immunology/tools.html', 5],
  ['biostatistics/tools.html', 5],
  ['humanphysiology/tools.html', 5],
  ['ecology/tools.html', 5],
  ['evolution/tools.html', 5],
  ['collegephysics/tools.html', 5],
  ['generalchemistry/tools.html', 5],
  ['cellbiology/tools.html', 5],
  ['microbiology/tools.html', 5],
  ['biochemistry/tools.html', 5],

  // The privacy policy: the page that has to load well for somebody who has
  // not decided yet whether to trust the site.
  //
  // Raised from 10 when study reminders were added. This page carries the
  // switch for them and the prose explaining exactly what is stored, and both
  // of those belong here rather than anywhere else — the cost is a page that
  // tells the truth at greater length, which is the one thing this page is for.
  // 15 -> 16: the "For schools" section (docs/apbio-spec.md decision 20).
  /* 16 -> 16.6: the privacy page now describes the analytics added 2026-10-20. */
  /* 16.6 -> 17.3: the "Teacher classes" section, what a teacher sees and how it is deleted (docs/teacher-classes.md). */
  /* 17.3 -> 17.8: the AI free-response grader for Premium and Anthropic as its processor (docs/frq-grader.md). */
  ['privacy.html', 18.4],   // 17.8 -> 18.4: the PostHog paragraph (owner 2026-12-13, docs/tracking-plan.md)
];

/* Files fetched at RUNTIME by JavaScript, which the reference walk above
   cannot see: nothing links to them with href or src, so they were invisible
   to this check and could grow without limit. That was already true of the
   question banks; splitting the study notes out of their page made it true of
   the largest single body of prose on the site as well.

   These are not first-paint costs — every one of them is fetched after the
   page is usable, which is the entire point of moving them out. The budget is
   here so that "it is fetched separately" does not quietly become "it is
   unbounded". Measured, then rounded up by roughly a tenth, same as above. */
const DATA_BUDGETS = [
  // The forty chapters, fetched by study-notes.html.
  ['nremt/assets/study-notes.json', 158],
  // What practice.html waits on before it can ask anything.
  ['nremt/assets/questions-core.json', 320],
  // And what it fetches straight afterwards, without blocking.
  ['nremt/assets/explanations.json', 444],
  // The line under each option, fetched with the explanations and never waited on (2026-11-10).
  ['nremt/assets/option-whys.json', 280],
  // The assistant's teaching index for each course.
  ['nremt/assets/tutor-bank.json', 528],
  /* The NREMT flashcard deck, generated by scripts/build-nremt-flashcards.mjs
     from the glossary, mnemonics, reference cards and authored key facts.
     Fetched by flashcards.html after it paints. Measured at 43.6 KB for 570
     cards — longer answers than ochem's table cells, about 76 bytes a card.
     If it grows past this, the repeated ref links and source labels per card
     are the saving. */
  ['nremt/assets/flashcards.json', 46],
  /* The scenario simulator's posed figures (scripts/build-pose-figures.mjs): sizes, outlines and landmarks of the
     eight posed patients, fetched only for a call that poses one. Measured 7.7 KB. */
  ['nremt/assets/body-figs/pose.js', 9],
  /* The ochem index grows with the course itself — it is generated from the
     notes and the question bank — so it moves every time a chapter lands.
     Unlike practice-bank.json above, this one is genuinely not a first-paint
     cost: it is fetched only when a reader opens the assistant. Budgeted with
     this file's usual ~10% headroom rather than held to the measured value,
     so a chapter does not fail the build for the index doing its job. */
/* 200 -> 212 for Phase 4's eight sections, on the same reasoning as above:
     fetched only when a reader opens the assistant, and budgeted with this
     file's usual headroom so a pair of sections does not fail the build.

     212 -> 264 for the self-study rewrite, and the reason is the same one
     written against practice-bank-why.json below: this index is built from
     the `why` field of every bank question, so rewriting recall items into
     application ones grows it for exactly the reason it should. Chapter 4
     alone took it from 211 to 224 KB. The alternative was to shorten worked
     solutions to fit a number, which is the budget doing harm to the
     teaching. Nothing blocks on this file — it is fetched only when a reader
     opens the assistant — so its cost is bytes on an idle connection. 264
     covers the chapters still to be rewritten at the measured ~13 KB each
     for the four largest, and it is still a ceiling: lower it when the
     rewrite finishes and the real number is known.

     264 -> 268 for the chapter 18 (Synthesis & Retrosynthesis) review pass.
     The ceiling had been sitting at exactly 264.0 measured, so the five
     definition-recall retrosynthesis items rewritten into disconnection,
     polarity and step-order reasoning items — plus the corrected
     anti-Markovnikov-halide rationale, which has to say why the peroxide
     effect is bromide-only — pushed it 1.1 KB over. That is the growth this
     budget's own note says it exists to allow rather than to shorten away.
     Set to 300 rather than 268 so the last four chapters of the pass do not
     each need their own bump; lower it once the pass is over.

     300 -> 314 for the three banks the self-study pass left open: 90 recall
     items in Oxidation & Reduction and Spectroscopy replaced by worked
     application and data-to-structure items, and the 100 one-line
     explanations in the enolate sections rewritten to say why the key is
     right and why each tempting distractor is wrong. A one-line explanation
     was under this index's 80-character floor and never reached it; the
     rewritten ones do, which is the point. Measured 312.9 KB; about 1 KB of
     headroom, not a round number, so the next pass still has to argue for
     its own bytes.

     314 -> 315 for the accuracy review: about 90 bank items corrected
     where they taught something wrong (a reversed mechanism, a misnamed
     structure, a pKa off by ten units). A correction usually says why the
     old claim fails, so it runs a sentence longer. Measured 314.1 KB.

     315 -> 317 for the prerequisite pass: about 200 questions reworded so
     they use only ideas taught by their topic, and five questions moved to
     the later topic that teaches them, each old slot refilled with a new
     question. Measured 315.8 KB.

     317 -> 328 for the site-review pass: about 110 one-line explanations
     expanded to real sentences and 81 true/false items rewritten as false
     statements, each explanation now stating the correct fact. Measured
     325.0 KB. */
  /* 328 -> 332 (audit 2026-10, W9): the two new topics' notes sections and
     their 40 questions with explanations. Measured 329.7 KB. */
  /* 332 -> 335 (2026-12-26): the same 23 questions. Measured 333.0 KB. */
  ['ochem/assets/tutor-bank.json', 335],
  /* Ochem's question bank, now split in two (scripts/build-ochem-bank.mjs).

     The core is what practice.html and review.html WAIT on before their first
     screen, so every kilobyte of it is first-paint latency on those two pages.
     It had climbed 268 -> 280 -> 292 KB as three chapters landed, which is why
     the split happened; it is 168 KB now and has six more chapters of room.

     The explanations are fetched straight afterwards and block nothing —
     nothing reads one until somebody has already answered something — so that
     half is budgeted as ordinary background data.

     practice-bank.json itself is the SOURCE the two are generated from. It is
     no longer fetched by anything at runtime, so it has no budget: adding one
     would be budgeting a file no reader downloads. */
/* 204 -> 216 and 148 -> 156 for Phase 4. Each pair of sections adds 60
     questions, about 4 KB of core and 2 KB of explanations, so this covers
     the phase. The core half is first-paint latency on practice.html and
     review.html, which is why it is tracked to the kilobyte rather than
     rounded up generously. */
  /* 216 -> 220. The 216 figure was set for Phase 4 at "about 4 KB of core per
     pair of sections", and the self-study rewrite has overrun it: replacing a
     recall stem ("What is the 1,4-addition product?") with an application one
     ("HBr adds to 2-methylpenta-1,3-diene at -80 C. Major product?") costs
     roughly 60 characters of stem and options per item, and it is the stem and
     the options that live in this half. The file was already 0.3 KB over at the
     start of the conjugation pass, before a line of it was edited. 4 KB covers
     the chapter that pushed it over plus the ones queued behind it; the
     explanations half keeps its own, separate budget. This one is first-paint
     latency on practice.html, so it stays tracked to the kilobyte. */
  /* 220 -> 240 during the self-study pass: chapter 13 landed at 219.9 KB and
     ten chapters of stem rewrites are still queued behind it. Budgets are for
     catching accidental bloat (a duplicated bank, an embedded image), not for
     making an editor shorten an exam-style stem; the actual growth rate is
     ~1.5 KB per chapter, so 240 KB covers the rest of the pass with room to
     spare and is still under half of what the explanations half weighs.
     240 -> 250 when four sections (120 questions) and the `molecule` field
     on 78 drawn-structure questions landed: 240.0 KB exactly. */
  ['ochem/assets/practice-bank-core.json', 250],
  /* 156 -> 200 for the explanations, and this one is a decision rather than
     a formality. The self-study pass rewrites recall questions into
     application ones, and an application question's explanation is a
     worked solution, two or three sentences longer than "the suffix is
     -ol". The first chapter to hit the ceiling (chapter 2) had thirty
     explanations shortened to fit, which is the budget doing harm: this
     file is fetched after paint and never blocks a question, so its cost is
     bytes on an idle connection, and a trimmed explanation is a worse
     lesson for a student who just got something wrong. 200 covers the
     twenty-one chapters still to be rewritten at the measured 1.7 KB per
     chapter. The core file's budget is untouched; that one is first-paint. */
  /* 200 -> 230 during the self-study pass, for the reason given for the core
     half above: chapter 16 landed exactly on the line with six chapters of
     worked-solution explanations still queued. This file loads after first
     paint, so the cost of the extra 30 KB is a later tooltip, not a slower
     page. */
  /* 230 -> 239 for the same three banks as the tutor index above: 100
     one-line enolate explanations rewritten into full ones, and 90 recall
     items replaced by application items whose explanations are worked
     solutions. Measured 237.6 KB. Still fetched after paint and blocking
     nothing, so the cost is a later explanation, not a slower page. */
  /* 239 -> 241 for the prerequisite pass (see the tutor index above): five
     more questions, and explanations rewritten so they lean only on earlier
     topics. Measured 239.1 KB, still fetched after paint. */
  /* 241 -> 248 for the site-review pass (see the tutor index above): terse
     explanations expanded and 81 true/false items rewritten. Measured
     245.4 KB, still fetched after paint. */
  /* 248 -> 250 (audit 2026-10, W9): explanations for the 40 questions of
     the two new topics. Measured 248.9 KB, still fetched after paint. */
  /* 250 -> 253 (2026-12-26): 23 more practice questions, one in each of 23 topics.
     Measured 251.1 KB, still fetched after paint. */
  ['ochem/assets/practice-bank-why.json', 253],
  /* The structures drawn above practice-bank stems. This one is here for an
     unusual reason: it is a <script src>, not a fetched file, so the
     reference walk above WOULD see it — except that the only two pages
     loading it, ochem/practice.html and ochem/review.html, are not in the
     page list, so nothing was measuring it at all. Without this line a file
     that grows by one record per question could grow without limit.

     Measured at 8.4 KB gzipped for 47 records — about 180 bytes each, most
     of it coordinates — so 10 covers roughly another nine before anyone has
     to think about it. The right thing to do
     when it gets there is to split the records by chapter and fetch them,
     not to raise this: unlike the banks above, every byte of this file is
     downloaded before the first question on two pages that already wait on
     240 KB of bank. */
  ['ochem/assets/question-molecules.js', 10],
  /* ochem/exams.html's own two scripts. Same reason as above: the page loads
     the practice engines too, so like practice.html it is not in the page
     list (it would set the ochem shell's high mark at about 141 KB, which is
     the engines, not the shell), and nothing else would measure these.
     Measured 3.4 and 10.0 KB gzipped, about a tenth added. */
  ['ochem/assets/exam-core.js', 4],
  // 11 -> 12: the exam setup now carries the shared rail (W-C).
  ['ochem/assets/exams-page.js', 12.7], // Student test fixes (2026-12-23, docs/open-work.md). Score card on exam results (2026-11-07): the LevlStudy.end call; measured 12.0 KB
  /* The flashcard deck, generated from the notes' tables by
     scripts/build-flashcards.mjs. Fetched by flashcards.html after it paints,
     alongside concept-teach.json. Measured at 25.3 KB for 526 cards — about
     50 bytes a card, most of it the repeated question and table heading. If a
     chapter's worth of tables pushes it over, factoring those per-table
     strings out of each card is the saving, not a bigger number. */
  ['ochem/assets/flashcards.json', 28],
  /* The ochem glossary (scripts/build-ochem-glossary.mjs): ~500 terms and
     definitions, fetched after load by the popups (assets/course/glossary-tip.js)
     and by the shared glossary page.
     Measured 45.4 KB at 502 terms. */
  ['ochem/assets/glossary.json', 48],
  /* The A&P question bank used to be two files for the whole course (core
     and explanations). They grew with every chapter (105/160 KB at the pilot,
     174/247 KB with 72 topics) and were heading past 400 KB, so the bank is
     now split by chapter under assets/bank/ and each chapter file has its own
     budget (see ANP_BANK_BUDGETS below). The glossary behind the hover
     definitions stays one file. */
  /* 46 -> 52: the glossary carries every written definition, published or
     not, so an early page can show a hover for a later term (spec section 7).
     It grows as each chapter is written; measured 47.3 KB with respiratory
     drafted. Each chapter raises it by its measured size. */
  /* 52 -> 64: respiratory and the nervous chapters drafted (56.8 KB). */
  /* 64 -> 76: special senses and autonomic drafted (66.7 KB). */
  /* 76 -> 96: endocrine and blood drafted (77.8 KB). Every written chapter
     adds its definitions, so this keeps rising until the course is written;
     it loads after paint for hovers and blocks nothing. */
  /* 96 -> 130: digestive, metabolism and urinary drafted (99.2 KB with
     about 130 of 162 topics written). 130 covers the whole course at the
     current rate of about 0.75 KB a topic; past that, split it by chapter
     like the bank. */
  /* 130 -> 150: muscular system published (118.4 KB); the five remaining
     A&P I chapters add about 0.75 KB a topic, about 138 KB for the whole
     course. It still loads after paint, only when a hover or a glossary-based
     tool needs it, and three tools (word roots, search, flashcards) read the
     whole file, so splitting it would cost more requests than it saves
     (decision 65). */
  /* 150 -> 190 (2026-10-06, cross-course consistency W-A): the file moved to
     the shared shape every course serves (scripts/lib/glossary.mjs) and now
     carries what the glossary page's HTML used to: each term's aliases (the
     filter searches them), its topic title and link ("Taught in") and its
     chapter (the chapter filter). The page itself went from 42.9 to 15.9 KB
     gzipped. Measured 180 KB for all 162 topics. */
  ['anatomy-physiology/assets/glossary.json', 190],
  /* The Lab practical's Explore specimens (tools v2, docs/tools-v2-anp-lab-practical-brief.md): six specimens, 70
     parts, each with its name, accepted names and phrase, and each figure's credit. Measured 5.2 KB. */
  ['anatomy-physiology/assets/tool-data/lab-specimens.json', 6],
  /* The Reagent Roadmap's graph: every group, reagent and reaction the tool
     routes over. Same situation as question-molecules.js — a <script src>
     on a page with no line of its own above, so nothing was measuring it —
     and the same shape of growth: it gets one entry longer every time the
     course teaches another interconversion. Measured at 19.3 KB gzipped for
     28 groups, 66 reagents and 137 reactions; 22 is that plus the usual
     tenth. If a new chapter pushes it over, that is a chapter's worth of
     reactions and worth a sentence in the commit, not a reason to trim the
     notes on the ones already here. */
  ['ochem/assets/tools/reagent-roadmap-data.js', 22],
  /* The Arrow Pusher's mechanism library (tools v2 range, docs/tools-v2-arrow-pusher-brief.md "Range"): one template
     per mechanism type and the tables it fills its slots from; the problems are made in the page, not stored.
     Measured 19.6 KB gzipped for 28 types and 204 problems. A new type is about 0.8 KB. Depth round (owner
     2026-12-16: every type a pool of dozens to hundreds, 1,601 problems, built in the page on demand): 32.8 KB with
     the wider tables (substrates, rings, reagents) and the rules that keep the combinations real; 37 is that plus the
     usual tenth and room for a few more tables. */
  ['ochem/assets/tools/arrow-pusher-mechs.js', 37],
  /* The Reagent Roadmap's written examples (review ochem3, 2026-12-23): the start molecule and real product of
     every road one carbon skeleton cannot say ("1-bromobutane + Mg, CO₂ gives pentanoic acid"), and the 123
     regio and stereo problems of "Which way does it go?". Measured 10.0 KB gzipped; 12 is that plus the usual
     tenth. A new road or a new regio call is a line or two. */
  ['ochem/assets/tools/reagent-roadmap-examples.js', 12],
  /* The Synthesis Trainer's ordering problems (same review): 104 pairs where both orders react and only one
     makes the target, written from templates. Measured 3.3 KB gzipped. */
  ['ochem/assets/tools/synthesis-order.js', 5],
];

const REF_RE = /(?:href|src)="([^"]+)"/g;
const CSS_URL_RE = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;

function isLocal(ref) {
  return ref && !/^(?:[a-z]+:)?\/\//i.test(ref) && !ref.startsWith('data:') &&
         !ref.startsWith('#') && !ref.startsWith('mailto:');
}

function resolveRef(fromFile, ref) {
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return null;
  return clean.startsWith('/') ? join(ROOT, clean) : resolve(dirname(fromFile), clean);
}

function read(path) {
  try { return statSync(path).isFile() ? readFileSync(path) : null; } catch { return null; }
}

/* Which bucket an asset belongs to, from where it lives. */
function bucketOf(relPath) {
  const parts = relPath.split(sep);
  // The shared course layer (docs/course-shell.md) is loaded by course pages
  // only, so it is its own shell rather than part of every page's.
  if (parts[0] === 'assets' && parts[1] === 'course' && /^tool-kit2\./.test(parts[2] || '')) return 'assets/course/kit2';
  if (parts[0] === 'assets' && parts[1] === 'course') return 'assets/course';
  // The video lesson player (docs/video-lessons.md) loads only on pages that
  // show a video, so it is its own shell, not part of every page's.
  if (parts[0] === 'assets' && parts[1] === 'video') return 'assets/video';
  // A&P Predict the change's Explore (tools v2) loads only on that tool's page, so it is its own shell.
  if (parts[0] === 'anatomy-physiology' && parts[1] === 'assets' && parts[2] === 'tools' && /^predict-explore\./.test(parts[3] || '')) return 'anatomy-physiology/predict-explore';
  // The NREMT scenario simulator's Explore (tools v2, docs/tools-v2-nremt-scenario-sim-brief.md) loads only on that
  // tool's page, so it is its own shell (the drawn settings, patients and care: about 31 KB gzipped).
  // scenario-vary.js (a new patient each call, depth round 2026-12-16) loads only there too.
  if (parts[0] === 'nremt' && parts[1] === 'assets' && /^(scenario-explore\.|scenario-vary\.js$)/.test(parts[2] || '')) return 'nremt/scenario-explore';
  // The NREMT tools v2 shared pieces (the kit2 adapter nremt-kit2.js and the drawn patient patient-draw.js) load only
  // on the NREMT pages rebuilt to v2, so they are their own shell, not part of every NREMT page's.
  if (parts[0] === 'nremt' && parts[1] === 'assets' && /^(nremt-kit2|patient-draw|emt-figure|case-round)\.js$/.test(parts[2] || '')) return 'nremt/kit2';
  // The NREMT formulary's and reference cards' v2 Explore and generated cases load only on their own page.
  if (parts[0] === 'nremt' && parts[1] === 'assets' && /^formulary-(gen|v2)\.js$/.test(parts[2] || '')) return 'nremt/formulary-v2';
  if (parts[0] === 'nremt' && parts[1] === 'assets' && /^ref-(gen|v2)\.js$/.test(parts[2] || '')) return 'nremt/ref-v2';
  // The shared 3D body (assets/body3d/viewer.js) loads only on the NREMT body
  // map and the A&P 3D anatomy tool, so it is its own shell too.
  if (parts[0] === 'assets' && parts[1] === 'body3d') return 'assets/body3d';
  if (parts[0] === 'assets') return 'site';
  if (parts.length > 1 && parts[1] === 'assets') return parts[0];
  return 'page';
}

/* Gzipped as one blob per bucket rather than per file. That is not quite what
   the wire does — each response is compressed on its own — but summing
   separately compressed files overstates the total for a site whose files
   share this much vocabulary, and what this is for is a line that cannot drift
   without somebody noticing, not a waterfall. */
function gz(buffers) {
  if (!buffers.length) return 0;
  return gzipSync(Buffer.concat(buffers), { level: 9 }).length;
}

function weigh(pageRel) {
  const file = join(ROOT, pageRel);
  if (!existsSync(file)) return { error: 'missing' };

  const html = readFileSync(file, 'utf8');
  const seen = new Set();
  const buckets = { page: [Buffer.from(html)] };
  const parts = [];

  const take = (path) => {
    if (!path || seen.has(path)) return null;
    seen.add(path);
    const buf = read(path);
    if (!buf) return null;
    const rel = relative(ROOT, path);
    const bucket = bucketOf(rel);
    (buckets[bucket] = buckets[bucket] || []).push(buf);
    parts.push({ path: rel, raw: buf.length, bucket });
    return buf;
  };

  for (const m of html.matchAll(REF_RE)) {
    const ref = m[1];
    if (!isLocal(ref) || !/\.(css|js)$/i.test(ref)) continue;
    const path = resolveRef(file, ref);
    const buf = take(path);
    /* site-chrome.js mounts more scripts on every page it runs on (motion,
       reminders, the assistant's button, the announcer, analytics). Those are
       every-page downloads too, so they count here (site audit 2026-10, W8:
       the shell budget measured only the scripts named in the HTML, so the
       1,300-line tutor it used to mount on every page was never counted). */
    if (buf && /assets\/site-chrome\.js$/.test(ref)) {
      for (const m2 of buf.toString('utf8').matchAll(/\.src = '(\/assets\/[\w-]+\.js)'/g)) take(join(ROOT, m2[1]));
    }
    if (!buf || !/\.css$/i.test(ref)) continue;

    // One level into a stylesheet, which is how assets/fonts/fonts.css pulls
    // in the woff2 files that are most of the weight it is responsible for.
    for (const u of buf.toString('utf8').matchAll(CSS_URL_RE)) {
      if (!isLocal(u[1]) || !/\.(woff2?|ttf|otf)$/i.test(u[1])) continue;
      take(resolveRef(path, u[1]));
    }
  }

  const sizes = {};
  for (const [name, bufs] of Object.entries(buckets)) sizes[name] = gz(bufs) / 1024;
  return { sizes, parts: parts.sort((a, b) => b.raw - a.raw) };
}

// ---- measure ---------------------------------------------------------------

/* The first published AP® Biology lesson, notes page and unit sheet, when
   there are any (bio/assets/notes-index.json, written by build-apbio.mjs).
   Budgets as A&P's lesson and notes pages; a unit sheet is a printable
   summary of one unit. */
{
  const idx = join(ROOT, 'bio', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    // 10.6 -> 13: the first lesson carries three stimulus sets' check items and
    // its prerequisite questions in the page (12.5 KB with Unit 1 published).
    /* Lesson 13 -> 14 (docs/video-lessons.md): the first lesson carries the video lesson
       card and its 12-chapter list, 0.6 KB gzipped; it measured 13.0 without it. */
    /* lessons 14 -> 15.5 (owner, 2026-11-24): the Learn band and contents rail on every lesson; measured 14.7 KB. */
    BUDGETS.push([`bio/lessons/${id}.html`, 15.5], [`bio/notes/${id}.html`, 19.5]);
    const sheets = join(ROOT, 'bio', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`bio/unit-sheets/${sheet}`, 12]);
  }
}
/* The same for AP® Chemistry (chem/assets/notes-index.json, build-apchem.mjs). */
{
  const idx = join(ROOT, 'chem', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`chem/lessons/${id}.html`, 13], [`chem/notes/${id}.html`, 19.5]);
    const sheets = join(ROOT, 'chem', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`chem/unit-sheets/${sheet}`, 12]);
  }
}
/* The same for AP® Physics 1 (physics/assets/notes-index.json, build-apphys.mjs). */
{
  const idx = join(ROOT, 'physics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`physics/lessons/${id}.html`, 13], [`physics/notes/${id}.html`, 19.5]);
    const sheets = join(ROOT, 'physics', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`physics/unit-sheets/${sheet}`, 12]);
  }
}
/* The same for AP® Statistics (statistics/assets/notes-index.json, build-apstat.mjs),
   with Calculus' budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'statistics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`statistics/lessons/${id}.html`, 22], [`statistics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'statistics', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`statistics/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Environmental Science (environmental-science/assets/notes-index.json,
   build-apenv.mjs), with Statistics' budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'environmental-science', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`environmental-science/lessons/${id}.html`, 22], [`environmental-science/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'environmental-science', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`environmental-science/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Psychology (psychology/assets/notes-index.json,
   build-appsych.mjs), with Environmental Science's budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'psychology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`psychology/lessons/${id}.html`, 22], [`psychology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'psychology', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`psychology/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Precalculus (precalculus/assets/notes-index.json, build-apprecalc.mjs),
   with Calculus AB's budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'precalculus', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`precalculus/lessons/${id}.html`, 22], [`precalculus/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'precalculus', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`precalculus/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Macroeconomics (macroeconomics/assets/notes-index.json, build-apmacro.mjs),
   with AP® Psychology's budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'macroeconomics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`macroeconomics/lessons/${id}.html`, 22], [`macroeconomics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'macroeconomics', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`macroeconomics/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Microeconomics (microeconomics/assets/notes-index.json, build-apmicro.mjs),
   with AP® Macroeconomics' budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'microeconomics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`microeconomics/lessons/${id}.html`, 22], [`microeconomics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'microeconomics', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`microeconomics/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Human Geography (human-geography/assets/notes-index.json, build-aphug.mjs),
   with AP® Psychology's budgets as the reference until the first unit is published. */
{
  const idx = join(ROOT, 'human-geography', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`human-geography/lessons/${id}.html`, 22], [`human-geography/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'human-geography', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`human-geography/unit-sheets/${sheet}`, 14]);
  }
}
/* The same for Genetics (genetics/assets/notes-index.json, build-genetics.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'genetics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`genetics/lessons/${id}.html`, 22], [`genetics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'genetics', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`genetics/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Biochemistry (biochemistry/assets/notes-index.json, build-biochemistry.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'biochemistry', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`biochemistry/lessons/${id}.html`, 22], [`biochemistry/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'biochemistry', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`biochemistry/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Microbiology (microbiology/assets/notes-index.json, build-microbiology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'microbiology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`microbiology/lessons/${id}.html`, 22], [`microbiology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'microbiology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`microbiology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Cell and Molecular Biology (cellbiology/assets/notes-index.json, build-cellbiology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'cellbiology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`cellbiology/lessons/${id}.html`, 22], [`cellbiology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'cellbiology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`cellbiology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for General Chemistry (generalchemistry/assets/notes-index.json, build-generalchemistry.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'generalchemistry', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`generalchemistry/lessons/${id}.html`, 22], [`generalchemistry/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'generalchemistry', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`generalchemistry/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for College Physics (collegephysics/assets/notes-index.json, build-collegephysics.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'collegephysics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`collegephysics/lessons/${id}.html`, 22], [`collegephysics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'collegephysics', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`collegephysics/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Evolution (evolution/assets/notes-index.json, build-evolution.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'evolution', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`evolution/lessons/${id}.html`, 22], [`evolution/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'evolution', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`evolution/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for General Biology (generalbiology/assets/notes-index.json, build-generalbiology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'generalbiology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`generalbiology/lessons/${id}.html`, 22], [`generalbiology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'generalbiology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`generalbiology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Biostatistics (biostatistics/assets/notes-index.json, build-biostatistics.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'biostatistics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`biostatistics/lessons/${id}.html`, 22], [`biostatistics/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'biostatistics', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`biostatistics/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Human Physiology (humanphysiology/assets/notes-index.json, build-humanphysiology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'humanphysiology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`humanphysiology/lessons/${id}.html`, 22], [`humanphysiology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'humanphysiology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`humanphysiology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Ecology (ecology/assets/notes-index.json, build-ecology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'ecology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`ecology/lessons/${id}.html`, 22], [`ecology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'ecology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`ecology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Immunology (immunology/assets/notes-index.json, build-immunology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'immunology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`immunology/lessons/${id}.html`, 22], [`immunology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'immunology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`immunology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Calculus (collegecalculus/assets/notes-index.json, build-collegecalculus.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'collegecalculus', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`collegecalculus/lessons/${id}.html`, 22], [`collegecalculus/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'collegecalculus', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`collegecalculus/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Introductory Psychology (intropsychology/assets/notes-index.json, build-intropsychology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'intropsychology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`intropsychology/lessons/${id}.html`, 22], [`intropsychology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'intropsychology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`intropsychology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Sociology (sociology/assets/notes-index.json, build-sociology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'sociology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`sociology/lessons/${id}.html`, 22], [`sociology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'sociology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`sociology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Developmental Psychology (developmentalpsychology/assets/notes-index.json, build-developmentalpsychology.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'developmentalpsychology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`developmentalpsychology/lessons/${id}.html`, 22], [`developmentalpsychology/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'developmentalpsychology', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`developmentalpsychology/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for Nutrition (nutrition/assets/notes-index.json, build-nutrition.mjs): only once a chapter is published. */
{
  const idx = join(ROOT, 'nutrition', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`nutrition/lessons/${id}.html`, 22], [`nutrition/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'nutrition', 'chapter-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`nutrition/chapter-sheets/${sheet}`, 14]);
  }
}
/* The same for AP® Calculus AB (calculus/assets/notes-index.json, build-apcalc.mjs).
   Math is MathML on the page, so a calculus page is heavier than its text. */
{
  const idx = join(ROOT, 'calculus', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    /* Lesson 15 -> 22 at launch (docs/apcalc-spec.md decision 12): the first lesson, math-functions,
       measured 21.6 KB, of which the MathML of its text and of its check questions (in the page data)
       is most; the median calculus lesson is 15.9 KB. */
    /* lessons 22 -> 24 (owner, 2026-11-24): the Learn band and contents rail on every lesson; measured 23.1 KB. */
    BUDGETS.push([`calculus/lessons/${id}.html`, 24], [`calculus/notes/${id}.html`, 22]);
    const sheets = join(ROOT, 'calculus', 'unit-sheets');
    const sheet = existsSync(sheets) ? readdirSync(sheets).filter((f) => f.endsWith('.html')).sort()[0] : null;
    if (sheet) BUDGETS.push([`calculus/unit-sheets/${sheet}`, 14]);
  }
}

const rows = [];
const shellSizes = {};
const shellParts = {};
let failures = 0;

for (const [pageRel, budgetKb] of BUDGETS) {
  const res = weigh(pageRel);
  if (res.error) {
    console.error(`FAIL: ${pageRel} is in the budget list but does not exist. Remove it or fix the path.`);
    failures++;
    continue;
  }
  const kb = res.sizes.page || 0;
  rows.push({ pageRel, kb, budgetKb, over: kb > budgetKb, parts: res.parts.filter((p) => p.bucket === 'page') });

  // A shell is the same bytes wherever it is reached from, so the largest
  // measurement of it is the whole of it — a page that loads only half the
  // ochem shell should not make the ochem shell look smaller than it is.
  for (const [name, size] of Object.entries(res.sizes)) {
    if (name === 'page') continue;
    if (!(name in shellSizes) || size > shellSizes[name]) {
      shellSizes[name] = size;
      shellParts[name] = res.parts.filter((p) => p.bucket === name);
    }
  }
}

/* Per-chapter A&P bank files (scripts/build-anp.mjs). The largest chapter,
   cardiovascular with 16 topics, measured 42.8 KB core and 59.2 KB
   explanations; the budgets leave room for a chapter that size plus a little.
   A bigger chapter should be split, not given a bigger number: a student
   practicing one chapter waits on its core file. */
const ANP_BANK_BUDGETS = { core: 48, why: 66 };
const ANP_BANK_DIR = join(ROOT, 'anatomy-physiology', 'assets', 'bank');
if (existsSync(ANP_BANK_DIR)) {
  for (const f of readdirSync(ANP_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`anatomy-physiology/assets/bank/${f}`, f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
/* AP® Biology's bank: one pair of files per published unit (build-apbio.mjs)
   plus the lazy index. A unit is about the size of a large A&P chapter
   (6-12 topics of 15+ items, many with a stimulus panel), so the same
   budgets, and the same rule: split a unit rather than raise them. The
   glossary grows with published units, as A&P's did. */
const BIO_BANK_DIR = join(ROOT, 'bio', 'assets', 'bank');
if (existsSync(BIO_BANK_DIR)) {
  for (const f of readdirSync(BIO_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`bio/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['bio/assets/glossary.json', 150], ['bio/assets/notes-index.json', 4], ['bio/assets/summaries.json', 40]);
/* AP® Chemistry's bank and data, on AP® Biology's budgets and rule. */
const CHEM_BANK_DIR = join(ROOT, 'chem', 'assets', 'bank');
if (existsSync(CHEM_BANK_DIR)) {
  for (const f of readdirSync(CHEM_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`chem/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['chem/assets/glossary.json', 150], ['chem/assets/notes-index.json', 4], ['chem/assets/summaries.json', 40]);
/* AP® Physics 1's, the same. */
const PHYS_BANK_DIR = join(ROOT, 'physics', 'assets', 'bank');
if (existsSync(PHYS_BANK_DIR)) {
  for (const f of readdirSync(PHYS_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`physics/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['physics/assets/glossary.json', 150], ['physics/assets/notes-index.json', 4], ['physics/assets/summaries.json', 40]);
/* AP® Calculus AB's, the same; units of more than ten topics are split in
   two files (build-apcalc.mjs BANK_SPLIT), so no file outgrows its budget. */
const CALC_BANK_DIR = join(ROOT, 'calculus', 'assets', 'bank');
if (existsSync(CALC_BANK_DIR)) {
  for (const f of readdirSync(CALC_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`calculus/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['calculus/assets/glossary.json', 150], ['calculus/assets/notes-index.json', 4], ['calculus/assets/summaries.json', 40]);
/* AP® Calculus BC's, the same rule (the same generator packs by gzipped size); its notes,
   lessons and unit sheets take AB's budgets once a unit is published. */
const CBC_BANK_DIR = join(ROOT, 'calculus-bc', 'assets', 'bank');
if (existsSync(CBC_BANK_DIR)) {
  for (const f of readdirSync(CBC_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`calculus-bc/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
{
  const idx = join(ROOT, 'calculus-bc', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    BUDGETS.push([`calculus-bc/lessons/${id}.html`, 22], [`calculus-bc/notes/${id}.html`, 22]);
  }
}
DATA_BUDGETS.push(['calculus-bc/assets/glossary.json', 150], ['calculus-bc/assets/notes-index.json', 4], ['calculus-bc/assets/summaries.json', 40]);
/* AP® Statistics's, the same (build-apstat.mjs bankFile packs by gzipped size). */
const STAT_BANK_DIR = join(ROOT, 'statistics', 'assets', 'bank');
if (existsSync(STAT_BANK_DIR)) {
  for (const f of readdirSync(STAT_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`statistics/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['statistics/assets/glossary.json', 150], ['statistics/assets/notes-index.json', 4], ['statistics/assets/summaries.json', 40]);
/* AP® Environmental Science's, the same (build-apenv.mjs packs by gzipped size). */
const ENV_BANK_DIR = join(ROOT, 'environmental-science', 'assets', 'bank');
if (existsSync(ENV_BANK_DIR)) {
  for (const f of readdirSync(ENV_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`environmental-science/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['environmental-science/assets/glossary.json', 150], ['environmental-science/assets/notes-index.json', 4], ['environmental-science/assets/summaries.json', 40]);

/* AP® Psychology's, the same (build-appsych.mjs packs by gzipped size). */
const PSY_BANK_DIR = join(ROOT, 'psychology', 'assets', 'bank');
if (existsSync(PSY_BANK_DIR)) {
  for (const f of readdirSync(PSY_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`psychology/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['psychology/assets/glossary.json', 150], ['psychology/assets/notes-index.json', 4], ['psychology/assets/summaries.json', 40]);
/* AP® Precalculus's, the same (build-apprecalc.mjs packs by gzipped size, as Calculus AB). */
const PCALC_BANK_DIR = join(ROOT, 'precalculus', 'assets', 'bank');
if (existsSync(PCALC_BANK_DIR)) {
  for (const f of readdirSync(PCALC_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`precalculus/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['precalculus/assets/glossary.json', 150], ['precalculus/assets/notes-index.json', 4], ['precalculus/assets/summaries.json', 40]);
/* AP® Macroeconomics's, the same (build-apmacro.mjs packs by gzipped size, as AP® Psychology). */
const MAC_BANK_DIR = join(ROOT, 'macroeconomics', 'assets', 'bank');
if (existsSync(MAC_BANK_DIR)) {
  for (const f of readdirSync(MAC_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`macroeconomics/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['macroeconomics/assets/glossary.json', 150], ['macroeconomics/assets/notes-index.json', 4], ['macroeconomics/assets/summaries.json', 40]);
/* AP® Microeconomics's, the same (build-apmicro.mjs packs by gzipped size, as AP® Macroeconomics). */
const MIC_BANK_DIR = join(ROOT, 'microeconomics', 'assets', 'bank');
if (existsSync(MIC_BANK_DIR)) {
  for (const f of readdirSync(MIC_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`microeconomics/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['microeconomics/assets/glossary.json', 150], ['microeconomics/assets/notes-index.json', 4], ['microeconomics/assets/summaries.json', 40]);
/* AP® Human Geography's, the same; and each map picture (figures/maps/*.svg,
   drawn at build time on the Natural Earth base maps) and base file. */
const HUG_BANK_DIR = join(ROOT, 'human-geography', 'assets', 'bank');
if (existsSync(HUG_BANK_DIR)) {
  for (const f of readdirSync(HUG_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`human-geography/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['human-geography/assets/glossary.json', 150], ['human-geography/assets/notes-index.json', 4], ['human-geography/assets/summaries.json', 40]);
for (const dir of ['figures/maps', 'figures/base']) {
  const d = join(ROOT, 'human-geography', dir);
  if (existsSync(d)) for (const f of readdirSync(d).filter(f => /\.(svg|json)$/.test(f)).sort()) DATA_BUDGETS.push([`human-geography/${dir}/${f}`, 40]);
}
const GEN_BANK_DIR = join(ROOT, 'genetics', 'assets', 'bank');
if (existsSync(GEN_BANK_DIR)) {
  for (const f of readdirSync(GEN_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`genetics/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['genetics/assets/glossary.json', 150], ['genetics/assets/notes-index.json', 4], ['genetics/assets/summaries.json', 40]);
const BCH_BANK_DIR = join(ROOT, 'biochemistry', 'assets', 'bank');
if (existsSync(BCH_BANK_DIR)) {
  for (const f of readdirSync(BCH_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`biochemistry/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['biochemistry/assets/glossary.json', 150], ['biochemistry/assets/notes-index.json', 4], ['biochemistry/assets/summaries.json', 40]);
const MBI_BANK_DIR = join(ROOT, 'microbiology', 'assets', 'bank');
if (existsSync(MBI_BANK_DIR)) {
  for (const f of readdirSync(MBI_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`microbiology/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['microbiology/assets/glossary.json', 150], ['microbiology/assets/notes-index.json', 4], ['microbiology/assets/summaries.json', 40]);
const CEL_BANK_DIR = join(ROOT, 'cellbiology', 'assets', 'bank');
if (existsSync(CEL_BANK_DIR)) {
  for (const f of readdirSync(CEL_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`cellbiology/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['cellbiology/assets/glossary.json', 150], ['cellbiology/assets/notes-index.json', 4], ['cellbiology/assets/summaries.json', 40]);
const GCH_BANK_DIR = join(ROOT, 'generalchemistry', 'assets', 'bank');
if (existsSync(GCH_BANK_DIR)) {
  for (const f of readdirSync(GCH_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`generalchemistry/assets/bank/${f}`, f === 'index.json' ? 9 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['generalchemistry/assets/glossary.json', 150], ['generalchemistry/assets/notes-index.json', 4], ['generalchemistry/assets/summaries.json', 40]);
const CPH_BANK_DIR = join(ROOT, 'collegephysics', 'assets', 'bank');
if (existsSync(CPH_BANK_DIR)) {
  for (const f of readdirSync(CPH_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`collegephysics/assets/bank/${f}`, f === 'index.json' ? 9 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['collegephysics/assets/glossary.json', 150], ['collegephysics/assets/notes-index.json', 4], ['collegephysics/assets/summaries.json', 40]);
const EVO_BANK_DIR = join(ROOT, 'evolution', 'assets', 'bank');
if (existsSync(EVO_BANK_DIR)) {
  for (const f of readdirSync(EVO_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`evolution/assets/bank/${f}`, f === 'index.json' ? 8 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['evolution/assets/glossary.json', 150], ['evolution/assets/notes-index.json', 4], ['evolution/assets/summaries.json', 40]);
const GBI_BANK_DIR = join(ROOT, 'generalbiology', 'assets', 'bank');
if (existsSync(GBI_BANK_DIR)) {
  for (const f of readdirSync(GBI_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`generalbiology/assets/bank/${f}`, f === 'index.json' ? 16 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['generalbiology/assets/glossary.json', 150], ['generalbiology/assets/notes-index.json', 5], ['generalbiology/assets/summaries.json', 40]);
const BST_BANK_DIR = join(ROOT, 'biostatistics', 'assets', 'bank');
if (existsSync(BST_BANK_DIR)) {
  for (const f of readdirSync(BST_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`biostatistics/assets/bank/${f}`, f === 'index.json' ? 9.5 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['biostatistics/assets/glossary.json', 150], ['biostatistics/assets/notes-index.json', 4], ['biostatistics/assets/summaries.json', 40]);
const HPH_BANK_DIR = join(ROOT, 'humanphysiology', 'assets', 'bank');
if (existsSync(HPH_BANK_DIR)) {
  for (const f of readdirSync(HPH_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`humanphysiology/assets/bank/${f}`, f === 'index.json' ? 12 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['humanphysiology/assets/glossary.json', 150], ['humanphysiology/assets/notes-index.json', 4], ['humanphysiology/assets/summaries.json', 40]);
const ECO_BANK_DIR = join(ROOT, 'ecology', 'assets', 'bank');
if (existsSync(ECO_BANK_DIR)) {
  for (const f of readdirSync(ECO_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`ecology/assets/bank/${f}`, f === 'index.json' ? 9.5 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['ecology/assets/glossary.json', 150], ['ecology/assets/notes-index.json', 4], ['ecology/assets/summaries.json', 40]);
const IMM_BANK_DIR = join(ROOT, 'immunology', 'assets', 'bank');
if (existsSync(IMM_BANK_DIR)) {
  for (const f of readdirSync(IMM_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`immunology/assets/bank/${f}`, f === 'index.json' ? 10 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['immunology/assets/glossary.json', 150], ['immunology/assets/notes-index.json', 4], ['immunology/assets/summaries.json', 40]);
const CCL_BANK_DIR = join(ROOT, 'collegecalculus', 'assets', 'bank');
if (existsSync(CCL_BANK_DIR)) {
  for (const f of readdirSync(CCL_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`collegecalculus/assets/bank/${f}`, f === 'index.json' ? 10 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['collegecalculus/assets/glossary.json', 150], ['collegecalculus/assets/notes-index.json', 4], ['collegecalculus/assets/summaries.json', 40]);
const IPS_BANK_DIR = join(ROOT, 'intropsychology', 'assets', 'bank');
if (existsSync(IPS_BANK_DIR)) {
  for (const f of readdirSync(IPS_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`intropsychology/assets/bank/${f}`, f === 'index.json' ? 10 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['intropsychology/assets/glossary.json', 150], ['intropsychology/assets/notes-index.json', 4], ['intropsychology/assets/summaries.json', 40]);
const SGY_BANK_DIR = join(ROOT, 'sociology', 'assets', 'bank');
if (existsSync(SGY_BANK_DIR)) {
  for (const f of readdirSync(SGY_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`sociology/assets/bank/${f}`, f === 'index.json' ? 10.5 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['sociology/assets/glossary.json', 150], ['sociology/assets/notes-index.json', 4], ['sociology/assets/summaries.json', 40]);
const DVP_BANK_DIR = join(ROOT, 'developmentalpsychology', 'assets', 'bank');
if (existsSync(DVP_BANK_DIR)) {
  for (const f of readdirSync(DVP_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`developmentalpsychology/assets/bank/${f}`, f === 'index.json' ? 10 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['developmentalpsychology/assets/glossary.json', 150], ['developmentalpsychology/assets/notes-index.json', 4], ['developmentalpsychology/assets/summaries.json', 40]);
const NTR_BANK_DIR = join(ROOT, 'nutrition', 'assets', 'bank');
if (existsSync(NTR_BANK_DIR)) {
  for (const f of readdirSync(NTR_BANK_DIR).filter(f => f.endsWith('.json')).sort()) {
    DATA_BUDGETS.push([`nutrition/assets/bank/${f}`, f === 'index.json' ? 11.5 : f.endsWith('-why.json') ? ANP_BANK_BUDGETS.why : ANP_BANK_BUDGETS.core]);
  }
}
DATA_BUDGETS.push(['nutrition/assets/glossary.json', 150], ['nutrition/assets/notes-index.json', 4], ['nutrition/assets/summaries.json', 40]);

const dataRows = [];
for (const [rel, budgetKb] of DATA_BUDGETS) {
  const abs = join(ROOT, rel);
  if (!existsSync(abs)) {
    console.error(`FAIL: ${rel} is in the data budget list but does not exist. Remove it or fix the path.`);
    failures++;
    continue;
  }
  const kb = gzipSync(readFileSync(abs), { level: 9 }).length / 1024;
  dataRows.push({ rel, kb, budgetKb, over: kb > budgetKb });
}

// ---- report ----------------------------------------------------------------

const pad = (s, n) => String(s).padEnd(n);
const line = (name, kb, budget) => {
  const head = budget - kb;
  return pad(name, 34) + pad(kb.toFixed(1) + ' KB', 10) + pad(budget + ' KB', 9) +
    (kb > budget ? `OVER by ${(-head).toFixed(1)} KB` : `${head.toFixed(1)} KB`);
};

console.log('Shared shells — downloaded once for the whole site, then cached.\n');
console.log(pad('shell', 34) + pad('gzipped', 10) + pad('budget', 9) + 'headroom');
console.log('-'.repeat(66));
const shellRows = [];
for (const [name, budget] of SHELL_BUDGETS) {
  const kb = shellSizes[name] || 0;
  if (!kb) continue;
  const over = kb > budget;
  if (over) failures++;
  shellRows.push({ name, kb, budget, over });
  console.log(line(name === 'site' ? '/assets (every page)' : name.includes('/') ? `/${name} (course pages)` : `${name}/assets`, kb, budget));
}

console.log('\nPer page — the HTML and anything only this page loads.\n');
console.log(pad('page', 34) + pad('gzipped', 10) + pad('budget', 9) + 'headroom');
console.log('-'.repeat(66));
for (const r of rows) {
  if (r.over) failures++;
  console.log(line(r.pageRel, r.kb, r.budgetKb));
}

console.log('\nFetched after the page is usable — data files no reference graph can see.\n');
console.log(pad('data file', 34) + pad('gzipped', 10) + pad('budget', 9) + 'headroom');
console.log('-'.repeat(66));
for (const r of dataRows) {
  if (r.over) failures++;
  console.log(line(r.rel, r.kb, r.budgetKb));
}

for (const r of dataRows.filter((x) => x.over)) {
  console.error(`\nFAIL: ${r.rel} is ${r.kb.toFixed(1)} KB gzipped, over its ${r.budgetKb} KB budget.`);
  console.error('      Nothing links to this file, so nothing else was measuring it.');
}

for (const r of shellRows.filter((x) => x.over)) {
  console.error(`\nFAIL: the ${r.name} shell is ${r.kb.toFixed(1)} KB gzipped, over its ${r.budget} KB budget.`);
  console.error('      This one is on the critical path of EVERY page it belongs to,');
  console.error('      so it is the most expensive place on the site to add weight.');
  for (const p of (shellParts[r.name] || []).slice(0, 6)) {
    console.error(`        ${(p.raw / 1024).toFixed(0).padStart(6)} KB raw  ${p.path}`);
  }
}

for (const r of rows.filter((x) => x.over)) {
  console.error(`\nFAIL: ${r.pageRel} is ${r.kb.toFixed(1)} KB gzipped of its own, over its ${r.budgetKb} KB budget.`);
  for (const p of r.parts.slice(0, 5)) {
    console.error(`        ${(p.raw / 1024).toFixed(0).padStart(6)} KB raw  ${p.path}`);
  }
}

if (failures) {
  console.error('\nMake it lighter, or raise the budget in scripts/check-weight.mjs and say');
  console.error('in the commit message why the site is allowed to be slower.');
}

// A budget with a lot of room left is a stale budget. Reported, never failed: a
// ratchet that tightened itself would fail the build for making things better.
const slack = [...shellRows, ...rows, ...dataRows]
  .filter((r) => !r.over)
  .map((r) => ({ name: r.name || r.pageRel || r.rel, kb: r.kb, budget: r.budget ?? r.budgetKb }))
  .filter((r) => r.budget - r.kb > r.budget * 0.3);
if (slack.length) {
  console.log('\nRoom to tighten — these budgets have drifted generous:');
  for (const r of slack) console.log(`  ${r.name}: ${r.kb.toFixed(1)} KB against a ${r.budget} KB budget`);
}

if (failures) {
  console.error(`\n${failures} budget(s) exceeded.`);
  if (check) process.exit(1);
} else {
  console.log(`\nAll ${shellRows.length + rows.length + dataRows.length} budgets are within range.`);
}
