# Tools v2: AP® Psychology Evidence builder (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-psych2`, with Sensation and Article studio);
waiting for the independent review. Premium, unchanged. Decisions are also in `docs/tools-v2-owner-log.md`; contested
points in `docs/appsych-needs-author.md` (`psych-lean2-v2`).

## The one idea
Strong evidence is a cited result that backs the claim, and reasoning ties it to the claim through a psychology
concept. One desk (CED skill 4, the EBQ): pick which source's finding supports the claim, pin it, and tie a concept to
it; weak and strong uses show as slack and tight strings with the reason.

## Research (rule 10)
Lean process (builder brief): no separate research round. The scoring follows the course's research (the 2025 and 2026
EBQ scoring guidelines and Chief Reader Reports, in `docs/appsych-research/`). Taken: the exam's source layout with a
graph per source. Improved: the argument is built on a cork board, so the parts (claim, evidence, concept, link) are
objects that connect or fail to connect, and a weak use is visible before any score.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, the desk (opens here) | The claim card (top); three source cards, each with its finding and a real size graph; the board with Evidence 1 and Evidence 2 slots and a cup of concept cards; status words on each string; cause line | A finding (main): drag it onto a slot, or tap it, then tap the slot. The slot reads Strong or Weak with the reason (no source named, a method detail, the same source, does not back the claim). A concept card: drag or tap onto a link; the string pulls Tight or goes Loose with the reason (a research word or the topic, does not explain this finding, the same idea as the first link). A placed card: tap to put it down. New question: another question, three sources dealt from its pool of five. Start over: an empty board | |
| Test yourself | The drill, 3 kinds (unchanged ids): full EBQ, evidence, reasoning; the parts A, B(i), B(ii), C(i), C(ii) as choices, a graph reading step | as before | "Explore" (top bar) |
| "?" | Show me how; the scoring rules; how sources are dealt; the twin concept rule | | close or Esc |

On a phone the cause line floats over the board so the claim and the first finding stay on screen; the desk scrolls.

## On screen in Explore (counted, at 1440)
Outside the picture: purpose line (9 words), Show me how, cause line, New question, Start over: about 20 words. On the
picture: the claim (one sentence), three source cards (a finding of about 25 words and a small graph each), 2 slots, 2
links, the question's concept cards.

## Explore against Test yourself
Explore: build the argument freely, nothing graded beyond the strings' words. Test yourself: the drill with the "Kind of
problem" dropdown, record ids `evidence-builder:<context>:<step>`, `?seed=` and `#quiz`.

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| Part buttons A to C(ii) with points, source tabs | The desk: claim card, three source cards side by side, the board's slots and links |
| Chips for claim, source, concept | Cards dragged or tapped onto the board |
| "Your answer, as a reader sees it" and the hint box | Status words on each slot and string, and the cause line; the scoring rules in "?" |
| Next question, Keep working | New question (a new deal), Start over |

## Pool sizes (`scripts/test/appsych-tool-depth2.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Full EBQ | 14,397 | 6,000 | 14,240 | 600 |
| Evidence | 14,396 | 6,000 | 14,033 | 3,000 |
| Reasoning | 14,397 | 6,000 | 608 | 300 |
Twelve questions (six added in the review fixes; floor 12), each with a pool of five sources; a problem deals three in a random order (at least 24
dealt orders a question) and only deals where a defensible claim is backed by two sources with two clearly different
concepts. Every concept link names its concept. Two names for nearly the same idea (the testing effect and retrieval
practice, spacing and distributed practice, observational learning and modeling, memory consolidation and
consolidation theory, the sympathetic nervous system and fight-flight-freeze) are marked `twin` in the data: they are
never the B and C pair, never a distractor for each other, and a twin in C(ii) is capped like a reuse. Wrong options:
the right result credited to the wrong source (as long as the key) or uncited, a method detail, a source against the
claim; for reasoning, a definition, a bare concept name, and the evidence repeated with no concept. The key is the
longest option 37% of the time (test: at most 40%).

## Accuracy
- Scoring: A 1, B(i) and C(i) 1 each, B(ii) and C(ii) 2 each (1 for the link, 1 for the concept); a restricted word
  or the topic never counts; C(ii) needs a different concept; a missed claim lets B and C set up the intended claim.
- Every graph and result sentence comes from the same generated numbers (`p.built`); the mini graphs on the desk use
  the same numbers as the source text.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. One desk instead of part tabs; drag or tap then tap.
2. Pools of five sources dealt three at a time.
3. Twin concepts count as one idea for C(ii).
4. Wrong citation (the right result credited to another source) as a distractor, two times in three; uncited the rest.

## Checks (2026-12-23)
Sweep `scripts/tools-v2/appsych-evidence-builder-sweep.mjs` at 1440 and 390, light and dark: 84 states, 1,212
checks, 0 failures (the last fix put long group names on the desk's mini graphs on two lines). Appsych tool tests 82 of
82; content check 0 failing; check-site, check-weight, check-legibility and check-tool-use (local copy) pass.

## Not happy with
- At short desktop heights (1024 by 768) the desk likely needs an inner scroll to reach the board; not swept.
- The reasoning kind has 380 answer sets: the concept and link texts are written per source, so they repeat across deals.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/psych2-review-2026-12-23.md` (BLOCK, M2 and should fixes here).
- **M2, the camper on the climbing wall.** `watching-others` s4 now measures behavior: how high each child climbed on
  the first try (meters, the wall 8 m), and its three links say the watchers climbed higher. Every source now carries
  `measure` (what was measured) and every defensible claim `measures` (what it is about); the validator and a test
  require each source's measure to be one its keyed claims are about.
- **The kind picker.** Same cause as the Article studio (the shared drill shows kinds only that a context lists in
  `types`; none did). Fixed in this page's `quiz()`: each question gets every kind; shared code unchanged. All three
  kinds checked in a browser.
- **Depth: 12 questions.** Six new questions, each with two defensible claims, the four refused kinds, five to six
  concepts (all course map terms) and a pool of five sources: expectations and perception, groups and opinions,
  learned fear and its extinction, stress and physical health, consequences and reinforcement schedules, attention and
  noticing. Twins marked: top-down processing and perceptual set, exposure therapy and systematic desensitization.
- Garbled `sleep-thinking` link for s3 rewritten; the weak problem-focused link for `support-stress` s1 removed.
- The sympathetic nervous system and fight-flight-freeze (`twinSoft`): still capped as a reuse (the safe advice), but
  the feedback says readers may treat them as one idea and to use a clearly different concept; Explore says "readers
  may treat it as the same idea".
- Lengths: the definition distractor reads "In psychology, ..." and the bare name "This result is an example of ...,
  a concept psychologists study."; the repeated evidence adds "That supports the claim."; the B(ii) off concept and,
  half the time, the C(ii) research word are at least as long as the key when the data has one. Every step passes the
  per-step 40% test (link steps were about 50%).
- **Recheck (same day).** The recheck found second right answers in the new questions; all fixed in the data (the
  listed supports and links, plus the borderline cases judged right and linked). The model now offers a concept as the
  wrong one for a source only when it measured something else in every source it links, or the data gives a reason
  for that source (`offFor`, which is then the feedback); never a `notOffered` pair; and offers a source as not backing
  a claim only when its measure is not what the claim is about, or the data says why (`against`). Test: the review
  recheck test in `appsych-tool-depth2.test.mjs` (1,500 seeds a type, every question). Generic `off` texts were reread
  for every source they can still be shown for and corrected where false (problem-focused, attention, intrinsic,
  incentive, positive reinforcement, extinction); that part is a reading check, not a machine one.
