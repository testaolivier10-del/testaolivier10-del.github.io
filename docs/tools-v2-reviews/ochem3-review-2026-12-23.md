# Review: Reagent Roadmap v2 and Synthesis Trainer v2 (ochem3), 2026-12-23

Branch `claude/tools-v2-ochem3` at d09053ce8. Lean review with an ochem accuracy check. Briefs:
`docs/tools-v2-ochem-reagent-roadmap-brief.md`, `docs/tools-v2-ochem-synthesis-brief.md`.

## Verdict: BLOCK

The graph itself (`reagent-roadmap-data.js`, 28 groups, 137 expanded edges, 66 reagents) is sound: every road,
reagent line, regio and stereo note and example was read and is correct at course level (notes below). What is
wrong is the layer v2 adds on top of it: **the real molecules drawn on the roads**. Explore draws the wrong product
on about a third of the roads, the route tab names impossible intermediates, and two problem families teach a
false reaction. These are content errors on the main picture, so they block.

Checked by: replaying every Explore road (121) and every route-tab route (496 keeping the skeleton, 577 without)
through the tool's own `pickFam` / `inFam`; dumping all 380 generated questions (147 rx, 151 prod, 82 way); all 795
generated synthesis routes (read all 58 five step and 112 four step ones, sampled the rest); all 362 Which order
pairs; every single step the synthesis engine accepts (307); browser at 390 and 1440, light and dark (no console
errors, no sideways scroll). `node --test scripts/test/ochem-roadmap-v2.test.mjs` 14/14 pass,
`scripts/test/synthesis-trainer.test.mjs` 11/11 pass: the tests check that a molecule is drawn, not that it is the
right one.

## Must fix (all touch content, so all get the recheck)

### M1. Explore, One step: the reaction card draws the wrong product (Reagent Roadmap)
`tapRoad` takes the start molecule from `pickFam(group, all patterns)` with no regard to the edge's `needs`, and
looks the product up on the SAME skeleton even when the road makes or breaks a C–C bond (`e.cc`) or joins a
second molecule (`final`). Seen in the browser (390 and 1440, both themes) and in the replay:

| Road tapped | Shown | Right |
| --- | --- | --- |
| alkene → 1° alcohol (BH₃·THF; H₂O₂, HO⁻) | but-2-ene → **butan-1-ol** | but-2-ene gives butan-2-ol; the road needs a terminal alkene (but-1-ene → butan-1-ol) |
| alkene → 1° halide (HBr, ROOR) | but-2-ene → **1-bromobutane** | needs but-1-ene; but-2-ene gives 2-bromobutane |
| alkyne → aldehyde (R₂BH) | but-2-yne → **butanal** | needs but-1-yne |
| alkene → ketone (O₃; Me₂S) | but-2-ene → **butanone** | but-2-ene gives 2 CH₃CHO; a ketone needs 11/tri/tetra |
| alkene → aldehyde (O₃) | but-2-ene → **butanal** | 2 acetaldehyde |
| alkene → acid (O₃; H₂O₂) | but-2-ene → **butanoic acid** | 2 acetic acid |
| alkene → 3° halide / 3° alcohol | but-2-ene → "3° alkyl halide" / "3° alcohol" | but-2-ene cannot; needs 2-methylpropene |
| 1° halide → acid (Mg; CO₂) | 1-bromobutane → **butanoic acid** | pentanoic acid |
| 1° halide → nitrile (NaCN) | 1-bromobutane → **butanenitrile** | pentanenitrile |
| 1° halide → alkyne (acetylide) | 1-bromobutane → **but-2-yne** | hex-1-yne |
| 1° halide → alkane (R′₂CuLi) | 1-bromobutane → **butane** | pentane |
| 1°/2° halide → 2° alcohol (Mg; CH₃CHO) | → **butan-2-ol** | hexan-2-ol / 3-methylpentan-2-ol |
| 3° halide → 3° alcohol (first edge is Mg; acetone) | tBuBr → **tert-butyl alcohol** | 2,3,3-trimethylbutan-2-ol |
| aldehyde → 2° alcohol (EtMgBr) | butanal → **butan-2-ol** | hexan-3-ol |
| aldehyde → alkene (Wittig) | butanal → **but-2-ene** | pent-1-ene |
| ketone → ester (mCPBA) | butanone → **a butanoate ester** | ethyl acetate |
| ketone → acid (haloform) | butanone → **butanoic acid** | propanoic acid |
| acid chloride → ketone (R′₂CuLi) | butanoyl chloride → **butanone** | pentan-2-one |
| nitrile → ketone (CH₃MgBr) | butanenitrile → **butanone** | pentan-2-one |
| epoxide → 2° alcohol (first edge CH₃MgBr) | 2,3-dimethyloxirane → **butan-2-ol** | 3-methylbutan-2-ol |
| 1°/2° alcohol → ester (CH₃COCl) | butan-1-ol → **a butanoate ester** | butyl acetate (the alcohol is the O-side) |
| 3° alcohol → ester | tBuOH → **a 2-methylpropanoate ester** | tert-butyl acetate |
| amine → amide (CH₃COCl) | butan-1-amine → **butanamide** | N-butylacetamide |
| ether → 1°/3° halide | anisole → "1° / 3° alkyl halide" | anisole + HI gives phenol + CH₃I; not a 3° halide |

Fix: in Explore pick the start molecule that satisfies the drawn edge's `needs` (try each family until
`through(e, [m.p])` is non-empty), and for `cc` and `final` edges draw the edge's own `ex` (or a generic card),
never a same-skeleton lookup. The 23 replayed road ids are in the table; replay all 121 after the fix.

### M2. Explore, A route: intermediates named that the step cannot give (Reagent Roadmap)
`routeWords` uses the start family with all patterns and never narrows to the drawn molecule's `p` (`molWalk`,
which does narrow, is defined but never called). 155 route instances keeping the skeleton show a molecule the next
step cannot act on (12 distinct cases), e.g. alkyne → 1° alcohol: "but-2-yne → Lindlar → but-2-ene → BH₃ →
**butan-1-ol**"; alkene → 1° halide: "but-2-ene → HBr, ROOR → **1-bromobutane**"; ketone/alkyne → amide:
"butan-2-amine → CH₃COCl → **butanamide**". Without "keeping the skeleton" the C–C steps add the M1 errors. Fix:
walk the route with the molecule's own pattern (use `molWalk`, or the synthesis engine's `mk` narrowing), choose the
family that can make every step, and fall back to group names only when none can.

### M3. Amine acylation makes the wrong amide (both tools)
`amn-acyl` (amine + R′COCl) looks up `amide` on the same skeleton, which is the 1° amide of that acid. So:
- Synthesis Trainer: **37 of the 795 generated problems** end in it, e.g. "propane → … → propan-1-amine → CH₃COCl →
  **propanamide**", "butanone → butan-2-amine → CH₃COCl → **butanamide**". Shown: propanamide; right:
  N-propylacetamide (and N-(butan-2-yl)acetamide). This teaches that acylating RCH₂NH₂ gives RCONH₂.
- Any Forward route can also "reach" such a target that way, since `isGoal` compares names.
- Roadmap route tab: same (M2).
Fix: give `amn-acyl` (and every `final` join step except where the family has the joined product, like acetanilide)
no molecule on the family, so the generator drops those targets; or add the N-acyl products to the families.

### M4. Hydroboration of 1-phenylpropene gives 1-phenylpropan-1-ol (both tools)
PhPr family: `ene-hydroboration-2` on 1-phenylpropene looks up the only 2° alcohol on the skeleton,
1-phenylpropan-1-ol. Right: BH₃ puts B on C2 (away from the ring), so 1-phenylpropan-2-ol. Shown in:
- Roadmap "Which way does it go?": `wy:…1-phenylpropene…ene-hydroboration-2` keys **1-phenylpropan-1-ol**, the same
  answer as acid hydration and oxymercuration in the two questions beside it, so the item teaches that
  hydroboration is Markovnikov here. Also "Name the product" (`pr:` same spec).
- Synthesis bench (PhPr skeleton) offers BH₃ on 1-phenylpropene and draws 1-phenylpropan-1-ol (checked in the
  browser: three bottles, one flask).
Fix: `ban: { 'ene-hydroboration-2': … }` on PhPr, or add 1-phenylpropan-2-ol with `via: ['ene-hydroboration-2']`.

### M5. Acid chloride + R′₂NH drawn as the 1° amide (both tools)
`acl-amide` is written "R′₂NH (2 equiv, or 1 equiv + pyridine)" (roadmap example: diethylamine), and the families
draw the product as the 1° amide (propanamide, butanamide, benzamide). Shown in Roadmap Name the product and Name the
reagent (`R′₂NH` → propanamide), and in the Synthesis Trainer's bench, Which order and Backward labels (only Forward
adds "(with NH₃)" after the pick). The generated routes then dehydrate that amide with SOCl₂ to the nitrile, which a
3° amide cannot do. Fix: show `P.with` / `SD.WITH` (NH₃) wherever `rxText(acl-amide)` is shown on a family molecule,
in both tools; or write the edge as "NH₃ (or R′NH₂, R′₂NH)".

### M6. Plan a route through the Birch reduction (Reagent Roadmap)
53 of the 389 Plan a route problems (14%) can only be solved through `ar-birch` (benzene → "alkene", gives `12`,
`tri`), every one of them keyed that way. Five of them are impossible: arene, nitroarene, aniline, diazonium and
aryl halide → **alkyne** ("Birch, then Br₂, then excess NaNH₂": the alkyne would be cyclohexyne; the dibromide of
a cyclohexadiene eliminates back toward benzene). "→ 3° halide" and "→ 3° alcohol" from an unsubstituted ring are
also not possible. Content predates v2 but the pool is v2's and the review was asked to verify keys. Fix: give the
Birch product its own pattern (`ring`) that `ene-alkyne` (and `ene-hx-3`, `ene-h3o-3`, `ene-oxy-3`) do not take,
or bar Birch from Plan routes.

### M7. Drawn structure does not match its name (both tools)
C5yne family: "pentan-2-one and pentan-3-one (a mixture)" is drawn as pentan-2-one only (`CH3COCH2CH2CH3`).
Shown in Roadmap Name the reagent / Name the product / Which way, and the synthesis bench (pent-2-yne + HgSO₄).
Fix: draw both, or show text only for the mixture.

## Should fix (no recheck)

1. **"Which way does it go?" is mostly not a regio or stereo call.** Of 82, about 30 are (Markovnikov vs
   anti-Markovnikov on propene, but-1-ene, 2-methylpropene, styrene; HgSO₄ vs R₂BH on terminal alkynes; Lindlar vs
   Na/NH₃ on two alkynes); the rest are "which reagent gives what" (NaOH vs NaN₃ on 1-bromobutane, NaBH₄ vs
   NaBH₃CN on ketones), a copy of Name the product. No syn vs anti question at all (no cis vs trans diol, no meso
   vs racemate) although the brief and point 2 of `ochem-lean3-v2` claim it. Either rename the kind or build the
   stereo calls the data already carries (cyclohexene: OsO₄ cis diol vs epoxide then H₃O⁺ trans diol; cis/trans
   but-2-ene + OsO₄ meso vs racemic; Zaitsev vs Hofmann). Depth of true regio/stereo items: about 30 on 7 molecules.
2. **Which order? is a recognition drill, not an ordering one.** All 362 pairs are "the second reagent does not
   react with the start at all" (`elsewhere`); none is a real order trap (nitrate then reduce vs FC on aniline,
   oxidize before or after a Grignard). Some reasons say "Not a reaction of alkyne in this course" for HBr/ROOR or
   H₂O, H₂SO₄ on an alkyne, and "Not a reaction of amine" for HBr (it protonates it); word these as "the course has
   no road for…". Point 6 of `ochem-lean3-v2`: agree with dropping the "reacts but not drawn" pairs, but the pool
   then needs the real order problems added to earn its name.
3. **C4 family loses alkene stereo:** Lindlar and Na/NH₃ on but-2-yne both draw plain "but-2-ene" (bench shows two
   bottles to the same flask; Name the reagent "but-2-yne → but-2-ene: Na, NH₃" has a stereo-free key). Add cis/trans
   with `via` as C5yne and C6yne do.
4. **"N reagents" pills** ("3 reagents", "2 reagents") in One step show only the first reaction of the road;
   oxymercuration and hydroboration to the 2° alcohol, LiAlH₄ on epoxides, Gabriel, Hofmann rearrangement and the
   other second and third reactions are never drawn in Explore. Let the card step through them.
5. Two identical ellipsized pills from Alkene ("HX (HCl, HBr, H…" twice, "O₃" twice) at 390 and 1440; at 390 the
   "Br₂, Na…" pill sits under "Whole map". Long card names cut ("Carboxylic a…", "Aryl diazoni…", amine formula
   "H₂, R₂NH, R") on the 1440 map.
6. Synthesis bench: the cause line says "6 reagents work on it" while 10 do on propene, styrene and but-1-ene (9 on
   but-2-ene, 2-methylpropene; 8 on cyclohexene); `slice(0, 6)` hides mCPBA, OsO₄, halohydrin and the alkyne road.
   Say "6 of 10" with a way to the rest. At 390 the bottle labels clip ("1. BH₃·THI 2.…", "1. Hg(OAc H₂O…").
7. `rx1-ether` example (tBuO⁻ K⁺ + CH₃CH₂Br → ether) contradicts the tBuOK reagent sheet ("eliminates even from 1°
   halides") and `rx1-e2` (KOC(CH₃)₃ on a 1° halide → alkene). Use CH₃I as the example halide.
8. Which order at 1440: the stage is two molecules over an empty dark panel; the step-1 molecule appears only
   after the answer. Polish.

## The six points of `ochem-lean3-v2`
1. Example molecule per road: not acceptable as built (M1, M2). With needs-aware picking and the edge's own example
   on C–C and join roads, yes.
2. Third option in Which way: fine to keep; the bigger issue is should fix 1.
3. Dropping two in three "stands out by length" items: agree; measured key-is-unique-longest/shortest share is as
   stated. No position bias found (options shuffled; Which order 50/50).
4. SN1/SN2/E1/E2 taught by the map's roads, the competition grid left to the Reaction Predictor and Arrow Pusher:
   agree.
5. Five step routes: read all 58 (and 112 four step). Valid apart from the `amn-acyl` endings (M3) and the
   `acl-amide` reagent (M5); some are long detours forced by the families (2,3-dimethyloxirane → 1-bromobutane goes
   through the Hofmann elimination), which is honest.
6. See should fix 2.

## Accuracy notes on the graph (no change needed)
Read every edge: Markovnikov/anti-Markovnikov, syn hydroboration (1-methylcyclohexene → trans-2-methylcyclohexanol
correct), mCPBA and halohydrin stereospecific, OsO₄ cis-but-2-ene → meso, epoxide opening anti, Lindlar cis, Na/NH₃
trans, Zaitsev/Hofmann, SN2 inversion, SN1 racemization, BV migratory aptitude, haloform, DIBAL, LiAlH(OtBu)₃,
Gilman, Grignard and pattern maps are right. Node traps and reagent sheet text are right except should fix 7.

## New user test
Both tabs, the "?" sheets, Test yourself and back are reachable; no dead ends found. Unclear: the "N reagents"
pills (should fix 4) and the bench count (should fix 6). Phone map: off-frame road ends fade with arrows, the cue
fallback and ring pills work; pill ellipsis per should fix 5.

## Depth per kind (counted)
Plan a route 389 (53 Birch-dependent, M6); Name the reagent 147; Name the product 151; Which way 82 (about 30 real
regio/stereo calls); Synthesis Forward/Backward 795 generated + 36 curated (37 wrong, M3); Which order 362 (all of
the recognition kind).

## Which must fixes touch content
All seven (M1 to M7) are science content; the recheck should replay every Explore road and route-tab route, the
three roadmap pools, the generated synthesis pool and the PhPr and C5yne families.

## Recheck (2026-12-23)

Head 0f7f38a1d. Verdict: **BLOCK stays, narrowly.** M3, M4, M6, M7 pass. M1, M2, M5 are fixed for what the review
listed but each leaves one class of wrong chemistry on screen (below), and the new written content has four wrong
rival notes. All small, exact fixes given.

Checked by: reading every ROAD row (62 entries) and all 123 Which way items and all 104 Which order problems by
hand; `roadEx` dumped for all 137 edges; every distinct route-tab step (414) and the first route the tab shows for
every pair, both skeleton settings (1028); the Plan pool (349); Name the reagent and Name the product pools (148
each); all 789 generated synthesis routes (all 63 five-step and 114 four-step read, 22 more sampled); a valence check
of every drawn formula in both tools (1062); browser at 390 and 1440 (Chromium, Premium stubbed): every Explore road
tapped with every "Reaction n of m" (121 roads, 177 cards screenshotted), 22 routes walked step by step, Which way,
Which order, the bench on every skeleton. No console errors, no sideways scroll. Tests 30/30.

### Must fixes
- **M1 FAIL (one row).** All 121 roads now draw a start that takes the road and the right product. But
  2-methoxy-2-methylpropane is written `(CH3)3COCH3`, which the builder reads as a carbonyl: it draws a six-bond
  carbon with =O and no O–CH₃. Shown on alcohol-3 → ether (product) and ether → 3° halide (start), and in any route
  through them. Fix: `f: 'CH3OC(CH3)3'` in both rows of `reagent-roadmap-examples.js` (lines 359, 364); checked, it
  draws (CH₃)₃C–O–CH₃. It is the only formula of the 1062 that fails valence.
- **M2 FAIL (the fallback).** Every step a real molecule takes is right (414 distinct steps read). But where no
  molecule walks the whole route, the tab draws the last real molecule and then names a group it cannot give, so
  the cause line reads "butane → Br₂, hν → 3° alkyl halide". 34 of the 1028 first-shown routes do this: butane →
  3° halide (radical Br), but-1-ene / but-2-ene / pent-1-ene / styrene → 3° halide or 3° alcohol (HX, H₃O⁺) or a
  ketone (O₃), 2-methylpropene → 2° alcohol (BH₃) or an aldehyde / acid (O₃), ethylbenzene → 3° halide, bromobenzene →
  phenol (NaOH). Fix: in `routeMols`, when `best.steps.length < r.hops.length`, name every molecule of that route
  by its group (or stop the drawn chain one molecule earlier and say "on a branched skeleton"), never a real
  molecule followed by a step it cannot take.
- **M3 PASS.** No generated route ends in `amn-acyl` (0 of 789); the route tab draws N-butylacetamide /
  N-propylacetamide or the group.
- **M4 PASS.** PhPr bench offers H₂, HBr, H₃O⁺, Hg(OAc)₂ only; no 1-phenylpropene hydroboration in any pool; the
  Which way item keys 1-phenylpropan-2-ol.
- **M5 FAIL (the tag).** `rxText` now leads with NH₃ everywhere (bench, Which order, pools, cards), and no route
  dehydrates an N-substituted amide. But the map pill and the route cause line use `edgeTag`, built from the reagent
  `amine` named "R′NH₂ or R′₂NH": acid → amine reads "Step 2 of 3: R′NH₂ or R′₂NH → butanamide" (same on
  `est-amide`, and "NaBH₃CN, R′NH₂ …" on the two reductive aminations drawn with NH₃). Fix: rename that reagent in
  `reagent-roadmap-data.js` line 271 to "NH₃, R′NH₂ or R′₂NH" (or have `edgeTag` use `e.rx[0]` for these four).
- **M6 PASS.** The 1,4-diene takes only H₂, Pd/C; Birch routes left in Plan: → alkene, alkane, 2° halide (12), all real.
- **M7 PASS.** Pentan-2-one and pentan-3-one both drawn. (The pentane and hexane benches start at the alkane, see N3,
  so the bench never reaches pent-2-yne.)

### Wrong items in the new content
- Which way, four rival notes say "No reagent in this course gives it from …", which is false:
  `mk-hx-2-methylbut-2-ene` (2-bromo-3-methylbutane), `mk-hx-1-methylcyclohexene` (1-bromo-2-methylcyclohexane),
  `mk-hx-1-phenylpropene` ((2-bromopropyl)benzene): HBr, ROOR makes each. `zh-eto-2-bromobutane` (but-1-ene):
  KOC(CH₃)₃ shifts it there (the course's own rx2-e2 note). Fix: rival reagent `'roor'` on the first three (with
  a note that the course map draws ROOR only on terminal alkenes, or just the reagent), and `'tbuo'` with a note
  "KOC(CH₃)₃ shifts the mixture toward it" on the fourth.
- All other 119 Which way items, all 62 ROAD rows and all 104 Which order problems are correct: keys, isomers,
  CIP flips (CN outranks ethyl, so (R)→(S) holds), meso/racemic, Zaitsev/Hofmann, epoxide sides, radical
  selectivity, directors; both orders react in every Which order pair and the stated reason is right.

### New findings outside M1–M7
- **N1 (content, Plan a route keys).** arene → phenol and arene → ether are keyed "Br₂, FeBr₃ then NaOH, heat"
  (SNAr on bromobenzene), against the SNAr road's own `sub` (needs an NO₂ ortho/para); the Synthesis Trainer bans it
  on benzene. Fix: make `arx-snar` require a pattern only 1-bromo-4-nitrobenzene carries (`needs: ['ewg']`, and
  `ar-halogenate` gives `['ar']`), so the router keys nitrate → reduce → diazotize → H₂O.
- **N2 (bench).** The pentane and hexane skeletons open on pentane / hexane with "0 reagents work on it" and nothing
  on the shelf (a dead end, and Br₂, hν does react). Fix: start C5yne and C6yne at the alkyne (`benchOf`
  FAM_START order, or a `benchStart` on those families).
- Minor: Which order labels a two-step reagent "1. 1. KMnO₄, HO⁻, heat 2. H₃O⁺"; at 390 product names clip
  ("4-bromobenzenesulfo…"); the Amine card still cuts its formula at 1440 ("H₂, R₂NH, R"); the generated pool is
  789, not 795.

### The eight points of `ochem-lean3-v2`
1. ROAD rows: all read, all right and the ones the course teaches, except the tert-butyl methyl ether formula (M1).
2. Which way: named chain stereoisomers and the longer o/p keys are acceptable; the four rival notes above are not.
3. Length filter: agree. 4. SN1/SN2 on the map: agree.
5. Five-step routes: all 63 read, valid. 2-bromobutane → but-1-ene in five steps is the map's choice (no bulky-base
   road on a 2° halide), consistent with its own note.
6. Which order: para-only keys with ortho in the reason, and Br₂ in AcOH on acetanilide, are fair.
7. Epoxide and diazonium as text: acceptable.
8. Group-named routes: not acceptable as built (M2 above).

## Final check (2026-12-23)

Head b306d7404; only what changed was checked. **Verdict: PASS.** Tests pass; browser at 390 and 1440, no console
errors, no sideways scroll.

- **M1 PASS.** 2-methoxy-2-methylpropane is `CH3OC(CH3)3` in both rows and draws (CH₃)₃C–O–CH₃. The valence check
  across both tools has no failures now (it covered 1062 formulas before the fix).
- **M2 PASS.** Over all 1028 first-shown routes (both skeleton settings), none draws a real molecule followed by a
  step it cannot take: 854 walk all the way, the rest are named by group from the start ("Ketone → H₂NNH₂ →
  alkane → Br₂, hν → 3° alkyl halide").
- **M5 PASS.** The `amine` reagent now reads "NH₃, R′NH₂ or R′₂NH" on acl-amide, est-amide and both reductive
  aminations (map pills and route cause line: "NH₃, R′NH₂ or R… → butanamide").
- **Which way PASS.** The three Markovnikov items now name HBr, ROOR for the anti-Markovnikov rival with a true note;
  2-bromobutane names KOC(CH₃)₃ "shifts the mixture toward it".
- **SNAr PASS.** arene → phenol keys nitrate → reduce → diazotize → H₃O⁺ (benzyne second), arene → ether the
  same then Williamson; SNAr appears only on 1-bromo-4-nitrobenzene (`ewg`) or a group-named aryl halide.
- **Benches PASS.** Pentane and hexane skeletons open on pent-2-yne and hex-3-yne with four reagents; HgSO₄ on
  pent-2-yne draws both ketones.
- **Which order PASS.** The eight new problems are right: isobutyryl chloride / AlCl₃ before Br₂ or Cl₂ gives
  1-(3-halophenyl)-2-methylpropan-1-one, the halogen first gives the 4-isomer (FC acylation works on a halobenzene;
  the acylium does not rearrange); 1-phenylpentan-1-one halogenated then Clemmensen gives 1-halo-3-pentylbenzene,
  Clemmensen first gives 1-halo-4-pentylbenzene. Both orders react, one gives the target, names and reasons right.
  The "1. 1." numbering is gone.
- Minor, no recheck: the ketone pill for the haloform reads "I₂, NaOH, NaOH".
