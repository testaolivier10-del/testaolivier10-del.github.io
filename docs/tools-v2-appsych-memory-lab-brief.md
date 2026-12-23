# Tools v2: AP® Psychology Memory lab (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-psych1`, with Conditioning lab and Development);
waiting for the independent review. Plan: `docs/tools-v2-plans/appsych-memory-lab.md`. Premium, unchanged. Decisions
are also in `docs/tools-v2-owner-log.md`; contested points in `docs/appsych-needs-author.md` (`psych-lean1-v2`).

## The one idea
What you remember depends on when and how you learned it. Three tabs, one idea each (CED topics 2.4 to 2.7):
1. **Word list**: where a word sits in a list changes your chance of recalling it (serial position).
2. **Forgetting**: memories fade fast, then slowly; spaced reviews keep more than crammed ones.
3. **Interference**: an old memory and a new one get in each other's way (proactive vs retroactive).

## Research (rule 10)
Lean process: the plan's research stands (Hanover College and CogLab serial position: the student's own recall is
the data; Nicky Case's "How to remember anything forever-ish": reviews dropped on a timeline bend the curve; the
Stanford Psych 45 demo: 30 s of counting as the switch that removes recency). Taken: the student's own recall lit in
place; a review card dropped on a calendar; counting as the delay. Improved: the class curve is drawn under the very
cards, so "position 9" is the card the student just saw; the forgetting curve's value is the ink of a real fact card;
interference is drawn as digits that fly from one locker into the other's code.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Word list (opens here; `#list`) | Tabs, purpose line, Show me how; a desk with 10 face down cards (positions 1 to 10), a kitchen timer with its state ("Timer off: recall at once"), Start; cause line; New list | Start (main): the cards flip one at a time (1.5 s each); with the timer on, a 30 s counting screen follows; then the notepad on the desk (type a word, Enter; Done). Each remembered word lights its card. Done: every card turns face up, the class curves draw under the cards, your words as filled dots, "You: n of 10". The timer: before Start, recall at once or count first; after recall, swaps which class curve is bold (your own words stay). New list: ten new words, back to the start | |
| Explore, Forgetting (`#forgetting`) | A fridge with a fact card ("el perro = the dog") whose ink is the percent kept on the day you look at; a review deck; "Cram: 3 reviews on day 1"; a calendar sheet with the forgetting curve, "No review" faint, the day cursor and its pill ("Day 30: 61% kept"); cause line; Clear reviews; Watch 30 days | The deck (main): drag a card onto a day (the curve previews while dragging; let go to add), or tap it (Enter) for the next spaced review (1, 3, 7, 15...). A placed review: tap to remove. Cram: three reviews on day 1 (tap again to return your reviews). The day cursor (drag on the curve, or arrow keys): the card's ink and the pill follow. Watch 30 days: the month plays, the curve drawn up to the day, then the takeaway. Clear reviews: no reviews, day 30 | |
| Explore, Interference (`#interference`) | A hallway: last year's locker (24-8-31) and this year's (17-5-40), a student between them, a thought bubble, the time axis "Learned first" to "Learned second" | Tap a locker (main): the bubble fills with that code; two of the other code's numbers fly in and take their places; the arrow of interference draws under the time axis, from the intruding memory to the wanted one, named ("Retroactive: the new code disrupts the old"). The other locker: the other direction | |
| Test yourself | The drill, 4 kinds (unchanged ids), each with its figure | as before | "Explore" (top bar) |
| "?" | Show me how; serial position, forgetting and spacing, interference, a learning styles myth note, sources | | close or Esc |

Leaving the Word list tab or Explore mid list resets the list (no timer keeps running).

## On screen in Explore (counted, Word list at 1440)
Outside the picture: 3 tabs, purpose line (9 words), Show me how, cause line (3 pills), New list: 3 controls plus the
link, about 24 words. On the picture: 10 cards with 10 position numbers, the timer and its label, Start and its one line
note. After recall: the plot (title, 3 ticks, 2 curves with 2 names, 10 dots), "You: n of 10".

## Explore against Test yourself
Explore: free play, nothing graded; the only score is the student's own lit cards. Test yourself: the drill (serial
position study, massed vs spaced study, proactive or retroactive, the forgetting curve), with the same "Kind of
problem" dropdown, record ids `memory-lab:<context>:<step>`, `?seed=` and `#quiz`.

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| Start, "Recall at once" / "After 30 s of counting" choice, typing box in the side panel | Start and the notepad on the desk; the delay is the timer (tap) |
| The class of 30 simulated learners (noisy) | A typical class drawn from the model's probabilities (smooth), both conditions named; "?" says it is a model |
| "Review on day" slider, "Add this review", "Clear reviews", the four presets | Drag (or tap) the review deck; Cram as the massed comparison; Clear reviews beside the player. The "spaced wider" preset is reachable by dragging (2, 6, 14) |
| Interference timeline with "Recall the older one / newer one" | Two lockers; the arrow under the time axis |
| Forgiving recall scoring | unchanged (`ML.score`) |

## Pool sizes (`scripts/test/appsych-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Serial position | 1,200 | 900 | 450 | 300 |
| Massed vs spaced | 2,400 | 1,800 | 1,381 | 1,000 |
| Proactive or retroactive | 527 | 400 | 38 | 36 |
| The forgetting curve | 2,267 | 1,800 | 388 | 300 |
Was (by story text): 3, 2,000, 40 and 2. Now: lists of 10, 12 or 15 words, classes of 20 to 50, four filler tasks
and three paces; the first step asks for primacy or for recency (new key `recency`); half the problems add how far the
last three fell after the delay (new key `fall`); 19 interference scenes (was 4) with 16 names, the "which memory"
answer naming the memory; the forgetting curve's second drop is days 7 to 14 or 14 to 30, and the plan question draws
its right answer from four spaced retrieval plans and three distractors from six. Old keys and record ids kept.
Distractors were lengthened so the key is the longest option 15% of the time (test: at most 40%).

## Accuracy
- Serial position: Murdock (1962); a 30 s filled delay removes recency, keeps primacy (Glanzer and Cunitz, 1966).
  The class curve is `recallP` (the model), labeled "A typical class (model)".
- Forgetting: `retention()` unchanged (20% floor, s = 1.2 days, each review multiplies s by 1 + 4 x the share forgotten);
  the ink opacity is exactly the percent kept on the cursor's day (the sweep checks it). Reviews sit at least 2 days
  (about 30 px) apart so each can be tapped; Cram is the only same-day case.
- Interference: retro = new disrupts old, pro = old disrupts new; named by which memory is retrieved.
- Myth rule: learning styles appear only inside a `psy-myth` aside that corrects them.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Three tabs on the desk, the calendar and the lockers; controls on the picture.
2. The class curve is the model's smooth curve, not 30 noisy simulated learners.
3. After recall the timer compares the class in the other condition; the student's own words stay as recalled.
4. Reviews snap to days at least 2 days apart (wider on a phone) so every placed card can be tapped.
5. The "spaced wider" preset is no longer a button (reachable by dragging); Cram stays as the one comparison.
6. Drill depth: new step keys `recency` and `fall`; 15 more interference scenes; varied list lengths and fillers.

## Checks (2026-12-22)
See the report section at the end of `docs/tools-v2-appsych-development-brief.md` (one run for the three tools).

## Review fixes (2026-12-23)

From `docs/tools-v2-reviews/psych1-review-2026-12-23.md` (verdict BLOCK).
- M1, forgetting plan question: the distractor "Listening to a recording of the notes once, on day 29" is gone (the
  tool's own model gives it 86% on day 30, more than every keyed plan). In its place: "Reading the notes aloud twice in
  a row on day 0, then putting them away" (massed, not retrieval). Each plan now carries the review days the Explore
  model gives it (`FIX_DAYS`, `NOFIX[i][2]`); a test checks every keyed plan beats every distractor on day 30 by more
  than 10 points and that no distractor reviews in the last week (`memory-lab M1` in the tool test).
- Should fix 4: each review adds a small lasting 2 points (`BUMP`) to the level the memory settles at, so cramming
  helps a little, far less than spacing. Day 30: no review 20%, three crammed on day 1 26%, one review on day 2 22%,
  days 1, 3 and 7 46%, days 2, 6 and 14 70%. "?" reads these from the model. The day 2 distractor's why now says the
  gain is mostly gone by day 30.
- Should fix 3: the shape why reads "One day cost n points; the 16 days from day 14 to day 30 cost only m".
- Should fix 5: after recall, the student's dots stay on the student's own condition's curve when the timer swaps the
  bold class curve (the "(you)" tag and the dots now agree).
- Should fix 13: `docs/appsych-needs-author.md` psych-lean1-v2 now gives the model's day-30 numbers (it said about 70%).
- Checks: the four appsych tests for these tools and the depth test pass (31 tests), the appsych content check, check-site,
  check-weight and check-legibility on the three pages pass; the sweep at 390 and 1440, light and dark, 88 states, 0
  failures.
