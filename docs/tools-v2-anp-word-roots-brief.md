# Tools v2: A&P Word roots (brief and build notes)

Status file for the v2 rebuild of `anatomy-physiology/tools/word-roots.html` (rollout row 71, group M, free). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/anp-word-roots.md`. Branch `claude/tools-v2-anp2` (with Calculators). NOT merged: the independent
review comes first. Decisions made for the owner are one line each in `docs/tools-v2-owner-log.md`.

## What the old tool does (kept whole in Test yourself)
`anatomy-physiology/data/tools/word-roots.json`: 700 parts (86 prefixes, 506 roots, 108 suffixes, each with meaning and
origin) and 957 real terms (segments, literal and real meaning, topic; no two built from the same parts, no two with the
same meaning). Modes: Decode (each part's meaning, suffix first, then the whole; `word-roots:<term>:decode`), Build (a
meaning, tap part cards; `word-roots:<term>:build`), Part bank; a topic filter that keeps the ordering rule. Rollout:
"the free mode (Decode) is a multiple choice quiz" (rework).

## The one idea and the screens
**A medical word is built from parts (prefix, root, ending), and its meaning is built from theirs.** Owner's bar
(2026-12-23): a word builder where parts snap together and the meaning assembles from them, body region and organ roots
placed on a drawn body, only real terms.

1. **On the body.** A person in anatomical position with the trunk opened (brain, eyes, nose, throat, windpipe, lungs,
   heart, liver, stomach, spleen, pancreas, kidneys, intestines, bladder, hip bones; arm, hand, skin, a vein, thigh,
   muscle, knee, shin bone). 27 places (`body` in word-roots.json, 169 terms): tap one and its root snaps onto the word
   strip; the tray (Prefixes, Roots, Endings) offers only the parts of real terms about that place, and a tile lights
   only if a real term is built from the placed parts plus it. Tap one: it flies to the strip, its meaning appears under
   it, and when the parts make a term the word is spelled (each part in its colour, linking vowels plain) with
   "Literally: …" and "Means: …" from the bank. The organ shows the ending: -itis inflamed (red, throbbing), -megaly
   enlarged, -ectomy lifted out, -tomy an incision, -ostomy an opening, -scopy a scope with its light, -algia pain marks,
   -oma a lump, -gram a trace; other endings light the place. Tap a part on the strip to take it off.
2. **Any word.** The same strip and tray for a family of real terms sharing one part (any prefix, root or ending with
   at least four terms; ten dealt), "Deal new parts" for another family.

One colour per kind of part everywhere (prefix purple, root teal, ending orange). The cause line: the parts in their
colours + … → the term. "?" explains prefix, root, ending, linking vowels and the reading order (ending first).

## Test yourself
"What to practice" (on the stage): five generated kinds and **Decode and build all 957 terms** (the old tool unchanged:
Decode, Build and Part bank as a small inner switch, every item id and record). Each question shows the term as tiles
on the stage with the asked part outlined and "?" under it (the body too when the term's root is a body place); the
answer marks the options in words ("Correct:", "Your answer:"), fills in the meanings, lights the organ with the
ending's picture, then the finished card ("Next question", "Try this one again", "Full explanation", "Read the lesson").

| Kind | Pool | Distinct questions / answers (20,000 seeds) | Key only longest / only shortest |
|---|---|---|---|
| What a prefix means | 417 terms with a prefix | 428 / 80 | 1% / 1% |
| What a root means | 898 terms with a root | 1,105 / 465 | 0% / 4% |
| What an ending means | 854 terms with a suffix | 885 / 100 | 0% / 4% |
| What a whole term means | 957 terms | 957 / 957 | 3% / 4% |
| Find it on the body | 159 terms on 27 places | 159 / 27 | (tap) |

One defensible answer: part meanings are offered only when no distractor shares a content word with the key or with
another option (so nephr/o and ren/o, or -al and -ic, never sit together); a part with two meanings shows both in one
option ("cartilage (literally gristle; also grain)"). Distractors are chosen one longer and one shorter than the key
where the pool allows. Items `word-roots:<term>:part | :meaning | :body`; a review link `#<term>` opens that term's
meaning question. No repeats: 25 fresh seeds until the question is not among the last 30 of that kind.

## Research (rule 10)
Not opened in this session: the plan's sources were read as text only (Wisc Online's digestive word builder, HKU Medical
Terminology Web, the ecampusontario workbook, Duolingo's tap to place tiles). Taken: the body part as the anchor of the
word, the reading order (ending first), tiles placed by a tap with the result on the tile. What ours adds: only real
words can be made (the tray lights only parts that lead to a bank term), and the organ acts out the ending.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Two Explore tabs (On the body, Any word); the plan's prefix instrument tab is folded into Any word (prefixes are
   built there) and Test yourself (What a prefix means).
2. 27 places with curated term lists: a term is listed at a place only when it is about that place (gastrulation,
   cholecystitis, blastocyst, polycystic, adrenergic, the mesonephric terms and heart or gut muscle terms are left out of
   the stomach, bladder, kidney and muscle places). Tissue roots (skin, muscle, bone, joint, vessels) sit at one example
   spot each (forearm skin, thigh muscle, shin bone, knee, forearm vein).
3. No mouth place: at phone size it would sit on the nose; or/o, gloss/o, dent/i stay in Any word and Test yourself.
4. Tiles show the part as written (the first of its forms: de- for the bank's "de-down-", a- for "a-, an-"); two parts
   written alike in one family get a word of meaning beside them.
5. Generated questions are new items (`:part`, `:meaning`, `:body`); the old Decode and Build keep theirs.
6. The finished card waits 0.9 s after an answer so the marks and the picture are seen first (at once with reduced
   motion).

## Accuracy
Every part meaning, origin, literal and real meaning is the bank's (reviewed with the course); nothing in Explore or Test
yourself writes a new meaning. New text: the 27 place names and the ending pictures (see decisions). The places' term
lists were checked one by one (each term contains one of the place's roots and is about that place; the validator
`scripts/lib/anp-tool-checks/word-roots.mjs` now checks the roots and terms of every place). Points for a person:
`docs/anp-needs-author.md`, "Word roots, tools v2 (wr-*)". The independent review should repeat the check.

## What was built
- `anatomy-physiology/assets/tools/word-roots-explore.js` and `.css` (new): the body drawing, the builder, Explore, the
  generated kinds, the Test yourself panel and the stand in studio for the old tool (`AnpWordExplore.start(studio)`).
- `anatomy-physiology/assets/tools/word-roots.js`: the stand in studio and `ready()` after its data loads.
- `anatomy-physiology/data/tools/word-roots.json`: `body` (27 places); validator extended; built copy in
  `assets/tool-data/word-roots.json` by `scripts/build-anp.mjs` (unchanged code: it keeps the key).
- `anatomy-physiology/data/pages.json`: `"kit2": true`, the new script and stylesheet, new blurb, lede and desc.
- Tests: `scripts/test/anp-tools-v2-calc-words.test.mjs` (floors, one defensible answer, length cues, places);
  sweep `scripts/tools-v2/anp-word-roots-sweep.mjs` (every place tapped and a word built, five Any word deals, each word
  a bank term, the body keeps its shape, nothing outside the stage, no text under 11 px, the cause line at most two rows
  on a phone, a question of every kind).

## Not done, and what I am not happy with
- 390 and 1440 sweeps only (light and dark); no ten width sweep, no real phone or screen reader pass.
- On a phone the body is small (40% of the screen) and the head's pins are close (about 16 px apart); the kit's nearest
  pin rule picks the right one, but a reviewer should try it with a finger.
- The body is drawn well enough to read, not at flagship detail; the kidneys are drawn in front of the cavity, faded.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/anp2-review-2026-12-23.md`. Decisions made for the owner are rows of that date in
`docs/tools-v2-owner-log.md` and spec decision 109.

Must fixes:
4. Find it on the body: every place that one of the term's roots names is right (`placesOf` in `make`; 15 of the 159
   terms have two: nasolacrimal eye or nose, myocardium heart or muscle, osteoarthritis joint or bone, bronchopulmonary,
   gastroenterology and the rest). The kit marks only the asked pin, so a tap on another right place is marked right
   and its card shown by the tool. A term with one place names its root in the question ("Tap the body part that the
   root gastr/o in gastric names"); with two, the feedback names both roots and says "Either place is right".
5. Part questions: synonym groups count as one content word (`SYN`: above/over/upon/up, small/little,
   condition/state/process/quality, making/producing/formation, stomach/belly/abdomen, in/within/inside, one/single
   and about 30 more), so none of the review's pairs can sit together; and the meanings of any part written the same way
   as the asked one (in- in or not, ana-, de-, gastr/o) are left out, which also settles the same-form prefix should fix.
6. Whole-term questions: synonym terms are kept apart (`synTerms`: a listed pair such as tetraplegia and quadriplegia,
   unipolar and pseudounipolar, hemolysis and hemolytic; a term whose meaning names the other; or a "relating to" or
   "describing" term built from the same parts).

Should fixes:
- -ostomy lights its opening (the effect key was '-stomy').
- The why no longer repeats itself ("gastr/o means stomach." and "lacrim/o means tear, the eye").
- At 390 the body is half the screen's height (was 40%), so pins are farther apart (head pins about 16 to 20 px) and
  the place's card lands beside its pin; each pin's card prefers its own side of the body.
- At 1440 the builder runs the body's full height (the tray takes the room and centers its rows), so no empty band.
- The first question reads "Question 1".
- Not done: zoom on the head at 390 (a kit change; the pins work, a second tap corrects a near miss).

Checks: three new tests (every term's accepted places include each root's place; no distractor synonymous with the key
by the groups or a same-spelled part's meaning, 4,000 seeds per part kind; no synonym term pairs, 20,000 seeds) and the
sweep's new check that no Explanation button shows before an answer (390 and 1440, light and dark, 33 checks each,
0 failures).

Recheck fixes (2026-12-23, after the recheck in the review file): M5 had more synonym pairs in the full pools. shape,
shaped and form joined the SAME group, and 16 groups were added (bile/gall, nerve/nervous, sugar/sweet/glucose,
atrium/entrance/hall, join/joined/joining/yoke, mill/millstone/grinding/molar, thread/fiber, appear/appearance/show,
urine/urinate, twin/double, testis/testes, receive/take, rule/control/regulate/adjust/law, fat/grease/tallow,
wide/widen/broad, shin/shinbone). A new test reads every part's whole distractor pool (`candidates(id)`, not seeds):
none shares a content word or group with the key, none is one of the recheck's 28 pairs (checked by part id), and every
part keeps 3 or more distractors. subcutaneous and hypodermic were added to SYN_TERMS.
