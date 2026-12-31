# Tools v2: Introductory Psychology False Memory Lab (brief and build notes)

Status file for `intropsychology/tools/false-memory-lab.html` (Chapter 7, topic memory-errors; Premium). Standard:
`docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 6. Built 2026-12-30; independent review 2026-12-30: PASS (below).

## The one main idea
**Memory fills in what fits, so a word nobody showed can feel remembered.** The more words point to it, the stronger the pull.

## What it never does (blocking)
- Nothing on abuse, recovered memories or any memory of harm, not even to say that it is left out. The validator rejects such words in every problem.
- It never casts doubt on a person's own memory. "?" says that word lists do not tell how often whole events are invented and nothing about whether any one person's memory is true, and
  that clear, central details are often kept well. The witness problems are everyday scenes (a parcel, a ladder) and are about the interviewer's question, never about doubting the witness.
- The reader is not scored. The six words come back with "you tapped it", no count, no rating, nothing stored.

## Why students struggle (check 1)
From the plan, not opened again: Simons and Chabris 2011 (63% of US adults say memory works like a video camera). In the public, not measured item by item in students.

## Research (rule 10)
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| Hanover College, DRM experiment (opened by the builder; its start page and settings read, the experiment window could not be opened from the cloud browser) | You choose the length of the list and how many lists | A long page of settings first (gray level, fixation time); ends in a bar chart; you cannot change how many words fit |
| King University DRM task (planner: opened, asks for a name, so not run) | Seen, new and missing words mixed | 5 to 10 minutes; a table of rates; why it happens stays hidden |

No tool could be run to its end, so none was really used. d. Ours opens the board afterward: the threads show why that word, and the student can weaken them.

## The design
- **Picture:** a cork board with 15 cards, a desk under it. Cards turn over one at a time; the word is also announced. Six cards on the desk ask which were there. Then the board opens: a red
  thread runs from every word that fits to a violet card that was never there, and light gathers there.
- **Main control:** how many of the 15 belong together (0 to 15). On the open board single cards turn into words that do not fit, their threads go, the light fades.
- **Quiet:** no warning, warned before, warned after; New words. Presets: All 15 fit, Half fit, None fit.
- The missing word is nowhere on the page before the six cards (the sweep checks it).

## Test yourself (seeded, no limit)
Find the false word, Which board pulls harder (number, not share; warnings), Read the results, What went wrong (filling in, misinformation, source mix-up, imagination inflation), Is "sure" right (typed
percent), Ask a fair question.

## Sources, and what could not be read
- Roediger and McDermott 1995, https://psychology.hanover.edu/classes/Cognition/Papers/RoedigerMcDermott%201996%20DRM%20False.pdf (the paper, read through page summaries of two copies that agree): 40% recalled the
  missing word (study 1, lists of 12); study 2, lists of 15 not recalled first: yes to 72% of missing words, 65% of shown words, 11% of words from other lists.
- **Robinson and Roediger 1997 could be opened only as an abstract** (doi 10.1111/j.1467-9280.1997.tb00417.x): recall of the missing word rose steadily with the number of fitting words, and filler words did not
  change it. So, as the plan demands, the tool shows the order only: a slope without a scale and no percentages.
  For the lead: two later papers do quote its ends as 3% (3 words) and 30% (15 words): Roediger and Gallo's chapter and Hutchison and Balota 2005. They disagree on the middle. Whoever gets the paper can add the numbers.
- Roediger and Gallo, http://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/BC_Roediger-Gallo-inpress-1.pdf (page summary): a warning before the lists leaves false recall "about half as great"; one after
  the lists hardly changes false recognition.
- Ours, not measured: the 14 word lists, and the light (n / 15, halved by a warning before). "?" says both.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-false-memory-lab.test.mjs` (9 tests) and the validator (word lists without repeats or give-aways; 200 problems of each kind solved again from the words or numbers).
- `scripts/tools-v2/false-memory-lab-sweep.mjs`: 320, 390, 768, 1024 and 1440, 390, 768 and 1440 dark with motion off, a phone on its side (844 and 667): the whole run, the knob to both ends, warnings, keys,
  three problems of each kind. It found the desk too low at 667 and 768; fixed, and those widths and 1024 were run again with motion off: no problems. No page errors, no sideways scroll, no cards on each other.
- Looked at: 390, 768 and 1440 in light, 390 and 1440 in dark.

## Independent review, 2026-12-30: PASS after fixes
- Driven at 390, 768 and 1440, light and dark, with and without motion, 844 by 390, and real 60 step drags of every knob at 1024 by 768, 1280 by 720 and 1440: every drag reached both ends and none died.
- **Fixed, same in the three tools of this round:** under 1280 px the picture changed its height when the sentence grew a line (now two lines are kept); at 900 by 700 Check sat in the dock's scroll box; with reduced motion the
  first cue was cut off at the edge of the picture, because the kit measures it while the site's 0.01 ms transition still runs (`.tk2-cue` in `tool-kit2.css` could get `transition:none` for every tool).
- **Fixed here:** loose words such as pepper, vinegar, soap, triangle or saddle could hang on the kitchen, music or farm board and be called words that do not fit (`CLASH` in the model now keeps them away; a test checks it). A dream of locking the bike was
  keyed as a source mix-up with the hint "the content is real", which it was not; a recipe trick took its place. A hint said that filler words "neither help nor hurt": they do lower recall of the shown words, so it now speaks of the missing word only.
- **Memories of harm:** every text, scene, hint and reason was read. Nothing names or hints at harm, abuse or recovered memories, no witness is doubted, and "?" says that word lists tell nothing about whether any one person's memory is true.
- 3,000 problems of each of the six kinds solved again, the boards from the word lists and the numbers from the text: 0 disagreements. What went wrong and Ask a fair question were compared with the bank and read, not computed.
- Opened (page summaries): Roediger and McDermott 1995 (40%; 72, 65 and 11%), Roediger and Gallo (warnings), the abstract of Robinson and Roediger 1997. All match. The chapter gives the 1997 ends, 3% with 3 words and 30% with 15; its first author is
  an author of the study, so the lead may add them.

## Open
- No student, real phone or screen reader. Our lists are untested: how strongly each pulls is unknown.
- "Ask a fair question" has 12 scenes in two versions, "What went wrong" 28 stories.
- On a phone the board and the desk are about 640 px tall.

## Files
`intropsychology/assets/tools/false-memory-lab.js`, `.css`, `math/false-memory-lab.js`, `intropsychology/data/tools/false-memory-lab.json`, `scripts/lib/intropsychology-tool-checks/false-memory-lab.mjs`,
`scripts/test/intropsychology-tool-false-memory-lab.test.mjs`, `scripts/tools-v2/false-memory-lab-sweep.mjs`, `assets/covers/tools/intropsychology/false-memory-lab.svg`.
