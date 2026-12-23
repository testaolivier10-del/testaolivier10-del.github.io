# Tools v2: AP® Psychology Social influence (brief and build notes)

Status: built 2026-12-23 (lean process, branch `claude/tools-v2-psych3`, with Stats lab); waiting for the independent
review. Premium, unchanged. Decisions are also in `docs/tools-v2-owner-log.md`; contested points in
`docs/appsych-needs-author.md` (`psych-lean3-v2`).

## The one idea
What other people do, and how we explain it, changes what we do (CED topics 4.1 to 4.3). Ten tabs, one idea each:
Conformity (Asch drawn: group size and one ally), Why go along (normative or informational: how clear the lines are, answers out loud or in private),
Obedience (Milgram: where the learner is, where the lab is), Bystanders (Darley and Latané: how many others hear),
Audience (social facilitation: a good or weaker player watched), Team effort (social loafing: shouting alone or with others), Group
decisions (polarization and groupthink), Attribution (fundamental attribution error, actor observer), Dissonance
(Festinger and Carlsmith: pay for a lie) and Persuasion (central and peripheral routes).

## Research (rule 10)
Lean process. The published numbers are the studies' own: Asch (1951, 1952, 1956) conformity by majority size and
with a partner; Milgram (1963, 1974) obedience by condition; Darley and Latané (1968) percent who helped and mean
seconds by group size; Zajonc (1965) and Triplett (1898) for facilitation; Latané, Williams and Harkins (1979) for
loafing; Festinger and Carlsmith (1959) for ratings by pay; Janis (1972), Myers and Lamm (1976), Ross (1977), Jones and
Nisbett (1971), Petty and Cacioppo (1986) for the sketches. Every study in "?" carries its year and an ethics line
(Milgram's deception and stress, the APA code after it, Zimbardo's prison study as a contested study, not drawn).

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Conformity (opens here; `#conform`) | Asch's line card, the table of people who answer before you, the student's chair, a thought bubble; the board with the published percent | Drag "People who answer before you" (0 to 6 steps, up to 15 people); tap "Ally: one person who answers right" (from 6 people up; below that the board says "not run"). The people's answers and the board follow | tabs |
| Explore, Why go along (`#why`) | A student among peers, how clear the lines are; two bars (fit in, be right), labeled a sketch | Drag "How clear the lines are"; tap "Answer out loud or in private": private answers lower only the fit in bar, unclear lines raise the be right bar | tabs |
| Explore, Obedience (`#obey`) | The lab, teacher, learner, experimenter; the board with the published percent who went to 450 V | Drag "Where the learner is" (silent behind the wall, heard protesting, same room, teacher must touch the learner); drag "Who gives the orders, and where" (Yale lab, run-down office, orders by phone, two peers refuse). Pairings not run say "not run" | tabs |
| Explore, Bystanders (`#bystand`) | The intercom booths and the seizure; the board: percent who reported in time and mean seconds | Drag "Other students who can hear" (0, 1, 4) | tabs |
| Explore, Audience (`#audience`) | A player at the pool table and watchers | Drag "People watching the player" (none or 4); tap "Good player or weaker player": better or worse than alone | tabs |
| Explore, Team effort (`#team`) | Shouting with others (Latané, Williams and Harkins) | Drag "People you believe are shouting with you" (alone, group of 2, group of 6): effort as a percent of alone | tabs |
| Explore, Group decisions (`#decide`) | A table of people with their views (sketch) | Drag "Minutes of discussion"; tap "A like-minded group" (views move to the extreme: polarization) or "A group that wants harmony" (doubts go unsaid: groupthink) | tabs |
| Explore, Attribution (`#attrib`) | A driver cuts in; person and situation weights | Drag "Whose view" (driver behind or driver who cut in); tap "Learn why the driver cut in" | tabs |
| Explore, Dissonance (`#dissonance`) | The peg task and the lie to the next student; the board: later rating of the task (−5 to +5) | Drag "Payment for telling the next student the task was fun" (none, $1, $20) | tabs |
| Explore, Persuasion (`#persuade`) | An ad and a viewer; which route and whether the change lasts | Drag "How much the topic matters to the viewer"; tap "Arguments in the ad: strong or weak" and "Speaker in the ad: famous or unknown" | tabs |
| Test yourself | The drill, 8 kinds, the "Kind of problem" picker | as in every AP® Psych tool | "Explore" (top bar) |
| "?" | Show me how, each tab's idea, tables (Asch, Milgram by condition, Darley and Latané, Festinger and Carlsmith), ethics, sources | | close or Esc |

## Explore against Test yourself
Explore: nothing graded. Test yourself kinds (all contexts list `types`, so the picker renders): conformity,
obedience, bystander, groups, attribution, compliance (foot in the door, door in the face, reciprocity, peer pressure,
halo), dissonance (new), persuasion (new). Record ids `social-influence:<context>:<step>`; old ids kept.

## What moved
The old four situation chips and bar charts became the drawn scenes; the full Milgram table moved to "?". Old drill
kinds kept; their scenes rewritten so each answer has 10 to 14 written scenes mixed with look alike concepts.

## Pool sizes (`scripts/test/appsych-tool-depth3.test.mjs`, 1,200 seeds)
| Kind | Distinct problems | Distinct answers | Floor in the test |
| --- | --- | --- | --- |
| conformity | 1,091 | 25 | 950 / 20 |
| obedience | 792 | 20 | 750 / 16 |
| bystander | 1,196 | 400 | 1,000 / 340 |
| groups | 822 | 9 | 700 / 9 |
| attribution | 865 | 6 | 540 / 6 |
| compliance | 676 | 678 | 570 / 500 |
| dissonance | 1,200 | 470 | 1,000 / 400 |
| persuasion | 969 | 8 | 420 / 8 |
No key is the unique longest or shortest option more than 35% of the time in any step (the test's cap is 40%).
Concept keys come from case insensitive cue checks per class (with twin exclusions) in
`scripts/lib/appsych-tool-checks/social-influence.mjs`; predictions are keyed from the published values.

## Accuracy
Boards show published results only; a pairing a study did not run says "not run". Sketches are labeled. Open points
(Asch's ally, Darley and Latané's seconds, Festinger and Carlsmith's ratings, Milgram pairings, calm crowds) are in
`docs/appsych-needs-author.md` (`psych-lean3-v2`).

## Decisions made for the owner
See the 2026-12-23 rows in `docs/tools-v2-owner-log.md`.

## Checks (2026-12-23)
Sweep `scripts/tools-v2/appsych-social-influence-sweep.mjs` at 1440 and 390, light and dark: 96 states, 1,350 checks,
0 failures. `node --test scripts/test/appsych-tool-*.test.mjs`: all pass. Content check, check-site, check-weight,
check-tool-use (tool-open, touch, mode, use) and check-legibility on the page: clean.

## Not happy with
Why go along, Group decisions, Attribution and Persuasion have no published numbers to draw, so they are sketches. The
persuasion kind has 4 answers only (central, peripheral, lasting, short lived), deep in scenes but narrow in keys.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/psych3-review-2026-12-23.md` (BLOCK, M1 to M5). All five must fixes and S1 to S13 done:
- M1: research options have no citation (it is in the feedback) and no absolute word, keys and distractors alike;
  distractors are plausible wrong numbers or directions; the key's mirror is never shown beside it (fixes S5's give-away
  too). Tests: citation and absolute rates equal within 10 points per pool and as shown; no verdict, first word,
  citation, number, absolute or "because" picks out the key in any choice step (odd one out at most 40%).
- M2: the obedience range feedback reads "10% to 65% here; from none to over 90% across all of Milgram's conditions".
- M3: `FIT` gives each conformity, obedience and bystander scene its own list of changes, with scene wording where the
  default would not fit; the uniform change is gone; the office change is the little-known firm in a run-down building
  (S7). Test: every drawn change is in the scene's list (3,000 seeds per kind); the validator checks it too.
- M4: `#s` fixed; test: no "Name word Name" over 3,000 seeds per kind and no bare name token after a verb in the bank.
- S1 attribution (step 1 per act, situational class), S2 persuasion (route pairs, a motivation or ability change, the
  message for the new situation), S3 per-effect wrong fixes and "More / Less effort than alone", S4 transfer step and a
  small request in foot scene 6 (and a pledge card for the pin), S6 bystander feedback, S8 pronouns (test: no fixed
  she or he beside the named person), S9 the persuasion board and cause line, "says", "wrong answers alone", S10 phone
  layout with three new sweep checks (`scripts/tools-v2/appsych-lean3-layout.mjs`), S13 Zimbardo in "?" and signed
  Festinger and Carlsmith ratings. Asch's ally from 6 people up.
- Checks: sweeps at 390 and 1440, light and dark, 98 states, 1,650 checks, 0 failures; `node --test` on the appsych tool
  tests and depth3: 105 pass; content check, check-site, check-weight, check-legibility: clean.
- Open: the "two others obey at once" change (keyed more likely) is reasoned from Milgram's refusing-peer result, not a
  study of its own: `psych-lean3-v2` in `docs/appsych-needs-author.md`.

### Recheck fixes (2026-12-23)
Recheck (in the review file): M1 to M4 pass. Applied with its wording: N1 (informational predict label "rely on what
the others do"), the `peersObey` feedback and "This time, # sees", N2 (online-bystander feedback); optional: the
`replic` topic on the 80% distractor, research key lengths (unique shortest 5% conformity, 12% obedience, tested under
30%), "#'s" first mentions, the door-in-the-face reciprocity note, the Zimbardo line with Le Texier (2019). New tests:
N1, peersObey wording, research shortest rate and the replication pairing. Checks: 109 tests pass; content check,
check-site clean; both sweeps at 390 and 1440, light and dark, 0 failures.
