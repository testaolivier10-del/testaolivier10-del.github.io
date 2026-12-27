# Biochemistry Chapters 10 to 18: last read (2026-12-27)

Read: every stimulus and stem of the 46 topics, the 10 written problems not rewritten earlier, and every change since a24bc4c7.
The shared web search limit ran out before the originality and fact lists were finished. What was not reached is at the end.

## Originality: matches found and rewritten (ids and item counts kept)
- gluconeogenesis 15: ratio of PEP to pyruvate at ATP/ADP = 10 is Berg 8e ch. 16, "High potential". Now the actual ΔG of pyruvate kinase backward: +28.9.
- fermentation 9 and 12: both parts of Lehninger 6e 14.6 (C1 label in ethanol; which carbon gives all the CO2). Now two other questions on the same table.
- fatty-acid-synthesis set 1 (items 1 to 4): tubes 3 and 4 were Lehninger 6e 21.4 with 14C for 2H. Now a synthase that stops after five
  rounds, with 3H from NADPH (10 atoms) and a propionyl starter (13 carbons).
- biological-redox 14: succinate with NAD+ is Berg 8e 18.5. Now lactate with fumarate: −41.7.
- glycolysis-preparatory 7: actual ΔG of aldolase in a cell is Lehninger 6e 14.5 with other numbers. Now the GAP level at equilibrium: 7.8 µM.
- gluconeogenesis 3: close to Berg 8e ch. 16, "Tracing carbon atoms 2". Now asks where the label collects when PEPCK is blocked.
- Opened and compared: problem lists of Berg 8e ch. 16, 18, 20, 25; the problems vaia.com shows for Lehninger 6e ch. 14, 16 to 19, 21, 23 (not all of
  them); MIT 5.07 set 7; Buffalo State CHE 472 set 3; Tymoczko 3e ch. 26 answers. Shared classic methods left alone: C1/C6 label, crossover tables,
  c-ring counts, malonate, HAT rescue.

## Second read of what reviewers rewrote
All solved cold and recomputed in plain Python: no wrong key. This covers the changed items in Chapters 10 to 18, the changed worked problems, and written
problems `loading-a-sugar`, `against-the-table`, `three-labels`, `leaf-budget`, `winter-fuel`. The carbon trace in `three-labels` was rerun by hand.

## Constants made the same
- Glycolysis: Chapters 11 and 18 print none of the changed values. A Rose-Hulman handout agrees with the course on step 7 (−18.9) and enolase (+1.8).
- Muscle hexokinase Km was 0.05 mM in Chapter 12 and 0.10 in 18: now 0.10; the curve in the figure was redrawn and looked at.
- Fat was 38 kJ/g in 9 and 16, 37 in 18: now 38 (keys 57 h, 80 g, 87 days). NADP+ was −0.324 V in 12, −0.320 elsewhere: now −0.320 (key −0.382).
- ATP in the body was 0.050 kg in atp-synthase 15, 0.1 to 0.25 in 11: now 0.10 (key 600).

## Open points decided (lines deleted)
- Glucokinase: stays 8.0 mM. Measured 8.2 (PMC3531626) and 7.6 (PMC6626954); Wikipedia gives about 8 and a Hill coefficient of 1.7.
- Pyrophosphate: stays −19.2. Berkeley MCB 102 prints −19; Berg ch. 15 prints −45.6 for ATP to AMP. Others print about −33 for PPi alone, so the notes no
  longer say that all tables give the same total.
- IMP: 6 stands. An Oxford (OUP) pathway sheet counts 4 ATP from PRPP to IMP, and PRPP costs 2. Notes now say "in animals".
- 14/3 protons per ATP: kept as a count of c subunits, and now labeled so in the notes, lesson and items 8 and 9. Measured: 3.9 ± 0.3 (PMC3396544) and
  4.0 (Steigmiller); the notes say that this gives 3 ATP per O2, as many books do.

## Facts confirmed (page opened)
Phosphorylase +3.1, synthase −13.4 (Rose-Hulman); no isocitrate lyase in mammals (PMC5530696); muscle CPT1 half-inhibition 0.034 µM in mitochondria
(PMC3863641); dATP off and ATP on for ribonucleotide reductase, OTC X-linked and the other urea cycle defects recessive, 16 ATP per N2, no proven gain from HDL
drugs, DNP sale from 1933 and the 1938 ban, penguin 65 to 75 days on the egg (all Wikipedia).

## Closing pass (2026-12-27, evening; 100 searches for this file and final-a together)
- Solved cold by a third reader: gluconeogenesis 3 and 15, fermentation 9 and 12, fatty-acid-synthesis 1 to 4, biological-redox 14,
  glycolysis-preparatory 7, and every item whose constant was changed above. No wrong key.
- Rewritten: `glycogen-synthesis` set 2, items 5 to 7. Chains in a tier, units in a grain and the share phosphorylase can reach are parts d to f of
  Lehninger 6e 15.17 (vaia.com, opened). Now: tubes in which branches change the pace of synthase; keys 96, 180 and 6. Item 8 has a new stem.
- Searched, no match in data and question: the signaling sets (not the desensitization set), actual-free-energy, atp-coupling, metabolic-control 1 and 2,
  synthase tubes, cascade, grip test, citric acid cycle regulation, transamination 1 and 2, nitrogenase, shared first step, Chapter 18, the three
  written problems, and the seven sets that had been judged by titles. Opened: problem lists of Berg 8e chapters 14, 21 and 27, CMU set 7, MIT 5.07 set 4,
  MIT 7.01 set 1.6, an NSTA ketoacidosis case.
- Shared ideas left alone, since the data and tasks differ: AMP as the better alarm (Tymoczko 3e 16.40), pyrophosphatase (Lehninger 6e 13.21).
- Changed: energy charge "above 0.8" is now 0.7 to 0.95 (Wikipedia, PMC4193753); liver CPT1 "a few uM" is now under 1 to about 10 uM (PMC1153351);
  the hexokinase source line gives the range 0.05 to 0.3 mM (0.3 in PMC10141071).
- Confirmed (page opened): ubiquinone +0.045 and cytochrome c +0.254 V (HyperPhysics); PDH -33.5 (Pomona College); PFK-1 -14 (CMU), so FBPase-1 at -16.3
  follows from ATP at -30.5; carbohydrate worsens Tarui disease (eMedicine); renal spill at 8.9 to 10 mM (Wikipedia); ground squirrels 5 to 6 months without
  food (PMC2643978); birds that double their weight (Audubon); SREBP-1c and PPAR alpha (Genes Dev 35:635).

## Second round (2026-12-27 late)
- `signaling-principles` set 4 (desensitization) and `transamination` set 3 (leg muscle) searched, one query each: no
  match in data and question. Desensitization results were receptor-trafficking papers; the leg-muscle results were
  arteriovenous balance studies (JCI, Nutr Res Rev 1991) and an NYU teaching page, none with these four rows. Both
  left as written.
- The rewritten `glycogen-synthesis` set 2 was solved cold by a third reader before the keys: items 5 to 8 give 96,
  180, 6 and "the outer tier gets too crowded", matching the keys. `membrane-structure` 4 recomputed cold as
  (62 − 30)/62 = 52%, matching. No wrong key.

## Still unchecked
- Originality: most sets other than those named above were judged by result titles, not by opened pages.
- Berg 8e chapter 15 problems could not be found.
- No page opened gives one agreed Km for muscle hexokinase; 0.10 mM is a rounded middle value.
