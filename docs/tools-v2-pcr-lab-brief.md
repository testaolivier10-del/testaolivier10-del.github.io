# Tools v2: Cell and Molecular Biology PCR Lab (brief and build notes)

Status file for `cellbiology/tools/pcr-lab.html` (Chapter 8, topic pcr-qpcr, Premium). Standard: `docs/tools-v2-standard.md`.
Built 2026-12-28. Independent review 2026-12-28: PASS (below).

## The one main idea
**Two primers mark the ends of a piece of DNA, and each cycle at most doubles what lies between them.**

## Why students struggle
- Reverse primers: 88% could not write a reverse complement before a PCR unit, 85% could design a reverse primer at its end, and five
  months later 37% could. 42% wrote a forward primer instead (Phillips et al. 2008, CBE Life Sci Educ, cbe.07-07-0052, PMC2262110).
- The same paper: students believed that both primers bind the sense strand, and that only target DNA is made.
- Most know the steps but are unclear on how primers are designed and why they pick out one piece (PMC9753725).
All read through summaries. So: the primer is drawn on its strand and turned round to be written, and early copies are seen to be too long.

## The best existing tools: rule 10, parts a to c (opened in a browser 2026-12-28)
| (a) Tool | How far it was used | (b) Smart, and used here | (c) Confusing, missing or annoying, and fixed here |
|---|---|---|---|
| Learn.Genetics, All About PCR (Utah) | First seven screens, up to "drag primer 2". The bobbing primer could not be grabbed by my browser, so the cycles after it were not seen | You put the primer on the strand it fits, letters under letters | Six screens of narration before the first action, and Next stays locked. No 5′ or 3′ on the strands or primers |
| LabXchange, PCR Primer Design | All of its chapters reachable; four of seven read | Forward and reverse primer each shown on its own strand with 5′ and 3′; length, GC and melting temperature beside each primer | It is a scroll through text with a small picture. In what I saw nothing can be tried, so a wrong primer is never seen to fail |
| LabXchange, Amplifying Power of PCR | Intro and graph opened, cycle setting opened | Separates target from "overhang" products and says how many of each | Two graphs of numbers. Where the long products come from is one still picture |

**(d) What ours does better:** you move every strand yourself through heat, cool and warm, see which copies are too long and why, and design
primers on a real gene where a wrong one fails in front of you.

## The design
- **Copy a piece:** one knob rides on the temperature curve (95, 60, 72 °C). All strands of cycles 1 to 4 are drawn. The yellow band is the
  target, so a copy that is too long sticks out. A double strand that fits on both sides gets a gold frame (first in cycle 3). Then the
  pieces go into a PCR tube for cycles 5 to 30; every piece is drawn up to cycle 10.
- **Design primers:** human β-globin and its near twin δ-globin. Drag the two ends; the letters lie under each primer, purple where the twin
  differs. Turn a primer round, make it longer, change the temperature. The card shows the primer as it is written; the reverse primer
  visibly turns 180° on its way there (tap the card to see it again).
- **Count with qPCR:** two glowing tubes and their curves. Drag a crossing and the starting amount follows.
- Colors: blue gray old strands, green what the forward primer starts, orange the reverse, yellow the target, purple the twin, teal polymerase.

## Test yourself (seeded, no limit), five parts, 29 kinds of problem
Design primers (7), pick a temperature (5), count the strands (9), read a qPCR (6), compare samples (5, shared words with the notes: controls,
reference gene, ΔΔCt). Every problem has a picture of its own numbers. `?seed=12&type=design` opens one; `?tab=pri` or `?tab=q` opens a tab.

## Model and accuracy
- Strands are copied one by one (`copy`, `tree`); counts come from them (`census`). After cycles 1 to 5: target strands 0, 2, 8, 22, 52; double
  strands with both at target length 0, 0, 2, 8, 22; too long 2 more each cycle. A second model in the check copies real letters and agrees.
  A textbook page says the same: single in cycle 2, double in cycle 3 (mun.ca/biology/scarr/PCR_in_detail.html, read through a summary).
- Sequences read from NCBI's viewer: NM_000518.5, NM_000519.4, NM_000207.3, NM_002046.7, M62653.1 (coding parts).
- Melting temperature: the course's rule in nucleic-acid-structure, 2 for A or T, 4 for G or C (Wallace rule; also Agilent's primer guide).
  Pairing about 5 °C below the lower one (NIJ training page). Both read through summaries.
- Simplified, and said behind "?": 5 °C off per wrong letter (IDT gives 1 to 18), a step instead of a slope at the melting temperature, a
  wrong last letter stops copying completely, a 1,000 letter template, primers drawn three times too long, DNA drawn flat.
- qPCR line set so that 1,000,000 copies cross at cycle 16, as in the notes (then 22.6 and 29.3 for 10,000 and 100).

## Checks run (2026-12-28)
- Node tests: 11 pass. Every copy starts at a primer, runs opposite to its template and grows only at its 3′ end; strands part only when hot,
  primers land only when cool. 300 problems of each type solved again by a separate checker, planted mistakes caught.
- Chromium at 320, 360, 390, 768, 844 by 390, 1024, 1440, 1920 in reduced motion: 1,856 moments, every kind of problem answered wrong then
  right. No page errors, no sideways scroll, names never touch.
- With motion on at 1440: knob dragged past both ends, keys, Play, a primer dragged into the other, turned round, 33 and 70 °C. Median frame 17 ms.
- Dark looked at by eye at 390 and 1440. Seen beside Gel Lab at 1440: same level. Not put beside the water pollution flagship.

## Independent review (2026-12-28): PASS
- **Science, solved again with the reviewer's own code:** strands and double strands for cycles 1 to 10 copied letter by letter on made up DNA, all
  equal to `census`. All five sequences equal NCBI's coding records letter for letter; the globins differ in 32 of 444. 20,000 random primer pairs on
  both genes (strand, direction, melting temperature, wrong letters, landing, growing, length): no difference. Two of each of the 29 kinds read by hand.
- **5 °C per wrong letter:** no answer key uses it. The twin problem goes by the number of wrong letters and the 3′ end, and says so. In Explore it only sets when
  a poor match lets go. The one idea it could blur, that the place of a wrong letter does not matter, is met by the 3′ end rule and by "?". Kept.
- **Is it too much?** Three tabs, one idea and one main control each, and the first needs one drag. Nothing cut. Quieter now: a session never opens
  with one of the hard kinds, and "5 cycles sooner", not "5.0".
- **Fixed:** at 320 px the strand count ran off the picture from about cycle 14 (now short numbers, and the 2 old strands leave the row); the knob's
  "cycle 14" tag was cut off on phones; the knob sat on the temperature labels; answer marks touched at 320; the reading "2,620,000" stood above a worked
  2,621,440; "1,9" is now read as 1.9; a primer's letters no longer break over two lines in the solution.
- **Tried to break it:** knobs dragged far past both ends, nine quick turns, both temperature ends, tabs, theme and width changed together, odd answers. No errors.
  Sweep run again after the fixes: 1,856 moments at eight sizes, no page errors. Left: two qPCR knobs touch at 320 when set almost equal or
  next to the cycle line; both can still be dragged and keyed.
- Rule 10's parts a to d are there, and the tool does what (d) says.

## Open
- No real phone, screen reader program or students.
- The home page's tool line (`scripts/lib/course-homes.json`) is left to the lead.

## Files
`cellbiology/assets/tools/pcr-lab.js`, `.css`, `math/pcr-lab.js` (`CelMath.pcrLab`), `cellbiology/data/tools/pcr-lab.json`,
`scripts/lib/cellbiology-tool-checks/pcr-lab.mjs`, `scripts/test/cellbiology-tool-pcr-lab.test.mjs`, cover
`assets/covers/tools/cellbiology/pcr-lab.svg`.
