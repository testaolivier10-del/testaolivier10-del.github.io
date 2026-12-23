# Tools v2: AP® Psychology Development (brief and build notes)

Status: built 2026-12-22 (lean process, branch `claude/tools-v2-psych1`, with Memory lab and Conditioning lab);
waiting for the independent review. Plan: `docs/tools-v2-plans/appsych-development.md`. Premium, unchanged. Decisions
are also in `docs/tools-v2-owner-log.md`; contested points in `docs/appsych-needs-author.md` (`psych-lean1-v2`).

## The one idea
People change in predictable ways across life, and each kind of change has its own story. Four tabs, one idea each
(CED topics 3.1 to 3.6):
1. **Thinking**: how a person reasons changes with age (Piaget's stages, then crystallized and fluid intelligence).
2. **Life stages**: each age brings its own social question (Erikson).
3. **Attachment**: how a toddler greets a returning parent shows the attachment pattern.
4. **Parenting**: warmth and rules together make four styles.

## Research (rule 10)
Lean process: the plan's research stands (Macmillan's Siegler video activities of the conservation tasks: show a stage
by the task the child passes or fails; JoVE on task demands: "?" says the ages are textbook ages and later work found
earlier abilities; OpenStax Lifespan Development 1.3 for the stage tables). Taken: each Piaget stage is a task drawn in
front of the person with their answer drawn (a toy under a cloth, two glasses of juice, a balance reasoned as a
hypothesis). Improved: one person grows along a road of years (sqrt scale, so the first years have room), and the same
road drives Erikson's scenes; the strange situation is one room that plays out (not three static panels).

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Thinking (opens here at age 5; `#thinking`) | Tabs, purpose line, Show me how; a room, the person at the age, the stage's task and their answer (a pill or a speech bubble), the stage pill ("Preoperational (2 to 7)"); past 20, two bars: Knowledge (crystallized) with books, Speed (fluid); the road of years with the age knob and its tag; cause line; Watch a life | The age knob (main; drag anywhere on the road, arrow keys, Home and End): the person grows (eased), the task and answer change; under 9 months the baby stops looking for the hidden toy, from 9 months lifts the cloth. Watch a life: birth to 90 | |
| Explore, Life stages (`#stages`) | The person at the age in a scene for that age (rattle, blocks, a toy plane, a desk, a phone, a job, a bench, a cane), Erikson's stage pill and its question in a bubble; the road and knob | The age knob (main); Watch a life | |
| Explore, Attachment (`#attachment`) | A playroom: a door ("Parent leaves"), the parent, the toddler with blocks, a stranger in a chair; four pattern chips (Secure, Avoidant, Anxious, Disorganized) | The door (main): the parent walks out (the toddler reacts once gone: named), then "Parent returns" (walks back; the reunion named, then the takeaway "The reunion, not the crying, tells the pattern."), then "Start again". A chip: that pattern, back to the start | |
| Explore, Parenting (`#parenting`) | A kitchen at 9:50 p.m.: the parent and a 15 year old at the table, the parent's words in a bubble; a notepad grid, warmth across, rules up, the four styles, the dot | The dot (main; one knob, two values; arrows move warmth or rules): the parent's pose, face and words change, the style's quadrant lights | |
| Test yourself | The drill, 7 kinds (unchanged ids) with the old figures | as before | "Explore" (top bar) |
| "?" | Show me how; Piaget with the caveat, adult intelligence, Erikson's 8 stages, the strange situation, parenting styles with the correlation note, studying age, sources | | close or Esc |

## On screen in Explore (counted, Thinking at 1440)
Outside the picture: 4 tabs (two rows of two on a phone), purpose line (8 words), Show me how, cause line (3 pills),
Watch a life: 3 controls plus the link, about 24 words. On the picture: the person, the task, one answer, the stage
pill, the road with 11 ticks and the knob with its tag.

## What moved (nothing dropped silently)
| Old tool | Now |
| --- | --- |
| Lenses Lifespan, Attachment, Parenting, Aging mind | Tabs Thinking (Piaget plus the aging mind), Life stages, Attachment, Parenting |
| Age slider and "Play a life" | The age knob on the road; "Watch a life" |
| Four lanes at once (thinking, Erikson, relationships, body and roles) | One idea per tab; relationships are the Attachment and Parenting tabs; puberty, the imaginary audience and personal fable, emerging adulthood go to "?" (pointer) and the adolescence drill |
| Strange situation in three panels | One room, the door played step by step |
| Warmth and "Demands and rules" sliders | One dot on the notepad (two values, one knob; no knob moves another) |
| Aging mind graph (crystallized and fluid curves) | Two bars past 20 (from the same curves); the curves stay in the drill figures |
| Drills (7 kinds), contexts, ids, `?seed=`, `#quiz` | unchanged |

## Pool sizes (`scripts/test/appsych-tool-depth.test.mjs`, 1,200 seeds a context)
| Kind | Distinct problems | Floor | Distinct answer sets | Floor |
| --- | --- | --- | --- | --- |
| Piaget's stages | 942 | 600 | 9 | 9 |
| Erikson's stages | 1,061 | 500 | 8 | 8 |
| Attachment | 1,169 | 900 | 16 | 16 |
| Parenting styles | 822 | 750 | 16 | 16 |
| Adolescence to adulthood | 825 | 450 | 10 | 8 |
| The aging mind | 1,069 | 650 | 4 | 4 |
| Studying age | 1,200 | 900 | 914 | 600 |
Was (by story text) 660, 593, 603, 513, 547, 786 and 1,000, with one keyed claim for attachment and for parenting.
Now: three phrasings for each pattern's play, leaving and reunion; 15 parenting homes (was 7); the claim step draws one
of four accurate claims and three of five wrong ones (each names its error). Classification answers are the course's
categories (4 patterns, 4 styles); the answer sets cross them with the claim. Distractors lengthened: the key is the
longest option 25% of the time.

## Accuracy
- Piaget: textbook ranges on the pill (0 to 2, 2 to 7, 7 to 11, 12 and up; the model's bands end where the next
  begins). Object permanence drawn from 9 months (Piaget about 8 months; "?" says infants seem to expect hidden objects
  earlier). The bubbles are the classic answers (conservation fails then holds; "if... then" at 12).
- Adult intelligence: the bars are `(crystallized(a) - 30) / 110` and `(fluid(a) - 30) / 110` of the sketch curves (the
  sweep checks the drawn heights), labeled in "?" as a sketch of the usual pattern; dementia is a disease.
- Erikson: the model's 8 stages and ages. Attachment: Ainsworth's three plus disorganized (Main and Solomon), the
  reunion named; distress drawn small and respectful. Parenting: `parentStyle` unchanged (5 and up counts as high).

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Four tabs; the aging mind joins Thinking past 20 as two bars.
2. The relationships and body-and-roles lanes leave Explore (Attachment and Parenting tabs, "?" and the drills).
3. The strange situation is one room played by the door, with four pattern chips on the picture.
4. Piaget's ranges shown as textbooks print them; object permanence from 9 months.
5. Drill depth: phrasing variants per pattern, 15 homes, claim banks.

## Checks (2026-12-22, all three tools)
- Sweeps (one width per process, light and dark, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920):
  `scripts/tools-v2/appsych-memory-lab-sweep.mjs` 44 states and 644 checks a width, `appsych-conditioning-lab-sweep.mjs`
  54 and 814, `appsych-development-sweep.mjs` 88 and 1,312: 0 failures at every width after the fixes they found (label
  gaps, a clipped pill, narrow trays and chips, the reunion note against the door label). Each checks nothing clipped,
  labels 4 px apart, no text under 11 px, tap targets on what is drawn, the cause line two rows at most and one height
  on phones, no sideways scroll, the screen fit, the first visit cue whole and covering no text, Test yourself showing
  the drill, no console errors, the tool's own agreement probe (numbers, pills and cause line against what is drawn)
  and real pointer taps and drags after the states. Shared runner: `scripts/tools-v2/appsych-lean-sweep-lib.mjs`.
- Perf (`--perf`, CPU x4): median 16.7 ms everywhere; p95 16.8 ms at 390 and 33.4 ms at 1440 for all three.
- `node --test scripts/test/appsych-*.test.mjs`: 157 pass (with the new `appsych-tool-depth.test.mjs`; the fixture
  pages.json follows the real one). `check-appsych-content --check --tools` 0 failing; `build-appsych --check`;
  `check-weight --check` all within; `check-site` OK; `check-legibility` on the three pages clean; `check-tool-use` with
  a local copy of its list: the three tools report one of each event, nothing under automation.
- Not done: no real student test; the independent review and accuracy check are next.

## Review fixes (2026-12-23)

From `docs/tools-v2-reviews/psych1-review-2026-12-23.md` (verdict BLOCK).
- M4: an egocentrism story never offers Theory of mind and a false-belief failure never offers Egocentrism (each such
  template carries its own distractors: conservation, object permanence, scaffolding or pretend play). The cookie and
  crayon box stories (passes at 4.5 to 6) keep Egocentrism. The validator and `development M4` check every seed.
- M5: Erikson has five scenes a stage (40, both resolutions among them: mistrust, shame, guilt, inferiority, role
  confusion, isolation, stagnation, despair) and Studying age ten study descriptions a design (20: vocabulary, reaction
  time, memory span, grip strength, new puzzles, sleep, false belief, picture naming, reading speed, friends, first
  words, peer worry, conservation, couples, volunteering, word recall). The depth test now also counts stories (the
  template behind the text) per category: Erikson at least 4 a stage, 40 in all; Studying age 8 a design, 20 in all;
  Piaget 25, adolescence 18, the aging mind 14 (should fix 12). `development M5` checks the counts and that 1,200 seeds
  reach every template.
- Should fix 11: "A sample of scores for ..."; each group draws around its own usual mean (reaction time falls through
  childhood and rises in later adulthood, vocabulary grows), and the design figure draws each study's own three ages
  (18 months, 2 and 3 for first words, for example), so the picture agrees with the text.
- Should fix 6: one set of Piaget ranges (`PIAGET[i].range`: 0 to 2, 2 to 7, 7 to 11, 12 and up) for Explore's pill and
  the drill's whys ("about ages 12 and up"); "is 10 years old".
- Should fix 7: "busies herself with a puzzle"; "turns away and stays with the toys".
- Should fix 8: "Not this one. No." is now "Not this one." (a leading "No." or "Yes." is dropped).
- Sweep at 390 and 1440, light and dark: 176 states, 0 failures.
