# Premium page and Account page rethink (owner 2026-12-12)

Status file. Owner asked to "think about everything it shows and the best way to display all that"; mockups
approved on canvas page "Sets, Premium, Account" (Account in its second, shorter round: "too many words").

## Why (numbers from the 2026-12-07 analytics run)
Buyers arrive from inside a course after the daily limit (25 limit hits, 5 interested, 2 checkouts, 2 paid in a
week); almost every account is free (50 new accounts, 2 passes). So the Premium page opens on the visitor's own course
with the price and button in view, and the Account page is built for someone with no pass.

## Premium (premium.html, written by scripts/build-pricing.mjs; card in scripts/lib/pricing-section.mjs cardSection)
- Hero: "Free to learn. Pay once for more." and the founding offer line.
- One course showing, with "Change course" (owner 2027-01-02, replaces the chips: 32 in one pile, and on phones the
  picked one was off screen). The button opens a search box and the courses by subject, names only (`PICK_GROUPS` in
  build-pricing.mjs; a new course on sale must be added or the build fails). The course is ?course=, #key, the course
  page that linked here, the course with the most XP on this device (`hub_xp_v1`), else NREMT with the list open.
- Card: the rows Premium changes (Free vs Premium), the rows the same in both as one "Free in both" line, Pass-or-extend
  (NREMT), the comparison line and the fine print; the buy column with the price or the two pass lengths, founding
  note (never a struck-through price, FTC 16 CFR 233), per-day price, Unlock, the three promises, "Keep studying free".
- Phone: a price bar with Unlock at the bottom until the buy column is on screen.
- The old ticket and four promise cards are gone; their facts are in the card. FAQ and a teacher line stay.
- Fixed: `assets/site-pages.css` set `--gold:var(--gold)` (a cycle that cancelled gold on these pages).

## Account (account.html, assets/account-page.js, assets/invite.js render)
- Signed in: avatar, first name, email, Sign out (syncs first, `StudyHubAccount.signOut`).
- Premium: each live pass with days left as a bar, Open, Add time; else "Free plan" and one button for the course
  studied most. Purchases: one line each, status chip, Refund with the days left; the refund rules show when Refund
  is pressed (two steps, as before). Receipts link to Polar.
- Invite friends: "Give 3 days of Premium, get 7.", the link, Share, joined and days earned (the full rules in the
  counts' tooltip and accessible label).
- Profile and badges, Your data (privacy), Help (email), Delete account (`StudyHubAccount.openDelete`).
- NREMT Pass-or-extend shows only for someone with an NREMT pass, folded.
