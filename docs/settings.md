# Settings and Profile (owner 2026-12-14)

Status: live. Mockup: the "LevlPrep Profile and Settings" design canvas (claude.ai/artifact/7JXdn985y4YshNLiKxiYKE),
approved as drawn ("thats all good make live").

## The decision

Two pages, the way Khan Academy, Duolingo and Quizlet do it:

- **Profile** (`profile.html`, `assets/profile.js`) shows how you are doing: name, level, streaks, badges, the streak
  calendar, all-time numbers and your courses. No switches. The daily goal and freezes are one line with a link to
  Settings. A Settings button sits beside your name.
- **Settings** (`settings.html`, `assets/settings-page.js`) holds every switch. It took in the old Account page:
  `account.html` is a redirect stub to `settings.html` (query and hash kept, so sign-in tokens survive; with no
  hash it opens at `#prem`). The footer's "Account" link still points at account.html and lands here.

Sections, in this order (common practice: preferences first, account next, destructive actions last):

1. **Studying**: daily goal (`HubProgress.setGoal`, and NREMT's own `nremt_streak.dailyGoal`), streak freezes (read
   only: freezes are earned and spent on their own), how a new practice set starts (`levl_prefs_v1`: `expl`
   each|end, `timer` off|pace, `at`), and each started course's exam date (`LevlExamDate.write`) and path mode
   (`<course>_path_v1.mode`; Change opens `<course>/index.html#setup`, handled in `assets/course/path.js`).
2. **Reminders**: email (signed in) or this browser (push), one at a time as `assets/reminders.js` always had it,
   and the hour. The NREMT tab reminder (`nremt_streak.remindersEnabled`) shows only while it is on, so it can be
   turned off; it is no longer offered.
3. **Appearance and sound**: theme light | dark | Match my device (`nremt_theme` = light|dark|auto), text size
   (`levl_text` = ''|l|xl, `zoom` 1.1 and 1.2 on body in `assets/theme.css`), sound (`LevlSound`), reduce motion
   (`levl_motion`; `:root[data-motion=reduce]` in theme.css cuts CSS animation and transitions; the device setting is
   still followed by the rules that already used `prefers-reduced-motion`).
4. **Account**: signed out, one Sign in row. Signed in: name (`StudyHubAccount.updateName`, Supabase
   `user_metadata.full_name`, shown on Profile), email (`updateEmail`, confirmed by a link), password (the sign-in
   dialog's `newpassword` mode). Classes: a link to join.html.
5. **Premium**: what `assets/account-page.js` drew on the Account page (passes, purchases and refunds,
   Pass-or-extend, invite friends). Signed out: a line and a link to premium.html.
6. **Your data and privacy**: sync status and Sync now, backup download and restore (`LevlBackup`, the same merge
   and confirms as privacy.html), anonymous usage (`LevlAnalytics.setOptedOut`).
7. Sign out and Delete account at the bottom (signed in only).

The section list stays in view while you scroll (sticky; on a phone, one pinned row that scrolls to the marked
section).

`assets/account-page.js` shows `[data-acct="in"]` blocks when signed in and `[data-acct="out"]` blocks when not.

## The first-paint script

Every page's inline `<head>` script (3,385 pages and their generators) now reads three keys:
`nremt_theme` (dark, or auto with a dark device), `levl_text` (sets `data-text`) and `levl_motion` (sets
`data-motion`). The site still opens light: `scripts/site-rules/theme-and-sound-defaults.mjs` allows
`prefers-color-scheme` only behind a saved "auto". `LevlChrome.setTheme('auto')` follows the device live.

## Header menus

- Signed out, the ⋯ menu: Profile, Settings, Sound (where the page has it), Dark mode.
- Signed in, the account menu: Profile, Settings, Sound, Dark mode, Sign out. Sync now and Delete account moved to
  Settings.

## Practice defaults

`assets/course/practice-panel.js` starts a new practice set from `levl_prefs_v1`. A course remembers its own last
choices (`levl_practice_v3_<course>`, now stamped with `at`); a newer choice in Settings wins over them. Explanations
at the end apply where the panel offers them (AP® and A&P); NREMT and Organic Chemistry always explain after each
question. Links that carry `timer=` or `expl=` still decide for that set.

## Not done

- Text size uses CSS `zoom`, because most type on the site is in px. Pop-ups placed from JavaScript measurements may
  sit a few pixels off at Large and Larger.
- The Worker's pass-ending email links to `/settings.html#prem` from its next deploy (worker/src/email.js).
