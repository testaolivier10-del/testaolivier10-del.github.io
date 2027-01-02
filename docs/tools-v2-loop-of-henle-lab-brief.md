# Tools v2: Human Physiology Loop of Henle Lab (brief and build notes)

Status file for `humanphysiology/tools/loop-of-henle-lab.html` (chapter `kidney-physiology`, topic `loop-of-henle-countercurrent`,
also `adh-urine-concentration`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence:
`docs/college-courses-3-tools/humanphysiology.md`, pick 6. Built and redrawn 2026-12-31. **Independent review 2026-12-31: PASS**, with the fixes below; where the review and the notes under it differ, the review is current.

## The one main idea
**A small step at every level, repeated while the fluid turns back on itself, adds up to a large gradient, and that gradient is what
lets the collecting duct make concentrated urine.**

Care: the kidney is invented and the words say so. No advice on kidneys, water or any medicine; the validator fails the build on
advice ("you should drink", "talk to your doctor", "your kidneys"). The blocked-pump case names no drug and no dose.

## Why students struggle, and why a tool
The planner graded the evidence **fair**. [Grow the Gradient](https://qubeshub.org/publications/2581/?v=1) (read by the planner) lists the wrong ideas its authors expect (salt and water
leaving everywhere along the loop, urine being made concentrated inside the loop) and says students got stuck on the sums; its 92
students gained no more from a board game than from a lecture. [Katz 1998](https://scispace.com/pdf/some-teaching-tips-on-the-mechanisms-of-urinary-1og6e5odrx.pdf) (read by the planner) explains why the climb from small steps
frustrates students. The null result is the design brief: moving pieces and doing the arithmetic by hand is not enough, so here the
machine does the arithmetic and the student decides the moves.

## Research (rule 10), 2026-12-31
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [NetLogo Kidney Reabsorption](https://ccl.northwestern.edu/netlogo/models/KidneyReabsorption) (driven in the cloud browser through NetLogo Web: setup, go; at 80% water and 10% salt it had taken up 26 of 100 water and 28 of 300 salt after 145 ticks, 40 and 70 after 394) | Water and salt have their own chance of crossing the wall, so a student can set the two limbs' walls themselves and watch the two counts part company | One straight tube: no turn, no neighbouring limb, no tissue and so no gradient at all. The output is four counters and a percentage plot, and the "kidney" is a black lumen with brown walls |
| Grow the Gradient (its rules read by the planner; a printed board game, nothing to drive) | It splits the process into the two moves a student can carry out, "pump" and "flow", which is the move this tool borrows | A table, cards and mental arithmetic: its own trial found no gain over a lecture, and the authors report students getting stuck on the sums |
| [The Physio Lab](https://thephysiolab.co.uk/learn) (opened: its tool library has cardiac and ECG tools only; no renal tool to drive) | — | Nothing covers this concept there, which is the gap |

No free working multiplier turned up in the planner's two searches or in this builder's one.

d. Ours: the two moves are a lever under the student's thumb, the tissue colours with depth as the gradient grows, and any one part of
the machine (the pumps, the loop's length, the blood's speed, ADH, even the watertight wall of the rising limb) can be taken away.

## The design
- **Picture.** A wedge of kidney from the cortex down to the tip, each level tinted by how salty the tissue is, with one loop drawn in
  it: the falling limb, the bend, the rising limb with a pump in its wall at every level, and a collecting duct beside them. Every box
  of fluid carries its number. A scale of saltiness stands at the right, the fluid leaving the loop is labelled at the top, and the
  urine at the foot of the duct.
- **Main control.** One lever beside the picture: pull it up and the pumps make their step, let it go and every box moves on by one.
  Hold it up and the two moves keep going, so the climb can be watched.
- **Quiet choice.** One what-if under the cases: let water out of the rising limb as well.
- **Six cases:** fresh start, a short loop, a long loop, pumps blocked, fast blood flow, ADH off. A case sets the whole machine and
  keeps the gradient already built, so a student can watch one wash away.

## Test yourself (seeded, endless; `?seed=4242&type=after` opens one)
The next step at one level (the tissue, the limb or the average), what leaves each wall (both limbs, the duct, the vessels), how far a
given loop has climbed after n rounds (worked by the same two moves), what flattens the gradient, the urine with and without ADH, and
where the fluid is most dilute or most concentrated. Two kinds hide the numbers on the picture while the question is open, and the
picture moves to the problem's own loop at Check; the lever is not live in Test yourself.

## Model
- The two moves are the notes' own: at each level the average of the rising limb and the tissue, then half a step of 200 mOsm/L each
  way; the falling limb equilibrates with the tissue; then every box moves on by one, with fluid of 300 mOsm/L entering at the top.
  The notes' worked panel is in the test: 400 and 400 give 500 and 300, and 300 and 200 give 350 and 150.
- After each round the vessels carry a share of each level back toward 300: w = 0.88 × 0.73^depth, never under 0.14, and 2.2 times
  that with fast blood flow. These are tuned numbers, not measured ones, and the "?" sheet says so. They were chosen so that the
  usual six-level loop settles at the course's own figures: 1,196 mOsm/L at the tip, 317 in the cortex, 117 leaving the rising limb,
  and urine from 67 (no ADH) to 1,196 (ADH), against the notes' 1200, 300, 100 and 50 to 1200.
- The fluid leaving the loop is the cortical tissue minus one step, which is the same pump working on in the cortex; that is where the
  notes' 100 mOsm/L comes from.
- With the pumps blocked or with water let through the rising limb, nothing separates and everything comes back to 300: the urine is
  then as concentrated as plasma, which is what a loop diuretic does (no drug and no dose is named).
- Simplified, and said under "?": pump and flow are separate moves; each level is one box; urea and the unsettled mechanism of the
  inner medulla are left out ([Sands and Layton 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2709207/), read: the inner medullary single effect "has not been definitively identified",
  slower medullary blood flow improves concentrating ability and faster flow spoils it, and a human reaches about 1200 mOsm/L and as
  little as about 50); and the model's long loop goes above 1200 at its deepest level.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-loop-of-henle-lab node scripts/tools-v2/loop-of-henle-lab-sweep.mjs 390,1440`: 408 checks, 0 problems. It pulls the
  lever four times and checks that the tip climbs each time, works the lever with the keys, clicks every case and pulls again, turns
  the what-if on and off, and answers every problem kind right and wrong; at every stop the cause line, the screen reader label and
  the model are checked against one another, the picture keeps its height, the controls stay inside the picture and off each other,
  and a blind question never shows its own numbers.
- `node --test scripts/test/humanphysiology-tool-loop-of-henle-lab.test.mjs` (8 tests): the notes' worked step, where the usual loop
  settles, the model against a second run of the same two moves at four lengths and six settings, that it climbs and then stops, what
  each change does (including a built gradient washing away when the pumps stop), 400 sentences, 400 problems of each of the six kinds.
- Screenshots at 390 and 1440, light and dark, looked at: `/tmp/lh-shots`. Fixed after looking: the wedge left a wide empty band and
  the tissue numbers sat at its far edge, the bend was a dark blob, the "falling limb" label was covered by the what-if button (which
  moved out of the picture to a quiet line under the cases), the numbers were cut off inside their boxes on a phone, the lever's rail
  ran the wrong way (so pulling up did nothing) and was so long that a short pull did nothing either, and two cases could add up so
  that neither was marked.

## Scene redrawn 2026-12-31 (reviewer: this is a new picture, not the one built first)
Model, controls, numbers and problems unchanged. A drawn slice of medulla in a cut kidney, with a small kidney that marks where it comes from. Walls are made of cells: thin and flat down, thick with mitochondria and a pump at every level up, square with ADH's water channels in the collecting duct. Tissue and fluid share one color scale (100 to 1300 mOsm/L) and one count: a green grain is 100 mOsm/L. In a pump, salt leaves through the pumps and water through the falling limb (and the duct with ADH); in a flow, every number rides on by one place round the bend (it used to slide the wrong way). The vasa recta run alongside, faster in Fast blood flow, and the duct ends in a drop of urine that deepens with its concentration. Pump and Flow are written on the lever's plate instead of a tag that covered a number. The sweep now also checks that the painted walls belong to the layout shown.

## Independent review, 2026-12-31 (reviewer did not build it): PASS
Driven after the redraw at 320, 390, 768, 1024, 1280 and 1440, light and dark, motion off, by mouse (held and let go), touch events and keys. Sweeps after the
fixes: 1,734 checks, 0 problems. The machine rebuilt by the reviewer settles at the same 879 mOsm/L from cortex to tip. Problems solved again from their
words by the reviewer's own code: "next", "after", "urine" and "flat" by calculation, "leaves" and "dilute" by reading every text: 0 disagreements after the fixes.

**Problems that could not be solved from their words, or had two answers, fixed.**
1. "How far it has climbed" needed the model's tuned blood loss, which no student has, and its second hint gave the answer away. Now "Pump, flow, pump again":
   the two deepest levels, four numbers, worked on paper.
2. Urine without ADH: the key took off 50 mOsm/L that the words never named, and refused the number they gave. The words name it now. Half the problems go on
   to the liters a day's solute needs.
3. "What flattens it": with the pumps blocked, "the rising limb never goes dilute" was true too. Reworded; two changes that raise the gradient added.
4. "Where is it most dilute" had two problems in all, and the picture printed the answer. It now has its own numbers, and loops where the answer is nowhere.

**Wrong science or words, fixed.** The vessels "take up salt and water together on the way down": on the way down blood loses water and gains salt, on the way up the
reverse (problems and "?"). The sentence claimed a step of 200 with the pumps blocked or the limb leaking, said "everything is at 300" after the first pump,
and said "still climbing" for ever at the top of a pump. "Leaves at 100" stood over a fresh loop at 300, and "112 left" over a box of 200: it now says where the
box ends, and why.

**Behavior, fixed.** Blocked pumps, fast blood and ADH off did nothing on a fresh loop; they now start from a loop that has been running. One arrow key is one move
(it took twelve). The sentence follows the numbers as they ease; the sweep checks it. A question stands beside a fresh loop, and Check shows the loop of
the words. The sentence outgrew its room at 320, 390 and 768.

**Not blocking.** Just after a flow the rising limb can read saltier than the tissue beside it: that is the paper model's half step, as in the notes.

## Open
- The tissue column repeats the duct's numbers while ADH is on, because that is what equilibrium means; a reviewer may prefer one of them.
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/loop-of-henle-lab.js`, `.css`, `math/loop-of-henle-lab.js`, `humanphysiology/data/tools/loop-of-henle-lab.json`,
`scripts/lib/humanphysiology-tool-checks/loop-of-henle-lab.mjs`, `scripts/test/humanphysiology-tool-loop-of-henle-lab.test.mjs`,
`scripts/tools-v2/loop-of-henle-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/loop-of-henle-lab.svg`, one entry in
`humanphysiology/data/pages.json` and one line in `scripts/lib/course-homes.json`.
