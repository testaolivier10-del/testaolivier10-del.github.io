# Tools v2: AP® Psychology Conditioning lab (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-psych1`, with Memory lab and Development); waiting for
the independent review. Plan: `docs/tools-v2-plans/appsych-conditioning-lab.md`. Premium, unchanged. Decisions are
also in `docs/tools-v2-owner-log.md`; contested points in `docs/appsych-needs-author.md` (`psych-lean1-v2`).

## The one idea
Behavior changes with what comes before it or what follows it. Three tabs, one idea each (CED topics 3.7, 3.8):
1. **Classical**: pairing a tone with food makes the tone alone a signal; alone again it fades; after rest it partly returns.
2. **Schedules**: the rule for when rewards come shapes the pattern of responding.
3. **Consequences**: adding or removing something, pleasant or unpleasant, makes a behavior more or less likely.

## Research (rule 10)
Lean process: the plan's research stands (Sniffy the Virtual Rat: a drawn animal, trial by trial training, a
cumulative recorder as a real object; OpenText BC 7.1 for the acquisition, extinction and recovery curve). Taken: the
trials one at a time with the record growing under the scene; the recorder's paper, pen and reward ticks; all four
schedules on one rat. Improved: the drops are counted into a tube and become the record's point in the same moment; the
dial redraws the whole record at once (with the other schedules left as thin named lines to compare); the
consequences are things moved into or out of a room, so "positive = added, negative = removed" is literally what the
hand does.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Classical (opens here; `#classical`) | Tabs, purpose line, Show me how; a lab wall, a calm dog in a harness on a stand, a speaker ("Tone: neutral", then "Tone: CS"), a dish, a tube counting drops ("CR: 8 drops"), a window ("Rest a day"); under it the record (drops to the tone per trial, food squares, phases named, rests as a night band); cause line; Start over; Watch the classic run | The dish (main): the tone sounds, the drops at the tone fall into the tube, then food (UCS) and drool (UCR); the point lands on the record. The speaker: the tone alone. The window: a night passes (the next tone alone shows recovery). Watch the classic run: 8 pairings, 8 tone alone, a rest, 3 tone alone, then the takeaway. Start over: an empty record. Up to 40 trials | |
| Explore, Schedules (`#schedules`) | A rat in a Skinner box (lever, light, food cup); a dial with FR, VR, FI, VI; the cumulative recorder (5 minutes, total presses), the bold record, a pen, reward ticks, the tried schedules as thin named lines; cause line; Start over; Run 5 minutes | The dial (main; drag, the four stop names, or arrow keys): the record redraws (a 0.7 s sweep) for the new rule. Run 5 minutes: the pen draws in time, the rat presses, pellets drop at rewards, then the takeaway. Start over: only the current schedule | |
| Explore, Consequences (`#consequences`) | A bedroom: a child doing homework, "Right after doing homework:"; on the desk the phone and a ringing nagging alarm; a tray "Out of the room" with a gold sticker and extra chores; a meter "Homework done, over the next weeks"; cause line; Start over | Tap (or drag) a thing (main): it flies into or out of the room; the meter moves up or down over the next weeks; the cell's name appears on the thing ("Negative reinforcement"); then the takeaway. A second thing sends the first one home first. Start over: everything home | |
| Test yourself | The drill, 4 kinds (unchanged ids) with its figures | as before | "Explore" (top bar) |
| "?" | Show me how; classical conditioning, schedules, consequences with the 2 x 2 table, the model, sources | | close or Esc |

## On screen in Explore (counted, Classical at 1440)
Outside the picture: 3 tabs, purpose line (8 words), Show me how, cause line (2 to 3 pills), Start over, Watch the
classic run: 4 controls plus the link, about 26 words. On the picture: the dog, the speaker with its role, the dish, the
tube with its count, the window, 3 action labels, the record (title, 4 ticks, axis, points, phase names).

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| "Tone + food", "Tone alone", "Rest a day" buttons; "Run the classic demo"; "Start over"; "A new session" | The dish, the speaker and the window on the picture; "Watch the classic run"; Start over (a new session is the same) |
| Schedule switch FR/VR/FI/VI, "Play 10 minutes", the ‹ › steppers, the close-up of the last two minutes, the faint comparison (More options) | The dial; "Run 5 minutes" (5 minutes so the pauses and scallops show at full size, no close-up needed); the tried schedules stay as thin named lines |
| Consequences: example picker of 10 stories, three panels, the four quadrants | One bedroom, four things; the quadrant names appear on the moved thing and in "?" (table). The ten stories (now 36) are in the drill |

## Pool sizes (`scripts/test/appsych-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| UCS, UCR, CS and CR | 1,167 | 900 | 720 | 400 |
| Acquisition to recovery | 1,200 | 1,000 | 246 | 150 |
| Reinforcement schedules | 486 | 400 | 8 | 8 |
| Reinforcement or punishment | 477 | 400 | 4 (the four terms) | 4 |
Was 72 (6 scenes), 12, 12 and 10. Now: 24 classical scenes with 24 names, half with a follow-up step (new key `after`:
generalization, discrimination, extinction or spontaneous recovery); records of 6 to 12 pairings, 6 to 12 tone-alone
trials and 2 to 4 after the rest, with a tone, bell, light or metronome, any trial of a phase asked, the mean of the
last four acquisition or the first four extinction trials; 24 schedule templates with numbers and names, and the
extinction question compares this schedule with continuous reinforcement or with its fixed or variable twin (always a
clear answer: partial beats continuous, variable beats fixed); 36 consequence stories (was 10) with names. The
add-or-remove options no longer give the key by length (both are full phrases). Old keys and record ids kept; the
key is the longest option 21% of the time.

## Accuracy
- Classical model unchanged (`classical()`: 30% of what is left per pairing, the same down per tone alone, a rest
  gives back 45% of what extinction took). The tone is labeled CS once the association reaches 0.25 (a teaching
  threshold). The tube counts the drops measured at the tone (the CR); the drool on eating is labeled UCR.
- Schedules: `session()` unchanged, run for 5 minutes (FR 30, VR 30, FI 60 s, VI 60 s); the validator still checks the
  four shapes. One y scale for all four, so steepness compares.
- Consequences: sticker added after homework = positive reinforcement; chores added = positive punishment; phone taken
  = negative punishment; nagging alarm stops = negative reinforcement.
- Animal welfare: the dog and rat are calm; "?" says so.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Three tabs; the actions are things on the picture (dish, speaker, window; dial; the four things).
2. Schedules run 5 simulated minutes instead of 10, so the shapes show without a close-up.
3. The Consequences tab is one bedroom with four fixed things (one per cell); the 10 old examples went to the drill (36 now).
4. The tone is relabeled CS at an association of 0.25 (a teaching threshold).
5. Drill depth: new step key `after`; 24 scenes, 24 schedule templates, 36 operant stories; the extinction question compares two schedules.
6. A second fishing story (VR, casts) was not used: fishing stays the textbook VI example, to avoid a second defensible answer.

## Checks (2026-12-22)
See the report section at the end of `docs/tools-v2-appsych-development-brief.md` (one run for the three tools).

## Review fixes (2026-12-23)

From `docs/tools-v2-reviews/psych1-review-2026-12-23.md` (verdict BLOCK).
- M2, the classical model: the drops on trial n are measured as the tone starts, so they come from the association
  before trial n (`classical()` returns `pre`; `cr = 12 x pre`). Trial 1 brings 0 drops, the first tone-alone trial
  shows the end-of-acquisition level, the first tone after a rest the recovered level. The tube, the record point and
  the CS label all use that value (`roleV`); with no tone yet or after a rest the tube reads "No tone yet". The drill
  record has no reading noise on a never-paired tone; `recordOk` now also demands trial 1 = 0 and a first tone-alone
  trial at or above the last pairing (0 of 1,500 records fail; a noise-free record is the fallback). The drill text says
  the drops were counted "as the tone sounded, before any food". "?" gives the drops on the tone after 8 pairings.
- M3: the phases moved into the model (`segments()`); a tone alone before any pairing is "pre", not extinction, and no
  phase is named for it. Cause line "Tone alone: Trial 1: a neutral tone, no drops yet, pair it with food first". The
  record's "Squares: food given" shows only once a food square is drawn. Sweep state `c-tone-first` and a legend check.
- Should fix 1: "without" in the recovery follow-up ("After weeks of the boss's ringtone without being yelled at...").
- Should fix 2: "1 drop" singular in the cause line and the spoken summary.
- Should fix 9: each wrong schedule's why names its error: the same dimension with the wrong fixed or variable
  requirement, the right requirement on the wrong dimension, or both.
- Should fix 10: with negative reinforcement keyed, Positive punishment's why says something unpleasant is added and
  the behavior goes down, while here something is removed and the behavior goes up. The candy story ends "the parent
  gives in more and more often".
- Tests: `conditioning-lab M2` (pre-trial values, every drill record's shape) and `conditioning-lab M3` (segments, the
  legend and the neutral-tone cause line in the page). Sweep at 390 and 1440, light and dark: 112 states, 0 failures.
