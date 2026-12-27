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

## Still unchecked
- Originality, never searched: signaling sets other than those in its report; actual-free-energy, atp-coupling and metabolic-control sets 1 and 2; glycogen tiers, synthase tubes, cascade, grip
  test; citric acid cycle regulation; transamination, shared first step, nitrogenase; most of Chapter 18; written problems `insulin-fault`, `night-shift`, `two-families`.
- Searched by result titles only, nothing opened: three poisons, light-driven vesicles, leaky mitochondria, sucrose bacteria, heart fuels, diuron, carnitine patients.
- Facts not confirmed: FBPase-1 −16.3, PDH −33.4, ubiquinone +0.045 and cytochrome c +0.254 V (all printed in the stems); muscle hexokinase at 0.10 mM (one rat heart paper gives 0.045);
  liver CPT1 "a few µM"; Tarui and sugar; renal spill near 10 mM; energy charge 0.8; ground squirrel and migrating bird hooks; SREBP and PPARα.
