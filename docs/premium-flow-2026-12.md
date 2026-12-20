# Premium buying flow, simpler (2026-12-19)

Status file. Decided with the owner one step at a time on 2026-12-19, each step mocked up on the real NREMT practice
page first. The reasoning: people pay when they are stopped in the middle of something they want to finish, when they
had something and lost it, and when there is nothing to think about. Short words; the full deal said once.

## Owner decisions

1. **Daily limit card, one step less.** Its button goes straight to the one-step sign-in (Google or an emailed code)
   and then to payment; signed in, straight to payment. The Premium dialog that repeated the card is skipped for every
   course with one pass. Courses with two passes (Organic Chemistry, A&P, Genetics) still open the dialog to pick one.
   Sign-in before paying **stays**: Premium belongs to the account (every device, the server lock, the self-serve
   refund, Pass-or-extend).
2. **3 days of Premium for a new free account**, every course, no card, starting at signup. When it ends the account
   is back on the free tier. Once per account and once per email (case, +tags and Gmail dots ignored).
3. **Invites where people see them.** A quiet box in every real score card ("Studying with someone? Invite them and
   get a free week of Premium." + Invite) replaces the pop-up that sometimes followed a good session, and one line on
   the limit card ("Invite a friend, get a free week"). Both lead with what the student gets. A tap opens a sheet
   that says the whole deal once. The invited friend's gift goes from 3 to 7 days, so an invite beats signing up alone.
   Settings keeps its invite panel.
4. **The final limit card:** "FREE TODAY", big "15/15", "Resets tomorrow. Or keep going now." | PREMIUM tag, three
   points ("Unlimited questions", "Unlimited exams", "Every lesson"), the button "Keep going for $X" (or "from $X"),
   "One time · No subscription", the invite line. Left out on purpose: today's score, the missed-question count
   (owner: students want to keep going, not their review), the founding price and Pass-or-extend lines (they stay on
   the Premium page). The score card at the limit ends with this same card (was the older summary card).

Rejected the same day: a proof strip, credential line and quote on the Premium page (clutter), an exam countdown and
"Ask a parent" button on the limit card, paying before making an account, usage-based pricing.

## Where it lives

| Piece | File |
|---|---|
| Limit card (`limitCard`, `LIMIT_POINTS`); straight to checkout through `data-premium-scope` + `data-premium-buy`; `[data-invite]` taps delegated to `LevlInvite.offer` | `assets/premium.js`, styles `.premium-limit__invite` in `assets/theme.css` |
| Trial: `startTrial` asks `premium_start_trial` once per account on this browser after `my_premium`, reloads the passes, one short note | `assets/premium.js` |
| Table `premium_trials`, RPC `premium_start_trial` (accounts under 3 days old, every course through `premium_add_pass`, order id `trial:<user>:<course>`, `funded_by` `trial`, no amount), `referral_welcome` at 7 days | `scripts/sql/migrations/2026-12g-signup-trial.sql` (end of `schema.sql`), test `scripts/test/signup-trial-sql.test.mjs` |
| Trial passes get no "a pass you bought ends" email | `worker/src/premium.js` `GIFT_PASSES` (and `worker/dist/worker.js`) |
| Pass label "3 free days for a new account" | `assets/account-page.js` |
| Invite box in the score card (`inviteBox`), one invite per screen, the limit card at the limit | `assets/course/study.js`, `.cx-inv` in `assets/course/study.css` |
| Invite sheet `offer()`, 7-day gift, the old automatic pop-up no longer called | `assets/invite.js`, `assets/account.js` `promptToSave` |

A trial pass has no amount, so it is never refunded, never counts as a sale (the paid checks use `amount_cents > 0`)
and never starts Pass-or-extend. It stacks after any pass the account holds. A course added later must join the list
in `premium_start_trial` (the SQL test compares it with `premium_add_pass`).

Counting sales: `premium_passes` rows with an `order_id` now include `trial:` and `refw:`/`refr:` rows. Count sales as
rows with `amount_cents > 0`.

## Status

- 2026-12-19: built on branch `claude/premium-flow-2026-12` (PR #271).
- 2026-12-19: owner said "make it live". Migration applied to the live database as Supabase migration
  `2026_12g_signup_trial` before the merge (checked: anon cannot call `premium_start_trial`, the table is closed,
  the invite gift is 7 days); PR #271 merged; Worker and site deployed by the deploy workflow.
- Watch: `select count(*) from premium_trials;` and the PostHog/Umami event `premium-trial-start`; sales during or
  right after a trial (`premium_passes` with `amount_cents > 0` for users in `premium_trials`).

## The Premium page card, calmer (2026-12-19, owner: "too much going on")

`scripts/lib/pricing-section.mjs` `cardSection` (premium.html only; the course home keeps the full table): at most
four rows (`cardRows`: practice, exams, lessons, then the next feature), the Premium cell cut at its first ", " or
" with " (the free side keeps what it lists), no subtitle or on-screen column headings, a dash for "not included",
one line "Notes and your progress always stay free. Fine print", price notes cut to "One payment for 90 days.
$29 from Feb 1.", two promises plus "Pass-or-extend included" (NREMT), no per-day price, comparison line, Polar line
or "Keep studying free" line. Same day: every NREMT page and `nremt/manifest.json` point at the site's
`assets/icon.svg`, so the tab icon matches the rest of the site (browsers kept an old cached `nremt/assets/icon.svg`).
