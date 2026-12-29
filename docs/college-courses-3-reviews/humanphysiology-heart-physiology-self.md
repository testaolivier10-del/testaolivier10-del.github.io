# Human Physiology chapter 12, heart-physiology: author's self report (2026-12-28)

| Topic | Items | Figures | Notes words |
|---|---|---|---|
| circulation-design | 18 | 2 | 998 |
| cardiac-action-potentials | 17 | 3 | 936 |
| ecg | 18 | 3 | 955 |
| cardiac-cycle | 17 | 3 | 819 |
| cardiac-output | 17 | 2 | 812 |
| frank-starling | 16 | 2 | 797 |
| contractility-afterload | 17 | 3 | 906 |
| pressure-volume-loops | 18 | 3 | 889 |

Written problems: `frq-heart-legs-or-drug` (10 points), `frq-heart-ecg-calcium-blocker` (8 points).
Every numeric key was compared with the hand arithmetic in its explanation. Every figure was looked at.

## Sources opened
- Conduction speeds, activation times, node voltages and currents: cvphysiology.com A003, A004.
- Chamber pressures: Merck Manual Professional, table of normal pressures. Organ flow and oxygen extraction (real data, named in the set): Columbia University, Regional Circulations.
- PR, QRS, QTc values: MSD Manual Professional, Electrocardiography. Cardiac output and index: StatPearls NBK539905.
- Ejection fraction: PMC12828944 (quotes the 2015 echo guideline; meta-analysis limits 52 to 72 and 53 to 75%).
- Atrial share of filling, EDV: cvphysiology.com HD002a. Loop changes: cvphysiology.com CF026.

## From memory, for the reviewer to redo
Node rate with both nerves blocked about 100 (Jose and Collison 1970, only the citation could be opened); backup pacemaker rates 40 to 60 and 20 to 40; systole and
isovolumetric times; athlete outputs; working sarcomere range 1.8 to 2.2 µm; dates for Frank (1890s) and Starling (1910s); Bazett formula.

## Open points
- PR lower limit 0.12 s (MSD has 0.10) and QRS limit 0.12 s (some use 0.10): both named in the notes.
- Afterload is aortic pressure first, wall stress second. Preload is stretch, with EDV and pressure as stand-ins. Both name the alternatives.
- Loop figures show the first beat after one change. The notes say how settled loops differ.
- Atrial share of filling is given as 10 to 30% at rest; sources vary.
- Digoxin, beta blockers and lowering the load appear as mechanism only, no advice.

## Originality
Searched the shunt saturations, the nerve block table and the legs or drug problem. Results were read mostly as titles, so this is a light check; no match seen.
The other data sets were invented for this chapter and compared with the A&P question stems, but not searched.

## Course code
`hph-grade.js` did not read "bpm" as beats per minute, so "75 bpm" was marked wrong. One line in `normUnit` fixes it. Other courses' graders have the same gap.
