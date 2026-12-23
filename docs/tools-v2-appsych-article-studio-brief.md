# Tools v2: AP® Psychology Article studio (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-psych2`, with Sensation and Evidence builder);
waiting for the independent review. Free, unchanged. Decisions are also in `docs/tools-v2-owner-log.md`; contested
points in `docs/appsych-needs-author.md` (`psych-lean2-v2`).

## The one idea
A study summary has parts you can point to, and what it can claim follows from how people got into the groups and what
the numbers show. Three tabs, one idea each (CED skill 3 and topic 0, the AAQ):
1. **The study**: find each part (sample, method, what changed, what was measured, ethics, results, hypothesis) in the
   drawn study and in its summary.
2. **Method**: random assignment makes the groups alike, so only an experiment shows cause.
3. **Result**: whether the result supports the hypothesis depends on the predicted pair of groups and the size of the
   difference against the spread.

## Research (rule 10)
Lean process (builder brief): no separate research round. The AAQ format and its common slips come from the course's
research (`docs/appsych-research/`, the 2025 Chief Reader Reports and the 2025 and 2026 scoring guidelines). Taken: the
exam's layout (Introduction, Participants, Method, Results with a graph). Improved: the study is drawn as its scene
(stations for its parts), the groups are rooms people walk into, and the result is ten people's scores per group.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, The study (opens here; `#study`) | The drawn study with a station for each part; the summary as a paper (beside the picture on a desktop, below it on a phone) | A station (main, tap or Enter): its sentence lights in the summary and the cause line names the part and how the exam asks for it. New study: another invented study | |
| Explore, Method (`#method`) | Two rooms and the people walking in; "How people get into the rooms": Coin flip or They choose; once people are sorted, the label Experiment or Not an experiment (no random assignment) | Coin flip / They choose (main, a two way switch): people re-sort; with They choose the rooms differ before anything is done. Sort them again: a new sorting by the same rule | |
| Explore, Result (`#result`) | The two groups the hypothesis compares, ten scores each, their means, the difference; the verdict Supports, Does not support or Refutes (the drill's words) | The first group's result (main, drag): the scores and the verdict follow, from predicted through no difference to the opposite result. New sample: the same means, new people | |
| Test yourself | The drill, 4 kinds (unchanged ids): the full AAQ, design, results, ethics, picked in "Parts to practice" | as before | "Explore" (top bar) |
| "?" | Show me how; how the studies are made, the 2 SE rule, where the wrong options come from | | close or Esc |

## On screen in Explore (counted, The study at 1440)
Outside the picture: 3 tabs, purpose line (9 words), Show me how, cause line, New study: about 22 words. On the picture:
the scene with 7 stations and their names; the summary (about 120 words, the exam's own layout).

## Explore against Test yourself
Explore: free play, nothing graded. Test yourself: the drill with the "Kind of problem" dropdown, record ids
`article-studio:<context>:<step>`, `?seed=` and `#quiz`.

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| Study picker and part buttons beside the summary | The study tab: stations on the drawn study; New study |
| Predicted / No difference / Opposite result buttons | Result tab: one dragged result that runs through all three (predicted, no difference, opposite), and New sample. The three buttons were not kept: the drag reaches every one of them, and the verdict names it |
| Slips listed under each part | The slips are the wrong options in Test yourself, with the reason in their feedback |
| (none) | Method tab: random assignment shown as a coin flip against self chosen rooms |

## Pool sizes (`scripts/test/appsych-tool-depth2.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Full AAQ | 11,431 | 6,000 | 9,766 | 5,000 |
| Design | 10,469 | 3,000 | 44 | 33 |
| Results | 10,469 | 6,000 | 7,130 | 4,000 |
| Ethics | 11,409 | 3,000 | 186 | 120 |
A study factory (four new contexts, 15 templates) builds studies from places, samples (college students, teens, adults,
older adults, children, young children), designs (experiment, correlational, naturalistic observation) and their own
operational definitions: 24 template designs, 24 operational definitions; over 1,200 seeds, 2,833 experiments, 1,324
correlational studies and 643 observations. Ethics sets are built so no two options are twins (assent and parental
consent are never offered against adult consent; a naturalistic public observation is never asked about consent). Wrong
options were lengthened so the key is the longest option 23% of the time (test: at most 40%).

## Accuracy
- The result tab uses only the two groups the hypothesis compares; the verdict counts a difference larger than two
  standard errors of the drawn scores (a teaching rule, labeled so in "?").
- A comparison of groups people chose for themselves is labeled "Not an experiment (no random assignment)"; "?" adds that some textbooks call it a quasi-experiment (see needs-author).
- Every number in the summary, the graph and the answers comes from the same generated study (`p.built`).

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Three tabs (The study, Method, Result); the summary sits beside the picture on a desktop and below it on a phone.
2. The verdict's rule of thumb: more than 2 standard errors apart.
3. A study factory in the data for depth; old contexts, kinds and record ids kept.

## Checks (2026-12-23)
Sweep `scripts/tools-v2/appsych-article-studio-sweep.mjs` at 1440 and 390, light and dark: 116 states, 1,556 checks, 0
failures. Appsych tool tests 82 of 82; content check 0 failing; check-site, check-weight, check-legibility and
check-tool-use (local copy) pass.

## Not happy with
- The design kind has 44 distinct answer sets: the answers are few by nature (three designs, a handful of reasons).
- The old slip lists are still in the runtime file as data but are no longer shown; a later cleanup can remove them.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/psych2-review-2026-12-23.md` (BLOCK, M3 and should fixes here).
- **M3, Part E.** The flipped-verdict twin is gone. The options are now the key, a misreading of who took part with the
  other verdict (it names the other population as if it were the sample), a sample-size Yes and a design-flaw No, so
  every Part E has two Yes and two No: the key's verdict is never the odd one out and no option repeats its reason.
  Test (`appsych-tool-depth2.test.mjs`, 7,200 problems): the key's verdict always appears twice, and the best guess
  from verdict counts alone finds the key at most half the time.
- **The kind picker.** Cause: the shared drill (`psy-tools.js`, `drill()`) keeps only kinds that some context lists in
  `types` (or `mode`, `kind`), and no context here listed any, so the picker never rendered and design, results and
  ethics could only be reached by chance through "Any kind" (which always gives the full AAQ). Fixed in this page:
  `quiz()` hands the drill a copy of each context with every kind in `types`. The shared code is unchanged. All four
  kinds checked in a browser (pick each, the problem title names the kind).
- **Factory weight.** Each factory context is listed three times in the drill's copy, so new invented studies come up
  about two times in three; a written study such as `quiz-reread` about one time in eighteen.
- One verdict word: Explore now says Refutes, as the drill does; "?" says refutes (the result runs opposite).
- Method tab: no method label until people are sorted (and the sweep checks that); "Not an experiment (no random
  assignment)"; on a phone the door and its switch sit lower, clear of the queue.
- Part B: the vague option's tail varies (four endings of similar length). Part C: the feedback for a correlation names
  the two variables, not groups (and for r near 0 says so).
- Part D: the vague and design-feature options were lengthened (the key was the only longest 45% of the time in
  `ehow`). Every step now passes the per-step 40% test.
- This brief: the Result tab claim about three buttons was stale and is corrected above.
- **Recheck (same day).** Part E's three wrong options now come in three wordings each, and a flaw that already ends
  in ", so ..." gets no second one.
