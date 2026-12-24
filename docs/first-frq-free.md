# The first free-response question is free (2026-12-24)

Status file. **Waiting for the owner's yes: this changes what is free.** Not merged until then.

- Why: Dec 14 to 24, 7 of the 9 times a real visitor met a Premium card (PostHog `premium-limit-hit`) it was on a
  free-response page, three of them people ChatGPT had just sent to that exact question. None bought or answered.
- What: in the twelve AP® courses and Genetics, the first locked free-response question a browser opens is free (write, rubric, self-score,
  sample answer). That one stays free; every other locked one shows the Premium card as before. Free units unchanged.
- Where: `freeFrq(course, id)` in `assets/premium.js` (`levlprep_free_frq_v1` in the browser), one line in each
  `<course>/assets/pages/frq.js`. Tests in `scripts/test/premium.test.mjs`.
- Watch: `premium-limit-hit` with feature `exams` on `/frq/` pages against answers and new accounts from the same pages.
