# Review: AP® Biology lean group 2 (Meiosis and nondisjunction, Lac and trp operons), 2026-12-22

Independent lean review of branch `claude/tools-v2-bio-lean2` at `509702121`. Briefs:
`docs/tools-v2-bio-meiosis-nondisjunction-brief.md`, `docs/tools-v2-bio-operons-brief.md`. Checked at 390 and 1440,
light and dark (Premium unlocked by routing `assets/premium.js` in the test browser only), the generators sampled in
node through `scripts/lib/apbio-tool-checks/_shared.mjs`, and `node --test` on the apbio tests for these two tools
(meiosis, operon, validators, seeded: 5/5 pass). No code changed.

## Verdict: BLOCK (four must fixes, all small)

The science of both models is right, the pictures teach the concept, and every number I compared in Explore agrees
with what is drawn at the same moment. The blockers are one stale "?" table, one silent tap, one self-contradicting
explanation and one keyed answer that is true only under an unstated assumption.

## Must fix

1. **Meiosis "?" does not follow the tap.** Make an error in Explore (tab 2, tap the middle chromosome): the picture
   and the cause line show gametes 3, 3, 4, 2 ("1 n + 1, 1 n − 1, 2 n"), but "?" still says "This setting: 2n = 6, no
   error" with four gametes of 3 (n) and zygotes 6 (2n). Right: "the middle chromosome's sisters stuck in meiosis II,
   cell 2", gametes 3, 3, 4, 2, zygotes 6, 6, 7, 5. Same in tab 1. Cause: `refHtml()` runs only on a tab change and
   at boot. Fix: call `refHtml()` in `tap()` (and when the replay ends). Changes shown numbers, not content text.
2. **Make this gamete: a tap that does nothing visible.** Tap a pair at metaphase I (it sticks, the cell plays to the
   gametes), then tap a chromosome to try a meiosis II error: nothing happens on screen. The reason ("One error at a
   time: let the stuck pair separate first (tap it before anaphase I).") and every other tap confirmation ("The long
   pair will stay together in meiosis I", "In cell 2, these sisters will stay together in meiosis II") go only to the
   screen reader region (`mLive`, class `tk2-sr`). This is exactly where the tap's meaning changes (stick a pair before
   anaphase I, keep sisters together after meiosis I), so a sighted cold user is left guessing. Fix: also write the
   `mSay` text into the visible feedback line (`.mei2-mfb`). No content change.
3. **Which mutant? explanation contradicts itself for lacI⁻ Oᶜ** (hidden genotypes `mutant-lacI-Oc` and
   `mutant-lacI-Oc-lacZ-`). `whyOf` joins `why.Iminus` and `why.Oc`: "lacI⁻: no repressor, so the genes are on even
   without lactose … Oᶜ: the repressor is made but cannot grip the changed operator …". This strain makes no repressor.
   Fix: when `I === '-'` and `O === 'c'`, use a line such as "Oᶜ: the operator could not be bound by a repressor
   either." The trp double (`trpR⁻` + `why.trpOc`, "the repressor with tryptophan cannot bind the changed operator")
   should get the same treatment. Content text.
4. **lacZ⁻ in lactose is marked as induced with no stated assumption.** Predict the cell, e.g. "lacI⁺ O⁺ lacZ⁻ …
   lactose and no glucose": the key is repressor bound "No" and mRNA "A lot". Which mutant? flasks labelled
   "lactose" show the same for lacZ⁻ strains. In real cells β-galactosidase makes allolactose, so a lacZ⁻ cell grown
   on lactose stays repressed; experiments use a lab inducer (IPTG). "?" says so (model rules) and
   `operons-v2-picture` logs it, but the Test yourself problem a student answers does not, so a student who knows
   this is marked wrong. Smallest honest fix, no model change: add one sentence to `opKey` when `Z === '-'` (and to the
   Which mutant? caption when a lacZ⁻ strain is the answer or an option), such as "As in most textbook problems,
   assume lactose still gives allolactose in this strain (real lacZ⁻ cells need a lab inducer such as IPTG)."
   Content text.

Must fixes 3 and 4 change content (text only, no numbers); 1 changes the numbers shown in "?" (wiring, no new
numbers); 2 is behaviour only. A recheck needs only: 1 (table follows the tap in both tabs), 3 and 4 (the wording).

## Science check (sampled independently)

Meiosis, Count the chromosomes (kind `mei`), at least 15 of each mode read in full:
- Meiosis I error: gametes n + 1, n + 1, n − 1, n − 1; 0 normal; steps right (e.g. pea 2n = 14: 8, 6, 0; cow 60: 31,
  29, 0).
- Meiosis II error: cells after meiosis I n; one gamete n + 1, one n − 1, two n; 2 normal (C. elegans 12: 6, 7, 2).
- Which division: I keys on four abnormal in pairs, II on two normal plus n ± 1, "neither" on four n; the zygote of
  the largest gamete is that number + n (cat 20, 20, 18, 18: I, 39; zebrafish 25 × 4: neither, 50).
- Zygote: gamete + n; trisomy, monosomy or neither right in every sample (human 24: 47 trisomy; dog 38: 77 monosomy;
  chimpanzee 24: 48 neither).
- Line ups: 2ⁿ (onion 256, pig 524,288, mouse 1,048,576, tomato 4,096); slips 2n, n² and 2^(2n) labelled right.
- Organisms and 2n all standard values (mosquito 6, fruit fly 8, Arabidopsis 10, C. elegans 12, pea 14, onion 16,
  corn 20, rice and tomato 24, pig and cat 38, mouse 40, rabbit 44, human 46, chimpanzee 48, zebrafish 50, cow 60,
  horse 64, dog and chicken 78).
- Explore at 390 and 1440, light and dark: tab 1 long pair stuck gives drawn counts 4, 4, 2, 2 with signs n + 1 / 4
  chromosomes and n − 1 / 2 chromosomes, cause "2 gametes n + 1, 2 n − 1"; tab 2 gives 3, 3, 4, 2 and "1 n + 1, 1 n − 1,
  2 n". Chromosome identities follow the line up (the stuck pair's two homologs end in the n + 1 gametes, one chromatid
  each). Result words appear only at the gametes.

Operons, Predict the cell (kind `op`) and Which mutant?:
- Predict the cell: 20 lac and 8 trp problems read, keys checked against the rules by hand (repressor on only with a
  repressor made, O⁺, and no inducer or a lacIˢ; CAP only without glucose; mRNA 1 / 10 / 100; enzyme only from lacZ⁺
  above a trace). All right in the model. lacIˢ Oᶜ correctly on (Oᶜ is cis dominant over the super-repressor);
  lacI⁻ in glucose only gives "a little" (catabolite repression still acts). Whole space 48 lac / 8 trp situations,
  6 / 2 answer sets: confirmed over 6,000 draws.
- Which mutant?: 600 generated strains in the browser, exactly one option fits the data every time (0 failures,
  no null option sets), 492 distinct problems, five lac data classes (wild type; constitutive; uninducible; lacZ⁻
  inducible; lacZ⁻ constitutive) and two trp classes. Example checked by eye: X 10/10, 100/100, 100/100 in glucose
  only, neither, lactose only; options Oᶜ lacZ⁻, wild type, lacI⁻, lacIˢ: only lacI⁻ fits.
- Explore numbers against the drawing (390 and 1440): lactose poured at 10 min: model mRNA 97, enzyme 12.7, drawn
  ribbons rising to 10 and 1 enzyme, cause "mRNA rising"; at 60 min 100 / 63 drawn 10 / 6, "Lots of mRNA"; at 120 min
  100 / 87, drawn 10 / 9. Glucose added: 10 / 20 after 120 min (enzyme diluting, three doublings), drawn 1 / 2, CAP
  off the DNA without cAMP. lacI⁻ none 100/87, lacI⁻ glucose 10/20 "Glucose: no CAP, weak start"; lacIˢ in every
  medium blocked, no allolactose drawn on it; lacIˢ Oᶜ on; trp: tryptophan blocks (1), trpR⁻ on with tryptophan.
- cis / trans: single copy cells only; the merodiploid is text in "?" (see should fixes for a stale line).

## New user test

- Explore, both tools: first action obvious (cue "Tap a pair to make it stick", "Tap the lactose jar"), every tab,
  Show me how, "?" (opens, Esc closes), Test yourself and back reachable at both widths; no console errors.
- Meiosis: the tap makes the stuck pair and replays; clear. Make this gamete: the two meanings of a tap are explained
  in one small line under the target ("Tap a pair before anaphase I to make it stick; after meiosis I, tap a chromosome
  to keep its sisters together"), but with must fix 2 the tool gives no visible answer when a tap is refused or what a
  tap did. With 2 fixed the line is enough.
- Test yourself dropdown on both tools reads "New numbers · Practice" instead of the part's name (should fix 1).
- Finished cards: Full explanation is filled (worked solution with repressor and mRNA steps), Try this one again and
  New problem work; Which mutant? has Next strain and Try this strain again.

## Depth

- **Count the chromosomes**: numbers vary (20 organisms) but the reasoning in each mode is one fixed pattern: meiosis I
  and meiosis II have 20 problem texts each with the answer always n + 1, n − 1, 0 (or n, n + 1, 2). Thin as practice
  of the idea. Honest deepening inside the same generator: ask chromatids or DNA at metaphase II in the abnormal cell
  (2(n + 1)); sex chromosome errors (a human male meiosis I error gives XY and O sperm, zygotes XXY and XO; female XX
  and O eggs); which chromosome numbers a named trisomy has (chromosome 21: 3 copies, 47); a meiosis II error in both
  cells; the inverse questions (four gametes given, which pair or which cell).
- **Line ups 15 / 13**: bounded by one problem per organism; fine for a formula. Deepen honestly with the inverse
  (64 kinds of gametes: how many pairs?), the chance a gamete gets only maternal chromosomes (1 / 2ⁿ), and zygote
  combinations from two parents (2ⁿ × 2ⁿ).
- **Predict the cell 48 / 8 situations, 6 / 2 answer sets**: this is the whole single copy state space, as the brief
  says; lac is acceptable, trp is effectively a two item quiz. Deepen honestly with what the model already holds:
  (a) time course questions from `ApBioMath.operon.course` (minutes after a change: is the mRNA still high, is the
  enzyme still high; mRNA half-life 2 min against enzyme dilution every 40 min), which gives continuous variety and is
  core AP (mRNA turnover against stable protein), for both lac and trp; (b) merodiploids (F′) through the `copies`
  array, the real cis / trans reasoning (lacI⁺ trans dominant over lacI⁻, lacIˢ dominant, Oᶜ cis only, lacZ⁻ on one
  copy), marked "beyond the exam"; (c) CAP or cAMP mutants (crp⁻, cya⁻) in the lac kind.
- **Which mutant? five lac answer classes**: generated and unique; the five data patterns are the real ones. The same
  merodiploid and time course additions would multiply the classes honestly.

## The picture

Both teach the concept. Meiosis: drawn X chromosomes in three lengths, mother solid and father striped, spindle
fibers, centrosomes, a clamp on the stuck pair, gametes as cells with nuclei and counted signs. Operons: DNA with the
parts named, repressor, CAP with cAMP, polymerase running and trailing mRNA, mRNA ribbons and enzyme clusters that
follow the model, molecules in the medium and allolactose or tryptophan drawn on the repressor.

## Should fix

1. Test yourself dropdown shows "New numbers · Practice" (hard coded in `bio-tools.js` line 630) instead of "Count the
   chromosomes" / "Predict the cell"; Predict the cell has no numbers at all. Use `o.practiceLabel` there (shared
   code: check other tools still read right).
2. Off-by-one slips never show: `help()` drops slips within 2 × tol, and an exact answer has tol 0.5, so the most
   common wrong answers (n for n + 1, "That is a normal gamete"; 1 normal gamete for 2) get only generic feedback.
   For exact parts drop only a slip equal to the answer.
3. Article: "A onion plant has 2n = 16", "A cell in a onion plant", "In a onion plant" (a / an by the first letter).
4. Zygote part 2 hint always says "one extra chromosome means three copies of one chromosome", also for monosomy and
   normal cases; make it neutral ("one extra means three copies; one missing means one copy").
5. `genOp` text closes a paragraph it never opened (`'</p>' + ' ' + opKey + '</p>'`).
6. Meiosis "?" stale words: stage text "With crossing over on, …" (no such switch now) and "solid orange-red, label M"
   / paternal "label P" (no M / P labels are drawn).
7. Operons "?" Going further: "In this mode the readings add up the two copies, so a fully on cell can reach 200":
   there is no such mode now.
8. Operons 390: the repressor covers the end of "RNA polymerase" ("polymeras"); "Normal genes" sits over the top right
   of the gauge box.
9. Operons dark: the DNA gene boxes are very low contrast on the dark cell (labels are readable, the parts barely).
10. Operons cause line "mRNA but no enzyme" while an old enzyme cluster is still drawn (break lacZ in an induced cell):
    say "no new enzyme".
11. Operons clock name lags at 16 min a second ("0 min after lactose went in" at 1.6 min) because of the 140 ms throttle.
12. Which mutant? at 1440: the "Strain X is" fieldset border is cut at the bottom above Check.
13. Make this gamete at 390: the sticky button row covers the last line of the how text ("sisters together").
14. Operons 1440: the CAP site is drawn but not named (the brief says it is named under the DNA).

## Things to remove

None.
