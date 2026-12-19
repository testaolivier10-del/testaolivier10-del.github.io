# 3-day Premium trial and its email (2026-12-19)

## Owner decisions (Olivier, 2026-12-19)
- Every new free account gets 3 days of full Premium in every course, no card, starting at signup; then the free
  tier (15 questions a day). One-time passes and the daily limit stay as they are.
- One email about a day before the trial ends: what the student used, one button, an unsubscribe link. Not to
  anyone who already bought. Never on the same day as a study reminder.
- Invited friends getting 7 days instead of 3, the limit card and the invite placements are decided but are NOT
  in this change (Project doc `claude/levlprep-premium-flow-decisions-2026-12-19.md`).

## How it works
- `scripts/sql/migrations/2026-12g-trial-reminders.sql`: table `premium_trials` (one row per trial; `email_key`
  from `referral_email_key` so one inbox gets one trial; `use` = questions per course); trigger
  `premium_start_trial` on `auth.users` adds a `trial` pass per course through `premium_add_pass` (order id
  `trial:<user>:<course>`), so the server lock, limits and account page need nothing else. It never blocks a signup.
- `trial_use(course, n)`: the score card (`assets/course/study.js` `remind`) reports each session's questions;
  ignored for anyone not on a running trial.
- `my_trial()`: the trial's end; `assets/premium.js` `trialOnly(course)` keeps the buy link working during the trial.
- Worker `runTrialEnding` (`worker/src/premium.js`, every cron tick): trials ending in 1 to 26 hours, not yet
  emailed, skipping opt outs and anyone with a paid pass; `trialMessage` writes it; `sendTrialEndingEmail`
  (`worker/src/email.js`) sends it with List-Unsubscribe. `trial` is in `GIFT_PASSES`, so no pass-ending email.
- Account page: one "Premium free trial" card instead of a card per course; trial rows left out of the orders list.
- Analytics: trial passes have an order id and no amount. Count sales with `amount_cents > 0`, never
  `order_id is not null`.

## Owner steps
1. Apply the migration (before the merge: the new site code calls the new `save_email_reminder` argument).
2. Merge. The Worker deploys with it.
3. CAN-SPAM wants a postal address in commercial email: `POSTAL_ADDRESS` in `worker/src/email.js` is still empty.
