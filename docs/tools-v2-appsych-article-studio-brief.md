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
| Explore, Method (`#method`) | Two rooms and the people walking in; "How people get into the rooms": Coin flip or They choose; the label Experiment or Not an experiment | Coin flip / They choose (main, a two way switch): people re-sort; with They choose the rooms differ before anything is done. Sort them again: a new sorting by the same rule | |
| Explore, Result (`#result`) | The two groups the hypothesis compares, ten scores each, their means, the difference; the verdict Supports or Does not support | The first group's result (main, drag): the scores and the verdict follow. Predicted / No difference / Opposite: set the result. New sample: the same means, new people | |
| Test yourself | The drill, 4 kinds (unchanged ids): the full AAQ, design, results, ethics | as before | "Explore" (top bar) |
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
| Predicted / No difference / Opposite result buttons | Result tab: the same three, plus a dragged result and New sample |
| Slips listed under each part | The slips are the wrong options in Test yourself, with the reason in their feedback |
| (none) | Method tab: random assignment shown as a coin flip against self chosen rooms |

## Pool sizes (`scripts/test/appsych-tool-depth2.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Full AAQ | 11,378 | 6,000 | 9,733 | 5,000 |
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
- A comparison of groups people chose for themselves is labeled "Not an experiment" (see needs-author).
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
